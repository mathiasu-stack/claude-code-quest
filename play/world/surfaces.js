// surfaces.js: how floors, walls and ceilings look.
//
// ROOM_SURFACES has one line per room. A chapter without a line keeps the plain
// look built in play.js. Who reads it:
//   officeSurfaces()    floors 2-4, four rooms on one 36 m plate (buildFloorOffice)
//   dressWestRoom()     File Workshop, Plan War Room, library (floor 1)
//   dressPartitions()   the free-standing walls listed in data/rooms.js
//
// How it stays cheap and safe:
//  - No lights and no shadow casters are ever added here: a change in either
//    count recompiles every shader (see lighting/manager.js). The ceiling
//    panels are emissive planes.
//  - All boxes of one material in a room are merged into one mesh, so a room
//    costs about ten draw calls.
//  - Texture coordinates are written in metres, so a carpet tile is 0.5 m in
//    every room and one texture serves all of them.
//  - Low graphics (isLowGraphics): 512 px textures, no relief, no fine trim.
//
// The pictures come from scripts/textures/make_tileable.py.

import * as THREE from 'three';
import { isLowGraphics } from '../lighting/quality.js';
import { gardenFoot } from './gardenLayout.js';

const TEXTURE_DIR = 'play/assets/textures/';

// ─── Material families ──────────────────────────────────────────────────────
// file: texture; scale: metres one repeat covers; flat: colour used when the
// picture can't be loaded; bump: relief strength taken from the picture itself.
// foot (floors only): the step sound, a name in FOOT_RECIPES (audio/procedural.js).
const FAMILIES = {
  carpet_tiles:      { file: 'carpet_tiles.jpg',      scale: 2.0, flat: 0xa8a094, roughness: 0.96, bump: 0.7, foot: 'carpet' },
  walnut_planks:     { file: 'walnut_planks.jpg',     scale: 2.0, flat: 0x85603f, roughness: 0.62, bump: 0.5, foot: 'wood' },
  polished_concrete: { file: 'polished_concrete.jpg', scale: 4.0, flat: 0xaaa69f, roughness: 0.55, foot: 'stone' },
  cream_stone:       { file: 'cream_stone.jpg',       scale: 2.4, flat: 0xd9ccb4, roughness: 0.50, foot: 'stone' },
  stone_border:      { file: 'cream_stone.jpg',       scale: 2.0, flat: 0xd9ccb4, roughness: 0.55, foot: 'stone' },   // 1 m slabs
  walnut_herringbone: { file: 'walnut_herringbone.jpg', scale: 1.6, flat: 0x7f5a3e, roughness: 0.60, bump: 0.5, turn: Math.PI / 4, foot: 'wood' },
  access_floor:      { file: 'access_floor.jpg',      scale: 2.4, flat: 0xc9c8c3, roughness: 0.60, foot: 'raised' },   // one tile in 16 is a vent
  rug_wool:          { file: 'rug_wool.jpg',          scale: 1.2, flat: 0xdcd8d2, roughness: 0.98, bump: 0.6, foot: 'carpet' },
  raised_floor:      { file: 'raised_floor.jpg',      scale: 2.4, flat: 0xb3b0aa, roughness: 0.70, foot: 'raised' },
  walnut_panel:      { file: 'walnut_panel.jpg',      scale: 1.2, flat: 0x7b5638, roughness: 0.58, bump: 0.4 },
  acoustic_ceiling:  { file: 'acoustic_ceiling.jpg',  scale: 1.2, flat: 0xe6e2d9, roughness: 0.95 },
  wall_plaster:      { file: 'wall_plaster.jpg',      scale: 3.0, flat: 0xefece6, roughness: 0.92 },
  brick:             { draw: drawBrick,               scale: 1.2, flat: 0x9a6248, roughness: 0.95, bump: 0.8 },
};

// Running-bond brick, 1.2 m square, drawn once (floor 3). Seeded, so it is the
// same wall on every visit.
function drawBrick() {
  const S = isLowGraphics() ? 512 : 1024, c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d'), rows = 16, cols = 5, h = S / rows, w = S / cols, gap = S / 128;
  g.fillStyle = '#b3a692'; g.fillRect(0, 0, S, S);
  let n = 7;
  const rnd = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < cols; k++) {
      const x = k * w + (r % 2) * w / 2, l = 38 + rnd() * 14, tone = `hsl(${13 + rnd() * 9} ${30 + rnd() * 16}% ${l}%)`;
      for (const ox of [0, -S]) {
        if (ox && x + w <= S) continue;
        g.fillStyle = tone; g.fillRect(x + ox + gap / 2, r * h + gap / 2, w - gap, h - gap);
        g.fillStyle = 'rgba(255,235,210,0.10)'; g.fillRect(x + ox + gap / 2, r * h + gap / 2, w - gap, gap * 0.6);
        g.fillStyle = 'rgba(30,12,6,0.16)'; g.fillRect(x + ox + gap / 2, (r + 1) * h - gap * 1.1, w - gap, gap * 0.6);
      }
    }
  }
  for (let i = 0; i < 5000; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,240,220,0.07)' : 'rgba(40,16,8,0.09)'; g.fillRect(rnd() * S, rnd() * S, S / 340, S / 340); }
  return c;
}

// ─── Grades ─────────────────────────────────────────────────────────────────
// One walnut picture, four woods: the texture's colour is re-graded in the
// shader (saturation, gain per channel, lift), so the floors differ without a
// single new file. Also used on the furniture models (gradeFurniture).
const GRADES = {
  ash:    { sat: 0.18, gain: [3.4, 3.55, 3.5], lift: 0.12 },    // floor 2: pale, cool
  ply:    { sat: 0.85, gain: [3.3, 2.9, 2.5], lift: 0.02 },    // floor 3: light plywood
  ebony:  { sat: 0.65, gain: [0.62, 0.50, 0.44], lift: 0.008 },   // floor 4: near black
  steel:  { sat: 0.10, gain: [2.2, 2.5, 2.7], lift: 0.03 },
  rust:   { sat: 0.12, gain: [5.4, 1.9, 0.95], lift: 0.012 },
  linen:  { sat: 0.30, gain: [0.95, 0.99, 1.02], lift: 0 },
  canvas: { sat: 0.55, gain: [0.80, 0.58, 0.38], lift: 0 },
  oxblood: { sat: 0.15, gain: [0.24, 0.045, 0.045], lift: 0.004 },
  onyx:   { sat: 0.2, gain: [0.9, 0.75, 0.7], lift: 0.002 },
};
export function applyGrade(m, name) {
  const g = GRADES[name];
  if (!g) return m;
  m.userData.grade = name;
  m.onBeforeCompile = (shader) => {
    shader.uniforms.ccqSat = { value: g.sat };
    shader.uniforms.ccqGain = { value: new THREE.Vector3(...g.gain) };
    shader.uniforms.ccqLift = { value: g.lift };
    shader.fragmentShader = 'uniform float ccqSat, ccqLift; uniform vec3 ccqGain;\n' + shader.fragmentShader.replace('#include <map_fragment>',
      '#include <map_fragment>\n  diffuseColor.rgb = clamp( mix( vec3( dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) ), diffuseColor.rgb, ccqSat ) * ccqGain + ccqLift, 0.0, 0.92 );');
  };
  m.customProgramCacheKey = () => 'ccq-grade';
  return m;
}

// The furniture kit in each floor's own wood and cloth. Models share their
// materials between copies, so there is one graded copy per model and floor.
const WOODEN = /^(kit_(desk|table|credenza|shelving|coffee|printer)|bookshelf|table_lamp)/, SOFT = /^kit_(armchair|chair)/, PALE = /^kit_sofa/;
const FLOOR_FURNITURE = { 2: ['ash', 'steel', 'linen'], 3: ['ply', 'rust', 'canvas'], 4: ['ebony', 'onyx', 'oxblood'] };
const _graded = new Map();
export function gradeFurniture(root, floor) {
  const set = FLOOR_FURNITURE[floor];
  if (!set) return;
  root.traverse((o) => {
    const id = o.userData.decorationId;
    const grade = !id ? null : WOODEN.test(id) ? set[0] : SOFT.test(id) ? set[1] : PALE.test(id) ? set[2] : null;
    if (!grade) return;
    o.traverse((p) => {
      if (!p.isMesh || Array.isArray(p.material) || !p.material?.isMeshStandardMaterial || p.material.userData.grade) return;
      const key = `${p.material.uuid}|${grade}`;
      if (!_graded.has(key)) _graded.set(key, applyGrade(p.material.clone(), grade));
      p.material = _graded.get(key);
    });
  });
}

// ─── Rooms ──────────────────────────────────────────────────────────────────
// floor      family for the floor; floorTint multiplies its colour
// border     tint of the stone strip around the floor. Where two rooms meet, the
//            strips form one 2 m path, so any two floors can lie side by side
// accent     the chapter colour, muted before use (see mutedAccent), or
// paint      the exact accent paint, when muting takes too much out of it
// accentWall 'back' (behind the chapter desk), 'side', or null
// wall       paint colour of the other walls
// panel      family of the lower wall panels, or null for paint to the floor;
//            panelTint and trimTint multiply its colour
// light      colour of the ceiling light panels
// zones      what breaks up the bare floor, see ZONE KINDS below
// services   true = ducts and copper pipes under the ceiling along the walls
// woodGrade, floorGrade  a name in GRADES: another wood out of the same picture
// panelTop   height of the wall panels; accentFamily = family of the accent wall
// lights     'square' panels, 'strip' = long lines, 'spots' = small warm downlights
// path       { from, to }: a stone path with brass strips along z, from the room's middle
// decor      what hangs on the clear wall stretches: { back: [...], side: [...] },
//            each a list of { at, kind }, at = distance from the middle of the
//            plate (windows sit at 0, 7.5 and 15). Kinds: art, pinboard,
//            toolboard, statusboard. Neighbours never get the same picture.
const DEFAULTS = {
  floor: 'carpet_tiles', floorTint: 0xffffff, border: 0xb0a89e, accent: '#1a2744', accentWall: 'back',
  wall: 0xf1e9da, panel: 'walnut_panel', panelTint: 0xffffff, trimTint: 0xe6d8cc, ceiling: 'acoustic_ceiling', light: 0xfff3df,
  lights: 'square', panelTop: 1.0, ceilingTint: 0xffffff, ceilingGlow: 0.22,
  decor: { back: [{ at: 3.75, kind: 'pinboard' }], side: [{ at: 3.75, kind: 'art' }, { at: 11.25, kind: 'art' }] },
};

