// nameTags.js — name labels over people's heads.
// A tag shows when its owner is within SHOW_M of the player and in sight (no
// wall between them and the player, nor between the tag and the camera). It is
// drawn at a readable size at any distance, and tags that would cover each
// other are stacked; one that finds no room is left out until it does.
// Also exports showSpeechBubble — a transient overhead text sprite used
// by story scenes (TWIST 1 staged exchange).

import * as THREE from 'three';

const SHOW_M = 8;            // from the player
const HIDE_M = 8.6;          // a little farther, so a tag at the edge does not blink
const MIN_PX = 12, MAX_PX = 18;   // letter size on screen (CSS pixels)
const CANVAS_H = 96;         // makeNpcNameTag's canvas (512 x 96), letters `userData.fontPx` high
const SIGHT_MS = 180;        // how often one person's line of sight is checked again

export class NameTagSystem {
  // player: () => Object3D; walls: () => visible meshes that hide people behind them.
  constructor({ camera, npcMeshes, player, walls }) {
    this.camera = camera;
    this.npcMeshes = npcMeshes;
    this.player = player || (() => null);
    this.walls = walls || (() => []);
    this._ray = new THREE.Raycaster();
    this._dir = new THREE.Vector3();
    this._from = new THREE.Vector3();
    this._pos = new THREE.Vector3();
    this._last = 0;
  }

  _blocked(from, to, walls) {
    this._dir.subVectors(to, from);
    const len = this._dir.length();
    if (len < 0.3) return false;
    this._ray.set(from, this._dir.multiplyScalar(1 / len));
    this._ray.near = 0.1;
    this._ray.far = len - 0.15;
    return this._ray.intersectObjects(walls, false).length > 0;
  }

  _inSight(m, tagPos, walls) {
    const p = this.player()?.position;
    if (!walls.length || !p) return true;
    if (this._blocked(this.camera.position, tagPos, walls)) return false;
    this._from.set(p.x, p.y + 1.5, p.z);
    return !this._blocked(this._from, this._pos.set(m.position.x, m.position.y + 1.5, m.position.z), walls);
  }

