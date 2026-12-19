// posture.mjs — does each character stand and move like a person?
//
// Loads every rigged character through the game's own
// play/characters/gltfCharacter.js (same idle pose solve, same clip
// handling, same manifest overrides), skins its mesh on the CPU and
// measures it. No browser, no GPU.
//
//   node scripts/audit/posture.mjs                    # audit (run-all.sh)
//   node scripts/audit/posture.mjs --id <assetId>     # full report for one character, enforced or not
//   node scripts/audit/posture.mjs --tune <assetId>   # search the idlePose that measures best; prints JSON
//
// Characters whose manifest entry has `"postureAudit": true` are enforced
// (every failed check is a FAIL row). The others are listed in one NOTE
// row until they are re-rigged and tuned — the one-by-one workflow in
// scripts/audit/README.md ("Posture").
//
// Checks (lengths are fractions of the character's height H):
//   P.1 standing  arm hang 6–24° out from vertical, elbow bend 8–35°,
//                 a visible gap between elbow and torso (0.8–5 % H),
//                 hands beside the thighs (not in front/behind > 6 % H,
//                 within 5 % H of the body), left/right symmetric,
//                 shoulders level, head over hips, feet on the floor,
//                 feet 6–22 % H apart.
//   P.2 fingers   finger bones present; in the idle every finger rests in a
//                 gentle fold like a relaxed standing hand (Gemini reference,
//                 D:\AI\characters\_reference\relaxed_hand.jpeg): knuckle
//                 (MCP) 15–50°, middle joint (PIP) 25–55°, tip joint (DIP)
//                 8–35°, 60–125° in all, the little finger folded at least
//                 as much as the index (the resting cascade), and the
//                 VISIBLE curl of the skinned mesh (back of the hand to the
//                 fingertips) 35–90° — the v3 rig's 26° read as straight
//                 fingers in the game. In every frame of every other clip the
//                 fingers stay folded (visible curl ≥ 30°): only a clip
//                 named grab/reach/pick/point may straighten them.
//   P.3 walk      arms swing opposite to the legs, swing 5–35 % H,
//                 elbows never past 75°, upright, feet reach the floor.
//   P.4 no fusing in EVERY frame of EVERY clip the character has (idle,
//                 walk, run, ...): no arm/hand vertex inside the torso,
//                 head or legs, no shin/foot inside the other leg (no
//                 vertex past 15 mm, at most 3 past 8 mm). A manifest
//                 "armpitAllowance" (0–0.85) lets the upper arm (not the forearm)
//                 touch the torso only (broad bodies: see ARMPIT below).

import { register } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

process.removeAllListeners('warning');   // keep the audit output clean (module.register deprecation notice)
register('./lib/three-hooks.mjs', import.meta.url);
globalThis.window ??= globalThis;   // gltfCharacter.js expects a browser window
window.__gltfCharVersionLogged = true;   // ...and logs its version there once: not needed here
const THREE = await import('three');
const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
const { MeshoptDecoder } = await import('three/addons/libs/meshopt_decoder.module.js');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const { makeGltfCharacter } = await import(pathToFileURL(path.join(ROOT, 'play', 'characters', 'gltfCharacter.js')).href);

const CHAR_DIR = path.join(ROOT, 'play', 'assets', 'characters');
const manifest = JSON.parse(fs.readFileSync(path.join(CHAR_DIR, 'manifest.json'), 'utf8'));
const args = process.argv.slice(2);
const argVal = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };

// ── loading ─────────────────────────────────────────────────────────

// Textures need a DOM to decode and nothing here looks at colour: drop them.
function stripTextures(buf) {
  const jsonLen = buf.readUInt32LE(12);
  const j = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
  delete j.images; delete j.textures; delete j.samplers;
  for (const m of j.materials || []) {
    const p = m.pbrMetallicRoughness || {};
    delete p.baseColorTexture; delete p.metallicRoughnessTexture;
    delete m.normalTexture; delete m.occlusionTexture; delete m.emissiveTexture;
    delete m.extensions;
  }
  let js = Buffer.from(JSON.stringify(j), 'utf8');
  js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 0x20)]);
  const rest = buf.subarray(20 + jsonLen);
  const head = Buffer.alloc(20);
  head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4);
  head.writeUInt32LE(20 + js.length + rest.length, 8);
  head.writeUInt32LE(js.length, 12); head.writeUInt32LE(0x4e4f534a, 16);
  const out = Buffer.concat([head, js, rest]);
  return out.buffer.slice(out.byteOffset, out.byteOffset + out.length);
}

const gltfLoader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
async function loadGlb(file) {
  await MeshoptDecoder.ready;
  const buf = stripTextures(fs.readFileSync(path.join(CHAR_DIR, file)));
  return new Promise((res, rej) => gltfLoader.parse(buf, '', res, rej));
}

const _gltfCache = new Map();
async function resolvedAsset(entry) {
  if (_gltfCache.has(entry.file + '|' + entry.id)) return _gltfCache.get(entry.file + '|' + entry.id);
  const g = await loadGlb(entry.file);
  const gltf = { scene: g.scene, animations: [...(g.animations || [])] };
  for (const f of entry.extraAnimations || []) {
    if (!fs.existsSync(path.join(CHAR_DIR, f))) continue;
    gltf.animations.push(...((await loadGlb(f)).animations || []));
  }
  _gltfCache.set(entry.file + '|' + entry.id, gltf);
  return gltf;
}

