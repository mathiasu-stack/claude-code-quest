// gardenStage.js: Sprout, the three beds, and the words Sprout understands.
//
// A script is 'verb:arg:arg | verb | ...' (gardenRounds.js). The verbs:
//   go:PLACE[:fast]   look:PLACE|up   wait:SECONDS   spin nod shake hop
//   eyes:happy|wide|closed|dots       say:TEXT (a bubble; Sprout only beeps)
//   water: flood: dig: prune: stick: squash: dry: droop: empty: good: jet:
//   puddle: splashat: + PLACE         splash (the player)
//   fuss:PLACE:COLOUR  busy hands     swap:BED:PLANTS   other plants in a bed
//   put:PLACE:THING[:n]  take:THING   hold:THING  wear:THING  ride:THING
//                                     (without THING: put it away)
//   label:PLACE:TEXT  unlabel:PLACE   notice:TEXT (without TEXT: wipe it)
//   help:PLACE,PLACE,PLACE:VERB       small helpers: look spin fuss dig flood
//   card:TEXT  a black screen with a caption    duck:PLACE    vanish  appear
// PLACE is a key of PLACES or 'player'; THING a key of THINGS in gardenKit.js.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { Brush, PLANTS, THINGS, paintMaterial, SUN } from './gardenKit.js';
import { BEDS, BED_H, HOME, NOTICE, BENCH, SHED } from './gardenLayout.js';

const DIR = 'play/assets/garden/';
// p: where the thing is; stand: where Sprout works on it; put: where things land.
const bedPlace = (b) => ({ p: [b.x, b.z], stand: [b.x, b.z + 1.4], put: [b.x, BED_H, b.z] });
export const PLACES = {
  roses: bedPlace(BEDS.roses), tulips: { ...bedPlace(BEDS.tulips), stand: [BEDS.tulips.x - 0.95, BEDS.tulips.z + 1.3] }, herbs: bedPlace(BEDS.herbs),
  bench: { p: [BENCH.x, BENCH.z], stand: [BENCH.x - 1.4, BENCH.z - 0.7], put: [BENCH.x, 0.48, BENCH.z - 0.05] },
  shed: { p: [SHED.x + 0.3, SHED.z - 1.3], stand: [SHED.x + 1.75, SHED.z - 1.4], put: [SHED.x - 0.5, 0, SHED.z - 1.9] },
  middle: { p: [0, 26.3], stand: [1.5, 26.4], put: [0, 0, 26.35] },
  corner: { p: [2.75, 30.7], stand: [1.5, 30.2], put: [2.75, 0, 30.7] },
  notice: { p: [NOTICE.x, NOTICE.z], stand: [NOTICE.x + 0.9, NOTICE.z + 1.3], put: [NOTICE.x, 0, NOTICE.z] },
};
const COLORS = { water: 0x9fdcf5, dirt: 0x6b4a30, green: 0x7dbb4e, white: 0xfff6e4, pink: 0xf58ab0, red: 0xe8452f, yellow: 0xffd34d, paper: 0xfbf6e6 };

const canThing = (b) => {
  b.lathe(0xd9a441, [[0, 0], [0.11, 0], [0.12, 0.2], [0.09, 0.22], [0.08, 0.2], [0, 0.2]], 0, -0.1, 0, { dark: 0.2 });
  b.rod(0xd9a441, 0, -0.04, -0.1, 0, 0.13, -0.32, 0.022, 0.016, 7);
  b.add(new THREE.CylinderGeometry(0.055, 0.025, 0.05, 10), 0xe8bd62, 0, 0.145, -0.34, { rx: -1 });
  b.add(new THREE.TorusGeometry(0.1, 0.012, 6, 14, Math.PI), 0xc08e35, 0, 0.1, 0.01, { ry: Math.PI / 2 });
};

let _loader = null;
export function loadModel(name) {
  if (!_loader) { _loader = new GLTFLoader(); _loader.setMeshoptDecoder(MeshoptDecoder); }
  return new Promise((res) => _loader.load(`${DIR}${name}.glb`, (g) => {
    g.scene.traverse((o) => { if (o.isMesh) { o.material.color.setScalar(SUN * 0.8); o.material.envMapIntensity = 1; o.castShadow = false; } });
    res(g.scene);
  }, undefined, () => { console.warn(`[garden] ${name}.glb did not load`); res(null); }));
}

