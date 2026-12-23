// gardenKit.js: the garden's plants and small props, made in code.
//
// Everything is one mesh with colours per corner (Brush), drawn with one shared
// material: a bush of 300 leaves costs one draw call, and the whole hedge too.
// Leaves carry the normal of the bush, not of the leaf, so a bush is lit as a
// soft round thing. Nothing here casts a shadow or makes light.

import * as THREE from 'three';

// Seeded random numbers: the garden looks the same on every visit.
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const _c = new THREE.Color(), _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _n = new THREE.Matrix3();
const _q = new THREE.Quaternion(), _e = new THREE.Euler();
const _s = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _t = new THREE.Vector3(), _nn = new THREE.Vector3();

export const GREEN = [0x4f8a35, 0x5c9a3c, 0x6fae45, 0x437a30];
export const DEEP = [0x2f6a34, 0x397a3a, 0x2a5c30, 0x44863f];
const WOOD = 0x8a5a35, WOOD_D = 0x6b4428, STONE = 0xd9cfb8, STONE_D = 0xb8ad95, SOIL = 0x5a3f2a, CLAY = 0xc4683f, BRASS = 0xd9a441;

export class Brush {
  constructor(seed = 1) { this.pos = []; this.nor = []; this.col = []; this.idx = []; this.r = rng(seed); }
  vert(p, n, c, k = 1) {
    this.pos.push(p.x, p.y, p.z); this.nor.push(n.x, n.y, n.z); this.col.push(c.r * k, c.g * k, c.b * k);
    return this.pos.length / 3 - 1;
  }
  // Any three.js primitive, placed and painted. dark: shade at the bottom.
  add(geo, color, x = 0, y = 0, z = 0, { rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, dark = 0 } = {}) {
    _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _t.set(sx, sy, sz));
    _n.getNormalMatrix(_m); _c.set(color);
    const base = this.pos.length / 3, P = geo.attributes.position, N = geo.attributes.normal;
    geo.computeBoundingBox();
    const y0 = geo.boundingBox.min.y, h = geo.boundingBox.max.y - y0 || 1;
    for (let i = 0; i < P.count; i++) {
      const k = 1 - dark * (1 - (P.getY(i) - y0) / h);
      _a.fromBufferAttribute(P, i).applyMatrix4(_m); _b.fromBufferAttribute(N, i).applyMatrix3(_n).normalize();
      this.vert(_a, _b, _c, k);
    }
    if (geo.index) for (let i = 0; i < geo.index.count; i++) this.idx.push(base + geo.index.getX(i));
    else for (let i = 0; i < P.count; i++) this.idx.push(base + i);
    geo.dispose();
    return this;
  }
  box(color, x, y, z, w, h, d, o) { return this.add(new THREE.BoxGeometry(w, h, d), color, x, y, z, o); }
  rod(color, x0, y0, z0, x1, y1, z1, r0, r1 = r0, seg = 6) {
    const a = new THREE.Vector3(x0, y0, z0), b = new THREE.Vector3(x1, y1, z1), d = b.clone().sub(a), L = d.length();
    const g = new THREE.CylinderGeometry(r1, r0, L, seg, 1);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    return this.add(g, color, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  }
  ball(color, x, y, z, r, o = {}) { return this.add(new THREE.SphereGeometry(r, o.seg || 10, o.rows || 8), color, x, y, z, o); }
  lathe(color, pts, x = 0, y = 0, z = 0, o) { return this.add(new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), 16), color, x, y, z, o); }
  // One leaf or petal: a folded diamond from p along `a`, facing n.
  leaf(p, n, along, len, wid, color, k = 1, soft = n) {
    _b.crossVectors(n, along).normalize().multiplyScalar(wid / 2);
    _c.set(color);
    const mid = _t.copy(p).addScaledVector(along, len * 0.45);
    // Light comes from above: leaves on the side of a bush lean their light upwards,
    // or every hedge face would be nearly black.
    soft = _s.copy(soft); soft.y += 0.9; soft.normalize();
    const i0 = this.vert(p, soft, _c, k * 0.82);
    const i1 = this.vert(_v.copy(mid).add(_b), soft, _c, k);
    const i2 = this.vert(_v.copy(p).addScaledVector(along, len), soft, _c, k * 1.12);
    const i3 = this.vert(_v.copy(mid).sub(_b), soft, _c, k);
    // wound so that the front faces n (b = n x a points to its left)
    this.idx.push(i0, i3, i2, i0, i2, i1);
  }
  // A cloud of leaves on a (squashed) ball; box: spread over a box instead.
  bush(x, y, z, rx, ry, rz, count, { size = 0.13, colors = GREEN, core = true, low = -0.35, flowers = null, flowerCount = 0, flowerSize = 0.09 } = {}) {
    const r = this.r;
    if (core) this.ball(colors[0], x, y, z, 1, { sx: rx * 0.86, sy: ry * 0.86, sz: rz * 0.86, dark: 0.5, seg: 9, rows: 6 });
    const p = new THREE.Vector3(), n = new THREE.Vector3(), a = new THREE.Vector3(), soft = new THREE.Vector3();
    const spot = () => {
      const u = low + (1 - low) * r(), th = r() * Math.PI * 2, s = Math.sqrt(Math.max(0, 1 - u * u));
      n.set(s * Math.cos(th), u, s * Math.sin(th));
      p.set(x + n.x * rx * (0.88 + r() * 0.16), y + n.y * ry * (0.88 + r() * 0.16), z + n.z * rz * (0.88 + r() * 0.16));
    };
    for (let i = 0; i < count; i++) {
      spot();
      a.set(r() - 0.5, r() - 0.2, r() - 0.5).addScaledVector(n, -0.2).cross(n).cross(n).multiplyScalar(-1).normalize().addScaledVector(n, 0.35 + r() * 0.5).normalize();
      soft.copy(n).add(_nn.set(r() - 0.5, r() - 0.3, r() - 0.5).multiplyScalar(0.5)).normalize();
      const L = size * (0.75 + r() * 0.6);
      this.leaf(p, n.clone().sub(a.clone().multiplyScalar(n.dot(a))).normalize(), a, L, L * 0.62, colors[(r() * colors.length) | 0], 0.62 + 0.42 * (n.y * 0.5 + 0.5) + r() * 0.12, soft.clone());
    }
    for (let i = 0; i < flowerCount; i++) { spot(); if (n.y < -0.1) { n.y = Math.abs(n.y); } this.flower(p, n.clone(), flowerSize * (0.8 + r() * 0.5), flowers[(r() * flowers.length) | 0]); }
    return this;
  }
  // A round blossom of two rings of petals, facing n.
  flower(p, n, size, color, heart = null) {
    const r = this.r, up = Math.abs(n.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const u = new THREE.Vector3().crossVectors(up, n).normalize(), w = new THREE.Vector3().crossVectors(n, u), o = r() * 6;
    const c = p.clone().addScaledVector(n, size * 0.25);
    for (const [cnt, lift, len, k] of [[5, 0.25, 1, 0.92], [4, 0.8, 0.62, 1.1]]) {
      for (let i = 0; i < cnt; i++) {
        const t = o + (i / cnt) * Math.PI * 2 + lift;
        const a = u.clone().multiplyScalar(Math.cos(t)).addScaledVector(w, Math.sin(t)).addScaledVector(n, lift).normalize();
        const f = n.clone().addScaledVector(a, -n.dot(a)).normalize();
        this.leaf(c, f, a, size * len, size * len * 1.05, color, k, n.clone().addScaledVector(a, 0.35).normalize());
      }
    }
    if (heart) this.ball(heart, c.x + n.x * size * 0.2, c.y + n.y * size * 0.2, c.z + n.z * size * 0.2, size * 0.32, { seg: 6, rows: 4 });
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setIndex(this.idx);
    return g;
  }
}

