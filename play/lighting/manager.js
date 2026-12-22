// LightingManager — owns all scene lighting + background/fog and
// swaps presets when the player changes zone.
//
// Usage from play.js:
//   import { LightingManager } from './lighting/manager.js';
//   const lighting = new LightingManager(scene, { mobile: isMobile() });
//   lighting.applyPreset(0);   // call this once after buildWorld()
//   ...
//   lighting.applyPreset(newZoneIdx);   // when zone changes
//
// Notes
//  • THE NUMBER OF LIGHTS MUST NOT CHANGE WHILE WALKING AROUND A FLOOR.
//    Three.js bakes the light and shadow-caster counts into every lit
//    material's shader, so adding, removing or hiding one light (or flipping
//    castShadow) recompiles all of them: a 1-2 s freeze. Accents therefore
//    live in a fixed pool that is re-aimed per zone, and the sun always
//    "casts" but has its shadow faded to 0 where a preset doesn't want one.
//  • `mobile` flag halves the shadow map size.

import * as THREE from 'three';
import { getPresetForZone, accentPoolForZone, DEFAULT_PRESET } from './zone-presets.js';

// Reusable scratch values so the per-frame transition tick allocates
// nothing. setHex/set return `this`, so they're safe to reuse.
const _tmpColor = new THREE.Color();
const _tmpVec3 = new THREE.Vector3();
function _lerp(a, b, t) { return a + (b - a) * t; }

export class LightingManager {
  constructor(scene, opts = {}) {
    this.scene = scene;
    this.mobile = !!opts.mobile;
    this.currentIdx = -1;

    // Persistent core lights — we re-tune these per preset rather than
    // re-allocate, so the renderer's light list stays stable.
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x445566, 0.45);
    this.scene.add(this.hemi);

    this.dir = new THREE.DirectionalLight(0xffffff, 0.7);
    this.dir.position.set(10, 16, 8);
    this.dir.castShadow = true;
    this.dir.shadow.camera.near = 0.5;
    this.dir.shadow.camera.far = 60;
    this.dir.shadow.bias = -0.0005;
    // Stops the fine stripes (shadow acne) on the sunlit lobby floor.
    this.dir.shadow.normalBias = 0.04;
    this._setShadowBounds(this.dir, 18);
    this._setShadowMapSize(this.dir, 1024);
    this.scene.add(this.dir);

    // Fixed accent-light pool, grown on demand and never shrunk. Each slot
    // is { light, from, cfg }; see _assignAccents().
    this.pool = { point: [], spot: [] };

    // Track the current postfx params — read by the post-fx module via
    // getPostFx() (so the composer can be retuned on transition).
    this.postfx = { ...DEFAULT_PRESET.postfx };

