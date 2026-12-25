// intro.js: the opening film. 45 seconds, once, between "Begin training" and the first
// day; again from the title page ("Watch the intro").
//
//   filmWanted(progress)                     a new player who has not seen it?
//   startFilm({ name, character, replay })   the film (also currentFilm()); film.done resolves
//                                            when it is over or skipped
//   film.attach(stage)                       play.js, once the office stands (stage.js)
//   film.tick(dt) / film.covers              play.js, every frame
//
// Two halves, each on its own clock, cut to the bars of the music (THEMES.film):
//   A  0:00-0:21  paintings and cards. They need nothing but this file, so they play while
//                 the office is still loading behind them; everything in them is handed to
//                 the browser beforehand, so a busy page cannot make them stutter.
//   B  0:21-0:45  filmed in the office (stage.js), with a few pictures taken in it before.
//                 It waits, on the last card of A, until the office is there.
// Reduce motion: the same pictures and texts, all standing still. Skip: Esc, Enter, Space,
// the button, or a tap anywhere.

import { audio } from '../audio/AudioManager.js';
import { createThemePlayer, loadInstrumentBank } from '../audio/proceduralMusic.js';
import { recordingUrl } from '../audio/voice.js';
import { reducedMotion } from '../ui/motion.js';

const SEEN = 'ccq_film_seen';                  // goes with Reset Progress, like every ccq_ key
export const BAR = 8 / 3;                      // seconds: 4 beats at 90
const A_END = 8 * BAR, B_END = 9 * BAR;
const CLIP = 2.1, LINE1 = 5.85, LINE2 = 11.35;  // the call clip begins; Maya's two lines (2.5 s and 1.6 s)
const DIR = new URL('../assets/film/', import.meta.url).href;
// In assets/film/: clips call_hero, call_heroine and tower (.mp4, cut to this timeline by
// D:/AI/game/beta/cinematic/build-clips.sh), a still of each, and the desk; these also as
// <name>_portrait for upright phones. The other files are pictures taken in the game.
const UPRIGHT = new Set(['phone', 'phone_heroine', 'hero', 'heroine', 'tower', 'desk']);
// The phone lies low in the picture: higher until it is picked up, or the lower bar hides it.
const UP = ['translateY(-7%)', 'translateY(-7%)', 'none', 'none', 'none'];
// Wide phones cut the foot of the picture off as well: there it stands on its foot at first.
const LOW = { transform: 'translateY(-1%)', objectPosition: '50% 100%' }, MID = { transform: 'none', objectPosition: '50% 35%' };
const UP_WIDE = [LOW, LOW, MID, MID, MID];
const STALL = 2000;                            // ms a clip may stand still before its picture takes over
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

let current = null;
export const currentFilm = () => current;
export function filmWanted(progress) {
  try {
    if (localStorage.getItem(SEEN) === '1' || localStorage.getItem('ccq_play_intro_seen') === '1') return false;
  } catch { return false; }                    // nothing can be remembered: it would come every time
  return !(progress?.totalXP > 0) && !progress?.completedLessons?.length;
}
export function startFilm(o) { current?.end(); return (current = new Film(o)); }