// Outside is lit by the lobby's lights (no light may be added), so its colours
// are lifted instead: SUN multiplies every material here.
export const SUN = 1.75;
export function paintMaterial(opts = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0, side: THREE.DoubleSide, ...opts });
  m.color.setScalar(SUN);
  return m;
}

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ── Hedge ───────────────────────────────────────────────────────────────────
// A clipped box hedge: dark core, leaves on the top and on both long faces.
export function hedge(b, x0, x1, z0, z1, h, perM2) {
  const r = b.r, w = x1 - x0, d = z1 - z0;
  b.box(0x2f5f2c, (x0 + x1) / 2, h / 2 - 0.02, (z0 + z1) / 2, w - 0.08, h - 0.06, d - 0.08, { dark: 0.55 });
  const faces = [[V(0, 1, 0), w * d], [V(1, 0, 0), d * h], [V(-1, 0, 0), d * h], [V(0, 0, 1), w * h], [V(0, 0, -1), w * h]];
  for (const [n, area] of faces) {
    for (let i = 0, k = Math.round(area * perM2); i < k; i++) {
      const p = V(n.x ? (n.x > 0 ? x1 : x0) : x0 + r() * w, n.y ? h : r() * h, n.z ? (n.z > 0 ? z1 : z0) : z0 + r() * d).addScaledVector(n, -0.05 + r() * 0.05);
      const a = V(r() - 0.5, r() * 0.9 - 0.15, r() - 0.5); a.addScaledVector(n, -n.dot(a)).normalize().addScaledVector(n, 0.3 + r() * 0.4).normalize();
      const f = n.clone().addScaledVector(a, -n.dot(a)).normalize();
      const L = 0.12 + r() * 0.07, shade = 0.58 + 0.42 * (p.y / h) + r() * 0.14 + (n.y ? 0.1 : 0);
      b.leaf(p, f, a, L, L * 0.7, [0x4c8a38, 0x5a9a40, 0x3f7a33, 0x6aa84a][(r() * 4) | 0], shade, n.clone().add(V(r() - 0.5, r() * 0.6, r() - 0.5).multiplyScalar(0.5)).normalize());
    }
  }
}

export function ivy(b, x, z0, z1, h, count) {   // climbers on a wall whose face looks to +x
  const r = b.r, n = V(1, 0, 0);
  const stems = Array.from({ length: Math.round((z1 - z0) / 1.6) }, (_, i) => ({ z: z0 + 0.6 + i * 1.6 + r() * 0.5, top: h * (0.45 + r() * 0.55), w: 0.5 + r() * 0.5 }));
  for (const s of stems) b.rod(0x6b4a30, x + 0.02, 0, s.z, x + 0.03, s.top * 0.9, s.z + r() * 0.3, 0.025, 0.012, 4);
  for (let i = 0; i < count; i++) {
    const s = stems[(r() * stems.length) | 0], y = Math.pow(r(), 0.8) * s.top, sp = s.w * (0.35 + 0.65 * Math.sin((y / s.top) * Math.PI * 0.85 + 0.25));
    const p = V(x + 0.03 + r() * 0.12, y, s.z + (r() + r() - 1) * sp * 1.5);
    const a = V(0.35 + r() * 0.3, -0.6 + r() * 0.5, r() - 0.5).normalize();
    const L = 0.12 + r() * 0.08;
    b.leaf(p, n.clone().addScaledVector(a, -n.dot(a)).normalize(), a, L, L * 0.85, GREEN[(r() * 4) | 0], 0.7 + r() * 0.4, V(1, 0.3 + r() * 0.3, r() - 0.5).normalize());
  }
}

