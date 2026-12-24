// landmarks.js: the one big thing you remember of each office floor.
//
//   floor 2 Operations  a round console under a hanging ring of light text
//   floor 3 Architect   a cut-away model of this very building on a round table
//   floor 4 Executive   a boat-shaped boardroom table under two brass rings
//
// Each floor also gets an arrival wall (in view on stepping out of the elevator)
// and an emblem on the floor there. All of it is drawn in code. The centrepieces
// are entries in data/rooms.js (builders ops_centre, tower_model, board_table),
// so the room editor can move them; play.js BUILDER_FOOTPRINTS makes them solid.

import * as THREE from 'three';
import { isLowGraphics } from '../lighting/quality.js';
import { Batch, brass, plainMaterial, familyMaterial } from './surfaces.js';
import { roomsOf, wordmarkSign, fadeWhenNear, fuse, GOLD } from './signage.js';
import { drawWordmark } from './brand.js';

const FONT = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';
const lowScale = () => (isLowGraphics() ? 0.5 : 1);
function picture(w, h, draw) {   // draw() always works in w x h units
  const c = document.createElement('canvas'), k = lowScale();
  c.width = w * k; c.height = h * k;
  const g = c.getContext('2d'); g.scale(k, k); draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = isLowGraphics() ? 2 : 8;
  return t;
}
const lit = (map, extra = {}) => new THREE.MeshBasicMaterial({ map, toneMapped: false, ...extra });
const glow = (hex, k = 0.9) => plainMaterial(`lm_glow${hex}`, { color: hex, emissive: hex, emissiveIntensity: k, roughness: 0.6 });
const seg = () => (isLowGraphics() ? 32 : 64);
function add(root, geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true; root.add(m); return m;
}
const tube = (r0, r1, y0, y1, mat, root) => add(root, new THREE.CylinderGeometry(r1, r0, y1 - y0, seg()), mat, 0, (y0 + y1) / 2);
const hoop = (r, t, y, mat, root) => { const m = add(root, new THREE.TorusGeometry(r, t, 8, seg()), mat, 0, y); m.rotation.x = Math.PI / 2; return m; };

