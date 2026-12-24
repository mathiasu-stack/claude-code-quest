// signage.js: every sign that tells you where you are.
//
//   hangingSign / entranceSigns  two-sided boards over each room's open sides
//   floorMarks                   the room's colour on the floor at those sides
//   roomWallSign                 the sign on the room's own wall
//   buildDirectory               the free-standing board: map, rooms, floors
//
// A room keeps ONE colour, the same on its boards, its floor and the directory:
// blue, amber, green, plum by place (north-west, north-east, south-west,
// south-east), so the code is learned once and holds on every floor.
// Texts come from window.CURRICULUM and Layout through roomsOf(); nothing here
// repeats a title. The Kedash name is drawn by brand.js.

import * as THREE from 'three';
import { isLowGraphics } from '../lighting/quality.js';
import { Batch, brass, plainMaterial } from './surfaces.js';
import { drawWordmark, WORDMARK_WIDTH } from './brand.js';

export const NAVY = '#14203a', GOLD = '#e0b95c', IVORY = '#f7f0e0';
const FONT = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';
export { FONT as SIGN_FONT };
const CODES = ['#2f6fb0', '#c0701f', '#2f8a66', '#9a4f8f'];
const LOBBY_CODES = ['#b08d4a', '#2f8a66', '#c0701f', '#9a4f8f'];   // the library door is green

let _title = (chapter, i) => chapter.title;
// titleOf(chapter, index): the room's name (play.js keeps the room themes).
export function setRoomTitles(titleOf) { _title = titleOf; }

export function roomsOf(floor) {
  const all = window.CURRICULUM || [], L = window.Layout;
  return all.map((c, i) => ({ id: c.id, i, no: i + 1, slot: i % 4, title: _title(c, i), floor: L.floorForChapterIdx(i) }))
    .filter((r) => r.floor === floor && r.i < floor * 4)   // chapter 17 is played at the Product Lab: it has no room
    .map((r) => ({ ...r, color: (floor === 1 ? LOBBY_CODES : CODES)[r.slot] }));
}
const pad = (n) => String(n).padStart(2, '0');