  // keepOut: screen rectangles (the touch buttons) no tag may be drawn over.
  // hidden: nobody needs a label now (a conversation, a scene).
  update(keepOut = [], view = null, hidden = false) {
    if (!this.camera || !this.npcMeshes?.length || !view?.height) return;
    const cam = this.camera, now = performance.now();
    const dt = Math.min(0.1, (now - this._last) / 1000);
    this._last = now;
    const p = this.player()?.position;
    let walls = null;   // only looked up when somebody's line of sight is checked
    cam.updateMatrixWorld();
    const tanHalf = Math.tan(cam.fov * Math.PI / 360);
    const shown = [];
    for (const m of this.npcMeshes) {
      const tag = this._findTagOnGroup(m);
      if (!tag) continue;
      const u = tag.userData;
      const d = p ? Math.hypot(p.x - m.position.x, p.z - m.position.z) : Infinity;
      if (hidden || !m.visible || d > (u._want ? HIDE_M : SHOW_M)) { u._want = false; this._fade(tag, dt, hidden || !m.visible); continue; }
      // Rigs load after the NPC spawns: re-fit the tag height once the
      // rig is there (cheap bone lookup, tried at most every 1 s per NPC).
      if (!u._fit && !(u._fitTry > now - 1000)) {
        u._fitTry = now;
        const h = nameTagHeight(m, 0.28, null);
        if (h != null) { tag.position.y = h; u._fit = true; }
      }
      if (!u._size) u._size = { x: tag.scale.x, y: tag.scale.y };
      const at = tag.getWorldPosition(u._at || (u._at = new THREE.Vector3()));
      if (!(u._sightAt > now)) { walls ||= this.walls(); u._sight = this._inSight(m, at, walls); u._sightAt = now + SIGHT_MS * (0.8 + Math.random() * 0.4); }
      const v = this._pos.copy(at).applyMatrix4(cam.matrixWorldInverse);
      const depth = -v.z;
      if (!u._sight || depth < 0.4) { u._want = false; this._fade(tag, dt, depth < 0.4); continue; }
      // Letter size: as large as it would be out there, but always readable.
      const pxPerM = view.height / (2 * tanHalf * depth);
      const font = u.fontPx || 36;
      const wantPx = Math.min(MAX_PX, Math.max(MIN_PX, u._size.y * (font / CANVAS_H) * pxPerM));
      const hPx = wantPx * CANVAS_H / font;
      const s = hPx / (pxPerM * u._size.y);
      tag.scale.set(u._size.x * s, u._size.y * s, 1);
      v.applyMatrix4(cam.projectionMatrix);
      const x = view.left + (v.x + 1) / 2 * view.width, y = view.top + (1 - v.y) / 2 * view.height;
      const w = (u.textShare || 0.92) * u._size.x * s * pxPerM;
      shown.push({ tag, d, x, y, w, h: wantPx * 1.25, hPx });
    }
    // Nearest first; each following tag steps up until it is clear.
    shown.sort((a, b) => a.d - b.d);
    const placed = [];
    for (const t of shown) {
      const u = t.tag.userData;
      const hits = (y, list) => list.some((r) => t.x + t.w / 2 > r.left && t.x - t.w / 2 < r.right && y + t.h / 2 > r.top && y - t.h / 2 < r.bottom);
      let lift = 0;
      while (lift <= t.h * 2.2 && hits(t.y - lift, placed)) lift += t.h / 4;
      // At the bottom edge its owner is out of the picture: a label without a person.
      const ok = lift <= t.h * 2.2 && t.y < view.top + view.height * 0.93 && !hits(t.y - lift, keepOut);
      if (ok) {
        const y = t.y - lift;
        placed.push({ left: t.x - t.w / 2 - 4, right: t.x + t.w / 2 + 4, top: y - t.h / 2 - 1, bottom: y + t.h / 2 + 1 });
        u._lift = u._lift === undefined || u._alpha < 0.05 ? lift : u._lift + (lift - u._lift) * Math.min(1, dt * 10);
        t.tag.center.set(0.5, 0.5 - u._lift / t.hPx);
      }
      u._want = ok;
      this._fade(t.tag, dt, false);
    }
  }

  // Ease towards shown or hidden (about 0.15 s), or drop it at once.
  _fade(tag, dt, now) {
    const u = tag.userData, to = u._want ? 1 : 0;
    const a = u._alpha === undefined || now ? to : u._alpha + Math.sign(to - u._alpha) * Math.min(Math.abs(to - u._alpha), dt * 7);
    u._alpha = a;
    if (tag.material.opacity !== a) tag.material.opacity = a;
    tag.visible = a > 0.02;
  }

  // The tag was added in spawnNPC just above the head (nameTagHeight), directly to the character
  // group. Locate it via a Sprite child.
  _findTagOnGroup(group) {
    if (!group?.children) return null;
    for (let i = group.children.length - 1; i >= 0; i--) {
      const c = group.children[i];
      if (c.isSprite && !c.userData._isSpeechBubble) return c;
    }
    return null;
  }
}