// ZONE KINDS. Positions in metres. On floors 2-4 (u, v) run from the middle of
// the plate toward the room's own corner (18, 18), so one list fits any corner:
// the desk is at (13, 13), colleagues stand at u 10-16 and v 8.8 / 11.4, the
// assessor at (13, 15), the stone path is u < 1 or v < 1. In the west rooms
// they are plain x and z from the room's middle.
//   ['rug',       u0, v0, u1, v1, tint]   flat, walkable
//   ['planter',   u0, v0, u1, v1]         0.36 m wide box with plants, 1.1 m high
//   ['partition', u0, v0, u1, v1]         low walnut wall, 1.05 m high
//   ['screen',    u0, v0, u1, v1]         glass in a brass frame, 2 m high
//   ['column',    u, v]                   walnut-clad, 0.56 m square, floor to ceiling
// All but the rug get a collider of exactly their size (surfaceColliders).
// Rules: nothing within 1.5 m of a colleague; routes at least 2 m wide; keep the
// lines elevator (5.8, -7.6) -> first colleague and assessor -> next room free.
// North-west: the line elevator -> first colleague runs at v 9.2 to 10.3, so the
// meeting rug lies on this side of it (v < 8.4).
const zonesNorthWest = (tint, divider = [['planter', 2.4, 4.85, 6.4, 4.85]]) => [['rug', 2.7, 5.2, 8.3, 8.4, tint], ['rug', 9.6, 1.7, 16.9, 5.9, tint],
  ...divider, ['screen', 5.9, 15.4, 5.9, 17.8], ['column', 3.2, 15.5], ['column', 12.2, 4.4]];
const zonesWest = (tint, divider = 'planter') => [['rug', 2.7, 7.3, 8.3, 13.1, tint], ['rug', 9.6, 1.7, 16.9, 5.9, tint],
  [divider, 2.4, 6.2, 6.4, 6.2], ['screen', 5.9, 15.4, 5.9, 17.8], ['column', 3.2, 15.5], ['column', 12.2, 4.4]];
// North-east: the elevator is in this room, so its middle stays open and the
// big rug lies by the back wall, off the line from the north-west assessor.
const zonesElevator = (tint, divider = 'planter') => [['rug', 2.5, 12.9, 8.3, 16.9, tint], ['rug', 8.2, 1.6, 14.4, 4.1, tint],
  [divider, 8.3, 4.7, 10.3, 4.7], ['screen', 8.8, 14.6, 8.8, 17.4], ['column', 3.2, 15.5], ['column', 15.2, 4.4]];
const zonesSouthEast = (tint, divider = 'planter') => [['rug', 2.7, 7.3, 8.3, 13.1, tint], ['rug', 9.6, 1.7, 14.4, 5.9, tint],
  [divider, 2.4, 6.2, 6.4, 6.2], ['screen', 5.9, 15.4, 5.9, 17.8], ['column', 3.2, 15.5], ['column', 15.2, 4.4]];
const BENCH_RUG = (tint) => ['rug', 1.4, 1.7, 8.4, 4.5, tint];   // under floor 2's rows of desks

// What a floor's rooms share, so each floor reads as one place.
// Operations: a control room. Pale ash, cool white, teal, lines of white light.
const FLOOR2 = { border: 0xa9b4b8, wall: 0xe3eaec, woodGrade: 'ash', trimTint: 0xd4d8d8, light: 0xeef7ff, lights: 'strip', ceilingTint: 0xf2f7fa };
// Architect: a drawing studio. Brick, plywood, a dark open ceiling, blueprint blue.
const FLOOR3 = { border: 0x9c8b78, wall: 0xeaddc9, woodGrade: 'ply', trimTint: 0xb9a48c, accentFamily: 'brick', ceiling: 'wall_plaster', ceilingTint: 0x4a433d, ceilingGlow: 0.10, light: 0xffdfb0, lights: 'spots', services: true };
// Executive: a boardroom floor. Ebony panels to head height, dark stone, oxblood and brass.
const FLOOR4 = { border: 0x6a645e, wall: 0xa3ab9c, woodGrade: 'ebony', trimTint: 0xffe9d8, panelTop: 2.42, ceiling: 'wall_plaster', ceilingTint: 0x6b5a4c, ceilingGlow: 0.10, light: 0xffd9a0, lights: 'spots', coffers: true };
const WORKSHOP_DECOR = { back: [{ at: 3.75, kind: 'toolboard' }], side: [{ at: 3.75, kind: 'toolboard' }, { at: 11.25, kind: 'art' }] };
const SERVER_DECOR = { back: [{ at: 3.75, kind: 'statusboard' }, { at: 11.25, kind: 'art' }], side: [{ at: 3.75, kind: 'art' }, { at: 11.25, kind: 'statusboard' }] };
const ROOM_SURFACES = {
  // Floor 1 west wing
  ch05: { floor: 'walnut_herringbone', accentWall: null, ceiling: null, decor: {} },             // library: keeps its own ceiling kit
  ch06: { floor: 'carpet_tiles', floorTint: 0xddd4c8, paint: 0x8a6550, path: { from: -10, to: 10 }, decor: {},
    zones: [['rug', -9.2, 2.6, -3.2, 8.6, 0x9c8c7e], ['rug', 3.2, 2.6, 9.2, 8.6, 0x9c8c7e], ['planter', -10.4, 2, -7.9, 2], ['planter', 7.9, 2, 10.4, 2], ['column', -7.4, 9.5], ['column', 7.4, 9.5]] },
  ch12: { floor: 'walnut_planks', paint: 0x453f63, path: { from: -10, to: -4.5 }, decor: {},
    zones: [['rug', -4.5, -4.5, 4.5, 4.5, 0x6f6488], ['planter', -10.4, 2, -7.9, 2], ['planter', 7.9, 2, 10.4, 2], ['planter', -10.4, -2, -7.9, -2], ['planter', 7.9, -2, 10.4, -2],
      ['column', -7.4, -9.5], ['column', 7.4, -9.5], ['column', -7.4, 9.5], ['column', 7.4, 9.5]] },
  // Floor 2
  ch11: { ...FLOOR2, floor: 'carpet_tiles', floorTint: 0x9fb0b4, paint: 0x1f5a66, zones: [BENCH_RUG(0x4f7f86), ...zonesNorthWest(0x4f7f86)] },
  ch03: { ...FLOOR2, floor: 'walnut_planks', floorGrade: 'ash', paint: 0x2b6f78, zones: [BENCH_RUG(0x8fa3a6), ...zonesElevator(0x8fa3a6)] },
  ch02: { ...FLOOR2, floor: 'polished_concrete', floorTint: 0xd3dadc, paint: 0x1f6a5e, zones: [['rug', 1.2, 1.7, 3.6, 4.5, 0x5e8a84], ...zonesWest(0x5e8a84)] },   // Business Brain has no colour in ZONE_THEMES_BY_ID
  ch04: { ...FLOOR2, floor: 'carpet_tiles', floorTint: 0x8fa9ae, paint: 0x24506e, zones: [BENCH_RUG(0x44687c), ...zonesSouthEast(0x44687c)] },
  // Floor 3
  ch07: { ...FLOOR3, floor: 'walnut_planks', floorGrade: 'ply', paint: 0x2f4f7c, zones: zonesNorthWest(0x3f5f8c) },
  ch08: { ...FLOOR3, floor: 'polished_concrete', floorTint: 0xbfae9a, paint: 0x2f4f7c, zones: zonesElevator(0x9a5f42, 'partition'), decor: WORKSHOP_DECOR },
  ch09: { ...FLOOR3, floor: 'walnut_planks', floorGrade: 'ply', paint: 0x2f4f7c, zones: zonesWest(0x3f5f8c) },
  ch10: { ...FLOOR3, floor: 'polished_concrete', floorTint: 0xa9977f, paint: 0x2f4f7c, zones: zonesSouthEast(0x9a5f42, 'partition'), decor: WORKSHOP_DECOR },
  // Floor 4
  ch13: { ...FLOOR4, floor: 'cream_stone', floorTint: 0x6d6a68, paint: 0x3c2024, zones: zonesNorthWest(0x5c2a2e, [['screen', 8.9, 5.0, 8.9, 8.4]]), decor: SERVER_DECOR },
  ch14: { ...FLOOR4, floor: 'carpet_tiles', floorTint: 0x6b3438, paint: 0x3c2024, zones: zonesElevator(0xa08a68), decor: { side: DEFAULTS.decor.side } },   // the dispatch board hangs at 3.75
  ch15: { ...FLOOR4, floor: 'carpet_tiles', floorTint: 0x41594e, paint: 0x23392f, zones: zonesWest(0xa08a68) },
  ch16: { ...FLOOR4, floor: 'access_floor', floorTint: 0x8b8a8a, paint: 0x23392f, zones: zonesSouthEast(0x5c2a2e, 'screen'), decor: { ...SERVER_DECOR, back: SERVER_DECOR.back.slice(0, 1) } },   // racks stand at 11.25
};

export function surfaceThemeFor(chapterId) {
  const t = ROOM_SURFACES[chapterId];
  return t ? { ...DEFAULTS, ...t } : null;
}

// ─── Textures ───────────────────────────────────────────────────────────────
const _textures = new Map();   // file -> THREE.Texture | null (failed)
const _pending = new Map();

// What is really downloaded: a WebP of the same size, or half the size on low graphics.
// (The .jpg next to it is the original. Made with D:\AI\game\beta\cycle-04\fix\loading, 2026-12-24.)
const fileUrl = (file) => TEXTURE_DIR + file.replace('.jpg', isLowGraphics() ? '-512.webp' : '.webp');

function loadFile(file) {
  if (_pending.has(file)) return _pending.get(file);
  const p = new Promise((resolve) => {
    new THREE.TextureLoader().load(fileUrl(file), (tex) => {
      const low = isLowGraphics();
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.anisotropy = low ? 2 : 8;   // the renderer caps it to what the GPU has
      _textures.set(file, tex);
      resolve();
    }, undefined, () => {
      console.warn(`[surfaces] ${file} did not load, using a flat colour`);
      _textures.set(file, null);
      _pending.delete(file);          // try again next time
      resolve();
    });
  });
  _pending.set(file, p);
  return p;
}

// Call (and await) before building a room, so nothing appears untextured.
export function preloadSurfaces(chapterIds) {
  for (const id of chapterIds) {
    const t = surfaceThemeFor(id);
    if (t?.accentFamily) drawn(FAMILIES[t.accentFamily]);
  }
  return Promise.all(surfaceNames(chapterIds).map(loadFile));
}
export const surfaceFiles = (chapterIds) => surfaceNames(chapterIds).map(fileUrl);
function surfaceNames(chapterIds) {
  const names = new Set();
  for (const t of chapterIds.map(surfaceThemeFor)) {
    if (t) for (const n of [t.floor, 'stone_border', t.panel, t.ceiling, 'wall_plaster', 'rug_wool']) if (n) names.add(FAMILIES[n].file);
  }
  return [...names];
}

// A family with a `draw` makes its own picture.
function drawn(f) {
  if (!_textures.has(f.draw)) {
    const tex = new THREE.CanvasTexture(f.draw());
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = isLowGraphics() ? 2 : 8;
    _textures.set(f.draw, tex);
  }
  return _textures.get(f.draw);
}

