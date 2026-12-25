// playerDesk.js: the player's own desk, in the lobby left of the garden door.
//
// Everything bought in the Desk Shop (ui/shop.js) stands here as a small object
// made in code. One merged mesh for what the player owned on arrival; something
// bought later is its own mesh and grows into place. Press E to open the shop.
//
// Local space: the desk's middle is the origin, the wall is at z = +WALL and the
// player stands at -z. World place: data/rooms.js, builder `player_desk`.
// Garden things from the shop (hat, lanterns, pond) are in gardenExtras.js.

import * as THREE from 'three';
import { Brush } from './gardenKit.js';
import { registerInteractable } from './interactables.js';
import { isLowGraphics } from '../lighting/quality.js';
import { reducedMotion } from '../ui/motion.js';

const W = 2.6, D = 0.82, TOP = 0.76, WALL = 0.5;
export const DESK_FOOTPRINT = { w: W, d: D };
const NAVY = 0x1f3157, GOLD = 0xd9a441, OAK = 0x9a6638, OAK_D = 0x7a4c28, INK = 0x23262d, PAPER = 0xf4efe0, STEEL = 0xaab1bb;

function deskBase(b) {
  b.box(OAK, 0, TOP - 0.025, 0, W, 0.05, D);
  b.box(OAK_D, 0, TOP - 0.085, 0, W - 0.1, 0.07, D - 0.1);
  for (const s of [-1, 1]) {
    b.box(OAK_D, s * (W / 2 - 0.27), 0.33, 0.02, 0.46, 0.66, D - 0.12);
    for (let i = 0; i < 3; i++) { b.box(OAK, s * (W / 2 - 0.27), 0.14 + i * 0.205, -D / 2 + 0.065, 0.42, 0.185, 0.02); b.box(GOLD, s * (W / 2 - 0.27), 0.16 + i * 0.205, -D / 2 + 0.045, 0.12, 0.018, 0.02); }
  }
  b.box(OAK_D, 0, 0.42, D / 2 - 0.1, W - 0.9, 0.5, 0.03);
  // blotter and the company laptop
  b.box(NAVY, 0, TOP + 0.004, -0.13, 0.72, 0.008, 0.44);
  b.box(STEEL, 0, TOP + 0.018, -0.09, 0.34, 0.016, 0.24);
  b.box(INK, 0, TOP + 0.027, -0.11, 0.29, 0.003, 0.12);
  b.box(STEEL, 0, TOP + 0.13, 0.06, 0.34, 0.22, 0.012, { rx: 0.22 });
  b.box(0x9fc4ee, 0, TOP + 0.13, 0.052, 0.31, 0.19, 0.006, { rx: 0.22 });
}