// ── What grows in a bed (origin in the middle of the bed, on the soil) ──────
function rows(w, d, nx, nz, f, r, j = 0.12) {
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) f(-w / 2 + (i + 0.5) * w / nx + (r() - 0.5) * j, -d / 2 + (k + 0.5) * d / nz + (r() - 0.5) * j, i, k);
}
export const PLANTS = {
  roses(b, w, d) {
    rows(w - 0.5, d - 0.5, 4, 2, (x, z) => b.bush(x, 0.32, z, 0.3, 0.3, 0.3, 70, { size: 0.12, colors: DEEP, flowers: [0xe0425a, 0xd62f4b, 0xf06a7a], flowerCount: 10, flowerSize: 0.1 }), b.r);
  },
  tulips(b, w, d) {
    const r = b.r, cols = [0xffc93c, 0xff7a59, 0xf25f8a, 0xfff1d6];
    rows(w - 0.3, d - 0.3, 9, 4, (x, z, i) => {
      const h = 0.34 + r() * 0.12, c = cols[(i + ((r() * 1.4) | 0)) % 4], lx = (r() - 0.5) * 0.06;
      b.rod(0x5f9e3f, x, 0, z, x + lx, h, z, 0.011, 0.009, 4);
      for (let k = 0; k < 3; k++) { const t = r() * 6.3; b.leaf(V(x, 0, z), V(-Math.cos(t) * 0.9, 0.4, -Math.sin(t) * 0.9).normalize(), V(Math.cos(t) * 0.42, 0.9, Math.sin(t) * 0.42).normalize(), 0.27 + r() * 0.08, 0.075, 0x5c9a48, 0.9, V(0, 1, 0)); }
      b.add(new THREE.SphereGeometry(0.055, 7, 5, 0, Math.PI * 2, 0.45, Math.PI - 0.45), c, x + lx, h + 0.05, z, { sy: 1.45, dark: 0.25 });
    }, r);
  },
  herbs(b, w, d) {
    const looks = [[0x7da05a, 0x8fb36a, 0x6b9150], [0x5f8f6a, 0x7aa98a, 0x54815c], [0x86ad3f, 0x9cc256, 0x74993a]];
    rows(w - 0.4, d - 0.4, 6, 3, (x, z, i) => b.bush(x, 0.14, z, 0.2, 0.18, 0.2, 44, { size: 0.075, colors: looks[(i / 2) | 0], low: 0, flowers: [0xc9a6e8, 0xf4eefc], flowerCount: i < 2 ? 6 : 0, flowerSize: 0.03 }), b.r);
  },
  beans(b, w, d) {
    rows(w - 0.4, d - 0.5, 5, 2, (x, z, i, k) => {
      const bent = i === 4 && k === 0, top = V(x + (bent ? 0.35 : 0), bent ? 0.75 : 1.25, z);
      b.rod(WOOD, x, 0, z, bent ? x + 0.35 : x, bent ? 0.75 : 1.35, z, 0.018, 0.015, 5);
      for (let j = 0; j < 5; j++) { const t = (j + 0.6) / 5.4; b.bush(x + (top.x - x) * t, top.y * t, z, 0.13, 0.14, 0.13, 16, { size: 0.12, core: false, low: -0.6, flowers: [0xff7f6e], flowerCount: 1, flowerSize: 0.04 }); }
    }, b.r, 0.05);
  },
  tomatoes(b, w, d) {
    const r = b.r;
    rows(w - 0.5, d - 0.5, 4, 2, (x, z, i, k) => {
      b.rod(WOOD, x, 0, z, x, 0.95, z, 0.016, 0.014, 5);
      b.bush(x, 0.45, z, 0.24, 0.4, 0.24, 60, { size: 0.13, core: false, low: -0.8 });
      for (let j = 0; j < 5; j++) { const t = r() * 6.3; b.ball(i === 3 && k ? 0x9cb84a : 0xe03a26, x + Math.cos(t) * 0.23, 0.22 + r() * 0.5, z + Math.sin(t) * 0.23, 0.055, { seg: 8, rows: 6 }); }
    }, r);
  },
  fern(b) { fern(b, 0, 0, 0, 0.95, 26); },
  seedlings(b, w, d) {
    rows(w - 0.6, d - 0.5, 5, 2, (x, z) => { pot(b, x, 0, z, 0.11, 0.16, CLAY); sprig(b, x, 0.16, z, 0.17); }, b.r, 0.02);
  },
};
function fern(b, x, y, z, len, n) {
  const r = b.r;
  for (let i = 0; i < n; i++) {
    const t = i * 2.4, tilt = 0.35 + (i / n) * 0.75, L = len * (0.75 + r() * 0.35);
    let p = V(x, y, z);
    for (let s = 0; s < 9; s++) {
      const f = s / 9, a = tilt + f * 1.25, dir = V(Math.cos(t) * Math.sin(a), Math.cos(a), Math.sin(t) * Math.sin(a));
      const q = p.clone().addScaledVector(dir, L / 9), side = V(-Math.sin(t), 0, Math.cos(t)), n2 = side.clone().cross(dir).normalize(); if (n2.y < 0) n2.negate();
      const wl = L * 0.2 * (1 - f * 0.85);
      for (const sg of [-1, 1]) b.leaf(q, n2, side.clone().multiplyScalar(sg).addScaledVector(dir, 0.45).normalize(), wl, wl * 0.4, i % 3 ? 0x5fa044 : 0x79b852, 0.72 + f * 0.4, V(0, 1, 0).addScaledVector(dir, 0.4).normalize());
      p = q;
    }
  }
}
function pot(b, x, y, z, r, h, color) {
  b.lathe(color, [[0, 0], [r * 0.7, 0], [r * 0.95, h * 0.8], [r * 1.1, h * 0.8], [r * 1.1, h], [r * 0.92, h], [r * 0.9, h * 0.86], [0, h * 0.86]], x, y, z, { dark: 0.25 });
  b.add(new THREE.CircleGeometry(r * 0.92, 12), SOIL, x, y + h * 0.88, z, { rx: -Math.PI / 2 });
}
function sprig(b, x, y, z, h) {
  b.rod(0x6fae45, x, y, z, x, y + h * 0.7, z, 0.008, 0.006, 4);
  for (let k = 0; k < 4; k++) { const t = k * 1.57 + 0.4; b.leaf(V(x, y + h * 0.6, z), V(-Math.cos(t) * 0.5, 0.86, -Math.sin(t) * 0.5).normalize(), V(Math.cos(t) * 0.8, 0.55, Math.sin(t) * 0.8).normalize(), h * 0.55, h * 0.28, 0x7cbc4e, 1, V(0, 1, 0)); }
}
function lavender(b, x, z, w, d, n) {
  const r = b.r;
  for (let i = 0; i < n; i++) {
    const px = x + (r() - 0.5) * w, pz = z + (r() - 0.5) * d;
    b.bush(px, 0.12, pz, 0.17, 0.16, 0.17, 18, { size: 0.12, colors: [0x7f9a78, 0x91ab88, 0x6d8a69], core: false, low: 0 });
    for (let k = 0; k < 9; k++) { const t = r() * 6.3, s = 0.05 + r() * 0.13, h = 0.38 + r() * 0.16, x1 = px + Math.cos(t) * s * 1.7, z1 = pz + Math.sin(t) * s * 1.7;
      b.rod(0x86a07c, px + Math.cos(t) * s * 0.5, 0.1, pz + Math.sin(t) * s * 0.5, x1, h, z1, 0.005, 0.004, 3);
      b.add(new THREE.ConeGeometry(0.022, 0.13, 5), [0x8d6fc9, 0xa083dd, 0x7a5cb8][k % 3], x1, h + 0.05, z1); }
  }
}
function duckShape(b, x, y, z, s, leafy) {   // a duck looking to -z
  const parts = [[0, 0.42, 0.05, 0.36, 0.3, 0.48], [0, 0.86, -0.3, 0.2, 0.2, 0.21], [0, 0.62, -0.24, 0.13, 0.2, 0.13], [0, 0.6, 0.5, 0.12, 0.13, 0.16]];
  for (const [px, py, pz, a, c, d] of parts) {
    if (leafy) b.bush(x + px * s, y + py * s, z + pz * s, a * s, c * s, d * s, Math.round(620 * a * s), { size: 0.09, colors: GREEN, low: -0.8 });
    else b.ball(0xfff6e0, x + px * s, y + py * s, z + pz * s, 1, { sx: a * s, sy: c * s, sz: d * s, dark: 0.12 });
  }
  if (!leafy) {
    b.add(new THREE.ConeGeometry(0.075 * s, 0.2 * s, 8), 0xf29a2e, x, y + 0.84 * s, z - 0.57 * s, { rx: -Math.PI / 2, sx: 1.3 });
    for (const e of [-1, 1]) { b.ball(0x1c1c1c, x + e * 0.13 * s, y + 0.92 * s, z - 0.44 * s, 0.026 * s, { seg: 6, rows: 5 }); b.box(0xf29a2e, x + e * 0.13 * s, y + 0.03, z - 0.04, 0.13 * s, 0.04, 0.22 * s); }
  }
}

