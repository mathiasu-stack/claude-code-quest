// gardenExtras.js: what the player brings into the Prompt Garden from elsewhere:
// a hat for Sprout, lanterns and a pond from the Desk Shop (ui/shop.js), and a
// pot of moonflowers for passing the optional chapter 16. Used by garden.js.

import * as THREE from 'three';
import { Brush } from './gardenKit.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const POND = [-5.7, 20.4], MOON = [8.3, 23.4];
const LAMPS = [[-3.75, 15.9], [3.75, 18.9], [-3.75, 22.4], [3.75, 22.4]];

const BUILD = {
  garden_lamps(b) {
    for (const [x, z] of LAMPS) {
      b.lathe(0xb8ad95, [[0, 0], [0.14, 0], [0.12, 0.08], [0.05, 0.12], [0, 0.12]], x, 0, z); b.rod(0x2f3a36, x, 0.1, z, x, 1.12, z, 0.028, 0.022, 8);
      b.box(0x2f3a36, x, 1.14, z, 0.24, 0.03, 0.24); b.box(0xffe9a0, x, 1.28, z, 0.17, 0.24, 0.17);
      for (const s of [-1, 1]) for (const t of [-1, 1]) b.rod(0x2f3a36, x + s * 0.1, 1.15, z + t * 0.1, x + s * 0.1, 1.42, z + t * 0.1, 0.011);
      b.add(new THREE.ConeGeometry(0.21, 0.15, 4), 0x2f3a36, x, 1.49, z, { ry: Math.PI / 4 }); b.ball(0xd9a441, x, 1.58, z, 0.025);
    }
  },
  pond(b) {
    const [x, z] = POND, r = b.r;
    b.add(new THREE.CircleGeometry(1.02, 36), 0x2f7f95, x, 0.05, z, { rx: -Math.PI / 2 }); b.add(new THREE.CircleGeometry(0.72, 30), 0x276c84, x, 0.052, z, { rx: -Math.PI / 2 });
    for (let i = 0; i < 20; i++) { const t = (i / 20) * 6.283; b.ball([0xd9cfb8, 0xc6bca4, 0xb8ad95][i % 3], x + Math.cos(t) * 1.08, 0.04, z + Math.sin(t) * 1.08, 0.17, { sy: 0.6 + r() * 0.3, sx: 1 + r() * 0.3, seg: 7, rows: 5, dark: 0.25 }); }
    for (const [dx, dz, s] of [[0.4, 0.2, 0.2], [-0.35, 0.42, 0.17], [0.12, -0.5, 0.21], [-0.5, -0.18, 0.15], [0.62, -0.22, 0.13]]) b.add(new THREE.CircleGeometry(s, 16, 0.3, 5.7), 0x5fa044, x + dx, 0.066, z + dz, { rx: -Math.PI / 2, ry: 0 });
    b.flower(V(x + 0.12, 0.07, z - 0.5), V(0, 1, 0), 0.13, 0xf7c6d8, 0xffc93c); b.flower(V(x - 0.35, 0.07, z + 0.42), V(0, 1, 0), 0.1, 0xffffff, 0xffc93c);
    for (const [dx, dz, t] of [[0.1, 0.1, 0.6], [-0.2, -0.35, 2.5]]) b.ball(0xff8a3c, x + dx, 0.056, z + dz, 0.07, { sx: 1.8, sy: 0.25, sz: 0.7, ry: t });
    for (let i = 0; i < 9; i++) { const px = x - 0.78 + r() * 0.3, pz = z + 0.72 + r() * 0.25, h = 0.6 + r() * 0.45; b.rod(0x6b9a3e, px, 0, pz, px + (r() - 0.5) * 0.1, h, pz, 0.011, 0.007, 4); if (i % 2) b.add(new THREE.CapsuleGeometry(0.022, 0.1, 3, 6), 0x6e4a2a, px, h, pz); }
  },
  moonflowers(b) {   // chapter 16
    const [x, z] = MOON, r = b.r;
    b.lathe(0x2c3a63, [[0, 0], [0.24, 0], [0.34, 0.42], [0.39, 0.42], [0.39, 0.5], [0.32, 0.5], [0, 0.45]], x, 0, z, { dark: 0.3 });
    b.add(new THREE.CylinderGeometry(0.352, 0.352, 0.03, 20, 1, true), 0xc9d3ee, x, 0.38, z);
    for (let i = 0; i < 3; i++) { const t = i * 2.094; b.rod(0xd9cfb8, x + Math.cos(t) * 0.22, 0.45, z + Math.sin(t) * 0.22, x, 1.95, z, 0.014, 0.012, 5); }
    for (let i = 0; i < 90; i++) { const f = i / 90, t = f * 17, s = 0.26 * (1 - f * 0.85), a = V(Math.cos(t + 1.2), -0.1, Math.sin(t + 1.2)).normalize(); b.leaf(V(x + Math.cos(t) * s, 0.5 + f * 1.4, z + Math.sin(t) * s), V(Math.cos(t), 0.5, Math.sin(t)).normalize(), a, 0.13, 0.11, [0x3f7a55, 0x4c8a62, 0x34684a][i % 3], 0.8 + r() * 0.3); }
    for (let i = 0; i < 13; i++) { const f = (i + 0.4) / 13, t = i * 2.4, s = 0.3 * (1 - f * 0.8); b.flower(V(x + Math.cos(t) * s, 0.62 + f * 1.3, z + Math.sin(t) * s), V(Math.cos(t), 0.35, Math.sin(t)).normalize(), 0.13, 0xeef1ff, 0xfff0b0); }
  },
};
const SOLID = { pond: [[POND, 2.2]], garden_lamps: LAMPS.map((p) => [p, 0.3]), moonflowers: [[MOON, 0.7]] };
const box = ([[x, z], s]) => ({ minX: x - s / 2, maxX: x + s / 2, minZ: z - s / 2, maxZ: z + s / 2, floor: 1 });