// ─── Floor 2 ────────────────────────────────────────────────────────────────
function drawScreen(g, w, h, room, i) {
  g.fillStyle = '#0d2530'; g.fillRect(0, 0, w, h);
  g.fillStyle = room.color; g.fillRect(0, 0, w, 52);
  g.fillStyle = '#fff'; g.font = `700 30px ${FONT}`; g.textBaseline = 'middle'; g.fillText(`${String(room.no).padStart(2, '0')}  ${room.title}`, 16, 27, w - 32);
  g.strokeStyle = '#59d6c8'; g.lineWidth = 5; g.beginPath();
  for (let x = 0; x <= 20; x++) g.lineTo(24 + x * (w - 48) / 20, 190 - 45 * Math.sin(x * 0.55 + i * 1.9) - 22 * Math.sin(x * 1.3 + i));
  g.stroke();
  for (let b = 0; b < 8; b++) { const v = 24 + 44 * Math.abs(Math.sin(b * 1.7 + i * 2.3)); g.fillStyle = b % 3 ? '#2f8f9a' : '#e0b95c'; g.fillRect(28 + b * (w - 56) / 8, h - 18 - v, (w - 56) / 8 - 10, v); }
}
const RING = { r: 2.5, y0: 2.5, y1: 3.24 };
export function buildOpsCentre() {
  const g = new THREE.Group(), white = plainMaterial('ops_white', { color: 0xe6ecee, roughness: 0.45 }), dark = plainMaterial('ops_dark', { color: 0x26343a, roughness: 0.5, metalness: 0.3 }), teal = glow(0x3fc7bd);
  tube(1.20, 1.28, 0, 0.12, dark, g); tube(1.30, 1.44, 0.12, 0.80, white, g); tube(1.45, 1.45, 0.80, 0.84, teal, g); tube(1.52, 1.52, 0.84, 0.90, white, g);
  tube(0.55, 0.42, 0.90, 1.05, dark, g);
  const rooms = roomsOf(2), n = 8, desk = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const t = i / n * Math.PI * 2, arm = new THREE.Group(); arm.rotation.y = t; desk.add(arm);
    const back = add(arm, new THREE.BoxGeometry(0.72, 0.46, 0.04), dark, 0, 1.26, 0.86); back.rotation.x = -0.28;
    const face = add(back, new THREE.PlaneGeometry(0.67, 0.41), lit(screens(rooms)[i % rooms.length]), 0, 0, 0.022); face.castShadow = false;
    add(arm, new THREE.BoxGeometry(0.05, 0.36, 0.05), dark, 0, 1.05, 0.72);
    if (i % 2) add(arm, new THREE.BoxGeometry(0.44, 0.02, 0.16), dark, 0, 0.91, 1.28);   // a keyboard
  }
  for (const m of [...g.children]) desk.add(m);
  g.add(fuse(desk));
  // The ring: the four rooms' names go round it, slowly.
  const text = picture(4096, 192, (c, w, h) => {
    c.fillStyle = '#0c1f29'; c.fillRect(0, 0, w, h); c.fillStyle = '#3fc7bd'; c.fillRect(0, 0, w, 6); c.fillRect(0, h - 6, w, 6);
    c.textBaseline = 'middle'; c.textAlign = 'center';
    const part = w / (rooms.length + 1);
    drawWordmark(c, part / 2, h / 2, 74);
    rooms.forEach((r, i) => {
      const x = (i + 1) * part; c.fillStyle = r.color; c.fillRect(x + 6, 36, 104, 120);
      c.fillStyle = '#fff'; c.font = `800 74px ${FONT}`; c.fillText(String(r.no).padStart(2, '0'), x + 58, h / 2 + 4);
      c.textAlign = 'left'; c.fillStyle = '#dff6f3'; c.font = `700 62px ${FONT}`; c.fillText(r.title, x + 128, h / 2 + 4, part - 190); c.textAlign = 'center';
    });
  });
  text.wrapS = THREE.RepeatWrapping;
  const inner = text.clone(); inner.repeat.x = -1; inner.needsUpdate = true;
  const h = RING.y1 - RING.y0, y = (RING.y0 + RING.y1) / 2, band = new THREE.Group(); g.add(band);
  const drum = (r, map, side) => { const m = add(band, new THREE.CylinderGeometry(r, r, h, 96, 1, true), lit(map, { side }), 0, y); m.castShadow = m.receiveShadow = false; };
  drum(RING.r, text, THREE.FrontSide); drum(RING.r - 0.05, inner, THREE.BackSide);
  const rim = plainMaterial('ops_rim', { color: 0xdfe7ea, roughness: 0.4, metalness: 0.3 }).clone();
  hoop(RING.r - 0.025, 0.045, RING.y0, rim, band).castShadow = false; hoop(RING.r - 0.025, 0.045, RING.y1, rim, band).castShadow = false;
  for (let i = 0; i < 4; i++) { const t = (i + 0.5) * Math.PI / 2; add(band, new THREE.BoxGeometry(0.03, 3.8 - RING.y1, 0.03), rim, Math.cos(t) * (RING.r - 0.025), (3.8 + RING.y1) / 2, Math.sin(t) * (RING.r - 0.025)).castShadow = false; }
  fuse(band); noWall(g);
  fadeWhenNear(band, g, 2, RING.r);
  return { root: g, tickers: [(dt) => { text.offset.x = (text.offset.x + dt * 0.006) % 1; inner.offset.x = -text.offset.x; }] };
}
let _screens = null;
const screens = (rooms) => (_screens ||= rooms.map((r, i) => picture(480, 294, (g, w, h) => drawScreen(g, w, h, r, i))));
const noWall = (g) => g.traverse((o) => { if (o.isMesh) o.userData.noCameraWall = true; });

