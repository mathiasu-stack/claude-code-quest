// Body proportions audit: compares a character's body thickness, part by part, with a reference model.
//
// Owner, 2026-12-17: "you made him super skinny too, compare all proportions to the original to find out all
// the gaps, even his ankles are like needles now". Rig tweaks (slimming flags, moved joints, re-weighting) change
// the body without any posture check noticing; this one measures it.
//
// Each skinned vertex is given to the bone with its largest weight. Per bone, at several points along it (0 =
// head, 1 = tail), the vertices near that point are projected onto the plane across the bone, and their extent in
// two directions (wide/narrow, 4th-96th percentile) is the part's thickness there. Measured on the standing pose
// the game shows (idle, frame 0), through the game's own loader, so any rig and compression can be compared.
//
//   node scripts/audit/proportions.mjs --id hero --ref <old.glb>        # table + every part outside ±8 %
//   node scripts/audit/proportions.mjs --id hero --ref <old.glb> --tol 5
//
// Exit code = number of parts thinner or thicker than the reference by more than the tolerance.

import { register } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

process.removeAllListeners('warning');
register('./lib/three-hooks.mjs', import.meta.url);
globalThis.window ??= globalThis;
window.__gltfCharVersionLogged = true;
const THREE = await import('three');
const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
const { MeshoptDecoder } = await import('three/addons/libs/meshopt_decoder.module.js');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const { makeGltfCharacter } = await import(pathToFileURL(path.join(ROOT, 'play', 'characters', 'gltfCharacter.js')).href);

const CHAR_DIR = path.join(ROOT, 'play', 'assets', 'characters');
const manifest = JSON.parse(fs.readFileSync(path.join(CHAR_DIR, 'manifest.json'), 'utf8'));
const args = process.argv.slice(2);
const argVal = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };

function stripTextures(buf) {
  const jsonLen = buf.readUInt32LE(12);
  const j = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
  delete j.images; delete j.textures; delete j.samplers;
  for (const m of j.materials || []) {
    const p = m.pbrMetallicRoughness || {};
    delete p.baseColorTexture; delete p.metallicRoughnessTexture;
    delete m.normalTexture; delete m.occlusionTexture; delete m.emissiveTexture; delete m.extensions;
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
async function loadAbs(file) {
  await MeshoptDecoder.ready;
  return new Promise((res, rej) => gltfLoader.parse(stripTextures(fs.readFileSync(file)), '', res, rej));
}
async function build(entry, file) {
  const g = await loadAbs(file);
  const gltf = { scene: g.scene, animations: [...(g.animations || [])] };
  const e = { ...entry }; delete e.textureOverride; delete e.textureVariants; delete e.statureVary;
  const aliases = manifest._boneAliases || {};
  const loader = {
    getResolved: () => gltf, entryFor: () => e, getAnimationClip: () => null,
    resolveBone: (sk, sem) => { for (const n of aliases[sem] || []) { const b = sk.getBoneByName(n); if (b) return b; } return null; },
  };
  const group = makeGltfCharacter({ _gltfAsset: e.id, _id: 'proportions' }, loader);
  const gc = group.userData.gltfChar;
  if (gc.actions.idle) { gc.setMotion('idle'); gc.update(0.0001); }
  group.updateMatrixWorld(true);
  return group;
}

// parts: [bone, points along it, label]
const PARTS = [
  ['Hips', [0.5], 'pelvis'], ['Spine1', [0.5], 'waist'], ['Spine2', [0.5], 'chest'], ['Neck', [0.5], 'neck'],
  ['Head', [0.3], 'head'],
  ['LeftUpLeg', [0.2, 0.5, 0.85], 'thigh'], ['LeftLeg', [0.1, 0.4, 0.7, 0.92], 'knee/calf/shin/ankle'],
  ['LeftFoot', [0.4], 'foot'],
  ['LeftArm', [0.3, 0.7], 'upper arm'], ['LeftForeArm', [0.3, 0.7, 0.92], 'forearm/wrist'], ['LeftHand', [0.4], 'hand'],
];

function measure(group) {
  const meshes = []; group.traverse((o) => { if (o.isSkinnedMesh) meshes.push(o); });
  const sk = meshes[0]?.skeleton; if (!sk) return null;
  const B = (n) => sk.getBoneByName(n) || sk.getBoneByName(n.toLowerCase());
  const wp = (b) => b.getWorldPosition(new THREE.Vector3());
  // body height for normalising
  let ymin = Infinity, ymax = -Infinity;
  const owned = new Map();     // bone name -> world positions
  const v = new THREE.Vector3();
  for (const m of meshes) {
    const pos = m.geometry.attributes.position, si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight;
    for (let i = 0; i < pos.count; i++) {
      m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld);
      ymin = Math.min(ymin, v.y); ymax = Math.max(ymax, v.y);
      let best = 0, bw = -1;
      for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; best = si.getComponent(i, k); } }
      const name = m.skeleton.bones[best]?.name; if (!name) continue;
      if (!owned.has(name)) owned.set(name, []);
      owned.get(name).push(v.clone());
    }
  }
  const H = ymax - ymin;
  const child = (b) => b.children.find((c) => c.isBone);
  const out = {};
  for (const [bn, fr, label] of PARTS) {
    const b = B(bn); if (!b) continue;
    const a = wp(b), c = child(b) ? wp(child(b)) : null; if (!c) continue;
    const axis = c.clone().sub(a), len = axis.length(); axis.normalize();
    // the part's own vertices plus its neighbours' (a knee belongs to both the thigh and the shin)
    const pts = [...(owned.get(b.name) || []), ...(owned.get(child(b).name) || []), ...(b.parent?.isBone ? owned.get(b.parent.name) || [] : [])];
    const ref = Math.abs(axis.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const u = ref.clone().cross(axis).normalize(), w = axis.clone().cross(u).normalize();
    for (const f of fr) {
      const t0 = f * len, band = Math.max(0.012 * H, 0.04 * len);
      const sl = pts.filter((p) => Math.abs(p.clone().sub(a).dot(axis) - t0) < band);
      if (sl.length < 10) continue;
      // the widest and narrowest extent across the bone (search the angle)
      let wide = 0, narrow = Infinity;
      for (let k = 0; k < 18; k++) {
        const th = (k / 18) * Math.PI, d = u.clone().multiplyScalar(Math.cos(th)).addScaledVector(w, Math.sin(th));
        const s = sl.map((p) => p.clone().sub(a).dot(d)).sort((x, y) => x - y);
        const e = s[Math.floor(0.96 * (s.length - 1))] - s[Math.floor(0.04 * (s.length - 1))];
        wide = Math.max(wide, e); narrow = Math.min(narrow, e);
      }
      out[`${bn} ${f}`] = { label, wide: wide / H, narrow: narrow / H };
    }
  }
  return { H, parts: out };
}