export class GardenExtras {
  constructor(ctx, root, paint) { this.ctx = ctx; this.root = root; this.paint = paint; this.made = new Map(); this.hat = null; }
  _has(id) {
    const p = this.ctx.progress(); if (!p) return false;
    if (id === 'moonflowers') { const side = (window.CURRICULUM || []).find((c) => c.sideQuest); return !!side && window.Progress.isChapterTestPassed(p, side); }
    return window.Progress.ownsItem(p, id);
  }
  colliders() { return Object.keys(SOLID).filter((id) => this._has(id)).flatMap((id) => SOLID[id].map(box)); }
  // Once a second: build what is new.
  sync() {
    const paint = this.paint(); if (!paint) return;   // the garden is still being made
    for (const id of Object.keys(BUILD)) {
      if (this.made.has(id) || !this._has(id)) continue;
      const b = new Brush(77); BUILD[id](b);
      const m = new THREE.Mesh(b.geometry(), paint); m.userData.floor = 1; m.visible = this.ctx.floor() === 1;
      this.root.add(m); this.made.set(id, m);
      for (const s of SOLID[id]) this.ctx.addCollider(box(s));
    }
  }
  // Sprout's hat sits on its head for good; a job that puts something else on takes its place.
  wearHat(sprout) {
    if (!sprout) return;
    if (!this.hat && this._has('sprout_hat')) {
      const b = new Brush(5), straw = 0xe9c97a;
      b.lathe(straw, [[0, 0.17], [0.09, 0.165], [0.125, 0.13], [0.135, 0.03], [0.27, 0], [0.275, 0.012], [0.14, 0.045]], 0, 0, 0, { dark: 0.15 });
      b.add(new THREE.CylinderGeometry(0.14, 0.145, 0.04, 18, 1, true), 0xc0392b, 0, 0.055, 0); b.flower(V(0.1, 0.07, 0.11), V(0.6, 0.2, 0.75).normalize(), 0.055, 0xffffff, 0xffc93c);
      const h = this.hat = new THREE.Mesh(b.geometry(), this.paint()); h.rotation.set(-0.06, 0, 0.09); h.position.copy(sprout.wear.position); sprout.wear.parent.add(h);
    }
    if (this.hat) this.hat.visible = sprout.wear.children.length === 0;
  }
}
