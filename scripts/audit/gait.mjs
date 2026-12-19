// Run-cycle (jog) audit: plays a character's run clip through the game's own character code
// (gltfCharacter.js, so the in-game arm spread and speed matching apply) and measures every joint at
// 16 phases of one stride: hips, knees, ankles, feet, pelvis, trunk, neck/head, shoulders, elbows, hands.
// Each measurement is checked against the bands in docs/run-cycle-playbook.md (published running
// biomechanics; sources are listed there). Phase 0 = left foot contact.
//
//   node scripts/audit/gait.mjs --id hero              table + checks for one character
//   node scripts/audit/gait.mjs --id hero --json       raw per-phase numbers
//   node scripts/audit/gait.mjs                        every manifest entry with "gaitAudit": true
//
// Exit code = number of failed checks. Rows: G.1 timing, G.2 legs, G.3 feet, G.4 pelvis/trunk/head,
// G.5 arms, G.6 hands, G.7 symmetry, G.8 fingers.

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
const N = 16;   // phases per stride (animators' 12-16 key frames for a run)

// ── the reference bands (keep in step with docs/run-cycle-playbook.md) ──────────────────────────────
// Angles in degrees. Flexion/forward positive. "Jog" = 2.5-3.5 m/s (Fukuchi et al. 2017: stride 1.86-2.46 m,
// 81-86 strides/min, peak hip flexion 44-53, peak hip extension -4 to -8, peak knee flexion 94-109, peak
// ankle dorsiflexion ~26, peak plantarflexion -17 to -20).
const BAND = {
  strideTime: [0.66, 0.78],       // s per stride (81-91 strides/min)
  stance: [0.27, 0.42],           // share of the stride each foot is on the ground (duty factor; recreational
                                  // runners at 3-4 m/s span ~0.27-0.40, Patoz/Lussiana)
  flight: [0.16, 0.46],           // share of the stride with both feet in the air (= 1 - 2 x duty factor)
  vertOsc: [0.04, 0.10],          // m, hips up-down range
  hipFlexMax: [35, 60], hipExtMin: [-16, -2], hipAtContact: [15, 38],
  kneeAtContact: [8, 26], kneeStancePeak: [28, 50], kneeSwingPeak: [80, 125], kneeMin: [3, 20],
  ankleDFMax: [12, 32], anklePFMax: [-32, -8], ankleAtContact: [-6, 18],
  footAhead: [0.08, 0.38],        // m, ankle ahead of the hips at contact
  shinAtContact: [-4, 16],        // shank lean from vertical at contact, forward positive
  stepWidth: [0.02, 0.15],        // m, lateral gap between the two feet's contact points
  heelLift: [0.14, 0.45],         // m, highest ankle rise in swing
  toeClear: [0.05, 0.60],         // m, the swinging toe stays this far off the floor (away from toe-off and contact)
  trunkLean: [2, 13], trunkRange: [0, 7], headPitch: [-12, 10], headRange: [0, 8],
  pelvisYaw: [3, 14], thoraxYaw: [2, 16], obliquity: [0, 10],
  shFwd: [8, 40], shBack: [-55, -15], shRange: [30, 80], shAbd: [3, 28],
  elbowMean: [68, 102], elbowRange: [15, 55], elbowMin: [50, 95], elbowMax: [85, 125],
  handHeight: [-0.10, 0.40],      // m, hand above the hip joints
  handCross: 0.03,                // m, a hand may reach at most this far past the body's midline
  handFwd: [-0.30, 0.32],         // m, hand ahead of its shoulder joint (forearm about level at the front of the
                                  // swing, hand by the hip at the back; it never punches forward)
  symmetry: { deg: 6, m: 0.03 },
  fingerRun: [25, 65],            // mean knuckle + middle-joint bend per finger while jogging: open, never straight
                                  // (the posture audit's 30° per-finger floor is what stops "never straight")
  fingerOpen: 10,
  palmFace: 60,                   // palm normal within this of pointing at the other hand (a hanging hand turns a
                                  // little back toward the thigh; a runner's hand faces in, thumb up)
  palmElev: 35,                   // never palm up or palm down
  palmMirror: 15,                 // both hands the same way
  fingerSpread: 22,
  fingerGap: 6,                   // deg, two neighbouring fingers opening apart (a relaxed hand: fingers touch along their length)
  walkBounce: [0.01, 0.03],       // m, hips' up-down range while walking. People: ~3-6 cm, but the owner wants the head
                                  // nearly level (2026-12-18: 4.5 cm still read as "a drop whenever a foot lands"); v3 had 16
  thumbAngle: 25,                 // thumb (base to last joint) vs the index: it rests along the index, not out to
                                  // the side (the hero's meshes hold it 25-38° out; 27-30° read as "spread")               // index vs little finger in the palm plane: relaxed fingers lie close together                 // ...and at least this much more open than while walking
};

