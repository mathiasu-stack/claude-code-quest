// lobby.js: the floor and the middle of the reception hall.
//
// The floor is terrazzo drawn on a canvas (it tiles, 512 px a metre) with brass
// joints every 2 m, a dark stone border and a compass star around the K. The
// star is real geometry, not a picture, so its edges stay sharp however close
// the camera comes. (The floor before this was one 22 m picture: a brown smear
// underfoot.) Around the K stands a ring of four curved benches with planters;
// the gaps between them point to the desk, the elevator side, the garden and
// the west door.

import * as THREE from 'three';
import { isLowGraphics } from '../lighting/quality.js';
import { Batch, brass, plainMaterial, familyMaterial } from './surfaces.js';
import { wordmarkSign } from './signage.js';

const HALF = 10.85, K = { x: 0, z: 1 };          // the K monument (receptionCenterpiece.js)
const BENCH = { r0: 2.36, r1: 2.86, r2: 3.36, half: 0.50, at: [45, 135, 225, 315] };   // planter r0-r1, seat r1-r2; half = half its angle (rad)
const STAR = 4.3, BAND = [4.45, 4.95];

// Seeded, so the stone is the same on every visit.
function rng(n) { return () => ((n = (n * 16807) % 2147483647) / 2147483647); }

let _terrazzo = null;
export function lobbyFloorMaterial() {
  if (_terrazzo) return _terrazzo;
  const low = isLowGraphics(), S = low ? 512 : 1024, c = document.createElement('canvas'), g = c.getContext('2d'), r = rng(11), u = S / 1024;
  c.width = c.height = S;
  g.fillStyle = '#ded6c6'; g.fillRect(0, 0, S, S);
  const chips = ['#c3b69f', '#b5a78e', '#efe9dc', '#f6f1e6', '#a89c88', '#8d8576', '#cfa98a', '#9aa39c'];
  for (let i = 0; i < 2600; i++) {
    const x = r() * S, y = r() * S, s = (2 + Math.pow(r(), 3) * 13) * u, n = 4 + Math.floor(r() * 3), a = r() * 6.28;
    g.fillStyle = chips[Math.floor(r() * chips.length)];
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {   // wraps, so the tile has no seam
      if (x + ox < -20 || x + ox > S + 20 || y + oy < -20 || y + oy > S + 20) continue;
      g.beginPath();
      for (let k = 0; k < n; k++) { const t = a + k / n * 6.28, q = s * (0.7 + 0.3 * Math.sin(k * 2.7 + i)); g.lineTo(x + ox + Math.cos(t) * q, y + oy + Math.sin(t) * q); }
      g.fill();
    }
  }
  const w = 9 * u;                                                // brass joint on the tile's edge
  g.fillStyle = '#a98b52'; g.fillRect(0, 0, S, w / 2); g.fillRect(0, S - w / 2, S, w / 2); g.fillRect(0, 0, w / 2, S); g.fillRect(S - w / 2, 0, w / 2, S);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(11, 11);
  map.anisotropy = low ? 2 : 8;
  _terrazzo = plainMaterial('terrazzo', { map, color: 0xffffff, roughness: low ? 0.6 : 0.38 });
  return _terrazzo;
}
const stone = (name, color) => plainMaterial(`lobby_${name}`, { color, roughness: isLowGraphics() ? 0.6 : 0.46 });

// Flat shapes on the floor, one mesh per material.
class Inlay {
  constructor() { this.by = new Map(); }
  tri(mat, y, ...pts) {   // pts: [x, z] three at a time
    if (!this.by.has(mat)) this.by.set(mat, []);
    const out = this.by.get(mat);
    for (let i = 0; i < pts.length; i += 3) {
      const [a, b, c] = pts.slice(i, i + 3), up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0;
      for (const p of up ? [a, b, c] : [a, c, b]) out.push(p[0], y, p[1]);
    }
  }
  ring(mat, y, r0, r1, seg = 96, a0 = 0, a1 = Math.PI * 2) {
    const at = (r, i) => { const t = a0 + (a1 - a0) * i / seg; return [K.x + Math.cos(t) * r, K.z + Math.sin(t) * r]; };
    for (let i = 0; i < seg; i++) this.tri(mat, y, at(r0, i), at(r1, i), at(r1, i + 1), at(r0, i), at(r1, i + 1), at(r0, i + 1));
  }
  addTo(scene) {
    for (const [mat, pos] of this.by) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
      const m = new THREE.Mesh(geo, mat);
      m.receiveShadow = true; m.userData.floor = 1; m.userData.surfaceTrim = true;
      scene.add(m);
    }
  }
}