// ─── Materials ──────────────────────────────────────────────────────────────
const _materials = new Map();

// What an indoor surface "sees": a pale ceiling, cream walls, a warm floor.
// Without it every material reflects the blue sky dome (scene.environment)
// and a beige carpet comes out blue. It is a texture, not a light.
let _indoorEnv = null;
function indoorEnv() {
  if (_indoorEnv) return _indoorEnv;
  const W = 256, H = 128, data = new Float32Array(W * H * 4);
  const stops = [[0, 0.60, 0.53, 0.45], [0.42, 0.74, 0.69, 0.62], [0.62, 0.88, 0.84, 0.77], [1, 1.0, 0.97, 0.92]];  // row 0 = straight down
  for (let y = 0; y < H; y++) {
    const t = y / (H - 1);
    const i = Math.min(stops.length - 2, Math.max(0, stops.findIndex((p) => p[0] > t) - 1));
    const [a, b] = t >= 1 ? [stops.at(-1), stops.at(-1)] : [stops[i], stops[i + 1]];
    const k = b[0] > a[0] ? (t - a[0]) / (b[0] - a[0]) : 0;
    for (let x = 0; x < W; x++) {
      const o = (y * W + x) * 4;
      for (let c = 0; c < 3; c++) data[o + c] = a[c + 1] + (b[c + 1] - a[c + 1]) * k;
      data[o + 3] = 1;
    }
  }
  _indoorEnv = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.FloatType);
  _indoorEnv.mapping = THREE.EquirectangularReflectionMapping;
  _indoorEnv.magFilter = _indoorEnv.minFilter = THREE.LinearFilter;
  _indoorEnv.needsUpdate = true;
  return _indoorEnv;
}
const ENV_STRENGTH = 0.42;   // strength of the indoor fill, the same on high and low

export function familyMaterial(name, { tint = 0xffffff, glow = 0, grade = '' } = {}) {
  const tex = FAMILIES[name].draw ? drawn(FAMILIES[name]) : _textures.get(FAMILIES[name].file) || null;
  const key = `${name}|${new THREE.Color(tint).getHexString()}|${glow}|${grade}|${tex ? 1 : 0}|${isLowGraphics() ? 'low' : 'high'}`;
  if (_materials.has(key)) return _materials.get(key);
  const f = FAMILIES[name];
  const color = new THREE.Color(tint);
  if (!tex) color.multiply(new THREE.Color(f.flat));
  const m = new THREE.MeshStandardMaterial({
    color, map: tex, roughness: f.roughness, metalness: 0,
    envMap: indoorEnv(), envMapIntensity: ENV_STRENGTH,
  });
  if (tex && f.bump && !isLowGraphics()) { m.bumpMap = tex; m.bumpScale = f.bump; }
  if (glow) {
    m.emissive.set(tex ? 0xffffff : f.flat);
    m.emissiveMap = tex;
    m.emissiveIntensity = glow;
  }
  if (grade) applyGrade(m, grade);
  _materials.set(key, m);
  return m;
}

export function plainMaterial(name, props) {
  const key = `${name}|${isLowGraphics() ? 'low' : 'high'}`;
  if (!_materials.has(key)) _materials.set(key, new THREE.MeshStandardMaterial({ envMap: indoorEnv(), envMapIntensity: ENV_STRENGTH, ...props }));
  return _materials.get(key);
}
export const brass = () => plainMaterial('brass', { color: 0xb08d4a, roughness: 0.42, metalness: 0.55, envMapIntensity: 0.9 });
const whiteTrim = () => plainMaterial('trim', { color: 0xe9e2d3, roughness: 0.75 });
const lightPanel = (hex = 0xfff3df) => plainMaterial(`panel${hex}`, {
  color: 0xffffff, emissive: hex, emissiveIntensity: 0.75, roughness: 0.6,
});

// The chapter colour as a wall paint: half the saturation, fairly deep, and
// a little of the company navy so the rooms stay one family.
function accentPaint(theme) {
  return theme.paint != null ? new THREE.Color(theme.paint) : mutedAccent(theme.accent);
}
export function mutedAccent(hex) {
  const hsl = new THREE.Color(hex).getHSL({}, THREE.SRGBColorSpace);
  return new THREE.Color().setHSL(hsl.h, THREE.MathUtils.clamp(hsl.s * 0.45, 0.20, 0.32), 0.35, THREE.SRGBColorSpace).lerp(new THREE.Color(0x2c3a56), 0.2);
}

// ─── Merged boxes with texture coordinates in metres ────────────────────────
export class Batch {
  constructor() { this.byMat = new Map(); }

  _for(mat) {
    if (!this.byMat.has(mat)) this.byMat.set(mat, { pos: [], nor: [], uv: [], idx: [] });
    return this.byMat.get(mat);
  }

  // Quad p, p+a, p+a+b, p+b facing a x b.
  _quad(mat, p, a, b, uv) {
    const g = this._for(mat);
    const n = new THREE.Vector3().crossVectors(new THREE.Vector3(...a), new THREE.Vector3(...b)).normalize();
    const base = g.pos.length / 3;
    for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      const v = [p[0] + a[0] * i + b[0] * j, p[1] + a[1] * i + b[1] * j, p[2] + a[2] * i + b[2] * j];
      g.pos.push(...v);
      g.nor.push(n.x, n.y, n.z);
      g.uv.push(...uv(v));
    }
    g.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  // Axis-aligned box. `scale` = metres per texture repeat; `turn` lays the
  // grain along the long side of horizontal pieces.
  box(mat, x0, x1, y0, y1, z0, z1, scale = 1, turn = false) {
    const [dx, dy, dz] = [x1 - x0, y1 - y0, z1 - z0];
    if (dx <= 1e-4 || dy <= 1e-4 || dz <= 1e-4) return;
    const s = 1 / scale;
    const map = (u, v) => (turn ? [v * s, u * s] : [u * s, v * s]);
    const X = (v) => map(v[2], v[1]), Z = (v) => map(v[0], v[1]), Y = (v) => map(v[0], v[2]);
    this._quad(mat, [x1, y0, z1], [0, 0, -dz], [0, dy, 0], X);
    this._quad(mat, [x0, y0, z0], [0, 0, dz], [0, dy, 0], X);
    this._quad(mat, [x0, y0, z1], [dx, 0, 0], [0, dy, 0], Z);
    this._quad(mat, [x1, y0, z0], [-dx, 0, 0], [0, dy, 0], Z);
    this._quad(mat, [x0, y1, z1], [dx, 0, 0], [0, 0, -dz], Y);
    this._quad(mat, [x0, y0, z0], [dx, 0, 0], [0, 0, dz], Y);
  }

  // Horizontal plane facing up (floor) or down (ceiling).
  plane(mat, x0, x1, z0, z1, y, scale, down = false, turn = 0) {
    if (x1 - x0 <= 1e-4 || z1 - z0 <= 1e-4) return;
    const c = Math.cos(turn), s = Math.sin(turn);
    const uv = (v) => [(v[0] * c + v[2] * s) / scale, (v[0] * s - v[2] * c) / scale];
    if (down) this._quad(mat, [x0, y, z0], [x1 - x0, 0, 0], [0, 0, z1 - z0], uv);
    else this._quad(mat, [x0, y, z1], [x1 - x0, 0, 0], [0, 0, z0 - z1], uv);
  }

  // A leaf: a narrow triangle that leans out. Lit as if facing up, both sides.
  blade(mat, x, z, y, h, w, angle, lean) {
    const g = this._for(mat), c = Math.cos(angle), s = Math.sin(angle), n = g.pos.length / 3;
    g.pos.push(x - c * w, y, z - s * w, x + c * w, y, z + s * w, x - s * lean, y + h, z + c * lean);
    g.nor.push(-s * 0.5, 0.86, c * 0.5, -s * 0.5, 0.86, c * 0.5, 0, 1, 0);
    g.uv.push(0, 0, 1, 0, 0.5, 1);
    g.idx.push(n, n + 1, n + 2);
  }