// ── loading (same as posture.mjs) ───────────────────────────────────────────────────────────────────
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
async function loadGlb(file) {
  await MeshoptDecoder.ready;
  const buf = stripTextures(fs.readFileSync(path.join(CHAR_DIR, file)));
  return new Promise((res, rej) => gltfLoader.parse(buf, '', res, rej));
}
async function build(entry) {
  const g = await loadGlb(entry.file);
  const gltf = { scene: g.scene, animations: [...(g.animations || [])] };
  for (const f of entry.extraAnimations || []) {
    if (fs.existsSync(path.join(CHAR_DIR, f))) gltf.animations.push(...((await loadGlb(f)).animations || []));
  }
  const e = { ...entry }; delete e.textureOverride; delete e.textureVariants; delete e.statureVary;
  const aliases = manifest._boneAliases || {};
  const loader = {
    getResolved: () => gltf, entryFor: () => e, getAnimationClip: () => null,
    resolveBone: (sk, sem) => { for (const n of aliases[sem] || []) { const b = sk.getBoneByName(n); if (b) return b; } return null; },
  };
  const group = makeGltfCharacter({ _gltfAsset: e.id, _id: 'gait-audit' }, loader);
  group.updateMatrixWorld(true);
  return group;
}

// ── measuring ───────────────────────────────────────────────────────────────────────────────────────
const D = 180 / Math.PI;
const wp = (b) => b.getWorldPosition(new THREE.Vector3());

function measure(group, stand) {
  const gc = group.userData.gltfChar, sk = gc.skeleton;
  const B = (n) => sk.getBoneByName(n) || sk.getBoneByName(n.toLowerCase());
  if (!gc.actions.run) return null;
  gc.setMotion('run');
  if (gc.clipSpeeds?.run) gc.setGroundSpeed(gc.clipSpeeds.run);
  for (let i = 0; i < 60; i++) gc.update(0.05);   // settle the cross-fade
  const clip = gc.actions.run.getClip(), ts = gc.actions.run.timeScale || 1;
  const strideTime = clip.duration / ts;

  // body frame: up = +Y, forward = toe direction at rest-ish (from the first sample), right-hand side x
  group.updateMatrixWorld(true);
  const fwd = wp(B('LeftToeBase')).sub(wp(B('LeftFoot'))).setY(0).normalize();
  const up = new THREE.Vector3(0, 1, 0);
  const lat = new THREE.Vector3().crossVectors(up, fwd).normalize();   // +lat = character's left
  const P = (v) => ({ f: v.dot(fwd), u: v.dot(up), l: v.dot(lat) });
  // signed angle of vector v in the sagittal plane, measured from "down", forward positive
  const sag = (v) => Math.atan2(v.dot(fwd), -v.dot(up)) * D;
  const ang = (a, b) => a.angleTo(b) * D;

  const S = 4 * N, raw = [];
  for (let k = 0; k < S; k++) {
    gc.update(strideTime / S); group.updateMatrixWorld(true);
    const w = (n) => wp(B(n));
    const neck = w('Neck'), head = w('Head');
    // the pelvis = midpoint of the two hip joints (2026-12-18): the root bone sits on the torso line, which on a body
    // generated leaning (the hoodie outfit) is 13 cm in front of the hip joints; overstriding and bounce are measured
    // at the hips themselves, and so is the trunk line (hips to neck: the root-to-neck line read 8 deg on an outfit
    // that visibly jogged 24 deg forward).
    const hips = w('LeftUpLeg').add(w('RightUpLeg')).multiplyScalar(0.5);
    const trunk = neck.clone().sub(hips);
    const headTop = B('Head').localToWorld(new THREE.Vector3(0, 1, 0)).sub(head);   // bone axis (+Y local)
    const row = { hipsY: hips.y, trunkLean: Math.atan2(trunk.dot(fwd), trunk.dot(up)) * D,
      headPitch: Math.atan2(headTop.dot(fwd), headTop.dot(up)) * D, headY: head.y };
    const lr = w('LeftUpLeg').sub(w('RightUpLeg'));
    row.pelvisYaw = Math.atan2(lr.dot(fwd), lr.dot(lat)) * D;          // + = left hip forward
    row.obliquity = Math.atan2(lr.dot(up), lr.dot(lat)) * D;
    const sh = w('LeftArm').sub(w('RightArm'));
    row.thoraxYaw = Math.atan2(sh.dot(fwd), sh.dot(lat)) * D;
    const midX = hips.dot(lat);
    for (const [s, side] of [['L', 'Left'], ['R', 'Right']]) {
      const hj = w(`${side}UpLeg`), kn = w(`${side}Leg`), an = w(`${side}Foot`), toe = w(`${side}ToeBase`);
      const thigh = kn.clone().sub(hj), shank = an.clone().sub(kn), foot = toe.clone().sub(an);
      row[s + 'hip'] = sag(thigh) - (-row.trunkLean);                    // thigh vs the trunk's down axis
      row[s + 'thigh'] = sag(thigh);                                     // thigh vs vertical (as drawn references are read)
      row[s + 'knee'] = ang(thigh, shank);
      row[s + 'ankleRaw'] = ang(shank, foot);
      row[s + 'shin'] = sag(shank);                                      // ankle ahead of the knee = positive
      row[s + 'ankleY'] = an.y; row[s + 'toeY'] = toe.y;
      row[s + 'ankleF'] = an.clone().sub(hips).dot(fwd); row[s + 'ankleL'] = an.dot(lat); row[s + 'toeF'] = toe.clone().sub(hips).dot(fwd);
      const sj = w(`${side}Arm`), el = w(`${side}ForeArm`), ha = w(`${side}Hand`);
      const ua = el.clone().sub(sj), fa = ha.clone().sub(el);
      row[s + 'sh'] = sag(ua) - (-row.trunkLean);
      row[s + 'ua'] = sag(ua);                                           // upper arm vs vertical
      row[s + 'abd'] = Math.atan2(Math.abs(ua.dot(lat)), Math.hypot(ua.dot(fwd), ua.dot(up))) * D;
      row[s + 'elbow'] = ang(ua, fa);
      row[s + 'handH'] = ha.y - hj.y; row[s + 'handF'] = ha.clone().sub(sj).dot(fwd);   // ahead of its own shoulder joint
      row[s + 'handX'] = (ha.dot(lat) - midX) * (s === 'L' ? 1 : -1);    // + = on its own side
    }
    raw.push(row);
  }
  // ground contact: ankle within 2 cm of its lowest height, or toe within 1.5 cm (toe-off)
  const lo = stand;   // standing (flat-foot) ankle and toe heights
  // ...and moving back under the body at about the ground speed (a low swinging foot moves forward or barely at all)
  const v = gc.clipSpeeds?.run || 3, dt = strideTime / S;
  raw.forEach((r, i) => {
    for (const s of ['L', 'R']) {
      const vel = (k) => (raw[(i + 1) % S][s + k] - raw[(i - 1 + S) % S][s + k]) / (2 * dt);   // + = forward
      const heelDown = r[s + 'ankleY'] < lo[s].a + 0.025 && vel('ankleF') < -0.5 * v;   // flat foot or heel strike
      const ballDown = r[s + 'toeY'] < lo[s].t + 0.015 && vel('toeF') < -0.5 * v;      // rolling over the ball
      r[s + 'vf'] = vel('ankleF'); r[s + 'down'] = heelDown || ballDown;
    }
  });
  // one contact per stride: keep each foot's longest contiguous (circular) run of ground samples, gaps of 2 closed
  for (const s of ['L', 'R']) {
    const d = raw.map((r) => r[s + 'down']);
    for (let i = 0; i < S; i++) if (!d[i] && (d[(i - 1 + S) % S] || d[(i - 2 + S) % S]) && (d[(i + 1) % S] || d[(i + 2) % S])) d[i] = true;
    let best = { len: 0, start: 0 };
    for (let i = 0; i < S; i++) {
      if (!d[i] || d[(i - 1 + S) % S]) continue;
      let n = 0; while (n < S && d[(i + n) % S]) n++;
      if (n > best.len) best = { len: n, start: i };
    }
    raw.forEach((r, i) => { r[s + 'down'] = ((i - best.start + S) % S) < best.len; });
  }
  // ankle neutral = the standing value (idle)
  // align: phase 0 = left contact (first down sample after an up one)
  let c0 = raw.findIndex((r, i) => r.Ldown && !raw[(i - 1 + S) % S].Ldown);
  if (c0 < 0) c0 = 0;
  const rows = raw.slice(c0).concat(raw.slice(0, c0));
  return { rows, S, strideTime, speed: gc.clipSpeeds?.run || null };
}