// ── Eyes: two shapes on a small canvas, laid over the visor ─────────────────
function eyeTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.draw = (mood, open = 1) => {
    const g = c.getContext('2d'); g.clearRect(0, 0, 256, 128);
    g.fillStyle = g.strokeStyle = '#ffe9b0'; g.lineWidth = 11; g.lineCap = 'round';
    for (const x of [74, 182]) {
      g.beginPath();
      if (mood === 'closed' || open < 0.2) { g.moveTo(x - 20, 66); g.lineTo(x + 20, 66); g.stroke(); }
      else if (mood === 'happy') { g.arc(x, 78, 23, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      else if (mood === 'dots') { g.arc(x, 66, 8, 0, 7); g.fill(); }
      else { const r = mood === 'wide' ? 28 : 19; g.ellipse(x, 64, r, (mood === 'wide' ? 28 : 25) * open, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + 6, 56, 5 * open, 0, 7); g.fill(); g.fillStyle = '#ffe9b0'; }
    }
    t.needsUpdate = true;
  };
  t.draw('open');
  return t;
}
// A patch that follows the curve of the visor, found by looking at the head from the front.
function eyePatch(head, tex) {
  const g = new THREE.PlaneGeometry(0.33, 0.165, 14, 8), P = g.attributes.position, ray = new THREE.Raycaster(), o = new THREE.Vector3(), d = new THREE.Vector3(0, 0, -1);
  head.updateMatrixWorld(true);
  const origin = new THREE.Vector3().setFromMatrixPosition(head.matrixWorld);
  let last = 0.23;
  for (let i = 0; i < P.count; i++) {
    o.set(origin.x + P.getX(i), origin.y + 0.245 + P.getY(i), origin.z + 1);
    ray.set(o, d);
    const h = ray.intersectObject(head, false)[0]; if (h) last = h.point.z - origin.z;
    P.setZ(i, last + 0.006); P.setY(i, P.getY(i) + 0.245);
  }
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.renderOrder = 2;
  return m;
}

function signTexture(text, w = 512, h = 192, { bg = '#f6ecd2', fg = '#3a2a1c', size = 92 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(90,60,30,.5)'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  let s = size, lines;
  do {
    g.font = `700 ${s}px Georgia, serif`; lines = [''];
    for (const word of text.split(' ')) { const t = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${word}` : word; if (g.measureText(t).width > w - 50 && lines[lines.length - 1]) lines.push(word); else lines[lines.length - 1] = t; }
    s -= 6;
  } while (s > 22 && (lines.length * s * 1.25 > h - 30 || lines.some((l) => g.measureText(l).width > w - 40)));
  lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * (s + 6) * 1.18));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

const STOP = Symbol('stop');
const ease = (t) => t * t * (3 - 2 * t);

export class GardenStage {
  // env: { group, host, camera, player(), low, reduced(), sound: {beep, step, bell...} }
  constructor(env) {
    this.env = env;
    this.root = new THREE.Group(); env.group.add(this.root);
    this.mat = paintMaterial();
    this.time = 0; this.waits = []; this.token = 0; this.fast = false;
    this.things = []; this.labels = {}; this.puddles = []; this.jets = []; this.helpers = []; this.cache = new Map();
    this.focus = new THREE.Vector3(0, 0.7, 27.5);
    this._beds(); this._particles();
    this.bubble = document.createElement('div'); this.bubble.className = 'gd-bubble'; this.bubble.hidden = true;
    this.black = document.createElement('div'); this.black.className = 'gd-black';
    env.host.append(this.bubble, this.black);
  }

  // ── Building ──────────────────────────────────────────────────────────────
  _beds() {
    this.beds = {};
    for (const [id, b] of Object.entries(BEDS)) {
      const g = new THREE.Group(); g.position.set(b.x, 0, b.z); this.root.add(g);
      const s = new Brush(b.x * 7 + 30);
      const D = BED_H, wood = 0x9a6a42;
      for (const z of [-1, 1]) s.box(wood, 0, D / 2 + 0.02, z * (b.d / 2), b.w + 0.1, D + 0.06, 0.09, { dark: 0.3 });
      for (const x of [-1, 1]) s.box(wood, x * (b.w / 2), D / 2 + 0.02, 0, 0.09, D + 0.06, b.d, { dark: 0.3 });
      g.add(new THREE.Mesh(s.geometry(), this.mat));
      const soilB = new Brush(b.x + 40), r = soilB.r;
      soilB.box(0xffffff, 0, D / 2, 0, b.w - 0.08, D, b.d - 0.08);
      for (let i = 0; i < 70; i++) soilB.ball(0xffffff, (r() - 0.5) * (b.w - 0.25), D, (r() - 0.5) * (b.d - 0.25), 0.03 + r() * 0.05, { sy: 0.5, seg: 5, rows: 3 });
      const soilM = this.mat.clone(), soil = new THREE.Mesh(soilB.geometry(), soilM); g.add(soil);
      const holder = new THREE.Group(); holder.position.y = D; g.add(holder);
      this.beds[id] = { id, w: b.w, d: b.d, group: g, soilM, holder, kind: null, tint: this.mat.clone(), health: 1, healthTo: 1, wet: 0.4, wetTo: 0.4, tall: 1, tallTo: 1, sq: 1, hole: null };
      this._plant(id, id);
    }
  }
  _plant(id, kind) {
    const bed = this.beds[id];
    if (bed.kind === kind && bed.holder.children.length) return;
    for (const c of [...bed.holder.children]) bed.holder.remove(c);
    bed.kind = kind;
    if (!kind) return;
    const key = `plant:${kind}`;
    if (!this.cache.has(key)) { const b = new Brush(kind.length * 13 + 5); PLANTS[kind](b, bed.w - 0.1, bed.d - 0.1); this.cache.set(key, b.geometry()); }
    bed.holder.add(new THREE.Mesh(this.cache.get(key), bed.tint));
  }
  _particles() {
    const n = this.env.low ? 120 : 260;
    const g = new THREE.IcosahedronGeometry(1, 0);
    const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.6 }), n);
    m.material.color.setScalar(SUN); m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const c = new THREE.Color(1, 1, 1); for (let i = 0; i < n; i++) m.setColorAt(i, c);
    this.parts = { mesh: m, n, next: 0, list: Array.from({ length: n }, () => ({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), s: 0.03 })), dirty: true };
    m.count = 0;
    this.root.add(m);
  }
  spray(x, y, z, n, color, { up = 2, out = 1, size = 0.03, life = 0.8, dir = null } = {}) {
    if (this.fast) return;
    const c = new THREE.Color(color);
    for (let i = 0; i < n; i++) {
      const k = this.parts.next = (this.parts.next + 1) % this.parts.n, q = this.parts.list[k];
      q.life = life * (0.7 + Math.random() * 0.6); q.p.set(x, y, z); q.s = size * (0.6 + Math.random() * 0.8);
      const t = Math.random() * 6.283, o = out * Math.sqrt(Math.random());
      q.v.set(Math.cos(t) * o, up * (0.6 + Math.random() * 0.6), Math.sin(t) * o); if (dir) q.v.add(dir);
      this.parts.mesh.setColorAt(k, c);
    }
    this.parts.mesh.instanceColor.needsUpdate = true;
  }

  // Sprout and the helpers. Resolves when the model is in (or a stand-in is).
  async load() {
    const model = await loadModel('sprout');
    this.eyes = eyeTexture(); this.mood = 'open';
    this.model = model || this._standIn();
    this.sprout = this._robot(this.model, 1.2);
    this.root.add(this.sprout.g);
    this.sprout.yaw = Math.PI;
    this.home();
  }
  _standIn() {   // only if the file is missing
    const g = new THREE.Group(), make = (n, y, f) => { const b = new Brush(1); f(b); const m = new THREE.Mesh(b.geometry(), this.mat); m.name = n; m.position.y = y; g.add(m); };
    make('body', 0, (b) => { b.add(new THREE.CylinderGeometry(0.21, 0.21, 0.13, 20), 0x6b3a2a, 0, 0.07, 0); b.ball(0xf0e8d6, 0, 0.32, 0, 0.18, { sy: 1.1 }); });
    make('head', 0.5, (b) => { b.ball(0xf0e8d6, 0, 0.23, 0, 0.23); b.ball(0x15161a, 0, 0.24, 0.05, 0.2); });
    return g;
  }
  _robot(model, scale) {
    const g = new THREE.Group(), lift = new THREE.Group(), m = model.clone(true); g.add(lift); lift.add(m); g.scale.setScalar(scale);
    const get = (n) => { let r = null; m.traverse((o) => { if (!r && o.name === n) r = o; }); return r; };
    const head = get('head'), parts = { head, armL: get('armL'), armR: get('armR') };
    const joint = new Brush(1);
    joint.rod(0x1d1e22, 0, 0.44, 0, 0, 0.56, 0, 0.1, 0.1, 12); for (const s of [-1, 1]) joint.ball(0x1d1e22, s * 0.172, 0.435, 0.01, 0.035, { seg: 8, rows: 6 });
    lift.add(new THREE.Mesh(joint.geometry(), this.mat));
    if (head) { const e = this._eyeGeo ? new THREE.Mesh(this._eyeGeo, this._eyeMat) : eyePatch(head, this.eyes); this._eyeGeo = e.geometry; this._eyeMat = e.material; e.renderOrder = 2; head.add(e); }
    const hold = new THREE.Group(); hold.position.set(0, 0.36, 0.33); hold.rotation.y = Math.PI; lift.add(hold);
    const wear = new THREE.Group(); wear.position.set(0, 0.42, 0); (head || lift).add(wear);
    const ride = new THREE.Group(); ride.rotation.y = Math.PI; g.add(ride);
    const shade = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), this._shadeMat ||= new THREE.MeshBasicMaterial({ color: 0x0c1a08, transparent: true, opacity: 0.32, depthWrite: false }));
    shade.rotation.x = -Math.PI / 2; shade.position.y = 0.03; g.add(shade);
    return { g, lift, ...parts, hold, wear, ride, shade, yaw: Math.PI, yawTo: Math.PI, headYaw: 0, headTo: 0, pitch: 0, pitchTo: 0, lean: 0, leanTo: 0, arms: 0, armsTo: 0, seat: 0, seatTo: 0, hop: 0, phase: Math.random() * 6, speed: 0 };
  }
  thing(kind) {
    const key = `thing:${kind}`;
    if (!this.cache.has(key)) { const b = new Brush(kind.length * 31 + 7); (kind === 'can' ? canThing : THINGS[kind] || THINGS.paper)(b); this.cache.set(key, b.geometry()); }
    return new THREE.Mesh(this.cache.get(key), this.mat);
  }

  // ── Running a script ──────────────────────────────────────────────────────
  wait(s) {
    if (this.fast || s <= 0) return Promise.resolve();
    const token = this.token;
    return new Promise((res, rej) => this.waits.push({ until: this.time + s, res: () => (token === this.token ? res() : rej(STOP)), rej }));
  }
  async tween(s, f) {
    if (this.fast) { f(1); return; }
    const t0 = this.time, token = this.token;
    for (;;) { const k = Math.min(1, (this.time - t0) / s); f(k); if (k >= 1 || this.fast) { f(1); return; } await this.wait(0.0001); if (token !== this.token) throw STOP; }
  }
  async run(script, { fast = false } = {}) {
    const token = ++this.token; this._flush(); this.fast = fast; this.running = true;
    try {
      for (const step of String(script || '').split('|')) {
        const s = step.trim(); if (!s) continue;
        const i = s.indexOf(':'), verb = i < 0 ? s : s.slice(0, i), rest = i < 0 ? '' : s.slice(i + 1);
        const args = ['say', 'card', 'notice'].includes(verb) ? [rest] : rest.split(':');
        const f = this[`do_${verb}`];
        if (!f) { console.warn('[garden] unknown verb', verb); continue; }
        await f.apply(this, args);
        if (token !== this.token) return false;
      }
      return true;
    } catch (e) { if (e !== STOP) console.warn('[garden]', e); return false; } finally { if (token === this.token) { this.running = false; this.fast = false; } }
  }
  skip() { this.fast = true; this._flush(true); this.black.classList.remove('on'); }
  _flush(ok = false) { const w = this.waits; this.waits = []; for (const x of w) ok ? x.res() : x.rej(STOP); }

  // Back to a tidy garden.
  reset() {
    this.token++; this._flush(); this.fast = false; this.running = false;
    for (const t of this.things) this.root.remove(t.mesh); this.things = [];
    for (const id of Object.keys(this.labels)) this._unlabel(id);
    for (const p of this.puddles) this.root.remove(p); this.puddles = []; this.jets = [];
    for (const h of this.helpers) this.root.remove(h.g); this.helpers = [];
    for (const [id, b] of Object.entries(this.beds)) {
      this._plant(id, id); Object.assign(b, { healthTo: 1, wetTo: 0.4, tallTo: 1, sq: 1 }); b.holder.visible = true;
      if (b.hole) { b.group.remove(b.hole); b.hole = null; }
    }
    const s = this.sprout; if (s) { s.hold.clear(); s.wear.clear(); s.ride.clear(); s.seatTo = 0; s.g.visible = true; s.g.scale.setScalar(1.2); s.leanTo = 0; }
    this.setMood('open'); this.hush(); this.do_notice('');
    this.black.classList.remove('on');
  }
  home(x = HOME[0], z = HOME[1]) { const s = this.sprout; if (!s) return; s.g.position.set(x, 0, z); s.yaw = s.yawTo = Math.PI; }
  hush() { this.bubble.hidden = true; this.saying = null; }
  setMood(m) { this.mood = m; this.eyes?.draw(m); }

  // ── Places ────────────────────────────────────────────────────────────────
  place(name) {
    if (name === 'player') { const p = this.env.player().position; return { p: [p.x, p.z], stand: [p.x - 1.05, p.z + 0.75], put: [p.x + 0.35, 0.02, p.z + 0.55] }; }
    return PLACES[name] || PLACES.middle;
  }
  _face(x, z) { const s = this.sprout; s.yawTo = Math.atan2(x - s.g.position.x, z - s.g.position.z); }

  // ── Verbs ─────────────────────────────────────────────────────────────────
  async do_go(name, how) {
    const s = this.sprout, pl = this.place(name), [x, z] = pl.stand, a = s.g.position.clone(), d = Math.hypot(x - a.x, z - a.z);
    if (d > 0.1) {
      this._face(x, z); s.headTo = 0; s.pitchTo = 0; s.leanTo = 0.16;
      await this.wait(0.12);
      const v = how === 'fast' ? 7 : 3.4; this.env.sound?.('go');
      await this.tween(Math.max(0.25, d / v), (k) => { const e = ease(k); s.g.position.set(a.x + (x - a.x) * e, 0, a.z + (z - a.z) * e); });
      s.leanTo = 0;
    }
    this._face(...pl.p); if (this.fast) s.yaw = s.yawTo;
    await this.wait(0.25);
  }
  async do_look(name) {
    const s = this.sprout;
    if (name === 'up') { s.pitchTo = -0.5; s.headTo = 0; } else {
      const pl = name === 'book' ? PLACES.corner : this.place(name);
      let d = Math.atan2(pl.p[0] - s.g.position.x, pl.p[1] - s.g.position.z) - s.yawTo; d = Math.atan2(Math.sin(d), Math.cos(d));
      if (Math.abs(d) > 1.1) { s.yawTo += d; s.headTo = 0; } else s.headTo = d;
      s.pitchTo = name === 'player' ? -0.12 : 0.15;
    }
    await this.wait(0.45);
  }
  do_wait(t) { return this.wait(+t || 0.5); }
  async do_spin() { const s = this.sprout, y = s.yawTo; this.env.sound?.('spin'); await this.tween(0.7, (k) => { s.yaw = s.yawTo = y + ease(k) * Math.PI * 2; }); s.yaw = s.yawTo = y; }
  async do_nod() { const s = this.sprout; for (const p of [0.3, -0.05, 0.3, 0]) { s.pitchTo = p; await this.wait(0.15); } }
  async do_shake() { const s = this.sprout; for (const p of [0.4, -0.4, 0.4, 0]) { s.headTo = p; await this.wait(0.16); } }
  async do_hop() { this.sprout.hop = 1; await this.wait(0.45); }
  do_eyes(m) { this.setMood(m); }
  async do_say(text) {
    const s = this.sprout;
    this.saying = s; this.bubble.textContent = text; this.bubble.hidden = false; this.env.say?.(text);
    if (!this.fast) for (let i = 0; i < Math.min(5, 2 + text.length / 16); i++) this.env.sound?.('talk', i);
    s.hop = 0.35;
    await this.wait(Math.min(4.6, 1.15 + text.length * 0.045));
    this.saidAt = this.time;
  }
  async do_card(text) {
    this.hush();
    if (this.fast) return;
    this.black.textContent = text; this.black.classList.add('on'); this.env.say?.(text);
    await this.wait(1.7); this.black.classList.remove('on'); await this.wait(0.45);
  }

  async _pour(name, amount) {
    const s = this.sprout, pl = this.place(name), bed = this.beds[name];
    s.hold.clear(); s.hold.add(this.thing('can')); s.armsTo = 1; s.pitchTo = 0.2; await this.wait(0.25);
    this.env.sound?.('water');
    const [x, z] = pl.p, n = amount > 1 ? 12 : 7;
    for (let i = 0; i < 8 * amount; i++) {
      const fx = x + (Math.random() - 0.5) * (bed ? bed.w * 0.8 : 1), fz = z + (Math.random() - 0.5) * (bed ? bed.d * 0.7 : 0.6), q = s.g.position;
      const hx = q.x + Math.sin(s.yaw) * 0.55, hz = q.z + Math.cos(s.yaw) * 0.55, T = 0.55;
      this.spray(hx, 0.75, hz, n, i % 3 ? COLORS.water : 0xd8f3ff, { up: 1.7, out: 0.5, size: 0.022, life: 0.6, dir: new THREE.Vector3((fx - hx) / T, 0.6, (fz - hz) / T) });
      await this.wait(0.13);
    }
    if (bed) { bed.wetTo = amount > 1 ? 1.5 : 1; bed.healthTo = amount > 1 ? 0.75 : 1; }
    s.armsTo = 0; s.pitchTo = 0; s.hold.clear();
  }
  do_water(name) { return this._pour(name, 1); }
  async do_flood(name) { await this._pour(name, 1.6); this.do_puddle(name); await this.wait(0.4); }
  do_puddle(name) {
    const [x, z] = this.place(name).p, m = new THREE.Mesh(new THREE.CircleGeometry(1, 26), this._puddle ||= new THREE.MeshStandardMaterial({ color: 0x8fcbe6, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.78, depthWrite: false }));
    this._puddle.color.setRGB(0.62, 1.05, 1.35);
    const n = this.puddles.length; m.rotation.x = -Math.PI / 2; m.position.set(x, 0.045 + n * 0.004, z - (this.beds[name] ? 0.25 : 0)); m.scale.setScalar(0.01); m.userData.to = [this.beds[name] ? 2.05 : 1.2, this.beds[name] ? 1.3 : 0.85]; m.renderOrder = 1;
    this.root.add(m); this.puddles.push(m); if (this.fast) m.scale.set(...m.userData.to, 1);
  }
  async do_splash() { await this._pour('player', 0.8); const [x, z] = this.place('player').p; this.spray(x, 0.4, z, 26, COLORS.water, { up: 2.6, out: 1.4, size: 0.028 }); this.do_puddle('player'); this.env.sound?.('splash'); await this.wait(0.4); }
  async do_splashat(name) { const [x, z] = this.place(name).p; this.spray(x, 0.8, z, 34, COLORS.water, { up: 2.4, out: 2.2, size: 0.03 }); this.env.sound?.('splash'); const b = this.beds[name]; if (b) b.wetTo = 1; await this.wait(0.15); }
  async do_jet(name) { const [x, z] = this.place(name).p; this.jets.push({ x, z }); this.do_puddle(name); this.setMood('wide'); this.env.sound?.('splash'); await this.wait(1.1); }

  async _busy(x, z, color, t = 1.1, arms = 1) {
    const s = this.sprout; s.armsTo = arms; s.pitchTo = 0.25; this.env.sound?.('work');
    for (let i = 0; i < t / 0.16; i++) { this.spray(x + (Math.random() - 0.5) * 1.6, 0.35, z + (Math.random() - 0.5) * 0.7, 6, color, { up: 2.1, out: 1, size: 0.034 }); s.hop = 0.25; await this.wait(0.16); }
    s.armsTo = 0; s.pitchTo = 0;
  }
  async do_fuss(name, color = 'green') { const [x, z] = this.place(name).p; await this._busy(x, z, COLORS[color] || COLORS.green); }
  async do_dig(name) {
    const [x, z] = this.place(name).p; await this._busy(x, z, COLORS.dirt, 1.3); this._hole(name); await this.wait(0.3);
  }
  _hole(name) {
    const [x, z] = this.place(name).p, b = new Brush(name.length + 3), r = b.r, bed = this.beds[name], y = bed ? BED_H + 0.01 : 0.02;
    b.add(new THREE.CircleGeometry(0.62, 18), 0x2a1c12, 0, y + 0.012, 0, { rx: -Math.PI / 2, sx: 1.25 });
    for (let i = 0; i < 26; i++) { const t = r() * 6.283; b.ball([0x6b4a30, 0x7a5638, 0x5a3f2a][i % 3], Math.cos(t) * (0.78 + r() * 0.24), y + 0.02, Math.sin(t) * (0.6 + r() * 0.2), 0.11 + r() * 0.1, { sy: 0.7, seg: 6, rows: 4 }); }
    b.add(new THREE.ConeGeometry(0.5, 0.52, 9), 0x6b4a30, 1.12, y + 0.24, 0.12, { dark: 0.3 });
    const m = new THREE.Mesh(b.geometry(), this.mat); m.position.set(x, 0, z); this.root.add(m); this.things.push({ mesh: m, kind: 'hole', born: this.time, own: true });
    if (bed) { bed.holder.visible = false; if (bed.kind === 'roses' || bed.kind === 'tulips') { const w = this.thing(bed.kind === 'roses' ? 'redroses' : 'weeds'); w.position.set(x - 1.1, BED_H + 0.07, z - 0.1); w.rotation.z = 1.2; if (bed.kind === 'tulips') w.rotation.z = 0; this.root.add(w); this.things.push({ mesh: w, kind: 'lying', born: this.time }); } }
  }
  async do_prune(name) { await this.do_fuss(name, 'green'); this.beds[name].tallTo = 0.82; }
  async do_stick(name) { await this.do_fuss(name, 'green'); await this.do_fuss(name, 'pink'); this.beds[name].tallTo = 0.16; }
  do_squash(name) { this.beds[name].sq = 0.35; }
  do_dry(name) { const b = this.beds[name]; b.healthTo = 0.25; b.wetTo = 0; if (this.fast) { b.health = 0.25; b.wet = 0; } }
  async do_droop(name) { this.do_dry(name); await this.wait(0.6); }
  do_empty(name) { this.beds[name].holder.visible = false; }
  async do_good(name) {
    const b = this.beds[name], [x, z] = this.place(name).p; if (b) { b.healthTo = 1; }
    for (let i = 0; i < 3; i++) this.spray(x + (i - 1) * 0.9, 0.6, z, 7, COLORS.yellow, { up: 2.2, out: 0.8, size: 0.022, life: 1 });
    this.env.sound?.('good'); await this.wait(0.45);
  }
  do_swap(name, kind) { this._plant(name, kind); this.beds[name].holder.visible = true; }

  async do_put(name, kind, n = 1) {
    const pl = this.place(name), m = this.thing(kind), [x, y, z] = pl.put, bed = this.beds[name];
    m.position.set(x + (n - 1) * -0.5, y, z + (n - 1) * 0.35);
    if (kind === 'redpots' && bed) m.position.set(x, 0, z - 1.05);
    if (kind === 'bird' && bed) m.position.set(x + 1.42, BED_H + 0.74, z - 0.24);
    if (kind === 'fish') m.position.y = BED_H - 0.1;
    if (kind === 'daisy' && name === 'roses') m.position.set(x - 1.95, 0, z);
    if (['papers', 'cabbage'].includes(kind) && bed) m.position.set(x, 0.02, z - 1.05);
    if (kind === 'cabbage') m.position.y = 0.14;
    if (kind === 'weeds' && name === 'player') { m.position.x = x - 0.35 + (n - 2) * 0.4; m.position.z = z - 0.1; }
    this.root.add(m); const t = { mesh: m, kind, born: this.fast ? -9 : this.time }; this.things.push(t); if (!this.fast) m.scale.setScalar(0.01);
    if (!this.fast) this.env.sound?.('pop');
    await this.wait(0.35);
  }
  do_take(kind) { this.things = this.things.filter((t) => { if (t.kind !== kind) return true; this.root.remove(t.mesh); return false; }); }
  async _slot(slot, kind) { slot.clear(); if (kind) { slot.add(this.thing(kind)); this.env.sound?.('pop'); } await this.wait(0.3); }
  do_hold(kind) { this.sprout.armsTo = kind ? 0.55 : 0; return this._slot(this.sprout.hold, kind); }
  do_wear(kind) { return this._slot(this.sprout.wear, kind); }
  do_ride(kind) { this.sprout.seatTo = kind ? 1.62 : 0; return this._slot(this.sprout.ride, kind); }

  _unlabel(id) { const l = this.labels[id]; if (!l) return; this.root.remove(l); l.traverse((o) => { if (o.material?.map) { o.material.map.dispose(); o.material.dispose(); } }); delete this.labels[id]; }
  do_unlabel(id) { this._unlabel(id); }
  async do_label(id, text) {
    this._unlabel(id);
    const g = new THREE.Group(), b = new Brush(2), pl = this.place(id), bed = this.beds[id];
    b.rod(0x8a5a35, 0, 0, 0.03, 0, 0.62, 0.03, 0.022, 0.022, 6); b.box(0x8a5a35, 0, 0.62, 0.015, 0.66, 0.27, 0.03);
    g.add(new THREE.Mesh(b.geometry(), this.mat));
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.23), new THREE.MeshBasicMaterial({ map: signTexture(text) })); m.rotation.y = Math.PI; m.position.set(0, 0.62, -0.004); g.add(m);
    if (id === 'shed') g.position.set(SHED.x + 0.75, 0.25, SHED.z - 1.75); else if (id === 'bench') g.position.set(pl.p[0] + 0.3, 0.25, pl.p[1] - 0.45); else g.position.set(pl.p[0] - (bed ? 0.95 : 0), 0, pl.p[1] - (bed ? bed.d / 2 + 0.16 : 0));
    g.scale.setScalar(1.55);
    this.root.add(g); this.labels[id] = g; if (!this.fast) this.env.sound?.('pop'); await this.wait(0.35);
  }
  do_notice(text) {
    if (!this.board) {
      const g = new THREE.Group(), b = new Brush(4);
      for (const s of [-1, 1]) b.box(0x7a4f2e, s * 0.5, 0.78, 0, 0.08, 1.56, 0.08); b.box(0x8a5a35, 0, 1.1, 0.01, 1, 0.78, 0.05); b.box(0x9a6a42, 0, 1.53, 0, 1.24, 0.08, 0.2);
      for (const s of [-1, 1]) b.ball(0xd9a441, s * 0.5, 1.62, 0, 0.045);
      g.add(new THREE.Mesh(b.geometry(), this.mat));
      this.boardFace = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.7), new THREE.MeshBasicMaterial()); this.boardFace.position.set(0, 1.1, 0.04); g.add(this.boardFace);
      g.position.set(NOTICE.x, 0, NOTICE.z); g.rotation.y = NOTICE.rotY; this.root.add(g); this.board = g;
    }
    if (this.boardText === text) return;
    this.boardText = text; this.boardFace.material.map?.dispose();
    this.boardFace.material.map = signTexture(text || 'GARDEN RULES', 512, 390, text ? { size: 76 } : { bg: '#c9a878', fg: 'rgba(70,45,25,.75)', size: 54 }); this.boardFace.material.needsUpdate = true;
    if (!this.fast && text) { this.env.sound?.('pop'); return this.wait(0.7); }
  }

  async do_help(places, verb = 'look') {
    const list = places.split(',');
    if (!this.helpers.length) list.forEach(() => { const h = this._robot(this.model, 0.56); this.root.add(h.g); this.helpers.push(h); });
    this.env.sound?.('go');
    const from = this.sprout.g.position, start = this.helpers.map((h, i) => { h.g.position.set(from.x + (i - 1) * 0.5, 0, from.z - 0.5); return h.g.position.clone(); });
    const same = list.every((p) => p === list[0]);
    const ends = list.map((p, i) => { const pl = this.place(p), t = (i / list.length) * 6.283; return same ? [pl.p[0] + Math.cos(t) * 0.75, pl.p[1] - 1.25 + Math.sin(t) * 0.35] : [pl.p[0] + 0.3, pl.p[1] - 1.15]; });
    this.helpers.forEach((h, i) => { h.yawTo = Math.atan2(ends[i][0] - start[i].x, ends[i][1] - start[i].z); });
    await this.tween(1.1, (k) => this.helpers.forEach((h, i) => { const e = ease(k); h.g.position.set(start[i].x + (ends[i][0] - start[i].x) * e, 0, start[i].z + (ends[i][1] - start[i].z) * e); }));
    this.helpers.forEach((h, i) => { const c = this.place(list[i]).p; h.yawTo = verb === 'look' && !same ? Math.PI : same && verb !== 'flood' && verb !== 'dig' ? Math.atan2(c[0] - h.g.position.x, c[1] - 1.25 - h.g.position.z) : 0; });
    if (verb === 'look') { await this.wait(0.7); return; }
    if (verb === 'spin') { const y = this.helpers.map((h) => h.yawTo); await this.tween(1.6, (k) => this.helpers.forEach((h, i) => { h.yaw = h.yawTo = y[i] + k * 12; const c = this.place(list[i]).p, t = (i / 3) * 6.283 + k * 7; h.g.position.set(c[0] + Math.cos(t) * 0.8, 0, c[1] - 1.3 + Math.sin(t) * 0.4); })); return; }
    for (let i = 0; i < 9; i++) {
      this.helpers.forEach((h, j) => { h.hop = 0.35; h.armsTo = 1; const [x, z] = this.place(list[j]).p; this.spray(x + (Math.random() - 0.5) * 1.8, verb === 'flood' ? 0.9 : 0.35, z, 5, verb === 'flood' ? COLORS.water : verb === 'dig' ? COLORS.dirt : COLORS.green, { up: 1.9, out: 1, size: 0.03 }); });
      if (i % 3 === 0) this.env.sound?.(verb === 'flood' ? 'water' : 'work');
      await this.wait(0.17);
    }
    this.helpers.forEach((h) => { h.armsTo = 0; h.yawTo = Math.PI; });
    for (const p of new Set(list)) { if (verb === 'dig') this._hole(p); if (verb === 'flood') { this.do_puddle(p); if (this.beds[p]) this.beds[p].wetTo = 1.5; } }
    await this.wait(0.4);
  }
  async do_duck(name) {
    const m = this.thing('duck'), [x, z] = this.place(name).p; this.root.add(m); const t = { mesh: m, kind: 'duck', born: -9 }; this.things.push(t); this.env.sound?.('duck');
    const a = [-8.6, 23.4]; m.rotation.y = Math.atan2(-(x - a[0]), -(z - a[1]));
    await this.tween(1.8, (k) => { m.position.set(a[0] + (x - a[0]) * k, BED_H * k * k + Math.abs(Math.sin(k * 22)) * 0.05, a[1] + (z - a[1]) * k); m.rotation.z = Math.sin(k * 22) * 0.12; });
    m.rotation.set(0, 0.3, 0); this.beds[name].tallTo = 0.45; this.env.sound?.('duck'); await this.wait(0.7);
  }
  async do_vanish() { this.hush(); const g = this.sprout.g; await this.tween(0.35, (k) => g.scale.setScalar(1.2 * Math.max(0.01, 1 - k))); g.visible = false; }
  async do_appear() { const g = this.sprout.g; g.visible = true; await this.tween(0.35, (k) => g.scale.setScalar(1.2 * Math.max(0.01, k))); }

  // ── Every frame ───────────────────────────────────────────────────────────
  update(dt, idle) {
    this.time += dt;
    if (this.waits.length) { const due = this.waits.filter((w) => w.until <= this.time); if (due.length) { this.waits = this.waits.filter((w) => w.until > this.time); for (const w of due) w.res(); } }
    const soft = (r) => 1 - Math.exp(-dt * r);
    for (const b of Object.values(this.beds)) {
      b.health += (b.healthTo - b.health) * soft(2.2); b.wet += (b.wetTo - b.wet) * soft(2); b.tall += (b.tallTo - b.tall) * soft(6);
      const h = b.health; b.holder.scale.set(1, (0.5 + 0.5 * h) * b.tall * b.sq, b.sq < 1 ? 0.75 : 1);
      const dry = Math.max(0, 0.75 - h) * 2;   // 0..1: green turns straw brown, or nobody sees that the bed is dry
      b.tint.color.setRGB(SUN * (0.98 + 0.02 * h + 1.5 * dry), SUN * (0.62 + 0.38 * h + 0.25 * dry), SUN * (0.45 + 0.55 * h - 0.2 * dry));
      const w = Math.min(1, b.wet); b.soilM.color.setRGB(SUN * (0.34 - 0.21 * w), SUN * (0.23 - 0.15 * w), SUN * (0.15 - 0.1 * w));
    }
    for (const t of this.things) if (this.time - t.born < 0.5) { const k = (this.time - t.born) / 0.4; t.mesh.scale.setScalar(Math.max(0.01, k >= 1 ? 1 : 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2))); } else if (t.mesh.scale.x !== 1) t.mesh.scale.setScalar(1);
    for (const p of this.puddles) { p.scale.x += (p.userData.to[0] - p.scale.x) * soft(3); p.scale.y += (p.userData.to[1] - p.scale.y) * soft(3); }
    for (const j of this.jets) this.spray(j.x, 0.1, j.z, 3, COLORS.water, { up: 6.2, out: 0.9, size: 0.035, life: 1.2 });
    this._tickParts(dt);
    if (!this.sprout) return;
    if (idle) this._idle();
    this._blink(dt);
    for (const s of [this.sprout, ...this.helpers]) this._pose(s, dt, soft);
    if (!this.bubble.hidden && this.saying) this._bubbleAt();
    if (this.sprout.g.visible) this.focus.lerp(this.sprout.g.position, soft(2.5));
  }
  _pose(s, dt, soft) {
    s.phase += dt; const T = s.phase;
    let d = s.yawTo - s.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); s.yaw += d * soft(9);
    s.headYaw += (s.headTo - s.headYaw) * soft(9); s.pitch += (s.pitchTo - s.pitch) * soft(10); s.lean += (s.leanTo - s.lean) * soft(7); s.arms += (s.armsTo - s.arms) * soft(10); s.seat += (s.seatTo - s.seat) * soft(6);
    s.hop = Math.max(0, s.hop - dt * 2.6);
    s.g.rotation.y = s.yaw;
    s.lift.position.y = 0.1 + Math.sin(T * 2.1) * 0.025 + Math.sin(Math.min(1, s.hop) * Math.PI) * 0.16 + s.seat;
    s.lift.rotation.set(s.lean, 0, Math.sin(T * 1.6) * 0.02);
    if (s.head) s.head.rotation.set(s.pitch - s.lean * 0.6, s.headYaw + Math.sin(T * 0.7) * 0.05, Math.sin(T * 1.1) * 0.03);
    const swing = Math.sin(T * 2.1) * 0.08;
    if (s.armL) s.armL.rotation.set(-s.arms * 1.25 + swing, 0, 0.06); if (s.armR) s.armR.rotation.set(-s.arms * 1.25 - swing, 0, -0.06);
    s.shade.visible = s.seat < 0.2;
  }
  _blink(dt) { this._bl = (this._bl ?? 2) - dt; if (this._bl < 0 && this.mood === 'open') { if (!this._shut) { this.eyes.draw('open', 0.1); this._shut = true; this._bl = 0.11; } else { this.eyes.draw('open'); this._shut = false; this._bl = 1.6 + Math.random() * 3; } } }
  // Between rounds Sprout pays attention: it looks at the player, and now and then potters about.
  _idle() {
    const s = this.sprout, p = this.env.player().position;
    let d = Math.atan2(p.x - s.g.position.x, p.z - s.g.position.z) - s.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
    if (Math.abs(d) > 1) s.yawTo = s.yaw + d; s.headTo = Math.max(-0.9, Math.min(0.9, d)); s.pitchTo = -0.08;
  }
  _tickParts(dt) {
    const P = this.parts, m4 = this._m4 ||= new THREE.Matrix4(); let any = false;
    P.list.forEach((q, i) => {
      if (q.life <= 0 && !q.on) return;
      any = true; q.life -= dt; q.on = q.life > 0; q.v.y -= 7.5 * dt; q.p.addScaledVector(q.v, dt); if (q.p.y < 0.03) { q.p.y = 0.03; q.v.set(0, 0, 0); q.life -= dt * 2; }
      const s = q.on ? q.s * Math.min(1, q.life * 5) : 0; m4.makeScale(s, s, s).setPosition(q.p); P.mesh.setMatrixAt(i, m4);
    });
    if (any) { P.mesh.count = P.n; P.mesh.instanceMatrix.needsUpdate = true; } else P.mesh.count = 0;
  }
  _bubbleAt() {
    const v = this._bv ||= new THREE.Vector3(), g = this.saying.g; v.set(g.position.x, 1.66 + this.saying.seat, g.position.z).project(this.env.camera());
    const w = this.env.host.clientWidth - (this.clear || 0), h = this.env.host.clientHeight, half = Math.min(150, w * 0.4);
    const off = v.z > 1; this.bubble.style.visibility = off ? 'hidden' : '';
    this.bubble.style.left = `${Math.max(half + 8, Math.min(w - half - 8, (v.x * 0.5 + 0.5) * this.env.host.clientWidth))}px`; this.bubble.style.top = `${Math.max(this.bubble.offsetHeight + 16, (-v.y * 0.5 + 0.5) * h)}px`;
  }
  dispose() { this.token++; this._flush(); this.bubble.remove(); this.black.remove(); }
}