  addTo(scene, y0, floor) {
    const meshes = [];
    for (const [mat, g] of this.byMat) {
      // The mesh sits at its own lowest point: play.js tells a ceiling from a
      // floor by the height of the mesh (isCameraWall).
      let low = Infinity;
      for (let i = 1; i < g.pos.length; i += 3) low = Math.min(low, g.pos[i]);
      for (let i = 1; i < g.pos.length; i += 3) g.pos[i] -= low;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(g.pos, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(g.nor, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(g.uv, 2));
      geo.setIndex(g.idx);
      const m = new THREE.Mesh(geo, mat);
      m.position.y = y0 + low;
      m.receiveShadow = true;
      m.userData.floor = floor;
      m.userData.surfaceTrim = true;
      scene.add(m);
      meshes.push(m);
    }
    return meshes;
  }
}

// Flat colours for what hangs on the walls.
const flat = (hex) => plainMaterial(`flat${hex}`, { color: hex, roughness: 0.9 });
const glowing = (hex) => plainMaterial(`glow${hex}`, { color: hex, emissive: hex, emissiveIntensity: 0.6, roughness: 0.6 });
const PAPERS = [0xf3ecdc, 0xe4d9c2, 0xc9d3da, 0xd9c79a, 0xb9c4b2];

// hang(mat, a0, a1, y0, y1, d0, d1) places a box on the wall; c = its middle on
// the wall; v = which version. Everything is computed from v, never random, so
// a room looks the same on every visit.
const noise = (v, i) => { const n = Math.sin(v * 91.7 + i * 47.3) * 43758.5; return n - Math.floor(n); };
const HANG_Y0 = 1.28, HANG_Y1 = 2.38;
function hangFrame(hang, mat, a0, a1, y0, y1, depth) {
  const t = 0.045;
  hang(mat, a0 - t, a1 + t, y1, y1 + t, 0.012, depth);
  hang(mat, a0 - t, a1 + t, y0 - t, y0, 0.012, depth);
  hang(mat, a0 - t, a0, y0, y1, 0.012, depth);
  hang(mat, a1, a1 + t, y0, y1, 0.012, depth);
}
const HANGINGS = {
  pinboard(hang, frame, c, v) {
    const w0 = [1.1, 0.9, 1.25][v % 3], [a0, a1, y0, y1] = [c - w0, c + w0, HANG_Y0, HANG_Y1];
    hangFrame(hang, frame, a0, a1, y0, y1, 0.05);
    hang(flat([0xb08a5c, 0x9c9a90, 0x6d7a86][(v >> 1) % 3]), a0, a1, y0, y1, 0.012, 0.030);   // cork or felt
    const cols = Math.floor((a1 - a0 - 0.1) / 0.5), step = (a1 - a0 - 0.1) / cols;
    for (let i = 0; i < cols * 3; i++) {
      if (noise(v, i) < 0.22) continue;
      const j = noise(v, i + 50), k = noise(v, i + 100), w = 0.24 + 0.14 * j, h = 0.19 + 0.09 * k;
      const x = a0 + 0.05 + step * (i % cols + 0.5) + (k - 0.5) * 0.10, y = y1 - 0.20 - Math.floor(i / cols) * 0.35 + (j - 0.5) * 0.05;
      hang(flat(PAPERS[Math.floor(noise(v, i + 150) * PAPERS.length)]), x - w / 2, x + w / 2, y - h / 2, y + h / 2, 0.030, 0.034);
      for (let n = 0; n < 3; n++) hang(flat(0x8b8f96), x - w * 0.36, x + w * (n === 2 ? 0.05 : 0.34), y + h * 0.16 - n * 0.045, y + h * 0.16 - n * 0.045 + 0.010, 0.034, 0.0355);
      hang(brass(), x - 0.010, x + 0.010, y + h * 0.36, y + h * 0.36 + 0.020, 0.034, 0.044);
    }
  },
  // A framed abstract print in the room's colour, navy, sand, clay and brass.
  art(hang, frame, c, v, accent) {
    const [a0, a1, y0, y1] = [c - 0.85, c + 0.85, HANG_Y0, HANG_Y1];
    hangFrame(hang, frame, a0, a1, y0, y1, 0.055);
    hang(flat(0xf3ecdc), a0, a1, y0, y1, 0.012, 0.026);
    const px = (u) => a0 + 0.14 + u * (a1 - a0 - 0.28), py = (t) => y0 + 0.14 + t * (y1 - y0 - 0.28);
    const M = { a: accent, n: flat(0x2c3a56), s: flat(0xd8c49c), c: flat(0xa9674a), b: brass(), g: flat(0x8f9c8a) };
    for (const [m, u0, u1, t0, t1, d] of PRINTS[v % PRINTS.length]) hang(M[m], px(u0), px(u1), py(t0), py(t1), 0.026, 0.026 + d * 0.002);
  },
  // Tools on a dark board: the workshops.
  toolboard(hang, frame, c, v) {
    const [a0, a1, y0, y1] = [c - 1.25, c + 1.25, HANG_Y0, HANG_Y1];
    hangFrame(hang, frame, a0, a1, y0, y1, 0.05);
    hang(flat(0x4a4743), a0, a1, y0, y1, 0.012, 0.030);
    const steel = flat(0xa6a8a8), wood = flat(0x9a6a42);
    for (let i = 0; i < 11; i++) {
      const x = a0 + 0.17 + i * 0.216, long = 0.30 + 0.18 * noise(v, i), top = y1 - 0.12;
      const kind = Math.floor(noise(v, i + 20) * 4);
      hang(brass(), x - 0.012, x + 0.012, top, top + 0.024, 0.030, 0.062);
      if (kind === 0) {          // hammer
        hang(wood, x - 0.014, x + 0.014, top - long, top - 0.02, 0.034, 0.056);
        hang(steel, x - 0.065, x + 0.055, top - 0.07, top - 0.01, 0.032, 0.066);
      } else if (kind === 1) {   // spanner
        hang(steel, x - 0.016, x + 0.016, top - long, top - 0.03, 0.034, 0.046);
        hang(steel, x - 0.038, x + 0.038, top - 0.07, top - 0.02, 0.034, 0.048);
        hang(steel, x - 0.032, x + 0.032, top - long - 0.03, top - long + 0.02, 0.034, 0.048);
      } else if (kind === 2) {   // screwdriver
        hang(wood, x - 0.022, x + 0.022, top - 0.14, top - 0.01, 0.034, 0.064);
        hang(steel, x - 0.007, x + 0.007, top - long, top - 0.14, 0.040, 0.054);
      } else {                   // square
        hang(steel, x - 0.045, x - 0.020, top - long, top - 0.01, 0.034, 0.042);
        hang(steel, x - 0.045, x + 0.075, top - long, top - long + 0.026, 0.034, 0.042);
      }
    }
    for (let i = 0; i < 6; i++) {   // parts bins along the bottom
      const x = a0 + 0.22 + i * 0.41;
      hang([wood, flat(0x35425a), flat(0x9a5a38)][Math.floor(noise(v, i + 40) * 3)], x - 0.15, x + 0.15, y0 + 0.06, y0 + 0.24, 0.030, 0.13);
    }
  },
  // A navy board of small status lights: the server rooms.
  statusboard(hang, frame, c, v) {
    const [a0, a1, y0, y1] = [c - 1.1, c + 1.1, HANG_Y0, HANG_Y1];
    hangFrame(hang, brass(), a0, a1, y0, y1, 0.045);
    hang(flat(0x26324a), a0, a1, y0, y1, 0.012, 0.030);
    for (let r = 0; r < 6; r++) {
      const y = y1 - 0.13 - r * 0.165;
      hang(flat(0x3a4964), a0 + 0.10, a1 - 0.10, y - 0.050, y + 0.050, 0.030, 0.034);
      for (let i = 0; i < 15; i++) {
        const n = noise(v, r * 20 + i), x = a0 + 0.19 + i * 0.130;
        if (n > 0.18) hang(n > 0.93 ? glowing(0xe0a850) : n > 0.6 ? glowing(0x7fb2e0) : glowing(0xd5e4ee), x - 0.032, x + 0.032, y - 0.018, y + 0.018, 0.034, 0.038);
      }
    }
  },
};
// [colour, from, to across, from, to up, layer]
const PRINTS = [
  [['a', 0, .34, 0, 1, 1], ['s', .34, .72, .35, 1, 1], ['n', .34, 1, 0, .35, 2], ['c', .78, 1, .42, .74, 2], ['b', .335, .35, 0, 1, 4]],
  [['s', 0, 1, 0, .42, 1], ['a', 0, .62, .30, .78, 2], ['n', .48, 1, .12, .55, 3], ['c', .70, .90, .62, .90, 2], ['b', 0, 1, .285, .30, 4]],
  [['n', 0, 1, .62, 1, 1], ['a', 0, 1, .34, .62, 2], ['s', 0, 1, 0, .34, 1], ['c', .62, .82, .50, .78, 3], ['b', 0, 1, .61, .625, 4]],
  [['g', 0, .24, 0, 1, 1], ['s', .26, .49, .18, 1, 1], ['a', .51, .74, 0, .82, 1], ['n', .76, 1, 0, 1, 1], ['b', .26, .74, .10, .115, 2]],
  [['a', .05, .55, .10, .90, 1], ['s', .40, .95, .30, 1, 2], ['n', .58, .78, 0, .55, 3], ['b', .05, .95, .295, .31, 4], ['c', .10, .24, .62, .80, 2]],
  [['s', 0, 1, 0, 1, 1], ['g', 0, .45, 0, .5, 2], ['a', .45, 1, .5, 1, 2], ['n', .45, .72, .22, .5, 3], ['c', .20, .45, .5, .74, 3], ['b', .445, .46, 0, 1, 4]],
  [['n', 0, .5, .5, 1, 1], ['c', .5, 1, .5, 1, 1], ['s', 0, .5, 0, .5, 1], ['a', .5, 1, 0, .5, 1], ['b', .25, .75, .49, .51, 3], ['b', .49, .51, .25, .75, 3]],
];

// ─── One wall ───────────────────────────────────────────────────────────────
const PANEL_TOP = 1.0;      // top of the lower wall panels
const SKIRT_H = 0.18;       // hides the 0.16 m baseboard of buildFloorOffice
const CASING = 0.10;        // width of the frame around a window or doorway

// wall: { axis: 'x' | 'z'  the direction it runs in,
//         face             coordinate of its visible surface,
//         into: 1 | -1     which way the room lies,
//         from, to, depth  its extent and thickness,
//         openings: [{ at, w, bottom, top, mullion?, bare? }]   bottom 0 = doorway;
//                   bare = leave this stretch alone above `bottom` (something hangs there),
//         decor: [{ at, kind, v }], crown: true = moulding under the ceiling, sign: { at, w, h, y } = brass-framed board,
//         rail: depth of the cap rail, less than 0.065 where something hangs over it,
//         cove: true if the wall carries the cove shelf of buildFloorOffice }
function dressWall(b, wall, theme, wallH, paint) {
  const low = isLowGraphics();
  const { axis, face, into, from, to, depth = 0.3 } = wall;
  // a = along the wall, d = out of the wall into the room (negative: into it)
  const box = (mat, a0, a1, y0, y1, d0, d1, scale, turn) => {
    const f0 = face + into * d0, f1 = face + into * d1;
    const lo = Math.min(f0, f1), hi = Math.max(f0, f1);
    a0 = Math.max(a0, from); a1 = Math.min(a1, to);
    if (axis === 'x') b.box(mat, a0, a1, y0, y1, lo, hi, scale, turn);
    else b.box(mat, lo, hi, y0, y1, a0, a1, scale, turn);
  };
  const plaster = FAMILIES.wall_plaster.scale;
  const wood = theme.panel ? FAMILIES[theme.panel].scale : 1;
  const panelMat = theme.panel && familyMaterial(theme.panel, { tint: theme.panelTint, grade: theme.woodGrade });
  const trimMat = theme.panel ? familyMaterial(theme.panel, { tint: theme.trimTint, grade: theme.woodGrade }) : whiteTrim();
  const panelTop = theme.panel ? theme.panelTop : 0;

  const opens = (wall.openings || [])
    .map((o) => ({ ...o, l: o.at - o.w / 2, r: o.at + o.w / 2 }))
    .filter((o) => o.r > from && o.l < to)
    .sort((p, q) => p.l - q.l);

  // Solid stretches between the openings.
  let cur = from;
  const piers = [];
  for (const o of opens) { if (o.l > cur) piers.push([cur, o.l]); cur = Math.max(cur, o.r); }
  if (cur < to) piers.push([cur, to]);

  // Panels of about 0.9 m between a0 and a1, up to height top.
  const panels = (a0, a1, top) => {
    box(panelMat, a0, a1, 0, top, 0, 0.030, wood);
    const n = Math.max(1, Math.round((a1 - a0) / 0.9)), w = (a1 - a0) / n, st = 0.045;
    if (low || top < 0.5) return;
    for (let i = 0; i <= n; i++) box(trimMat, Math.max(a0, a0 + i * w - st), Math.min(a1, a0 + i * w + st), SKIRT_H, top, 0.030, 0.044, wood);
    box(trimMat, a0, a1, top - 0.10, top, 0.030, 0.044, wood, true);
    box(trimMat, a0, a1, SKIRT_H, SKIRT_H + 0.07, 0.030, 0.044, wood, true);
  };

  for (const [a0, a1] of piers) {
    box(paint, a0, a1, panelTop, wallH, 0, 0.012, plaster);
    if (!panelMat) continue;
    panels(a0, a1, panelTop);
    box(trimMat, a0, a1, panelTop, panelTop + 0.045, 0, wall.rail || 0.065, wood, true);   // cap rail
    if (!low) box(brass(), a0, a1, panelTop + 0.045, panelTop + 0.057, 0, 0.030, 1);
  }
  for (const o of opens) {
    box(paint, o.l, o.r, o.top, wallH, 0, 0.012, plaster);
    if (o.bottom > 0) {
      if (panelMat) panels(Math.max(o.l, from), Math.min(o.r, to), o.bottom);
      else box(paint, o.l, o.r, 0, o.bottom, 0, 0.012, plaster);
    }
    if (o.bare) continue;
    // Frame on the wall, lining inside the opening, a deeper sill on windows.
    const c = CASING, door = o.bottom <= 0, y0 = door ? 0 : o.bottom;
    box(trimMat, o.l - c, o.l, y0, o.top + c, 0, 0.052, wood);
    box(trimMat, o.r, o.r + c, y0, o.top + c, 0, 0.052, wood);
    box(trimMat, o.l - c, o.r + c, o.top, o.top + c, 0, 0.058, wood, true);
    const inner = 0.02;
    box(trimMat, o.l, o.l + inner, y0, o.top, -depth, 0, wood);
    box(trimMat, o.r - inner, o.r, y0, o.top, -depth, 0, wood);
    box(trimMat, o.l, o.r, o.top - inner, o.top, -depth, 0, wood, true);
    if (!door) box(trimMat, o.l - c, o.r + c, o.bottom - 0.03, o.bottom + 0.022, -depth, 0.10, wood, true);
    if (o.mullion) box(trimMat, o.at - o.mullion / 2 - 0.004, o.at + o.mullion / 2 + 0.004, o.bottom, o.top, -depth - 0.004, 0.004, wood);
  }
  const proud = panelTop > HANG_Y0 ? 0.034 : 0;   // tall panels: the pictures hang on them, not behind them
  const hang = (mat, a0, a1, y0, y1, d0, d1) => box(mat, a0, a1, y0, y1, d0 + (d0 > 0.02 ? proud : 0), d1 + proud, wood);
  for (const d of wall.decor || []) HANGINGS[d.kind](hang, trimMat, d.at, d.v || 0, familyMaterial('wall_plaster', { tint: accentPaint(theme) }));
  if (wall.crown) box(trimMat, from, to, wallH - 0.14, wallH - 0.01, 0, 0.07, wood, true);
  if (theme.services && !low) {
    // A duct with collars, two copper pipes and hangers, close to the wall and
    // above head height, so they never cross the camera in the middle of the room.
    const a0 = from + 1.2, a1 = to - 1.2, copper = plainMaterial('copper', { color: 0xa9684a, roughness: 0.45, metalness: 0.45, envMapIntensity: 0.9 });
    box(whiteTrim(), a0, a1, wallH - 0.42, wallH - 0.10, 0.72, 1.12, 1);
    for (let a = a0; a <= a1; a += 2.4) {
      box(whiteTrim(), a - 0.04, a + 0.04, wallH - 0.45, wallH - 0.07, 0.69, 1.15, 1);
      box(brass(), a - 0.012, a + 0.012, wallH - 0.10, wallH, 1.24, 1.45, 1);
    }
    box(copper, a0, a1, wallH - 0.15, wallH - 0.09, 1.24, 1.30, 1);
    box(copper, a0, a1, wallH - 0.15, wallH - 0.09, 1.39, 1.45, 1);
  }
  if (wall.sign) {
    const s = wall.sign, e = 0.035;
    box(brass(), s.at - s.w / 2 - e, s.at + s.w / 2 + e, s.y - s.h / 2 - e, s.y + s.h / 2 + e, 0.012, 0.040, 1);
  }
  // The cove shelf's underside gets no light and read as a black band: a pale
  // sleeve around it (its numbers are the shelf's in buildFloorOffice).
  if (wall.cove) box(whiteTrim(), from, to, wallH - 0.585, wallH - 0.415, 0.125, 0.475, 1);
  // Skirting, broken at doorways.
  let s = from;
  for (const o of opens.filter((q) => q.bottom <= 0)) {
    box(trimMat, s, o.l - CASING, 0, SKIRT_H, 0, 0.075, wood, true);
    s = o.r + CASING;
  }
  box(trimMat, s, to, 0, SKIRT_H, 0, 0.075, wood, true);
}

// ─── Zones: rugs, planters, partitions, screens, columns ────────────────────
const PLANTER_T = 0.36, PARTITION_T = 0.14, SCREEN_T = 0.08, COLUMN_W = 0.56;
const COLUMN_FOOT = 0.32;   // half the skirting of a column
const leaf = (hex) => plainMaterial(`leaf${hex}`, { color: hex, roughness: 0.8, side: THREE.DoubleSide });
let _screenGlass = null;
const screenGlass = () => (_screenGlass ||= new THREE.MeshStandardMaterial({
  color: 0xcfdde2, transparent: true, opacity: 0.20, roughness: 0.15, envMap: indoorEnv(), envMapIntensity: ENV_STRENGTH,
  depthWrite: false, side: THREE.DoubleSide,
}));

// place(u, v) => [x, z] in the world.
function placeZones(zones, place) {
  return (zones || []).map(([kind, a, b, c, d, tint]) => {
    const [x0, z0] = place(a, b);
    if (kind === 'column') return { kind, x0, x1: x0, z0, z1: z0 };
    const [x1, z1] = place(c, d);
    return { kind, tint, x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1) };
  });
}
const halfThick = { planter: PLANTER_T / 2, partition: PARTITION_T / 2, screen: SCREEN_T / 2, column: COLUMN_FOOT };
// Footprint: runs along x or z, as thick as its kind.
function footprint(z) {
  const t = halfThick[z.kind], alongX = z.x1 - z.x0 > z.z1 - z.z0, col = z.kind === 'column';
  return { x0: z.x0 - (alongX && !col ? 0 : t), x1: z.x1 + (alongX && !col ? 0 : t), z0: z.z0 - (alongX || col ? t : 0), z1: z.z1 + (alongX || col ? t : 0), alongX };
}

