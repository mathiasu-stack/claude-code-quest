// loft.js: what makes Floor M a place somebody lives in (floorM.js builds the
// shell, the screens, the desk with the sixteen stacks, the bed and the rack).
// Worn planks and old brick, two terminals side by side under the monitor wall,
// a corner to read in, cables that all end at the rack, and warm pools of light.
// The pools are painted on the floor, not lamps: they cost one draw call.
// Story: everything here comes from docs the player has read by now (tier 7).

import * as THREE from 'three';
import { isLowGraphics } from '../lighting/quality.js';
import { whenDecoration, makeDecoration } from '../decorations/decorationAssets.js';
import { Batch, plainMaterial, familyMaterial } from './surfaces.js';

const X0 = -3.0, X1 = 11.2, Z0 = -11.6, Z1 = -3.6, H = 3.8, F = 0.15;   // room, wall half thickness
const FONT = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';

export const loftFloor = () => familyMaterial('walnut_planks', { tint: 0xc9a988 });
export const loftBrick = () => familyMaterial('brick', { tint: 0xa8a39c });

function picture(w, h, draw) {
  const c = document.createElement('canvas'), k = isLowGraphics() ? 0.5 : 1; c.width = w * k; c.height = h * k;
  const g = c.getContext('2d'); g.scale(k, k); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = isLowGraphics() ? 2 : 8; return t;
}

function shell(group) {
  const b = new Batch(), brick = loftBrick(), beam = familyMaterial('walnut_panel', { tint: 0x8d7768 }), plaster = plainMaterial('loft_plaster', { color: 0x566377, roughness: 0.9 });
  // brick on the west and south walls, plaster panels behind the screens and at the door
  b.box(brick, X0 + F, X0 + F + 0.03, 0, H, Z0 + F, Z1 - F, 1.2);
  b.box(brick, X0 + F, X1 - F, 0, H, Z1 - F - 0.03, Z1 - F, 1.2);
  b.box(plaster, X0 + F, X1 - F, 0, H, Z0 + F, Z0 + F + 0.02);
  for (const [a, c] of [[Z0 + F, -8.8], [-6.4, Z1 - F]]) b.box(brick, X1 - F - 0.03, X1 - F, 0, H, a, c, 1.2);
  // ceiling beams and a skirting
  for (let x = X0 + 1.4; x < X1; x += 2.35) b.box(beam, x - 0.11, x + 0.11, H - 0.30, H, Z0 + F, Z1 - F, 1.2);
  b.box(beam, X0 + F, X1 - F, 0, 0.14, Z1 - F - 0.055, Z1 - F - 0.03, 1.2, true); b.box(beam, X0 + F + 0.03, X0 + F + 0.055, 0, 0.14, Z0 + F, Z1 - F, 1.2, true);
  // rugs: a worn red one in the middle of the room, a small one in the corner
  for (const [x0, x1, z0, z1, main] of [[1.0, 7.0, -8.75, -5.95, 0x6b3f3e], [7.9, 10.8, -6.15, -4.0, 0x4f6a5c]]) {
    const wool = familyMaterial('rug_wool', { tint: main }), sand = familyMaterial('rug_wool', { tint: 0xd8bf94 }), dark = familyMaterial('rug_wool', { tint: 0x3a2b33 });
    [[wool, 0, 0.008], [sand, 0.16, 0.010], [dark, 0.21, 0.012], [sand, 0.44, 0.013], [wool, 0.48, 0.015]].forEach(([m, i, y]) => b.box(m, x0 + i, x1 - i, 0, y, z0 + i, z1 - i, 1.2));
  }
  b.addTo(group, 0, group.userData.floor);
}

function terminals(group, addAABB) {   // two seats at one console: one worn, one waiting
  const b = new Batch(), top = familyMaterial('walnut_planks'), steel = plainMaterial('loft_steel', { color: 0x2b3038, roughness: 0.5, metalness: 0.5 }), key = plainMaterial('loft_key', { color: 0x4c545f, roughness: 0.7 });
  const x0 = 1.9, x1 = 5.5, z0 = -10.95, z1 = -10.25;
  b.box(top, x0, x1, 0.72, 0.765, z0, z1, 1.6, true);
  for (const x of [x0 + 0.05, (x0 + x1) / 2, x1 - 0.05]) b.box(steel, x - 0.03, x + 0.03, 0, 0.72, z0 + 0.05, z1 - 0.05);
  for (const cx of [2.8, 4.6]) {
    b.box(steel, cx - 0.34, cx + 0.34, 0.90, 1.32, z0 + 0.18, z0 + 0.22); b.box(steel, cx - 0.04, cx + 0.04, 0.765, 0.95, z0 + 0.16, z0 + 0.20); b.box(steel, cx - 0.14, cx + 0.14, 0.765, 0.775, z0 + 0.10, z0 + 0.28);
    b.box(key, cx - 0.23, cx + 0.23, 0.765, 0.785, z1 - 0.26, z1 - 0.10); b.box(key, cx + 0.29, cx + 0.35, 0.765, 0.785, z1 - 0.22, z1 - 0.12);
  }
  const mug = plainMaterial('loft_mug', { color: 0xc9d0c2, roughness: 0.5 });
  b.box(mug, 3.32, 3.40, 0.765, 0.86, z1 - 0.24, z1 - 0.16);
  for (const m of b.addTo(group, 0, group.userData.floor)) { m.castShadow = true; m.userData.surfaceTrim = undefined; }
  const face = (cx, rows) => {
    const map = picture(640, 384, (g, w, h) => {
      g.fillStyle = '#0c1424'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9a44c'; g.fillRect(0, 0, w, 6);
      g.font = '600 30px Consolas, monospace'; g.textBaseline = 'top';
      rows.forEach(([t, c], i) => { g.fillStyle = c; g.fillText(t, 26, 28 + i * 46); });
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.384), new THREE.MeshBasicMaterial({ map, toneMapped: false }));
    m.position.set(cx, 1.11, z0 + 0.224); group.add(m);
  };
  face(2.8, [['maya.local', '#e0b95c'], ['> login 1 of 2', '#9be09b'], ['  maya', '#8fa3c8'], ['  on for 1129 days', '#8fa3c8'], ['>', '#9be09b']]);
  face(4.6, [['maya.local', '#e0b95c'], ['> login 2 of 2', '#9be09b'], ['  name: (empty)', '#8fa3c8'], ['  set up by marcus', '#8fa3c8'], ['>', '#9be09b']]);
  addAABB(x0, x1, z0, z1);
}