// mean finger curl (deg) over a clip: per finger, the bend at the knuckle plus the middle joint, both hands,
// index to little finger, sampled 12 times over the clip
function fingerCurl(group, motion) {
  const gc = group.userData.gltfChar, sk = gc.skeleton;
  if (!gc.actions[motion]) return null;
  gc.setMotion(motion); for (let i = 0; i < 40; i++) gc.update(0.05);
  const dur = gc.actions[motion].getClip().duration / (gc.actions[motion].timeScale || 1);
  const B = (n) => sk.getBoneByName(n);
  let sum = 0, n = 0;
  for (let k = 0; k < 12; k++) {
    gc.update(dur / 12); group.updateMatrixWorld(true);
    for (const side of ['Left', 'Right']) for (const f of ['Index', 'Middle', 'Ring', 'Pinky']) {
      const h = B(`${side}Hand`), a = B(`${side}Hand${f}1`), b = B(`${side}Hand${f}2`), c = B(`${side}Hand${f}3`);
      if (!h || !a || !b || !c) continue;
      const [ph, pa, pb, pc] = [h, a, b, c].map(wp);
      sum += (pa.clone().sub(ph).angleTo(pb.clone().sub(pa)) + pb.clone().sub(pa).angleTo(pc.clone().sub(pb))) * D; n++;
    }
  }
  return n ? sum / n : null;
}