function buildZones(scene, b, zones, theme, wallH, y0, floor) {
  const low = isLowGraphics();
  const wood = theme.panel || 'walnut_panel', ws = FAMILIES[wood].scale;
  const panel = familyMaterial(wood, { tint: theme.panelTint, grade: theme.woodGrade }), trim = familyMaterial(wood, { tint: theme.trimTint, grade: theme.woodGrade });
  for (const z of zones) {
    if (z.kind === 'rug') {
      const layer = (mat, inset, y) => b.box(mat, z.x0 + inset, z.x1 - inset, 0, y, z.z0 + inset, z.z1 - inset, FAMILIES.rug_wool.scale);
      const tinted = familyMaterial('rug_wool', { tint: z.tint });
      layer(tinted, 0, 0.008); layer(flat(0xb89a5e), 0.22, 0.010); layer(tinted, 0.25, 0.012);
      layer(familyMaterial('rug_wool', { tint: 0xe9dfcd }), 0.34, 0.014); layer(tinted, 0.44, 0.016);
      continue;
    }
    const f = footprint(z), g = (mat, grow, ya, yb, turn) => b.box(mat, f.x0 - grow, f.x1 + grow, ya, yb, f.z0 - grow, f.z1 + grow, ws, turn);
    if (z.kind === 'planter') {
      g(trim, -0.03, 0, 0.08); g(panel, 0, 0.08, 0.54); g(brass(), 0.004, 0.50, 0.515); g(trim, 0.015, 0.54, 0.58, true);
      g(flat(0x3b2f27), -0.05, 0.58, 0.585);
      const len = f.alongX ? f.x1 - f.x0 : f.z1 - f.z0, n = Math.round(len * (low ? 16 : 34));
      for (let i = 0; i < n; i++) {
        const along = 0.10 + (len - 0.20) * (i + 0.5) / n, across = (noise(1, i) - 0.5) * 0.20;
        const x = f.alongX ? f.x0 + along : z.x0 + across, zz = f.alongX ? z.z0 + across : f.z0 + along;
        b.blade(leaf([0x4d7043, 0x5f8450, 0x3f6040][i % 3]), x, zz, 0.58, 0.32 + 0.26 * noise(2, i), 0.030 + 0.014 * noise(3, i), noise(4, i) * Math.PI * 2, 0.04 + 0.12 * noise(5, i));
      }
    } else if (z.kind === 'partition') {
      g(panel, 0, 0, 1.0); g(trim, 0.012, 0, 0.12, true); g(brass(), 0.003, 0.94, 0.955); g(trim, 0.03, 1.0, 1.05, true);
    } else if (z.kind === 'screen') {
      const len = f.alongX ? f.x1 - f.x0 : f.z1 - f.z0, bays = Math.max(1, Math.round(len / 1.2));
      g(panel, 0, 0, 0.42); g(trim, 0.012, 0, 0.12, true); g(brass(), 0, 0.42, 0.455); g(brass(), 0, 1.965, 2.0);
      for (let i = 0; i <= bays; i++) {
        const at = (f.alongX ? f.x0 : f.z0) + 0.018 + (len - 0.036) * i / bays;
        if (f.alongX) b.box(brass(), at - 0.018, at + 0.018, 0.42, 2.0, f.z0, f.z1);
        else b.box(brass(), f.x0, f.x1, 0.42, 2.0, at - 0.018, at + 0.018);
      }
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(len, 1.51), screenGlass());
      glass.position.set((f.x0 + f.x1) / 2, y0 + 1.21, (f.z0 + f.z1) / 2);
      if (!f.alongX) glass.rotation.y = Math.PI / 2;
      glass.renderOrder = 3;
      glass.userData.floor = floor; glass.userData.surfaceTrim = true;
      scene.add(glass);
    } else if (z.kind === 'column') {
      const own = new Batch();
      const c = COLUMN_W / 2, col = (mat, r, ya, yb, turn) => own.box(mat, z.x0 - r, z.x0 + r, ya, yb, z.z0 - r, z.z0 + r, ws, turn);
      // The foot stays when the column fades: its shadow on the floor needs an owner.
      b.box(trim, z.x0 - COLUMN_FOOT, z.x0 + COLUMN_FOOT, 0, SKIRT_H, z.z0 - COLUMN_FOOT, z.z0 + COLUMN_FOOT, ws, true);
      col(panel, c, SKIRT_H, wallH); col(trim, c + 0.02, PANEL_TOP, PANEL_TOP + 0.045, true);
      col(brass(), c + 0.008, PANEL_TOP + 0.045, PANEL_TOP + 0.057); col(trim, c + 0.03, wallH - 0.30, wallH, true); col(brass(), c + 0.034, wallH - 0.315, wallH - 0.30);
      for (const s of [-1, 1]) {   // corner battens and two wall lamps (glowing boxes, not lights)
        for (const q of [-1, 1]) own.box(trim, z.x0 + s * c - 0.035, z.x0 + s * c + 0.035, SKIRT_H, wallH - 0.31, z.z0 + q * c - 0.035, z.z0 + q * c + 0.035, ws);
        const x = z.x0 + s * (c + 0.045);
        own.box(brass(), x - 0.045, x + 0.045, 1.92, 1.95, z.z0 - 0.05, z.z0 + 0.05); own.box(brass(), x - 0.045, x + 0.045, 2.25, 2.28, z.z0 - 0.05, z.z0 + 0.05);
        own.box(lightPanel(0xffdfae), x - 0.032, x + 0.032, 1.95, 2.25, z.z0 - 0.036, z.z0 + 0.036);
      }
      // A column has its own see-through copies of the materials, so it can fade
      // when it stands between the camera and the player (fadeColumns).
      const mats = [];
      for (const m of own.addTo(scene, y0, floor)) {
        m.material = applyGrade(m.material.clone(), m.material.userData.grade);
        m.material.transparent = true;   // always, because switching it recompiles the shader
        m.userData.noCameraWall = true;
        mats.push(m.material);
      }
      if (_columns.scene !== scene) { _columns.scene = scene; _columns.list = []; }
      _columns.list.push({ x: z.x0, z: z.z0, floor, mats, opacity: 1 });
    }
  }
}