function buildStar(scene) {
  const f = new Inlay(), navy = stone('navy', 0x1d2c4d), deep = stone('deep', 0x14203a), cream = stone('cream', 0xf3ecdd), sand = stone('sand', 0xcdb98f), gold = stone('gold', 0xb8924a), green = stone('green', 0x4d7564);
  f.ring(cream, 0.004, 0, BAND[0]);
  f.ring(gold, 0.006, BAND[0], BAND[0] + 0.05); f.ring(navy, 0.006, BAND[0] + 0.05, BAND[1] - 0.05); f.ring(gold, 0.006, BAND[1] - 0.05, BAND[1]);
  for (let i = 0; i < 48; i++) {   // studs in the band: long ones at the eight winds
    const t = i / 48 * Math.PI * 2, w = i % 6 ? 0.012 : 0.03, r0 = BAND[0] + 0.14, r1 = BAND[1] - 0.14;
    const p = (r, d) => [K.x + Math.cos(t + d) * r, K.z + Math.sin(t + d) * r];
    f.tri(gold, 0.008, p(r0, -w), p(r1, -w), p(r1, w), p(r0, -w), p(r1, w), p(r0, w));
  }
  // Points, each split into a light and a dark half as on a compass card.
  const point = (deg, len, wide, a, b, y) => {
    const t = deg * Math.PI / 180, dir = [Math.cos(t), Math.sin(t)], side = [-dir[1], dir[0]], base = len * 0.34;
    const P = (r, s) => [K.x + dir[0] * r + side[0] * s, K.z + dir[1] * r + side[1] * s];
    f.tri(a, y, P(0, 0), P(base, wide), P(len, 0)); f.tri(b, y, P(0, 0), P(base, -wide), P(len, 0));
  };
  for (let i = 0; i < 16; i++) if (i % 2) point(i * 22.5, STAR * 0.74, 0.34, sand, green, 0.006);
  for (let i = 0; i < 4; i++) point(45 + i * 90, STAR * 0.9, 0.58, gold, navy, 0.008);
  for (let i = 0; i < 4; i++) point(i * 90, STAR, 0.66, sand, deep, 0.010);
  f.ring(gold, 0.012, 1.86, 1.9); f.ring(deep, 0.012, 1.0, 1.86);
  // A dark border round the hall, brass on both edges.
  const b = new Batch(), at = HALF - 0.92, w = 0.34;
  for (const [m, a, c, y] of [[gold, 0, w, 0.003], [navy, 0.03, w - 0.03, 0.005]]) {
    for (const s of [-1, 1]) {
      const lo = Math.min(s * (at + a), s * (at + c)), hi = Math.max(s * (at + a), s * (at + c));
      b.plane(m, -at - c, at + c, lo, hi, y, 1);
      b.plane(m, lo, hi, -at - a, at + a, y, 1);
    }
  }
  b.addTo(scene, 0, 1);
  f.addTo(scene);
}

