// decorationAssets.js — loads + caches the 12 Meshy-generated office props.
//
// Public API:
//   await preloadDecorations(onProgress);
//   const node = makeDecoration('desk', { width: 1.6, depth: 0.8 });
//
// Each asset is cloned per call so multiple instances can be placed in
// the scene without sharing state. If an asset failed to load, the
// helper returns null and the caller should fall back to its procedural
// builder.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const ASSET_DIR = 'play/assets/decorations/';
const CACHE_BUST = '?v=20260528j';

// Asset id → file (relative to ASSET_DIR).
const FILES = {
  desk: 'desk.glb',
  chair: 'chair.glb',
  monitor: 'monitor.glb',
  reception_desk: 'reception_desk.glb',
  door: 'door.glb',
  cabinet: 'cabinet.glb',
  elevator: 'elevator.glb',
  plant: 'plant.glb',
  table: 'table.glb',
  floor_mat: 'floor_mat.glb',
  window: 'window.glb',
  ceiling_lamp: 'ceiling_lamp.glb',
  // Round 2: replaces remaining procedural props.
  mug: 'mug.glb',
  pen_cup: 'pen_cup.glb',
  stapler: 'stapler.glb',
  paper_stack: 'paper_stack.glb',
  couch: 'couch.glb',
  bookshelf: 'bookshelf.glb',
  water_cooler: 'water_cooler.glb',
  laptop: 'laptop.glb',
  table_lamp: 'table_lamp.glb',
  hanging_plant: 'hanging_plant.glb',
  succulent: 'succulent.glb',
  // Reception floor tile — golden-frame tile pattern, intended to be
  // stretched to cover the 22×22 reception floor as a single instance.
  floor_tile: 'floor_tile.glb',
  // Furniture kit (2026-12-22, style guide look: walnut, cream stone, navy
  // leather, brass). Made in real metres, front facing +Z, standing on y = 0,
  // so makeDecoration(id) without a size already gives the size noted here
  // (width x depth x height). Finished by D:\AI\tools\prop_finish.py.
  kit_desk_exec: 'kit_desk_exec.glb',             // 1.60 x 0.80 x 0.75, drawers on the user side (+Z)
  kit_desk_standing: 'kit_desk_standing.glb',     // 1.50 x 0.75 x 1.10
  kit_chair_office: 'kit_chair_office.glb',       // 0.71 x 0.71 x 1.10
  kit_table_meeting: 'kit_table_meeting.glb',     // 2.40 x 1.10 x 0.75
  kit_armchair: 'kit_armchair.glb',               // 0.90 x 0.93 x 1.00
  kit_sofa: 'kit_sofa.glb',                       // 2.10 x 0.87 x 0.85
  kit_shelving: 'kit_shelving.glb',               // 1.60 x 0.40 x 1.80
  kit_credenza: 'kit_credenza.glb',               // 1.60 x 0.50 x 0.80
  kit_palm: 'kit_palm.glb',                       // 1.25 x 1.26 x 1.80
  kit_lamp_floor: 'kit_lamp_floor.glb',           // 1.06 x 0.45 x 1.70
  kit_coffee_station: 'kit_coffee_station.glb',   // 1.40 x 0.50 x 0.90, 1.28 with the machine
  kit_printer: 'kit_printer.glb',                 // 0.55 x 0.50 x 1.00
  // Landmark props, one per themed room (same rules as the kit above).
  lm_vault_door: 'lm_vault_door.glb',             // 2.60 x 0.60 x 2.80, flat back, stands against a wall
  lm_workbench: 'lm_workbench.glb',               // 2.00 x 0.80 x 0.90, 1.30 with anvil and tools
  lm_engine: 'lm_engine.glb',                     // 2.20 x 1.20 x 1.40, coil glows (emissive map)
  lm_server_rack: 'lm_server_rack.glb',           // 0.60 x 1.00 x 2.00
  lm_dispatch_console: 'lm_dispatch_console.glb', // 2.80 x 1.40 x 1.20, chair included, operator side +Z
  lm_guardrail_gate: 'lm_guardrail_gate.glb',     // 2.40 x 1.40 x 1.10, walk through along Z
  lm_planning_table: 'lm_planning_table.glb',     // 2.40 x 1.40 x 0.80, a little higher with the map
  lm_token_machine: 'lm_token_machine.glb',       // 0.90 x 0.70 x 1.20
};

const _cache = new Map(); // id → { gltf, bbox: THREE.Box3 }
let _loader = null;

function getLoader() {
  if (_loader) return _loader;
  _loader = new GLTFLoader();
  _loader.setMeshoptDecoder(MeshoptDecoder);
  return _loader;
}