const _columns = { scene: null, list: [] };
// Call once a frame after the camera has moved. Columns between the camera and
// the player turn almost clear instead of pushing the camera around.
export function fadeColumns(camera, player, floor, dt) {
  const cx = camera.position.x, cz = camera.position.z, dx = player.position.x - cx, dz = player.position.z - cz, len2 = dx * dx + dz * dz || 1;
  for (const c of _columns.list) {
    if (c.floor !== floor) continue;
    const t = ((c.x - cx) * dx + (c.z - cz) * dz) / len2, k = Math.max(0, Math.min(1, t));
    const off = Math.hypot(cx + dx * k - c.x, cz + dz * k - c.z);
    const want = t < 1 && off < 0.75 ? 0 : 1;   // a ghost of it cut the player in two
    if (c.opacity === want) continue;
    // Right at the column there is no time to fade: a fast turn ended inside it.
    c.opacity += (want - c.opacity) * (want < 1 && Math.hypot(cx - c.x, cz - c.z) < 1.2 ? 1 : 1 - Math.exp(-dt * 12));
    if (Math.abs(c.opacity - want) < 0.01) c.opacity = want;
    for (const m of c.mats) { m.opacity = c.opacity; m.visible = c.opacity > 0; }
  }
}

function zoneColliders(zones, floor) {
  return zones.filter((z) => z.kind !== 'rug').map((z) => {
    const f = footprint(z);
    return { minX: f.x0, maxX: f.x1, minZ: f.z0, maxZ: f.z1, floor };
  });
}
// Everything solid the table adds. Same numbers as the pictures; play.js
// registerStaticColliders calls this for the whole building.
export function surfaceColliders(officeFloors) {
  const out = [];
  for (const { floor, chapterIds } of officeFloors) {
    QUARTERS.forEach((q, i) => {
      const t = surfaceThemeFor(chapterIds[i]);
      if (t) out.push(...zoneColliders(placeZones(t.zones, (u, v) => [q.sx * u, q.sz * v]), floor));
    });
  }
  for (const s of [-1, 1]) {   // the open leaves of the garden door
    const [a, b] = [s * LEAF.x0, s * LEAF.x1];
    out.push({ minX: Math.min(a, b), maxX: Math.max(a, b), minZ: LEAF.z0, maxZ: LEAF.z1, floor: 1 });
  }
  for (const [id, [cx, cz]] of Object.entries(WEST_ROOMS)) {
    const t = surfaceThemeFor(id);
    if (t) out.push(...zoneColliders(placeZones(t.zones, (u, v) => [cx + u, cz + v]), 1));
  }
  return out;
}

// ─── The floor under the player's feet ──────────────────────────────────────
// 'carpet' | 'wood' | 'stone' | 'raised' | 'grass' for the step sound, read from
// the same table and numbers as the picture. chapterIds: that floor's chapters
// in slot order (floors 2-4 only).
export function footSurfaceAt(x, z, floor, chapterIds = []) {
  const within = (x0, x1, z0, z1) => x >= x0 && x <= x1 && z >= z0 && z <= z1;
  const inRoom = (t, zones, cx, cz, half) => {
    if (zones.some((r) => r.kind === 'rug' && within(r.x0, r.x1, r.z0, r.z1))) return FAMILIES.rug_wool.foot;
    const px = x - cx, pz = z - cz, border = Math.max(Math.abs(px), Math.abs(pz)) > half - 1;
    const path = t.path && Math.abs(px) < 1 && pz > t.path.from && pz < t.path.to;
    return FAMILIES[border || path ? 'stone_border' : t.floor].foot;
  };
  if (floor === 1) {
    for (const [id, [cx, cz]] of Object.entries(WEST_ROOMS)) {
      if (!within(cx - 11, cx + 11, cz - 11, cz + 11)) continue;
      const t = surfaceThemeFor(id);
      return t ? inRoom(t, placeZones(t.zones, (u, v) => [cx + u, cz + v]), cx, cz, 11) : 'carpet';
    }
    // The lobby, the garden door's landing, then the pavement and the road of world/depth.js.
    if (within(-11, 11, -11, 11) || within(-2.2, 2.2, 11, 13.3) || within(11, 14.15, -40, 40) || within(14.5, 21.5, -40, 40)) return 'stone';
    return gardenFoot(x, z) || 'grass';   // the Prompt Garden's gravel and stones
  }
  if (within(11, 13.6, -8.9, -6.3)) return 'stone';   // the elevator car
  if (floor > 4) return 'wood';                                 // floor M: worn boards (world/floorM.js)
  const i = QUARTERS.findIndex((q) => (x < 0) === (q.sx < 0) && (z < 0) === (q.sz < 0)), q = QUARTERS[i];
  const t = surfaceThemeFor(chapterIds[i]);
  return t ? inRoom(t, placeZones(t.zones, (u, v) => [q.sx * u, q.sz * v]), q.sx * 9, q.sz * 9, 9) : 'stone';
}

const _undrawn = new THREE.MeshBasicMaterial({ visible: false });

// ─── One room ───────────────────────────────────────────────────────────────
// rect: { x0, x1, z0, z1 }; walls as above, with `accent: true` on the one that
// gets the chapter colour; openSides: [{ axis, at, into }] edges without a wall.
export function dressRoom(scene, { theme, rect, y0 = 0, wallH = 3.8, floor = 1, walls = [], openSides = [], zones = [] }) {
  const low = isLowGraphics();
  const b = new Batch();
  const { x0, x1, z0, z1 } = rect;

  // Floor: the field, then a 1 m stone border with a brass inlay between.
  const [ix0, ix1, iz0, iz1] = [x0 + 1, x1 - 1, z0 + 1, z1 - 1];
  const field = familyMaterial(theme.floor, { tint: theme.floorTint, grade: theme.floorGrade }), edge = familyMaterial('stone_border', { tint: theme.border });
  const f = FAMILIES.stone_border.scale;
  b.plane(field, ix0, ix1, iz0, iz1, 0, FAMILIES[theme.floor].scale, false, FAMILIES[theme.floor].turn);
  if (theme.path) {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, [p0, p1] = [cz + theme.path.from, cz + theme.path.to];
    b.plane(edge, cx - 1, cx + 1, p0, p1, 0.003, f);
    for (const x of [cx - 1, cx + 1]) b.box(brass(), x - 0.02, x + 0.02, 0, 0.007, p0, p1);
  }
  buildZones(scene, b, zones, theme, wallH, y0, floor);
  b.plane(edge, x0, x1, z0, iz0, 0, f);
  b.plane(edge, x0, x1, iz1, z1, 0, f);
  b.plane(edge, x0, ix0, iz0, iz1, 0, f);
  b.plane(edge, ix1, x1, iz0, iz1, 0, f);
  if (!low) {
    const t = 0.02, h = 0.004;
    b.box(brass(), ix0 - t, ix1 + t, 0, h, iz0 - t, iz0 + t);
    b.box(brass(), ix0 - t, ix1 + t, 0, h, iz1 - t, iz1 + t);
    b.box(brass(), ix0 - t, ix0 + t, 0, h, iz0 + t, iz1 - t);
    b.box(brass(), ix1 - t, ix1 + t, 0, h, iz0 + t, iz1 - t);
  }

  // Ceiling: 0.6 m tiles that glow a little (nothing lights a ceiling from
  // below here, so it came out near black), with 1.2 m light panels on the grid.
  const cy = wallH - 0.01;
  if (theme.ceiling) b.plane(familyMaterial(theme.ceiling, { tint: theme.ceilingTint, glow: theme.ceilingGlow, grade: FAMILIES[theme.ceiling].file === FAMILIES.walnut_panel.file ? theme.woodGrade : '' }), x0, x1, z0, z1, cy, FAMILIES[theme.ceiling].scale, true);
  const lamp = lightPanel(theme.light);
  const centres = (lo, hi) => { const n = Math.round((hi - lo) / 6); return Array.from({ length: n }, (_, i) => Math.round((lo + (hi - lo) * (i + 0.5) / n) / 0.6) * 0.6); };
  if (theme.ceiling && theme.lights === 'strip') {   // three long lines of light along x
    for (const pz of centres(z0, z1)) {
      const [a, c, r] = [x0 + 1.6, x1 - 1.6, 0.11];
      b.plane(lamp, a, c, pz - r, pz + r, cy - 0.012, 1, true);
      for (const s of [-1, 1]) b.box(whiteTrim(), a, c, cy - 0.03, cy, Math.min(pz + s * r, pz + s * (r + 0.04)), Math.max(pz + s * r, pz + s * (r + 0.04)));
    }
  }
  if (theme.ceiling && theme.lights === 'spots') {   // small brass-ringed downlights, 3 m apart
    const at = (lo, hi) => { const n = Math.round((hi - lo) / 3); return Array.from({ length: n }, (_, i) => lo + (hi - lo) * (i + 0.5) / n); };
    for (const px of at(x0, x1)) for (const pz of at(z0, z1)) {
      b.box(brass(), px - 0.17, px + 0.17, cy - 0.05, cy, pz - 0.17, pz + 0.17);
      b.plane(lamp, px - 0.13, px + 0.13, pz - 0.13, pz + 0.13, cy - 0.052, 1, true);
    }
  }
  if (theme.coffers && !low) {   // shallow brass-edged bays between the downlights
    for (let x = x0 + 3; x < x1 - 0.1; x += 3) b.box(brass(), x - 0.02, x + 0.02, cy - 0.012, cy, z0, z1);
    for (let z = z0 + 3; z < z1 - 0.1; z += 3) b.box(brass(), x0, x1, cy - 0.012, cy, z - 0.02, z + 0.02);
  }
  for (const px of theme.ceiling && theme.lights === 'square' ? centres(x0, x1) : []) {
    for (const pz of centres(z0, z1)) {
      const r = 0.6, e = 0.05;
      b.plane(lightPanel(theme.light), px - r, px + r, pz - r, pz + r, cy - 0.012, 1, true);
      b.box(whiteTrim(), px - r - e, px + r + e, cy - 0.03, cy, pz - r - e, pz - r);
      b.box(whiteTrim(), px - r - e, px + r + e, cy - 0.03, cy, pz + r, pz + r + e);
      b.box(whiteTrim(), px - r - e, px - r, cy - 0.03, cy, pz - r, pz + r);
      b.box(whiteTrim(), px + r, px + r + e, cy - 0.03, cy, pz - r, pz + r);
    }
  }

  const paint = familyMaterial('wall_plaster', { tint: theme.wall });
  const accent = theme.accentFamily ? familyMaterial(theme.accentFamily) : familyMaterial('wall_plaster', { tint: accentPaint(theme) });
  for (const w of walls) {
    dressWall(b, w, theme, wallH, w.accent ? accent : paint);
    if (!w.openings?.some((o) => o.bottom > 0 && !o.bare)) continue;
    // Walls with windows are built from low pieces, which the chase camera does
    // not see as a wall: it slipped outside. This sheet is never drawn.
    const len = w.to - w.from, mid = (w.from + w.to) / 2, at = w.face - w.into * 0.1;
    const stop = new THREE.Mesh(new THREE.BoxGeometry(w.axis === 'x' ? len : 0.02, wallH, w.axis === 'x' ? 0.02 : len), _undrawn);
    stop.position.set(w.axis === 'x' ? mid : at, y0 + wallH / 2, w.axis === 'x' ? at : mid);
    stop.userData.floor = floor;
    scene.add(stop);
  }

  // Where the room has no wall, a line of light set flush into the ceiling runs
  // over the walkway. It used to be a beam 24 cm deep: the camera rides 40 cm
  // under the ceiling, so the beam filled the top of the screen as a beige wedge.
  for (const s of openSides) {
    const strip = (mat, d0, d1, y) => {
      const lo = Math.min(s.at + s.into * d0, s.at + s.into * d1), hi = Math.max(s.at + s.into * d0, s.at + s.into * d1);
      if (s.axis === 'x') b.plane(mat, x0, x1, lo, hi, y, 1, true);
      else b.plane(mat, lo, hi, z0, z1, y, 1, true);
    };
    strip(lamp, 0, 0.07, cy - 0.006);
    strip(brass(), 0.07, 0.10, cy - 0.006);
  }
  b.addTo(scene, y0, floor);
}

