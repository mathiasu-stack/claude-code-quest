// proceduralMusic.js: plays the score in themes.js, live, with Web Audio.
//
// No finished music files: every note is made here, by small synthesised voices
// and, for two instruments, a handful of recorded notes. What plays when is
// decided in musicDirector.js.
//
//   const p = createThemePlayer(ctx, destination, 'lobby', { from, to });
//   p.start(fadeSec); p.pump(aheadSec);   // call pump about twice a second
//   p.stop(fadeSec);

import { compile, composeBar, closingBar } from './themes.js';

// The recorded piano (Musyng Kite) is CC BY-SA 3.0, which is a question to
// settle before the game is sold. false = its notes are played by the
// synthesised electric piano instead, nothing is downloaded for it, and the
// credit in the settings goes away. The cello is CC BY 3.0 and stays either way.
export const USE_SAMPLED_PIANO = true;

// ── Note → frequency ───────────────────────────────────────────────────────
// MIDI note number to Hz. A4 (69) = 440.
function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }

// Named pitch (e.g. 'C4') → MIDI. Supports sharps with '#'.
const _NOTE_BASE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function noteToMidi(name) {
  const m = /^([A-G])(#?)(-?\d)$/.exec(name);
  if (!m) return 60;
  return (parseInt(m[3], 10) + 1) * 12 + _NOTE_BASE[m[1]] + (m[2] ? 1 : 0);
}

// ── Real instrument samples (multisampled, pitch-shifted) ───────────────────
// A handful of recorded notes per instrument, played at the nearest sample plus
// a playbackRate pitch shift. Loaded once, lazily, on first start(). If they
// fail to load (offline / 404), the oscillator voices below are used instead —
// so the music never breaks (the "no 404s" principle, as graceful degradation).
// Samples: gleitz/midi-js-soundfonts, vendored under play/assets/audio/instruments/.
//   piano — MusyngKite, CC BY-SA 3.0 (attribution + share-alike): resolve (a legal
//           read, or a CC0 / CC BY piano) before the game is sold.
//   cello — FluidR3_GM, CC BY 3.0 (attribution only; credited in the ⚙ panel).
//           Each file is cut at 3.1 s, still sustaining: keep held notes shorter.
const SAMPLE_ROOT = '/play/assets/audio/instruments';
const SAMPLE_NOTES = {
  piano:  ['A1', 'C2', 'E2', 'G2', 'C3', 'E3', 'G3', 'C4', 'E4', 'G4', 'C5', 'E5', 'G5', 'C6'],
  cello:  ['C2', 'E2', 'G2', 'C3', 'E3', 'G3', 'C4', 'E4', 'G4'],
};
// Relative gain so sampled levels roughly match the old synth mix (tune here).
// Soundfont samples are recorded very quietly, so each is PEAK-NORMALISED at
// load (below) and then scaled by these + the per-note velocity.
const SAMPLE_GAIN = { piano: 1.1, cello: 1.2 };
// Release per instrument: the bowed cello fades out slowly.
const SAMPLE_RELEASE = { piano: 0.18, cello: 0.5 };
// Peak amplitude of a decoded buffer (sampled sparsely for speed) → a
// normalisation factor that brings its peak up to ~1.0, clamped so a near-
// silent sample can't blow up.
function _bufferNormGain(buf) {
  let peak = 0;
  const ch = buf.getChannelData(0);
  for (let i = 0; i < ch.length; i += 64) { const a = Math.abs(ch[i]); if (a > peak) peak = a; }
  return peak > 0.0015 ? Math.min(16, 1.0 / peak) : 1;
}
const _bank = {};          // piano / cello: Map<midi, { buf, norm }> once loaded
const _bankState = {};     // per instrument: 'loading' | 'ready' | 'failed'
async function loadInstrument(ctx, inst) {
  if (_bankState[inst] || (inst === 'piano' && !USE_SAMPLED_PIANO)) return;
  _bankState[inst] = 'loading';
  try {
    const map = new Map();
    await Promise.all(SAMPLE_NOTES[inst].map(async (n) => {
      const res = await fetch(`${SAMPLE_ROOT}/${inst}/${n}.mp3`);
      if (!res.ok) throw new Error(`sample ${inst}/${n} ${res.status}`);
      const buf = await ctx.decodeAudioData(await res.arrayBuffer());
      map.set(noteToMidi(n), { buf, norm: _bufferNormGain(buf) });
    }));
    _bank[inst] = map;
    _bankState[inst] = 'ready';
  } catch (e) {
    _bankState[inst] = 'failed';   // the synthesised voice stays in effect
  }
}
export function loadInstrumentBank(ctx) {
  return Promise.all([loadInstrument(ctx, 'piano'), loadInstrument(ctx, 'cello')]);
}
function _nearestSampleMidi(map, midi) {
  let best = null, bestD = Infinity;
  for (const k of map.keys()) { const d = Math.abs(k - midi); if (d < bestD) { bestD = d; best = k; } }
  return best;
}
// Play a real sample for `midi`: nearest recorded note + pitch shift, a velocity
// gain, and a gentle release at note end so it doesn't ring forever.
function playSampleNote(ctx, dest, map, gainScale, midi, when, dur, velocity, rel = 0.18) {
  const sm = _nearestSampleMidi(map, midi);
  if (sm == null) return when + dur;
  const entry = map.get(sm);
  const src = ctx.createBufferSource();
  src.buffer = entry.buf;
  src.playbackRate.value = Math.pow(2, (midi - sm) / 12);
  const g = ctx.createGain();
  const peak = Math.max(0.0001, velocity * gainScale * entry.norm);
  const sus = Math.max(0.05, dur);
  g.gain.setValueAtTime(peak, when);
  g.gain.setValueAtTime(peak, when + sus);
  g.gain.exponentialRampToValueAtTime(0.0001, when + sus + rel);
  src.connect(g).connect(dest);
  src.start(when);
  src.stop(when + sus + rel + 0.05);
  return when + dur;
}

// ── Cello voice (synth fallback while the samples load) ─────────────────────
// A bowed-string timbre: two slightly-detuned triangles through a warm lowpass,
// a slow (bowed) attack, a sustain hold, and a gentle vibrato on the detune.
// Quieter than the piano so it sits as a harmony layer, not a lead.
function playCelloNote(ctx, dest, freq, when, dur, velocity) {
  const vca = ctx.createGain();
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = Math.min(1400, freq * 4 + 300);   // dark, woody; the old violin went up to 5 kHz
  lp.Q.value = 0.5;
  vca.connect(lp).connect(dest);

  const peak = Math.max(0.0001, velocity);
  const a = 0.13;                    // ~130 ms bowed swell
  const rel = 0.4;
  const sus = Math.max(0.3, dur);
  vca.gain.setValueAtTime(0.0001, when);
  vca.gain.exponentialRampToValueAtTime(peak, when + a);
  vca.gain.setValueAtTime(peak, when + sus);
  vca.gain.exponentialRampToValueAtTime(0.0001, when + sus + rel);

  // Vibrato LFO → detune (cents) of both saws.
  const vib = ctx.createOscillator();
  vib.type = 'sine';
  vib.frequency.value = 4.6;           // slower, wider cello vibrato
  const vibGain = ctx.createGain();
  vibGain.gain.value = 8;            // ±8 cents
  vib.connect(vibGain);

  const ends = when + sus + rel + 0.05;
  for (let i = 0; i < 2; i++) {
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.value = freq;
    o.detune.value = i === 0 ? -5 : 5;   // slight chorus between the two saws
    vibGain.connect(o.detune);
    const g = ctx.createGain();
    g.gain.value = 0.5;
    o.connect(g).connect(vca);
    o.start(when);
    o.stop(ends);
  }
  vib.start(when);
  vib.stop(ends);
  return when + sus + rel;
}

// Small generated room reverb (no file): 2.4 s of decaying stereo noise.
let _irBuf = null;
function roomImpulse(ctx) {
  if (_irBuf && _irBuf.sampleRate === ctx.sampleRate) return _irBuf;
  const len = Math.ceil(ctx.sampleRate * 2.4);
  _irBuf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = _irBuf.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
  }
  return _irBuf;
}

