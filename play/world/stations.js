// stations.js: one hands-on station in every chapter room.
//
// The player walks up, presses E and tells Claude what to do; the station does
// exactly that, in the room, for better or worse. A wrong message is acted out
// too, then everything goes back and the player tries again.
//
//   stationJobs.js    what the player does (steps from data/practice*.js)
//   stationRigs*.js   how the room acts it out
//   stationKit.js     parts, movement, the shared body
// Judged by window.Practice.check, like the practice terminal in a lesson.
//
// Hooks in play.js: createStations(ctx) and build(1) in buildWorld, build(f) in
// _loadFloor, colliders() in registerStaticColliders, sync() once a second,
// update(dt) in loop, target() for the second compass, dispose() in stop.
//
// Saved in the player's progress: stations = { ch06: { at } } (progress.js
// recordStationDone, STATION_PP once). A finished station keeps its finished
// look, and gets a CERTIFIED seal when the chapter's test is passed.

import * as THREE from 'three';
import { isLowGraphics } from '../lighting/quality.js';
import { reducedMotion } from '../ui/motion.js';
import { inputMode, typingIn } from '../ui/controls.js';
import { announceGuide } from '../ui/hud.js';
import { registerInteractable } from './interactables.js';
import { playUi, playKcCorrectTone, playKcIncorrectTone, playPpPing, playClearanceChime } from '../audio/procedural.js';
import { Kit, LIT } from './stationKit.js';
import { JOBS } from './stationJobs.js';
import * as RIGS1 from './stationRigs1.js';
import * as RIGS2 from './stationRigs2.js';
import * as RIGS3 from './stationRigs3.js';

const RIGS = { ...RIGS1, ...RIGS2, ...RIGS3 };
const NEAR = 22;            // metres: further away only the body of a station is drawn
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// {{opus}} and the like: model names from data/facts.js
const rich = (s) => window.Practice.inline(String(s).replace(/\{\{(opus|sonnet|haiku|fable)\}\}/g, (_, m) => window.FACTS[m].name));
const SOUND = { pop: () => playUi('toggle'), pick: () => playUi('confirm'), slide: () => playUi('click'), go: () => playUi('toggle'), good: () => playPpPing(), bad: () => playKcIncorrectTone(), right: () => playKcCorrectTone(), done: () => playClearanceChime() };
const sound = (n) => { try { SOUND[n]?.(); } catch {} };