// ─── Floor 3 ────────────────────────────────────────────────────────────────
function drawPlan(g, w, h, title) {   // a blueprint of an office floor, from the same rooms the game has
  g.fillStyle = '#1f4a86'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,255,255,0.13)'; g.lineWidth = 1.5; g.beginPath();
  for (let x = 0; x <= w; x += 32) { g.moveTo(x, 0); g.lineTo(x, h); } for (let y = 0; y <= h; y += 32) { g.moveTo(0, y); g.lineTo(w, y); } g.stroke();
  const S = Math.min(w, h) * 0.76, x0 = (w - S) / 2, y0 = (h - S) / 2 - (title ? h * 0.05 : 0), m = S / 36, X = (v) => x0 + (v + 18) * m, Y = (v) => y0 + (v + 18) * m;
  g.strokeStyle = '#eef5ff'; g.lineWidth = 7; g.strokeRect(X(-18), Y(-18), S, S); g.lineWidth = 3;
  for (const [a, b] of [[-18, -18], [1, -18], [-18, 1], [1, 1]]) g.strokeRect(X(a), Y(b), 17 * m, 17 * m);
  g.strokeRect(X(11.1), Y(-8.8), 2.4 * m, 2.4 * m); g.beginPath(); g.moveTo(X(11.1), Y(-8.8)); g.lineTo(X(13.5), Y(-6.4)); g.moveTo(X(13.5), Y(-8.8)); g.lineTo(X(11.1), Y(-6.4)); g.stroke();
  for (const [x, z] of [[-13, -13], [13, -13], [-13, 13], [13, 13]]) { g.strokeRect(X(x - 1), Y(z - 0.5), 2 * m, m); g.beginPath(); g.arc(X(x), Y(z + (z < 0 ? -1.4 : 1.4)), 0.55 * m, 0, 7); g.stroke(); }
  g.beginPath(); g.arc(X(0), Y(0), 1.7 * m, 0, 7); g.stroke();
  g.fillStyle = '#eef5ff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${S * 0.06}px ${FONT}`;
  roomsOf(3).forEach((r, i) => g.fillText(String(r.no).padStart(2, '0'), X([-9.5, 7, -9.5, 9.5][i]), Y([-6.5, -5, 7.5, 7.5][i])));
  if (title) { g.font = `700 ${h * 0.045}px ${FONT}`; g.textAlign = 'left'; g.fillText(title, x0, h * 0.93); g.textAlign = 'right'; g.fillText('Scale 1 : 50', x0 + S, h * 0.93); }
}
export function buildTowerModel() {
  const g = new THREE.Group(), ply = familyMaterial('walnut_panel', { grade: 'ply' }), card = plainMaterial('card', { color: 0xf4f1ea, roughness: 0.9 }), slate = plainMaterial('slate', { color: 0x2a2f38, roughness: 0.7 }), green = plainMaterial('model_green', { color: 0x7f9a63, roughness: 0.95 });
  // blueprint on the floor
  const map = picture(1024, 1024, (c, w, h) => { drawPlan(c, w, h); });
  const plan = new THREE.Mesh(new THREE.CircleGeometry(3.3, 64), new THREE.MeshStandardMaterial({ map, roughness: 0.85, envMapIntensity: 0.4 }));
  plan.rotation.x = -Math.PI / 2; plan.position.y = 0.013; plan.receiveShadow = true; plan.userData.surfaceTrim = true; g.add(plan);
  const edge = new THREE.Mesh(new THREE.RingGeometry(3.3, 3.42, 64), brass()); edge.rotation.x = -Math.PI / 2; edge.position.y = 0.014; edge.userData.surfaceTrim = true; g.add(edge);
  tube(0.95, 0.8, 0, 0.1, slate, g); tube(0.45, 0.45, 0.1, 0.68, slate, g); tube(1.55, 1.62, 0.68, 0.78, ply, g); tube(1.50, 1.50, 0.78, 0.795, green, g);
  // the building: 1 : 26, floors lifted apart, every room in its own colour
  const k = 1 / 26, b = new Batch(), box = (m, x0, x1, y0, y1, z0, z1) => b.box(m, x0 * k, x1 * k, y0, y1, z0 * k, z1 * k);
  const tint = (hex) => plainMaterial(`model${hex}`, { color: hex, roughness: 0.85 });
  const T = 0.80, GAP = 0.40;
  for (let f = 1; f <= window.Layout.FLOORS_TOTAL; f++) {
    const y = T + (f - 1) * GAP, half = f === 1 ? 15 : 18;
    box(card, -half, half, y, y + 0.03, -half, half);
    for (const r of roomsOf(f)) {
      const sx = r.slot % 2 ? 1 : -1, sz = r.slot < 2 ? -1 : 1, x = [sx * 1.2, sx * (half - 0.8)], z = [sz * 1.2, sz * (half - 0.8)];
      const [x0, x1] = [Math.min(...x), Math.max(...x)], [z0, z1] = [Math.min(...z), Math.max(...z)];
      box(tint(r.color), x0, x1, y + 0.03, y + 0.045, z0, z1);
      box(card, x0, x1, y + 0.03, y + 0.17, sz < 0 ? z0 - 0.5 : z1, sz < 0 ? z0 : z1 + 0.5);
      box(card, sx < 0 ? x0 - 0.5 : x1, sx < 0 ? x0 : x1 + 0.5, y + 0.03, y + 0.17, z0, z1);
      for (let i = 0; i < 4; i++) { const cx = sx * (4.5 + (i % 2) * 6.5), cz = sz * (5 + (i >> 1) * 6); box(card, cx - 1.6, cx + 1.6, y + 0.045, y + 0.075, cz - 0.8, cz + 0.8); }
    }
    for (const [cx, cz] of [[-half + 0.6, -half + 0.6], [half - 0.6, -half + 0.6], [-half + 0.6, half - 0.6], [half - 0.6, half - 0.6]]) box(slate, cx - 0.25, cx + 0.25, y, y + GAP, cz - 0.25, cz + 0.25);
  }
  const roof = T + 4 * GAP; box(card, -18, 18, roof, roof + 0.03, -18, 18); box(card, -6, 6, roof + 0.03, roof + 0.10, -6, 6); box(brass(), 11, 13.6, T, roof + 0.12, -8.9, -6.3);
  const holder = new THREE.Group(); b.addTo(holder, 0, 3); for (const m of holder.children) { m.castShadow = true; m.userData.surfaceTrim = undefined; } g.add(holder);
  const trees = new THREE.Group(); g.add(trees);
  for (let i = 0; i < 14; i++) { const t = i / 14 * 6.283 + 0.2, r = 1.22 + 0.16 * ((i * 7) % 3) / 2; add(trees, new THREE.IcosahedronGeometry(0.075 + 0.02 * (i % 3), 1), tint(0x5f7f49), Math.cos(t) * r, 0.90, Math.sin(t) * r); }
  // two drafting lamps over it
  const shade = plainMaterial('draft_shade', { color: 0x23272e, roughness: 0.5, metalness: 0.4, side: THREE.DoubleSide });
  const lamps = new THREE.Group(); g.add(lamps);
  for (const [x, z] of [[-1.5, 1.5], [1.5, 1.5], [1.5, -1.5], [-1.5, -1.5]]) {
    add(lamps, new THREE.ConeGeometry(0.30, 0.26, 24, 1, true), shade, x, 3.02, z).castShadow = false;
    add(lamps, new THREE.SphereGeometry(0.10, 12, 8), glow(0xffd9a0, 1), x, 2.96, z).castShadow = false;
    add(lamps, new THREE.BoxGeometry(0.02, 0.66, 0.02), shade, x, 3.47, z).castShadow = false;
  }
  fuse(trees); fuse(lamps); noWall(g);
  return g;
}