// palm orientation and finger spread over a clip, per hand (owner 2026-12-17: palms face each other, fingers
// not spread). Palm normal = across the knuckles x along the hand, signed toward the side the fingers curl to.
// face: angle between the palm normal and the horizontal direction toward the body's midline (0 = palms facing
// each other); elev: + = palm up, - = palm down; spread: angle between the index and little finger's first
// segments in the palm plane. Worst sample of the clip, 16 samples.
function handPose(group, motion) {
  const gc = group.userData.gltfChar, sk = gc.skeleton;
  if (!gc.actions[motion]) return null;
  // Rigs without a full hand (Mixamo found only some finger bones on a few outfits): no palm check, no crash.
  const need = ['Hand', 'HandIndex1', 'HandIndex2', 'HandIndex3', 'HandMiddle1', 'HandMiddle3', 'HandPinky1', 'HandPinky2', 'HandPinky3'];
  if (need.some((n) => !sk.getBoneByName('Left' + n) || !sk.getBoneByName('Right' + n))) return null;
  gc.setMotion(motion); for (let i = 0; i < 40; i++) gc.update(0.05);
  const dur = gc.actions[motion].getClip().duration / (gc.actions[motion].timeScale || 1);
  const B = (n) => sk.getBoneByName(n);
  const out = { L: { face: 0, elev: [], spread: -999 }, R: { face: 0, elev: [], spread: -999 } };
  for (let k = 0; k < 16; k++) {
    gc.update(dur / 16); group.updateMatrixWorld(true);
    const lat = wp(B('LeftUpLeg')).sub(wp(B('RightUpLeg'))); lat.y = 0; lat.normalize();   // toward the left side
    for (const [s, side, inw] of [['L', 'Left', -1], ['R', 'Right', 1]]) {
      const h = wp(B(`${side}Hand`)), i1 = wp(B(`${side}HandIndex1`)), i2 = wp(B(`${side}HandIndex2`));
      const p1 = wp(B(`${side}HandPinky1`)), p2 = wp(B(`${side}HandPinky2`)), m1 = wp(B(`${side}HandMiddle1`)), m3 = wp(B(`${side}HandMiddle3`));
      const ax = m1.clone().sub(h).normalize();
      let n = i1.clone().sub(p1).cross(ax).normalize();
      const curl = m3.clone().sub(m1); curl.addScaledVector(ax, -curl.dot(ax));
      if (n.dot(curl) < 0) n.negate();
      const inward = lat.clone().multiplyScalar(inw);
      const o = out[s];
      o.face = Math.max(o.face, n.angleTo(inward) * D);
      o.elev.push(Math.asin(Math.max(-1, Math.min(1, n.y))) * D);
      // whole fingers, knuckle to the last joint, seen in the palm plane
      const i3 = wp(B(`${side}HandIndex3`)), p3 = wp(B(`${side}HandPinky3`));
      const a = i3.clone().sub(i1), b = p3.clone().sub(p1);
      a.addScaledVector(n, -a.dot(n)); b.addScaledVector(n, -b.dot(n));
      // signed: + = the fingertips fan apart (farther apart than the knuckles), - = they close together
      const kn = p1.clone().sub(i1); kn.addScaledVector(n, -kn.dot(n));
      const tp = p3.clone().sub(i3); tp.addScaledVector(n, -tp.dot(n));
      o.spread = Math.max(o.spread, a.angleTo(b) * D * (tp.length() > kn.length() ? 1 : -1));
      // neighbours (owner 2026-12-18: "a wide gap between his middle finger and ring finger"): angle between two
      // adjacent fingers (knuckle to last joint) in the palm plane, + when their tips are farther apart than the knuckles
      const F = ['Index', 'Middle', 'Ring', 'Pinky'].map((f) => [wp(B(`${side}Hand${f}1`)), wp(B(`${side}Hand${f}3`))]);
      o.gaps ??= [-99, -99, -99];
      for (let g = 0; g < 3; g++) {
        const [k0, t0] = F[g], [k1, t1] = F[g + 1];
        const u = t0.clone().sub(k0), v = t1.clone().sub(k1);
        u.addScaledVector(n, -u.dot(n)); v.addScaledVector(n, -v.dot(n));
        const kk = k1.clone().sub(k0), tt = t1.clone().sub(t0); kk.addScaledVector(n, -kk.dot(n)); tt.addScaledVector(n, -tt.dot(n));
        o.gaps[g] = Math.max(o.gaps[g], u.angleTo(v) * D * (tt.length() > kk.length() ? 1 : -1));
      }
      // thumb: angle between the thumb (base to last joint) and the index finger's first segment
      const t1 = wp(B(`${side}HandThumb1`)), t3 = wp(B(`${side}HandThumb3`));
      o.thumb = Math.max(o.thumb ?? 0, t3.clone().sub(t1).angleTo(i2.clone().sub(i1)) * D);
    }
  }
  for (const s of ['L', 'R']) { const e = out[s].elev; out[s].elevMin = Math.min(...e); out[s].elevMax = Math.max(...e); out[s].elevMean = e.reduce((x, y) => x + y, 0) / e.length; }
  return out;
}

function ankleNeutral(group) {
  const gc = group.userData.gltfChar, sk = gc.skeleton;
  gc.setMotion('idle'); for (let i = 0; i < 40; i++) gc.update(0.05); group.updateMatrixWorld(true);
  const o = {};
  for (const [s, side] of [['L', 'Left'], ['R', 'Right']]) {
    const kn = wp(sk.getBoneByName(`${side}Leg`)), an = wp(sk.getBoneByName(`${side}Foot`)), toe = wp(sk.getBoneByName(`${side}ToeBase`));
    o[s] = an.clone().sub(kn).angleTo(toe.clone().sub(an)) * D;
    o.stand ??= {}; o.stand[s] = { a: an.y, t: toe.y };
  }
  return o;
}