// id → [what it looks like, collider]. y is measured from the floor.
const THINGS = {
  mug(b) {
    const x = -0.46, z = -0.2, y = TOP;
    b.lathe(NAVY, [[0, 0], [0.042, 0], [0.045, 0.1], [0.038, 0.1], [0.036, 0.085], [0, 0.085]], x, y, z);
    b.add(new THREE.CircleGeometry(0.036, 14), 0x4a2c18, x, y + 0.088, z, { rx: -Math.PI / 2 });
    b.add(new THREE.TorusGeometry(0.028, 0.008, 6, 14), NAVY, x - 0.055, y + 0.05, z);
    b.add(new THREE.CylinderGeometry(0.0455, 0.0455, 0.012, 16, 1, true), GOLD, x, y + 0.075, z);
  },
  cactus(b) {
    const x = 1.17, z = -0.2, y = TOP;
    b.lathe(0xc4683f, [[0, 0], [0.05, 0], [0.066, 0.075], [0.074, 0.075], [0.074, 0.095], [0, 0.09]], x, y, z);
    b.ball(0x4c8f4a, x, y + 0.175, z, 1, { sx: 0.05, sy: 0.1, sz: 0.05, dark: 0.3 });
    b.ball(0x57a054, x + 0.062, y + 0.2, z, 1, { sx: 0.024, sy: 0.045, sz: 0.024 }); b.rod(0x4c8f4a, x + 0.03, y + 0.165, z, x + 0.062, y + 0.18, z, 0.016);
    b.ball(0xf07a9a, x, y + 0.28, z, 0.022);
  },
  blinds(b) {
    b.box(0xf3ead6, 0, 2.02, WALL - 0.02, 1.16, 0.84, 0.02);
    b.box(0xcfe6fb, 0, 2.02, WALL - 0.035, 1.04, 0.72, 0.01);
    for (let i = 0; i < 9; i++) b.box(0xfaf5e8, 0, 1.72 + i * 0.077, WALL - 0.06, 1.06, 0.05, 0.008, { rx: -0.6 });
    b.box(OAK_D, 0, 2.45, WALL - 0.06, 1.2, 0.07, 0.07);
    b.rod(PAPER, 0.44, 2.42, WALL - 0.1, 0.44, 1.62, WALL - 0.1, 0.005); b.ball(GOLD, 0.44, 1.61, WALL - 0.1, 0.016);
  },
  plaque_q(b) {   // a framed certificate
    const x = -0.95, y = 2.14, z = WALL - 0.02;
    b.box(OAK_D, x, y, z, 0.5, 0.38, 0.025); b.box(PAPER, x, y, z - 0.014, 0.43, 0.31, 0.006);
    b.box(NAVY, x, y + 0.08, z - 0.018, 0.27, 0.03, 0.003); for (let i = 0; i < 3; i++) b.box(0x9aa0ac, x, y + 0.01 - i * 0.04, z - 0.018, 0.3 - i * 0.05, 0.01, 0.003);
    b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.006, 16), GOLD, x - 0.13, y - 0.1, z - 0.02, { rx: Math.PI / 2 });
  },
  dart(b) {
    const x = 0.98, y = 2.0, z = WALL - 0.02, disc = (c, r, dz) => b.add(new THREE.CylinderGeometry(r, r, 0.02, 32), c, x, y, z - dz, { rx: Math.PI / 2 });
    disc(INK, 0.27, 0); disc(0xf2ead2, 0.23, 0.004); disc(0xc0392b, 0.185, 0.008); disc(0xf2ead2, 0.14, 0.012); disc(0x2f7d4f, 0.09, 0.016); disc(0xc0392b, 0.035, 0.02);
    for (const [dx, dy, c] of [[0.06, 0.04, 0x2f6fd0], [-0.1, 0.09, GOLD], [0.03, -0.12, 0x2f6fd0]]) { b.rod(STEEL, x + dx, y + dy, z - 0.02, x + dx, y + dy + 0.01, z - 0.13, 0.005); b.box(c, x + dx, y + dy + 0.012, z - 0.15, 0.04, 0.002, 0.04); b.box(c, x + dx, y + dy + 0.012, z - 0.15, 0.002, 0.04, 0.04); }
  },
  plush(b) {   // a bear that has been squeezed a lot
    const x = 0.42, z = 0.24, y = TOP, c = 0xb98352, l = 0xe5c79b;
    b.ball(c, x, y + 0.08, z, 1, { sx: 0.075, sy: 0.082, sz: 0.065 }); b.ball(l, x, y + 0.08, z - 0.035, 1, { sx: 0.048, sy: 0.055, sz: 0.036 });
    b.ball(c, x, y + 0.195, z, 0.062); b.ball(l, x, y + 0.182, z - 0.05, 0.026); b.ball(INK, x, y + 0.19, z - 0.074, 0.009);
    for (const s of [-1, 1]) { b.ball(c, x + s * 0.047, y + 0.245, z, 0.024); b.ball(INK, x + s * 0.024, y + 0.212, z - 0.055, 0.007); b.ball(c, x + s * 0.075, y + 0.1, z - 0.03, 0.027); b.ball(c, x + s * 0.05, y + 0.024, z - 0.075, 0.031); }
  },
  plaque_eoc(b) {   // brass on wood
    const x = -0.95, y = 1.66, z = WALL - 0.02;
    b.box(OAK_D, x, y, z, 0.4, 0.3, 0.03); b.box(0xe6bd62, x, y - 0.03, z - 0.018, 0.32, 0.17, 0.008);
    for (let i = 0; i < 3; i++) b.box(OAK_D, x, y - i * 0.035, z - 0.024, 0.22 - i * 0.05, 0.008, 0.002);
    b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.01, 5), 0xf0cd7a, x, y + 0.1, z - 0.02, { rx: Math.PI / 2 });
  },
  wristrest(b) {
    b.add(new THREE.CapsuleGeometry(0.026, 0.36, 4, 10), 0x3b4a6b, 0, TOP + 0.024, -0.29, { rz: Math.PI / 2, sx: 1 });
  },
  lamp(b) {
    const x = 1.12, z = 0.2, y = TOP;
    b.lathe(0x2f6b52, [[0, 0], [0.09, 0], [0.085, 0.025], [0.02, 0.035], [0, 0.035]], x, y, z);
    b.rod(GOLD, x, y + 0.03, z, x + 0.05, y + 0.3, z + 0.03, 0.01); b.rod(GOLD, x + 0.05, y + 0.3, z + 0.03, x - 0.12, y + 0.48, z - 0.04, 0.009); b.ball(GOLD, x + 0.05, y + 0.3, z + 0.03, 0.018);
    b.lathe(0x2f6b52, [[0.025, 0.09], [0.05, 0.08], [0.1, 0], [0.094, 0], [0.045, 0.072]], x - 0.13, y + 0.4, z - 0.05);
    b.ball(0xfff2b8, x - 0.13, y + 0.425, z - 0.05, 0.036);
  },
  clock(b) {   // a carriage clock
    const x = -0.56, z = 0.25, y = TOP;
    b.box(GOLD, x, y + 0.012, z, 0.15, 0.024, 0.11); b.box(GOLD, x, y + 0.19, z, 0.15, 0.02, 0.11); b.box(0xf7f1df, x, y + 0.1, z + 0.01, 0.115, 0.16, 0.07);
    for (const s of [-1, 1]) for (const t of [-1, 1]) b.rod(GOLD, x + s * 0.062, y + 0.02, z + t * 0.044, x + s * 0.062, y + 0.185, z + t * 0.044, 0.008);
    b.add(new THREE.CylinderGeometry(0.045, 0.045, 0.006, 24), 0xffffff, x, y + 0.115, z - 0.03, { rx: Math.PI / 2 });
    b.box(INK, x, y + 0.13, z - 0.035, 0.005, 0.032, 0.002); b.box(INK, x + 0.012, y + 0.115, z - 0.035, 0.026, 0.005, 0.002);
    b.add(new THREE.TorusGeometry(0.03, 0.006, 6, 14, Math.PI), GOLD, x, y + 0.2, z);
  },
  radio(b) {
    const x = -0.95, z = 0.22, y = TOP;
    b.box(0x8d4a34, x, y + 0.1, z, 0.36, 0.2, 0.15); b.box(0xead9b4, x - 0.07, y + 0.1, z - 0.078, 0.17, 0.15, 0.006);
    for (let i = 0; i < 6; i++) b.box(0xb99f6c, x - 0.07, y + 0.045 + i * 0.022, z - 0.083, 0.15, 0.006, 0.004);
    b.box(0xfbe7a8, x + 0.1, y + 0.135, z - 0.078, 0.11, 0.05, 0.006); b.box(0xc0392b, x + 0.09, y + 0.135, z - 0.083, 0.004, 0.045, 0.003);
    for (const s of [0.07, 0.13]) b.add(new THREE.CylinderGeometry(0.02, 0.02, 0.022, 14), GOLD, x + s, y + 0.06, z - 0.085, { rx: Math.PI / 2 });
    b.rod(STEEL, x + 0.15, y + 0.2, z + 0.05, x + 0.25, y + 0.46, z + 0.05, 0.004);
  },
  chess(b) {   // a game in progress
    const X = -0.95, Z = -0.17, y = TOP, s = 0.04;
    b.box(OAK_D, X, y + 0.01, Z, 0.36, 0.02, 0.36);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) b.box((i + j) % 2 ? 0x6b4428 : 0xf0dfba, X + (i - 3.5) * s, y + 0.021, Z + (j - 3.5) * s, s, 0.003, s);
    const man = (i, j, c, h) => { const px = X + (i - 3.5) * s, pz = Z + (j - 3.5) * s; b.lathe(c, [[0, 0], [0.014, 0], [0.006, h * 0.45], [0.009, h * 0.6], [0, h * 0.62]], px, y + 0.022, pz); b.ball(c, px, y + 0.022 + h * 0.78, pz, h > 0.05 ? 0.011 : 0.008, { seg: 6, rows: 5 }); };
    for (const [i, j, h] of [[0, 0, 0.05], [4, 0, 0.075], [3, 0, 0.07], [6, 0, 0.055], [0, 1, 0.04], [1, 1, 0.04], [5, 1, 0.04], [6, 1, 0.04], [4, 3, 0.04], [2, 2, 0.055]]) man(i, j, 0xf7f0dc, h);
    for (const [i, j, h] of [[7, 7, 0.05], [4, 7, 0.075], [2, 7, 0.06], [0, 6, 0.04], [2, 6, 0.04], [6, 6, 0.04], [7, 6, 0.04], [3, 4, 0.04], [5, 5, 0.055]]) man(i, j, 0x2c2622, h);
  },
  monitor(b) {   // the wide second screen, behind the laptop
    b.box(INK, 0, TOP + 0.01, 0.27, 0.28, 0.02, 0.18); b.rod(STEEL, 0, TOP + 0.02, 0.3, 0, TOP + 0.3, 0.3, 0.02);
    b.box(INK, 0, TOP + 0.45, 0.28, 0.98, 0.42, 0.03); b.box(0x14264a, 0, TOP + 0.45, 0.263, 0.94, 0.38, 0.004);
    const c = [0x7fd3c5, 0xffd479, 0x9fc4ee, 0xf0a0b4]; for (let i = 0; i < 9; i++) b.box(c[i % 4], 0.4 - (0.12 + (i * 37 % 9) * 0.016) - (i % 3) * 0.03, TOP + 0.6 - i * 0.036, 0.26, 0.24 + (i * 37 % 9) * 0.032, 0.011, 0.002);
    for (let i = 0; i < 5; i++) b.box(0xffd479, -0.18 - i * 0.055, TOP + 0.33 + i * 0.018, 0.26, 0.035, 0.07 + i * 0.036, 0.002);
  },
  typewriter(b) {
    const x = 0.75, z = -0.1, y = TOP, c = 0x2f7f86;
    b.box(c, x, y + 0.05, z + 0.03, 0.34, 0.1, 0.26); b.box(c, x, y + 0.105, z + 0.08, 0.3, 0.06, 0.15); b.box(0x265f66, x, y + 0.035, z - 0.12, 0.31, 0.05, 0.1, { rx: -0.25 });
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) b.add(new THREE.CylinderGeometry(0.011, 0.011, 0.012, 10), PAPER, x + (i - 4) * 0.031 + r * 0.008, y + 0.069 + r * 0.016, z - 0.145 + r * 0.035);
    b.add(new THREE.CylinderGeometry(0.024, 0.024, 0.4, 14), INK, x, y + 0.155, z + 0.1, { rz: Math.PI / 2 }); for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.028, 0.028, 0.02, 12), GOLD, x + s * 0.21, y + 0.155, z + 0.1, { rz: Math.PI / 2 });
    b.box(PAPER, x, y + 0.27, z + 0.12, 0.21, 0.22, 0.002, { rx: 0.15 }); for (let i = 0; i < 4; i++) b.box(0x6a6f7a, x + 0.01 * i, y + 0.34 - i * 0.03, z + 0.127 - i * 0.004 - 0.006, 0.15 - 0.02 * i, 0.005, 0.002, { rx: 0.15 });
  },
  rug(b) {
    b.box(0x8e2f3a, 0, 0.008, -1.2, 3.1, 0.012, 1.5); b.box(0xe2c07a, 0, 0.0095, -1.2, 2.88, 0.012, 1.28); b.box(0x7a2531, 0, 0.011, -1.2, 2.78, 0.012, 1.18);
    for (let i = 0; i < 5; i++) { b.box(0xe2c07a, (i - 2) * 0.54, 0.0125, -1.2, 0.3, 0.012, 0.3, { ry: Math.PI / 4 }); b.box(NAVY, (i - 2) * 0.54, 0.014, -1.2, 0.18, 0.012, 0.18, { ry: Math.PI / 4 }); }
    for (const s of [-1, 1]) for (let i = 0; i < 25; i++) b.box(0xe9dcbc, s * 1.59, 0.006, -1.9 + i * 0.058, 0.08, 0.006, 0.014);
  },
  armchair(b) {   // beside the desk, turned a little to the room
    const c = 0x2f6b52, d = 0x265844, g = new Brush(3);
    g.box(d, 0, 0.24, 0, 0.82, 0.2, 0.78); g.box(c, 0, 0.4, -0.04, 0.54, 0.16, 0.66); g.box(c, 0, 0.72, 0.32, 0.8, 0.68, 0.17, { rx: 0.12 });
    for (const s of [-1, 1]) { g.box(c, s * 0.36, 0.45, -0.02, 0.15, 0.34, 0.74); g.add(new THREE.CylinderGeometry(0.085, 0.085, 0.74, 14), c, s * 0.36, 0.62, -0.02, { rx: Math.PI / 2 }); for (const t of [-1, 1]) g.rod(OAK_D, s * 0.33, 0.14, t * 0.3, s * 0.35, 0, t * 0.33, 0.028, 0.018); }
    for (const x of [-0.2, 0, 0.2]) for (const y of [0.68, 0.86]) g.ball(d, x, y, 0.235 + (0.86 - y) * -0.12, 0.014, { seg: 6, rows: 5 });
    g.box(0xe2c07a, 0.1, 0.56, 0.16, 0.32, 0.3, 0.09, { rx: 0.35, rz: 0.12 });
    put(b, g, ARMCHAIR[0], 0, ARMCHAIR[1], 0.42);
  },
  telescope(b) {
    const g = new Brush(4), y = 1.22;
    for (let i = 0; i < 3; i++) { const t = i * 2.094 + 0.5; g.rod(OAK, 0, y - 0.06, 0, Math.cos(t) * 0.33, 0, Math.sin(t) * 0.33, 0.017, 0.022, 8); }
    g.ball(GOLD, 0, y - 0.03, 0, 0.045); g.rod(0x20365f, 0, y + 0.02, 0.18, 0, y + 0.26, -0.46, 0.052, 0.058, 16); g.rod(GOLD, 0, y + 0.255, -0.45, 0, y + 0.285, -0.53, 0.066, 0.066, 16); g.rod(GOLD, 0, y + 0.02, 0.18, 0, y - 0.03, 0.31, 0.03, 0.034, 12);
    put(b, g, TELESCOPE[0], 0, TELESCOPE[1], -0.35);
  },
};
const ARMCHAIR = [-2.05, -0.1], TELESCOPE = [1.95, -0.08];
const SOLID = { armchair: [ARMCHAIR, 0.95], telescope: [TELESCOPE, 0.6] };