function fakeLoader(entry, gltf) {
  const aliases = manifest._boneAliases || {};
  return {
    getResolved: () => gltf,
    entryFor: () => entry,
    resolveBone: (sk, sem) => { for (const n of aliases[sem] || []) { const b = sk.getBoneByName(n); if (b) return b; } return null; },
    getAnimationClip: () => null,
  };
}

function build(entry, gltf, idlePose, walkArmSpread, outfit = null) {
  const e = { ...entry };
  delete e.textureOverride; delete e.textureVariants; delete e.statureVary;
  if (idlePose) e.idlePose = idlePose;
  if (walkArmSpread !== undefined && walkArmSpread !== null) e.walkArmSpread = walkArmSpread;
  const group = makeGltfCharacter({ _gltfAsset: e.id, _id: 'posture-audit', outfit }, fakeLoader(e, gltf));
  group.updateMatrixWorld(true);
  return group;
}

// ── geometry helpers ────────────────────────────────────────────────

function regionOf(boneName) {
  const n = boneName.toLowerCase().replace(/^mixamorig:/, '');
  const side = n.startsWith('left') ? 'L' : n.startsWith('right') ? 'R' : '';
  let r;
  if (n.includes('hand')) r = 'hand';
  else if (n.includes('forearm')) r = 'forearm';
  else if (n.includes('shoulder')) r = 'torso';
  else if (n.includes('arm')) r = 'upperarm';
  else if (n.includes('upleg')) r = 'thigh';
  else if (n.includes('foot') || n.includes('toe')) r = 'foot';
  else if (n.includes('leg')) r = 'shin';
  else if (n.includes('head')) r = 'head';
  else if (n.startsWith('skirt')) r = 'skirt';
  else r = 'torso';
  return side && r !== 'torso' && r !== 'head' ? r + side : r;
}

// Per-vertex: region of the dominant bone, and that bone's weight.
function classify(group) {
  const meshes = [];
  // only what renders: layered characters hide other outfits' garments and the skin under the worn one
  const shown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  group.traverse((o) => { if (o.isSkinnedMesh && shown(o)) meshes.push(o); });
  const info = meshes.map((m) => {
    const g = m.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, n = g.attributes.position.count;
    const region = new Array(n), domW = new Float32Array(n), bone = new Array(n);
    for (let i = 0; i < n; i++) {
      let best = 0, bw = -1;
      for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; best = si.getComponent(i, k); } }
      region[i] = regionOf(m.skeleton.bones[best].name); domW[i] = bw; bone[i] = m.skeleton.bones[best].name;
    }
    return { mesh: m, region, domW, n, bone };
  });
  return info;
}

// Skinned world positions + area-weighted normals for the current pose.
function pose(info) {
  const v = new THREE.Vector3();
  const out = [];
  for (const { mesh, region, domW, n } of info) {
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      mesh.getVertexPosition(i, v); v.applyMatrix4(mesh.matrixWorld);
      pos[i * 3] = v.x; pos[i * 3 + 1] = v.y; pos[i * 3 + 2] = v.z;
    }
    const nor = new Float32Array(n * 3);
    const idx = mesh.geometry.index;
    const tri = idx ? idx.count / 3 : n / 3;
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    for (let t = 0; t < tri; t++) {
      const i0 = idx ? idx.getX(t * 3) : t * 3, i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1, i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
      a.fromArray(pos, i0 * 3); b.fromArray(pos, i1 * 3); c.fromArray(pos, i2 * 3);
      const f = b.sub(a).cross(c.sub(a));
      for (const i of [i0, i1, i2]) { nor[i * 3] += f.x; nor[i * 3 + 1] += f.y; nor[i * 3 + 2] += f.z; }
    }
    // vertices split at UV seams share a position: give them a common normal
    const key = new Map();
    for (let i = 0; i < n; i++) {
      const k = `${Math.round(pos[i * 3] * 2000)},${Math.round(pos[i * 3 + 1] * 2000)},${Math.round(pos[i * 3 + 2] * 2000)}`;
      const s = key.get(k);
      if (s) { s.push(i); } else key.set(k, [i]);
    }
    for (const list of key.values()) {
      if (list.length < 2) continue;
      let x = 0, y = 0, z = 0;
      for (const i of list) { x += nor[i * 3]; y += nor[i * 3 + 1]; z += nor[i * 3 + 2]; }
      for (const i of list) { nor[i * 3] = x; nor[i * 3 + 1] = y; nor[i * 3 + 2] = z; }
    }
    for (let i = 0; i < n; i++) {
      const l = Math.hypot(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]) || 1;
      nor[i * 3] /= l; nor[i * 3 + 1] /= l; nor[i * 3 + 2] /= l;
    }
    out.push({ pos, nor, region, domW, n, idx, tri });
  }
  return out;
}