// A block bent round the K: r0-r1, y0-y1, angles a0-a1, with ends and top.
function arc(b, mat, r0, r1, y0, y1, a0, a1, scale = 1, seg = 12) {
  const P = (r, i, y) => { const t = a0 + (a1 - a0) * i / seg; return [K.x + Math.cos(t) * r, y, K.z + Math.sin(t) * r]; };
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
  const quad = (p, q, s, len, hi) => b._quad(mat, p, sub(q, p), sub(s, p), (v) => {
    const t = Math.atan2(v[2] - K.z, v[0] - K.x) * (r0 + r1) / 2, r = Math.hypot(v[0] - K.x, v[2] - K.z);
    return hi ? [r / scale, t / scale] : [t / scale, v[1] / scale];
  });
  for (let i = 0; i < seg; i++) {
    // Each piece is slightly a trapezium; two parallelograms of the outer size overlap by < 2 mm.
    quad(P(r1, i + 1, y0), P(r1, i, y0), P(r1, i + 1, y1));
    quad(P(r0, i, y0), P(r0, i + 1, y0), P(r0, i, y1));
  }
  const g = b._for(mat);   // the top as a real strip, so it has no gaps
  for (let i = 0; i < seg; i++) {
    const n = g.pos.length / 3;
    for (const [r, k] of [[r0, i], [r1, i], [r1, i + 1], [r0, i + 1]]) {
      const v = P(r, k, y1); g.pos.push(...v); g.nor.push(0, 1, 0);
      g.uv.push(r / scale, (a0 + (a1 - a0) * k / seg) * (r0 + r1) / 2 / scale);
    }
    g.idx.push(n, n + 2, n + 1, n, n + 3, n + 2);
  }
  for (const [i, s] of [[0, 1], [seg, -1]]) {
    const p = P(s > 0 ? r0 : r1, i, y0), q = P(s > 0 ? r1 : r0, i, y0);
    b._quad(mat, p, sub(q, p), [0, y1 - y0, 0], (v) => [Math.hypot(v[0] - K.x, v[2] - K.z) / scale, v[1] / scale]);
  }
}

function buildBenches(scene) {
  const b = new Batch(), low = isLowGraphics(), r = rng(29);
  const wood = familyMaterial('walnut_planks'), body = familyMaterial('walnut_panel', { tint: 0xe6d8cc }), base = stone('base', 0x2a3040), pale = stone('kerb', 0xe9e1d0), soil = plainMaterial('soil', { color: 0x3b2f27, roughness: 1 });
  const greens = [0x4d7043, 0x5f8450, 0x3f6040].map((c) => plainMaterial(`leaf${c}`, { color: c, roughness: 0.8, side: THREE.DoubleSide }));
  for (const deg of BENCH.at) {
    const m = deg * Math.PI / 180, a0 = m - BENCH.half, a1 = m + BENCH.half, { r0, r1, r2 } = BENCH;
    arc(b, base, r0 + 0.04, r2 - 0.10, 0, 0.07, a0 + 0.02, a1 - 0.02);
    arc(b, body, r1, r2 - 0.05, 0.07, 0.40, a0 + 0.012, a1 - 0.012, 1.5);
    arc(b, wood, r1, r2, 0.40, 0.455, a0, a1, 1.2);
    arc(b, pale, r0, r1, 0.07, 0.62, a0, a1);
    arc(b, brass(), r0 - 0.006, r1 + 0.006, 0.56, 0.575, a0 - 0.002, a1 + 0.002);
    arc(b, soil, r0 + 0.05, r1 - 0.05, 0.60, 0.624, a0 + 0.02, a1 - 0.02);
    const n = low ? 70 : 190;
    for (let i = 0; i < n; i++) {
      const t = a0 + 0.04 + (a1 - a0 - 0.08) * (i + r()) / n, q = r0 + 0.10 + (r1 - r0 - 0.20) * r();
      b.blade(greens[i % 3], K.x + Math.cos(t) * q, K.z + Math.sin(t) * q, 0.62, 0.26 + 0.30 * r(), 0.03 + 0.016 * r(), r() * 6.28, 0.05 + 0.16 * r());
    }
  }
  for (const mesh of b.addTo(scene, 0, 1)) { mesh.castShadow = true; mesh.userData.surfaceTrim = undefined; mesh.userData.noCameraWall = true; }
}