const CSS = `
.st-panel { position: absolute; left: 50%; bottom: 14px; transform: translateX(-50%); width: min(720px, calc(100% - 24px)); z-index: 14; box-sizing: border-box; padding: 13px 16px 14px; max-height: min(56%, 430px); overflow-y: auto; border-radius: 10px; background: linear-gradient(180deg, #1b2847, #131d36); border: 1.5px solid var(--k-gold-lo, #a8842f); box-shadow: 0 8px 30px rgba(0,0,0,.45); color: #eef2fa; font: 400 15px/1.45 var(--font-body, system-ui, sans-serif); }
.st-panel h3 { margin: 0; font: 700 18px/1.25 var(--k-serif, Georgia, serif); color: #fbf3df; }
.st-panel p { margin: 6px 0 0; }
.st-panel code { padding: 0 4px; border-radius: 3px; background: rgba(255,255,255,.13); font-family: var(--font-mono, monospace); font-size: .93em; }
.st-head { display: flex; align-items: center; gap: 12px; }
.st-head h3 { flex: 1; }
.st-count { font-size: 13px; font-weight: 700; color: #f0cd7a; white-space: nowrap; }
.st-panel button { font: inherit; cursor: pointer; }
.st-panel button:focus-visible, .st-panel textarea:focus-visible { outline: 3px solid #ffc14d; outline-offset: 2px; }
.st-x { flex: none; min-width: 40px; min-height: 40px; margin: -6px -8px -6px 0; border: 0; background: none; color: #d6deee; font-size: 22px !important; line-height: 1; }
.st-line { display: flex; gap: 8px; margin-top: 10px; }
.st-line textarea { flex: 1; min-width: 0; min-height: 44px; max-height: 110px; box-sizing: border-box; resize: none; padding: 10px 12px; border: 1.5px solid #5a6c96; border-radius: 7px; background: #0d1526; color: #fff; font: 500 16px/1.4 var(--font-body, system-ui, sans-serif); }
.st-line.mono textarea { font-family: var(--font-mono, monospace); }
.st-line textarea::placeholder { color: #a9b7d2; opacity: 1; }
.st-btn { flex: none; min-height: 44px; padding: 8px 18px; border-radius: 7px; border: 1px solid #a8842f; background: #e6bd62; color: #1d1405; font-weight: 700 !important; }
.st-btn.second { background: transparent; color: #f0cd7a; border-color: #7d6a3a; }
.st-opts { display: grid; gap: 7px; margin-top: 9px; }
.st-opt { display: flex; gap: 10px; align-items: center; min-height: 44px; padding: 8px 12px; text-align: left; color: #eef2fa; background: #0f1930; border: 1.5px solid #4a5b85; border-radius: 7px; line-height: 1.35; }
.st-opt:hover, .st-piece:hover { border-color: #ffc14d; }
.st-opt b { flex: none; width: 23px; height: 23px; border-radius: 50%; background: rgba(230,189,98,.2); color: #f0cd7a; text-align: center; font-size: 13px; line-height: 23px; }
.st-pieces { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 9px; }
.st-piece { min-height: 44px; padding: 7px 12px; color: #eef2fa; background: #0f1930; border: 1.5px dashed #6d7fab; border-radius: 7px; text-align: left; }
.st-piece[aria-pressed="true"] { border: 1.5px solid #ffc14d; background: rgba(230,189,98,.22); }
.st-link { margin-top: 8px; padding: 6px 0; border: 0; background: none; color: #f0cd7a; font-weight: 600 !important; text-decoration: underline; }
.st-why { border-left: 3px solid #ff9d8a; padding-left: 11px; }
.st-why.ok { border-color: #7fe0a0; }
.st-has { list-style: none; display: flex; flex-wrap: wrap; gap: 3px 16px; margin: 8px 0 0; padding: 0; font-size: 14px; }
.st-has .got { color: #a8f0bd; } .st-has .not { color: #ffc3b5; }
.st-row { display: flex; flex-wrap: wrap; gap: 9px; margin-top: 11px; }
.st-tip { margin-top: 9px; padding-top: 8px; border-top: 1px dashed #54658f; }
.st-panel.act { display: flex; align-items: center; gap: 14px; width: min(620px, calc(100% - 24px)); padding: 9px 14px; }
.st-panel.act .st-said { flex: 1; font-weight: 600; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.st-teacher { display: flex; gap: 13px; align-items: center; margin-top: 10px; }
.st-face { flex: none; width: 62px; height: 62px; border-radius: 50%; overflow: hidden; border: 2px solid #d9a441; background: #2b3a5c; display: flex; align-items: center; justify-content: center; font: 700 22px var(--k-serif, Georgia, serif); color: #f6e3b4; }
.st-face img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 12%; }
.st-teacher q { font: 600 16px/1.4 var(--k-serif, Georgia, serif); color: #fbf3df; }
.st-teacher small { display: block; color: #b9c5de; font-size: 13px; }
.play-view.st-open .play-compass, .play-view.st-open .play-compass2, .play-view.st-open .play-help, .play-view.st-open .play-prompt, .play-view.st-open .play-normalcy, .play-view.st-open .play-joystick, .play-view.st-open .play-jump-btn, .play-view.st-open .play-interact-btn { display: none !important; }
@media (max-width: 700px) {
  .st-panel { padding: 10px 12px 12px; font-size: 14.5px; max-height: 60%; bottom: max(8px, env(safe-area-inset-bottom, 0px)); }
  .st-panel h3 { font-size: 16px; }
  .st-piece { padding: 6px 10px; }
  .st-face { width: 50px; height: 50px; }
}
@media (max-height: 500px) { .st-panel { left: auto; right: 8px; transform: none; bottom: 8px; width: 54%; max-height: calc(100% - 16px); } .st-panel.act { width: 54%; } }`;

export function createStations(ctx) { return new Stations(ctx); }