// ── Synthesised voices ──────────────────────────────────────────────────────
// Struck voices: a sine (or triangle) with one or two overtones that die away
// faster than the note itself. Blown and bowed voices: a slow attack through a
// low-pass, with a little vibrato that arrives late. At most three oscillators a
// note, because a phone plays these beside the whole 3D office.
//   ratio/level/ring: overtone frequency, loudness and share of the note's length
const STRUCK = {
  ep:       { wave: 'sine', attack: 0.008, ring: 1.5, over: [[2, 0.22, 0.7], [7, 0.05, 0.12]], level: 1.15 },
  vibes:    { wave: 'sine', attack: 0.004, ring: 2.4, over: [[4, 0.16, 0.35]], level: 1.0 },
  harp:     { wave: 'triangle', attack: 0.004, ring: 1.3, over: [[2, 0.18, 0.4]], level: 1.0 },
  marimba:  { wave: 'sine', attack: 0.003, ring: 0.45, over: [[4, 0.2, 0.25]], level: 1.35 },
  glass:    { wave: 'sine', attack: 0.012, ring: 1.8, over: [[3, 0.09, 0.4]], level: 0.75 },
  musicbox: { wave: 'sine', attack: 0.003, ring: 1.6, over: [[3, 0.14, 0.3], [6.2, 0.04, 0.1]], level: 0.95 },
  bass:     { wave: 'triangle', attack: 0.02, ring: 1.0, over: [[1, 0.7, 1]], level: 0.72 },
};
const HELD = {
  flute:    { wave: 'triangle', attack: 0.09, release: 0.22, cut: 3.2, vib: 5.0, depth: 9, level: 0.85 },
  clarinet: { wave: 'square', attack: 0.07, release: 0.2, cut: 2.6, vib: 4.4, depth: 5, level: 0.42 },
  horn:     { wave: 'sawtooth', attack: 0.12, release: 0.3, cut: 1.9, vib: 4.2, depth: 5, level: 0.62 },
  strings:  { wave: 'sawtooth', attack: 0.22, release: 0.5, cut: 3.0, vib: 4.8, depth: 7, level: 0.36, twin: 7 },
  pad:      { wave: 'triangle', attack: 0.9, release: 1.1, cut: 2.2, level: 1.35 },
};
function osc(ctx, wave, freq, when, end, into) {
  const o = ctx.createOscillator();
  o.type = wave;
  o.frequency.value = freq;
  o.connect(into);
  o.start(when);
  o.stop(end);
  return o;
}
export function playSynth(ctx, dest, name, midi, when, dur, vel) {
  const freq = mtof(midi), s = STRUCK[name];
  const amp = ctx.createGain();
  if (s) {
    const len = Math.max(0.35, Math.min(3.2, dur * 0.6 + s.ring)), end = when + len + 0.03;
    const peak = Math.max(0.0002, vel * s.level);
    amp.gain.setValueAtTime(0.0001, when);
    amp.gain.exponentialRampToValueAtTime(peak, when + s.attack);
    amp.gain.exponentialRampToValueAtTime(0.0001, when + len);
    amp.connect(dest);
    osc(ctx, s.wave, freq, when, end, amp);
    for (const [ratio, level, share] of s.over) {
      const g = ctx.createGain(), stop = when + Math.max(0.05, len * share);
      g.gain.setValueAtTime(level, when);
      if (share < 1) g.gain.exponentialRampToValueAtTime(0.0005, stop);
      g.connect(amp);
      osc(ctx, 'sine', freq * ratio, when, share < 1 ? stop + 0.02 : end, g);
    }
    return;
  }
  const h = HELD[name] || HELD.flute;
  const peak = Math.max(0.0002, vel * h.level), hold = Math.max(h.attack + 0.05, dur * 0.94), end = when + hold + h.release + 0.05;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = Math.min(3600, freq * h.cut + 150);
  lp.Q.value = 0.4;
  lp.connect(amp).connect(dest);
  amp.gain.setValueAtTime(0, when);
  amp.gain.linearRampToValueAtTime(peak, when + h.attack);
  amp.gain.linearRampToValueAtTime(peak * 0.8, when + hold);
  amp.gain.linearRampToValueAtTime(0, when + hold + h.release);
  const a = osc(ctx, h.wave, freq, when, end, lp), b = h.twin ? osc(ctx, h.wave, freq, when, end, lp) : null;
  // Once per 128 samples is plenty for vibrato, and costs far less.
  try { a.detune.automationRate = 'k-rate'; if (b) b.detune.automationRate = 'k-rate'; } catch {}
  if (b) { a.detune.value = -h.twin; b.detune.value = h.twin; }
  if (h.vib && dur > 0.9) {   // short notes stay straight
    const depth = ctx.createGain();
    depth.gain.setValueAtTime(0, when + 0.35);
    depth.gain.linearRampToValueAtTime(h.depth, when + 0.9);
    depth.connect(a.detune);
    if (b) depth.connect(b.detune);
    osc(ctx, 'sine', h.vib, when, end, depth);
  }
}