// A run (clip speed >= 4 m/s, owner 2026-12-18: "actually run instead of a slight jog") is held to running bands:
// Fukuchi 2017 at 4.5 m/s (stride 0.65-0.72 s, duty ~0.27-0.31, knee swing peak ~110-125, hip flexion peak ~45-55),
// Novacheck 1998; a short-legged runner steps quicker, so the stride band reaches 0.56 s. Hands: loose fists, as in the
// owner's Gemini reference (docs/motion-refs/hero-run-gemini.json).
const JOG_BAND = { ...BAND };
const RUN_BAND = {
  strideTime: [0.56, 0.74], stance: [0.22, 0.34], flight: [0.30, 0.56], vertOsc: [0.05, 0.11],
  hipFlexMax: [40, 72], hipExtMin: [-24, -4], hipAtContact: [18, 45], kneeStancePeak: [30, 52], kneeSwingPeak: [85, 130],
  footAhead: [0.10, 0.42], heelLift: [0.18, 0.60], trunkLean: [2, 12],
  shFwd: [15, 60], shBack: [-72, -25], shRange: [45, 125], elbowMean: [70, 108], elbowMin: [45, 95], elbowMax: [85, 128],
  handFwd: [-0.38, 0.38], fingerRun: [40, 100], handHeight: [-0.10, 0.58],   // fists come up to the chest, below the shoulders (~0.60 m over the hips; Gemini frames)
};
// ── checks ──────────────────────────────────────────────────────────────────────────────────────────
const inB = (v, [a, b]) => v >= a && v <= b;
const f0 = (v) => (Math.abs(v) < 1 ? v.toFixed(2) : v.toFixed(0));
function checks(m, neutral) {
  const { rows, S } = m; const out = [];
  const col = (k) => rows.map((r) => r[k]);
  const min = (k) => Math.min(...col(k)), max = (k) => Math.max(...col(k)), mean = (k) => col(k).reduce((a, b) => a + b, 0) / S;
  for (const r of rows) for (const s of ['L', 'R']) r[s + 'ankle'] = r[s + 'ankleRaw'] - neutral[s];   // + = dorsiflexion (toes toward the shin)
  const row = (id, name, v, band, unit = '°', note = '') => out.push({ id, name, ok: inB(v, band), txt: `${f0(v)}${unit} (want ${band[0]}–${band[1]}${unit})${note}` });
  const contacts = (s) => rows.map((r, i) => (r[s + 'down'] && !rows[(i - 1 + S) % S][s + 'down']) ? i : -1).filter((i) => i >= 0);
  // G.1 timing
  row('G.1', 'stride time (s)', m.strideTime, BAND.strideTime, ' s');
  for (const s of ['L', 'R']) row('G.1', `${s} stance share`, col(s + 'down').filter(Boolean).length / S, BAND.stance, '');
  row('G.1', 'flight share (both feet up)', rows.filter((r) => !r.Ldown && !r.Rdown).length / S, BAND.flight, '');
  row('G.1', 'hips vertical range (m)', max('hipsY') - min('hipsY'), BAND.vertOsc, ' m');
  const hy = col('hipsY'), lowI = hy.indexOf(Math.min(...hy));
  out.push({ id: 'G.1', name: 'hips lowest while a foot is down', ok: rows[lowI].Ldown || rows[lowI].Rdown, txt: `phase ${Math.round(lowI * N / S)}` });
  // G.2 legs
  for (const s of ['L', 'R']) {
    const cs = contacts(s); const c = cs[0] ?? 0;
    const down = rows.map((r, i) => i).filter((i) => rows[i][s + 'down']), up = rows.map((r, i) => i).filter((i) => !rows[i][s + 'down']);
    row('G.2', `${s} hip flexion peak`, max(s + 'hip'), BAND.hipFlexMax);
    row('G.2', `${s} hip extension peak`, min(s + 'hip'), BAND.hipExtMin);
    row('G.2', `${s} hip at contact`, rows[c][s + 'hip'], BAND.hipAtContact);
    row('G.2', `${s} knee at contact`, rows[c][s + 'knee'], BAND.kneeAtContact);
    row('G.2', `${s} knee stance peak`, Math.max(...down.map((i) => rows[i][s + 'knee'])), BAND.kneeStancePeak);
    row('G.2', `${s} knee swing peak`, Math.max(...up.map((i) => rows[i][s + 'knee'])), BAND.kneeSwingPeak);
    row('G.2', `${s} knee never locked (min)`, min(s + 'knee'), BAND.kneeMin);
    // G.3 feet
    row('G.3', `${s} ankle dorsiflexion peak`, max(s + 'ankle'), BAND.ankleDFMax);
    row('G.3', `${s} ankle plantarflexion peak`, min(s + 'ankle'), BAND.anklePFMax);
    row('G.3', `${s} ankle at contact`, rows[c][s + 'ankle'], BAND.ankleAtContact);
    row('G.3', `${s} foot ahead of hips at contact`, rows[c][s + 'ankleF'], BAND.footAhead, ' m');
    row('G.3', `${s} shin angle at contact`, rows[c][s + 'shin'], BAND.shinAtContact);
    row('G.3', `${s} heel lift in swing`, max(s + 'ankleY') - min(s + 'ankleY'), BAND.heelLift, ' m');
    const swing = Array.from({ length: S }, (_, k) => (c + k) % S).filter((i) => !rows[i][s + 'down']);   // contiguous, from toe-off to the next contact
    const cut = Math.round(swing.length * 0.15);   // mid-swing (the middle 70 %), as gait studies measure toe clearance
    const sw = swing.slice(cut, Math.max(cut, swing.length - cut)).map((i) => rows[i][s + 'toeY'] - neutral.stand[s].t);
    row('G.3', `${s} toe clearance in swing (min)`, sw.length ? Math.min(...sw) : 0, BAND.toeClear, ' m');
  }
  const cl = contacts('L')[0] ?? 0, cr = contacts('R')[0] ?? 0;
  row('G.3', 'step width at contacts', Math.abs(rows[cl].LankleL - rows[cr].RankleL), BAND.stepWidth, ' m',
    (rows[cl].LankleL < rows[cr].RankleL) ? ' — FEET CROSS OVER' : '');
  // G.4 pelvis, trunk, head
  row('G.4', 'trunk forward lean (mean)', mean('trunkLean'), BAND.trunkLean);
  row('G.4', 'trunk lean range', max('trunkLean') - min('trunkLean'), BAND.trunkRange);
  row('G.4', 'head pitch (mean, + = nose down)', mean('headPitch'), BAND.headPitch);
  row('G.4', 'head pitch range', max('headPitch') - min('headPitch'), BAND.headRange);
  row('G.4', 'pelvis rotation amplitude (±)', (max('pelvisYaw') - min('pelvisYaw')) / 2, BAND.pelvisYaw);
  row('G.4', 'shoulder-line rotation amplitude (±)', (max('thoraxYaw') - min('thoraxYaw')) / 2, BAND.thoraxYaw);
  const corr = (a, b) => { const A = col(a), Bv = col(b), ma = mean(a), mb = mean(b); let n = 0, da = 0, db = 0; for (let i = 0; i < S; i++) { n += (A[i] - ma) * (Bv[i] - mb); da += (A[i] - ma) ** 2; db += (Bv[i] - mb) ** 2; } return n / Math.sqrt(da * db || 1); };
  const cp = corr('pelvisYaw', 'thoraxYaw');
  out.push({ id: 'G.4', name: 'shoulders counter-rotate the pelvis', ok: cp < -0.3, txt: `correlation ${cp.toFixed(2)} (want < -0.3)` });
  row('G.4', 'pelvic obliquity amplitude (±)', (max('obliquity') - min('obliquity')) / 2, BAND.obliquity);
  // G.5 arms
  for (const s of ['L', 'R']) {
    row('G.5', `${s} shoulder forward peak`, max(s + 'sh'), BAND.shFwd);
    row('G.5', `${s} shoulder backward peak`, min(s + 'sh'), BAND.shBack);
    row('G.5', `${s} shoulder swing range`, max(s + 'sh') - min(s + 'sh'), BAND.shRange);
    row('G.5', `${s} arm out from the side (mean)`, mean(s + 'abd'), BAND.shAbd);
    row('G.5', `${s} elbow mean`, mean(s + 'elbow'), BAND.elbowMean);
    row('G.5', `${s} elbow range`, max(s + 'elbow') - min(s + 'elbow'), BAND.elbowRange);
    row('G.5', `${s} elbow most bent`, max(s + 'elbow'), BAND.elbowMax);
    row('G.5', `${s} elbow most open`, min(s + 'elbow'), BAND.elbowMin);
    const ce = corr(s + 'sh', s + 'elbow');
    out.push({ id: 'G.5', name: `${s} elbow bends more on the forward swing`, ok: ce > 0.2, txt: `correlation ${ce.toFixed(2)} (want > 0.2)` });
    const o = s === 'L' ? 'R' : 'L', ca = corr(s + 'sh', o + 'hip');
    out.push({ id: 'G.5', name: `${s} arm swings with the opposite leg`, ok: ca > 0.6, txt: `correlation ${ca.toFixed(2)} (want > 0.6)` });
    // G.6 hands
    row('G.6', `${s} hand height above hips (min)`, min(s + 'handH'), [BAND.handHeight[0], BAND.handHeight[1]], ' m');
    row('G.6', `${s} hand height above hips (max)`, max(s + 'handH'), [BAND.handHeight[0], BAND.handHeight[1]], ' m');
    row('G.6', `${s} hand never past the midline`, -min(s + 'handX'), [-1, BAND.handCross], ' m');
    row('G.6', `${s} hand forward reach (max)`, max(s + 'handF'), BAND.handFwd, ' m');
    row('G.6', `${s} hand backward reach (min)`, min(s + 'handF'), BAND.handFwd, ' m');
  }
  // G.7 symmetry: R half a stride later should repeat L
  const half = S / 2, dif = (k, unit) => Math.max(...rows.map((r, i) => Math.abs(r['L' + k] - rows[(i + half) % S]['R' + k])));
  for (const [k, u] of [['hip', 'deg'], ['knee', 'deg'], ['ankle', 'deg'], ['sh', 'deg'], ['elbow', 'deg']]) {
    const d = dif(k); out.push({ id: 'G.7', name: `left/right ${k} match`, ok: d <= BAND.symmetry.deg, txt: `worst ${d.toFixed(1)}° (want ≤ ${BAND.symmetry.deg})` });
  }
  return out;
}