class Stations {
  // ctx: { scene, view, player(), camera(), people(), floor(), baseY(f), locked(), setLocked(b),
  //        blocked(x, z), progress(), save(p), lessonLock(chapterId, lessonId), teacher(lessonId), toast(text) }
  constructor(ctx) { this.ctx = ctx; this.low = isLowGraphics(); this.list = []; this.built = new Set(); this.t = 0; }

  done(ch) { return !!window.Progress?.isStationDone?.(this.ctx.progress(), ch); }
  _passed(ch) { const c = window.CURRICULUM.find((x) => x.id === ch); return !!c && !!window.Progress.isChapterTestPassed(this.ctx.progress(), c); }
  _after(s) { return s.job.after || s.job.lesson; }
  // Why it is not open yet, or ''.
  lock(s) { return this.done(s.ch) || window.Progress.isLessonComplete(this.ctx.progress(), this._after(s)) ? '' : this.ctx.lessonLock(s.ch, this._after(s)); }

  // ── Building ──────────────────────────────────────────────────────────────
  // With `rest` (async, false = stop) it breathes between two stations and returns a promise.
  build(f, rest) {
    if (this.built.has(f)) return; this.built.add(f);
    const root = new THREE.Group(); root.name = `stations_floor${f}`; root.userData.floor = f; this.ctx.scene.add(root);
    const jobs = Object.entries(JOBS).filter(([ch, job]) => job.floor === f && RIGS[ch]);
    const one = ([ch, job]) => {
      try {
        const g = new THREE.Group(); g.name = `station_${ch}`; g.position.set(job.at[0], this.ctx.baseY(f), job.at[1]); g.rotation.y = (job.turn || 0) * Math.PI / 180; root.add(g);
        const k = new Kit(g, { low: this.low, sound, calm: reducedMotion() }), rig = RIGS[ch](k);
        const s = { ch, job, g, k, rig, i: 0, entered: 0, start: k.snap() };
        this.list.push(s); this._register(s, root);
        if (this.done(ch)) this._finished(s);
        else { const i = this._kept().steps?.[ch] || 0; if (i > 0 && i < job.steps.length) this._upTo(s, i); }
        if (this._passed(ch)) k.seal.scale.setScalar(1);
      } catch (e) { console.warn(`[stations] ${ch} failed`, e); }
    };
    if (rest) return (async () => { for (const j of jobs) { one(j); if (!await rest()) return; } })();
    jobs.forEach(one);
  }
  // The finished look: every right act, all at once.
  _finished(s) { return this._upTo(s, s.rig.good.length); }
  async _upTo(s, n) {
    s.k.quick(true); s.i = n;
    for (let i = 0; i < n; i++) { await s.rig.enter?.[i]?.(s.k); await s.rig.good[i](s.k); }
    s.entered = n;
    s.k.quick(false);
  }
  // Steps done in half-finished stations, and the open one, for a reload of this tab.
  _kept() { try { return JSON.parse(sessionStorage.getItem('ccq_stations')) || {}; } catch { return {}; } }
  remember() {
    const steps = {};
    for (const s of this.list) if (!this.done(s.ch) && s.i > 0) steps[s.ch] = s.i;
    const T = this.cur && !this.busy && this.panel?.querySelector('textarea');
    try { sessionStorage.setItem('ccq_stations', JSON.stringify({ steps, open: this.cur?.ch || null, text: T ? T.value : '' })); } catch {}
  }
  // After a reload: open the station that was open, at the same step.
  async resume() {
    const { open, text } = this._kept(), s = open && this.list.find((q) => q.ch === open && q.job.floor === this.ctx.floor());
    if (!s || this.lock(s) || this.done(s.ch)) return false;
    await this.open(s);
    const T = this.cur === s && this.panel.querySelector('textarea');
    if (T && text) { T.value = text; this.grow?.(); }
    return true;
  }
  _register(s, root) {
    const front = new THREE.Vector3(0, 0, 0.75).applyAxisAngle(new THREE.Vector3(0, 1, 0), s.g.rotation.y).add(s.g.position);
    s.it = registerInteractable({
      mesh: s.g, kind: 'station', position: [front.x, front.z], radius: 1.7, glowSize: 1.7, glowColor: 0x5fd0c5, parent: root,
      isLocked: () => !!this.lock(s),
      getPromptText: () => {
        const why = this.lock(s); if (why) return `${s.job.name}: opens after ${why}`;
        return this.done(s.ch) ? `Press E: ${s.job.name} (done)` : s.i ? `Press E: ${s.job.name}, step ${s.i + 1} of ${s.job.steps.length}` : `Press E: ${s.job.name}. Try it yourself`;
      },
      onInteract: () => { const why = this.lock(s); if (why) { this.ctx.toast(`${s.job.name} opens after ${why}.`); return; } this.open(s); },
    });
    delete s.g.userData._isInteractable;   // the room editor moves lesson props, not stations
  }
  colliders() {
    return this.list.map(({ job, k }) => { const side = Math.abs(Math.sin((job.turn || 0) * Math.PI / 180)) > 0.7, w = (k.w || 2.6) / 2, d = 0.36, x = side ? d : w, z = side ? w : d; return { minX: job.at[0] - x, maxX: job.at[0] + x, minZ: job.at[1] - z, maxZ: job.at[1] + z, floor: job.floor }; });
  }
  // The compass: the station of the chapter the player is in, once its lesson is read.
  target() {
    if (this.cur) return null;
    const f = this.ctx.floor(), s = this.list.find((q) => q.job.floor === f && !this.done(q.ch) && !this.lock(q) && !this._passed(q.ch));
    if (!s) return null;
    const p = this.ctx.player().position, near = Math.hypot(p.x - s.it.position[0], p.z - s.it.position[1]) < 16;
    return { near, x: s.it.position[0], z: s.it.position[1], floor: f, found: true, id: `station-${s.ch}`, side: true, text: `Try it: ${s.job.name}` };
  }
  // Once a second: seals for passed tests, the lamp of an open station.
  sync() {
    for (const s of this.list) {
      if (s.job.floor !== this.ctx.floor() || s === this.cur) continue;
      if (this._passed(s.ch) && s.k.seal.scale.x < 0.5 && !s.k.moving) { s.k.show(s.k.seal, 0.7); const p = s.k.seal.position; s.k.burst(p.x, p.y, p.z + 0.1); }
      if (!this.done(s.ch) && s.i === 0) { const lit = this.lock(s) ? 0 : LIT.gold; if (s.k.ready.userData.lit !== lit) s.k.light(s.k.ready, lit); }
    }
  }

