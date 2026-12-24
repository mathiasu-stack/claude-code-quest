// stationKit.js: the building blocks of the hands-on stations (stations.js).
//
// A station's rig (stationRigs*.js) is a set of parts made in code, and a few
// short acts that move them. The kit gives a rig:
//   still(fn)            one painted mesh (gardenKit Brush) that never moves
//   part(fn, x, y, z)    the same, but it can move
//   card(spec, w, h, …)  a sheet, sign or label with text; write() changes it
//   lamp(x, y, z)        a small light bulb; light(lamp, colour | 0)
//   to(part, {…}, s)     move, turn or scale a part; returns a promise
//   say(text)            what Claude answers, on the station's own screen
//   snap() / restore()   remember and bring back everything (after a wrong try)
// With `fast` on, every act is done at once: that is how a station that was
// finished on an earlier visit gets its finished look, and what Skip does.
//
// Nothing here casts light, and nothing runs while no part is moving.

import * as THREE from 'three';
import { Brush } from './gardenKit.js';

export const C = { navy: 0x1f3157, ink: 0x16213c, gold: 0xd9a441, oak: 0x9a6638, oakD: 0x6f4526, paper: 0xf7f1e0, steel: 0x9aa3b0, red: 0xc8452f, green: 0x3f9a5b, blue: 0x3f72c4, teal: 0x2f8f8a, cream: 0xe9dfc8, grey: 0x7d8696, plum: 0x7a4a78 };
export const LIT = { gold: 0xffc14d, green: 0x58e07f, red: 0xff5a44, blue: 0x6fb4ff, white: 0xfff2d0 };
const HIDE = 0.001;
const EASE = {
  io: (t) => t * t * (3 - 2 * t), in: (t) => t * t, out: (t) => 1 - (1 - t) * (1 - t),
  back: (t) => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2),
  drop: (t) => (t < 0.7 ? Math.pow(t / 0.7, 2) : 1 - 0.12 * Math.sin(((t - 0.7) / 0.3) * Math.PI)),
};
const FONT = { sans: '"Segoe UI", "Helvetica Neue", Arial, sans-serif', serif: 'Georgia, "Times New Roman", serif', mono: 'Consolas, Menlo, monospace', hand: '"Segoe Print", "Bradley Hand", "Comic Sans MS", cursive' };
const css = (c) => (typeof c === 'number' ? `#${c.toString(16).padStart(6, '0')}` : c);

function wrapLines(g, text, max) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const w of para.split(' ')) { const t = line ? `${line} ${w}` : w; if (line && g.measureText(t).width > max) { out.push(line); line = w; } else line = t; }
    out.push(line);
  }
  return out;
}