// Per-asset material corrections applied once at load (every instance and
// every floor inherits them).
//  floor_tile: its roughness map has near-mirror patches, so each ceiling
//  point light showed as a hard white spot on the floor, plus one under the
//  player (ch01 playtest, 2026-12-21). A flat 0.55 keeps the marble sheen
//  without the hot spots.
//  bookshelf: the generated texture painted the sides, top and back pale grey,
//  like concrete. Repaint the greys as dark wood; the coloured books stay.
//  laptop: the generated lid carries a real company's logo (pale blue); paint it
//  the colour of the lid. The game is sold: no real brands.
//  monitor: pale specks on the black screen, painted out.
//  couch: white (chrome) texels bleed onto the leather as smears, on a base so
//  dark it read as black marble. Paint them leather and lift the colour.
//  (ch02/ch03 playtest, 2026-12-22)
function repaintTexture(tex, eachPixel) {
  const img = tex?.image;
  if (!img?.width) return tex;
  const c = document.createElement('canvas');
  c.width = img.width; c.height = img.height;
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, c.width, c.height);
  const d = data.data;
  for (let i = 0; i < d.length; i += 4) {
    const max = Math.max(d[i], d[i + 1], d[i + 2]), min = Math.min(d[i], d[i + 1], d[i + 2]);
    eachPixel(d, i, max, max ? (max - min) / max : 0);
  }
  ctx.putImageData(data, 0, 0);
  const out = new THREE.CanvasTexture(c);
  out.flipY = tex.flipY; out.colorSpace = tex.colorSpace;
  out.wrapS = tex.wrapS; out.wrapT = tex.wrapT; out.anisotropy = tex.anisotropy;
  return out;
}
const REPAINT = {
  bookshelf: (d, i, max, sat) => {
    if (max <= 70 || sat >= 0.22) return;
    const l = max / 255;
    d[i] = 60 + l * 55; d[i + 1] = 34 + l * 34; d[i + 2] = 24 + l * 22;
  },
  laptop: (d, i, max, sat) => {
    if (max > 110 && sat > 0.1 && d[i + 2] === max) { d[i] = 233; d[i + 1] = 238; d[i + 2] = 248; }
  },
  monitor: (d, i, max) => {
    if (max > 60) { d[i] = 26; d[i + 1] = 29; d[i + 2] = 35; }
  },
  couch: (d, i, max, sat) => {
    if (max <= 80 && sat >= 0.3) return;
    d[i] = 70; d[i + 1] = 38; d[i + 2] = 29;
  },
};

function fixMaterials(id, root) {
  if (REPAINT[id]) {
    root.traverse((o) => {
      if (!o.isMesh || !o.material) return;
      for (const m of [].concat(o.material)) {
        try { if (m.map) m.map = repaintTexture(m.map, REPAINT[id]); }
        catch (e) { console.warn(`[decorationAssets] ${id} repaint skipped`, e); }
        if (id === 'couch') { m.roughness = 0.9; m.envMapIntensity = 0.3; m.color.setScalar(3.2); }
        m.needsUpdate = true;
      }
    });
    return;
  }
  if (id !== 'floor_tile') return;
  root.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    for (const m of [].concat(o.material)) {
      m.roughnessMap = null;
      m.roughness = 0.55;
      m.needsUpdate = true;
    }
  });
}

// Code waiting for one asset (whenDecoration): id -> callbacks.
const _waiting = new Map();
let _preloading = false;
function loadOne(id, retryOnError = true) {
  return _fetchOne(id, retryOnError).then((entry) => {
    for (const done of _waiting.get(id) || []) done(!!entry);
    _waiting.delete(id);
    return entry;
  });
}
// Resolves true once the asset can be cloned, false if it can't be loaded.
// Furniture that is not in ESSENTIAL_IDS is placed through this, so it never
// holds up the start of the game (roomsLoader.js, play.js loadFloor).
export function whenDecoration(id) {
  if (_cache.has(id)) return Promise.resolve(true);
  if (!FILES[id]) return Promise.resolve(false);
  const queued = _preloading || _waiting.has(id);   // its download is already on the way
  const p = new Promise((resolve) => _waiting.set(id, [...(_waiting.get(id) || []), resolve]));
  if (!queued) loadOne(id);
  return p;
}

function _fetchOne(id, retryOnError = true) {
  return new Promise((resolve) => {
    const url = ASSET_DIR + FILES[id] + CACHE_BUST;
    // 12 s — decorations are 150–1300 KB each; 30 s was Meshy-era
    // pessimism. If a connection truly stalls past this we give up
    // (a single retry path catches the transient case).
    const timer = setTimeout(() => {
      console.warn(`[decorationAssets] ${id} timeout — skipping`);
      resolve(null);
    }, 12000);
    getLoader().load(
      url,
      (gltf) => {
        clearTimeout(timer);
        fixMaterials(id, gltf.scene);
        const bbox = new THREE.Box3().setFromObject(gltf.scene);
        _cache.set(id, { gltf, bbox });
        resolve({ gltf, bbox });
      },
      undefined,
      (err) => {
        clearTimeout(timer);
        if (retryOnError) {
          // Transient failures (chunked response interrupted, etc.) are
          // common on mobile Tailscale; one retry catches them cheaply.
          _fetchOne(id, false).then(resolve);
        } else {
          console.warn(`[decorationAssets] ${id} failed:`, err?.message || err);
          resolve(null);
        }
      },
    );
  });
}