// ── One theme, playing ──────────────────────────────────────────────────────
// The reverb is shared: two players overlap during a cross-fade, and a second
// convolver is the most expensive thing here.
const _rooms = new WeakMap();   // destination → the reverb's input
function roomFor(ctx, destination) {
  let input = _rooms.get(destination);
  if (!input) {
    input = ctx.createGain();
    try {
      const verb = ctx.createConvolver(), wet = ctx.createGain();
      verb.buffer = roomImpulse(ctx);
      wet.gain.value = 0.3;
      input.connect(verb).connect(wet).connect(destination);
    } catch {}
    _rooms.set(destination, input);
  }
  return input;
}
const PLACE = { lead: 0.12, comp: -0.22, counter: 0.3 };   // left to right
// Equal-power cross-fade curves.
const RISE = new Float32Array(33), FALL = new Float32Array(33);
for (let i = 0; i < 33; i++) { RISE[i] = Math.sin(i / 32 * Math.PI / 2); FALL[i] = Math.cos(i / 32 * Math.PI / 2); }
FALL[32] = 0;

// opts: from, to   bars of the score (they never wrap, see composeBar)
//       audible()  false = keep counting but make no notes (music muted)
export function createThemePlayer(ctx, destination, id, opts = {}) {
  const piece = compile(id), beat = 60 / piece.th.bpm;
  let bar = opts.from || 0, to = opts.to ?? Infinity;
  let next = 0, endsAt = Infinity, closed = false, dead = false;
  const rise = ctx.createGain(), fall = ctx.createGain(), tone = ctx.createBiquadFilter();
  tone.type = 'lowpass';
  tone.frequency.value = 3800;   // no glare: this plays for hours
  tone.Q.value = 0.5;
  rise.gain.value = 0;
  const level = ctx.createGain();
  level.gain.value = piece.th.gain;
  tone.connect(level).connect(rise).connect(fall);
  fall.connect(destination);
  fall.connect(roomFor(ctx, destination));
  const role = { bass: tone, pad: tone };
  for (const [name, pan] of Object.entries(PLACE)) {
    role[name] = tone;
    if (!ctx.createStereoPanner) continue;
    role[name] = ctx.createStereoPanner();
    role[name].pan.value = pan;
    role[name].connect(tone);
  }

  function play(events, at) {
    if (opts.audible && !opts.audible()) return;
    for (const e of events) {
      const when = at + e.at * beat, dur = e.dur * beat, dest = role[e.role];
      if (e.voice === 'keys' && _bank.piano) playSampleNote(ctx, dest, _bank.piano, SAMPLE_GAIN.piano, e.midi, when, dur, e.vel, 0.3);
      else if (e.voice === 'keys') playSynth(ctx, dest, 'ep', e.midi, when, dur, e.vel);
      else if (e.voice !== 'cello') playSynth(ctx, dest, e.voice, e.midi, when, dur, e.vel);
      else if (_bank.cello) playSampleNote(ctx, dest, _bank.cello, SAMPLE_GAIN.cello, e.midi, when, Math.min(dur, 2.3), e.vel, SAMPLE_RELEASE.cello);   // the recordings stop at 3.1 s
      else playCelloNote(ctx, dest, mtof(e.midi), when, dur, e.vel);
    }
  }

  return {
    id,
    // The bar to come back to: the start of the four-bar phrase now sounding.
    get resumeBar() {
      if (closed) return bar;
      const behind = Math.max(0, Math.ceil((next - ctx.currentTime) / piece.barSec));
      return Math.floor(Math.max(opts.from || 0, bar - behind) / 4) * 4;
    },
    get scheduledBar() { return bar; },
    get endsAt() { return endsAt; },
    // When the written music ends (before the closing bar), once it is scheduled.
    get boundary() { return bar >= to ? next : Infinity; },
    start(fade, at = 0) {
      next = Math.max(at, ctx.currentTime + 0.12);
      rise.gain.setValueCurveAtTime(RISE, next, Math.max(0.05, fade));
    },
    // Another stretch of the same piece, without a seam.
    extend(newTo) { if (!closed) to = newTo; },
    // Schedules whole bars up to `ahead` seconds from now. `close`: finish with
    // the closing bar when the stretch is over.
    pump(ahead, close) {
      if (dead) return;
      const now = ctx.currentTime;
      if (next < now && !closed) next = now + 0.05;   // the page was asleep: carry on from here
      while (bar < to && next < now + ahead) {
        play(composeBar(id, bar), next);
        next += piece.barSec;
        bar++;
      }
      if (bar >= to && close && !closed) {
        closed = true;
        play(closingBar(id, bar), next);
        endsAt = next + piece.barSec + 2.5;
        fall.gain.setValueCurveAtTime(FALL, next + piece.barSec * 0.5, piece.barSec * 0.5 + 2.4);
      }
    },
    stop(fade, at = ctx.currentTime) {
      if (dead) return;
      dead = true;
      try {
        // Already fading out by itself: only hurry it along.
        if (closed) level.gain.setTargetAtTime(0, Math.max(at, ctx.currentTime), fade / 4);
        else fall.gain.setValueCurveAtTime(FALL, Math.max(at, ctx.currentTime), Math.max(0.05, fade));
      } catch {}
      setTimeout(() => { for (const n of [fall, rise, level, tone]) { try { n.disconnect(); } catch {} } }, (at - ctx.currentTime + fade) * 1000 + 300);
    },
  };
}