// ─── Transient speech bubble (Kedash Protocol, TWIST1-01 staging) ────────────
// Attaches a self-disposing text sprite above a character group. The
// sprite holds for `holdMs`, fades over `fadeMs`, then removes itself
// and disposes its GPU resources — no caller-side update loop needed.
const _bubbleV = new THREE.Vector3();
export function showSpeechBubble(mesh, text, { holdMs = 3000, fadeMs = 1000, y = 2.85 } = {}) {
  if (!mesh || !text) return null;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const font = '600 26px "Segoe UI", system-ui, sans-serif';

  // Word-wrap to ~360px lines.
  ctx.font = font;
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const probe = line ? `${line} ${w}` : w;
    if (ctx.measureText(probe).width > 360 && line) { lines.push(line); line = w; }
    else line = probe;
  }
  if (line) lines.push(line);

  const lineH = 34;
  const padX = 22, padY = 16;
  const textW = Math.max(...lines.map(l => ctx.measureText(l).width));
  const w = Math.ceil(textW + padX * 2);
  const h = Math.ceil(lines.length * lineH + padY * 2);
  canvas.width = w; canvas.height = h;

  // Rounded bubble.
  const c2 = canvas.getContext('2d');
  const r = 14;
  c2.fillStyle = 'rgba(16, 24, 36, 0.88)';
  c2.beginPath();
  c2.moveTo(r, 0);
  c2.arcTo(w, 0, w, h, r);
  c2.arcTo(w, h, 0, h, r);
  c2.arcTo(0, h, 0, 0, r);
  c2.arcTo(0, 0, w, 0, r);
  c2.closePath();
  c2.fill();
  c2.font = font;
  c2.fillStyle = '#f5f1e6';
  c2.textAlign = 'center';
  c2.textBaseline = 'middle';
  lines.forEach((l, i) => c2.fillText(l, w / 2, padY + lineH * i + lineH / 2));

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, opacity: 1 });
  const sprite = new THREE.Sprite(mat);
  const worldScale = 0.0048;
  sprite.scale.set(w * worldScale, h * worldScale, 1);
  sprite.position.set(0, y, 0);
  sprite.renderOrder = 999;
  // Flagged so NameTagSystem._findTagOnGroup skips it — a bubble must
  // never hijack the name-tag distance fade.
  sprite.userData._isSpeechBubble = true;
  // On a narrow screen a speaker near the edge would lose half the sentence:
  // slide the bubble sideways until all of it is in view.
  sprite.onBeforeRender = (renderer, scene, cam) => {
    const e = sprite.matrixWorld.elements;
    _bubbleV.set(e[12], e[13], e[14]).applyMatrix4(cam.matrixWorldInverse);
    const px = cam.projectionMatrix.elements[0] / -_bubbleV.z;
    const x = _bubbleV.x * px, half = Math.hypot(e[0], e[1], e[2]) * px / 2, room = 0.96 - half;
    const fits = _bubbleV.z < 0 && Math.abs(x) < 1 && room > 0;
    sprite.center.x = fits ? 0.5 - (Math.max(-room, Math.min(room, x)) - x) / (2 * half) : 0.5;
  };
  mesh.add(sprite);

  const t0 = performance.now();
  function tick() {
    const t = performance.now() - t0;
    if (t >= holdMs + fadeMs || !sprite.parent) {
      if (sprite.parent) sprite.parent.remove(sprite);
      mat.dispose();
      tex.dispose();
      return;
    }
    if (t > holdMs) mat.opacity = 1 - (t - holdMs) / fadeMs;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  return sprite;
}

// Height (in the character group's local units) for its name tag: just
// above the top of the head. A fixed 2.30 m sat ~0.6 m above adults and
// over a metre above Ines, so with the chase camera looking down the label
// read as floating away from its owner (ch01 playtest, 2026-12-21).
// Rigged characters: the Head bone (the top of the head is ~0.2 m above it).
// Procedural stand-ins: their static mesh bounds. Returns `fallback` when the
// character has neither yet (its rig is still loading).
const _tagBox = new THREE.Box3();
const _tagTmp = new THREE.Box3();
const _tagV = new THREE.Vector3();
export function nameTagHeight(group, gap = 0.28, fallback = 2.30) {
  if (!group) return fallback;
  group.updateWorldMatrix(true, true);
  const sy = group.scale?.y || 1;
  let head = null, skinned = false;
  group.traverse((o) => {
    if (o.isSkinnedMesh) skinned = true;
    if (!head && o.isBone && /(^|[:_])Head$/i.test(o.name)) head = o;
  });
  if (head) {
    head.getWorldPosition(_tagV);
    const top = (_tagV.y + 0.2 - group.position.y) / sy;
    if (top > 0.6 && top < 2.6) return top + gap / sy;
    return fallback;
  }
  if (skinned) return fallback;   // rigged but no Head bone: keep the default
  _tagBox.makeEmpty();
  group.traverse((o) => {
    if (!o.isMesh || o.isSprite || !o.geometry) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    _tagTmp.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
    if (_tagTmp.max.y - _tagTmp.min.y < 0.05) return;
    _tagBox.union(_tagTmp);
  });
  if (_tagBox.isEmpty()) return fallback;
  const top = (_tagBox.max.y - group.position.y) / sy;
  if (!(top > 0.6 && top < 2.6)) return fallback;
  return top + gap / sy;
}