// ── Things Sprout holds, wears, or leaves lying about ───────────────────────
const sheet = (b, w, h, lines, x = 0, y = 0, z = 0, ry = 0, color = 0xfbf6e6) => {
  b.box(color, x, y, z, w, h, 0.012, { ry });
  for (let i = 0; i < lines; i++) b.box(0x6d7a90, x, y + h * 0.32 - i * h * 0.17, z - 0.009, w * (i === lines - 1 ? 0.4 : 0.7), h * 0.045, 0.004, { ry });
};
const flat = (b, x, z, w, d, ry) => { b.box(0xfbf6e6, x, 0.02, z, w, 0.01, d, { ry }); for (let i = 0; i < 4; i++) b.box(0x6d7a90, x, 0.027, z + (i - 1.5) * d * 0.17, w * 0.65, 0.003, d * 0.04); };
export const THINGS = {
  paper: (b) => sheet(b, 0.34, 0.44, 5), card: (b) => sheet(b, 0.34, 0.22, 3, 0, 0, 0, 0, 0xffe9b0), list: (b) => sheet(b, 0.2, 0.44, 5),
  postcard: (b) => { sheet(b, 0.36, 0.25, 0, 0, 0, 0, 0, 0xfdfdf5); b.box(0x7cc4ea, 0, 0.03, -0.009, 0.32, 0.14, 0.004); b.box(0x2f7fb5, 0, -0.05, -0.009, 0.32, 0.06, 0.004); b.ball(0xffd84a, 0.09, 0.05, -0.008, 0.03, { sz: 0.2 }); },
  note: (b) => flat(b, 0, 0, 0.4, 0.5, 0.3),
  receipt: (b) => { for (let i = 0; i < 7; i++) b.box(0xfdfaf0, (i % 2) * 0.03, 0.025 + (i % 3) * 0.012, i * 0.22, 0.24, 0.008, 0.24, { rx: (i % 2 ? 1 : -1) * 0.12 }); for (let i = 0; i < 20; i++) b.box(0x5b6577, 0.01, 0.055, -0.05 + i * 0.07, 0.16, 0.003, 0.012); },
  papers: (b) => { const r = b.r; for (let i = 0; i < 16; i++) b.box(0xfbf6e6, (r() - 0.5) * 0.3, 0.02 + i * 0.028, (r() - 0.5) * 0.3, 0.42, 0.018, 0.54, { ry: r() * 6 }); },
  signs: (b) => { const r = b.r; for (let i = 0; i < 7; i++) { b.box(0xc79a63, (r() - 0.5) * 0.6, 0.05 + i * 0.05, (r() - 0.5) * 0.5, 0.42, 0.04, 0.22, { ry: r() * 6, rx: (r() - 0.5) * 0.5 }); } },
  flags: (b) => { const c = [0xf25f8a, 0xffc93c, 0x5bb5e0, 0x8bcf6b]; for (let i = 0; i < 9; i++) { const x = -1.35 + i * 0.34, y = 1 - Math.sin((i / 8) * Math.PI) * 0.22; b.add(new THREE.ConeGeometry(0.13, 0.24, 3), c[i % 4], x, y - 0.1, 0, { rx: Math.PI, sz: 0.15 }); if (i) b.rod(0xf5efe0, x - 0.34, 1 - Math.sin(((i - 1) / 8) * Math.PI) * 0.22 + 0.02, 0, x, y + 0.02, 0, 0.007); } for (const x of [-1.4, 1.42]) b.rod(WOOD, x, 0, 0, x, 1.12, 0, 0.022); },
  fish: (b) => { for (const [x, z, t, c] of [[-0.6, 0.35, 0.5, 0xff8a3c], [0.7, -0.2, 2.6, 0xf2b63c]]) { b.ball(c, x, 0.62, z, 0.13, { sx: 1.7, sz: 0.55, ry: t, rz: 0.5 }); b.add(new THREE.ConeGeometry(0.1, 0.16, 4), c, x - Math.cos(t) * 0.24, 0.5, z + Math.sin(t) * 0.24, { rz: -1.1, sz: 0.4, ry: t }); } },
  bird: (b) => { b.ball(0x8a6238, 0, 0.1, 0, 0.09, { sx: 0.9, sz: 1.25 }); b.ball(0x9c7345, 0, 0.21, -0.07, 0.062); b.add(new THREE.ConeGeometry(0.016, 0.06, 5), 0xf0b040, 0, 0.21, -0.15, { rx: -Math.PI / 2 }); b.box(0x6b4a28, 0, 0.18, 0.13, 0.05, 0.012, 0.13, { rx: -0.9 }); for (const s of [-1, 1]) b.ball(0x141414, s * 0.045, 0.225, -0.1, 0.011, { seg: 5, rows: 4 }); b.add(new THREE.TorusGeometry(0.13, 0.045, 6, 12), 0xa8824f, 0, 0.03, 0, { rx: Math.PI / 2 }); },
  weeds: (b) => { const r = b.r; for (let i = 0; i < 16; i++) { const x = (r() + r() - 1) * 1.1, z = (r() + r() - 1) * 0.55; for (let k = 0; k < 7; k++) { const t = r() * 6.3; b.leaf(V(x, 0, z), V(-Math.cos(t) * 0.8, 0.6, -Math.sin(t) * 0.8).normalize(), V(Math.cos(t) * 0.5, 0.85, Math.sin(t) * 0.5).normalize(), 0.2 + r() * 0.24, 0.05, 0x9db24a, 0.9, V(0, 1, 0)); } if (i % 3 === 0) b.flower(V(x, 0.3, z), V(0, 1, 0), 0.05, 0xffd84a); } },
  crate: (b) => { for (const [x, z, w, d] of [[0, 0.14, 0.42, 0.02], [0, -0.14, 0.42, 0.02], [0.2, 0, 0.02, 0.3], [-0.2, 0, 0.02, 0.3]]) { b.box(0xb98450, x, -0.02, z, w, 0.07, d); b.box(0xb98450, x, 0.08, z, w, 0.07, d); } b.box(WOOD_D, 0, -0.05, 0, 0.4, 0.02, 0.28); const r = b.r; for (let i = 0; i < 11; i++) b.ball(0xe03a26, (r() - 0.5) * 0.3, 0.1 + r() * 0.05, (r() - 0.5) * 0.2, 0.052, { seg: 8, rows: 6 }); },
  mug: (b) => { b.lathe(0xf4f0e6, [[0, 0], [0.07, 0], [0.075, 0.15], [0.065, 0.15], [0.06, 0.13], [0, 0.13]]); b.add(new THREE.TorusGeometry(0.04, 0.012, 6, 10), 0xf4f0e6, 0.09, 0.075, 0); b.add(new THREE.CircleGeometry(0.06, 12), 0x5a3a22, 0, 0.133, 0, { rx: -Math.PI / 2 }); },
  teapot: (b) => { b.ball(0x7fb7c9, 0, 0.2, 0, 0.2, { sy: 0.85, dark: 0.2 }); b.lathe(0x7fb7c9, [[0.09, 0], [0.05, 0.04], [0, 0.045]], 0, 0.36, 0); b.ball(BRASS, 0, 0.42, 0, 0.03); b.rod(0x7fb7c9, 0.15, 0.18, 0, 0.32, 0.32, 0, 0.04, 0.022, 8); b.add(new THREE.TorusGeometry(0.1, 0.02, 6, 14), 0x7fb7c9, -0.2, 0.22, 0); },
  book: (b) => { b.box(0x27436b, 0, 0.62, 0, 0.62, 0.05, 0.46, { rx: 0.3 }); b.box(0xfbf6e6, 0, 0.665, -0.01, 0.58, 0.05, 0.42, { rx: 0.3 }); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) b.box(0x8b93a3, s * 0.14, 0.76 - i * 0.026, -0.17 + i * 0.075, 0.2, 0.004, 0.012, { rx: 0.3 }); b.box(0x8b6a48, 0, 0.665, 0, 0.012, 0.056, 0.43, { rx: 0.3 }); b.rod(WOOD, 0, 0, 0, 0, 0.6, 0, 0.05, 0.04, 8); b.box(WOOD_D, 0, 0.03, 0, 0.42, 0.06, 0.36); },
  cabbage: (b) => { b.ball(0x9cc46a, 0, 0, 0, 0.14, { seg: 10 }); b.bush(0, 0, 0, 0.16, 0.14, 0.16, 26, { size: 0.2, core: false, colors: [0x8fbd5e, 0xa9d07a, 0x7fae50], low: -0.6 }); },
  redroses: (b) => posy(b, [0xd62f4b, 0xe0425a], 12), whiteroses: (b) => posy(b, [0xfffaf0], 3), bouquet: (b) => posy(b, [0xe0425a, 0xffc93c, 0xc9a6e8], 7),
  onions: (b) => { for (let i = 0; i < 8; i++) { const t = (i / 8) * 6.283; b.lathe(0xd9a05a, [[0, -0.05], [0.055, -0.01], [0.05, 0.03], [0.012, 0.075], [0, 0.11]], Math.cos(t) * 0.17, 0, Math.sin(t) * 0.17); } b.add(new THREE.TorusGeometry(0.17, 0.012, 5, 18), 0xc9b27a, 0, -0.01, 0, { rx: Math.PI / 2 }); },
  stone: (b) => { b.ball(0xbdb6a6, 0, 0.3, 0, 0.55, { sy: 0.72, sz: 0.5, seg: 7, rows: 6, dark: 0.3 }); b.box(0x7c7565, 0, 0.42, -0.262, 0.5, 0.03, 0.02); b.box(0x7c7565, 0, 0.32, -0.27, 0.36, 0.03, 0.02); },
  pot: (b) => { pot(b, 0, 0, 0, 0.13, 0.2, 0xc93a2b); b.bush(0, 0.27, 0, 0.13, 0.1, 0.13, 22, { size: 0.09, low: 0, flowers: [0xff5a4a], flowerCount: 7, flowerSize: 0.04 }); },
  redpots: (b) => { for (const x of [-0.36, 0, 0.36]) { pot(b, x, 0, 0, 0.14, 0.22, 0xc93a2b); b.bush(x, 0.29, 0, 0.14, 0.11, 0.14, 24, { size: 0.09, low: 0, flowers: [0xff5a4a, 0xff8a7a], flowerCount: 8, flowerSize: 0.042 }); } },
  basket: (b) => basket(b, 0.2, 0.2, 5), bigbasket: (b) => basket(b, 0.46, 0.5, 34), tower: (b) => { basket(b, 0.2, 0.2, 6); const r = b.r, c = [0xc93a2b, 0x5bb5e0, 0x7a5a3a, 0xffc93c, 0x8bcf6b, 0xb9b0a0]; for (let i = 0; i < 9; i++) b.box(c[i % 6], (r() - 0.5) * 0.14, 0.24 + i * 0.09, (r() - 0.5) * 0.12, 0.13 + r() * 0.14, 0.085, 0.13 + r() * 0.1, { ry: r() * 3, rz: (r() - 0.5) * 0.3 }); },
  ballbush: (b) => b.bush(0, 0.55, 0, 0.56, 0.55, 0.56, 520, { size: 0.13, colors: DEEP, low: -0.9, flowers: [0x8fce5c], flowerCount: 10, flowerSize: 0.05 }),
  duckbush: (b) => duckShape(b, 0, 0, 0, 1.15, true), duck: (b) => duckShape(b, 0, 0, 0, 0.5, false),
  pots: (b) => { for (let i = 0; i < 6; i++) pot(b, -0.9 + (i % 3) * 0.9, 0, i < 3 ? -0.3 : 0.32, 0.17, 0.25, CLAY); },
  upsidepots: (b) => { for (let i = 0; i < 6; i++) { const x = -0.9 + (i % 3) * 0.9, z = i < 3 ? -0.3 : 0.32; b.lathe(CLAY, [[0.187, 0], [0.187, 0.05], [0.16, 0.05], [0.12, 0.25], [0, 0.25]], x, 0, z, { dark: 0.25 }); for (let k = 0; k < 4; k++) { const t = k * 1.57; b.leaf(V(x + Math.cos(t) * 0.16, 0.02, z + Math.sin(t) * 0.16), V(0, 1, 0), V(Math.cos(t), 0.12, Math.sin(t)).normalize(), 0.13, 0.06, 0x7cbc4e, 0.9); } } },
  daisy: (b) => { b.rod(0x6fae45, 0, 0, 0, 0, 0.3, 0, 0.012, 0.01, 5); b.flower(V(0, 0.3, 0), V(0, 0.86, -0.5).normalize(), 0.13, 0xffffff, 0xffc93c); for (let k = 0; k < 4; k++) { const t = k * 1.6; b.leaf(V(0, 0.01, 0), V(0, 1, 0), V(Math.cos(t), 0.3, Math.sin(t)).normalize(), 0.15, 0.06, 0x5fa044); } },
  trowel: (b) => { b.rod(WOOD, 0, 0.02, 0, 0, 0.17, 0, 0.022, 0.018, 8); b.rod(0xb9bec6, 0, 0.02, 0, 0, -0.06, 0, 0.009); b.add(new THREE.ConeGeometry(0.055, 0.17, 4), 0xc9ced6, 0, -0.13, 0, { rx: Math.PI, sz: 0.3 }); },
  digger: (b) => {
    for (const s of [-1, 1]) { b.box(0x3a3a3c, s * 0.62, 0.22, 0, 0.34, 0.42, 1.9); for (const z of [-0.7, 0, 0.7]) b.add(new THREE.CylinderGeometry(0.15, 0.15, 0.36, 12), 0x6f6f72, s * 0.62, 0.22, z, { rz: Math.PI / 2 }); }
    b.box(0xf2b632, 0, 0.62, 0.1, 1.35, 0.4, 1.5); b.box(0xf2b632, 0.3, 1.02, 0.5, 0.7, 0.42, 0.6); b.box(0x30343c, -0.36, 1.2, 0.05, 0.56, 0.75, 0.75); b.box(0xf2b632, -0.36, 1.61, 0.05, 0.64, 0.08, 0.85);
    b.rod(0xe0a020, 0.3, 0.85, -0.5, 0.3, 1.95, -1.5, 0.12, 0.1, 4); b.rod(0xe0a020, 0.3, 1.95, -1.5, 0.3, 0.95, -2.3, 0.1, 0.08, 4); b.add(new THREE.CylinderGeometry(0.3, 0.3, 0.6, 10, 1, false, 0, Math.PI), 0x55585e, 0.3, 0.75, -2.32, { rz: Math.PI / 2 });
  },
  station: (b) => weatherStation(b, 0, 0, 0, 1.9),
  gate: (b) => gate(b, 0, 0, 0, 0),
  lantern: (b) => { b.box(0x3a3f46, 0, 0, 0, 0.15, 0.02, 0.15); b.box(0xffe08a, 0, 0.09, 0, 0.1, 0.15, 0.1); b.add(new THREE.ConeGeometry(0.12, 0.08, 4), 0x3a3f46, 0, 0.2, 0, { ry: Math.PI / 4 }); b.add(new THREE.TorusGeometry(0.035, 0.008, 5, 10), BRASS, 0, 0.26, 0); },
  lavender: (b) => { for (const x of [-0.35, 0, 0.35]) { pot(b, x, 0, 0, 0.13, 0.18, CLAY); } const h = new Brush(5); lavender(h, 0, 0, 0.8, 0.1, 4); for (let i = 1; i < h.pos.length; i += 3) h.pos[i] += 0.12; merge(b, h); },
};
function merge(b, h) { const base = b.pos.length / 3; b.pos.push(...h.pos); b.nor.push(...h.nor); b.col.push(...h.col); for (const i of h.idx) b.idx.push(base + i); }
function posy(b, colors, n) {
  const r = b.r;
  b.add(new THREE.ConeGeometry(0.13, 0.26, 10, 1, true), 0xf3e8cf, 0, -0.02, 0, { rx: Math.PI });
  for (let i = 0; i < n; i++) { const t = i * 2.4, s = 0.035 * Math.sqrt(i) + (n < 4 ? 0.05 : 0), p = V(Math.cos(t) * s, 0.16 - s * 0.4, Math.sin(t) * s); b.flower(p, V(p.x * 3, 1, p.z * 3).normalize(), 0.075, colors[i % colors.length]); }
  for (let i = 0; i < 10; i++) { const t = r() * 6.3; b.leaf(V(Math.cos(t) * 0.06, 0.09, Math.sin(t) * 0.06), V(-Math.cos(t) * 0.5, 0.85, -Math.sin(t) * 0.5).normalize(), V(Math.cos(t), 0.5, Math.sin(t)).normalize(), 0.13, 0.06, 0x5c9a3c); }
}
function basket(b, r0, h, n) {
  b.lathe(0xc79a5a, [[0, 0], [r0 * 0.75, 0], [r0, h], [r0 * 0.93, h], [r0 * 0.7, 0.03], [0, 0.03]], 0, 0, 0, { dark: 0.3 });
  for (const f of [0.35, 0.7, 1]) b.add(new THREE.TorusGeometry(r0 * (0.75 + 0.25 * f) + 0.004, 0.012, 5, 20), 0xa87c40, 0, h * f, 0, { rx: Math.PI / 2 });
  const r = b.r, c = [0x9db24a, 0xc4683f, 0x7a5a3a, 0x5bb5e0, 0xe0c060];
  for (let i = 0; i < n; i++) { const t = r() * 6.3, s = Math.sqrt(r()) * r0 * 0.7; b.ball(c[i % 5], Math.cos(t) * s, h * (0.9 + r() * 0.3), Math.sin(t) * s, 0.05 + r() * 0.03, { seg: 6, rows: 5 }); }
}
function weatherStation(b, x, y, z, h) {
  b.rod(BRASS, x, y, z, x, y + h, z, 0.035, 0.022, 8); b.lathe(STONE, [[0, 0], [0.2, 0], [0.18, 0.09], [0.06, 0.14], [0, 0.14]], x, y, z);
  b.box(0xf4efe2, x, y + h * 0.55, z, 0.26, 0.3, 0.22); for (let i = 0; i < 4; i++) b.box(0xcfc6b2, x, y + h * 0.55 - 0.1 + i * 0.065, z - 0.115, 0.22, 0.018, 0.02);
  for (let i = 0; i < 3; i++) { const t = (i / 3) * 6.283; b.rod(BRASS, x, y + h, z, x + Math.cos(t) * 0.2, y + h, z + Math.sin(t) * 0.2, 0.009); b.ball(BRASS, x + Math.cos(t) * 0.21, y + h, z + Math.sin(t) * 0.21, 0.05, { seg: 8, rows: 6 }); }
  b.box(BRASS, x, y + h * 0.82, z, 0.5, 0.02, 0.02); b.add(new THREE.ConeGeometry(0.05, 0.12, 4), BRASS, x + 0.3, y + h * 0.82, z, { rz: -Math.PI / 2, sz: 0.3 }); b.box(BRASS, x - 0.25, y + h * 0.82, z, 0.12, 0.12, 0.012);
}
function gate(b, x, y, z, ry) {
  const g = new Brush(3);
  for (const s of [-1, 1]) { g.box(WOOD_D, s * 0.62, 0.65, 0, 0.13, 1.3, 0.13); g.ball(BRASS, s * 0.62, 1.37, 0, 0.075); }
  for (let i = 0; i < 6; i++) { const px = -0.44 + i * 0.176, h = 0.92 + Math.sin(((i + 0.5) / 6) * Math.PI) * 0.22; g.box(0xf0e8d6, px, h / 2 + 0.06, 0, 0.115, h, 0.035); }
  for (const h of [0.32, 0.82]) { g.box(0xe2d8c2, 0, h, 0.03, 1.08, 0.08, 0.03); g.box(BRASS, -0.42, h, -0.025, 0.26, 0.05, 0.012); }
  g.ball(BRASS, 0.42, 0.62, -0.05, 0.035);
  const m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z), p = V(0, 0, 0);
  for (let i = 0; i < g.pos.length; i += 3) { p.set(g.pos[i], g.pos[i + 1], g.pos[i + 2]).applyMatrix4(m); g.pos[i] = p.x; g.pos[i + 1] = p.y; g.pos[i + 2] = p.z; p.set(g.nor[i], g.nor[i + 1], g.nor[i + 2]).transformDirection(m); g.nor[i] = p.x; g.nor[i + 1] = p.y; g.nor[i + 2] = p.z; }
  merge(b, g);
}

