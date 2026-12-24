// cityView.js: the city outside the windows. One painted panorama
// (textures/city_panorama.webp, 105 KB) on a curved backdrop, mirrored where it
// repeats so it has no seam. It fades out at its top (and its ends), so it melts
// into the sky dome. Not lit, not in the fog: it is the haze.

import * as THREE from 'three';
import { isLowGraphics } from '../lighting/quality.js';
import { Brush, tree, hedge, paintMaterial } from './gardenKit.js';

const FILE = 'play/assets/textures/city_panorama.webp', ASPECT = 1536 / 640;
let _map = null;
function panorama() {
  if (_map) return _map;
  _map = new THREE.TextureLoader().load(FILE);
  _map.colorSpace = THREE.SRGBColorSpace;
  _map.wrapS = THREE.MirroredRepeatWrapping;
  _map.anisotropy = isLowGraphics() ? 2 : 8;
  return _map;
}

// from, to: angles from +x toward +z. repeats: how often the picture fits.
function backdrop({ radius, y0, from, to, repeats, endFade = 0 }) {
  const n = 96, rows = [0, 0.3, 0.6, 0.85, 1], h = (to - from) * radius / repeats / ASPECT, pos = [], uv = [], col = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = from + (to - from) * t, side = endFade ? Math.min(1, Math.min(t, 1 - t) / endFade) : 1;
    for (const v of rows) {
      pos.push(Math.cos(a) * radius, y0 + v * h, Math.sin(a) * radius); uv.push(t * repeats, v);
      col.push(1, 1, 1, side * (v > 0.85 ? (1 - v) / 0.15 : 1));
    }
  }
  const R = rows.length;
  for (let i = 0; i < n; i++) for (let r = 0; r < R - 1; r++) { const p = i * R + r; idx.push(p, p + 1, p + R, p + R, p + 1, p + R + 1); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  geo.setIndex(idx);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: panorama(), vertexColors: true, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  m.renderOrder = -2;
  m.userData.noCameraWall = true; m.userData.surfaceTrim = true;
  return m;
}

// Round an office floor: the city at eye height, treetops below.
export function officeCity(baseY) {
  const g = new THREE.Group(), R = 62, drop = 29;   // low, so the towers stand in the windows for a camera under the ceiling
  g.add(backdrop({ radius: R, y0: baseY - drop, from: 0, to: Math.PI * 2, repeats: 4 }));
  // Looking down through a window: the green of the picture's treetops, going on.
  const park = new THREE.Mesh(new THREE.RingGeometry(16, R + 1, 64, 1), new THREE.MeshBasicMaterial({ color: 0x46552a, fog: false }));
  park.rotation.x = -Math.PI / 2; park.position.y = baseY - drop + 0.5; park.renderOrder = -3; park.userData.surfaceTrim = true;
  g.add(park);
  return g;
}

// East of the lobby, behind the road.
export function lobbyCity() { return backdrop({ radius: 78, y0: -3, from: -1.15, to: 1.05, repeats: 2, endFade: 0.12 }); }

// A clipped hedge along the pavement: from the lobby you see green, not asphalt.
export function streetHedge() {
  const b = new Brush(91), low = isLowGraphics();
  for (const [z0, z1] of [[-5.6, -0.9], [-0.3, 4.4], [5.0, 9.7]]) hedge(b, 14.1, 14.8, z0, z1, 1.35, low ? 18 : 55);
  const m = new THREE.Mesh(b.geometry(), paintMaterial()); m.userData.surfaceTrim = true;
  return m;
}

// Street trees: the garden's tree, all in one draw call. spots: [x, z]
export function streetTrees(spots) {
  const m = paintMaterial(); m.color.setScalar(1.2);
  const im = new THREE.InstancedMesh(tree(isLowGraphics() ? 45 : 110), m, spots.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  spots.forEach(([x, z], i) => { const s = 0.72 + 0.12 * (i % 3); im.setMatrixAt(i, M.compose(new THREE.Vector3(x, 0, z), q.setFromAxisAngle(up, i * 2.4), new THREE.Vector3(s, s * 1.05, s))); });
  im.frustumCulled = false; im.userData.surfaceTrim = true;
  return im;
}