// ─── Floor 4 ────────────────────────────────────────────────────────────────
export function buildBoardTable() {
  const g = new THREE.Group(), L = 2.45, W = 0.86, end = 0.62, ebony = familyMaterial('walnut_panel', { grade: 'ebony' }), stone = plainMaterial('board_stone', { color: 0x2b2624, roughness: 0.25, envMapIntensity: 0.9 });
  const boat = (l, w, e) => { const s = new THREE.Shape(); s.moveTo(-l, -e); s.quadraticCurveTo(0, -w * 1.18, l, -e); s.quadraticCurveTo(l + 0.14, 0, l, e); s.quadraticCurveTo(0, w * 1.18, -l, e); s.quadraticCurveTo(-l - 0.14, 0, -l, -e); return s; };
  const slab = (s, y0, y1, mat) => { const m = add(g, new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false, curveSegments: 24 }), mat, 0, y1, 0); m.rotation.x = Math.PI / 2; };
  slab(boat(L, W, end), 0.69, 0.745, ebony); slab(boat(L + 0.012, W + 0.012, end + 0.012), 0.705, 0.72, brass()); slab(boat(L - 0.35, W - 0.24, end - 0.22), 0.745, 0.749, brass()); slab(boat(L - 0.38, W - 0.27, end - 0.25), 0.749, 0.752, stone);
  for (const x of [-1.35, 1.35]) { add(g, new THREE.BoxGeometry(0.5, 0.63, 0.7), ebony, x, 0.375); add(g, new THREE.BoxGeometry(0.62, 0.06, 0.82), brass(), x, 0.03); }
  const ch = new THREE.Group(); g.add(ch);
  const metal = brass().clone(), warm = glow(0xffd8a0, 1.1);
  for (const [r, y] of [[1.35, 2.74], [0.85, 3.02]]) {
    const h = add(ch, new THREE.CylinderGeometry(r, r, 0.10, seg(), 1, true), metal, 0, y); h.material.side = THREE.DoubleSide; h.castShadow = false;
    hoop(r, 0.028, y - 0.06, warm, ch).castShadow = false;
    for (let i = 0; i < 3; i++) { const t = i / 3 * 6.283; add(ch, new THREE.BoxGeometry(0.012, 3.8 - y, 0.012), metal, Math.cos(t) * r, (3.8 + y) / 2, Math.sin(t) * r).castShadow = false; }
  }
  fuse(ch); noWall(g);
  fadeWhenNear(ch, g, 4, 1.35);
  return g;
}