// ─── Drawing ────────────────────────────────────────────────────────────────
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function texture(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = isLowGraphics() ? 2 : 8;
  return t;
}
// Biggest size (px) at which the text fits; two lines when that makes it bigger.
function fitLines(g, text, w, h, max) {
  const size = (lines) => {
    let s = Math.min(max, h / (lines.length * 1.12));
    g.font = `700 100px ${FONT}`;
    for (const l of lines) s = Math.min(s, w / g.measureText(l).width * 100);
    return s;
  };
  let best = { lines: [text], s: size([text]) };
  const words = text.split(' ');
  for (let k = 1; k < words.length; k++) {
    const lines = [words.slice(0, k).join(' '), words.slice(k).join(' ')], s = size(lines);
    if (s > best.s * 1.12) best = { lines, s };
  }
  return best;
}
function write(g, text, x, y, w, h, max, color, align = 'left') {
  const { lines, s } = fitLines(g, text, w, h, max);
  g.font = `700 ${s}px ${FONT}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle';
  lines.forEach((l, i) => g.fillText(l, x, y + (i - (lines.length - 1) / 2) * s * 1.12));
}

// A room's board: number on the room's colour, name on navy.
function drawRoomBoard(c, room) {
  const g = c.getContext('2d'), { width: W, height: H } = c, chip = H * 1.02;
  g.fillStyle = NAVY; g.fillRect(0, 0, W, H);
  g.fillStyle = room.color; g.fillRect(0, 0, chip, H); g.fillRect(0, H * 0.93, W, H * 0.07);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `600 ${H * 0.13}px ${FONT}`; g.fillText('CHAPTER', chip / 2, H * 0.2);
  g.font = `800 ${H * 0.56}px ${FONT}`; g.fillText(pad(room.no), chip / 2, H * 0.56);
  write(g, room.title, chip + H * 0.16, H * 0.48, W - chip - H * 0.32, H * 0.76, H * 0.44, IVORY);
}

const _boards = new Map();
function boardMaterial(key, w, h, draw) {
  if (!_boards.has(key)) {
    const c = canvas(isLowGraphics() ? 512 : 1024, Math.round((isLowGraphics() ? 512 : 1024) * h / w));
    draw(c);
    _boards.set(key, texture(c));
  }
  return new THREE.MeshBasicMaterial({ map: _boards.get(key), toneMapped: false });
}
const frameMat = () => plainMaterial('signframe', { color: 0x22262e, roughness: 0.5, metalness: 0.4 });

const _fading = [];   // boards that turn see-through when they stand before the camera
export function resetSigns() { _fading.length = 0; }

// Joins the still meshes under `root` that share a material: one draw call each.
export function fuse(root) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), sets = new Map(), old = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    const key = `${o.material.uuid}|${o.castShadow}|${o.receiveShadow}|${o.renderOrder}`;
    if (!sets.has(key)) sets.set(key, []);
    sets.get(key).push(o); old.push(o);
  });
  for (const list of sets.values()) {
    if (list.length < 2) continue;
    const out = { position: [], normal: [], uv: [] };
    for (const o of list) {
      const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
      for (const k in out) { const a = g.attributes[k].array; for (let i = 0; i < a.length; i++) out[k].push(a[i]); }
      g.dispose();
    }
    const geo = new THREE.BufferGeometry();
    for (const k in out) geo.setAttribute(k, new THREE.Float32BufferAttribute(out[k], k === 'uv' ? 2 : 3));
    const m = new THREE.Mesh(geo, list[0].material);
    m.castShadow = list[0].castShadow; m.receiveShadow = list[0].receiveShadow; m.renderOrder = list[0].renderOrder; m.userData = { ...list[0].userData };
    root.add(m);
    for (const o of list) { while (o.children.length) root.attach(o.children[0]); o.removeFromParent(); o.geometry.dispose(); }
  }
  return root;
}

// A board on two rods from the ceiling, the same text on both faces. Built
// around its own middle, facing +z and -z.
export function hangingSign(material, w, h, drop) {
  const root = new THREE.Group(), box = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.07), frameMat().clone());
  root.add(box);
  for (const s of [-1, 1]) {
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
    face.position.z = s * 0.037; if (s < 0) face.rotation.y = Math.PI;
    root.add(face);
    const rod = new THREE.Mesh(new THREE.BoxGeometry(0.025, drop, 0.025), box.material);
    rod.position.set(s * w * 0.4, h / 2 + drop / 2, 0);
    root.add(rod);
  }
  root.traverse((o) => { if (o.isMesh) o.userData.noCameraWall = true; });
  return fuse(root);
}
function register(root, floor) {
  const mats = new Set(); root.traverse((o) => { if (o.isMesh) mats.add(o.material); });
  _fading.push({ root, floor, mats: [...mats], opacity: 1 });
}
// The same for something round and wide (world/landmarks.js): `what` fades,
// `at` is where it stands. Its materials must be its own.
export function fadeWhenNear(what, at, floor, radius) {
  register(what, floor);
  Object.assign(_fading.at(-1), { root: at, radius });
}

// Call every frame: a board between the camera and the player, or right in
// front of the lens, fades out of the way.
export function fadeSigns(camera, player, floor, dt) {
  const cx = camera.position.x, cz = camera.position.z, dx = player.position.x - cx, dz = player.position.z - cz, len2 = dx * dx + dz * dz || 1;
  for (const s of _fading) {
    if (s.floor !== floor) continue;
    const px = s.root.position.x - cx, pz = s.root.position.z - cz, d = Math.hypot(px, pz);
    let want = 1;
    const wide = s.radius || 0;
    if (d < 6 + wide) {
      const k = Math.max(0, Math.min(1, (px * dx + pz * dz) / len2));
      if (Math.hypot(px - dx * k, pz - dz * k) < (wide ? wide + 0.4 : 1.9) || d < 2.6 + wide * 0.6) want = 0.05;
    }
    if (s.opacity === want) continue;
    s.opacity += (want - s.opacity) * (1 - Math.exp(-dt * 12));
    if (Math.abs(s.opacity - want) < 0.01) s.opacity = want;
    const see = s.opacity < 1;
    for (const m of s.mats) { if (m.transparent !== see) { m.transparent = see; m.needsUpdate = true; } m.opacity = s.opacity; }
  }
}

// ─── Floors 2-4 ─────────────────────────────────────────────────────────────
// Rooms meet at the two stone paths x = 0 and z = 0. A board hangs over each
// open side; the pairs are staggered so that no board hides the next.
const QUARTERS = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
const BOARD = { w: 3.3, h: 0.92, y: 3.16 };
export function entranceSpots(slot, floor) {
  const [sx, sz] = QUARTERS[slot], [near, far] = floor === 4 ? [7.0, 10.4] : [4.6, 7.6];   // floor 4: clear of the boardroom
  return [
    { x: sx * (sz < 0 ? near : far), z: sz * 1.02, rotY: 0 },              // over the side along x
    { x: sx * 1.02, z: sz * (sx < 0 ? near : far), rotY: Math.PI / 2 },    // over the side along z
  ];
}
export function entranceSigns(scene, floor, y0, wallH) {
  for (const room of roomsOf(floor)) {
    for (const s of entranceSpots(room.slot, floor)) {
      const mat = boardMaterial(`${room.id}|board`, BOARD.w, BOARD.h, (c) => drawRoomBoard(c, room));
      const sign = hangingSign(mat, BOARD.w, BOARD.h, Math.max(0.02, wallH - BOARD.y - BOARD.h / 2));
      sign.position.set(s.x, y0 + BOARD.y, s.z); sign.rotation.y = s.rotY;
      sign.traverse((o) => { o.userData.floor = floor; });
      sign.userData.aboveHead = true;
      scene.add(sign); register(sign, floor);
    }
  }
}

function drawRoundel(c, room) {
  const g = c.getContext('2d'), S = c.width, r = S / 2;
  g.beginPath(); g.arc(r, r, r - 2, 0, 7); g.fillStyle = room.color; g.fill();
  g.beginPath(); g.arc(r, r, r * 0.86, 0, 7); g.lineWidth = S * 0.018; g.strokeStyle = 'rgba(255,255,255,0.85)'; g.stroke();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `800 ${S * 0.5}px ${FONT}`; g.fillText(pad(room.no), r, r * 1.04);
}
const paintFor = (hex) => plainMaterial(`mark${hex}`, { color: hex, roughness: 0.75 });
export function roundel(room, size = 1.1) {
  const key = `${room.id}|mark`;
  if (!_boards.has(key)) { const c = canvas(256, 256); drawRoundel(c, room); _boards.set(key, texture(c)); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ map: _boards.get(key), transparent: true, roughness: 0.75, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; m.renderOrder = 1;
  m.userData.surfaceTrim = true;
  return m;
}
export function floorMarks(scene, floor, y0) {
  const b = new Batch();
  for (const room of roomsOf(floor)) {
    const [sx, sz] = QUARTERS[room.slot], paint = paintFor(room.color), y = 0.012, from = floor === 4 ? 5.6 : 1.1;   // floor 4: outside the boardroom
    const span = (s, a, c) => [Math.min(s * a, s * c), Math.max(s * a, s * c)];
    // a 22 cm band just inside the brass strip of the path, along both open sides
    b.plane(paint, ...span(sx, from, 17.7), ...span(sz, 1.1, 1.32), y, 1);
    b.plane(paint, ...span(sx, 1.1, 1.32), ...span(sz, Math.max(1.32, from), 17.7), y, 1);
    for (const s of entranceSpots(room.slot, floor)) {
      const m = roundel(room);
      // on the stone path under the board, and it reads for whoever walks in
      const alongX = s.rotY === 0;
      m.position.set(alongX ? s.x : sx * 0.45, y0 + 0.014, alongX ? sz * 0.45 : s.z);
      m.rotation.z = alongX ? (sz < 0 ? 0 : Math.PI) : (sx < 0 ? Math.PI / 2 : -Math.PI / 2);
      m.userData.floor = floor;
      scene.add(m);
    }
  }
  b.addTo(scene, y0, floor);
}

// The sign on the room's own back wall, in the same dress.
export function roomWallSign(floor, slot, w = 4.5, h = 0.72) {
  const room = roomsOf(floor).find((r) => r.slot === slot);
  if (!room) return null;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), boardMaterial(`${room.id}|wall${w}`, w, h, (c) => drawRoomBoard(c, room)));
}
// A door's sign: the same board, one-sided, for the west wing.
export function doorSign(chapterId, w = 3.0, h = 0.84) {
  const room = roomsOf(1).find((r) => r.id === chapterId);
  return room && new THREE.Mesh(new THREE.PlaneGeometry(w, h), boardMaterial(`${room.id}|door${w}`, w, h, (c) => drawRoomBoard(c, room)));
}

// The name on a wall: gold letters, no board.
export function wordmarkSign(h, color = 'gold', back = null) {
  const w = h * WORDMARK_WIDTH / 100, px = isLowGraphics() ? 128 : 256, m = 0.14;
  const c = canvas(Math.round(px * (w / h + 2 * m)), Math.round(px * (1 + 2 * m)));
  const g = c.getContext('2d');
  if (back) { g.fillStyle = back; g.fillRect(0, 0, c.width, c.height); }
  drawWordmark(g, c.width / 2, c.height / 2, px, color);
  return new THREE.Mesh(new THREE.PlaneGeometry(w + 2 * m * h, h * (1 + 2 * m)), new THREE.MeshStandardMaterial({
    map: texture(c), transparent: !back, alphaTest: back ? 0 : 0.35, roughness: 0.4, metalness: 0.2, emissive: 0xffffff, emissiveMap: texture(c), emissiveIntensity: 0.35 }));
}

// A small plate under a picture: gold on navy with a gold line round it.
export function plaqueSign(text, w, h) {
  const px = isLowGraphics() ? 512 : 1024, c = canvas(px, Math.round(px * h / w)), g = c.getContext('2d'), H = c.height, m = H * 0.09;
  g.fillStyle = NAVY; g.fillRect(0, 0, px, H);
  g.strokeStyle = GOLD; g.lineWidth = H * 0.035; g.strokeRect(m, m, px - 2 * m, H - 2 * m);
  write(g, text, px / 2, H * 0.52, px - H * 0.7, H * 0.66, H * 0.5, GOLD, 'center');
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texture(c), toneMapped: false }));
}

// ─── The directory ──────────────────────────────────────────────────────────
// up: the direction (degrees clockwise from north, -z) the reader looks, so the
// map is the right way round for whoever stands in front of it.
const MAPS = {   // rooms as [x0, z0, x1, z1] in metres, by slot
  1: { box: [-33, -33, 13.6, 33], rooms: [[-11, -11, 11, 11], [-33, -33, -11, -11], [-33, -11, -11, 11], [-33, 11, -11, 33]] },
  up: { box: [-18, -18, 18, 18], rooms: [[-18, -18, -1, -1], [1, -18, 18, -1], [-18, 1, -1, 18], [1, 1, 18, 18]] },
};
const LIFT = [11.2, -8.8, 13.5, -6.4];
function drawMap(g, floor, at, up, X, Y, W, H) {
  const m = MAPS[floor] || MAPS.up, a = -up * Math.PI / 180, turned = Math.abs(Math.round(up / 90)) % 2 === 1;
  const [bx0, bz0, bx1, bz1] = m.box, bw = bx1 - bx0, bh = bz1 - bz0;
  const k = Math.min(W / (turned ? bh : bw), H / (turned ? bw : bh));
  g.save(); g.translate(X + W / 2, Y + H / 2); g.rotate(a); g.scale(k, k); g.translate(-(bx0 + bx1) / 2, -(bz0 + bz1) / 2);
  g.fillStyle = '#e9dfc9'; if (floor !== 1) g.fillRect(bx0, bz0, bw, bh);
  const rooms = roomsOf(floor);
  const upright = (x, z, fn) => { g.save(); g.translate(x, z); g.rotate(-a); fn(); g.restore(); };
  for (const r of rooms) {
    const q = m.rooms[r.slot]; if (!q) continue;
    g.fillStyle = r.color; g.fillRect(q[0] + 0.25, q[1] + 0.25, q[2] - q[0] - 0.5, q[3] - q[1] - 0.5);
    upright((q[0] + q[2]) / 2, (q[1] + q[3]) / 2, () => {
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 6px ${FONT}`; g.fillText(pad(r.no), 0, 0.3);
    });
  }
  g.fillStyle = NAVY; g.fillRect(LIFT[0], LIFT[1], LIFT[2] - LIFT[0], LIFT[3] - LIFT[1]);
  upright((LIFT[0] + LIFT[2]) / 2, (LIFT[1] + LIFT[3]) / 2, () => {   // up and down arrows
    g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 0.55 - 0.42, s * 0.35); g.lineTo(s * 0.55 + 0.42, s * 0.35); g.lineTo(s * 0.55, -s * 0.5); g.fill(); }
  });
  upright(at[0], at[1], () => {
    g.beginPath(); g.arc(0, 0, 1.55, 0, 7); g.fillStyle = '#fff'; g.fill();
    g.beginPath(); g.arc(0, 0, 1.15, 0, 7); g.fillStyle = '#d3322b'; g.fill();
  });
  g.restore();
}
function drawDirectory(c, floor, at, up, floorName) {
  const g = c.getContext('2d'), W = c.width, k = W / 1000, H = c.height / k;
  g.scale(k, k);
  g.fillStyle = NAVY; g.fillRect(0, 0, 1000, H);
  drawWordmark(g, 500, 88, 74);
  g.fillStyle = GOLD; g.fillRect(60, 160, 880, 4);
  g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = IVORY;
  g.font = `700 78px ${FONT}`; g.fillText(`Floor ${floor}`, 60, 226);
  g.textAlign = 'right'; g.font = `600 60px ${FONT}`; g.fillStyle = GOLD; g.fillText(floorName(floor), 940, 230);
  const mapH = floor === 1 ? 700 : 660;
  drawMap(g, floor, at, up, 60, 296, 880, mapH);
  let y = 296 + mapH + 48;
  g.textAlign = 'left';
  g.beginPath(); g.arc(84, y, 20, 0, 7); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(84, y, 15, 0, 7); g.fillStyle = '#d3322b'; g.fill();
  g.fillStyle = IVORY; g.font = `700 46px ${FONT}`; g.fillText('You are here', 122, y + 2);
  g.fillStyle = '#5a6680'; g.fillRect(560, y - 22, 44, 44); g.fillStyle = IVORY; g.font = `600 42px ${FONT}`; g.fillText('Elevator', 622, y + 2);
  y += 78;
  for (const r of roomsOf(floor)) {
    g.fillStyle = r.color; g.fillRect(60, y - 40, 104, 80);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `800 54px ${FONT}`; g.fillText(pad(r.no), 112, y + 3);
    write(g, r.title, 192, y + 2, 748, 60, 54, IVORY);
    y += 96;
  }
  y += 4; g.fillStyle = GOLD; g.fillRect(60, y - 26, 880, 3); y += 22;
  for (let f = 1; f <= window.Layout.FLOORS_TOTAL; f++) {
    if (f === floor) { g.fillStyle = '#2b3a5c'; g.fillRect(48, y - 30, 904, 60); }
    g.fillStyle = f === floor ? GOLD : '#c9d1e0'; g.textAlign = 'left';
    g.font = `${f === floor ? 800 : 600} 44px ${FONT}`; g.fillText(`${f}`, 68, y + 2); g.fillText(floorName(f), 128, y + 2);
    const list = roomsOf(f); g.textAlign = 'right'; g.font = `600 38px ${FONT}`;
    if (list.length) g.fillText(`Chapters ${list[0].no} to ${list.at(-1).no}`, 932, y + 2);
    y += 62;
  }
}
// Where each floor's directory stands: in view of someone stepping out of the
// elevator (floors 2-4: (5.8, -7.6), looking west). rotY turns its front.
export const DIRECTORY = { size: [1.12, 0.16], 1: { x: 5.4, z: -5.35, rotY: 1.12 }, 2: { x: 3.35, z: -5.5, rotY: 0.92 }, 3: { x: 3.35, z: -5.5, rotY: 0.92 }, 4: { x: 3.35, z: -5.5, rotY: 0.92 } };
export function buildDirectory(scene, floor, y0, floorName) {
  const d = DIRECTORY[floor], w = 1.0, h = 2.0, g = new THREE.Group();
  const quarter = (deg) => Math.round(deg / 90) * 90;
  for (const side of [0, 1]) {
    const turn = d.rotY + side * Math.PI;
    // The front faces (sin, cos); its reader looks the other way.
    const look = Math.atan2(-Math.sin(turn), Math.cos(turn)) * 180 / Math.PI;
    const c = canvas(isLowGraphics() ? 640 : 1024, (isLowGraphics() ? 640 : 1024) * h / w);
    drawDirectory(c, floor, [d.x, d.z], quarter(look), floorName);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texture(c), toneMapped: false }));
    face.position.set(0, 0.16 + h / 2, side ? -0.047 : 0.047); face.rotation.y = side * Math.PI;
    g.add(face);
  }
  const b = new Batch(), m = frameMat();
  b.box(m, -0.55, 0.55, 0.10, 0.16 + h + 0.05, -0.045, 0.045);
  b.box(brass(), -0.55, 0.55, 0.16 + h + 0.05, 0.16 + h + 0.075, -0.05, 0.05);
  b.box(m, -0.56, 0.56, 0, 0.10, -0.20, 0.20);
  const holder = new THREE.Group(); b.addTo(holder, 0, floor); g.add(holder);
  g.position.set(d.x, y0, d.z); g.rotation.y = d.rotY;
  g.traverse((o) => { o.userData.floor = floor; if (o.isMesh) { o.castShadow = true; o.userData.noCameraWall = true; o.userData.surfaceTrim = undefined; } });
  scene.add(g); register(g, floor);
  return g;
}
export function signageColliders() {
  return [1, 2, 3, 4].map((f) => {
    const d = DIRECTORY[f], [w, t] = DIRECTORY.size, c = Math.abs(Math.cos(d.rotY)), s = Math.abs(Math.sin(d.rotY));
    const ex = (w * c + t * s) / 2 * 0.9, ez = (w * s + t * c) / 2 * 0.9;
    return { minX: d.x - ex, maxX: d.x + ex, minZ: d.z - ez, maxZ: d.z + ez, floor: f };
  });
}
