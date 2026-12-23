// nameTags.js — per-frame fade + (desktop) occlusion for character labels.
// Linear distance falloff between FULL_RANGE and FADE_RANGE.
// Closest NPC to the camera gets a slight emphasis bump (alpha +0.15).
// Also exports showSpeechBubble — a transient overhead text sprite used
// by story scenes (TWIST 1 staged exchange).

import * as THREE from 'three';

const FULL_RANGE = 6.5;   // fully opaque within this distance
const FADE_RANGE = 12;    // invisible beyond this distance
const EMPHASIS_BUMP = 0.18;

export class NameTagSystem {
  constructor({ camera, npcMeshes, walls, mobile }) {
    this.camera = camera;
    this.npcMeshes = npcMeshes;
    // Walls used for raycast occlusion (desktop only). Pass an array of
    // Mesh objects that are opaque; the system will skip occlusion check
    // entirely if this list is empty.
    this.walls = walls || [];
    this.mobile = !!mobile;
    this._raycaster = new THREE.Raycaster();
    this._tmpDir = new THREE.Vector3();
    this._tmpTarget = new THREE.Vector3();
  }

  // keepOut: screen rectangles (the touch buttons) no tag may be drawn over.
  update(keepOut = [], view = null) {
    if (!this.camera || !this.npcMeshes?.length) return;
    const cam = this.camera;
    let closest = null;
    let closestDist = Infinity;
    for (const m of this.npcMeshes) {
      const tag = this._findTagOnGroup(m);
      if (!tag) continue;
      // Rigs load after the NPC spawns: re-fit the tag height once the
      // rig is there (cheap bone lookup, tried at most every 1 s per NPC).
      if (!tag.userData._fit && m.visible) {
        const now = performance.now();
        if (!(tag.userData._fitTry > now - 1000)) {
          tag.userData._fitTry = now;
          const h = nameTagHeight(m, 0.28, null);
          if (h != null) { tag.position.y = h; tag.userData._fit = true; }
        }
      }
      tag.getWorldPosition(this._tmpTarget);
      const d = this._tmpTarget.distanceTo(cam.position);
      if (d < closestDist) { closestDist = d; closest = m; }
      tag.userData._distance = d;
    }

    for (const m of this.npcMeshes) {
      const tag = this._findTagOnGroup(m);
      if (!tag) continue;
      const d = tag.userData._distance;
      let alpha;
      if (d <= FULL_RANGE) alpha = 1;
      else if (d >= FADE_RANGE) alpha = 0;
      else alpha = 1 - (d - FULL_RANGE) / (FADE_RANGE - FULL_RANGE);

      // Occlusion: only on desktop, only if alpha > 0.
      if (!this.mobile && alpha > 0 && this.walls.length > 0) {
        tag.getWorldPosition(this._tmpTarget);
        this._tmpDir.subVectors(this._tmpTarget, cam.position).normalize();
        this._raycaster.set(cam.position, this._tmpDir);
        // Far = distance to tag minus tiny epsilon
        this._raycaster.far = this._tmpTarget.distanceTo(cam.position) - 0.05;
        const hit = this._raycaster.intersectObjects(this.walls, false);
        if (hit && hit.length > 0) alpha = Math.min(alpha, 0.1);
      }

      // Emphasize the closest NPC.
      if (m === closest && alpha > 0) alpha = Math.min(1, alpha + EMPHASIS_BUMP);

      // A tag right in front of the camera fills the screen; one under a touch
      // button hides its label.
      if (d < 2.2) alpha *= Math.max(0, (d - 1.4) / 0.8);
      if (alpha > 0 && view && keepOut.length && m.visible) {
        const v = tag.getWorldPosition(this._tmpTarget).project(cam);
        const x = view.left + (v.x + 1) / 2 * view.width, y = view.top + (1 - v.y) / 2 * view.height;
        // Half the tag's size on screen.
        const px = view.height / (2 * Math.tan(cam.fov * Math.PI / 360) * d);
        const w = tag.scale.x * px / 2, h = tag.scale.y * px / 2;
        if (keepOut.some((r) => x + w > r.left && x - w < r.right && y + h > r.top && y - h < r.bottom)) alpha = 0;
      }

      // Apply
      if (tag.material && tag.material.opacity !== alpha) {
        tag.material.opacity = alpha;
        tag.material.transparent = true;
      }
      tag.visible = alpha > 0.02;
    }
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

  setWalls(arr) { this.walls = arr; }
}

// ─── Transient speech bubble (Kedash Protocol, TWIST1-01 staging) ────────────
// Attaches a self-disposing text sprite above a character group. The
// sprite holds for `holdMs`, fades over `fadeMs`, then removes itself
// and disposes its GPU resources — no caller-side update loop needed.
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
