// musicDirector.js: which theme plays, from which bar, and when it is quiet.
//
//   place     play.js says once a second where the player is (musicPlaceNow).
//             The music follows after 8 s there, so walking past a door does
//             not change it, with a 3.5 s cross-fade.
//   turns     zoneConfig.musicRotation gives a place its themes in turn: usually
//             one, plus the tension theme every third turn in story tiers 4-6.
//   position  every theme remembers its bar (also across visits, in
//             localStorage) and carries on from there. Nothing starts again at
//             bar 1.
//   Calm      a turn is 60-90 s of whole sections and a closing bar, then 90 s
//             of quiet; the next turn takes the sections after it.
//   Full      turn after turn without a break.
//
// One timer, twice a second, and only while music can sound: none when the mode
// is Off, the tab is hidden or the player is outside the 3D office.

import { createThemePlayer, loadInstrumentBank } from './proceduralMusic.js';
import { windowEnd, THEME_IDS } from './themes.js';
import { musicRotation } from './zoneConfig.js';

const POS_KEY = 'ccq_music_pos';
const DWELL_MS = 8000, CROSSFADE = 3.5, FADE_IN = 2.5, QUIET = 90, QUIET_MOVED = 30, SECRET_SILENCE = 60;
const TICK_MS = 500, AHEAD = 1.5;

export class MusicDirector {
  // audio: the AudioManager (context, music bus, preferences)
  constructor(audio) {
    this.audio = audio;
    this.place = null;
    this.tense = false;
    this.player = null;
    this.turn = 0;
    this.quietUntil = 0;
    this.pos = this._loadPos();
    this._heading = null; this._since = 0;
    this._holds = new Set();   // 'off' | 'hidden' | 'cue'
    this._timer = 0;
    this._audible = () => { const p = audio.prefs, m = p.channels.music; return !p.masterMute && p.master > 0 && !m.mute && m.volume > 0; };
    if (audio.prefs.musicMode === 'off') this._holds.add('off');
    if (document.hidden) this._holds.add('hidden');
    document.addEventListener('visibilitychange', () => (document.hidden ? this.hold('hidden', 0.4) : this.release('hidden')));
  }

  get rotation() { return musicRotation(this.place, this.tense); }

  // Called about once a second with the same string while the player stays put.
  // tense: the story is in its late, uneasy stretch.
  setPlace(p, tense) {
    this.tense = !!tense;
    const ctx = this.audio.ctx;
    if (!ctx || ctx.state !== 'running') return;   // before the first click there is no sound
    if (p === this.place) { this._heading = null; return; }
    const now = performance.now();
    if (p !== this._heading) { this._heading = p; this._since = now; }
    const atOnce = this.place === null || p === 'finale' || p === 'secret';
    if (!atOnce && now - this._since < DWELL_MS) return;
    const first = this.place === null;
    this._heading = null;
    this.place = p;
    this.turn = 0;
    if (this.player && this.player.id === this.rotation[0] && p !== 'secret') return;   // it belongs here too
    if (p === 'secret') { this._drop(0.6); this.quietUntil = ctx.currentTime + SECRET_SILENCE; }
    else if (this.player) { this._drop(CROSSFADE); this.quietUntil = 0; this._begin(CROSSFADE); }
    else if (first || p === 'finale') this.quietUntil = 0;
    // Moving during the quiet of Calm mode shortens it, but does not end it.
    else this.quietUntil = Math.min(this.quietUntil, Math.max(ctx.currentTime, this.quietUntil - QUIET + QUIET_MOVED));
    this._wake();
  }

  // The player left the 3D office.
  leave(fade) {
    this._drop(fade);
    this.place = null;
    this._heading = null;
    this._sleep();
  }

  hold(why, fade) {
    if (this._holds.has(why)) return;
    this._holds.add(why);
    if (this.player) { this._drop(fade); this.quietUntil = 0; }
    this._sleep();
  }
  release(why) { if (this._holds.delete(why)) this._wake(); }

  setMode(mode) {
    if (mode === 'off') { this.hold('off', 0.8); return; }
    if (!this.player) this.quietUntil = 0;   // choosing a mode is asking to hear it
    this.release('off');
    this._wake();
  }

  // ── inside ──────────────────────────────────────────────────────────────
  _wake() {
    if (this._timer || this._holds.size || !this.place) return;
    this._timer = setInterval(() => this._tick(), TICK_MS);
    this._tick();
  }
  _sleep() { if (this._timer) { clearInterval(this._timer); this._timer = 0; } }

  _begin(fade, at) {
    if (this._holds.size) return;
    const { audio } = this, ctx = audio.ctx, turns = this.rotation, id = turns[this.turn % turns.length];
    loadInstrumentBank(ctx);
    const from = this.pos[id] || 0;
    this.player = createThemePlayer(ctx, audio.channels.music.gain, id, { from, to: windowEnd(id, from), audible: this._audible });
    this.player.start(fade, at);
    this.player.pump(AHEAD);
  }
  // Stop what plays and remember where it was.
  _drop(fade) {
    if (!this.player) return;
    this._remember(this.player.id, this.player.resumeBar);
    this.player.stop(fade);
    this.player = null;
  }
  _tick() {
    const p = this.player, now = this.audio.ctx.currentTime;
    if (!p) { if (now >= this.quietUntil) this._begin(FADE_IN); return; }
    const calm = this.audio.prefs.musicMode !== 'full';
    p.pump(AHEAD, calm);
    if (p.endsAt < Infinity) {              // Calm: the closing bar is on its way out
      if (now < p.endsAt) return;
      this._remember(p.id, p.scheduledBar);
      p.stop(0.05);
      this.player = null;
      this.turn++;
      this.quietUntil = now + QUIET;
    } else if (p.boundary < Infinity) {     // Full: straight into the next turn
      this._remember(p.id, p.scheduledBar);
      this.turn++;
      const turns = this.rotation;
      if (turns[this.turn % turns.length] === p.id) { p.extend(windowEnd(p.id, p.scheduledBar)); return; }
      const at = p.boundary;
      p.pump(AHEAD, true);                  // closes and fades by itself
      p.stop(0.05, p.endsAt);
      this._begin(CROSSFADE, at + 1);
    }
  }

  _loadPos() {
    try {
      const raw = JSON.parse(localStorage.getItem(POS_KEY)) || {}, out = {};
      for (const id of THEME_IDS) if (Number.isInteger(raw[id]) && raw[id] >= 0 && raw[id] < 1e5) out[id] = raw[id];
      return out;
    } catch { return {}; }
  }
  _remember(id, bar) {
    this.pos[id] = bar;
    try { localStorage.setItem(POS_KEY, JSON.stringify(this.pos)); } catch {}
  }
}