// ─── Arrival ────────────────────────────────────────────────────────────────
// A free-standing wall to the right of the way out of the elevator, facing it.
export const ARRIVAL_WALL = { x: 1.62, z: -11.9, len: 2.8, thick: 0.2 };
export function buildArrival(scene, floor, y0, floorName) {
  const { x, z, len, thick } = ARRIVAL_WALL, H = 2.5, g = new THREE.Group(), b = new Batch();
  const skin = floor === 2 ? plainMaterial('ops_white', { color: 0xe6ecee, roughness: 0.45 }) : familyMaterial('walnut_panel', { grade: floor === 3 ? 'ply' : 'ebony' });
  b.box(skin, -thick / 2, thick / 2, 0, H, -len / 2, len / 2, 1.2);
  b.box(brass(), -thick / 2 - 0.004, thick / 2 + 0.004, H, H + 0.03, -len / 2 - 0.004, len / 2 + 0.004);
  b.box(plainMaterial('signframe', { color: 0x22262e, roughness: 0.5, metalness: 0.4 }), -thick / 2 - 0.01, thick / 2 + 0.01, 0, 0.1, -len / 2 - 0.01, len / 2 + 0.01);
  const holder = new THREE.Group(); b.addTo(holder, 0, floor); g.add(holder);
  for (const s of [1, -1]) {
    const put = (mesh, y, along = 0) => { mesh.position.set(s * (thick / 2 + 0.008), y, along); mesh.rotation.y = s * Math.PI / 2; g.add(mesh); return mesh; };
    if (floor === 4) {
      put(wordmarkSign(0.36), 1.62);
      put(textPlate(floorName(floor), 1.6, 0.26, null, GOLD), 1.18);
    } else {
      const map = floor === 2 ? picture(1280, 960, (c, w, h) => drawStatusWall(c, w, h, floorName(floor))) : picture(1280, 960, (c, w, h) => drawPlan(c, w, h, `Floor 3, ${floorName(3)}`));
      put(new THREE.Mesh(new THREE.PlaneGeometry(2.56, 1.92), floor === 2 ? lit(map) : new THREE.MeshStandardMaterial({ map, roughness: 0.9 })), 1.38);
    }
  }
  g.position.set(x, y0, z);
  g.traverse((o) => { o.userData.floor = floor; if (o.isMesh) { o.userData.noCameraWall = true; o.userData.surfaceTrim = undefined; o.castShadow = true; } });
  for (const m of holder.children) m.material = m.material.clone();
  scene.add(g); fadeWhenNear(g, g, floor, 1.2);
  // The emblem underfoot, read by whoever walks out of the elevator.
  const look = { 2: ['#dfeaec', '#1f5a66', '#2f9a94'], 3: ['#1f4a86', '#eef5ff', '#d9a25a'], 4: ['#1f1816', '#e0b95c', '#e0b95c'] }[floor];
  const map = picture(768, 768, (c, w) => {
    const r = w / 2, ring = (q, lw, col) => { c.beginPath(); c.arc(r, r, q, 0, 7); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); };
    c.beginPath(); c.arc(r, r, r - 2, 0, 7); c.fillStyle = look[0]; c.fill(); ring(r - 20, 12, look[2]); ring(r - 44, 4, look[1]);
    c.fillStyle = look[1]; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 400px ${FONT}`; c.fillText(String(floor), r, r - 36);
    c.font = `700 74px ${FONT}`; c.fillText(floorName(floor), r, r + 200, 560);
  });
  const e = new THREE.Mesh(new THREE.CircleGeometry(1.15, 64), new THREE.MeshStandardMaterial({ map, roughness: 0.6, envMapIntensity: 0.5 }));
  e.rotation.x = -Math.PI / 2; e.rotation.z = Math.PI / 2; e.position.set(7.6, y0 + 0.018, -7.6); e.receiveShadow = true;
  e.userData.floor = floor; e.userData.surfaceTrim = true;
  scene.add(e);
}
function textPlate(text, w, h, back, color) {
  const map = picture(1024, Math.round(1024 * h / w), (g, W, H) => { if (back) { g.fillStyle = back; g.fillRect(0, 0, W, H); } g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${H * 0.72}px ${FONT}`; g.fillText(text, W / 2, H / 2, W * 0.96); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false }));
}
function drawStatusWall(g, w, h, name) {
  g.fillStyle = '#0c1f29'; g.fillRect(0, 0, w, h);
  drawWordmark(g, 200, 74, 50);
  g.fillStyle = '#dff6f3'; g.textBaseline = 'middle'; g.textAlign = 'right'; g.font = `700 60px ${FONT}`; g.fillText(name, w - 44, 76);
  roomsOf(2).forEach((r, i) => {
    const x = 40 + (i % 2) * (w / 2 - 20), y = 140 + (i >> 1) * 400, W = w / 2 - 60, H = 370;
    g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); g.scale(W / 480, H / 294); drawScreen(g, 480, 294, r, i); g.restore();
  });
}
// The boardroom's outer walls carry the name (floor 4).
export function dressBoardroom(scene, y0, floorName) {
  for (const [x, z, r] of [[5.17, 0, Math.PI / 2], [-5.17, 0, -Math.PI / 2], [0, 4.17, 0]]) {
    const s = wordmarkSign(0.62), t = textPlate(floorName(4), 2.2, 0.32, null, GOLD);
    for (const [m, y] of [[s, 1.72], [t, 1.08]]) { m.position.set(x, y0 + y, z); m.rotation.y = r; m.userData.floor = 4; m.userData.noCameraWall = true; scene.add(m); }
  }
}
