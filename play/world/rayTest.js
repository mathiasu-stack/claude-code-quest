// rayTest.js: "is anything of this mesh between a and b?", quickly.
//
// three.js tests a ray against every triangle of a mesh; a shelf or a plant has
// tens of thousands, and choosing a camera spot for a conversation asks a
// hundred times. This keeps, per geometry, a tree of boxes over its triangles
// and only looks where the line really passes. Same answer as Raycaster with
// intersectObject(mesh, false).length > 0, for things that don't bend.

import * as THREE from 'three';

const LEAF = 8;
const trees = new WeakMap();   // geometry -> { pos, box, kids, first, count, order }
const inv = new THREE.Matrix4(), m4 = new THREE.Matrix4(), A = new THREE.Vector3(), B = new THREE.Vector3();

export const hasTree = (geometry) => trees.has(geometry);

export function buildTree(geometry) {
  let T = trees.get(geometry);
  if (T) return T;
  const P = geometry.attributes.position, I = geometry.index, n = Math.floor((I ? I.count : P?.count || 0) / 3);
  const tri = new Float32Array(n * 9), mid = new Float32Array(n * 3), order = new Uint32Array(n);
  for (let t = 0; t < n; t++) {
    order[t] = t;
    for (let c = 0; c < 3; c++) {
      const v = I ? I.getX(t * 3 + c) : t * 3 + c, o = t * 9 + c * 3;
      tri[o] = P.getX(v); tri[o + 1] = P.getY(v); tri[o + 2] = P.getZ(v);
    }
    for (let k = 0; k < 3; k++) mid[t * 3 + k] = (tri[t * 9 + k] + tri[t * 9 + 3 + k] + tri[t * 9 + 6 + k]) / 3;
  }
  // Nodes: 6 numbers for the box, then either two children or a run of triangles.
  const box = [], kids = [], first = [], count = [];
  const node = (a, z) => {
    const id = kids.length, b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity], c = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    for (let i = a; i < z; i++) {
      const o = order[i] * 9, q = order[i] * 3;
      for (let k = 0; k < 9; k++) { const v = tri[o + k], x = k % 3; if (v < b[x]) b[x] = v; if (v > b[x + 3]) b[x + 3] = v; }
      for (let k = 0; k < 3; k++) { const v = mid[q + k]; if (v < c[k]) c[k] = v; if (v > c[k + 3]) c[k + 3] = v; }
    }
    box.push(...b); kids.push(-1); first.push(a); count.push(z - a);
    if (z - a <= LEAF) return id;
    const w = [c[3] - c[0], c[4] - c[1], c[5] - c[2]], ax = w[0] > w[1] ? (w[0] > w[2] ? 0 : 2) : (w[1] > w[2] ? 1 : 2), cut = (c[ax] + c[ax + 3]) / 2;
    let i = a, j = z - 1;
    while (i <= j) { if (mid[order[i] * 3 + ax] < cut) i++; else { const s = order[i]; order[i] = order[j]; order[j--] = s; } }
    if (i === a || i === z) return id;      // all in one spot
    count[id] = 0;
    const l = node(a, i); first[id] = l; kids[id] = node(i, z);
    return id;
  };
  if (n) node(0, n);
  T = { tri, box: new Float32Array(box), kids, first, count, order };
  trees.set(geometry, T);
  return T;
}

// Line from A (local) along d, 0..1. side: 0 front faces only, 1 back faces only, 2 both.
const stack = [];
function hits(T, ox, oy, oz, dx, dy, dz, side) {
  if (!T.kids.length) return false;
  const { tri, box, kids, first, count, order } = T;
  stack.length = 0; stack.push(0);
  while (stack.length) {
    const id = stack.pop(), b = id * 6;
    let t0 = 0, t1 = 1;
    for (let k = 0; k < 3; k++) {
      const o = k === 0 ? ox : k === 1 ? oy : oz, d = k === 0 ? dx : k === 1 ? dy : dz;
      if (Math.abs(d) < 1e-12) { if (o < box[b + k] - 1e-6 || o > box[b + k + 3] + 1e-6) { t1 = -1; break; } continue; }
      let n = (box[b + k] - 1e-6 - o) / d, f = (box[b + k + 3] + 1e-6 - o) / d;
      if (n > f) { const s = n; n = f; f = s; }
      if (n > t0) t0 = n; if (f < t1) t1 = f;
      if (t0 > t1) break;
    }
    if (t0 > t1) continue;
    if (kids[id] >= 0) { stack.push(first[id], kids[id]); continue; }
    for (let i = first[id], z = i + count[id]; i < z; i++) {
      const q = order[i] * 9;
      const e1x = tri[q + 3] - tri[q], e1y = tri[q + 4] - tri[q + 1], e1z = tri[q + 5] - tri[q + 2];
      const e2x = tri[q + 6] - tri[q], e2y = tri[q + 7] - tri[q + 1], e2z = tri[q + 8] - tri[q + 2];
      const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x;
      const det = e1x * px + e1y * py + e1z * pz;       // > 0: we see its front
      if (side === 0 ? det <= 1e-14 : side === 1 ? det >= -1e-14 : Math.abs(det) < 1e-14) continue;
      const sx = ox - tri[q], sy = oy - tri[q + 1], sz = oz - tri[q + 2], u = (sx * px + sy * py + sz * pz) / det;
      if (u < 0 || u > 1) continue;
      const rx = sy * e1z - sz * e1y, ry = sz * e1x - sx * e1z, rz = sx * e1y - sy * e1x, v = (dx * rx + dy * ry + dz * rz) / det;
      if (v < 0 || u + v > 1) continue;
      const t = (e2x * rx + e2y * ry + e2z * rz) / det;
      if (t >= 0 && t <= 1) return true;
    }
  }
  return false;
}

export function lineHits(mesh, a, b) {
  const g = mesh.geometry, T = buildTree(g), m = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
  const test = (world) => {
    inv.copy(world).invert(); A.copy(a).applyMatrix4(inv); B.copy(b).applyMatrix4(inv);
    const side = m.side === THREE.DoubleSide ? 2 : m.side === THREE.BackSide ? 1 : 0;
    return hits(T, A.x, A.y, A.z, B.x - A.x, B.y - A.y, B.z - A.z, side);
  };
  if (!mesh.isInstancedMesh) return test(mesh.matrixWorld);
  for (let i = 0; i < mesh.count; i++) { mesh.getMatrixAt(i, m4); if (test(m4.premultiply(mesh.matrixWorld))) return true; }
  return false;
}