  // ── Playing ───────────────────────────────────────────────────────────────
  _step(s) {
    const own = s.job.steps[s.i], [id, n] = own.from.split(':');
    return { ...window.PRACTICE[id].steps[+n], ...own };
  }
  async open(s) {
    if (this.cur || this.ctx.locked()) return;
    if (!window.PRACTICE || !window.Practice) return;
    this.cur = s; this.ctx.setLocked(true); sound('pick'); this.back = document.activeElement;
    s.k.calm = reducedMotion(); this.remember();
    this._mount(); this._stand(s); this.camFrom = null;
    this.ctx.view.classList.add('st-open'); s.it.glow.visible = false;
    if (this.done(s.ch) && s.i >= s.job.steps.length) { this._doneCard(s, true); return; }
    await this._enter(s);
  }
  async _enter(s) {
    if (s.entered <= s.i) { s.entered = s.i + 1; const p = s.rig.enter?.[s.i]?.(s.k); if (p) { this._bar(s, ''); await p; } }
    if (this.cur !== s) return;
    this.miss = 0; this.text = ''; this.tap = inputMode() === 'touch' || matchMedia('(pointer: coarse)').matches; this._ask(s);
  }
  // The player steps aside, so the room can be seen.
  _stand(s) {
    const p = this.ctx.player(), w = (s.k.w || 2.6) / 2, base = this.ctx.baseY(s.job.floor);
    for (const [x, z] of [[-w - 0.42, 0.55], [w + 0.42, 0.55], [-w - 0.3, 1.15], [w + 0.3, 1.15]]) {
      const q = s.g.localToWorld(new THREE.Vector3(x, 0, z));
      if (this.ctx.blocked(q.x, q.z)) continue;
      const c = s.g.localToWorld(new THREE.Vector3(x * 0.2, 0, 0));
      this.walk = { from: p.position.clone(), to: new THREE.Vector3(q.x, base, q.z), face: Math.atan2(c.x - q.x, c.z - q.z), t: 0 }; break;
    }
    // Colleagues between the lens and the station step out of the picture.
    this.hidden = [];
    const v = new THREE.Vector3();
    for (const m of this.ctx.people()) { if (!m.visible) continue; v.copy(m.position); s.g.worldToLocal(v); if (Math.abs(v.y) < 1 && Math.abs(v.x) < w + 0.5 && v.z > 0.4 && v.z < 6.5) { m.visible = false; this.hidden.push(m); } }
  }