function pointsOf(posed, test) {
  const pts = [];
  for (const m of posed) for (let i = 0; i < m.n; i++) if (test(m.region[i], m.domW[i], i, m)) pts.push([m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2], m.nor[i * 3], m.nor[i * 3 + 1], m.nor[i * 3 + 2], m.region[i]]);
  return pts;
}

class Grid {
  constructor(pts, cell = 0.04) {
    this.cell = cell; this.map = new Map();
    for (const p of pts) {
      const k = this.key(p[0], p[1], p[2]);
      (this.map.get(k) || this.map.set(k, []).get(k)).push(p);
    }
  }
  key(x, y, z) { return `${Math.floor(x / this.cell)},${Math.floor(y / this.cell)},${Math.floor(z / this.cell)}`; }
  nearest(x, y, z) {
    const cx = Math.floor(x / this.cell), cy = Math.floor(y / this.cell), cz = Math.floor(z / this.cell);
    let best = null, bd = Infinity;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
      const l = this.map.get(`${cx + i},${cy + j},${cz + k}`);
      if (!l) continue;
      for (const p of l) { const d = (p[0] - x) ** 2 + (p[1] - y) ** 2 + (p[2] - z) ** 2; if (d < bd) { bd = d; best = p; } }
    }
    return best ? [best, Math.sqrt(bd)] : [null, Infinity];
  }
}

const wp = (bone) => bone.getWorldPosition(new THREE.Vector3());
const deg = (r) => r * 180 / Math.PI;

function bandMinDist(A, B, y, half) {
  const a = A.filter((p) => Math.abs(p[1] - y) < half), b = B.filter((p) => Math.abs(p[1] - y) < half);
  let best = Infinity;
  for (const p of a) for (const q of b) { const d = Math.hypot(p[0] - q[0], p[2] - q[2]); if (d < best) best = d; }
  return best;
}

// ── measurements ────────────────────────────────────────────────────

function settle(gc, motion, seconds = 2) {
  gc.setMotion(motion);
  const steps = Math.ceil(seconds / 0.05);
  for (let i = 0; i < steps; i++) gc.update(0.05);
}

function standing(group, info) {
  const gc = group.userData.gltfChar, sk = gc.skeleton;
  settle(gc, 'idle');
  group.updateMatrixWorld(true);
  const posed = pose(info);
  const all = pointsOf(posed, () => true);
  const H = Math.max(...all.map((p) => p[1])) - Math.min(...all.map((p) => p[1]));
  const B = (n) => sk.getBoneByName(n);
  const torso = pointsOf(posed, (r) => r === 'torso');
  const m = { H };
  for (const S of ['L', 'R']) {
    const side = S === 'L' ? 'Left' : 'Right';
    const sh = wp(B(side + 'Arm')), el = wp(B(side + 'ForeArm')), wr = wp(B(side + 'Hand'));
    const up = el.clone().sub(sh).normalize(), fo = wr.clone().sub(el).normalize();
    m['armHang' + S] = deg(up.angleTo(new THREE.Vector3(0, -1, 0)));
    m['elbowBend' + S] = deg(up.angleTo(fo));
    const arm = pointsOf(posed, (r) => r === 'upperarm' + S || r === 'forearm' + S);
    m['elbowGap' + S] = bandMinDist(arm, torso, el.y, 0.02 * H) / H;
    const hand = pointsOf(posed, (r) => r === 'hand' + S);
    const hc = hand.reduce((a, p) => [a[0] + p[0] / hand.length, a[1] + p[1] / hand.length, a[2] + p[2] / hand.length], [0, 0, 0]);
    const thigh = pointsOf(posed, (r) => r === 'thigh' + S);
    const body = thigh.concat(torso);
    m['handGap' + S] = bandMinDist(hand, body, hc[1], 0.03 * H) / H;
    const tb = thigh.filter((p) => Math.abs(p[1] - hc[1]) < 0.04 * H);
    const tz = tb.length ? tb.reduce((a, p) => a + p[2], 0) / tb.length : hc[2];
    m['handFwd' + S] = (hc[2] - tz) / H;
    m['shoulderY' + S] = sh.y; m['wristY' + S] = wr.y;
    m['foot' + S] = wp(B(side + 'Foot'));
    m['fingers' + S] = fingerPose(sk, info, side);
  }
  const head = wp(B('Head') || B('head')), hips = wp(B('Hips'));
  m.headOverHips = Math.hypot(head.x - hips.x, head.z - hips.z) / H;
  m.footMinY = Math.min(...pointsOf(posed, (r) => r.startsWith('foot')).map((p) => p[1]));
  m.footApart = Math.abs(m.footL.x - m.footR.x) / H;
  return m;
}