// ── The celebration cue ──────────────────────────────────────────────────────
// Played once when the player passes a chapter or is promoted: about nine
// seconds, same piano and cello as the office music, in D major like its lobby
// theme. A run up, a short tune over three chords, and one wide D chord that
// rings out.
const CUE_BPM = 112;
// [beat, note, length in beats, loudness]
const CUE_PIANO = [
  [0, 'D3', 1, 0.3], [0, 'A3', 0.5, 0.24], [0.5, 'D4', 0.5, 0.26], [1, 'F#4', 0.5, 0.28], [1.5, 'A4', 0.5, 0.3],
  [2, 'D3', 2, 0.3], [2, 'D4', 2, 0.24], [2, 'F#5', 1.5, 0.4], [3.5, 'A5', 0.5, 0.36],
  [4, 'G2', 2, 0.32], [4, 'B3', 2, 0.22], [4, 'D4', 2, 0.22], [4, 'B5', 1.5, 0.42], [5.5, 'A5', 0.5, 0.34],
  [6, 'A2', 2, 0.32], [6, 'C#4', 2, 0.22], [6, 'E4', 2, 0.22], [6, 'G5', 1, 0.38], [7, 'E5', 0.5, 0.34], [7.5, 'A5', 0.5, 0.38],
  [8, 'D2', 6, 0.36], [8, 'D3', 6, 0.3], [8, 'A3', 6, 0.24], [8.12, 'D4', 6, 0.26], [8.24, 'F#4', 6, 0.28], [8.36, 'A4', 6, 0.3], [8.48, 'D5', 6, 0.42],
  [10, 'F#5', 0.5, 0.26], [10.5, 'A5', 0.5, 0.26], [11, 'D5', 3, 0.24],
];
const CUE_CELLO = [
  [2, 'D3', 1.9, 0.18], [4, 'G3', 1.9, 0.2], [6, 'A3', 1.9, 0.22], [8, 'D3', 4, 0.24], [8, 'A3', 4, 0.18],
];
export function createCelebrationCue(ctx, destination, onEnd) {
  const out = ctx.createGain();
  out.gain.value = 1;
  const wet = ctx.createGain(); wet.gain.value = 0.35;
  out.connect(destination);
  try {
    const verb = ctx.createConvolver();
    verb.buffer = roomImpulse(ctx);
    out.connect(verb).connect(wet).connect(destination);
  } catch {}
  let timer = null, over = false;
  const finish = () => { if (over) return; over = true; clearTimeout(timer); try { out.disconnect(); wet.disconnect(); } catch {} };
  return {
    name: 'celebration',
    start() {
      try { loadInstrumentBank(ctx); } catch {}
      const beat = 60 / CUE_BPM, t0 = ctx.currentTime + 1.9;   // the level-up fanfare (in C) goes first
      for (const [b, note, len, vel] of CUE_PIANO) {
        const midi = noteToMidi(note), when = t0 + b * beat, dur = len * beat;
        if (_bank.piano) playSampleNote(ctx, out, _bank.piano, SAMPLE_GAIN.piano, midi, when, dur, vel, 0.6);
        else playSynth(ctx, out, 'ep', midi, when, dur, vel);
      }
      for (const [b, note, len, vel] of CUE_CELLO) {
        const midi = noteToMidi(note), when = t0 + b * beat, dur = Math.min(len * beat, 2.3);
        if (_bank.cello) playSampleNote(ctx, out, _bank.cello, SAMPLE_GAIN.cello, midi, when, dur, vel, SAMPLE_RELEASE.cello);
        else playCelloNote(ctx, out, mtof(midi), when, dur, vel);
      }
      timer = setTimeout(() => { finish(); try { onEnd?.(); } catch {} }, 11200);
    },
    stop(fadeMs = 800) {
      if (over) return;
      const now = ctx.currentTime;
      try { out.gain.setValueAtTime(1, now); out.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.1, fadeMs / 1000)); } catch {}
      clearTimeout(timer);
      timer = setTimeout(finish, fadeMs + 200);
    },
  };
}
