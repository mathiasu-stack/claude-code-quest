// proceduralMusic.js — chill 4-chord classical piano, synthesized live.
//
// No audio files, no licensing, no 404s — same philosophy as the
// procedural ambience + stings. Each "track" is a slow 4-chord
// progression (one bar per chord) with a soft piano left-hand arpeggio
// and a sparse right-hand melody drawn from the chord tones. Four
// variants give the zones distinct moods without authoring four MP3s.
//
// Public API:
//   const player = createPianoPlayer(ctx, destination, spec);
//   player.start(fadeMs);   // fades in, loops until stopped
//   player.stop(fadeMs);    // fades out + tears down the scheduler
//
// `destination` is an AudioNode (the music channel gain) so the master
// limiter + tier shelf in AudioManager apply to it like any music.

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
let _bank = null;          // { piano: Map<midi,buf>, cello: Map<midi,buf> } when ready
let _bankState = 'idle';   // 'idle' | 'loading' | 'ready' | 'failed'
async function loadInstrumentBank(ctx) {
  if (_bankState === 'loading' || _bankState === 'ready') return;
  _bankState = 'loading';
  try {
    const loadInst = async (inst) => {
      const map = new Map();
      await Promise.all(SAMPLE_NOTES[inst].map(async (n) => {
        const res = await fetch(`${SAMPLE_ROOT}/${inst}/${n}.mp3`);
        if (!res.ok) throw new Error(`sample ${inst}/${n} ${res.status}`);
        const buf = await ctx.decodeAudioData(await res.arrayBuffer());
        map.set(noteToMidi(n), { buf, norm: _bufferNormGain(buf) });
      }));
      return map;
    };
    const [piano, cello] = await Promise.all([loadInst('piano'), loadInst('cello')]);
    _bank = { piano, cello };
    _bankState = 'ready';
  } catch (e) {
    _bank = null;
    _bankState = 'failed';   // synth fallback stays in effect
  }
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

// ── Track specs ─────────────────────────────────────────────────────────────
// FIVE original soundtracks composed by the music team, all rooted in
// Pachelbel's Canon in D. Each is an 8-bar ground-bass progression (one chord
// per bar, arpeggiated as the continuo) with a COMPOSED melody; the violin
// plays that same melody in CANON (delayed canonDelayBars) — Pachelbel's
// canonic imitation. Per-track credits in `title`/`artist`.
//   atrium     — D major,  warm welcome           (Marisol Vega)
//   vault      — B minor,  pensive / memory        (Edran Vale)
//   ascent     — A major,  optimistic forward drive (Marek Sundgren)
//   anomaly    — D minor,  uncanny / unresolved     (Voss Marlowe)
//   resolution — D major,  full homecoming          (Elin Vasquez-Hart)
export const PIANO_TRACKS = {
  atrium: {
    bpm: 64, phraseBars: 8, canonDelayBars: 2, canonTranspose: 0,
    title: 'Good Morning, Welcome In', artist: 'Marisol Vega',
    chords: [
      { bass: 'D2', notes: ['D3', 'F#3', 'A3'] },
      { bass: 'A1', notes: ['A3', 'C#4', 'E4'] },
      { bass: 'B1', notes: ['B3', 'D4', 'F#4'] },
      { bass: 'F#1', notes: ['F#3', 'A3', 'C#4'] },
      { bass: 'G1', notes: ['G3', 'B3', 'D4'] },
      { bass: 'D2', notes: ['D3', 'F#3', 'A3'] },
      { bass: 'G1', notes: ['G3', 'B3', 'D4'] },
      { bass: 'A1', notes: ['A3', 'C#4', 'E4'] },
    ],
    melody: [
      { at: 0, note: 'F#5', dur: 2 }, { at: 2, note: 'A5', dur: 1.5 }, { at: 3.5, note: 'G5', dur: 0.5 },
      { at: 4, note: 'E5', dur: 2 }, { at: 6, note: 'A5', dur: 1 }, { at: 7, note: 'G5', dur: 1 },
      { at: 8, note: 'F#5', dur: 1.5 }, { at: 9.5, note: 'E5', dur: 0.5 }, { at: 10, note: 'D5', dur: 2 },
      { at: 12, note: 'C#5', dur: 2 }, { at: 14, note: 'E5', dur: 1 }, { at: 15, note: 'F#5', dur: 1 },
      { at: 16, note: 'G5', dur: 2 }, { at: 18, note: 'F#5', dur: 1 }, { at: 19, note: 'E5', dur: 1 },
      { at: 20, note: 'D5', dur: 1.5 }, { at: 21.5, note: 'E5', dur: 0.5 }, { at: 22, note: 'F#5', dur: 2 },
      { at: 24, note: 'B4', dur: 2 }, { at: 26, note: 'D5', dur: 1 }, { at: 27, note: 'F#5', dur: 1 },
      { at: 28, note: 'E5', dur: 2 }, { at: 30, note: 'D5', dur: 2 },
    ],
    scale: ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5'],
  },
  vault: {
    bpm: 56, phraseBars: 8, canonDelayBars: 2, canonTranspose: 0,
    title: 'What the Stacks Remember', artist: 'Edran Vale',
    chords: [
      { bass: 'B1', notes: ['B3', 'D4', 'F#4'] },
      { bass: 'F#2', notes: ['F#3', 'A3', 'C#4'] },
      { bass: 'G1', notes: ['G3', 'B3', 'D4'] },
      { bass: 'D2', notes: ['D3', 'F#3', 'A3'] },
      { bass: 'E2', notes: ['E3', 'G3', 'B3'] },
      { bass: 'B1', notes: ['B3', 'D4', 'F#4'] },
      { bass: 'E2', notes: ['E3', 'G3', 'B3'] },
      { bass: 'F#2', notes: ['F#3', 'A3', 'C#4'] },
    ],
    melody: [
      { at: 0, note: 'F#5', dur: 3 }, { at: 3, note: 'E5', dur: 1 }, { at: 4, note: 'D5', dur: 2.5 },
      { at: 6.5, note: 'C#5', dur: 1.5 }, { at: 8, note: 'B4', dur: 2 }, { at: 10, note: 'D5', dur: 2 },
      { at: 12, note: 'A4', dur: 3 }, { at: 15, note: 'F#4', dur: 1 }, { at: 16, note: 'B4', dur: 2 },
      { at: 18, note: 'C#5', dur: 1.5 }, { at: 19.5, note: 'D5', dur: 0.5 }, { at: 20, note: 'E5', dur: 3 },
      { at: 23, note: 'D5', dur: 1 }, { at: 24, note: 'B4', dur: 2 }, { at: 26, note: 'D5', dur: 1.5 },
      { at: 27.5, note: 'E5', dur: 0.5 }, { at: 28, note: 'F#5', dur: 2 }, { at: 30, note: 'C#5', dur: 1.5 },
      { at: 31.5, note: 'B4', dur: 0.5 },
    ],
    scale: ['B3', 'C#4', 'D4', 'E4', 'F#4', 'A4', 'B4', 'C#5', 'D5', 'E5', 'F#5'],
  },
  ascent: {
    bpm: 72, phraseBars: 8, canonDelayBars: 2, canonTranspose: 0,
    title: 'Upward, Lightly', artist: 'Marek Sundgren',
    chords: [
      { bass: 'A1', notes: ['A3', 'C#4', 'E4'] },
      { bass: 'E2', notes: ['E3', 'G#3', 'B3'] },
      { bass: 'F#2', notes: ['F#3', 'A3', 'C#4'] },
      { bass: 'C#2', notes: ['C#3', 'E3', 'G#3'] },
      { bass: 'D2', notes: ['D3', 'F#3', 'A3'] },
      { bass: 'A1', notes: ['A3', 'C#4', 'E4'] },
      { bass: 'D2', notes: ['D3', 'F#3', 'A3'] },
      { bass: 'E2', notes: ['E3', 'G#3', 'B3'] },
    ],
    melody: [
      { at: 0, note: 'C#5', dur: 1 }, { at: 1, note: 'E5', dur: 0.5 }, { at: 1.5, note: 'C#5', dur: 0.5 },
      { at: 2, note: 'B4', dur: 1 }, { at: 3, note: 'A4', dur: 1 }, { at: 4, note: 'B4', dur: 1 },
      { at: 5, note: 'G#4', dur: 0.5 }, { at: 5.5, note: 'B4', dur: 0.5 }, { at: 6, note: 'E5', dur: 1.5 },
      { at: 8, note: 'A5', dur: 1 }, { at: 9, note: 'G#5', dur: 0.5 }, { at: 9.5, note: 'F#5', dur: 0.5 },
      { at: 10, note: 'E5', dur: 1 }, { at: 11, note: 'C#5', dur: 1 }, { at: 12, note: 'G#4', dur: 1 },
      { at: 13, note: 'B4', dur: 0.5 }, { at: 13.5, note: 'C#5', dur: 0.5 }, { at: 14, note: 'E5', dur: 1.5 },
      { at: 16, note: 'F#5', dur: 1 }, { at: 17, note: 'E5', dur: 0.5 }, { at: 17.5, note: 'C#5', dur: 0.5 },
      { at: 18, note: 'D5', dur: 1 }, { at: 19, note: 'A4', dur: 1 }, { at: 20, note: 'C#5', dur: 1 },
      { at: 21, note: 'E5', dur: 0.5 }, { at: 21.5, note: 'D5', dur: 0.5 }, { at: 22, note: 'C#5', dur: 1.5 },
      { at: 24, note: 'E5', dur: 1 }, { at: 25, note: 'D5', dur: 0.5 }, { at: 25.5, note: 'B4', dur: 0.5 },
      { at: 26, note: 'A4', dur: 1 }, { at: 27, note: 'F#4', dur: 1 }, { at: 28, note: 'D5', dur: 1 },
      { at: 29, note: 'C#5', dur: 0.5 }, { at: 29.5, note: 'B4', dur: 0.5 }, { at: 30, note: 'A4', dur: 2 },
    ],
    scale: ['A4', 'B4', 'C#5', 'D5', 'E5', 'F#5', 'G#5', 'A5'],
  },
  anomaly: {
    bpm: 58, phraseBars: 8, canonDelayBars: 2, canonTranspose: 0,
    title: 'The Smile Behind the Glass', artist: 'Voss Marlowe',
    chords: [
      { bass: 'D2', notes: ['D3', 'F3', 'A3'] },
      { bass: 'A1', notes: ['A3', 'C#4', 'E4'] },
      { bass: 'A#1', notes: ['A#3', 'D4', 'F4'] },
      { bass: 'F2', notes: ['F3', 'A3', 'C4'] },
      { bass: 'G2', notes: ['G3', 'A#3', 'D4'] },
      { bass: 'D2', notes: ['D3', 'F3', 'A3'] },
      { bass: 'G2', notes: ['G3', 'A#3', 'E4'] },
      { bass: 'A2', notes: ['A3', 'C#4', 'E4'] },
    ],
    melody: [
      { at: 0, note: 'A4', dur: 3 }, { at: 3, note: 'F4', dur: 1 }, { at: 4, note: 'E4', dur: 3.5 },
      { at: 8, note: 'F4', dur: 2 }, { at: 10, note: 'D4', dur: 2 }, { at: 12, note: 'C4', dur: 4 },
      { at: 16, note: 'A#4', dur: 3 }, { at: 19, note: 'A4', dur: 1 }, { at: 20, note: 'F4', dur: 4 },
      { at: 24, note: 'D5', dur: 2.5 }, { at: 27, note: 'C5', dur: 1 }, { at: 28, note: 'A4', dur: 2 },
      { at: 30, note: 'E4', dur: 2 },
    ],
    scale: ['D4', 'E4', 'F4', 'G4', 'A4', 'A#4', 'C5', 'D5'],
  },
  resolution: {
    bpm: 63, phraseBars: 8, canonDelayBars: 2, canonTranspose: 0,
    title: 'Coming Home', artist: 'Elin Vasquez-Hart',
    chords: [
      { bass: 'D2', notes: ['D3', 'F#3', 'A3'] },
      { bass: 'A1', notes: ['C#3', 'E3', 'A3'] },
      { bass: 'B1', notes: ['D3', 'F#3', 'B3'] },
      { bass: 'F#1', notes: ['C#3', 'F#3', 'A3'] },
      { bass: 'G1', notes: ['D3', 'G3', 'B3'] },
      { bass: 'D2', notes: ['D3', 'F#3', 'A3'] },
      { bass: 'G1', notes: ['D3', 'G3', 'B3'] },
      { bass: 'A1', notes: ['C#3', 'E3', 'A3'] },
    ],
    melody: [
      { at: 0, note: 'F#5', dur: 2 }, { at: 2, note: 'E5', dur: 2 }, { at: 4, note: 'E5', dur: 2 },
      { at: 6, note: 'C#5', dur: 1.5 }, { at: 7.5, note: 'D5', dur: 0.5 }, { at: 8, note: 'D5', dur: 2 },
      { at: 10, note: 'C#5', dur: 2 }, { at: 12, note: 'B4', dur: 1.5 }, { at: 13.5, note: 'C#5', dur: 0.5 },
      { at: 14, note: 'A4', dur: 2 }, { at: 16, note: 'B4', dur: 2 }, { at: 18, note: 'D5', dur: 1.5 },
      { at: 19.5, note: 'C#5', dur: 0.5 }, { at: 20, note: 'B4', dur: 2 }, { at: 22, note: 'A4', dur: 2 },
      { at: 24, note: 'D5', dur: 2 }, { at: 26, note: 'F#5', dur: 1.5 }, { at: 27.5, note: 'E5', dur: 0.5 },
      { at: 28, note: 'E5', dur: 1 }, { at: 29, note: 'C#5', dur: 1 }, { at: 30, note: 'D5', dur: 2 },
    ],
    scale: ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5', 'E5', 'F#5'],
  },
};
// Zone-mood aliases (zoneConfig's existing names → the new compositions) so the
// zone map keeps working without edits; 'resolution' is wired post-finale.
PIANO_TRACKS.reception = PIANO_TRACKS.atrium;
PIANO_TRACKS.library   = PIANO_TRACKS.vault;
PIANO_TRACKS.andante   = PIANO_TRACKS.anomaly;
PIANO_TRACKS.workshop  = PIANO_TRACKS.ascent;

// ── Piano voice ──────────────────────────────────────────────────────────────
// A piano-ish strike: a few harmonic partials with a fast attack and a
// long exponential decay, softened by a per-note lowpass. Cheap enough to
// schedule a few per beat on mobile.
function playPianoNote(ctx, dest, freq, when, dur, velocity) {
  const partials = [
    { ratio: 1.0,  gain: 1.0 },
    { ratio: 2.0,  gain: 0.42 },
    { ratio: 3.01, gain: 0.18 },   // slight inharmonicity
    { ratio: 4.02, gain: 0.08 },
  ];
  const vca = ctx.createGain();
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = Math.min(7000, freq * 6 + 1200);
  lp.Q.value = 0.5;
  vca.connect(lp).connect(dest);

  const peak = Math.max(0.0001, velocity);
  const a = 0.006;                 // 6 ms attack
  const d = Math.max(0.6, dur);    // decay/release length
  vca.gain.setValueAtTime(0.0001, when);
  vca.gain.exponentialRampToValueAtTime(peak, when + a);
  vca.gain.exponentialRampToValueAtTime(0.0001, when + a + d);

  const oscs = [];
  for (const p of partials) {
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = freq * p.ratio;
    const g = ctx.createGain();
    g.gain.value = p.gain;
    o.connect(g).connect(vca);
    o.start(when);
    o.stop(when + a + d + 0.05);
    oscs.push(o, g);
  }
  // Auto-cleanup: oscillators disconnect themselves on stop; the vca/lp
  // are GC'd once their sources end.
  return when + a + d;
}

// ── Cello voice (synth fallback while the samples load) ─────────────────────────────────────────────────────────────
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

// Cello counter-melody contour — a chord-tone index (0=root, 1=3rd, 2=5th)
// per bar. Always a chord tone, so it harmonises with the piano by
// construction; the contour gives it a gentle, repeatable shape distinct from
// the piano's randomised right hand.
const CELLO_PHRASE = [2, 1, 2, 0];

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

// Soundtrack pass (2026-12, "the music gives headaches"): the old loop was
// one dense 8-bar phrase forever — eighth-note arpeggio, lead at F#5–A5, a
// violin canon clashing with the next chords, all dry. Now:
//   • a 32-bar form: melody / no melody / melody / breath (bass, then silence)
//   • the lead an octave lower, a soft held cello note instead of the violin canon
//   • quarter-note arpeggio, room reverb, gentle high cut at 3.8 kHz
//   • mode 'calm' (default): one 8-bar phrase (~30 s), then ~90 s of silence
// opts.mode: 'calm' | 'full'
export function createPianoPlayer(ctx, destination, spec, opts = {}) {
  const track = (typeof spec === 'string') ? PIANO_TRACKS[spec] : spec;
  const cfg = track || PIANO_TRACKS.reception;
  const calm = opts.mode !== 'full';
  const CALM_REST_BARS = 24;          // 24 bars at 64 bpm ≈ 90 s of silence

  // Per-player gain for fade in/out → high cut → dry + room reverb → music bus.
  const out = ctx.createGain();
  out.gain.value = 0.0001;
  const tone = ctx.createBiquadFilter();
  tone.type = 'lowpass';
  tone.frequency.value = 3800;
  tone.Q.value = 0.5;
  const dry = ctx.createGain(); dry.gain.value = 0.82;
  const wet = ctx.createGain(); wet.gain.value = 0.28;
  out.connect(tone);
  tone.connect(dry).connect(destination);
  try {
    const verb = ctx.createConvolver();
    verb.buffer = roomImpulse(ctx);
    tone.connect(verb).connect(wet).connect(destination);
  } catch {}

  const beatDur = 60 / cfg.bpm;     // seconds per beat
  const barDur = beatDur * 4;       // 4 beats per bar, one chord per bar
  let nextBarTime = 0;              // ctx time of the next bar to schedule
  let barIndex = 0;
  let timer = null;
  let stopped = false;
  let scaleMidi = cfg.scale.map(noteToMidi);

  // Route each note to the real sample when the bank is loaded, else the
  // oscillator voice. Take MIDI (not Hz) so the sampler can pitch-shift.
  function notePiano(midi, when, dur, vel) {
    if (_bank && _bank.piano) return playSampleNote(ctx, out, _bank.piano, SAMPLE_GAIN.piano, midi, when, dur, vel);
    return playPianoNote(ctx, out, mtof(midi), when, dur, vel);
  }
  function noteCello(midi, when, dur, vel) {
    dur = Math.min(dur, 2.3);   // the samples stop at 3.1 s (see SAMPLE_NOTES)
    if (_bank && _bank.cello) return playSampleNote(ctx, out, _bank.cello, SAMPLE_GAIN.cello, midi, when, dur, vel, SAMPLE_RELEASE.cello);
    return playCelloNote(ctx, out, mtof(midi), when, dur, vel);
  }

  // Schedule one bar: a soft bass + left-hand arpeggio of the chord, plus
  // a sparse right-hand melody. Deliberately leaves rests so it breathes.
  function scheduleBar(barStart) {
    const chord = cfg.chords[barIndex % cfg.chords.length];
    const chordMidi = chord.notes.map(noteToMidi);
    const bassMidi = noteToMidi(chord.bass);

    // Where in the form are we? (see the header of createPianoPlayer)
    const P = cfg.phraseBars || cfg.chords.length;
    let withMelody, withArp, bassOnly = false;
    if (calm) {
      const pos = barIndex % (P + CALM_REST_BARS);
      if (pos >= P) { barIndex++; return; }               // the long silence
      withMelody = true; withArp = true;
    } else {
      const pos = barIndex % (4 * P), pass = Math.floor(pos / P), inPass = pos % P;
      if (pass === 3 && inPass >= P - 2) { barIndex++; return; }   // breath: two silent bars
      withMelody = pass === 0 || pass === 2;
      withArp = pass !== 3;
      bassOnly = pass === 3;
    }

    // Bass note on beat 1 (and a soft re-strike on beat 3).
    notePiano(bassMidi, barStart, barDur * 0.9, bassOnly ? 0.16 : 0.2);
    if (!bassOnly) notePiano(bassMidi, barStart + beatDur * 2, barDur * 0.5, 0.11);
    if (bassOnly) { barIndex++; return; }

    // Left hand: chord tones on beats 1–3, beat 4 left open (was 6 of 8 eighths).
    if (withArp) {
      for (let i = 0; i < 3; i++) {
        notePiano(chordMidi[i % chordMidi.length], barStart + i * beatDur, beatDur * 1.4, 0.07 + (i === 0 ? 0.02 : 0));
      }
    }

    // Cello: one soft held chord root per bar, in its own register (D3–B3).
    // Replaces the violin canon, whose delayed melody clashed with the chords.
    noteCello(chordMidi[0], barStart + beatDur * 0.25, barDur * 0.6, 0.06);

    if (!withMelody) { barIndex++; return; }

    if (cfg.melody && cfg.melody.length) {
      // COMPOSED track: a fixed melodic phrase over the ground bass, with the
      // violin playing the SAME melody in CANON (delayed by canonDelayBars) —
      // Pachelbel's canonic imitation. Schedule the events that land in THIS
      // bar of the looping phrase; the canon wraps across the loop seam.
      const pBars = cfg.phraseBars || cfg.chords.length;
      const totalBeats = pBars * 4;
      const barBeat0 = (barIndex % pBars) * 4;
      const delayBeats = (cfg.canonDelayBars || 2) * 4;
      const transpose = cfg.canonTranspose || 0;
      for (const ev of cfg.melody) {
        const midi = noteToMidi(ev.note);
        const durB = (typeof ev.dur === 'number' ? ev.dur : 1);
        // Lead voice (piano), an octave below the written line (F#5–A5 was piercing).
        if (ev.at >= barBeat0 && ev.at < barBeat0 + 4) {
          notePiano(midi - 12, barStart + (ev.at - barBeat0) * beatDur, durB * beatDur, 0.13);
        }
        // (The violin canon — this melody delayed canonDelayBars — is no longer
        // played; delayBeats/totalBeats/transpose are kept for the track specs.)
        void delayBeats; void totalBeats; void transpose;
      }
    } else {
      // Fallback (no composed melody): the original algorithmic right hand +
      // a sustained cello counter-melody.
      const melodyBeats = (barIndex % 2 === 0) ? [0, 2.5] : [1, 2, 3.5];
      for (const b of melodyBeats) {
        if (Math.random() < 0.35) continue;
        const t = barStart + b * beatDur;
        let m;
        if (Math.random() < 0.6) m = chordMidi[Math.floor(Math.random() * chordMidi.length)] + 12;
        else m = scaleMidi[Math.floor(Math.random() * scaleMidi.length)] + 12;
        notePiano(m, t, beatDur * 1.6, 0.13);
      }
      const vi = CELLO_PHRASE[barIndex % CELLO_PHRASE.length];
      const vMain = chordMidi[vi % chordMidi.length];
      noteCello(vMain, barStart + beatDur * 0.5, barDur * 0.72, 0.075);
      if (barIndex % 2 === 1) {
        const vNext = chordMidi[(vi + 1) % chordMidi.length];
        noteCello(vNext, barStart + beatDur * 2.5, beatDur * 1.5, 0.062);
      }
    }

    barIndex++;
  }

  // Lookahead scheduler — schedule any bar starting within the next 200 ms.
  function tick() {
    if (stopped) return;
    const ahead = ctx.currentTime + 0.2;
    while (nextBarTime < ahead) {
      scheduleBar(nextBarTime);
      nextBarTime += barDur;
    }
  }

  return {
    name: 'piano',
    start(fadeMs = 2500) {
      if (stopped) return;
      // Kick off the real-instrument sample load (cached module-wide). Bars
      // play the synth voices until it resolves, then upgrade to samples.
      try { loadInstrumentBank(ctx); } catch {}
      const now = ctx.currentTime;
      nextBarTime = now + 0.1;
      barIndex = 0;
      out.gain.cancelScheduledValues(now);
      out.gain.setValueAtTime(0.0001, now);
      out.gain.exponentialRampToValueAtTime(0.9, now + Math.max(0.2, fadeMs / 1000));
      tick();
      timer = setInterval(tick, 60);
    },
    stop(fadeMs = 1500) {
      if (stopped) return;
      stopped = true;
      const now = ctx.currentTime;
      const fade = Math.max(0.1, fadeMs / 1000);
      try {
        out.gain.cancelScheduledValues(now);
        out.gain.setValueAtTime(Math.max(0.0001, out.gain.value), now);
        out.gain.exponentialRampToValueAtTime(0.0001, now + fade);
      } catch {}
      if (timer) { clearInterval(timer); timer = null; }
      setTimeout(() => { try { out.disconnect(); } catch {} }, fadeMs + 300);
    },
  };
}

// ── The celebration cue ──────────────────────────────────────────────────────
// Played once when the player passes a chapter or is promoted: about nine
// seconds, same piano and cello as the office music, in D major like its lobby
// theme ('atrium', whose first notes it lifts). A run up, the theme over three
// chords, and one wide D chord that rings out.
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
        if (_bank?.piano) playSampleNote(ctx, out, _bank.piano, SAMPLE_GAIN.piano, midi, when, dur, vel, 0.6);
        else playPianoNote(ctx, out, mtof(midi), when, dur, vel);
      }
      for (const [b, note, len, vel] of CUE_CELLO) {
        const midi = noteToMidi(note), when = t0 + b * beat, dur = Math.min(len * beat, 2.3);
        if (_bank?.cello) playSampleNote(ctx, out, _bank.cello, SAMPLE_GAIN.cello, midi, when, dur, vel, SAMPLE_RELEASE.cello);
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