function standingChecks(m) {
  const rows = [];
  const chk = (name, val, lo, hi, fmt = (x) => x.toFixed(1)) => rows.push({ name, ok: val >= lo && val <= hi, val, lo, hi, txt: `${fmt(val)} (want ${fmt(lo)}–${fmt(hi)})` });
  const pc = (x) => (x * 100).toFixed(1) + '%';
  for (const S of ['L', 'R']) {
    chk(`arm hang ${S} (deg)`, m['armHang' + S], 6, 24);
    chk(`elbow bend ${S} (deg)`, m['elbowBend' + S], 8, 35);
    chk(`elbow-torso gap ${S}`, m['elbowGap' + S], 0.008, 0.05, pc);
    chk(`hand-body gap ${S}`, m['handGap' + S], 0.0, 0.05, pc);
    chk(`hand fwd/back of thigh ${S}`, m['handFwd' + S], -0.06, 0.06, pc);
  }
  chk('elbow gap L/R difference', Math.abs(m.elbowGapL - m.elbowGapR), 0, 0.012, pc);
  chk('wrist height L/R difference', Math.abs(m.wristYL - m.wristYR) / m.H, 0, 0.012, pc);
  chk('shoulders level', Math.abs(m.shoulderYL - m.shoulderYR) / m.H, 0, 0.01, pc);
  chk('head over hips', m.headOverHips, 0, 0.035, pc);
  chk('feet on floor (m)', m.footMinY, -0.015, 0.03, (x) => x.toFixed(3));
  chk('feet apart', m.footApart, 0.06, 0.22, pc);
  return rows;
}

const FINGERS = ['Index', 'Middle', 'Ring', 'Pinky'];
const GRAB_CLIP = /grab|reach|pick|point/i;

// Per finger: bone angles at the three joints, and the VISIBLE curl —
// angle between the back of the hand (wrist → knuckle) and knuckle →
// centroid of the skinned fingertip vertices. The bones can be bent while
// the mesh barely follows (weights), so the mesh is what is judged.
function fingerPose(sk, info, side) {
  const B = (n) => sk.getBoneByName(n);
  const wr = wp(B(side + 'Hand'));
  const out = [];
  for (const f of FINGERS) {
    const b1 = B(`${side}Hand${f}1`), b2 = B(`${side}Hand${f}2`), b3 = B(`${side}Hand${f}3`);
    if (!b1 || !b2 || !b3) continue;
    const p1 = wp(b1), p2 = wp(b2), p3 = wp(b3);
    const d0 = p1.clone().sub(wr).normalize(), d1 = p2.clone().sub(p1).normalize(), d2 = p3.clone().sub(p2).normalize();
    // the last joint has no child: its own rotation relative to the middle one bends it like the others
    const dip = deg(b2.getWorldQuaternion(new THREE.Quaternion()).angleTo(b3.getWorldQuaternion(new THREE.Quaternion())));
    const mcp = deg(d0.angleTo(d1)), pip = deg(d1.angleTo(d2));
    const tip = new THREE.Vector3(); let n = 0;
    const v = new THREE.Vector3();
    for (const { mesh, bone, domW, n: cnt } of info) for (let i = 0; i < cnt; i++) {
      if (bone[i] !== `${side}Hand${f}3` || domW[i] < 0.5) continue;
      mesh.getVertexPosition(i, v); v.applyMatrix4(mesh.matrixWorld); tip.add(v); n++;
    }
    const visible = n ? deg(d0.angleTo(tip.divideScalar(n).sub(p1).normalize())) : NaN;
    out.push({ f, mcp, pip, dip, total: mcp + pip + dip, visible, tipVerts: n });
  }
  return out;
}

function fingerChecks(m) {
  const rows = [];
  for (const S of ['L', 'R']) {
    const c = m['fingers' + S];
    if (!c.length) { rows.push({ name: `finger bones ${S}`, ok: false, txt: 'none — fingers are frozen in the modelled shape' }); continue; }
    const j = (k, lo, hi) => rows.push({ name: `finger ${k} ${S} (deg)`, ok: c.every((x) => x[k] >= lo && x[k] <= hi),
      txt: `${c.map((x) => x[k].toFixed(0)).join('/')} (want each ${lo}–${hi}, index→little)` });
    j('mcp', 15, 50); j('pip', 25, 55); j('dip', 8, 35); j('total', 60, 125);
    const idx = c.find((x) => x.f === 'Index'), lit = c.find((x) => x.f === 'Pinky');
    if (idx && lit) rows.push({ name: `finger cascade ${S}`, ok: lit.total >= idx.total - 3,
      txt: `little ${lit.total.toFixed(0)}° vs index ${idx.total.toFixed(0)}° (want little ≥ index)` });
    const vis = c.filter((x) => !Number.isNaN(x.visible));
    rows.push({ name: `finger visible curl ${S} (deg)`, ok: vis.length === c.length && vis.every((x) => x.visible >= 35 && x.visible <= 90),
      txt: vis.length === c.length ? `${c.map((x) => x.visible.toFixed(0)).join('/')} (want each 35–90; mesh, not bones)` : 'no skinned fingertip vertices: the fingers do not follow their bones' });
  }
  return rows;
}