export class Kit {
  constructor(group, { low = false, sound = () => {}, calm = false } = {}) {
    this.g = group; this.low = low; this.sound = sound; this.calm = calm;
    this.parts = []; this.tweens = []; this.waits = []; this.fast = false; this.dirty = new Set();
    this.paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.03, side: THREE.DoubleSide });
  }
  get moving() { return this.tweens.length + this.waits.length + (this.sparks?.life > 0 ? 1 : 0) > 0; }

  // ── Making things ─────────────────────────────────────────────────────────
  _mesh(fn) {
    const b = new Brush(9); fn(b);
    const m = new THREE.Mesh(b.geometry(), this.paint); m.castShadow = !this.low; m.receiveShadow = true; m.userData.noCameraWall = true;
    return m;
  }
  still(fn) { const m = this._mesh(fn); this.g.add(m); return m; }
  _reg(m, x, y, z, o = {}) {
    m.position.set(x, y, z); m.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); if (o.s != null) m.scale.setScalar(Math.max(HIDE, o.s));
    (o.on || this.g).add(m); this.parts.push(m); m.userData.noCameraWall = true; return m;
  }
  part(fn, x = 0, y = 0, z = 0, o) { const m = this._mesh(fn); m.castShadow = false; return this._reg(m, x, y, z, o); }
  group(x = 0, y = 0, z = 0, o) { return this._reg(new THREE.Group(), x, y, z, o); }
  // spec: { t, bg, fg, font, size (of the height), align, bold, edge, strike, lines: [[text, colour]…] }
  card(spec, w, h, x, y, z, o = {}) {
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: o.glow ?? 0.28 });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.userData.card = { w, h, spec: null }; this._reg(m, x, y, z, o); this.write(m, spec);
    return m;
  }
  write(m, spec) {
    const c = m.userData.card, next = { ...(c.spec || {}), ...(typeof spec === 'string' ? { t: spec } : spec) }, key = JSON.stringify(next);
    if (c.key === key) return m;
    c.spec = next; c.key = key;
    if (this.fast && c.tex) { this.dirty.add(m); return m; }   // drawn once, when the act is over
    return this._draw(m);
  }
  // Acts at once (on) or in their own time (off).
  quick(on) { this.fast = on; if (on) this.finishAll(); else { for (const m of this.dirty) this._draw(m); this.dirty.clear(); } }
  _draw(m) {
    const c = m.userData.card, next = c.spec;
    const K = this.low ? 300 : 620, W = Math.max(48, Math.round(c.w * K)), H = Math.max(24, Math.round(c.h * K));
    c.canvas ||= Object.assign(document.createElement('canvas'), { width: W, height: H });
    const g = c.canvas.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = css(next.bg ?? '#f7f1e0'); g.fillRect(0, 0, W, H);
    if (next.edge) { g.strokeStyle = css(next.edge); g.lineWidth = Math.max(4, H * (next.edgeW || 0.035)); g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, W - g.lineWidth, H - g.lineWidth); }
    if (next.top) { g.fillStyle = css(next.top); g.fillRect(0, 0, W, H * 0.12); }
    const pad = next.pad ?? 0.07, max = W * (1 - pad * 2), rows = next.lines || [[next.t ?? '', next.fg]];
    let size = Math.min(H * (next.size || 0.5), 200), out;
    const font = (s) => `${next.bold === false ? 500 : 700} ${s}px ${FONT[next.font || 'sans']}`;
    for (;;) {
      g.font = font(size); out = [];
      for (const [t, col, bar] of rows) for (const l of wrapLines(g, t, max)) out.push([l, col, bar]);
      if (size < 9 || (out.length * size * 1.22 <= H * (next.top ? 0.8 : 0.94) && out.every(([l]) => g.measureText(l).width <= max))) break;
      size *= 0.93;
    }
    g.textBaseline = 'middle'; g.textAlign = next.align || 'center';
    const lh = size * 1.22, y0 = (next.top ? H * 0.56 : H / 2) - ((out.length - 1) * lh) / 2, x = g.textAlign === 'left' ? W * pad : W / 2;
    out.forEach(([l, col, bar], i) => {
      const y = y0 + i * lh;
      if (bar) { g.fillStyle = css(bar); g.fillRect(W * pad * 0.5, y - lh / 2, W * (1 - pad), lh); }
      g.fillStyle = css(col ?? next.fg ?? '#22304f'); g.fillText(l, x, y + size * 0.04);
      if (next.strike) { const w = g.measureText(l).width, a = g.textAlign === 'left' ? x : x - w / 2; g.fillRect(a, y, w, Math.max(3, size * 0.09)); }
    });
    if (next.stamp) { g.save(); g.translate(W * 0.5, H * 0.52); g.rotate(-0.22); g.font = `800 ${Math.min(H * 0.3, W / next.stamp.length * 1.35)}px ${FONT.sans}`; g.textAlign = 'center'; const sw = g.measureText(next.stamp).width; g.strokeStyle = g.fillStyle = css(next.stampFg || '#c8321f'); g.lineWidth = H * 0.03; g.globalAlpha = 0.9; g.strokeRect(-sw / 2 - H * 0.06, -H * 0.2, sw + H * 0.12, H * 0.4); g.fillText(next.stamp, 0, H * 0.02); g.restore(); }
    if (!c.tex) { c.tex = new THREE.CanvasTexture(c.canvas); c.tex.colorSpace = THREE.SRGBColorSpace; c.tex.anisotropy = this.low ? 2 : 8; m.material.map = m.material.emissiveMap = c.tex; m.material.needsUpdate = true; }
    c.tex.needsUpdate = true;
    return m;
  }
  lamp(x, y, z, r = 0.045, on = 0, o = {}) {
    const m = new THREE.Mesh(this._ball ||= new THREE.SphereGeometry(1, 14, 10), new THREE.MeshStandardMaterial({ color: 0x4a5162, roughness: 0.35, emissive: 0x000000 }));
    this._reg(m, x, y, z, o); m.scale.setScalar(r); m.userData.lit = 0; if (on) this.light(m, on); return m;
  }
  light(m, col) { m.userData.lit = col || 0; m.material.color.set(col || 0x4a5162); m.material.emissive.set(col || 0); m.material.emissiveIntensity = col ? 0.85 : 0; return m; }
  // A bar that glows, for wires, gauges and scanners.
  bar(col, w, h, d, x, y, z, o = {}) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: col, roughness: 0.4, emissive: col, emissiveIntensity: o.glow ?? 0.5 }));
    m.userData.tint = col; m.userData.glow = o.glow ?? 0.5; return this._reg(m, x, y, z, o);
  }
  tint(m, col) { m.userData.tint = col; m.material.color.set(col); m.material.emissive.set(col); return m; }

  // ── Moving things ─────────────────────────────────────────────────────────
  _get(m, k) { return k === 's' ? m.scale.x : k[0] === 's' ? m.scale[k[1]] : k[0] === 'r' ? m.rotation[k[1]] : m.position[k]; }
  _set(m, k, v) { if (k === 's') m.scale.setScalar(Math.max(HIDE, v)); else if (k[0] === 's') m.scale[k[1]] = Math.max(HIDE, v); else if (k[0] === 'r') m.rotation[k[1]] = v; else m.position[k] = v; }
  // props: x y z rx ry rz s sx sy sz; opt: ease, hop (metres up on the way), delay
  to(m, props, dur = 0.5, { ease = 'io', hop = 0, delay = 0 } = {}) {
    for (const t of this.tweens) if (t.m === m && Object.keys(t.b).some((k) => k in props)) this._end(t);
    this.tweens = this.tweens.filter((t) => !t.over);
    if (this.fast || this.gone) { for (const k in props) this._set(m, k, props[k]); return Promise.resolve(); }
    return new Promise((done) => { this.tweens.push({ m, b: props, a: null, t: -delay, dur: Math.max(0.01, this.calm ? 0.01 : dur), ease: EASE[ease], hop: this.calm ? 0 : hop, done }); });
  }
  by(m, d, dur, o) { const p = {}; for (const k in d) p[k] = this._get(m, k) + d[k]; return this.to(m, p, dur, o); }
  _end(t) { if (t.over) return; t.over = true; for (const k in t.b) this._set(t.m, k, t.b[k]); t.done(); }
  wait(s) { return this.fast || this.gone ? Promise.resolve() : new Promise((done) => this.waits.push({ t: s, done })); }
  // One after the other, `gap` seconds apart; resolves when the last is done.
  each(list, fn, gap = 0.12) { return Promise.all(list.map(async (x, i) => { await this.wait(i * gap); return fn(x, i); })); }
  show(m, dur = 0.35) { return this.to(m, { s: 1 }, dur, { ease: 'back' }); }
  hide(m, dur = 0.25) { return this.to(m, { s: 0 }, dur, { ease: 'in' }); }
  async shake(m, n = 3, a = 0.07) { const z = m.rotation.z; if (this.fast || this.calm) return; for (let i = 0; i < n; i++) { await this.to(m, { rz: z + a }, 0.06); await this.to(m, { rz: z - a }, 0.06); } await this.to(m, { rz: z }, 0.06); }
  // Turns a card over; the new text is on the other side.
  async flip(m, spec, dur = 0.4) { const y = m.rotation.y; await this.to(m, { ry: y + Math.PI / 2 }, dur / 2, { ease: 'in' }); this.write(m, spec); m.rotation.y = y - Math.PI / 2; await this.to(m, { ry: y }, dur / 2, { ease: 'out' }); }
  snd(kind) { if (!this.fast && !this.gone) this.sound(kind); }
  burst(x, y, z, col = LIT.gold, n = 22) {
    if (this.fast || this.low || this.calm) return;
    const S = this.sparks ||= (() => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(90), 3)); const p = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.05, transparent: true, depthWrite: false })); p.frustumCulled = false; this.g.add(p); return { p, v: [], life: 0 }; })();
    const P = S.p.geometry.attributes.position; S.v = []; S.life = 0.9; S.p.visible = true; S.p.material.color.set(col); S.p.geometry.setDrawRange(0, Math.min(30, n));
    for (let i = 0; i < 30; i++) { P.setXYZ(i, x, y, z); const a = Math.random() * 6.28, u = 0.4 + Math.random() * 0.9; S.v.push([Math.cos(a) * u, 0.8 + Math.random() * 1.5, Math.sin(a) * u * 0.6 + 0.3]); }
    P.needsUpdate = true;
  }
  // The station's own screen (made by frame()).
  say(t, tone) { if (this.screen) this.write(this.screen, { lines: [[`● ${t}`, tone === 'bad' ? '#ffb4a4' : tone === 'good' ? '#a8f0bd' : '#e8eefa']] }); }

  // ── Remembering ───────────────────────────────────────────────────────────
  snap() {
    return this.parts.map((m) => ({ m, p: m.position.clone(), r: [m.rotation.x, m.rotation.y, m.rotation.z], s: m.scale.clone(), spec: m.userData.card?.spec, lit: m.userData.lit, tint: m.userData.tint }));
  }
  async restore(S, dur = 0.45) {
    await Promise.all(S.map(({ m, p, r, s, spec, lit, tint }) => {
      if (spec && m.userData.card.spec !== spec) { m.userData.card.spec = null; this.write(m, spec); }
      if (lit !== undefined && m.userData.lit !== lit) this.light(m, lit);
      if (tint !== undefined && m.userData.tint !== tint) this.tint(m, tint);
      if (m.position.distanceTo(p) < 1e-4 && m.scale.distanceTo(s) < 1e-4 && Math.abs(m.rotation.x - r[0]) + Math.abs(m.rotation.y - r[1]) + Math.abs(m.rotation.z - r[2]) < 1e-4) return null;
      return this.to(m, { x: p.x, y: p.y, z: p.z, rx: r[0], ry: r[1], rz: r[2], sx: s.x, sy: s.y, sz: s.z }, dur);
    }));
  }
  finishAll() { for (const t of this.tweens.splice(0)) this._end(t); for (const w of this.waits.splice(0)) w.done(); }
  update(dt) {
    if (this.tweens.length) {
      for (const t of this.tweens.slice()) {
        if (t.over || (t.t += dt) < 0) continue;
        if (!t.a) { t.a = {}; for (const k in t.b) t.a[k] = this._get(t.m, k); }
        const k = Math.min(1, t.t / t.dur), e = t.ease(k);
        if (k >= 1) { this._end(t); continue; }
        for (const q in t.b) this._set(t.m, q, t.a[q] + (t.b[q] - t.a[q]) * e);
        if (t.hop) t.m.position.y += Math.sin(k * Math.PI) * t.hop;
      }
      this.tweens = this.tweens.filter((t) => !t.over);
    }
    if (this.waits.length) { const due = this.waits.filter((w) => (w.t -= dt) <= 0); if (due.length) { this.waits = this.waits.filter((w) => !due.includes(w)); for (const w of due) w.done(); } }
    const S = this.sparks; if (S?.life > 0) {
      S.life -= dt; const P = S.p.geometry.attributes.position;
      for (let i = 0; i < 30; i++) { const v = S.v[i]; v[1] -= dt * 3.4; P.setXYZ(i, P.getX(i) + v[0] * dt, P.getY(i) + v[1] * dt, P.getZ(i) + v[2] * dt); }
      P.needsUpdate = true; S.p.material.opacity = Math.max(0, S.life / 0.9); if (S.life <= 0) S.p.visible = false;
    }
  }
  dispose() { this.gone = true; this.finishAll(); }

  // ── The body every station shares ─────────────────────────────────────────
  // A low plinth, a back board between two brass posts, the name on top, and
  // Claude's screen under it. w: width; back: colour; counter: a table top.
  frame({ title, w = 2.6, back = C.navy, counter = 0.8, top = 2.45, depth = 0.7 }) {
    this.w = w; const D = depth, zb = -D / 2 + 0.05;
    this.still((b) => {
      b.box(C.ink, 0, 0.05, 0, w, 0.1, D); b.box(C.gold, 0, 0.105, D / 2 - 0.02, w, 0.015, 0.03);
      b.box(back, 0, (top + 0.1) / 2, zb, w - 0.1, top - 0.1, 0.06); b.box(C.oakD, 0, 0.13, zb - 0.02, w, 0.16, 0.07);
      for (const s of [-1, 1]) { b.rod(C.gold, s * (w / 2 - 0.04), 0.1, zb, s * (w / 2 - 0.04), top + 0.02, zb, 0.032, 0.032, 10); b.ball(C.gold, s * (w / 2 - 0.04), top + 0.05, zb, 0.05); }
      b.box(C.oakD, 0, top - 0.1, zb + 0.02, w - 0.1, 0.26, 0.09); b.box(C.gold, 0, top - 0.235, zb + 0.05, w - 0.1, 0.016, 0.05);
      b.box(0x0d1526, 0, top - 0.42, zb + 0.045, w - 0.24, 0.3, 0.04); b.box(C.gold, 0, top - 0.42, zb + 0.035, w - 0.2, 0.34, 0.03);
      if (counter) {
        b.box(C.oak, 0, counter - 0.025, 0.03, w - 0.06, 0.05, D - 0.1); b.box(C.oakD, 0, counter - 0.09, 0.02, w - 0.16, 0.08, D - 0.16);
        b.box(C.oakD, 0, counter / 2 + 0.02, 0, w - 0.14, counter - 0.18, D - 0.22);
        for (let i = -1; i <= 1; i++) { const pw = (w - 0.4) / 3; b.box(C.gold, i * (pw + 0.06), counter / 2 + 0.01, D / 2 - 0.11, pw, counter - 0.36, 0.006); b.box(0x835533, i * (pw + 0.06), counter / 2 + 0.01, D / 2 - 0.105, pw - 0.03, counter - 0.39, 0.01); }
      }
    });
    this.card({ t: title, bg: C.oakD, fg: '#f6e3b4', font: 'serif', size: 0.72, pad: 0.02 }, Math.min(w - 0.75, 1.75), 0.2, 0, top - 0.1, zb + 0.072, { glow: 0.35 });
    this.screen = this.card({ t: '', bg: '#0d1526', fg: '#e8eefa', font: 'mono', align: 'left', size: 0.36, pad: 0.03, bold: false }, w - 0.26, 0.28, 0, top - 0.42, zb + 0.068, { glow: 0.75 });
    this.ready = this.lamp(-w / 2 + 0.2, top - 0.1, zb + 0.08, 0.05);
    // Shown for good when the chapter's test is passed.
    this.seal = this.group(w / 2 - 0.22, top - 0.1, zb + 0.09, { s: 0 });
    this.part((b) => { b.add(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 20), C.gold, 0, 0, 0, { rx: Math.PI / 2 }); for (const s of [-1, 1]) b.box(C.green, s * 0.035, -0.13, -0.004, 0.045, 0.14, 0.006, { rz: s * 0.18 }); b.add(new THREE.CylinderGeometry(0.075, 0.075, 0.026, 20), C.green, 0, 0, 0, { rx: Math.PI / 2 }); b.box(C.paper, -0.022, -0.012, 0.016, 0.05, 0.016, 0.006, { rz: -0.8 }); b.box(C.paper, 0.014, 0.005, 0.016, 0.085, 0.016, 0.006, { rz: 0.95 }); }, 0, 0, 0, { on: this.seal });
    this.card({ t: 'CERTIFIED', bg: C.gold, fg: '#2b1c08', size: 0.7, pad: 0.05 }, 0.34, 0.075, 0, 0.15, 0.035, { on: this.seal });
    this.lamp(0, 0.215, 0.03, 0.026, LIT.green, { on: this.seal });
    this.z = zb + 0.04;   // where things lie flat on the board
    return this;
  }
}