function cables(group) {
  const tint = [0x2f5f9a, 0xb5752e, 0x2b2f36, 0x3f7d5a], mats = tint.map((c) => plainMaterial(`cable${c}`, { color: c, roughness: 0.7 }));
  const run = (i, r, pts) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), isLowGraphics() ? 20 : 48, r, 6), mats[i % 4]); m.userData.surfaceTrim = true; group.add(m); };
  const z = Z0 + 0.25;
  for (let i = 0; i < 4; i++) {   // rack -> up -> along the tray over the screens -> down behind them
    const d = i * 0.045, end = [0.4, 3.0, 5.4, 8.6][i];
    run(i, 0.016, [[-1.75 + d, 1.9, z + 0.35], [-1.72 + d, 2.6, z + 0.2], [-1.6 + d, 3.36, z + 0.06 + d], [-0.6, 3.40, z + 0.06 + d], [end - 0.5, 3.40, z + 0.06 + d], [end, 3.33, z + 0.06 + d], [end + 0.05, 3.08, z + 0.02]]);
    // screens -> floor -> console
    run(i + 1, 0.013, [[1.6 + i * 1.15, 0.80, z + 0.02], [1.62 + i * 1.15, 0.35 - d, z + 0.04], [1.75 + i * 1.1, 0.03, z + 0.12], [2.2 + i * 0.85, 0.02, z + 0.35], [2.6 + i * 0.7, 0.02, z + 0.62]]);
  }
  for (let i = 0; i < 3; i++) run(i, 0.014, [[-1.55, 0.03, z + 0.75 + i * 0.05], [-0.4, 0.02, z + 0.85 + i * 0.06], [1.0, 0.02, z + 0.62 + i * 0.05], [1.95, 0.02, z + 0.55 + i * 0.04]]);
  const b = new Batch(), steel = plainMaterial('loft_steel', { color: 0x2b3038, roughness: 0.5, metalness: 0.5 });
  b.box(steel, -1.9, 9.0, 3.30, 3.32, z, z + 0.26); for (const s of [0, 0.25]) b.box(steel, -1.9, 9.0, 3.32, 3.38, z + s, z + s + 0.012);
  for (let x = -1.6; x < 9; x += 1.5) b.box(steel, x - 0.012, x + 0.012, 3.38, H, z + 0.12, z + 0.14);
  b.addTo(group, 0, group.userData.floor);
}