// Every frame of every clip (except grab/reach clips): fingers never straighten.
function fingerMotionChecks(group, info) {
  const gc = group.userData.gltfChar, sk = gc.skeleton;
  const rows = [];
  for (const motion of Object.keys(gc.actions)) {
    const act = gc.actions[motion];
    const clipName = act.getClip().name || motion;
    if (GRAB_CLIP.test(clipName) || GRAB_CLIP.test(motion)) { rows.push({ name: `fingers during ${motion}`, ok: true, txt: 'grab/reach clip: may straighten' }); continue; }
    settle(gc, motion, 0.6);
    const dur = act.getClip().duration, N = 8;
    let worst = { v: Infinity, f: -1, where: '' };
    for (let k = 0; k < N; k++) {
      if (k) gc.update(dur / N);
      group.updateMatrixWorld(true);
      for (const side of ['Left', 'Right']) for (const x of fingerPose(sk, info, side)) {
        if (x.visible < worst.v) worst = { v: x.visible, f: k, where: `${side} ${x.f}` };
      }
    }
    rows.push({ name: `fingers during ${motion}`, ok: worst.v >= 30,
      txt: `least folded ${worst.v.toFixed(0)}° (${worst.where}, frame ${worst.f}/${N}; want ≥ 30)` });
  }
  return rows;
}

function walkChecks(group, info, H) {
  const gc = group.userData.gltfChar, sk = gc.skeleton;
  if (!gc.actions.walk) return [{ name: 'walk clip', ok: false, txt: 'missing' }];
  settle(gc, 'walk', 0.6);
  const dur = gc.actions.walk.getClip().duration, N = 24;
  const hz = [], fz = [], bends = [], upr = [], footY = [];
  for (let i = 0; i < N; i++) {
    gc.update(dur / N); group.updateMatrixWorld(true);
    const hand = wp(sk.getBoneByName('LeftHand')), foot = wp(sk.getBoneByName('LeftFoot'));
    const sh = wp(sk.getBoneByName('LeftArm')), el = wp(sk.getBoneByName('LeftForeArm'));
    hz.push(hand.z); fz.push(foot.z);
    bends.push(deg(el.clone().sub(sh).angleTo(hand.clone().sub(el))));
    const head = wp(sk.getBoneByName('Head') || sk.getBoneByName('head')), hips = wp(sk.getBoneByName('Hips'));
    upr.push(Math.hypot(head.x - hips.x, head.z - hips.z) / H);
    if (i % 4 === 0) footY.push(Math.min(...pointsOf(pose(info), (r) => r.startsWith('foot')).map((p) => p[1])));
  }
  const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
  const mh = mean(hz), mf = mean(fz);
  let num = 0, da = 0, db = 0;
  for (let i = 0; i < N; i++) { num += (hz[i] - mh) * (fz[i] - mf); da += (hz[i] - mh) ** 2; db += (fz[i] - mf) ** 2; }
  const corr = num / Math.sqrt(da * db || 1);
  const swing = (Math.max(...hz) - Math.min(...hz)) / H;
  return [
    { name: 'arm swings opposite the leg', ok: corr < -0.3, txt: `correlation ${corr.toFixed(2)} (want < -0.30)` },
    { name: 'arm swing size', ok: swing >= 0.05 && swing <= 0.35, txt: `${(swing * 100).toFixed(1)}% H (want 5–35%)` },
    { name: 'elbow bend while walking (deg)', ok: Math.max(...bends) <= 75, txt: `max ${Math.max(...bends).toFixed(0)} (want ≤ 75)` },
    { name: 'upright while walking', ok: mean(upr) <= 0.05, txt: `${(mean(upr) * 100).toFixed(1)}% H (want ≤ 5%)` },
    { name: 'feet reach the floor while walking (m)', ok: Math.min(...footY) >= -0.02 && Math.min(...footY) <= 0.03, txt: `lowest ${Math.min(...footY).toFixed(3)} (want -0.020–0.030)` },
  ];
}

// P.4: limbs never inside the body, every frame of every clip.
// A vertex more than 8 mm inside counts; a frame fails with any vertex past 15 mm or more than 3 past 8 mm
// (a few shallow ones are the nearest-vertex test's noise on coarse meshes).
const PEN_DEPTH = 0.008, PEN_COUNT = 3, PEN_HARD = 0.015;
// Triangle crossings (the stricter test from the rigging research): surfaces of two body parts actually passing
// through each other, which also works for thin open cloth such as skirts where "inside" has no meaning.
const CROSS_COUNT = 4;          // more crossing triangle pairs than this in one frame fails
// Armpit allowance (manifest "armpitAllowance", 0–0.85): for a broad source body whose armpit and chest side overlap the
// lowered arm (owner's choice for the hero, 2026-12-18: keep the real body width rather than slim it). The upper arm
// may touch the TORSO within this fraction of its own length from the shoulder joint. Nothing else is exempt: the
// forearm, the hand, the head, the thighs and the rest of the upper arm are checked as usual.
let ARMPIT = 0;