// ─── Free-standing walls (entries of type 'wall' in data/rooms.js) ──────────
// Panels, cap, skirting and paint on both faces and both ends; the boxes built
// from the data stay underneath. theme: any room's, for the wood and the paint.
export function dressPartitions(scene, { chapterId, entries, y0 = 0, floor = 1 }) {
  const theme = surfaceThemeFor(chapterId);
  if (!theme) return;
  const b = new Batch();
  const paint = familyMaterial('wall_plaster', { tint: theme.wall });
  for (const e of entries) {
    const { w, h, d } = e.size, [x, y, z] = e.pos;
    if (e.rotY || y - h / 2 > 0.05 || h < 1.2) continue;
    const alongX = w > d, len = (alongX ? w : d) / 2, thick = (alongX ? d : w) / 2;
    const mid = alongX ? x : z, across = alongX ? z : x, axis = alongX ? 'x' : 'z';
    for (const into of [-1, 1]) dressWall(b, { axis, face: across + into * thick, into, from: mid - len - 0.03, to: mid + len + 0.03 }, theme, h - 0.005, paint);
    // ends, and a wooden cap when the wall stops short of the ceiling
    const trim = familyMaterial(theme.panel, { tint: theme.trimTint, grade: theme.woodGrade }), wood = FAMILIES[theme.panel].scale;
    const put = (a0, a1, yy0, yy1, t) => (alongX ? b.box(trim, a0, a1, yy0, yy1, z - t, z + t, wood) : b.box(trim, x - t, x + t, yy0, yy1, a0, a1, wood));
    for (const s of [-1, 1]) put(Math.min(mid + s * len, mid + s * (len + 0.035)), Math.max(mid + s * len, mid + s * (len + 0.035)), 0, h, thick + 0.035);
    if (h < 3.5) put(mid - len - 0.06, mid + len + 0.06, h - 0.005, h + 0.04, thick + 0.06);
  }
  b.addTo(scene, y0, floor);
}

// ─── Floor 1 west wing: 22 m rooms ──────────────────────────
// doors: which walls have the 3.5 m doorway in their middle: 'n', 's', 'e'.
// Returns false when the chapter has no line (the caller builds the plain look).
const WEST_ROOMS = { ch05: [-22, -22], ch06: [-22, 0], ch12: [-22, 22] };   // room centres
export function dressWestRoom(scene, chapterId, { doors = '', bare = [] } = {}) {
  const theme = surfaceThemeFor(chapterId);
  if (!theme || !WEST_ROOMS[chapterId]) return false;
  const [cx, cz] = WEST_ROOMS[chapterId];
  const H = 11, F = H - 0.15, door = (at, has) => (has ? [{ at, w: 3.5, bottom: 0, top: 2.6 }] : []);
  const wall = (axis, s, extra) => ({ axis, face: (axis === 'x' ? cz : cx) + s * F, into: -s, from: (axis === 'x' ? cx : cz) - F, to: (axis === 'x' ? cx : cz) + F, crown: !!theme.ceiling, ...extra });
  dressRoom(scene, {
    theme, zones: placeZones(theme.zones, (u, v) => [cx + u, cz + v]), rect: { x0: cx - H, x1: cx + H, z0: cz - H, z1: cz + H },
    walls: [
      wall('x', -1, { openings: door(cx, doors.includes('n')) }),
      wall('x', 1, { openings: door(cx, doors.includes('s')) }),
      wall('z', -1, { openings: bare, accent: theme.accentWall === 'back' }),
      wall('z', 1, { openings: door(cz, doors.includes('e')) }),
    ],
  });
  return true;
}

// The library keeps its own ceiling kit (world/ceilings.js); these two replace
// its near-black planks: pale plaster between walnut beams.
export function libraryCeilingMaterials() {
  return {
    field: familyMaterial('wall_plaster', { tint: 0xe9dcc4, glow: 0.10 }),
    beam: familyMaterial('walnut_panel', { tint: 0xb09a8a }),
    light: lightPanel(0xffe9c4),
  };
}

// Wall finish only (skirting, panels, frames) for a room that keeps its own
// floor and ceiling. look: any keys of ROOM_SURFACES; walls as in dressWall.
export function dressWalls(scene, { look = {}, walls, wallH = 3.8, y0 = 0, floor = 1 }) {
  const theme = { ...DEFAULTS, ...look }, b = new Batch(), paint = familyMaterial('wall_plaster', { tint: theme.wall });
  for (const w of walls) dressWall(b, w, theme, wallH, paint);
  b.addTo(scene, y0, floor);
}

// The lobby keeps its own floor, ceiling and desk; only its walls are panelled
// (owner, 2026-12-22). Openings match the wall pieces of 'reception' in data/rooms.js.
export function dressLobby(scene) {
  const F = 10.85, door = { at: 0, w: 3.5, bottom: 0, top: 2.6 }, win = (at) => ({ at, w: 2.4, bottom: 1, top: 2.8 });
  dressWalls(scene, { walls: [
    { axis: 'x', face: -F, into: 1, from: -F, to: F },
    { axis: 'z', face: -F, into: 1, from: -F, to: F, openings: [door], rail: 0.046 },   // behind the Playbook board
    { axis: 'x', face: F, into: -1, from: -F, to: F, openings: [door] },
    { axis: 'z', face: F, into: -1, from: -F, to: F, openings: [{ at: -7.6, w: 2.4, bottom: 0, top: 2.6 }, win(-3), win(0), win(3)] },
  ] });
  // The atrium's upper walls stand 5 cm in front of the lower ones, and the dark
  // underside of that step flickered as a dotted line: a small cornice covers it.
  // It glows a little, or its own underside would be just as dark.
  const b = new Batch(), t = 0.07, trim = familyMaterial('wall_plaster', { tint: DEFAULTS.wall, glow: 0.5 });
  for (const s of [-1, 1]) {
    b.box(trim, -F, F, 3.74, 3.84, Math.min(s * F, s * (F - t)), Math.max(s * F, s * (F - t)));
    b.box(trim, Math.min(s * F, s * (F - t)), Math.max(s * F, s * (F - t)), 3.74, 3.84, -F + t, F - t);
  }
  b.addTo(scene, 0, 1);
  buildGardenDoor(scene);
}

// The lobby's entrance from the garden: a glazed double door that fits the
// 3.5 m opening, both leaves standing open at 90 degrees outside, just clear of
// the opening. LEAF is one leaf's footprint (x mirrored); surfaceColliders uses it.
const LEAF = { x0: 1.755, x1: 1.805, z0: 11.21, z1: 12.93 };
function buildGardenDoor(scene) {
  const b = new Batch(), ws = FAMILIES.walnut_panel.scale, out = 11.15;   // out = outer face of the wall
  const wood = familyMaterial('walnut_panel', { tint: DEFAULTS.trimTint }), stone = familyMaterial('stone_border', { tint: DEFAULTS.border });
  // Frame on the outer face, a brass threshold and a stone landing on the grass.
  for (const s of [-1, 1]) b.box(wood, Math.min(s * 1.75, s * 1.93), Math.max(s * 1.75, s * 1.93), 0, 2.78, out, out + 0.055, ws);
  b.box(wood, -1.75, 1.75, 2.6, 2.78, out, out + 0.055, ws, true);
  b.box(brass(), -1.75, 1.75, 0, 0.012, 10.98, 11.06);
  b.box(stone, -2.2, 2.2, -0.02, 0.008, 11.0, 13.3, FAMILIES.stone_border.scale);
  const { x0, x1, z0, z1 } = LEAF, y0 = 0.025, y1 = 2.57, stile = 0.11, mid = (x0 + x1) / 2;
  for (const s of [-1, 1]) {
    // g: how far a piece stands proud of the leaf on both faces
    const leafBox = (mat, ya, yb, za, zb, g = 0, turn = false) => b.box(mat, Math.min(s * (x0 - g), s * (x1 + g)), Math.max(s * (x0 - g), s * (x1 + g)), ya, yb, za, zb, ws, turn);
    leafBox(wood, y0, y1, z0, z0 + stile);
    leafBox(wood, y0, y1, z1 - stile, z1);
    leafBox(wood, y1 - 0.13, y1, z0 + stile, z1 - stile, 0, true);
    leafBox(wood, y0, 0.32, z0 + stile, z1 - stile, 0, true);
    leafBox(brass(), y0 + 0.02, 0.24, z0 + 0.02, z1 - 0.02, 0.004);   // kick plate
    for (const y of [0.45, 1.3, 2.2]) leafBox(brass(), y, y + 0.12, out + 0.04, z0 + 0.012, 0.004);   // hinges
    for (const face of [x0 - 0.055, x1 + 0.03]) {   // a tall pull handle on each face
      const [a0, a1] = [s * face, s * (face + 0.025)];
      b.box(brass(), Math.min(a0, a1), Math.max(a0, a1), 0.75, 1.65, z1 - 0.07, z1 - 0.04);
    }
    for (const y of [0.85, 1.52]) leafBox(brass(), y, y + 0.03, z1 - 0.065, z1 - 0.045, 0.035);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0 - 2 * stile, y1 - 0.13 - 0.32), screenGlass());
    glass.position.set(s * mid, (y1 - 0.13 + 0.32) / 2, (z0 + z1) / 2);
    glass.rotation.y = Math.PI / 2;
    glass.renderOrder = 3;
    Object.assign(glass.userData, { floor: 1, surfaceTrim: true, noCameraWall: true });
    scene.add(glass);
  }
  for (const m of b.addTo(scene, 0, 1)) m.userData.noCameraWall = true;
}