function table(m) {
  const cols = [['hipsY', 'hipsY', 3], ['trunkLean', 'trunk', 0], ['headPitch', 'head', 0], ['pelvisYaw', 'pelv', 0], ['thoraxYaw', 'thor', 0],
    ['Lhip', 'Lhip', 0], ['Lknee', 'Lkne', 0], ['Lankle', 'Lank', 0], ['Rhip', 'Rhip', 0], ['Rknee', 'Rkne', 0], ['Rankle', 'Rank', 0],
    ['Lsh', 'Lsh', 0], ['Lelbow', 'Lelb', 0], ['Rsh', 'Rsh', 0], ['Relbow', 'Relb', 0], ['LhandH', 'LhH', 2], ['RhandH', 'RhH', 2]];
  const lines = ['ph  feet  ' + cols.map((c) => c[1].padStart(6)).join('')];
  for (let p = 0; p < N; p++) {
    const r = m.rows[Math.round(p * m.S / N)];
    lines.push(String(p).padStart(2) + '  ' + (r.Ldown ? 'L' : '.') + (r.Rdown ? 'R' : '.') + '    ' +
      cols.map(([k, , d]) => r[k].toFixed(d).padStart(6)).join(''));
  }
  return lines.join('\n');
}

// ── main ────────────────────────────────────────────────────────────────────────────────────────────
const id = argVal('--id');
const entries = (manifest.characters || manifest.assets || Object.values(manifest).filter((v) => v && v.id))
  .filter((e) => e && e.id && (id ? e.id === id : e.gaitAudit));
