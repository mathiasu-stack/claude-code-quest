// door.js: the painted double door between two rooms (play.js registerDoor).
// Panelled leaves with brass handles, hinges and kick plates in a walnut lining.
// All painted parts share ONE material, so play.js recolours the door by
// setting mesh.material.color when it unlocks.

import * as THREE from 'three';
import { Batch, brass, familyMaterial } from './surfaces.js';

export const DOOR_PAINT = { open: 0x3c8a55, locked: 0x6b4a35 };

// Returns { root, left, right, mesh }: turn `left` by r and `right` by -r.
export function buildDoubleDoor(w, h, open) {
  const root = new THREE.Group(), leafW = w / 2 - 0.045, y1 = h - 0.05, T = 0.032;
  const paint = new THREE.MeshStandardMaterial({ color: open ? DOOR_PAINT.open : DOOR_PAINT.locked, roughness: 0.52, metalness: 0 });
  let mesh = null;
  const leaf = (s) => {   // s = 1: hinged on the left, grows to the right; -1: mirrored
    const pivot = new THREE.Group(), b = new Batch(), stile = 0.16;
    const box = (m, a, c, ya, yb, d0, d1) => b.box(m, Math.min(s * a, s * c), Math.max(s * a, s * c), ya, yb, d0, d1);
    box(paint, 0.01, leafW, 0.012, y1, -T, T);
    for (const f of [-1, 1]) {
      const face = (m, a, c, ya, yb, from, to) => box(m, a, c, ya, yb, Math.min(f * from, f * to), Math.max(f * from, f * to));
      const P = T + 0.020;   // stiles and rails stand proud of the panels
      face(paint, 0.01, stile, 0.012, y1, T, P); face(paint, leafW - stile, leafW, 0.012, y1, T, P);
      const rails = [[0.012, 0.30], [1.02, 1.18], [1.86, 2.00], [y1 - 0.15, y1]];
      for (const [ya, yb] of rails) face(paint, stile, leafW - stile, ya, yb, T, P);
      const mid = leafW / 2;
      face(paint, mid - 0.06, mid + 0.06, 0.30, 1.86, T, P);
      for (let i = 0; i < 3; i++) {   // a raised field in every panel
        const ya = rails[i][1] + 0.07, yb = rails[i + 1][0] - 0.07;
        const cols = i < 2 ? [[stile + 0.07, mid - 0.13], [mid + 0.13, leafW - stile - 0.07]] : [[stile + 0.07, leafW - stile - 0.07]];
        for (const [a, c] of cols) { face(paint, a, c, ya, yb, T, T + 0.010); face(paint, a + 0.035, c - 0.035, ya + 0.035, yb - 0.035, T + 0.010, T + 0.016); }
      }
      face(brass(), 0.05, leafW - 0.04, 0.05, 0.24, P, P + 0.004);
      face(brass(), leafW - 0.115, leafW - 0.055, 0.92, 1.28, P, P + 0.006);        // handle plate
      face(brass(), leafW - 0.10, leafW - 0.07, 1.085, 1.115, P, P + 0.06); face(brass(), leafW - 0.24, leafW - 0.07, 1.085, 1.115, P + 0.045, P + 0.065);
      for (const y of [0.35, 1.3, 2.2]) face(brass(), 0.0, 0.05, y, y + 0.13, P, P + 0.005);
    }
    for (const m of b.addTo(pivot, 0, 1)) { m.castShadow = true; m.userData.noCameraWall = true; m.userData.surfaceTrim = undefined; if (m.material === paint && !mesh) mesh = m; }
    pivot.position.x = -s * w / 2 + s * 0.03;
    root.add(pivot);
    return pivot;
  };
  const left = leaf(1), right = leaf(-1);
  // lining of the opening and its casing on both faces of the 0.3 m wall
  const b = new Batch(), wood = familyMaterial('walnut_panel', { tint: 0xe6d8cc }), D = 0.17, c = 0.15;
  for (const s of [-1, 1]) {
    const x = (a, d) => [Math.min(s * a, s * d), Math.max(s * a, s * d)];
    b.box(wood, ...x(w / 2 - 0.03, w / 2 + 0.002), 0, h, -D, D, 1.2);
    for (const f of [-1, 1]) b.box(wood, ...x(w / 2 - 0.03, w / 2 + c), 0, h + c, Math.min(f * 0.15, f * 0.20), Math.max(f * 0.15, f * 0.20), 1.2);
  }
  b.box(wood, -w / 2, w / 2, h - 0.035, h + 0.002, -D, D, 1.2, true);
  for (const f of [-1, 1]) b.box(wood, -w / 2, w / 2, h - 0.035, h + c, Math.min(f * 0.15, f * 0.20), Math.max(f * 0.15, f * 0.20), 1.2, true);
  b.box(brass(), -w / 2, w / 2, 0, 0.012, -0.05, 0.05);
  for (const m of b.addTo(root, 0, 1)) { m.userData.noCameraWall = true; m.castShadow = true; }
  return { root, left, right, mesh };
}