// Run a list of async tasks with a fixed concurrency cap. Browsers limit
// connections per origin (Chrome ≈ 6), so firing 24 in parallel just
// queues 18 behind the first 6 — and a stalled fetch blocks the rest.
// Bounded concurrency keeps the pipeline saturated without queueing.
async function _runPool(items, concurrency, worker) {
  let i = 0;
  const lanes = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (i < items.length) {
      const idx = i++;
      await worker(items[idx], idx);
    }
  });
  await Promise.all(lanes);
}

// First-floor essentials — anything visible in reception/atrium during
// the first second of the world. We block start() on these; everything
// else streams in the background after start() returns and the player
// is already moving.
const ESSENTIAL_IDS = [
  'desk', 'chair', 'reception_desk', 'table', 'plant', 'door',
  'monitor', 'floor_tile', 'window',
  // kit_sofa: the lobby's sofas are in view at spawn. The rest of the kit
  // streams in later and is placed when it arrives (whenDecoration).
  'kit_sofa',
  // couch: the library's; streaming it late left the procedural brown box
  // for the whole session.
  'couch',
  // bookshelf: its collider is sized from the GLB (play.js BUILDER_FOOTPRINTS),
  // so it must be loaded before any floor is built, or the procedural 2.2 m
  // shelf and the GLB-sized collider disagree.
  'bookshelf',
];

// Two-phase preload: ESSENTIALS block, the REST stream in the background.
// onProgress reports overall (loaded, total) including both phases — so
// the loading overlay shrinks to the fraction of essentials being blocked,
// and the rest of the bar progresses while the player walks around.
export async function preloadDecorations(onProgress) {
  const ids = Object.keys(FILES);
  const essentials = ids.filter(id => ESSENTIAL_IDS.includes(id));
  const rest = ids.filter(id => !ESSENTIAL_IDS.includes(id));
  const total = ids.length;
  let loaded = 0;
  const tick = () => { loaded += 1; onProgress?.(loaded, total); };

  _preloading = true;
  // Phase 1: blocking essentials at concurrency 4 (a couple of slow ones
  // can't stall the whole lane).
  await _runPool(essentials, 4, async (id) => { await loadOne(id); tick(); });

  // Phase 2: rest stream in background — start() does NOT await this.
  // Callers (makeDecoration) gracefully fall back to procedural for any
  // decoration not yet in cache, so an item arriving 2 s into play is
  // simply used the next time it's instanced (e.g. couches in the
  // library lounge or props on upper floors loaded by elevator).
  _runPool(rest, 4, async (id) => { await loadOne(id); tick(); })
    .catch((e) => console.warn('[decorationAssets] background preload error:', e))
    .finally(() => {
      _preloading = false;
      for (const id of [..._waiting.keys()]) loadOne(id);   // failed before anyone waited: one more try
    });

  return _cache.size;
}

// Clone the cached scene tree (decorations are non-skinned so a plain
// SkeletonUtils-free deep clone is fine).
// The furniture kit and the landmark props share one material per model: there
// are dozens of each and nothing tints a single piece.
const isKit = (id) => /^(kit|lm)_/.test(id);
function cloneScene(scene, shareMaterials) {
  const clone = scene.clone(true);
  clone.traverse((obj) => {
    if (obj.isMesh) {
      // Cast/receive shadows by default for nicer integration with the
      // existing scene lights.
      obj.castShadow = true;
      obj.receiveShadow = true;
      // Clone the material so per-instance tweaks (emissive etc) don't
      // leak across instances.
      if (obj.material && !shareMaterials) obj.material = obj.material.clone();
    }
  });
  return clone;
}

// Returns true if the asset has been loaded and is ready to clone.
export function hasDecoration(id) {
  return _cache.has(id);
}