function trisOf(posed, test) {
  const out = [];
  for (const m of posed) {
    for (let t = 0; t < m.tri; t++) {
      const ii = [0, 1, 2].map((k) => (m.idx ? m.idx.getX(t * 3 + k) : t * 3 + k));
      const r = m.region[ii[0]];
      if (!ii.every((i) => m.region[i] === r) || !test(r, Math.min(...ii.map((i) => m.domW[i])), ii, m)) continue;
      const v = ii.map((i) => [m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]]);
      out.push({ v, r, keys: v.map((q) => q.map((x) => Math.round(x * 2000)).join(',')) });
    }
  }
  return out;
}
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function segHitsTri(p, q, [a, b, c]) {           // Moller-Trumbore on the segment p-q
  const d = sub3(q, p), e1 = sub3(b, a), e2 = sub3(c, a), h = cross3(d, e2), det = dot3(e1, h);
  if (Math.abs(det) < 1e-12) return false;
  const f = 1 / det, s = sub3(p, a), u = f * dot3(s, h);
  if (u < 0 || u > 1) return false;
  const qq = cross3(s, e1), v = f * dot3(d, qq);
  if (v < 0 || u + v > 1) return false;
  const t = f * dot3(e2, qq);
  return t > 0 && t < 1;
}
function trisCross(A, B) {
  for (let k = 0; k < 3; k++) if (segHitsTri(A.v[k], A.v[(k + 1) % 3], B.v) || segHitsTri(B.v[k], B.v[(k + 1) % 3], A.v)) return true;
  return false;
}
function crossings(A, B, cell = 0.04) {
  const map = new Map(), K = (x, y, z) => x + ',' + y + ',' + z;
  B.forEach((t, n) => {
    const lo = [0, 1, 2].map((k) => Math.floor(Math.min(t.v[0][k], t.v[1][k], t.v[2][k]) / cell));
    const hi = [0, 1, 2].map((k) => Math.floor(Math.max(t.v[0][k], t.v[1][k], t.v[2][k]) / cell));
    for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) {
      const k = K(x, y, z); (map.get(k) || map.set(k, []).get(k)).push(n);
    }
  });
  let count = 0; const where = {};
  for (const a of A) {
    const lo = [0, 1, 2].map((k) => Math.floor(Math.min(a.v[0][k], a.v[1][k], a.v[2][k]) / cell));
    const hi = [0, 1, 2].map((k) => Math.floor(Math.max(a.v[0][k], a.v[1][k], a.v[2][k]) / cell));
    const seen = new Set();
    for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) {
      for (const n of map.get(K(x, y, z)) || []) {
        if (seen.has(n)) continue; seen.add(n);
        const b = B[n];
        if (a.keys.some((k) => b.keys.includes(k))) continue;      // neighbours across a region border
        if (trisCross(a, b)) { count++; const w = a.r + 'x' + b.r; where[w] = (where[w] || 0) + 1; }
      }
    }
  }
  return { count, where };
}
const DEBUG_PTS = [];
function penetration(group, info, H, motions, framesPerClip = 20) {
  const gc = group.userData.gltfChar, sk = gc.skeleton;
  const results = [];
  for (const motion of motions) {
    const act = gc.actions[motion];
    if (!act) continue;
    settle(gc, motion, 0.6);
    const dur = act.getClip().duration;
    let worst = { count: 0, depth: 0, frame: -1, pair: '' };
    for (let f = 0; f < framesPerClip; f++) {
      if (f) gc.update(dur / framesPerClip);
      group.updateMatrixWorld(true);
      const posed = pose(info);
      const joint = { L: wp(sk.getBoneByName('LeftArm')), R: wp(sk.getBoneByName('RightArm')) };
      const zone = { L: ARMPIT * joint.L.distanceTo(wp(sk.getBoneByName('LeftForeArm'))), R: ARMPIT * joint.R.distanceTo(wp(sk.getBoneByName('RightForeArm'))) };
      const inZone = (S, x, y, z) => Math.hypot(x - joint[S].x, y - joint[S].y, z - joint[S].z) < zone[S];
      const pairs = [];
      for (const S of ['L', 'R']) {
        const O = S === 'L' ? 'R' : 'L';
        const limb = pointsOf(posed, (r, w) => w > 0.55 && (r === 'upperarm' + S || r === 'forearm' + S || r === 'hand' + S))
          .filter((p) => Math.hypot(p[0] - joint[S].x, p[1] - joint[S].y, p[2] - joint[S].z) > 0.09 * H);
        const body = pointsOf(posed, (r) => r === 'torso' || r === 'head' || r.startsWith('thigh') || r.startsWith('shin'));
        pairs.push([`arm ${S} into body`, limb, body, S]);
        const lower = pointsOf(posed, (r, w) => w > 0.55 && (r === 'shin' + S || r === 'foot' + S));
        const other = pointsOf(posed, (r) => r === 'shin' + O || r === 'foot' + O);
        if (S === 'L') pairs.push(['leg into the other leg', lower, other]);
      }
      for (const [name, A, Bp, AS] of pairs) {
        const g = new Grid(Bp);
        let count = 0, depth = 0;
        const where = {};
        for (const p of A) {
          const [q, d] = g.nearest(p[0], p[1], p[2]);
          if (!q || d > 0.04) continue;
          if (AS && p[6].startsWith('upperarm') && q[6] === 'torso' && inZone(AS, p[0], p[1], p[2])) continue;
          const s = (p[0] - q[0]) * q[3] + (p[1] - q[1]) * q[4] + (p[2] - q[2]) * q[5];
          if (s < -PEN_DEPTH) {
            count++; depth = Math.max(depth, -s);
            const k = p[6] + '>' + q[6]; where[k] = (where[k] || 0) + 1;
            if (process.env.POSTURE_DEBUG) DEBUG_PTS.push({ motion, f, p: p.slice(0, 3).map((x) => +x.toFixed(3)), q: q.slice(0, 6).map((x) => +x.toFixed(3)), r: k, dj: +(Math.hypot(p[0] - joint[name.includes(" L ") ? "L" : "R"].x, p[1] - joint[name.includes(" L ") ? "L" : "R"].y, p[2] - joint[name.includes(" L ") ? "L" : "R"].z) / H).toFixed(3), y: +(p[1] / H).toFixed(3) });
          }
        }
        const bad = (c, d) => (c > PEN_COUNT || d > PEN_HARD ? 1e6 : 0) + c * 1000 + d;
        if (bad(count, depth) > bad(worst.count, worst.depth)) worst = { ...worst, count, depth, frame: f, pair: name, where };
      }
      const far = (S) => (r, w, ii, m) => ii.every((i) => Math.hypot(m.pos[i * 3] - joint[S].x, m.pos[i * 3 + 1] - joint[S].y, m.pos[i * 3 + 2] - joint[S].z) > 0.09 * H);
      const bodyT = trisOf(posed, (r) => r === 'torso' || r === 'head' || r === 'skirt' || r.startsWith('thigh') || r.startsWith('shin'));
      const tpairs = [];
      for (const S of ['L', 'R']) {
        const zoneT = (ii, m) => ii.some((i) => inZone(S, m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]));
        tpairs.push([trisOf(posed, (r, w, ii, m) => w > 0.55 && /^(upperarm|forearm|hand)/.test(r) && r.endsWith(S) && far(S)(r, w, ii, m) && !(r.startsWith('upperarm') && zoneT(ii, m))), bodyT]);
        if (ARMPIT) tpairs.push([trisOf(posed, (r, w, ii, m) => w > 0.55 && r === 'upperarm' + S && far(S)(r, w, ii, m) && zoneT(ii, m)), bodyT.filter((t) => t.r !== 'torso')]);
        tpairs.push([trisOf(posed, (r, w) => w > 0.55 && (r === 'shin' + S || r === 'foot' + S)), trisOf(posed, (r) => r === 'skirt')]);
      }
      tpairs.push([trisOf(posed, (r, w) => w > 0.55 && (r === 'shinL' || r === 'footL')), trisOf(posed, (r) => r === 'shinR' || r === 'footR')]);
      let xc = 0; const xw = {};
      for (const [A, B] of tpairs) { const c = crossings(A, B); xc += c.count; for (const [k, v] of Object.entries(c.where)) xw[k] = (xw[k] || 0) + v; }
      if (xc > (worst.xc || 0)) { worst.xc = xc; worst.xframe = f; worst.xwhere = xw; }
    }
    const xtxt = worst.xc ? `${worst.xc} crossing triangles (frame ${worst.xframe}: ${Object.entries(worst.xwhere).map(([k, v]) => k + ' ' + v).join(', ')})` : '';
    const vtxt = worst.count ? `${worst.count} vertices up to ${(worst.depth * 1000).toFixed(0)} mm (${worst.pair}, frame ${worst.frame}/${framesPerClip}: ${Object.entries(worst.where).map(([k, v]) => k + ' ' + v).join(', ')})` : '';
    results.push({ name: `no fusing during ${motion}`, ok: worst.count <= PEN_COUNT && worst.depth <= PEN_HARD && (worst.xc || 0) <= CROSS_COUNT,
      txt: [vtxt, xtxt].filter(Boolean).join('; ') || 'clean' });
  }
  return results;
}