// The soft edge under the benches (High): contactShadows.js only knows boxes.
function benchShade(scene) {
  if (isLowGraphics()) return;
  const pos = [], col = [], idx = [], { r0, r2, half } = BENCH, rs = [r0 - 0.3, r0 + 0.05, r2 - 0.12, r2 + 0.24], n = 16;
  for (const deg of BENCH.at) {
    const m = deg * Math.PI / 180, base = pos.length / 3;
    for (let i = 0; i <= n; i++) {
      const t = m - half - 0.09 + (2 * half + 0.18) * i / n, end = Math.min(1, Math.min(i, n - i) / 2);
      rs.forEach((r, k) => { pos.push(K.x + Math.cos(t) * r, 0.018, K.z + Math.sin(t) * r); col.push(1, 1, 1, k % 3 ? 0.8 * end : 0); });
      if (i < n) for (let k = 0; k < 3; k++) { const p = base + i * 4 + k; idx.push(p, p + 4, p + 1, p + 1, p + 4, p + 5); }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x120c08, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  mesh.renderOrder = 2; mesh.userData.floor = 1; mesh.userData.surfaceTrim = true;
  scene.add(mesh);
}

// Rugs that turn the sofas along the walls into places to sit.
function buildRugs(scene) {
  const b = new Batch(), wool = familyMaterial('rug_wool', { tint: 0x3f5578 }), cream = familyMaterial('rug_wool', { tint: 0xe9dfcd }), scale = 1.2;
  for (const [x0, x1, z0, z1] of [[-9.3, -6.2, 2.5, 7.5], [6.2, 9.3, 2.8, 7.8], [6.5, 9.3, -4.0, 0.9]]) {
    const layer = (m, i, y) => b.box(m, x0 + i, x1 - i, 0, y, z0 + i, z1 - i, scale);
    layer(wool, 0, 0.010); layer(cream, 0.2, 0.013); layer(wool, 0.28, 0.016);
  }
  b.addTo(scene, 0, 1);
}

// The name on the wall behind the desk: a navy panel with the house wordmark in
// front of the letters that are part of the desk's model (another lettering, in
// pink and mint). The desk's wall is curved: 9.70 to 9.84 m behind the middle.
function buildDeskSign(scene) {
  const b = new Batch(), x = -0.04, z = -9.455, w = 1.72, y0 = 1.54, y1 = 2.50;
  b.box(plainMaterial('desk_navy', { color: 0x14203a, roughness: 0.5 }), x - w, x + w, y0, y1, z - 0.28, z);
  for (const [a, c, p, q] of [[-w, w, y0, y0 + 0.02], [-w, w, y1 - 0.02, y1], [-w, -w + 0.02, y0, y1], [w - 0.02, w, y0, y1]]) b.box(brass(), x + a - 0.004, x + c + 0.004, p, q, z - 0.02, z + 0.012);
  for (const m of b.addTo(scene, 0, 1)) m.userData.noCameraWall = true;
  const s = wordmarkSign(0.46);
  s.position.set(x, (y0 + y1) / 2, z + 0.006); s.userData.floor = 1; s.userData.surfaceTrim = true;
  scene.add(s);
}

export function buildLobbyFloor(scene) { buildStar(scene); buildBenches(scene); benchShade(scene); buildRugs(scene); buildDeskSign(scene); }

// Boxes that follow the bend; play.js registerStaticColliders adds them.
export function lobbyColliders() {
  const out = [], { r0, r2, half } = BENCH, n = 5;
  for (const deg of BENCH.at) for (let i = 0; i < n; i++) {
    const m = deg * Math.PI / 180, a = m - half + 2 * half * i / n, c = m - half + 2 * half * (i + 1) / n;
    const xs = [], zs = [];
    for (const t of [a, c]) for (const r of [r0, r2 - 0.03]) { xs.push(K.x + Math.cos(t) * r); zs.push(K.z + Math.sin(t) * r); }
    // the box of a slanted piece reaches past it at two corners: pull it in
    const t = 0.10, lo = (v) => Math.min(...v) + t, hi = (v) => Math.max(...v) - t;
    out.push({ minX: lo(xs), maxX: hi(xs), minZ: lo(zs), maxZ: hi(zs), floor: 1, round: true });   // round: benchShade draws its shadow
  }
  return out;
}