// Build a positioned + scaled instance.
//
// opts:
//   width, depth, height — any subset. The instance is uniformly scaled
//     so that the most restrictive specified axis fits its target.
//   stretch — when true, each specified axis is scaled INDEPENDENTLY
//     (non-uniform scale) so the bbox matches the target dimensions
//     exactly. Useful when the source asset's natural proportions
//     don't match the scene slot — e.g. a squarish desk that needs
//     to span a wide reception counter. Distorts the model.
//   yOffset — vertical translation after scale (e.g. plant pots should
//     sit on the floor at y=0, so yOffset = 0).
//   rotationY — applied after scaling (so it works regardless of the
//     auto-scale).
//
// Returns a THREE.Group containing the scaled mesh, or null if the
// asset isn't cached (caller falls back to procedural).
// Footprint (x = width, z = depth, before the caller's rotY) that
// makeDecoration(id, opts) gives, using the same scale rule. Colliders use
// it so they match what is drawn; null until the GLB is preloaded.
export function decorationFootprint(id, opts = {}) {
  const entry = _cache.get(id);
  if (!entry) return null;
  const size = new THREE.Vector3();
  entry.bbox.getSize(size);
  const want = (name, axis) => {
    const t = opts[name];
    if (typeof t !== 'number' || t <= 0) return Infinity;
    return t / Math.max(size[axis], 1e-6);
  };
  const sX = want('width', 'x'), sY = want('height', 'y'), sZ = want('depth', 'z');
  if (opts.stretch) {
    const specified = [sX, sY, sZ].filter(s => isFinite(s));
    const fb = specified.length ? Math.max(...specified) : 1;
    return { w: size.x * (isFinite(sX) ? sX : fb), d: size.z * (isFinite(sZ) ? sZ : fb) };
  }
  const u = Math.min(sX, sY, sZ);
  const k = isFinite(u) ? u : 1;
  return { w: size.x * k, d: size.z * k };
}

// What stops the player for a kit piece or a landmark prop, in metres before
// rotY; null for anything else, or while the model isn't loaded (nothing is
// drawn then). A palm stops you at its pot, a chair at its seat, so a chair
// tucked in at a desk never traps anyone. The guardrail gate is an exhibit: two
// glass sides and paddles that are modelled closed, as [x, z, w, d] boxes.
const KIT_PARTS = { lm_guardrail_gate: [[-1.05, 0, 0.3, 1.4], [1.05, 0, 0.3, 1.4], [0, 0, 1.8, 0.3]] };
export const kitParts = (id) => KIT_PARTS[id] || null;
const KIT_SOLID = { kit_palm: { w: 0.55, d: 0.55 }, kit_chair_office: { w: 0.5, d: 0.5 } };
export function kitCollider(id, opts = {}) {
  if (!isKit(id)) return null;
  const f = decorationFootprint(id, opts);
  return f && (KIT_SOLID[id] || f);
}

export function makeDecoration(id, opts = {}) {
  const entry = _cache.get(id);
  if (!entry) return null;

  const inst = cloneScene(entry.gltf.scene, isKit(id));

  // Compute fresh bbox from this clone (cached bbox is from the
  // unscaled scene root, but we want to be defensive in case the
  // clone changed anything).
  const bbox = new THREE.Box3().setFromObject(inst);
  const size = new THREE.Vector3();
  bbox.getSize(size);

  // Compute scale. Uniform unless `stretch` requested.
  const want = (name, axis) => {
    const t = opts[name];
    if (typeof t !== 'number' || t <= 0) return Infinity;
    return t / Math.max(size[axis], 1e-6);
  };
  const sX = want('width', 'x'), sY = want('height', 'y'), sZ = want('depth', 'z');
  let scaleX, scaleY, scaleZ;
  if (opts.stretch) {
    // Non-uniform: any axis with no target falls through to a sensible
    // default — use the MAX scale of the specified axes so the whole
    // model grows together if some axes are constrained and others aren't.
    const specified = [sX, sY, sZ].filter(s => isFinite(s));
    const fallback = specified.length ? Math.max(...specified) : 1;
    scaleX = isFinite(sX) ? sX : fallback;
    scaleY = isFinite(sY) ? sY : fallback;
    scaleZ = isFinite(sZ) ? sZ : fallback;
  } else {
    const uniform = Math.min(sX, sY, sZ);
    scaleX = scaleY = scaleZ = isFinite(uniform) ? uniform : 1;
  }

  // Apply scale on a wrapper group so the caller can still position via
  // .position / .rotation on the returned group itself.
  const root = new THREE.Group();
  inst.scale.set(scaleX, scaleY, scaleZ);

  // Re-measure after scaling, then translate so the bottom-center of the
  // bbox sits at the group's origin. This makes the existing builder
  // call-sites (which assume the returned group's origin is at the
  // floor) work without modification.
  inst.updateMatrixWorld(true);
  const scaledBox = new THREE.Box3().setFromObject(inst);
  const c = new THREE.Vector3();
  scaledBox.getCenter(c);
  inst.position.x -= c.x;
  inst.position.z -= c.z;
  inst.position.y -= scaledBox.min.y;

  if (typeof opts.yOffset === 'number') inst.position.y += opts.yOffset;

  root.add(inst);
  if (typeof opts.rotationY === 'number') root.rotation.y = opts.rotationY;
  root.userData.decorationId = id;
  return root;
}