// Adds brush g to b, turned by ry and moved to (x, y, z).
function put(b, g, x, y, z, ry) {
  const m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z), n = new THREE.Matrix3().getNormalMatrix(m), v = new THREE.Vector3(), base = b.pos.length / 3;
  for (let i = 0; i < g.pos.length; i += 3) {
    v.set(g.pos[i], g.pos[i + 1], g.pos[i + 2]).applyMatrix4(m); b.pos.push(v.x, v.y, v.z);
    v.set(g.nor[i], g.nor[i + 1], g.nor[i + 2]).applyMatrix3(n); b.nor.push(v.x, v.y, v.z);
  }
  b.col.push(...g.col); for (const i of g.idx) b.idx.push(base + i);
}

function namePlate(name) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 112;
  const g = c.getContext('2d');
  g.fillStyle = '#e6bd62'; g.fillRect(0, 0, 512, 112); g.strokeStyle = '#7a5620'; g.lineWidth = 6; g.strokeRect(9, 9, 494, 94);
  let size = 58; g.fillStyle = '#2b1c08'; g.textAlign = 'center'; g.textBaseline = 'middle';
  do { g.font = `700 ${size}px Georgia, serif`; size -= 4; } while (size > 22 && g.measureText(name).width > 450);
  g.fillText(name, 256, 60);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.11), new THREE.MeshStandardMaterial({ map: t, roughness: 0.4 }));
}