async function assess(entry, { idlePose = null, walkArmSpread = null, full = true, motions = null, outfit = argVal('--outfit') } = {}) {
  const gltf = await resolvedAsset(entry);
  ARMPIT = Math.min(0.85, Math.max(0, +entry.armpitAllowance || 0));
  const group = build(entry, gltf, idlePose, walkArmSpread, outfit);
  const info = classify(group);
  const m = standing(group, info);
  const rows = { standing: standingChecks(m), fingers: fingerChecks(m) };
  if (full) {
    rows.walk = walkChecks(group, info, m.H);
    rows.fingers.push(...fingerMotionChecks(group, info));
    rows.fusing = penetration(group, info, m.H, Object.keys(group.userData.gltfChar.actions));
  } else {
    rows.fusing = penetration(group, info, m.H, motions || ['idle'], motions ? 10 : 4);
  }
  return { m, rows };
}

// Penalty for the tuner: how far outside its range each standing check is.
function penalty(res) {
  let p = 0;
  for (const r of res.rows.standing) if (!r.ok && r.lo !== undefined) {
    const span = Math.max(1e-6, r.hi - r.lo);
    p += (r.val < r.lo ? r.lo - r.val : r.val - r.hi) / span;
  }
  for (const r of res.rows.fusing) if (!r.ok) p += 5;
  return p;
}

// ── modes ───────────────────────────────────────────────────────────

const rigged = manifest.characters.filter((c) => c.available && fs.existsSync(path.join(CHAR_DIR, c.file)) && ((c.tags || []).includes('rigged') || c.extraAnimations?.length));