const id = argVal('--id') || 'hero';
const refFile = argVal('--ref');
const tol = Number(argVal('--tol') || 8) / 100;
const entry = (manifest.characters || manifest.assets || []).find((e) => e.id === id);
if (!entry || !refFile) { console.log('usage: proportions.mjs --id <id> --ref <reference.glb> [--file <glb>] [--tol 8]'); process.exit(1); }
const cur = measure(await build(entry, argVal('--file') || path.join(CHAR_DIR, entry.file)));
const ref = measure(await build(entry, refFile));
let bad = 0;
console.log(`\n${id}: thickness across each part as % of body height (wide / narrow), now vs ${path.basename(refFile)}\n`);
console.log('part'.padEnd(26) + 'now'.padEnd(16) + 'reference'.padEnd(16) + 'change');
for (const k of Object.keys(ref.parts)) {
  const r = ref.parts[k], c = cur.parts[k]; if (!c) continue;
  const dw = c.wide / r.wide - 1, dn = c.narrow / r.narrow - 1;
  const off = Math.abs(dw) > tol || Math.abs(dn) > tol; if (off) bad++;
  const f = (x) => (100 * x).toFixed(2).padStart(5);
  console.log(`${off ? 'FAIL' : 'ok  '} ${(k + ' ' + r.label).padEnd(21)}${f(c.wide)}/${f(c.narrow)}   ${f(r.wide)}/${f(r.narrow)}   ${(dw * 100).toFixed(0).padStart(4)}% /${(dn * 100).toFixed(0).padStart(4)}%`);
}
console.log(`\nheight now ${cur.H.toFixed(3)} m, reference ${ref.H.toFixed(3)} m. ${bad ? bad + ' part(s) off by more than ' + tol * 100 + ' %' : 'all parts within ' + tol * 100 + ' %'}`);
process.exit(bad);