// ── What each cleared round leaves in the garden, for good ──────────────────
// World coordinates. at: where the sparkle goes. solid: [w, d] stops the player.
export const REWARDS = {
  ch01: { at: [7.7, 30.6], solid: [0.8, 0.8], build(b) { for (const [x, s] of [[7.7, 1], [4.3, 0.85]]) b.bush(x, 0.5 * s, 30.7, 0.5 * s, 0.52 * s, 0.45 * s, 260, { size: 0.13, colors: DEEP, low: -0.8, flowers: [0xf06a7a, 0xe0425a, 0xffa3ae], flowerCount: 24, flowerSize: 0.1 }); } },
  ch05: { at: [-8.4, 24.3], solid: [1.1, 1.1], build(b) { for (let i = 0; i < 6; i++) { const t = i * 1.047, x = -8.4 + Math.cos(t) * 0.55, z = 24.3 + Math.sin(t) * 0.55; b.rod(WOOD, x, 0, z, -8.4, 2.05, 24.3, 0.02, 0.015, 5); for (let k = 0; k < 6; k++) { const f = k / 6.5; b.bush(x + (-8.4 - x) * f, 0.1 + 2 * f, z + (24.3 - z) * f, 0.15, 0.17, 0.15, 13, { size: 0.12, core: false, low: -0.6, flowers: [0xff7f6e], flowerCount: k % 2, flowerSize: 0.045 }); } } const w = new Brush(2); THINGS.bird(w); for (let i = 0; i < w.pos.length; i += 3) { w.pos[i] -= 8.4; w.pos[i + 1] += 2.03; w.pos[i + 2] += 24.3; } merge(b, w); } },
  ch06: { at: [-8.3, 21.2], solid: [1.5, 1.5], build(b) { for (const [i, r0] of [[0, 0.75], [1, 0.5], [2, 0.26]]) { b.add(new THREE.CylinderGeometry(r0, r0 + 0.03, 0.2, 18), i % 2 ? 0xc9bfa8 : STONE, -8.3, 0.1 + i * 0.18, 21.2, { dark: 0.2 }); b.add(new THREE.CircleGeometry(r0 - 0.06, 18), SOIL, -8.3, 0.205 + i * 0.18, 21.2, { rx: -Math.PI / 2 }); const n = [13, 8, 3][i], cols = [[0x7da05a, 0x8fb36a], [0x5f8f6a, 0x7aa98a], [0x86ad3f, 0x9cc256]][i]; for (let k = 0; k < n; k++) { const t = (k / n) * 6.283, s = r0 - 0.13; b.bush(-8.3 + Math.cos(t) * s, 0.26 + i * 0.18, 21.2 + Math.sin(t) * s, 0.13, 0.12, 0.13, 20, { size: 0.07, colors: cols, low: 0 }); } b.box(0xfbf6e6, -8.3 + 0.3 * (i - 1), 0.42 + i * 0.18, 21.2 - r0 + 0.1, 0.22, 0.12, 0.02, { rx: 0.2 }); b.rod(WOOD, -8.3 + 0.3 * (i - 1), 0.2 + i * 0.18, 21.2 - r0 + 0.11, -8.3 + 0.3 * (i - 1), 0.4 + i * 0.18, 21.2 - r0 + 0.11, 0.01); } } },
  ch12: { at: [-9.9, 16], build(b) { lavender(b, -9.95, 16.3, 0.55, 7.4, 34); } },
  ch11: { at: [-5.7, 30.7], solid: [1.7, 0.5], build(b) { for (const x of [-6.2, -5.6, -5]) { pot(b, x, 0, 30.8, 0.2, 0.3, CLAY); b.rod(WOOD, x, 0.3, 30.8, x, 1.2, 30.8, 0.014); b.bush(x, 0.72, 30.8, 0.2, 0.4, 0.2, 60, { size: 0.12, core: false, low: -0.8 }); for (let j = 0; j < 7; j++) { const t = b.r() * 6.3; b.ball(0xe03a26, x + Math.cos(t) * 0.2, 0.45 + b.r() * 0.5, 30.8 + Math.sin(t) * 0.2, 0.05, { seg: 8, rows: 6 }); } } } },
  ch03: { at: [3.1, 12.3], solid: [0.7, 0.7], build(b) { b.lathe(STONE, [[0, 0], [0.26, 0], [0.26, 0.07], [0.1, 0.13], [0.1, 0.24], [0.3, 0.42], [0.36, 0.62], [0.39, 0.62], [0.39, 0.67], [0.33, 0.67], [0.3, 0.6], [0, 0.6]], 3.1, 0, 12.3, { dark: 0.2 }); fern(b, 3.1, 0.6, 12.3, 0.85, 24); } },
  ch02: { at: [0, 31.9], build(b) {
    const c = [0.95, 1.7]; for (const z of [31.8, 32.1]) { for (const s of [-1, 1]) b.rod(0xf0e8d6, s * c[0], 0, z, s * c[0], c[1], z, 0.03, 0.03, 6); for (let i = 0; i < 10; i++) { const t0 = (i / 10) * Math.PI, t1 = ((i + 1) / 10) * Math.PI; b.rod(0xf0e8d6, Math.cos(t0) * c[0], c[1] + Math.sin(t0) * 0.8, z, Math.cos(t1) * c[0], c[1] + Math.sin(t1) * 0.8, z, 0.03, 0.03, 6); } }
    for (let i = 0; i < 26; i++) { const f = i / 25, L = 2 * c[1] + Math.PI * 0.87, d = f * L; let x, y; if (d < c[1]) { x = c[0]; y = d; } else if (d > L - c[1]) { x = -c[0]; y = L - d; } else { const t = ((d - c[1]) / (L - 2 * c[1])) * Math.PI; x = Math.cos(t) * c[0]; y = c[1] + Math.sin(t) * 0.8; } b.bush(x, Math.max(0.15, y), 31.95, 0.22, 0.22, 0.3, 44, { size: 0.12, colors: DEEP, core: false, low: -0.9, flowers: [0xfffaf0, 0xfff0e0], flowerCount: 6, flowerSize: 0.085 }); } } },
  ch04: { at: [6.8, 17.4], solid: [0.8, 0.8], build(b) { b.lathe(STONE, [[0, 0], [0.32, 0], [0.32, 0.08], [0.14, 0.16], [0.1, 0.62], [0.2, 0.72], [0.5, 0.8], [0.53, 0.88], [0.48, 0.88], [0.4, 0.81], [0, 0.78]], 6.8, 0, 17.4, { dark: 0.15 }); b.add(new THREE.CircleGeometry(0.46, 20), 0x8fd0e6, 6.8, 0.845, 17.4, { rx: -Math.PI / 2 }); const w = new Brush(9); THINGS.bird(w); for (let i = 0; i < w.pos.length; i += 3) { const x = w.pos[i], z = w.pos[i + 2]; w.pos[i] = 6.42 + z; w.pos[i + 1] += 0.86; w.pos[i + 2] = 17.4 - x; } merge(b, w); } },
  ch07: { at: [-3.2, 12.3], solid: [0.9, 0.7], build(b) { for (const [x, z, s] of [[-2.9, 12.1, 1.25], [-3.45, 12.35, 1], [-2.95, 12.65, 0.85]]) { pot(b, x, 0, z, 0.2 * s, 0.32 * s, 0xc93a2b); b.bush(x, 0.42 * s, z, 0.22 * s, 0.17 * s, 0.22 * s, 60, { size: 0.1, low: 0, flowers: [0xff5a4a, 0xff7f6e, 0xffb0a4], flowerCount: 15, flowerSize: 0.05 }); } } },
  ch08: { at: [7.4, 21.3], solid: [1.0, 1.5], build(b) { duckShape(b, 7.4, 0, 21.3, 1.45, true); } },
  ch09: { at: [-8.5, 27.2], solid: [0.7, 1.5], build(b) { b.box(WOOD, -8.5, 0.72, 27.2, 0.66, 0.06, 1.5); for (const s of [-1, 1]) for (const t of [-1, 1]) b.box(WOOD_D, -8.5 + s * 0.26, 0.35, 27.2 + t * 0.66, 0.06, 0.7, 0.06); b.box(WOOD_D, -8.5, 0.22, 27.2, 0.56, 0.03, 1.34); for (let i = 0; i < 10; i++) { const x = -8.66 + (i % 2) * 0.32, z = 26.62 + ((i / 2) | 0) * 0.29; pot(b, x, 0.75, z, 0.085, 0.13, CLAY); sprig(b, x, 0.87, z, 0.13 + (i % 3) * 0.05); } for (const z of [26.8, 27.5]) pot(b, -8.5, 0.24, z, 0.15, 0.24, CLAY); } },
  ch10: { at: [6.2, 14.2], build(b) { const r = b.r; for (let i = 0; i < 95; i++) { const t = r() * 6.3, s = Math.sqrt(r()), x = 6.4 + Math.cos(t) * s * 1.6, z = 13.9 + Math.sin(t) * s * 1.35, h = 0.12 + r() * 0.12; b.rod(0x6fae45, x, 0, z, x, h, z, 0.006, 0.005, 3); b.flower(V(x, h, z), V(r() - 0.5, 1.4, r() - 0.8).normalize(), 0.05, 0xffffff, 0xffc93c); b.leaf(V(x, 0, z), V(0, 1, 0), V(r() - 0.5, 0.35, r() - 0.5).normalize(), 0.13, 0.05, 0x5fa044); } } },
  ch13: { at: [8.4, 12.5], solid: [0.5, 0.5], build(b) { weatherStation(b, 8.4, 0, 12.5, 2.3); } },
  ch14: { at: [9.9, 25], build(b) { const r = b.r; for (const [z, h] of [[24, 2.0], [24.9, 2.35], [25.7, 1.85]]) { b.rod(0x6b9a3e, 9.95, 0, z, 9.9, h, z, 0.03, 0.022, 6); for (let k = 0; k < 7; k++) { const t = k * 2.4, y = 0.3 + (k / 7) * (h - 0.5); b.leaf(V(9.93, y, z), V(-Math.cos(t) * 0.4, 0.9, -Math.sin(t) * 0.4).normalize(), V(Math.cos(t), 0.25, Math.sin(t)).normalize(), 0.36, 0.22, 0x5f9a3a, 0.8 + (k / 7) * 0.3, V(0, 1, 0)); } const n = V(-0.92, 0.3, -0.25).normalize(), c = V(9.85, h, z); for (const [cnt, len, off] of [[15, 0.27, 0], [13, 0.21, 0.2]]) { const u = V(0, 1, 0).cross(n).normalize(), w = n.clone().cross(u); for (let i = 0; i < cnt; i++) { const t = off + (i / cnt) * 6.283, a = u.clone().multiplyScalar(Math.cos(t)).addScaledVector(w, Math.sin(t)); b.leaf(c.clone().addScaledVector(a, 0.09), n, a, len, 0.09, off ? 0xffd23c : 0xf7b51e, 1, n); } } b.ball(0x5a3a1e, c.x + n.x * 0.02, c.y + n.y * 0.02, c.z + n.z * 0.02, 0.13, { sx: 0.45 }); } } },
  ch15: { at: [9.75, 18.6], build(b) { gate(b, 10.02, 0, 18.6, Math.PI / 2); } },
  ch16: { at: [-6.9, 17.2], solid: [0.7, 0.7], build(b) { b.lathe(STONE, [[0, 0], [0.33, 0], [0.33, 0.1], [0.17, 0.18], [0.13, 0.75], [0.24, 0.88], [0.38, 0.9], [0.38, 0.97], [0, 0.97]], -6.9, 0, 17.2, { dark: 0.15 }); b.add(new THREE.CylinderGeometry(0.31, 0.31, 0.02, 24), BRASS, -6.9, 0.985, 17.2); for (let i = 0; i < 12; i++) { const t = (i / 12) * 6.283; b.box(0x5a4420, -6.9 + Math.cos(t) * 0.25, 1, 17.2 + Math.sin(t) * 0.25, 0.05, 0.006, 0.012, { ry: -t }); } b.add(new THREE.ConeGeometry(0.15, 0.24, 3), BRASS, -6.9, 1.1, 17.2, { sx: 0.12, ry: 0.2 }); } },
  ch17: { at: [-7.9, 13.6], solid: [0.5, 0.5], build(b) {
    const T = [-7.9, 13.6]; b.rod(0x6e4a3a, T[0], 0, T[1], T[0] + 0.1, 1.5, T[1] + 0.05, 0.17, 0.11, 8);
    const arms = [[0.9, 2.5, 0.35], [-0.65, 2.6, 0.7], [0.1, 2.9, -0.5], [-0.8, 2.35, -0.35], [0.35, 3.15, 0.35]];
    for (const [x, y, z] of arms) { b.rod(0x6e4a3a, T[0] + 0.1, 1.45, T[1] + 0.05, T[0] + x, y, T[1] + z, 0.075, 0.03, 6); b.bush(T[0] + x, y + 0.1, T[1] + z, 0.72, 0.5, 0.72, 90, { size: 0.12, core: false, colors: [0xf8b8cc, 0xfccfdd, 0xf49cb8], low: -0.8, flowers: [0xffd9e6, 0xffc0d4, 0xfff0f5], flowerCount: 70, flowerSize: 0.085 }); }
    for (let i = 0; i < 60; i++) { const t = b.r() * 6.3, s = Math.sqrt(b.r()) * 1.5; b.leaf(V(T[0] + Math.cos(t) * s, 0.03, T[1] + Math.sin(t) * s), V(0, 1, 0), V(b.r() - 0.5, 0, b.r() - 0.5).normalize(), 0.055, 0.04, 0xffd0de); } } },
};

// A round tree for the world behind the hedge (instanced).
export function tree(leaves) {
  const b = new Brush(77);
  b.rod(0x7a5638, 0, 0, 0, 0.05, 2.1, 0, 0.2, 0.13, 7);
  for (const [x, y, z, r] of [[0, 3.1, 0, 1.35], [0.8, 2.6, 0.3, 0.85], [-0.75, 2.75, -0.3, 0.9], [0.1, 3.9, 0.1, 0.85]]) b.bush(x, y, z, r, r * 0.85, r, Math.round(leaves * r), { size: 0.34, colors: [0x5a9a40, 0x6cab4a, 0x4b8838, 0x80ba55], low: -0.8 });
  return b.geometry();
}