function printRows(id, res) {
  for (const [group, rows] of Object.entries(res.rows)) for (const r of rows) {
    console.log(`  ${r.ok ? '\x1b[32mok  \x1b[0m' : '\x1b[31mFAIL\x1b[0m'} ${group.padEnd(8)} ${r.name.padEnd(34)} ${r.txt}`);
  }
}

if (argVal('--tune')) {
  const entry = manifest.characters.find((c) => c.id === argVal('--tune'));
  if (!entry) { console.error('unknown id'); process.exit(2); }
  // 1) standing pose: arm out-angle, elbow/forearm line, hand line — scored on the standing checks + idle fusing
  let best = null;
  const base = await assess(entry, { idlePose: entry.idlePose || null, full: false });
  console.log(`current idle pose: penalty ${penalty(base).toFixed(3)}`);
  for (const out of [0.12, 0.17, 0.22, 0.27, 0.32, 0.37, 0.42, 0.47]) {
    for (const fin of [-0.15, -0.09, -0.03, 0.03, 0.09, 0.15]) {
      for (const ffw of [0.10, 0.16, 0.24]) {
        for (const hin of [-0.14, -0.08, -0.02]) {
          const ip = { arm: [out, -0.96, 0.02], forearm: [fin, -0.98, ffw], hand: [+(fin + hin).toFixed(2), -0.97, +(ffw - 0.04).toFixed(2)] };
          const res = await assess(entry, { idlePose: ip, full: false });
          // among equally good poses prefer the one closest to the shared default (a natural, modest arch)
          const p = penalty(res) + 0.01 * (Math.abs(out - 0.27) + Math.abs(fin + 0.09));
          if (!best || p < best.p) best = { p, ip, res };
        }
      }
    }
  }
  console.log(`best idle pose: penalty ${best.p.toFixed(3)}`);
  printRows(entry.id, best.res);
  // 2) walk/run: for each clip on its own, the smallest arm spread that keeps the swing clear of the body (else the
  // smallest that passes); the manifest takes a number or { walk, run }
  const pick = { walk: { clean: null, pass: null }, run: { clean: null, pass: null } };
  for (const sp of [0, 2, 4, 6, 8, 10, 12, 15, 18, 22]) {
    const res = await assess(entry, { idlePose: best.ip, walkArmSpread: sp, full: true });
    const loco = res.rows.fusing.filter((r) => /walk|run/.test(r.name));
    console.log(`walkArmSpread ${sp}: ${loco.map((r) => r.name.replace('no fusing during ', '') + ' ' + r.txt).join(' | ')}`);
    for (const r of loco) {
      const k = /run/.test(r.name) ? 'run' : 'walk';
      if (r.ok && pick[k].pass === null) pick[k].pass = sp;
      if (r.ok && !/arm [LR] into body/.test(r.txt) && pick[k].clean === null) pick[k].clean = sp;
    }
    if (pick.walk.clean !== null && pick.run.clean !== null) break;
  }
  const w = pick.walk.clean ?? pick.walk.pass, rn = pick.run.clean ?? pick.run.pass;
  const spread = (w === null || rn === null) ? null : (w === rn ? w : { walk: w, run: rn });
  console.log('\n"idlePose": ' + JSON.stringify(best.ip) + (spread !== null ? ',\n"walkArmSpread": ' + JSON.stringify(spread)
    : `\n(no walkArmSpread up to 22 deg clears the swing: walk ${w}, run ${rn})`));
  process.exit(0);
}

const only = argVal('--id');
const findings = [];
const pending = [];
for (const entry of rigged) {
  if (only && entry.id !== only) continue;
  if (!only && !entry.postureAudit) { pending.push(entry.id); continue; }
  // layered characters: every outfit is audited (each shows different garments and skin)
  const outfits = argVal('--outfit') ? [argVal('--outfit')] : (entry.outfits?.length ? entry.outfits : [null]);
  for (const outfit of outfits) {
    const res = await assess(entry, { outfit });
    const bad = Object.values(res.rows).flat().filter((r) => !r.ok);
    const id = outfit ? `${entry.id} [${outfit}]` : entry.id;
    if (only) { console.log(`${id}  (H ${res.m.H.toFixed(2)} m)`); printRows(id, res); }
    findings.push({ id, bad });
  }
}
let fails = 0;
for (const f of findings) {
  if (f.bad.length) {
    fails += f.bad.length;
    console.log(`\x1b[31m[FAIL]\x1b[0m P  posture ${f.id}: ${f.bad.length} check(s) — ${f.bad.map((r) => r.name).join('; ')}`);
  } else {
    console.log(`\x1b[32m[PASS]\x1b[0m P  posture ${f.id}: stands, walks and moves without fusing`);
  }
}
if (pending.length) console.log(`\x1b[33m[NOTE]\x1b[0m P  posture not yet enforced for ${pending.length} character(s): ${pending.join(', ')}`);
if (process.env.POSTURE_DEBUG) fs.writeFileSync(process.env.POSTURE_DEBUG, JSON.stringify(DEBUG_PTS));
process.exit(Math.min(254, fails));