    // Progressive zone transition state. The previous implementation
    // snapped every value the instant the player crossed a zone boundary,
    // which read as a strobe-like jump on the way into the west wing or
    // up the elevator. Now applyPreset() captures a FROM snapshot and the
    // tick(dt) loop lerps over ~1.2 s.
    this._fromState = null;
    this._targetPreset = null;
    this._transitionDur = 1.2;
    this._transitionT = 0;
  }

  applyPreset(zoneIdx, opts = {}) {
    if (zoneIdx === this.currentIdx && !opts.force) return; // no-op
    const preset = getPresetForZone(zoneIdx);
    this.currentIdx = zoneIdx;
    this._lastPreset = preset; // exposed for timeOfDay.js to read baseline

    // First call OR explicit immediate snap — write everything at once.
    if (opts.immediate || !this._applied) {
      this._applyImmediate(preset);
      return;
    }

    // Build a FROM snapshot from the LIVE state (handles mid-transition
    // gracefully — a fast back-and-forth keeps interpolating from where we
    // are, not from the previous TARGET).
    this._fromState = {
      hemiSky: this.hemi.color.clone(),
      hemiGround: this.hemi.groundColor.clone(),
      hemiIntensity: this.hemi.intensity,
      dirColor: this.dir.color.clone(),
      dirIntensity: this.dir.intensity,
      dirPosition: this.dir.position.clone(),
      background: this.scene.background?.isColor ? this.scene.background.clone() : null,
      fogColor: this.scene.fog?.color?.clone?.() || null,
      fogNear: this.scene.fog?.near ?? null,
      fogFar: this.scene.fog?.far ?? null,
      postfx: { ...this.postfx },
      shadowIntensity: this.dir.shadow.intensity,
    };

    this._configureSunShadow(preset.directional);
    this._assignAccents(preset, zoneIdx);

    // Background/fog get their TO value cached for the lerp. If the new
    // preset has no fog and the old one did, fade alpha-style by easing
    // far→∞; in practice we just clear at the end.
    this._targetPreset = preset;
    this._transitionT = 0;
  }

  // Snap-apply path used on the FIRST preset (no FROM state available)
  // and for explicit immediate re-apply (e.g. timeOfDay.reapply()).
  _applyImmediate(preset) {
    this.hemi.color.setHex(preset.ambient.skyColor);
    this.hemi.groundColor.setHex(preset.ambient.groundColor);
    this.hemi.intensity = preset.ambient.intensity;

    const d = preset.directional;
    this.dir.color.setHex(d.color);
    this.dir.intensity = d.intensity;
    this.dir.position.set(d.position[0], d.position[1], d.position[2]);
    this._configureSunShadow(d);
    this._settleSunShadow(d);

    if (preset.background !== undefined) {
      this.scene.background = new THREE.Color(preset.background);
    }
    if (preset.fog) {
      this.scene.fog = new THREE.Fog(preset.fog.color, preset.fog.near, preset.fog.far);
    } else {
      this.scene.fog = null;
    }

    this._assignAccents(preset, this.currentIdx);
    this._fadeAccents(1);
    this._applied = true;

    this.postfx = { ...preset.postfx };
    this._fromState = null;
    this._targetPreset = null;
    this._transitionT = this._transitionDur;
  }

  // Per-frame interpolation. Called from play.js main update loop.
  tick(dt) {
    if (!this._fromState || !this._targetPreset) return;
    this._transitionT = Math.min(this._transitionDur, this._transitionT + dt);
    const t = this._transitionT / this._transitionDur;
    // Smoothstep — easeInOut feels much less mechanical than linear,
    // especially on the directional Y position swing.
    const e = t * t * (3 - 2 * t);
    const f = this._fromState;
    const p = this._targetPreset;

    // Hemisphere
    this.hemi.color.copy(f.hemiSky).lerp(_tmpColor.setHex(p.ambient.skyColor), e);
    this.hemi.groundColor.copy(f.hemiGround).lerp(_tmpColor.setHex(p.ambient.groundColor), e);
    this.hemi.intensity = _lerp(f.hemiIntensity, p.ambient.intensity, e);

    // Directional
    this.dir.color.copy(f.dirColor).lerp(_tmpColor.setHex(p.directional.color), e);
    this.dir.intensity = _lerp(f.dirIntensity, p.directional.intensity, e);
    this.dir.position.lerpVectors(f.dirPosition,
      _tmpVec3.set(p.directional.position[0], p.directional.position[1], p.directional.position[2]), e);
    this.dir.shadow.intensity = _lerp(f.shadowIntensity, p.directional.castShadow ? 1 : 0, e);

    // Background — only if both presets specify one (color lerp).
    if (p.background !== undefined && f.background) {
      if (!this.scene.background?.isColor) this.scene.background = new THREE.Color();
      this.scene.background.copy(f.background).lerp(_tmpColor.setHex(p.background), e);
    } else if (p.background !== undefined && !f.background) {
      this.scene.background = new THREE.Color(p.background);
    }

    // Fog — lerp color + near + far when both have fog; otherwise snap on
    // completion (rare path).
    if (p.fog && f.fogColor) {
      if (!this.scene.fog) this.scene.fog = new THREE.Fog(p.fog.color, f.fogNear, f.fogFar);
      this.scene.fog.color.copy(f.fogColor).lerp(_tmpColor.setHex(p.fog.color), e);
      this.scene.fog.near = _lerp(f.fogNear, p.fog.near, e);
      this.scene.fog.far = _lerp(f.fogFar, p.fog.far, e);
    }

    this._fadeAccents(e);

    // Postfx — lerp scalar params so the composer ramps smoothly.
    const fpfx = f.postfx;
    const tpfx = p.postfx || {};
    const blended = { ...tpfx };
    for (const k of Object.keys(tpfx)) {
      if (typeof tpfx[k] === 'number' && typeof fpfx[k] === 'number') {
        blended[k] = _lerp(fpfx[k], tpfx[k], e);
      }
    }
    this.postfx = blended;

    // Done — clean up.
    if (t >= 1) {
      this._settleSunShadow(p.directional);
      if (!p.fog) this.scene.fog = null;
      this.postfx = { ...tpfx };
      this._fromState = null;
      this._targetPreset = null;
    }
  }

  getPostFx() {
    return this.postfx;
  }

  dispose() {
    for (const slot of [...this.pool.point, ...this.pool.spot]) {
      this.scene.remove(slot.light);
      if (slot.light.target) this.scene.remove(slot.light.target);
    }
    this.pool = { point: [], spot: [] };
    this.scene.remove(this.hemi);
    this.scene.remove(this.dir);
    if (this.dir.shadow?.map) this.dir.shadow.map.dispose();
  }

  // ── internal ──────────────────────────────────────────────────────────────

  _setShadowBounds(light, half) {
    light.shadow.camera.left = -half;
    light.shadow.camera.right = half;
    light.shadow.camera.top = half;
    light.shadow.camera.bottom = -half;
    light.shadow.camera.updateProjectionMatrix();
  }

  _setShadowMapSize(light, size) {
    if (light.shadow.mapSize.x !== size) {
      light.shadow.mapSize.set(size, size);
      // Force GL texture rebuild on next render
      if (light.shadow.map) {
        light.shadow.map.dispose();
        light.shadow.map = null;
      }
    }
  }

  // Aim the sun's shadow at a new zone. Zones without a sun shadow keep the
  // previous map while it fades out, so nothing is reallocated for them.
  _configureSunShadow(d) {
    if (!d.castShadow) return;
    this.dir.shadow.autoUpdate = true;
    if (d.shadowBias !== undefined) this.dir.shadow.bias = d.shadowBias;
    this._setShadowBounds(this.dir, d.shadowBounds);
    const baseSize = d.shadowMapSize || 1024;
    this._setShadowMapSize(this.dir, this.mobile ? Math.max(512, baseSize / 2) : baseSize);
  }

  // Once fully faded out, stop re-rendering the shadow map: the zone then
  // pays nothing for a shadow nobody sees.
  _settleSunShadow(d) {
    this.dir.shadow.intensity = d.castShadow ? 1 : 0;
    this.dir.shadow.autoUpdate = !!d.castShadow;
  }

  // Point the pool at a preset's accents. The number of VISIBLE lights only
  // depends on accentPoolForZone(), which is the same for every floor-1 zone.
  _assignAccents(preset, zoneIdx) {
    const size = accentPoolForZone(zoneIdx);
    for (const type of ['point', 'spot']) {
      const cfgs = (preset.accents || []).filter(a => (a.type === 'spot' ? 'spot' : 'point') === type);
      const slots = this.pool[type];
      while (slots.length < size[type]) slots.push(this._makeSlot(type));
      slots.forEach((slot, i) => {
        slot.light.visible = i < size[type];
        slot.from = slot.light.visible ? slot.light.intensity : 0;
        slot.cfg = cfgs[i] || null;
        slot.moved = false;
      });
    }
  }

  // e: 0→1. First half dims each light where it stands, second half brings it
  // up at its new place, so a light is never seen sliding across the room.
  _fadeAccents(e) {
    for (const slot of [...this.pool.point, ...this.pool.spot]) {
      if (e < 0.5) { slot.light.intensity = slot.from * (1 - 2 * e); continue; }
      if (!slot.moved) { this._aimSlot(slot); slot.moved = true; }
      slot.light.intensity = slot.cfg ? slot.cfg.intensity * (2 * e - 1) : 0;
    }
  }

  _makeSlot(type) {
    const light = type === 'spot' ? new THREE.SpotLight(0xffffff, 0) : new THREE.PointLight(0xffffff, 0);
    this.scene.add(light);
    if (light.target) this.scene.add(light.target);
    return { light, from: 0, cfg: null, moved: false };
  }

  _aimSlot({ light, cfg }) {
    if (!cfg) return;
    light.color.setHex(cfg.color);
    light.distance = cfg.distance ?? 0;
    light.decay = cfg.decay ?? 1.5;
    light.position.fromArray(cfg.position);
    if (light.isSpotLight) {
      light.angle = cfg.angle ?? Math.PI / 6;
      light.penumbra = cfg.penumbra ?? 0.4;
      if (cfg.target) light.target.position.fromArray(cfg.target);
    }
  }
}