const CSS = `
.film { position: fixed; inset: 0; z-index: 99970; overflow: hidden; background: #05070e; color: #fff6df; font-family: var(--k-serif, Georgia, serif); cursor: pointer; user-select: none; -webkit-user-select: none; touch-action: manipulation; --bar: clamp(34px, 11vh, 118px); }
.film.live { background: none; }
.film-l { position: absolute; inset: 0; opacity: 0; }
.film-l > img, .film-l > video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: var(--at, 50%) 50%; }
.film-pic::after { content: ""; position: absolute; inset: 0; background: radial-gradient(ellipse at center, transparent 45%, rgba(3, 5, 12, 0.6)); }
.film-dark { position: absolute; inset: 0; background: #05070e; }
.film-bar { position: absolute; left: 0; right: 0; height: var(--bar); background: #000; z-index: 5; }
.film-bar.t { top: 0; } .film-bar.b { bottom: 0; }
.film-c { display: flex; align-items: center; justify-content: center; text-align: center; }
.film-words { z-index: 6; }
.film-big { font-size: clamp(25px, 4vw, 48px); letter-spacing: 0.05em; text-shadow: 0 2px 18px #000; }
.film-sub { z-index: 7; inset: auto 0 0 0; padding: 0 calc(clamp(14px, 6vw, 110px) + env(safe-area-inset-right, 0px)) calc(var(--bar) + 16px) calc(clamp(14px, 6vw, 110px) + env(safe-area-inset-left, 0px)); text-align: center; text-wrap: balance; font: 600 clamp(21px, 2.6vw, 44px)/1.35 var(--font-body, system-ui, sans-serif); }
.film-sub span { display: inline-block; padding: 0.25em 0.7em 0.3em; border-radius: 8px; background: rgba(4, 7, 16, 0.84); }
.film-sub small { display: block; font-size: max(15px, 0.62em); font-weight: 500; color: #d3dcf0; }
.film-sub.you span { font: italic 600 clamp(24px, 3vw, 52px)/1.35 var(--k-serif, Georgia, serif); color: #f3dc9c; }
.film-sub.cap span { font: 600 clamp(23px, 2.9vw, 48px)/1.3 var(--k-serif, Georgia, serif); }
.film-skip { position: absolute; z-index: 9; right: calc(14px + env(safe-area-inset-right, 0px)); top: calc(10px + env(safe-area-inset-top, 0px)); min-width: 76px; min-height: 44px; padding: 0 16px; font: 600 15px/1 var(--font-body, system-ui, sans-serif); color: #fff6df; background: rgba(8, 12, 26, 0.72); border: 1px solid rgba(217, 180, 91, 0.6); border-radius: 6px; cursor: pointer; }
.film-skip:focus-visible { outline: 3px solid #ffe9ae; outline-offset: 2px; }
.film-wait { position: absolute; z-index: 9; left: 18px; bottom: 12px; font: 500 14px/1.4 var(--font-body, system-ui, sans-serif); color: #c7d2ea; }
.film-paper { width: min(560px, 84vw); padding: clamp(18px, 3.2vw, 38px) clamp(20px, 3.6vw, 46px); background: linear-gradient(160deg, #fffaf0, #eadfc6); color: #2a2418; text-align: left; box-shadow: 0 24px 70px rgba(0, 0, 0, 0.7); font-size: clamp(16px, 1.7vw, 20px); line-height: 1.5; }
.film-paper p { margin: 0 0 0.8em; }
.film-paper .kedash-wordmark { display: block; width: 130px; margin: 0 0 18px; filter: brightness(0.62); }
.film-sign { font: italic 400 clamp(30px, 3.6vw, 44px)/1.1 "Segoe Script", "Snell Roundhand", "Brush Script MT", cursive; color: #1d2c5c; }
.film-news { font-family: var(--k-serif, Georgia, serif); background: #ece6d6; }
.film-news i { display: block; padding: 0 0 7px; margin-bottom: 12px; border-bottom: 3px double #4a4334; font-style: normal; font-size: 14px; letter-spacing: 0.14em; }
.film-news b { display: block; font-size: clamp(27px, 3.7vw, 47px); line-height: 1.08; margin-bottom: 12px; }
.film-index { z-index: 6; inset: calc(var(--bar) + 14px) 0 auto; justify-content: center; }
.film-index > div { padding: 10px 18px; background: rgba(11, 18, 38, 0.9); border: 1px solid rgba(217, 180, 91, 0.6); border-radius: 8px; font: 600 clamp(16px, 1.7vw, 28px)/1.5 var(--font-body, system-ui, sans-serif); color: #e8edf8; }
.film-index u { display: inline-block; width: 0.75em; height: 0.75em; margin-left: 7px; border-radius: 50%; background: #7fe0a0; vertical-align: -1px; }
.film-index small { display: block; font-size: max(15px, 0.85em); font-weight: 400; color: #b7c2da; }
.film-floor { z-index: 6; right: clamp(18px, 6vw, 90px); left: auto; top: calc(var(--bar) + 22px); bottom: auto; width: 74px; height: 74px; background: #0a0d16; border: 3px solid #a67c2c; border-radius: 8px; color: #ffb54a; font: 700 46px/1 ui-monospace, Consolas, monospace; }
.film-steel { background: radial-gradient(ellipse at 50% 50%, #8a6b35, #4d3917 65%, #21170a); }
.film-lift { display: grid; gap: clamp(9px, 2vh, 17px); padding: clamp(14px, 3vh, 28px) clamp(26px, 4vw, 46px); border-radius: 12px; background: linear-gradient(100deg, #e4cb91, #b8934e 45%, #dcc084); box-shadow: inset 0 0 0 2px #6f5322, 0 18px 50px rgba(0, 0, 0, 0.6); }
.film-lift s { display: flex; align-items: center; justify-content: center; width: clamp(38px, 8.6vh, 66px); aspect-ratio: 1; border-radius: 50%; text-decoration: none; background: radial-gradient(circle at 38% 32%, #ddd2b8, #a8986f); box-shadow: 0 0 0 4px #6f5322, inset 0 -3px 7px rgba(80, 55, 10, 0.45); color: #33260c; font: 700 clamp(19px, 4vh, 30px)/1 var(--k-serif, Georgia, serif); }
.film-lift s.no { background: radial-gradient(circle at 50% 45%, #ffffff, #ffefb8 60%, #ffd873); box-shadow: 0 0 0 4px #6f5322, 0 0 44px 16px rgba(255, 240, 190, 0.9); }
.film-badge { position: relative; width: min(330px, 74vw); padding: 0 0 20px; border-radius: 14px; overflow: hidden; background: #fbf7ec; color: #17223f; text-align: center; box-shadow: 0 22px 60px rgba(0, 0, 0, 0.65); }
.film-badge header { padding: 14px 0 12px; background: #17223f; } .film-badge header .kedash-wordmark { display: block; width: 128px; margin: 0 auto; }
.film-badge img { position: static; display: block; width: clamp(84px, 20vh, 132px); height: clamp(84px, 20vh, 132px); margin: 16px auto 10px; border-radius: 8px; object-fit: cover; object-position: 50% 8%; background: #ccd3e2; }
.film-badge b { display: block; font-size: 28px; line-height: 1.2; padding: 0 12px; overflow-wrap: anywhere; } .film-badge hr { width: 62%; margin: 26px auto 0; border: 0; border-top: 2px solid #9a8f77; }
.film-tag { margin-top: 16px; font: 600 clamp(15px, 1.5vw, 26px)/1.3 ui-monospace, Consolas, monospace; letter-spacing: 0.06em; color: #f3e6c4; }
.film-door { position: absolute; top: 0; bottom: 0; width: 50.2%; background: linear-gradient(90deg, #6d5427, #c8a45c 22%, #9a7836 55%, #d6b671 88%, #6d5427); }
.film-door::after { content: ""; position: absolute; inset: calc(var(--bar) + 26px) 9% calc(var(--bar) + 26px); border: 2px solid rgba(60, 42, 12, 0.55); box-shadow: inset 0 0 0 5px rgba(255, 236, 184, 0.16); }
.film-door.l { left: 0; border-right: 3px solid #2d2009; } .film-door.r { right: 0; border-left: 3px solid #2d2009; }
.film-title { z-index: 6; flex-direction: column; justify-content: flex-start; padding: calc(var(--bar) + 2.5vh) 12px 0; background: linear-gradient(180deg, rgba(5, 8, 18, 0.78) 20%, rgba(5, 8, 18, 0) 62%); }
.film-title h2 { margin: 0; padding-bottom: 0.12em; font-size: clamp(44px, min(8.4vw, 17vh), 118px); line-height: 1; font-weight: 700; letter-spacing: 0.01em; background: linear-gradient(180deg, #fff3cc 8%, #e6c36c 58%, #b98d38); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; filter: drop-shadow(0 3px 12px rgba(0, 0, 0, 0.8)); }
.film-title p { margin: 14px 0 0; font-size: clamp(21px, 2.8vw, 36px); letter-spacing: 0.26em; padding-left: 0.26em; text-shadow: 0 2px 12px #000; }
@media (max-aspect-ratio: 3/4) { .film { --bar: 13vh; } .film-skip { top: calc(4vh + env(safe-area-inset-top, 0px)); } }
@media (max-height: 460px) { .film { --bar: 30px; } .film-skip { top: 6px; } .film-paper { padding: 14px 24px; font-size: 15px; line-height: 1.4; } .film-paper .kedash-wordmark { width: 96px; margin-bottom: 8px; } .film-sub { padding-bottom: 38px; font-size: 20px; } .film-sub.you span, .film-sub.cap span { font-size: 22px; } .film-news b { font-size: 26px; } .film-badge img { margin: 8px auto 4px; } .film-badge hr { margin-top: 18px; } .film-badge { padding-bottom: 12px; } }
`;