let fails = 0;
for (const entry of entries) {
  const group = await build(entry);
  const neutral = ankleNeutral(group);
  const m = measure(group, neutral.stand);
  if (!m) { console.log(`[FAIL] G  gait ${entry.id}: no run clip`); fails++; continue; }
  Object.assign(BAND, JOG_BAND, (m.speed || 0) >= 4 ? RUN_BAND : {});
  const isRun = (m.speed || 0) >= 4;
  const rows = checks(m, neutral);
  // G.8 fingers (owner 2026-12-17): never straight, gently folded while walking, more open while jogging
  const fRun = fingerCurl(group, 'run'), fWalk = fingerCurl(group, 'walk');
  if (fRun !== null && isRun) rows.push({ id: 'G.8', name: 'loose fists while running (curl)', ok: fRun >= BAND.fingerRun[0] && fRun <= BAND.fingerRun[1], txt: `${fRun.toFixed(0)}° (want ${BAND.fingerRun[0]}–${BAND.fingerRun[1]})` });
  if (fRun !== null && !isRun) rows.push({ id: 'G.8', name: 'fingers relaxed while jogging (curl)', ok: fRun >= BAND.fingerRun[0] && fRun <= BAND.fingerRun[1], txt: `${fRun.toFixed(0)}° (want ${BAND.fingerRun[0]}–${BAND.fingerRun[1]})` });
  if (fRun !== null && fWalk !== null && !isRun) rows.push({ id: 'G.8', name: 'fingers more open jogging than walking', ok: fWalk - fRun >= BAND.fingerOpen, txt: `walk ${fWalk.toFixed(0)}° vs jog ${fRun.toFixed(0)}° (want the jog ≥ ${BAND.fingerOpen}° more open)` });
  // G.10 walk bounce (owner 2026-12-17: "it looks like he loses 10cm of height whenever his foot touches the
  // floor"): the hips' up-down range over the walk cycle. People walking 1.2-1.6 m/s: ~3-6 cm.
  {
    const gc = group.userData.gltfChar;
    if (gc.actions.walk) {
      const hl = gc.skeleton.getBoneByName('LeftUpLeg'), hr = gc.skeleton.getBoneByName('RightUpLeg');
      gc.setMotion('walk'); for (let i = 0; i < 40; i++) gc.update(0.05);
      const dur = gc.actions.walk.getClip().duration / (gc.actions.walk.timeScale || 1);
      let lo = Infinity, hi = -Infinity;
      for (let k = 0; k < 48; k++) { gc.update(dur / 48); group.updateMatrixWorld(true); const y = (wp(hl).y + wp(hr).y) / 2; lo = Math.min(lo, y); hi = Math.max(hi, y); }
      const r = hi - lo;
      rows.push({ id: 'G.10', name: 'walk: hips up-down range (m)', ok: r >= BAND.walkBounce[0] && r <= BAND.walkBounce[1], txt: `${r.toFixed(3)} m (want ${BAND.walkBounce[0]}–${BAND.walkBounce[1]})` });
    }
  }
  // G.9 palms and finger spread, in every clip the hand is not grabbing with
  for (const clip of ['idle', 'walk', 'run']) {
    const hp = handPose(group, clip); if (!hp) continue;
    for (const s of ['L', 'R']) {
      const o = hp[s];
      rows.push({ id: 'G.9', name: `${s} palm faces in (${clip}, worst)`, ok: o.face <= BAND.palmFace, txt: `${o.face.toFixed(0)}° from facing the other hand (want ≤ ${BAND.palmFace}°)` });
      rows.push({ id: 'G.9', name: `${s} palm not up or down (${clip})`, ok: o.elevMin >= -BAND.palmElev && o.elevMax <= BAND.palmElev, txt: `${o.elevMin.toFixed(0)}…${o.elevMax.toFixed(0)}° (want within ±${BAND.palmElev}°; + = up)` });
      rows.push({ id: 'G.9', name: `${s} fingers together (${clip}, spread)`, ok: o.spread <= BAND.fingerSpread, txt: `${o.spread.toFixed(0)}° index to little finger, + = fanning apart (want ≤ ${BAND.fingerSpread}°)` });
      rows.push({ id: 'G.9', name: `${s} no gap between fingers (${clip})`, ok: Math.max(...o.gaps) <= BAND.fingerGap, txt: `index-middle ${o.gaps[0].toFixed(0)}°, middle-ring ${o.gaps[1].toFixed(0)}°, ring-little ${o.gaps[2].toFixed(0)}° (+ = apart; want each ≤ ${BAND.fingerGap}°)` });
      rows.push({ id: 'G.9', name: `${s} thumb by the index (${clip}, angle)`, ok: o.thumb <= BAND.thumbAngle, txt: `${o.thumb.toFixed(0)}° from the index finger (want ≤ ${BAND.thumbAngle}°)` });
    }
    const d = Math.abs(hp.L.elevMean - hp.R.elevMean);
    rows.push({ id: 'G.9', name: `palms mirror each other (${clip})`, ok: d <= BAND.palmMirror, txt: `L ${hp.L.elevMean.toFixed(0)}° vs R ${hp.R.elevMean.toFixed(0)}° (want within ${BAND.palmMirror}°)` });
  }
  if (args.includes('--json')) { console.log(JSON.stringify({ id: entry.id, strideTime: m.strideTime, rows: args.includes('--all') ? m.rows : m.rows.filter((_, i) => i % (m.S / N) === 0) })); continue; }
  if (id) {
    console.log(`\n${entry.id}: run clip ${m.speed ?? '?'} m/s, ${m.strideTime.toFixed(3)} s per stride, ${N} phases from left contact\n`);
    console.log(table(m) + '\n');
    // --ref <json>: the clip next to a drawn reference (docs/motion-refs/*.json), frame by frame: left thigh and
    // upper arm from vertical, knee and elbow flexion, trunk lean, head drop below its highest point (cm)
    const refPath = argVal('--ref');
    if (refPath) {
      const ref = JSON.parse(fs.readFileSync(path.resolve(refPath), 'utf8'));
      const hy = m.rows.map((r) => r.headY), hmax = Math.max(...hy);
      const K = [['thigh', 'Lthigh'], ['knee', 'Lknee'], ['upperArm', 'Lua'], ['elbow', 'Lelbow'], ['trunk', 'trunkLean']];
      console.log(`  vs ${ref.name}: rig / drawn (difference)`);
      console.log('  f  label        ' + K.map(([k]) => k.padEnd(18)).join('') + 'head drop cm');
      const err = Object.fromEntries(K.map(([k]) => [k, []]));
      for (const f of ref.frames) {
        const i = Math.round(((f.f - 1) / 12) * m.S) % m.S, r = m.rows[i];
        const cells = K.map(([k, rk]) => { const d = r[rk] - f[k]; err[k].push(Math.abs(d)); return `${r[rk].toFixed(0).padStart(4)}/${String(f[k]).padStart(4)} (${d >= 0 ? '+' : ''}${d.toFixed(0)})`.padEnd(18); });
        console.log(`  ${String(f.f).padStart(2)} ${f.label.padEnd(12)} ${cells.join('')}${((hmax - r.headY) * 100).toFixed(1).padStart(5)}/${String(f.headDrop).padStart(4)}`);
      }
      console.log('  mean |difference|: ' + K.map(([k]) => `${k} ${(err[k].reduce((a, b) => a + b, 0) / err[k].length).toFixed(0)}°`).join(', ') + '\n');
    }
    for (const r of rows) console.log(`  ${r.ok ? 'ok  ' : 'FAIL'} ${r.id} ${r.name.padEnd(40)} ${r.txt}`);
  }
  const bad = rows.filter((r) => !r.ok);
  fails += bad.length;
  console.log(`[${bad.length ? 'FAIL' : 'PASS'}] G  gait ${entry.id}: ${bad.length ? bad.length + ' check(s) — ' + bad.slice(0, 4).map((r) => r.name).join('; ') + (bad.length > 4 ? '; …' : '') : 'run cycle within the playbook bands'}`);
}
if (!entries.length) console.log('[NOTE] G  gait: no character has "gaitAudit": true yet');
process.exit(fails);