// ctx: scene, position, rotY, progress(), view(), locked(), setLocked(on), addCollider(box), toast(text), busy(), sound(name), away() metres, inLobby()
export function buildPlayerDesk(ctx) {
  const root = new THREE.Group();
  root.position.set(ctx.position[0], 0, ctx.position[2]); root.rotation.y = ctx.rotY || 0; root.userData.floor = 1;
  ctx.scene.add(root);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.04, side: THREE.DoubleSide });
  const mesh = (build) => { const b = new Brush(7); build(b); const m = new THREE.Mesh(b.geometry(), mat); m.castShadow = !isLowGraphics(); m.receiveShadow = true; m.userData.floor = 1; return m; };
  const ids = () => window.Progress.ownedItemIds(ctx.progress() || {});
  const shown = new Set(ids().filter((id) => THINGS[id]));
  root.add(mesh((b) => { deskBase(b); for (const id of shown) THINGS[id](b); }));
  const plate = namePlate(ctx.progress()?.playerName || 'New Hire'); plate.position.set(0, TOP - 0.17, -D / 2 - 0.004); plate.rotation.y = Math.PI; plate.userData.floor = 1; root.add(plate);
  // The board the plate is screwed on.
  root.add(mesh((b) => b.box(OAK, 0, TOP - 0.17, -D / 2 + 0.02, 0.6, 0.17, 0.03)));

  const box = (id) => {
    const [[x, z], s] = SOLID[id], c = Math.cos(root.rotation.y), n = Math.sin(root.rotation.y);
    const wx = root.position.x + x * c + z * n, wz = root.position.z - x * n + z * c;
    return { minX: wx - s / 2, maxX: wx + s / 2, minZ: wz - s / 2, maxZ: wz + s / 2, floor: 1 };
  };
  const popping = [];
  let panel = null;

  function sync() {
    if (panel || ctx.floor() !== 1) return;
    for (const id of ids()) {
      if (shown.has(id) || !THINGS[id]) continue;
      shown.add(id);
      const m = mesh(THINGS[id]);
      m.geometry.computeBoundingBox();
      const at = m.geometry.boundingBox.getCenter(new THREE.Vector3()); at.y = m.geometry.boundingBox.min.y;
      m.geometry.translate(-at.x, -at.y, -at.z); m.position.copy(at); root.add(m);
      if (!reducedMotion()) { m.scale.setScalar(0.01); popping.push({ m, t: -0.35 * popping.length }); }
      if (SOLID[id]) ctx.addCollider(box(id));
    }
    // Said once: points can be spent, and where. At the desk itself, or, for somebody who
    // never comes by, in reception after the first chapter.
    const p = ctx.progress();
    if (ctx.busy() || (p?.ownedItems || []).length || (p?.completedLessons || []).length < 2 || ctx.flag('desk_shop_hint')) return;
    const here = ctx.away() < 5, pp = window.Progress.getSpendablePP(p).toLocaleString('en-US');
    if (!here && !ctx.inLobby()) return;
    ctx.setFlag('desk_shop_hint');
    ctx.toast(here ? `This desk is yours, ${p.playerName || 'New Hire'}. You have ${pp} PP to spend on it in the Desk Shop.`
      : `You have ${pp} PP to spend. The Desk Shop is at your own desk, here in reception by the garden door.`);
  }

  function open() {
    if (panel || ctx.locked()) return;
    ctx.setLocked(true); ctx.sound('confirm');
    const back = document.activeElement;
    panel = document.createElement('div');
    panel.className = 'play-shop-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', 'Your desk and the Desk Shop');
    panel.innerHTML = `<div class="play-shop-card"><button type="button" class="play-shop-close" aria-label="Close">${window.Icons.svg('close')}</button><div class="play-shop-body"></div></div>`;
    ctx.view().appendChild(panel);
    window.Shop.render(panel.querySelector('.play-shop-body'));
    const close = () => {
      if (!panel) return;
      window.removeEventListener('keydown', onKey, true);
      panel.remove(); panel = null; ctx.setLocked(false); ctx.sound('cancel');
      back?.focus?.({ preventScroll: true });
      sync();
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); return; }
      if (e.key === 'Tab') {   // stay in the panel
        const f = [...panel.querySelectorAll('button, a[href]')].filter((x) => x.offsetParent), i = f.indexOf(document.activeElement);
        const to = e.shiftKey ? (i <= 0 ? f[f.length - 1] : null) : i === f.length - 1 ? f[0] : null;
        if (to) { e.preventDefault(); to.focus(); }
      }
      e.stopPropagation();   // no walking while shopping
    };
    window.addEventListener('keydown', onKey, true);
    panel.addEventListener('click', (e) => { if (e.target === panel || e.target.closest('.play-shop-close')) close(); });
    panel.querySelector('.play-shop-close').focus({ preventScroll: true });
    api.close = close;
  }

  const api = {
    root, sync, open, close() {},
    colliders: () => [...shown].filter((id) => SOLID[id]).map(box),
    register() {
      const g = new THREE.Group(); root.add(g);
      const front = new THREE.Vector3(0, 0, -0.25).applyAxisAngle(new THREE.Vector3(0, 1, 0), root.rotation.y).add(root.position);
      const it = registerInteractable({
        mesh: g, kind: 'player-desk', position: [front.x, front.z], radius: 1.9, glowSize: 1.5, glowColor: 0xd9a441, parent: ctx.scene,
        getPromptText: () => { const n = ids().length; return `Press E: your desk${n ? ` (${n} of ${window.Shop.ITEMS.length} things)` : ', and the Desk Shop'}`; },
        onInteract: open,
      });
      if (it?.glow) it.glow.userData.floor = 1;
    },
    update(dt) {
      for (let i = popping.length - 1; i >= 0; i--) {
        const p = popping[i]; p.t += dt;
        const k = Math.max(0, Math.min(1, p.t / 0.7));
        p.m.scale.setScalar(Math.max(0.01, 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2)));
        if (k >= 1) { p.m.scale.setScalar(1); popping.splice(i, 1); }
      }
    },
  };
  return api;
}