class Film {
  constructor({ name = 'New Hire', character = 'hero', replay = false } = {}) {
    this.name = name; this.character = character === 'heroine' ? 'heroine' : 'hero'; this.replay = replay;
    this.calm = reducedMotion();
    this.tall = innerWidth / innerHeight < 0.8;   // an upright phone gets the upright paintings
    this.part = ''; this.t0 = 0; this.stage = null; this.over = false; this.paused = 0;
    this.anims = []; this.cues = []; this.nodes = [];
    this.done = new Promise((r) => { this._done = r; });
    if (!document.getElementById('ccq-film-css')) { const s = document.createElement('style'); s.id = 'ccq-film-css'; s.textContent = CSS; document.head.appendChild(s); }
    this.el = document.createElement('div');
    this.el.className = 'film';
    this.el.setAttribute('role', 'dialog'); this.el.setAttribute('aria-modal', 'true'); this.el.setAttribute('aria-label', 'Opening film');
    this.el.innerHTML = '<div class="film-bar t"></div><div class="film-bar b"></div><p class="sr-only" aria-live="polite"></p><button type="button" class="film-skip">Skip</button>';
    this.say = this.el.querySelector('.sr-only');
    document.body.appendChild(this.el);
    this.back = document.activeElement;
    const born = performance.now();
    // The click that started it must not end it, unless it is on the button.
    this.el.addEventListener('click', (e) => { e.stopPropagation(); if (performance.now() - born > 500 || e.target.closest('.film-skip')) this.end(); });
    this.onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || /^F\d/.test(e.key)) return;   // the browser's own
      e.preventDefault(); e.stopImmediatePropagation();                       // nobody walks behind the film
      if (e.type === 'keydown' && !e.repeat && (e.key === 'Escape' || (['Enter', ' '].includes(e.key) && performance.now() - born > 500))) this.end();
    };
    for (const k of ['keydown', 'keyup']) window.addEventListener(k, this.onKey, true);
    this.onHide = () => (document.hidden ? this.pause() : this.resume());
    document.addEventListener('visibilitychange', this.onHide);
    this.el.querySelector('.film-skip').focus({ preventScroll: true });
    // Everything of the first half is asked for now, the rest a little later.
    this.ringing = this.character === 'heroine' ? 'phone_heroine' : 'phone';
    for (const p of [this.ringing, this.character, 'tower', 'desk']) this.pic(p);
    this.clips = {}; this.net = new AbortController();
    // Reduce motion and data saver: the stills.
    if (!this.calm && !navigator.connection?.saveData) this.fetchClip(`call_${this.character}`).then(() => { if (!this.over) this.fetchClip('tower'); });
    this.begin();
  }

  // Is the office hidden behind the film? Then it need not be drawn.
  get covers() { return !this.over && this.part !== 'B'; }
  get time() { return this.t0 ? ((this.paused || performance.now()) - this.t0) / 1000 : 0; }

  // ── Building blocks ───────────────────────────────────────────────────────
  pic(name) {
    this.pics ||= {};
    if (!this.pics[name]) { const i = new Image(); i.decoding = 'async'; i.alt = ''; i.src = `${DIR}${name}${this.tall && UPRIGHT.has(name) ? '_portrait' : ''}.webp`; this.pics[name] = i; }
    return this.pics[name];
  }
  // Something on the picture from second `at`, for `len` seconds of this half.
  // move: transforms from and to; fade: seconds in and out.
  layer(cls, content, at, len, { fade = [0.3, 0.3], move, pos, ease = 'linear' } = {}) {
    const d = document.createElement('div');
    d.className = `film-l ${cls}`;
    let mover = d;
    if (content instanceof HTMLElement) { d.appendChild(content); mover = content; if (pos) d.style.setProperty('--at', pos); } else d.innerHTML = content;
    this.el.insertBefore(d, this.el.querySelector('.film-bar'));
    const delay = this.t0 + at * 1000 - performance.now(), duration = len * 1000, [i, o] = fade;
    const k = [{ opacity: i ? 0 : 1 }];
    if (i) k.push({ opacity: 1, offset: i / len });
    k.push({ opacity: 1, offset: 1 - o / len }, { opacity: o ? 0 : 1 });
    this.anims.push(d.animate(k, { delay, duration }));
    if (move && !this.calm) this.anims.push(mover.animate(move.map((m) => (typeof m === 'string' ? { transform: m } : m)), { delay, duration, easing: ease, fill: 'both' }));
    this.nodes.push(d);
    return d;
  }
  paint(name, at, len, move, more = {}) { return this.layer('film-pic', this.pic(name), at, len, { move, ...more }); }
  // A clip is fetched whole (so the server needs no Range and no video type) while the first
  // card is on. It lies over its still: up to 2 s late it joins where it should be by then; later,
  // refused or frozen, and the still simply goes on.
  up() { return innerWidth / innerHeight > 1.95 ? UP_WIDE : UP; }
  newClip() {
    const v = document.createElement('video');
    v.muted = v.playsInline = true; v.preload = 'auto'; v.style.visibility = 'hidden'; v.disablePictureInPicture = true;
    v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    return { v, ready: false, on: false };
  }
  async fetchClip(name) {
    const c = this.clips[name] ||= this.newClip(), { v } = c;
    try {
      const r = await fetch(`${DIR}${name}${this.tall ? '_portrait' : ''}.mp4`, { signal: this.net.signal });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const url = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'video/mp4' }));
      if (this.over) { URL.revokeObjectURL(url); return; }
      c.url = url;
      v.addEventListener('canplaythrough', () => { c.ready = true; c.at ??= this.time; if (c.due && this.time - c.due < STALL / 1000) this.roll(c, this.time - c.due); }, { once: true });
      v.src = url; v.load();
    } catch (e) { if (!this.over) console.warn(`[film] ${name}: the still instead.`, e); }
  }
  clip(name, at, len, fade, move) {
    if (this.calm || navigator.connection?.saveData) return;
    const c = this.clips[name] ||= this.newClip();
    this.layer('film-pic', c.v, at, len, { fade, move });
    this.cue(at, () => { c.due = at; if (c.ready) this.roll(c, 0); });
    this.cue(at + len, () => { c.due = 0; c.on = false; c.v.pause(); });
  }
  roll(c, from) {
    c.on = true; c.seen = -1; c.moved = performance.now();
    if (from) c.v.currentTime = from;
    c.v.style.visibility = 'visible';
    if (!this.paused) c.v.play().catch(() => { if (!this.paused) this.drop(c); });
  }
  drop(c) { c.on = false; c.v.style.visibility = 'hidden'; }
  watchClips() {
    const now = performance.now();
    for (const c of Object.values(this.clips)) {
      if (!c.on || c.v.ended) continue;
      if (c.v.currentTime !== c.seen) { c.seen = c.v.currentTime; c.moved = now; } else if (now - c.moved > STALL) this.drop(c);
    }
  }
  dropClips() { this.net.abort(); for (const c of Object.values(this.clips)) { c.on = false; c.v.pause(); c.v.removeAttribute('src'); c.v.load(); if (c.url) URL.revokeObjectURL(c.url); } this.clips = {}; }

  sub(text, at, len, { cls = '', who = '' } = {}) {
    this.layer(`film-sub ${cls}`, `<span>${who ? `<small>${who}</small>` : ''}${esc(text)}</span>`, at, len, { fade: [0.15, 0.2] });
    this.cue(at, () => { this.say.textContent = who ? `${who}: ${text}` : text; });
  }
  cue(at, fn) { this.cues.push({ at, fn }); this.cues.sort((a, b) => a.at - b.at); }

  // ── Sound: all of it on the sound card's clock, so it stays in time ────────
  async sound() {
    if (!await audio.unlockNow() || this.over) return;
    const ctx = audio.ctx;
    audio._musicDirector().hold('film', 0.3);
    this.held = true;
    this.zero = ctx.currentTime - this.time;      // the film's second 0 on that clock
    for (const at of [0.35, 2.75]) this.ring(at);
    if (audio.getMusicMode() !== 'off') {
      loadInstrumentBank(ctx);
      this.music = createThemePlayer(ctx, audio.channels.music.gain, 'film', { from: 0, to: 8 });
      this.music.start(1.2, this.zero);
      this.music.pump(60);                        // the whole half at once: the page is about to be busy
    }
    const maya = { id: 'maya', gender: 'female' }, lines = window.STORY_SCENES?.openingCall?.beats || [];
    [LINE1, LINE2].forEach(async (at, i) => {
      try {
        const url = lines[i] && await recordingUrl(lines[i].text, maya);
        if (!url) return;                         // not recorded yet: the subtitle says it
        const buf = await ctx.decodeAudioData(await (await fetch(url)).arrayBuffer()), when = this.zero + at;
        if (this.over || this.part !== 'A' || when < ctx.currentTime - 0.4) return;
        // A telephone: nothing below 400 Hz or above 3200, and a nasal bump between.
        const s = ctx.createBufferSource(); s.buffer = buf;
        let last = s;
        for (const [type, f, q, gain] of [['highpass', 400, 0.8, 0], ['highpass', 300, 0.7, 0], ['peaking', 1700, 1, 7], ['lowpass', 3200, 0.8, 0]]) {
          const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.gain.value = gain; last = last.connect(b);
        }
        last.connect(audio.channels.voice.gain); s.start(Math.max(when, ctx.currentTime));
        (this.voices ||= []).push(s);
        (this.spoken ||= []).push([+(ctx.currentTime - this.zero).toFixed(2), at, +buf.duration.toFixed(2)]);
        this.cue(at, () => audio.duckForVoice(true)); this.cue(at + buf.duration, () => audio.duckForVoice(false));
      } catch { /* the subtitle says it */ }
    });
  }
  tone(at, freq, len, peak, { type = 'sine', to } = {}) {
    if (this.zero === undefined) return;
    const ctx = audio.ctx, t = Math.max(ctx.currentTime, this.zero + at), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(this.bus()); o.start(t); o.stop(t + len + 0.05);
  }
  bus() { if (!this._bus) { this._bus = audio.ctx.createGain(); this._bus.connect(audio.channels.sfx.gain); } return this._bus; }
  ring(at) { for (let i = 0; i < 12; i++) { this.tone(at + i * 0.075, i % 2 ? 1320 : 1050, 0.09, 0.1, { type: 'triangle' }); this.tone(at + i * 0.075, 92, 0.07, 0.2, { type: 'square' }); } }
  boom(at) { this.tone(at, 78, 1.5, 0.5, { to: 34 }); }
  ding(at) { this.tone(at, 1174.7, 1.1, 0.16); this.tone(at, 2349.3, 0.7, 0.05); }
  // Eight claps, all hands at once.
  claps(at, gap) {
    if (this.zero === undefined) return;
    const ctx = audio.ctx, n = Math.ceil(ctx.sampleRate * 0.09), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (n * 0.16));
    for (let i = 0; i < 8; i++) for (const [late, f, v] of [[0, 1300, 0.5], [0.006, 1900, 0.3], [0.011, 1000, 0.34]]) {
      const s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = buf; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 0.9; g.gain.value = v;
      s.connect(q).connect(g).connect(this.bus()); s.start(Math.max(ctx.currentTime, this.zero + at + i * gap + late));
    }
  }

  // ── A: the call ───────────────────────────────────────────────────────────
  begin() {
    this.part = 'A'; this.t0 = performance.now() + 60;
    const b = (n) => n * BAR, big = (s) => `<div class="film-big">${s}</div>`;
    const lines = window.STORY_SCENES?.openingCall?.beats.map((x) => x.text) || [];
    this.layer('film-c film-words', big('Six weeks ago'), 0.4, 2.0, { fade: [0.4, 0.4] });
    this.cue(0.4, () => { this.say.textContent = 'Six weeks ago. A phone rings.'; });
    // 1  the phone
    this.paint(this.ringing, CLIP, b(2) - CLIP, this.up().slice(0, 2), { fade: [0.5, 0] });
    // 2  the call
    this.paint(this.character, b(2), b(3), ['scale(1)', 'scale(1.1)'], { fade: [0, 0] });
    this.clip(`call_${this.character}`, CLIP, b(5) - CLIP, [0.5, 0], this.up());
    this.sub(lines[0] || '', LINE1, 3.1, { who: 'The voice on the phone' });
    this.sub('“I ask someone.”', 9.25, 1.7, { cls: 'you' });
    this.sub(lines[1] || '', LINE2, 1.9, { who: 'The voice on the phone' });
    // 3  the tower, the offer, the news
    this.paint('tower', b(5), b(1), ['scale(1)', 'scale(1.1)'], { fade: [0.35, 0] });
    this.clip('tower', b(5), b(1), [0.35, 0]);
    const desk = (at, len) => this.paint('desk', at, len, ['scale(1.1)', 'scale(1.18)'], { fade: [0, 0], pos: '50%' });
    desk(b(6), 60);                       // stays under both papers, and while the office is not there yet
    this.layer('film-c', `<div class="film-paper" style="transform:rotate(-1.6deg)">${window.Icons?.wordmark() || 'KEDASH'}<p>Dear ${esc(this.name)},</p><p>We are pleased to offer you a place at Kedash Corp.</p><div class="film-sign">Maya Kedash</div><div>Founder and CEO</div></div>`,
      b(6), b(1) + 0.15, { fade: [0.12, 0.15], move: ['translateY(2.4%) scale(0.98)', 'translateY(-1%) scale(1.03)'] });
    this.cue(b(6), () => { this.say.textContent = 'A letter offers you a place at Kedash Corp. It is signed Maya Kedash, Founder and CEO.'; });
    this.news = this.layer('film-c', '<div class="film-paper film-news" style="transform:rotate(1.2deg)"><i>BUSINESS</i><b>Kedash founder not seen in three years</b><p style="margin:0">The company says she is very busy.</p></div>',
      b(7), 60, { fade: [0.12, 0], move: ['scale(0.96)', 'scale(1.6)'] });
    this.cue(b(7), () => { this.say.textContent = 'A headline: Kedash founder not seen in three years. The company says she is very busy.'; });
    this.sound();
    const step = () => { if (this.over) return; this.raf = requestAnimationFrame(step); this.frame(); };
    step();
  }

  frame() {
    if (this.paused) return;
    this.watchClips();
    const t = this.time;
    while (this.cues.length && this.cues[0].at <= t) { try { this.cues.shift().fn(); } catch (e) { console.warn('[film]', e); } }
    if (this.part === 'A') {
      if (t < A_END) return;
      if (this.stage && this.stage.ready) this.morning();
      else if (t > A_END + 1.2 && !this.wait) { this.wait = document.createElement('div'); this.wait.className = 'film-wait'; this.wait.textContent = 'Opening the office…'; this.el.appendChild(this.wait); }
    } else if (t >= B_END) this.end();
  }

  // The office is there. play.js calls tick() before each picture of it.
  attach(stage) { this.stage = stage; for (const p of ['floor2', 'floor3', 'floor4', 'garden']) this.pic(p); }
  tick(dt) {
    if (this.over || this.paused || !this.stage) return;
    if (this.part === 'B') this.stage.tick(dt, this.time); else this.stage.warm();
  }

  // ── B: the first day ──────────────────────────────────────────────────────
  morning() {
    this.dropClips();
    for (const d of this.nodes.splice(0)) d.remove();
    this.anims = []; this.cues = []; this.wait?.remove();
    this.part = 'B'; this.t0 = performance.now(); this.say.textContent = '';
    this.el.classList.add('live');
    if (this.zero !== undefined) {
      this.zero = audio.ctx.currentTime + 0.05;
      this.music?.extend(16); this.music?.pump(60, true);
    }
    const b = (n) => n * BAR, plate = (n, at, len, move) => this.paint(n, at, len, move, { fade: [0, 0], pos: '50%' });
    // out of the night
    this.layer('film-l', '<div class="film-dark"></div>', 0, 0.8, { fade: [0, 0.8] });
    // 4  up the floors (pictures taken in the game), applause, the index
    ['2', '3', '4'].forEach((n, i) => {
      const at = b(1.25) + i * b(0.25);
      plate(`floor${n}`, at, b(0.25), ['scale(1.12) translateY(5%)', 'scale(1.12) translateY(-5%)']);
      this.layer('film-c film-floor', n, at, b(0.25), { fade: [0, 0] });
      this.ding(at);
    });
    this.claps(b(2), CLAP);
    this.layer('film-c film-index', '<div>Kedash Normalcy Index <u></u><u></u><u></u><u></u><small>Nothing unusual to report.</small></div>', b(2) + CLAP * 2, b(1) - CLAP * 2, { fade: [0.2, 0] });
    this.cue(b(2) + CLAP * 2, () => { this.say.textContent = 'Everybody claps at once. Kedash Normalcy Index: full. Nothing unusual to report.'; });
    // 5  what you will do
    ['Try it yourself.', 'Keep what you make.', 'Move up.', 'Look after Sprout.'].forEach((t, i) => this.sub(t, b(3 + i * 0.5), b(0.5), { cls: 'cap' }));
    if (!this.stage.garden()) plate('garden', b(4.5), b(0.5), ['scale(1.02)', 'scale(1.12) translateX(1.5%)']);
    // 6  the small wrong things
    this.layer('film-c film-steel', '<div class="film-lift"><s>4</s><s>3</s><s>2</s><s>1</s><s class="no"></s></div>', b(5), b(0.5), { fade: [0, 0], move: ['scale(1)', 'scale(1.12)'] });
    this.cue(b(5), () => { this.say.textContent = 'An elevator panel: four, three, two, one, and a button without a name.'; });
    this.boom(b(5));
    const face = this.character === 'heroine' ? 'heroine_casual' : 'hero_hoodie';
    this.layer('film-c', `<div class="film-dark"></div><div style="position:relative;display:flex;flex-direction:column;align-items:center"><div class="film-badge"><header>${window.Icons?.wordmark() || ''}</header><img src="${new URL(`../portraits/${face}.webp`, DIR).href}" alt=""><b>${esc(this.name)}</b><hr></div><div class="film-tag">LAST JOB: 1 BADGE, 6 WEEKS AGO</div></div>`,
      b(5.5), b(0.5), { fade: [0, 0], move: ['scale(1)', 'scale(1.06)'] });
    this.cue(b(5.5), () => { this.say.textContent = 'Your badge, printed six weeks ago. The line under your name is empty.'; });
    this.boom(b(5.5));
    this.cue(b(6), () => { this.say.textContent = 'In the lobby a girl is watching you.'; });
    // 7  the doors
    const door = (s, x) => this.layer('film-l', `<div class="film-door ${s}"></div>`, b(7), 2.3, { fade: this.calm ? [0, 1] : [0, 0], move: ['translateX(0)', 'translateX(0)', `translateX(${x})`, `translateX(${x})`], ease: 'ease-in-out' });
    door('l', '-52%'); door('r', '52%');
    this.ding(b(7));
    this.layer('film-c film-title', '<h2>Claude Code Quest</h2><p>Day 1</p>', b(7) + BAR / 2, b(2) - BAR / 2 - 0.6, { fade: [0.7, 0.6], move: ['scale(0.97)', 'scale(1.02)'] });
    this.cue(b(7) + 1.3, () => { this.say.textContent = 'Claude Code Quest. Day 1.'; });
    this.boom(b(7) + BAR / 2);
    this.stage.open();
  }

  pause() { if (this.paused || this.over) return; this.paused = performance.now(); for (const a of this.anims) if (a.playState === 'running') a.pause(); for (const c of Object.values(this.clips)) if (c.on) c.v.pause(); try { audio.ctx?.suspend(); } catch {} }
  resume() {
    if (!this.paused) return;
    this.t0 += performance.now() - this.paused; this.paused = 0;
    for (const a of this.anims) if (a.playState === 'paused') a.play();
    for (const c of Object.values(this.clips)) if (c.on) { c.moved = performance.now(); c.v.play().catch(() => this.drop(c)); }
    try { audio.ctx?.resume(); } catch {}
  }

  // Over, or skipped: the office as it is, and the first card.
  end() {
    if (this.over) return;
    if (this.paused) this.resume();
    this.over = true;
    const early = this.part === 'A' || this.time < B_END - 0.1;
    cancelAnimationFrame(this.raf);
    for (const k of ['keydown', 'keyup']) window.removeEventListener(k, this.onKey, true);
    document.removeEventListener('visibilitychange', this.onHide);
    try { this.music?.stop(early ? 0.5 : 3); for (const v of this.voices || []) v.stop(); } catch {}
    try { const g = this._bus?.gain; if (g && early) g.setTargetAtTime(0, audio.ctx.currentTime, 0.05); audio.duckForVoice(false); } catch {}
    if (this.held) setTimeout(() => audio._musicDirector().release('film'), early ? 600 : 3200);
    try { localStorage.setItem(SEEN, '1'); } catch {}
    try { this.stage?.close(); } catch (e) { console.warn('[film] stage:', e); }
    this.dropClips();
    this.el.remove();
    if (current === this) current = null;
    this._done();
  }
}
// One clap to the next: half a beat. Eight of them, then a silence before the cut.
export const CLAP = BAR / 8;