  _ask(s) {
    const st = this._step(s), n = s.job.steps.length, P = this._panel(false);
    const head = `<div class="st-head"><h3>${esc(s.job.name)}</h3><span class="st-count">Step ${s.i + 1} of ${n}</span><button type="button" class="st-x" data-a="close" aria-label="Leave ${esc(s.job.name)}">×</button></div>`;
    const say = [].concat(st.say).map((t) => `<p>${rich(t)}</p>`).join('');
    const tips = `${this.miss >= 2 && st.hint ? `<p class="st-tip"><b>Hint.</b> ${rich(st.hint)}</p>` : ''}${this.miss >= 3 && typeof st.answer === 'string' ? `<p class="st-tip"><b>One answer that works:</b> ${rich(`\`${st.answer}\``)}</p>` : ''}`;
    if (st.kind === 'choice') {
      const key = `${s.ch}:${s.i}`;
      if (this.orderKey !== key) { this.orderKey = key; this.order = st.options.map((_, i) => i); if (!st.menu) for (let i = this.order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [this.order[i], this.order[j]] = [this.order[j], this.order[i]]; } }
      P.innerHTML = `${head}${say}<p><b>${rich(st.ask)}</b></p><div class="st-opts">${this.order.map((o, i) => `<button type="button" class="st-opt" data-a="opt=${o}"><b>${i + 1}</b><span>${rich(st.options[o].t)}</span></button>`).join('')}</div>${tips}`;
      this._focus('.st-opt');
    } else {
      const cmd = st.kind === 'command';
      P.innerHTML = `${head}${say}<div class="st-line${cmd ? ' mono' : ''}"><textarea rows="1" aria-label="${cmd ? 'Type the command' : 'Write to Claude'}" placeholder="${cmd ? 'Type the command' : 'Write to Claude, in your own words'}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send" ${cmd ? 'autocapitalize="off"' : ''}></textarea><button type="button" class="st-btn" data-a="send">Send</button></div>
        ${st.pieces ? (this.tap ? `<div class="st-pieces" role="group" aria-label="Pieces to tap. Some do not belong.">${st.pieces.map((p, i) => `<button type="button" class="st-piece" data-a="piece=${i}" aria-pressed="false">${esc(p)}</button>`).join('')}</div>` : '<button type="button" class="st-link" data-a="tap">Rather tap than type?</button>') : ''}${tips}`;
      const T = P.querySelector('textarea'); T.value = this.text; this.chosen = []; const grow = () => { T.style.height = 'auto'; T.style.height = `${Math.min(110, T.scrollHeight + 3)}px`; }; T.addEventListener('input', () => { grow(); if (!T.value) { this.chosen = []; P.querySelectorAll('.st-piece').forEach((b) => b.setAttribute('aria-pressed', 'false')); } }); grow(); this.grow = grow;
      if (!this.tap) this._focus('textarea');
    }
    announceGuide(`${s.job.name}, step ${s.i + 1} of ${n}. ${[].concat(st.say).join(' ').replace(/[`*]/g, '')}`);
  }
  _bar(s, said) { const P = this._panel(true); P.innerHTML = `<div class="st-said">${said ? `“${esc(said)}”` : '…'}</div><button type="button" class="st-btn second" data-a="skip">Skip</button>`; this._focus('.st-btn'); }

  async _answer(input, said) {
    const leave = `<button type="button" class="st-x" data-a="close" aria-label="Leave ${esc(this.cur.job.name)}">×</button>`;
    const s = this.cur, st = this._step(s), r = window.Practice.check(st, input, st.shell);
    if (r.empty || this.busy) return;
    this.busy = true; this.text = typeof input === 'string' ? input : '';
    this._bar(s, said);
    if (r.ok) {
      sound('right'); await s.rig.good[s.i](s.k);
      s.k.quick(false); this.busy = false; if (this.gone) return;
      const why = r.say || st.good || ''; s.i++; this.remember();
      if (s.i >= s.job.steps.length) { const pp = this._reward(s); if (this.cur === s) this._doneCard(s, false, pp, why); return; }
      if (this.cur !== s) return;
      const P = this._panel(false);
      P.innerHTML = `<div class="st-head"><h3>That worked</h3><span class="st-count">Step ${s.i} of ${s.job.steps.length} done</span>${leave}</div>${why ? `<p class="st-why ok">${rich(why)}</p>` : ''}<div class="st-row"><button type="button" class="st-btn" data-a="next">Next step</button></div>`;
      this._focus('.st-btn'); announceGuide(`That worked. ${why.replace(/[`*]/g, '')}`);
      return;
    }
    this.miss++;
    const before = s.k.snap(), missing = r.missing?.length ? st.needs.indexOf(r.missing[0]) : -1;
    const avoid = !!st.avoid?.some((a) => a.say === r.say);
    await s.rig.bad(s.i, { opt: st.kind === 'choice' ? input : undefined, avoid, miss: avoid || missing < 0 ? (st.kind === 'prompt' && !avoid ? 0 : undefined) : missing, got: st.needs ? st.needs.map((n) => !!r.got?.includes(n)) : [], text: String(typeof input === 'string' ? input : '').toLowerCase() });
    s.k.quick(false); this.busy = false; this.before = before;
    if (this.gone) return;
    if (this.cur !== s) { s.k.restore(before); return; }
    const P = this._panel(false);
    P.innerHTML = `<div class="st-head"><h3>Claude did what you said</h3>${leave}</div><p class="st-why">${rich(r.say || 'Read the situation once more.')}</p>
      ${st.kind === 'prompt' ? `<ul class="st-has">${st.needs.map((n) => (r.got?.includes(n) ? `<li class="got">✓ has: ${rich(n.label)}</li>` : `<li class="not">○ missing: ${rich(n.label)}</li>`)).join('')}</ul>` : ''}
      <div class="st-row"><button type="button" class="st-btn" data-a="again">Put it back, try again</button></div>`;
    this._focus('.st-btn'); announceGuide(`Not yet. ${String(r.say || '').replace(/[`*]/g, '')}`);
  }
  _reward(s) {
    sound('done');
    const P = window.Progress, had = this.done(s.ch), before = this.ctx.progress()?.totalXP || 0;
    if (!had) this.ctx.save(P.recordStationDone(this.ctx.progress(), s.ch));
    window.Practice.recordDone(s.job.lesson, 0, false);   // it is that lesson's practice
    return (this.ctx.progress()?.totalXP || 0) - before;
  }
  _doneCard(s, again, pp = 0, why = '') {
    const who = this.ctx.teacher(this._after(s)), P = this._panel(false), line = s.job.teacher[again ? 1 : 0];
    P.innerHTML = `<div class="st-head"><h3>${again ? esc(s.job.name) : `${esc(s.job.name)}: done`}</h3><button type="button" class="st-x" data-a="close" aria-label="Close">×</button></div>
      ${why ? `<p class="st-why ok">${rich(why)}</p>` : ''}
      ${who ? `<div class="st-teacher"><span class="st-face" aria-hidden="true">${esc(who.name[0])}</span><span><small>${esc(who.name)}</small><q>${esc(line)}</q></span></div>` : `<p>${esc(line)}</p>`}
      ${pp ? `<p><b>+${pp} PP.</b> It stays like this, and it counts as this lesson's practice.</p>` : ''}
      <div class="st-row"><button type="button" class="st-btn" data-a="close">${again ? 'Close' : 'Back to the room'}</button><button type="button" class="st-btn second" data-a="replay">Do it again</button></div>`;
    const file = who && window.Portraits?.forNpc?.(who.id);
    if (file) window.Portraits.load().then(() => { const img = window.Portraits.image(file), f = P.querySelector('.st-face'); if (img && f) f.replaceChildren(img); });
    this._focus('.st-btn'); announceGuide(`${s.job.name}: done. ${who ? `${who.name}: ` : ''}${line}`);
  }
  async _replay(s) { s.i = 0; s.entered = 0; this._bar(s, ''); await s.k.restore(s.start.filter((x) => x.m !== s.k.seal), 0.5); if (this.cur === s) await this._enter(s); }

  close() {
    const s = this.cur; if (!s) return;
    if (this.before && !this.busy) { s.k.restore(this.before); this.before = null; }
    if (this.done(s.ch) && s.i < s.job.steps.length && !this.busy) { s.i = 0; s.entered = 0; s.k.restore(s.start.filter((x) => x.m !== s.k.seal), 0).then(() => { if (this.cur !== s) this._finished(s); }); }
    this.cur = null; this.panel.hidden = true; this.ctx.view.classList.remove('st-open'); this.remember();
    for (const m of this.hidden || []) m.visible = true; this.hidden = []; s.it.glow.visible = true;
    const cam = this.ctx.camera(); if (cam?.view?.enabled) cam.clearViewOffset(); this.shift = 0;
    if (this.walk && this.walk.t < 1) { this.walk.t = 1; this._walk(0); } this.walk = null;
    this.ctx.setLocked(false); playUi('cancel'); this.back?.focus?.({ preventScroll: true });
  }

  // ── The panel ─────────────────────────────────────────────────────────────
  _mount() {
    if (this.panel) return;
    if (!document.getElementById('ccq-stations-css')) { const c = document.createElement('style'); c.id = 'ccq-stations-css'; c.textContent = CSS; document.head.appendChild(c); }
    const P = this.panel = document.createElement('section'); P.className = 'st-panel'; P.hidden = true; P.setAttribute('role', 'dialog'); P.setAttribute('aria-label', 'Hands-on station');
    this.ctx.view.appendChild(P);
    P.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b) this._do(...b.dataset.a.split('=')); });
    this.onKey = (e) => {
      if (!this.cur || document.querySelector('.modal-overlay')) return;
      const typing = typingIn(e.target);
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); if (this.busy) this.cur.k.quick(true); else this.close(); return; }
      if (typing && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); e.stopPropagation(); this._do('send'); return; }
      if (e.key === 'Tab') { const f = [...P.querySelectorAll('button, textarea')], i = f.indexOf(document.activeElement), to = e.shiftKey ? (i <= 0 ? f[f.length - 1] : null) : i === f.length - 1 || i < 0 ? f[0] : null; if (to) { e.preventDefault(); to.focus(); } }
      if (!typing && !e.ctrlKey && !e.metaKey && !e.altKey && /^[1-9]$/.test(e.key)) { const b = P.querySelectorAll('.st-opt')[+e.key - 1]; if (b) { e.preventDefault(); b.click(); } }
      e.stopPropagation();   // no walking meanwhile
    };
    window.addEventListener('keydown', this.onKey, true);
    window.addEventListener('pagehide', this.onHide = () => this.remember());
  }
  _panel(act) { this.panel.hidden = false; this.panel.classList.toggle('act', act); this.panel.scrollTop = 0; return this.panel; }
  _focus(sel) { this.panel.querySelector(sel)?.focus({ preventScroll: true }); }
  async _do(a, v) {
    const s = this.cur, P = this.panel, T = P.querySelector('textarea'); if (!s) return;
    if (a === 'close') this.close();
    else if (a === 'skip') s.k.quick(true);
    else if (this.busy) return;
    else if (a === 'send') { const t = T.value.trim(); if (t) this._answer(t, t); else T.focus(); }
    else if (a === 'opt') this._answer(+v, this._step(s).options[+v].t.replace(/`/g, ''));
    else if (a === 'tap') { this.text = T.value; this.tap = true; this._ask(s); this._focus('.st-piece'); }
    else if (a === 'piece') { const at = this.chosen.indexOf(+v); if (at >= 0) this.chosen.splice(at, 1); else this.chosen.push(+v); const st = this._step(s); T.value = this.chosen.map((i) => st.pieces[i]).join(' '); P.querySelectorAll('.st-piece').forEach((b, i) => b.setAttribute('aria-pressed', String(this.chosen.includes(i)))); this.grow(); }
    else if (a === 'next') this._enter(s);
    else if (a === 'again') { const b = this.before; this.before = null; this.busy = true; this._bar(s, 'Putting everything back'); await s.k.restore(b); s.k.quick(false); this.busy = false; if (this.cur === s) this._ask(s); }
    else if (a === 'replay') this._replay(s);
  }

  // ── Every frame ───────────────────────────────────────────────────────────
  update(dt) {
    if (this.gone) return;
    const f = this.ctx.floor(), p = this.ctx.player();
    this.t += dt; const look = this.t > 0.3; if (look) this.t = 0;
    for (const s of this.list) {
      if (s.k.moving) s.k.update(dt);
      if (!look || !p || s.job.floor !== f) continue;
      const near = Math.hypot(p.position.x - s.job.at[0], p.position.z - s.job.at[1]) < NEAR;
      if (s.k.ready.visible !== near) for (const m of s.k.parts) if (m.parent === s.g) m.visible = near;
    }
    if (!this.cur) return;
    this._walk(dt); this._camera(dt);
  }
  _walk(dt) {
    const w = this.walk; if (!w) return; const p = this.ctx.player();
    w.t = Math.min(1, w.t + dt / 0.5); const e = w.t * w.t * (3 - 2 * w.t);
    p.position.lerpVectors(w.from, w.to, e); const d = w.face - p.rotation.y; p.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * (w.t >= 1 ? 1 : e * 0.4);
  }
  // Straight in front, as near as the whole station fits above the panel.
  _camera(dt) {
    const s = this.cur, cam = this.ctx.camera(), v = this.ctx.view, W = v.clientWidth, H = v.clientHeight, P = this.panel; if (!H) return;
    const beside = !P.hidden && P.getBoundingClientRect().left - v.getBoundingClientRect().left > W * 0.36;
    const low = P.hidden || beside ? 0 : P.classList.contains('act') ? this.keep || P.offsetHeight + 20 : (this.keep = Math.min(H * 0.6, H - P.offsetTop));
    const free = Math.max(0.36, 1 - low / H), tan = Math.tan(cam.fov * Math.PI / 360), h = 2.75, w = (s.k.w || 2.6) + (W > H ? 1.5 : 0.15);
    const dist = Math.max(h / (2 * tan * free), w / (2 * tan * (W / H) * (beside ? 0.44 : 1)), 2.6), D = Math.min(dist, s.job.far || 5.2);
    const at = s.g.localToWorld(new THREE.Vector3(0.12 * D, 1.62, 0.3 + D)), look = s.g.localToWorld(new THREE.Vector3(0, 1.24, 0));
    if (!this.camFrom) { this.camFrom = true; this.pos = cam.position.clone(); this.aim = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion).multiplyScalar(5).add(cam.position); }
    const k = reducedMotion() ? 1 : 1 - Math.exp(-dt * 4.2); this.pos.lerp(at, k); this.aim.lerp(look, k);
    cam.position.copy(this.pos); cam.lookAt(this.aim);
    this.shift = (this.shift || 0) + (low / 2 - (this.shift || 0)) * k; this.side = (this.side || 0) + ((beside ? W * 0.27 : 0) - (this.side || 0)) * k;
    cam.setViewOffset(W, H, Math.round(this.side), Math.round(this.shift), W, H);
  }

  dispose() {
    this.gone = true; for (const s of this.list) s.k.dispose();
    for (const m of this.hidden || []) m.visible = true;
    this.panel?.remove(); this.ctx.view?.classList.remove('st-open');
    if (this.onKey) { window.removeEventListener('keydown', this.onKey, true); window.removeEventListener('pagehide', this.onHide); }
    const cam = this.ctx.camera(); if (this.cur && cam?.view?.enabled) cam.clearViewOffset();
    this.cur = null;
  }
}