// ─── Elevator (world/elevator.js) ───────────────────────────────────────────
export const bronze = () => plainMaterial('bronze', { color: 0x7d6440, roughness: 0.48, metalness: 0.45, envMapIntensity: 0.8 });

// A closed car, open on local +z: walnut panels inside and out, handrail, stone
// floor, glowing ceiling panel and corner strips (materials that glow, not
// lights). Origin on the floor, in the middle; w x d outside, h high.
// userData.back is the back wall's group: hang things on it, not on the car.
export function buildElevatorCar(w, d, h) {
  const g = new THREE.Group(), b = new Batch(), ws = FAMILIES.walnut_panel.scale;
  const panel = familyMaterial('walnut_panel'), trim = familyMaterial('walnut_panel', { tint: DEFAULTS.trimTint });
  const X = w / 2, Z = d / 2, T = 0.05, top = 0.035;   // T = wall thickness; top = floor height, just over the shaft's floor bands
  const x = X - T, z = -Z + T;                          // inner faces
  // Floor with a brass door track, roof, and a warm panel in a pale frame
  b.box(trim, -X, X, 0, top - 0.004, -Z, Z, ws);
  b.plane(familyMaterial('cream_stone'), -x, x, z, Z, top, FAMILIES.cream_stone.scale);
  b.box(brass(), -x, x, top, top + 0.004, Z - 0.09, Z - 0.03);
  b.box(trim, -X, X, h - 0.03, h + 0.03, -Z, Z, ws, true);
  b.box(whiteTrim(), -x, x, h - 0.05, h - 0.03, z, Z);
  b.plane(lightPanel(0xffe9c4), -x + 0.18, x - 0.18, z + 0.18, Z - 0.18, h - 0.053, 1, true);
  // put(mat, a0, a1, y0, y1, d0, d1): a along the wall, d out of its inner face
  const wall = (put, a0, a1, posts) => {
    put(panel, a0, a1, 0, h - 0.03, -T, 0);
    put(trim, a0, a1, top, 0.16, 0, 0.02, true);
    put(trim, a0, a1, 0.80, 0.86, 0, 0.014, true);
    put(brass(), a0, a1, 0.86, 0.87, 0, 0.016);
    put(brass(), a0 + 0.06, a1 - 0.06, 0.95, 0.99, 0.05, 0.09);   // handrail
    put(trim, a0, a1, h - 0.12, h - 0.05, 0, 0.02, true);
    for (const a of posts) {
      put(trim, a - 0.02, a + 0.02, 0.16, h - 0.12, 0, 0.014);
      put(brass(), a - 0.015, a + 0.015, 0.955, 0.985, 0, 0.06);
    }
  };
  const back = new Batch(), left = new Batch(), right = new Batch();
  wall((mat, a0, a1, y0, y1, d0, d1, turn) => back.box(mat, a0, a1, y0, y1, z + d0, z + d1, ws, turn), -x, x, [-0.5, 0.5]);
  for (const [batch, s] of [[left, -1], [right, 1]]) {
    wall((mat, a0, a1, y0, y1, d0, d1, turn) => batch.box(mat, Math.min(s * (x - d0), s * (x - d1)), Math.max(s * (x - d0), s * (x - d1)), y0, y1, a0, a1, ws, turn), -Z, Z, [-0.5, 0.5]);
    // a light strip in each back corner
    batch.box(lightPanel(0xffdfae), Math.min(s * x, s * (x - 0.035)), Math.max(s * x, s * (x - 0.035)), 0.16, h - 0.12, z, z + 0.035);
  }
  // Someone standing in the car has the camera right behind a wall (it never
  // comes closer than CAM_WALL_MIN): that wall is left out while it is.
  const walls = [back, left, right].map(() => new THREE.Group()), eye = new THREE.Vector3();
  const showWalls = (renderer, sc, camera) => {
    if (!camera.isPerspectiveCamera) return;
    g.worldToLocal(eye.setFromMatrixPosition(camera.matrixWorld));
    const near = 0.8, level = eye.y > 0 && eye.y < h, inX = Math.abs(eye.x) < X + near, inZ = eye.z > -Z - near && eye.z < Z;
    walls[0].visible = !(level && inX && eye.z < z + 0.15 && inZ);
    walls[1].visible = !(level && inZ && eye.x < -x + 0.15 && inX);
    walls[2].visible = !(level && inZ && eye.x > x - 0.15 && inX);
  };
  const parts = [b.addTo(g, 0), ...[back, left, right].map((batch, i) => batch.addTo(walls[i], 0))].flat();
  for (const m of parts) { delete m.userData.floor; m.userData.noCameraWall = true; m.onBeforeRender = showWalls; }   // seen from every floor
  g.add(...walls);
  g.userData.back = walls[0];
  // Two stops for the chase camera, never drawn. isCameraWall (play.js) takes
  // nothing under 4 m across for a ceiling and measures from the mesh's origin,
  // hence the third point far outside the car and the origin over the roof.
  const roof = new THREE.BufferGeometry(), y = -0.4;
  roof.setAttribute('position', new THREE.Float32BufferAttribute([-x, y, z, x, y, z, x, y, Z, -x, y, Z, 2, y, 2, -2, y, -2], 3));
  roof.setIndex([0, 1, 2, 0, 2, 3]);
  const under = new THREE.Mesh(roof, _undrawn);
  under.position.y = 2.7;
  // Across the entrance, and solid only from outside: the camera of a player who
  // has just stepped out stayed in the shaft, behind the wall over the door.
  const entrance = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.2, 2.6), _undrawn);
  entrance.position.set(0, 1.3, Z + 0.25);
  for (const m of [under, entrance]) { m.userData.surfaceTrim = true; g.add(m); }
  return g;
}

// A walnut plinth with a skirting and a brass line, for a machine on show
// (room builder 'plinth'). Origin on the floor, in the middle.
export function buildPlinth(w = 1.1, h = 0.45, d = 0.9) {
  const g = new THREE.Group(), b = new Batch(), s = FAMILIES.walnut_panel.scale;
  const box = (mat, grow, y0, y1) => b.box(mat, -w / 2 - grow, w / 2 + grow, y0, y1, -d / 2 - grow, d / 2 + grow, s, true);
  box(familyMaterial('walnut_panel', { tint: 0xe6d8cc }), -0.03, 0, 0.06);
  box(familyMaterial('walnut_panel'), -0.015, 0.06, h - 0.05);
  box(brass(), -0.008, h - 0.065, h - 0.05);
  box(familyMaterial('walnut_panel', { tint: 0xe6d8cc }), 0, h - 0.05, h);
  for (const m of b.addTo(g, 0)) { m.userData = {}; m.castShadow = true; }
  return g;
}

// ─── Upper floors: four 18 m rooms sharing one 36 m plate ───────────────────
const SIGN = { at: 13, w: 4.5, h: 0.55, y: 2.86 };   // above the windows, below the cove
// Which quarter each chapter slot takes; the order matches Layout.OFFICE_SLOTS.
const QUARTERS = [{ sx: -1, sz: -1 }, { sx: 1, sz: -1 }, { sx: -1, sz: 1 }, { sx: 1, sz: 1 }];

// chapterIds: the floor's chapters in slot order. Returns
//   plates   the parts of the plate that keep the plain floor and ceiling
//   covers   (x, z) => is this spot in a dressed room?
//   signSpot (slot) => where the chapter sign hangs in a dressed room, or null
//   dress    builds the dressed rooms
export function officeSurfaces(chapterIds, half) {
  const themes = QUARTERS.map((q, i) => surfaceThemeFor(chapterIds[i]));
  const plates = themes.some(Boolean)
    ? QUARTERS.filter((q, i) => !themes[i]).map((q) => ({ x: q.sx * half / 2, z: q.sz * half / 2, size: half }))
    : [{ x: 0, z: 0, size: half * 2 }];
  return {
    plates,
    covers: (x, z) => !!themes[QUARTERS.findIndex((q) => (x < 0) === (q.sx < 0) && (z < 0) === (q.sz < 0))],
    signSpot(i, wallT) {
      if (!themes[i]) return null;
      const q = QUARTERS[i];
      return { x: q.sx * SIGN.at, y: SIGN.y, z: q.sz * (half - wallT / 2 - 0.044) };
    },
    // windows: openings of the outer walls; the east wall is solid.
    dress(scene, { floor, y0, wallH, wallT, windows }) {
      QUARTERS.forEach((q, i) => {
        const theme = themes[i];
        if (!theme) return;
        const range = (s) => (s < 0 ? [-half, 0] : [0, half]);
        const [x0, x1] = range(q.sx), [z0, z1] = range(q.sz);
        const face = half - wallT / 2;
        // Neighbours along a wall get different pictures: slots 0 and 2 (or 1
        // and 3) share a side wall, 0 and 1 (or 2 and 3) a back wall.
        const k = i + (floor - 2) * 3;
        const placed = (list, s, first) => (list || []).map((d, n) => ({ ...d, at: s * d.at, v: first + n }));
        dressRoom(scene, {
          theme, zones: placeZones(theme.zones, (u, v) => [q.sx * u, q.sz * v]), y0, wallH, floor, rect: { x0, x1, z0, z1 },
          walls: [
            { axis: 'x', face: q.sz * face, into: -q.sz, from: Math.max(x0, -face), to: Math.min(x1, face), depth: wallT, openings: windows, accent: theme.accentWall === 'back', cove: true,
              decor: placed(theme.decor.back, q.sx, k), sign: { ...SIGN, at: q.sx * SIGN.at } },
            { axis: 'z', face: q.sx * face, into: -q.sx, from: Math.max(z0, -face), to: Math.min(z1, face), depth: wallT, openings: q.sx < 0 ? windows : [], accent: theme.accentWall === 'side', cove: true,
              decor: placed(theme.decor.side, q.sz, k * 2 + 1) },
          ],
          openSides: [{ axis: 'x', at: 0, into: q.sz }, { axis: 'z', at: 0, into: q.sx }],
        });
      });
    },
  };
}