// The seven cycles, pinned over the bed. The names the company took out are on the
// cards (story bible, the six predecessors); the seventh card's line is still empty.
function cycleBoard(group) {
  const map = picture(1200, 700, (g, w, h) => {
    g.fillStyle = '#a57f55'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const n = Math.sin(i * 91.7) * 43758.5, m = Math.sin(i * 47.3) * 12543.1; g.fillStyle = i % 2 ? 'rgba(70,40,15,0.22)' : 'rgba(240,210,160,0.20)'; g.fillRect((n - Math.floor(n)) * w, (m - Math.floor(m)) * h, 4, 4); }
    const at = (i) => [150 + (i % 4) * 300 + (i > 3 ? 150 : 0), i > 3 ? 505 : 185];
    g.strokeStyle = '#b4342c'; g.lineWidth = 5; g.beginPath(); for (let i = 0; i < 7; i++) { const [x, y] = at(i < 4 ? i : 10 - i); g.lineTo(x, y - 105); } g.stroke();
    for (let i = 0; i < 7; i++) {
      const [x, y] = at(i); g.save(); g.translate(x, y); g.rotate(Math.sin(i * 5.1) * 0.05);
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(-103, -118, 218, 252); g.fillStyle = i === 6 ? '#f6e6b8' : '#f3ecdc'; g.fillRect(-109, -126, 218, 252);
      g.fillStyle = '#2b3448'; g.textAlign = 'center'; g.font = `700 34px ${FONT}`; g.fillText('CYCLE', 0, -44); g.font = `800 92px ${FONT}`; g.fillText(`0${i + 1}`, 0, 42);
      g.fillStyle = '#9aa0a8'; g.fillRect(-78, 104, 156, 4);
      g.fillStyle = '#23407a'; g.font = 'italic 700 40px "Segoe Print", "Bradley Hand", cursive'; g.fillText(['Dana', 'Tomás', 'Yuki', 'Cole', 'June-ho', 'Margo', ''][i], 0, 94);
      g.fillStyle = '#c23b31'; g.beginPath(); g.arc(0, -106, 11, 0, 7); g.fill(); g.restore();
    }
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.225), new THREE.MeshStandardMaterial({ map, roughness: 0.95 }));
  m.position.set(X0 + F + 0.075, 1.95, -6.2); m.rotation.y = Math.PI / 2; group.add(m);
  const b = new Batch(), wood = familyMaterial('walnut_panel'), x = X0 + F + 0.03, [z0, z1, y0, y1] = [-7.25, -5.15, 1.3375, 2.5625];
  b.box(wood, x, x + 0.04, y0 - 0.05, y1 + 0.05, z0 - 0.05, z1 + 0.05, 1.2);
  for (const [a, c, p, q] of [[z0 - 0.05, z1 + 0.05, y0 - 0.05, y0], [z0 - 0.05, z1 + 0.05, y1, y1 + 0.05], [z0 - 0.05, z0, y0, y1], [z1, z1 + 0.05, y0, y1]]) b.box(wood, x + 0.04, x + 0.06, p, q, a, c, 1.2);
  b.addTo(group, 0, group.userData.floor);
}

function lampsAndPools(group) {
  const shade = plainMaterial('loft_shade', { color: 0x37413a, roughness: 0.5, metalness: 0.3, side: THREE.DoubleSide }), bulb = plainMaterial('loft_bulb', { color: 0xffe0ae, emissive: 0xffc987, emissiveIntensity: 1.2 });
  const cone = new THREE.ConeGeometry(0.24, 0.22, 20, 1, true), ball = new THREE.SphereGeometry(0.075, 12, 8), rod = new THREE.BoxGeometry(0.014, 1, 0.014);
  for (const [x, z] of [[2.2, -4.35], [5.6, -4.35], [2.8, -10.0], [4.6, -10.0]]) {
    const y = 2.95, add = (geo, mat, yy, sy = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, yy, z); m.scale.y = sy; m.userData.noCameraWall = true; group.add(m); };
    add(cone, shade, y); add(ball, bulb, y - 0.07); add(rod, shade, (H + y + 0.1) / 2, H - y - 0.1);
  }
  const map = picture(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 6, 128, 128, 126); r.addColorStop(0, 'rgba(255,214,150,0.75)'); r.addColorStop(0.45, 'rgba(255,196,124,0.30)'); r.addColorStop(1, 'rgba(255,180,100,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
  const spots = [[2.2, -4.9, 2.4], [5.6, -4.9, 2.4], [3.7, -9.5, 3.0], [9.6, -7.5, 2.9], [-1.5, -6.2, 2.8], [4.1, -7.5, 3.6], [9.6, -5.0, 2.4]];
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0.30, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), spots.length);
  spots.forEach(([x, z, s], i) => im.setMatrixAt(i, new THREE.Matrix4().makeScale(s, 1, s).setPosition(x, 0.021, z)));
  im.renderOrder = 2; im.frustumCulled = false; im.userData.surfaceTrim = true; group.add(im);
}

const FURNITURE = [   // [model, x, z, turn, collider half sizes or null]
  ['kit_chair_office', 2.8, -9.62, Math.PI + 0.25, [0.28, 0.28]], ['kit_chair_office', 4.62, -9.55, Math.PI - 0.5, [0.28, 0.28]],
  ['kit_armchair', 9.75, -5.0, -2.2, [0.5, 0.5]], ['kit_lamp_floor', 10.45, -4.35, Math.PI, null],
  ['kit_shelving', 8.55, -4.0, Math.PI, [0.8, 0.22]], ['kit_coffee_station', 10.72, -10.1, -Math.PI / 2, [0.27, 0.72]],
  ['kit_palm', 0.2, -10.75, 0.4, [0.25, 0.25]], ['kit_armchair', 0.2, -8.95, 0.75, [0.5, 0.5]],
];
export function furnishLoft(group, addAABB) {
  shell(group); terminals(group, addAABB); cables(group); cycleBoard(group); lampsAndPools(group);
  for (const [id, x, z, turn, box] of FURNITURE) {
    if (box) addAABB(x - box[0], x + box[0], z - box[1], z + box[1]);
    whenDecoration(id).then((ok) => {
      const node = ok && makeDecoration(id); if (!node) return;
      node.position.set(x, 0, z); node.rotation.y = turn;
      node.traverse((o) => { o.userData.floor = group.userData.floor; o.visible = group.visible; });
      group.add(node);
    });
  }
}
