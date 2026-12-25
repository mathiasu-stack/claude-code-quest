// themes.js: the score. Ten pieces, written here as text, no audio files.
//
// Pure data and pure functions: no Web Audio, no DOM. proceduralMusic.js plays
// what composeBar() returns, and the paper check (rendering the whole score as
// a list of notes) can run it in plain Node.
//
// How a theme is written
//   key/tonic   the lead's home note as MIDI; `minor` picks the natural minor scale
//   chords      8 bars per section, one chord per bar
//   melody      8 bars per section, in scale degrees: 5:2 = the fifth for two
//               beats, 1' an octave up, 7, an octave down, b6 / #4 altered, - a rest
//   gain        evens out the loudness between the themes (measured)
//   form        the order of the sections. Each entry: [section, lead, comping,
//               flags]. lead and comping are places in the theme's own lists, so
//               a section that returns comes back on another instrument.
//               flags: p = held pad, c = low counter line, q = quieter
// On every later pass through the piece the instruments move on one place (tune
// and comping out of step, so it takes nine passes to come round) and
// the melody is varied (vary() below), so a second hearing is not a copy.

export const SECTION_BARS = 8;
const MAJOR = [0, 2, 4, 5, 7, 9, 11], MINOR = [0, 2, 3, 5, 7, 8, 10];

export const THEMES = {
  // Lobby: warm, unhurried. The rising 3-5-6 figure is the building's motif:
  // the tension theme darkens it and the finale completes it.
  lobby: {
    title: 'Good Morning, Glass Doors', key: 'D major', tonic: 62, bpm: 66, beats: 4, home: 'Dadd9',
    leads: ['vibes', 'keys', 'flute'], comps: ['spread', 'broken', 'offbeat'], compVoice: 'keys', compAt: 57, gain: 0.65,
    chords: {
      A: 'Dadd9 | Bm7 | Gmaj7 | Asus4 | F#m7 | Bm7 | Em7 | A7sus4',
      A2: 'Dadd9 | Bm7 | Gmaj7 | A7sus4 | Gmaj7 | F#m7 | Em7 | Dadd9',
      B: 'Bm7 | F#m7 | Gmaj7 | D/F# | Em7 | F#m7 | Gmaj7 | A7sus4',
      C: 'Bbmaj7 | Cadd9 | Dadd9 | Dadd9 | Gm6 | D/F# | Em7 | A7sus4',
      B2: 'Bm7 | A/C# | Dadd9 | Gmaj7 | Em7 | A7sus4 | Dmaj7 | Dadd9',
      Q: 'Gmaj7 | D/F# | Em7 | Dadd9 | Gmaj7 | F#m7 | Em7 | A7sus4',
    },
    melody: {
      A: '3:1.5 5:.5 6:2 | 5:3 - | 3:1.5 5:.5 6,:2 | 2:3 - | 3:1.5 5:.5 7:2 | 6:2 5 3 | 4:1.5 3:.5 2:2 | 2:3 -',
      A2: "3:1.5 5:.5 1':2 | 6:3 - | 5:1.5 4:.5 3:2 | 2:3 - | 4:1.5 6:.5 5:2 | 5 3:3 | 2:1.5 3:.5 4:2 | 3 1:3",
      B: "- 6 7 1' | 7:2 5:2 | - 4 5 6 | 5:4 | - 2 3 4 | 3:2 5:2 | 6:3 5 | 4 2:3",
      C: '1:2 5:2 | 2:2 4:2 | 3:4 | -:2 5 6 | b6:3 4 | 5:3 3 | 4:2 2:2 | 1 2:3',
      B2: "6 7 1':2 | 7:1.5 6:.5 5:2 | 3 5 6:2 | 6:3 4 | 2 4 6:2 | 5:2 4:2 | 3:3 2 | 1:3 -",
      Q: '-:2 3 5 | 5:4 | -:4 | -:2 2 3 | 3:4 | -:4 | 4:2 3:2 | 2:4',
    },
    form: [['A', 0, 0, 'p'], ['A2', 0, 1, 'pc'], ['B', 1, 2, 'c'], ['A', 2, 1, 'p'], ['C', 2, 0, 'pc'], ['B2', 0, 2, 'p'], ['A2', 1, 0, 'pc'], ['Q', 0, 0, 'pq']],
  },

  // Floor 1, the study rooms: E minor, a falling line, harp and clarinet.
  floor1: {
    title: 'What the Stacks Remember', key: 'E minor', tonic: 64, minor: true, bpm: 58, beats: 4, home: 'Emadd9',
    leads: ['clarinet', 'keys', 'strings'], comps: ['broken', 'rise', 'spread'], compVoice: 'harp', compAt: 59, gain: 0.71,
    chords: {
      A: 'Em7 | Cmaj7 | Am7 | Bm7 | Em7 | G/D | Cmaj7 | Bsus4',
      A2: 'Em7 | Cmaj7 | Am7 | D7sus4 | Gmaj7 | Em7 | Am7 | Emadd9',
      B: 'Gmaj7 | D/F# | Em7 | Bm7 | Cmaj7 | G/B | Am7 | D7sus4',
      C: 'Fmaj7 | Cmaj7 | Am7 | Em7 | Fmaj7 | G6 | Bsus4 | B7',
      B2: 'Cmaj7 | D6 | Em7 | G/B | Am7 | Bm7 | Cmaj7 | Bsus4',
      Q: 'Em7 | Am7 | Em7 | Cmaj7 | Am7 | Em7 | Cmaj7 | Bsus4',
    },
    melody: {
      A: '5:2 4 3 | 3:3 1 | 4:2 3 1 | 2:3 - | 5:2 7 5 | 5:3 4 | 3:2 1:2 | 2:3 -',
      A2: "5:2 4 3 | 5:3 - | 1':2 7 6 | 4:3 - | 5:2 3 2 | 1:3 3 | 4 3 1:2 | 1:3 -",
      B: "3 5 7:2 | 4:2 2:2 | 3 5 1':2 | 7:3 5 | 5:2 3:2 | 7:2 5:2 | 4 6 5:2 | 4:3 -",
      C: "1':2 4:2 | 5:3 3 | 6:2 1:2 | 3:4 | b2:2 4:2 | 5:3 3 | 2:2 1:2 | #7,:3 -",
      B2: '5 3 5:2 | 4:3 2 | 3 5 7:2 | 5:4 | 6:2 4:2 | 5:2 2:2 | 3:3 1 | 2:4',
      Q: '-:3 5 | 4:4 | -:2 3 1 | 1:4 | -:4 | -:2 5:2 | 3:4 | 2:4',
    },
    form: [['A', 0, 0, 'c'], ['A2', 1, 0, 'pc'], ['B', 0, 1, 'p'], ['A', 2, 2, 'p'], ['C', 1, 1, 'pc'], ['B2', 0, 0, 'pc'], ['Q', 1, 2, 'pq']],
  },

  // Floor 2, communications and workshop: F major, a light marimba walk.
  floor2: {
    title: 'Open Line', key: 'F major', tonic: 65, bpm: 76, beats: 4, home: 'Fadd9',
    leads: ['ep', 'vibes', 'flute'], comps: ['skip', 'offbeat', 'broken'], compVoice: 'marimba', compAt: 60, gain: 0.69,
    chords: {
      A: 'Fadd9 | C/E | Dm7 | Bbmaj7 | Fadd9 | C/E | Gm7 | C7sus4',
      A2: 'Fadd9 | C/E | Dm7 | Bbmaj7 | Gm7 | Am7 | Bbmaj7 | Fadd9',
      B: 'Dm7 | Am7 | Bbmaj7 | Fadd9 | Dm7 | Am7 | Gm7 | C7sus4',
      D: 'Bbmaj7 | Bbmaj7 | Am7 | Dm7 | Gm7 | C7 | Fmaj7 | Fmaj7',
      C: 'Ebmaj7 | Bb/D | Dbmaj7 | Ab | Gm7 | Gm7 | C7sus4 | C7',
      B2: 'Bbmaj7 | Am7 | Dm7 | Gm7 | Bbmaj7 | C7sus4 | Dm7 | C7sus4',
      Q: 'Fadd9 | Bbmaj7 | Fadd9 | Bbmaj7 | Gm7 | Fadd9 | Bbmaj7 | C7sus4',
    },
    melody: {
      A: '1:.5 2:.5 3 5:2 | 5:1.5 3:.5 2:2 | 6,:.5 1:.5 3 1:2 | 3:1.5 2:.5 1:2 | 1:.5 2:.5 3 6:2 | 5 7, 2:2 | 4:1.5 3:.5 2:2 | 1 2:2 -',
      A2: '1:.5 2:.5 3 5:2 | 7:1.5 6:.5 5:2 | 6:.5 5:.5 3 1:2 | 4:1.5 3:.5 1:2 | 2:.5 4:.5 6 4:2 | 5:1.5 3:.5 5:2 | 6 4 3:2 | 1:3 -',
      B: "6:3 5 | 3:3 - | 4:1.5 3:.5 1:2 | 5:3 - | 6:2 1':2 | 7:2 5:2 | 4 6 4:2 | 2:3 -",
      D: '- 4:.5 6:.5 5:2 | 3:4 | - 3:.5 5:.5 7:2 | 6:4 | - 2:.5 4:.5 6:2 | 5:2 4:2 | 3:4 | -:4',
      C: '2:2 4:2 | 4:3 1 | 1:2 b3:2 | 5:4 | 4 2 6,:2 | 2:4 | 1:2 2:2 | 2:4',
      B2: '6:1.5 5:.5 4:2 | 3 5:3 | 1:.5 2:.5 3 6:2 | 4:3 2 | 1 3 4:2 | 5:2 4:2 | 3:1.5 1:.5 6,:2 | 2:3 -',
      Q: '-:2 1:.5 2:.5 3 | 3:4 | -:4 | -:2 6 5 | 4:4 | 3:4 | -:4 | -:2 2:2',
    },
    form: [['A', 0, 0, ''], ['A2', 1, 0, 'c'], ['B', 0, 1, 'p'], ['D', 2, 2, 'p'], ['A', 1, 1, 'c'], ['C', 0, 2, 'pc'], ['B2', 2, 0, ''], ['A2', 0, 1, 'pc'], ['Q', 1, 0, 'pq']],
  },

  // Floor 3: E flat, late-afternoon chords that slide down instead of arriving.
  floor3: {
    title: 'After the Meeting', key: 'E flat major', tonic: 63, bpm: 64, beats: 4, home: 'Ebmaj7',
    leads: ['horn', 'vibes', 'clarinet'], comps: ['offbeat', 'spread', 'late'], compVoice: 'ep', compAt: 58, gain: 0.66,
    chords: {
      A: 'Abmaj7 | Gm7 | Fm7 | Ebmaj7 | Abmaj7 | Gm7 | Cm7 | Cm7',
      A2: 'Abmaj7 | Gm7 | Fm7 | Ebmaj7 | Dbmaj7 | Cm7 | Fm7 | Bb7sus4',
      B: 'Cm7 | Fm7 | Bb7 | Ebmaj7 | Am7b5 | D7 | Gm7 | Gm7',
      C: 'Gbmaj7 | Gbmaj7 | Ebm7 | Ebm7 | Abm7 | Abm7 | Bb7sus4 | Bb7sus4',
      B2: 'Fm7 | Gm7 | Abmaj7 | Bb7sus4 | Cm7 | Bb7sus4 | Abmaj7 | Ebmaj7',
      Q: 'Ebmaj7 | Abmaj7 | Ebmaj7 | Abmaj7 | Fm7 | Gm7 | Abmaj7 | Bb7sus4',
    },
    melody: {
      A: '- 1 3:2 | 5:2.5 3:.5 2 | - 6, 1:2 | 3:3 - | - 1 6:2 | 5:2.5 7:.5 5 | - 3 1:2 | 6,:3 -',
      A2: '- 1 3:2 | 5:2.5 3:.5 2 | - 4 6:2 | 5:3 - | - 6 4:2 | 3:2.5 1:.5 5, | - 4 2:2 | 1 2:3',
      B: '3 1 6:2 | 6 4 1:2 | 2 4 7:2 | 5:3 3 | 6 3 1:2 | 6:2 #4:2 | 5:3 2 | 3:3 -',
      C: '5:2 2:2 | b3:4 | b7, 1 b3:2 | 5:4 | b6:2 4:2 | b3:3 1 | 2:2 4:2 | 2:4',
      B2: "4 1 6:2 | 5 2 7:2 | 1':2 6:2 | 5:3 4 | 3 1 5:2 | 4:2 2:2 | 1:3 3 | 3:2 1:2",
      Q: '-:2 5:2 | 3:4 | -:4 | -:2 1 3 | 1:4 | 2:4 | -:4 | -:2 2:2',
    },
    form: [['A', 0, 0, 'p'], ['A2', 1, 1, 'c'], ['B', 0, 2, 'p'], ['A', 2, 0, 'pc'], ['C', 1, 1, 'pc'], ['B2', 0, 0, 'p'], ['A2', 2, 2, 'pc'], ['Q', 1, 1, 'pq']],
  },

  // Floor 4: A major, the widest one. A low string melody under glass arpeggios.
  floor4: {
    title: 'The View From Up Here', key: 'A major', tonic: 57, bpm: 80, beats: 4, home: 'Aadd9',
    leads: ['strings', 'horn', 'keys'], comps: ['rise', 'broken', 'spread'], compVoice: 'glass', compAt: 69, gain: 0.63,
    chords: {
      A: 'Dmaj7 | Esus4 | F#m7 | C#m7 | Dmaj7 | A/C# | Bm7 | Esus4',
      A2: 'Dmaj7 | Esus4 | F#m7 | A/C# | Dmaj7 | C#m7 | Bm7 | Aadd9',
      B: 'F#m7 | Dmaj7 | Aadd9 | E/G# | F#m7 | Dmaj7 | Bm7 | Esus4',
      D: 'Gmaj7 | D/F# | Em7 | A7sus4 | Gmaj7 | D/F# | Bm7 | Esus4',
      C: 'F#m7 | C#m7 | Dmaj7 | Dmaj7 | Fmaj7 | G6 | Esus4 | E7',
      B2: 'Dmaj7 | F#m7 | Esus4 | Aadd9 | Bm7 | C#m7 | Dmaj7 | Esus4',
      Q: 'Aadd9 | Dmaj7 | Aadd9 | Dmaj7 | Bm7 | F#m7 | Dmaj7 | Esus4',
    },
    melody: {
      A: "6:3 5 | 5:3 2 | 3:2 5:2 | 7:3 5 | 1':2 6:2 | 5:3 3 | 4:2 2:2 | 1 2:3",
      A2: "6:3 5 | 2':3 1' | 6 1' 3':2 | 3':2 5:2 | 1':3 6 | 5:2 7:2 | 6 4 2:2 | 1:4",
      B: "3:1.5 5:.5 6:2 | 6:2 4 3 | 5:1.5 3:.5 1:2 | 2:3 - | 3:1.5 5:.5 1':2 | 6:2 1':2 | 2':1.5 1':.5 6:2 | 5:3 -",
      D: "2':2 6:2 | 1':4 | b7:2 5:2 | 1':3 - | 4':2 2':2 | 1':2 6:2 | 4:2 6:2 | 5:4",
      C: '1:4 | 7,:2 5,:2 | 6, 1 3:2 | 1:4 | b3:2 5:2 | 2:3 4 | 1:2 2:2 | 7,:4',
      B2: "4 6 1':2 | 6:3 5 | 5 1' 2':2 | 3':3 1' | 2':2 6:2 | 5:2 7:2 | 6 4 3:2 | 2:3 -",
      Q: '-:4 | 6:4 | 5:4 | -:4 | 4:2 2:2 | 1:4 | -:4 | 2:4',
    },
    form: [['A', 0, 0, 'p'], ['A2', 1, 0, 'p'], ['B', 0, 1, 'c'], ['D', 1, 0, 'pc'], ['A', 2, 2, 'p'], ['C', 0, 1, 'p'], ['B2', 2, 0, 'pc'], ['A2', 0, 2, 'pc'], ['Q', 1, 1, 'pq']],
  },

  // The Prompt Garden: a slow waltz, flute and harp.
  garden: {
    title: 'Three Stepping Stones', key: 'G major', tonic: 67, bpm: 60, beats: 3, home: 'Gadd9',
    leads: ['flute', 'harp', 'clarinet'], comps: ['waltz', 'climb', 'rock'], compVoice: 'harp', compAt: 60, gain: 0.6,
    chords: {
      A: 'Gadd9 | Cmaj7 | Gadd9 | Cmaj7 | Em7 | Am7 | Cmaj7 | D7sus4',
      A2: 'Gadd9 | Cmaj7 | G/B | Am7 | Bm7 | Em7 | Am7 | Gadd9',
      B: 'Em7 | Bm7 | Cmaj7 | G/B | Am7 | Em7 | A7 | D7sus4',
      D: 'Cmaj7 | Cmaj7 | Bm7 | Em7 | Am7 | D7sus4 | Gmaj7 | Gmaj7',
      C: 'Ebmaj7 | Bb | Cm7 | Gm7 | Ebmaj7 | F6 | D7sus4 | D7',
      B2: 'Cmaj7 | D6 | Em7 | Bm7 | Cmaj7 | G/B | Am7 | D7sus4',
      Q: 'Gadd9 | Cmaj7 | Gadd9 | Cmaj7 | Am7 | G/B | Cmaj7 | D7sus4',
    },
    melody: {
      A: '3:2 5 | 6:2 5 | 3 2 1 | 3:3 | 1:2 3 | 2:2 1 | 6,:2 1 | 2:3',
      A2: '3:2 5 | 6:2 5 | 5 3 2 | 1:3 | 2 3 5 | 3:2 1 | 2 1 6, | 1:3',
      B: '6 5 3 | 2:3 | 1 2 3 | 5:3 | 4 3 1 | 3:3 | #4 2 6 | 2:3',
      D: '- 1 3 | 6:3 | - 7, 2 | 5:3 | - 6, 1 | 4:2 2 | 3:3 | -:3',
      C: '5:2 b3 | 5:2 b7, | 1:2 b3 | 5:3 | b6:2 5 | 4:2 2 | 1:2 2 | 2:3',
      B2: '3 1 6, | 2:2 5 | 3 5 6 | 5:2 2 | 3:2 1 | 5:2 3 | 1 2 4 | 2:3',
      Q: '3:3 | -:3 | 5:3 | -:3 | 1:3 | 3:3 | -:3 | 2:3',
    },
    form: [['A', 0, 0, ''], ['A2', 0, 1, 'p'], ['B', 1, 2, 'p'], ['A', 2, 0, 'c'], ['D', 0, 1, 'p'], ['C', 2, 2, 'pc'], ['B2', 0, 0, 'p'], ['A2', 1, 1, 'pc'], ['Q', 0, 2, 'pq']],
  },

  // The secret room: a lullaby on a music box. C major, with F minor in it.
  secret: {
    title: 'For Whoever Is Still Awake', key: 'C major', tonic: 60, bpm: 56, beats: 3, home: 'Cadd9',
    leads: ['musicbox', 'keys', 'flute'], comps: ['rock', 'waltz', 'climb'], compVoice: 'ep', compAt: 55, gain: 0.59,
    chords: {
      A: 'C | F/C | C | G/B | Am7 | Em7 | Fmaj7 | Gsus4',
      A2: 'C | F/C | C | G/B | Am7 | Fmaj7 | Dm7 | C',
      B: 'Fmaj7 | Fm6 | C/E | Am7 | Dm7 | G7sus4 | Cadd9 | Cadd9',
      D: 'Am7 | Em7 | Fmaj7 | C/E | Dm7 | Am7 | Dm7 | Gsus4',
      C: 'Abmaj7 | Eb | Fm7 | Cm7 | Abmaj7 | Bb6 | Gsus4 | G7',
      B2: 'Fmaj7 | G6 | Em7 | Am7 | Fmaj7 | Fm6 | C/G | Gsus4',
      Q: 'Cadd9 | Fmaj7 | Cadd9 | Fmaj7 | Am7 | Fmaj7 | Dm7 | Gsus4',
    },
    melody: {
      A: "3':2 2' | 1':2 6 | 5 1' 3' | 2':3 | 1':2 7 | 5:2 7 | 6:2 1' | 2':3",
      A2: "3':2 2' | 1':2 6 | 5 1' 3' | 2':2 7 | 3':2 1' | 6:2 1' | 2' 1' 6 | 1':3",
      B: "6 1' 3' | 2':2 b6 | 5 1':2 | 3':3 | 2':2 6 | 5:2 1' | 3':3 | -:3",
      D: "1' 7 6 | 5:3 | 6 5 4 | 3:3 | 4 6 1' | 3':3 | 2':2 1' | 2':3",
      C: "1':2 5 | 5:2 b3' | b6:2 1' | 5:3 | b3':2 1' | 2':2 4 | 1':2 2' | 7:3",
      B2: "1' 6 4 | 5:2 7 | 2' 7 5 | 1':3 | 6 1' 3' | 2':3 | 1':2 5 | 2':3",
      Q: "3':3 | -:3 | 2' 1':2 | -:3 | 5:3 | 6:3 | -:3 | 1' 2':2",
    },
    form: [['A', 0, 0, 'p'], ['A2', 0, 1, 'p'], ['B', 1, 2, 'p'], ['A', 2, 0, 'pc'], ['D', 0, 2, 'p'], ['C', 1, 0, 'pc'], ['B2', 0, 1, 'p'], ['A2', 2, 2, 'pc'], ['Q', 0, 0, 'pq']],
  },

  // Story tension, tiers 4 to 6: the lobby's figure in C minor, low and sparse.
  tension: {
    title: 'The Smile Behind the Glass', key: 'C minor', tonic: 60, minor: true, bpm: 52, beats: 4, home: 'Csus4',
    leads: ['clarinet', 'strings', 'musicbox'], comps: ['late', 'pulse', 'spread'], compVoice: 'ep', compAt: 53, gain: 0.58,
    chords: {
      A: 'Cm | Abmaj7 | Fm7 | Gsus4 | Cm | Abmaj7 | Dm7b5 | G7',
      B: 'Dbmaj7 | Cm7 | Dbmaj7 | Cm7 | Abmaj7 | Bb6 | Gsus4 | Gsus4',
      A2: 'Cm | Bb6 | Abmaj7 | Gsus4 | Fm7 | Cm/Eb | Dm7b5 | G7',
      C: 'Fm | Cm/Eb | Dm7b5 | G7 | Fm | Abmaj7 | Dbmaj7 | G7sus4',
      D: 'Cm | Ebm | Cm | Ebm | Fm7 | Fm7 | Gsus4 | G7',
      Q: 'Cm | Fm7 | Cm | Abmaj7 | Fm7 | Cm | Dbmaj7 | Gsus4',
    },
    melody: {
      A: '3:1.5 5:.5 4:2 | 3:3 - | 3:1.5 4:.5 1:2 | 2:4 | 3:1.5 5:.5 7:2 | 6:2 5:2 | 4:3 2 | #7,:3 -',
      B: "-:2 4:2 | 3:4 | -:2 6:2 | 5:4 | 1':3 5 | 7:2 4:2 | 5:2 4:2 | 2:4",
      A2: '5:3 4 | 4:3 2 | 3:3 1 | 2:4 | 1:2 3:2 | 5:3 3 | 4:2 2:2 | #7,:4',
      C: '1:2 6,:2 | 5,:4 | -:2 1 2 | 2:4 | 4:2 6:2 | 5:4 | 4:2 b2:2 | 1:2 2:2',
      D: "-:4 | 3:2 b5:2 | -:4 | 7:2 b5:2 | 4:2 6:2 | 1':4 | 5:4 | #7,:4",
      Q: '-:4 | -:2 1:2 | 3:4 | -:4 | -:2 4:2 | 3:4 | -:4 | 2:4',
    },
    form: [['A', 0, 0, 'p'], ['B', 2, 1, 'p'], ['A2', 1, 0, 'pc'], ['C', 0, 1, 'pc'], ['D', 2, 2, 'p'], ['Q', 1, 0, 'pq']],
  },

  // The opening film (play/cinematic/intro.js), cut to these bars: 16 and a closing one,
  // 45 seconds. A is the phone call (bars 3-5 leave room for the voices), B the morning in
  // the lobby's key with its rising figure; two borrowed chords for what is wrong there
  // (bars 14, 15), and the title lands on bar 16. Never part of the office music.
  film: {
    title: 'Six Weeks Ago', key: 'D major', tonic: 62, bpm: 90, beats: 4, home: 'Dadd9',
    leads: ['keys', 'strings'], comps: ['late', 'rise'], compVoice: 'keys', compAt: 60, gain: 0.95,
    chords: {
      A: 'Bm7 | Bm7 | Gmaj7 | Em7 | F#m7 | Bm7 | Gmaj7 | A7sus4',
      B: 'Dadd9 | Bm7 | Gmaj7 | A7sus4 | Dadd9 | Ebmaj7 | Gm6 | Dadd9',
    },
    melody: {
      A: '-:4 | -:4 | -:4 | -:4 | -:2 6,:2 | 3:1.5 5:.5 4:2 | 3:2 1:2 | 2:2 3 4',
      B: "3:1.5 5:.5 6:2 | 5:2 3:2 | 3:1.5 5:.5 1':2 | 7:2 5 6 | 3':1.5 2':.5 1':2 | 1':4 | b6:2 4:2 | 3':1.5 2':.5 1':2",
    },
    form: [['A', 0, 0, 'pc'], ['B', 1, 1, 'pc']],
  },

  // The ending: B flat, the lobby's figure with the step it always stopped short of.
  finale: {
    title: 'Coming Home', key: 'B flat major', tonic: 58, bpm: 69, beats: 4, home: 'Bbadd9',
    leads: ['strings', 'horn', 'keys'], comps: ['spread', 'rise', 'broken'], compVoice: 'keys', compAt: 62, gain: 0.76,
    chords: {
      A: 'Bbadd9 | Gm7 | Ebmaj7 | Fsus4 | Dm7 | Ebmaj7 | Cm7 | F7sus4',
      A2: 'Bbadd9 | Gm7 | Ebmaj7 | Bb/D | Ebmaj7 | Dm7 | Cm7 | Bbadd9',
      B: 'Gm7 | Dm7 | Ebmaj7 | Bb/D | Cm7 | Dm7 | Ebmaj7 | F7sus4',
      C: 'Gm | D/F# | Bb/F | C/E | Ebmaj7 | Bb/D | Cm7 | F7sus4',
      B2: 'Ebmaj7 | F6 | Gm7 | Dm7 | Ebmaj7 | Bb/D | Cm7 | F7sus4',
      Q: 'Ebmaj7 | Bb/D | Cm7 | Bbadd9 | Ebmaj7 | Dm7 | Cm7 | Bbadd9',
    },
    melody: {
      A: "3:1.5 5:.5 6:2 | 5:3 - | 3:1.5 5:.5 1':2 | 2':3 - | 2':1.5 1':.5 5:2 | 6:2 5 4 | 4:1.5 3:.5 2:2 | 1 2:3",
      A2: "3:1.5 5:.5 1':2 | 3':3 2' | 1':1.5 2':.5 3':2 | 1':3 5 | 6:1.5 1':.5 3':2 | 2':2 5:2 | 6 4 2:2 | 1:4",
      B: "1' 2' 3':2 | 2':2 7:2 | 1' 6 4:2 | 5:4 | 4 6 1':2 | 2':2 5:2 | 3':3 1' | 2':4",
      C: "3':3 1' | 7:2 3:2 | 1':2 5:2 | 2':2 6:2 | 3':2 1':2 | 5:4 | 6:2 4:2 | 2:4",
      B2: "3':1.5 2':.5 1':2 | 2':2 5:2 | 1':1.5 2':.5 3':2 | 5:3 - | 6 1' 3':2 | 1':2 5:2 | 4 6 2':2 | 1' 2':3",
      Q: '-:2 3 5 | 5:4 | -:4 | -:2 2 3 | 3:4 | 5:4 | 4:2 2:2 | 1:4',
    },
    form: [['A', 2, 0, 'p'], ['A2', 0, 1, 'pc'], ['B', 1, 0, 'pc'], ['A', 0, 2, 'p'], ['C', 0, 0, 'pc'], ['B2', 1, 1, 'pc'], ['A2', 2, 0, 'pc'], ['Q', 0, 2, 'pq']],
  },
};

// ── Reading the score ───────────────────────────────────────────────────────
const LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pc = (s) => LETTER[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0);
// All chord tones above the root, then the three the comping hand plays (the
// bass has the root).
const QUALITY = {
  '': [[0, 4, 7], [0, 4, 7]], m: [[0, 3, 7], [0, 3, 7]], maj7: [[0, 4, 7, 11], [4, 7, 11]], m7: [[0, 3, 7, 10], [3, 7, 10]],
  7: [[0, 4, 7, 10], [4, 7, 10]], '7sus4': [[0, 5, 7, 10], [5, 7, 10]], sus4: [[0, 5, 7], [0, 5, 7]], add9: [[0, 2, 4, 7], [2, 4, 7]],
  madd9: [[0, 2, 3, 7], [0, 3, 7]], 6: [[0, 4, 7, 9], [4, 7, 9]], m6: [[0, 3, 7, 9], [3, 7, 9]], m7b5: [[0, 3, 6, 10], [3, 6, 10]],
};
export function readChord(name) {
  const m = /^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/.exec(name.trim());
  const q = m && QUALITY[m[2]];
  if (!q) throw new Error(`themes: chord ${name}`);
  const root = pc(m[1]);
  return { name: name.trim(), tones: q[0].map((t) => (root + t + 12) % 12), hand: q[1].map((t) => (root + t + 12) % 12), bass: ((m[3] ? pc(m[3]) : root) + 12) % 12 };
}
// One bar of melody: [{ at, midi, dur, deg (null when altered) }]
function readBar(text, th) {
  const scale = th.minor ? MINOR : MAJOR, out = [];
  let at = 0;
  for (const tok of text.trim().split(/\s+/)) {
    const m = /^(?:-|([#b]?)([1-7])([',]?))(?::([\d.]+))?$/.exec(tok);
    if (!m) throw new Error(`themes: note ${tok}`);
    const dur = m[4] ? +m[4] : 1;
    if (m[2]) {
      const oct = m[3] === "'" ? 1 : m[3] === ',' ? -1 : 0, step = +m[2] - 1;
      // b and # change the major scale's note, except that a minor scale's own
      // degrees are plain (so b5 in C minor is G flat and #7 is B).
      out.push({ at, dur, midi: th.tonic + 12 * oct + scale[step] + (m[1] === 'b' ? -1 : m[1] === '#' ? 1 : 0), deg: m[1] ? null : step + 7 * oct });
    }
    at += dur;
  }
  if (Math.abs(at - th.beats) > 1e-6) throw new Error(`themes: a bar of ${at} beats in ${th.title}: ${text}`);
  return out;
}
const degMidi = (th, d) => th.tonic + 12 * Math.floor(d / 7) + (th.minor ? MINOR : MAJOR)[((d % 7) + 7) % 7];
const near = (p, at) => { let n = at - ((((at - p) % 12) + 12) % 12); if (at - n > 6) n += 12; return n; };

const _ready = {};
// Reads a theme once: chords voiced so the hand moves as little as possible.
export function compile(id) {
  if (_ready[id]) return _ready[id];
  const th = THEMES[id];
  const c = { id, th, bars: th.form.length * SECTION_BARS, barSec: th.beats * 60 / th.bpm, bar: [], home: readChord(th.home) };
  let prev = null, guide = null;
  const voice = (ch) => {
    let best = null, cost = Infinity;
    for (let inv = 0; inv < 3; inv++) {
      for (let low = th.compAt - 7; low <= th.compAt + 2; low++) {
        if (((low % 12) + 12) % 12 !== ch.hand[inv]) continue;
        const v = [low];
        for (let k = 1; k < 3; k++) { let n = v[k - 1] + 1; while (n % 12 !== ch.hand[(inv + k) % 3]) n++; v.push(n); }
        // Close to the last chord, near the middle, and no semitone at the bottom.
        let w = Math.abs(v[1] - th.compAt) * 0.6 + (v[1] - v[0] < 2 ? 3 : 0);
        if (prev) for (let k = 0; k < 3; k++) w += Math.abs(v[k] - prev[k]);
        if (w < cost) { cost = w; best = v; }
      }
    }
    return (prev = best);
  };
  for (const [name, lead, comp, flags] of th.form) {
    const chords = th.chords[name].split('|'), tune = th.melody[name].split('|');
    if (chords.length !== SECTION_BARS || tune.length !== SECTION_BARS) throw new Error(`themes: ${id} ${name} is not ${SECTION_BARS} bars`);
    for (let i = 0; i < SECTION_BARS; i++) {
      const ch = readChord(chords[i]);
      // The counter line keeps to the third or seventh nearest to where it was.
      const opts = [ch.hand[0], ch.hand[2]].map((p) => near(p, guide ?? 53)).filter((n) => n >= 48 && n <= 60);
      guide = opts.sort((a, b) => Math.abs(a - (guide ?? 53)) - Math.abs(b - (guide ?? 53)))[0] ?? near(ch.hand[0], 53);
      c.bar.push({ section: name, i, lead, comp, flags, chord: ch, hand: voice(ch), bass: near(ch.bass, 40), guide, tune: readBar(tune[i], th) });
    }
  }
  c.homeHand = voice(c.home);
  return (_ready[id] = c);
}

// How much of a theme one stretch of Calm music covers: whole sections, at
// least a minute, starting at `from` and ending where a section ends.
export function windowEnd(id, from) {
  const c = compile(id);
  let end = from;
  do { end = (Math.floor(end / SECTION_BARS) + 1) * SECTION_BARS; } while ((end - from) * c.barSec < 59.5);
  return end;
}

// ── Variation ───────────────────────────────────────────────────────────────
function rng(seed) {
  let a = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const idSeed = (id) => { let h = 7; for (let i = 0; i < id.length; i++) h = Math.imul(h, 31) + id.charCodeAt(i) | 0; return h; };
// The written tune with small changes that cannot hurt: a step filled in between
// two notes a third apart, a short note left out, an entry a half beat late.
function vary(tune, th, chord, r) {
  const out = [];
  for (let k = 0; k < tune.length; k++) {
    const n = tune[k], next = tune[k + 1], roll = r();
    if (n.dur >= 1.5 && n.at === 0 && k === 0 && roll < 0.22) { out.push({ ...n, at: 0.5, dur: n.dur - 0.5 }); continue; }
    if (n.dur <= 1 && n.at % 2 !== 0 && out.length && !out[out.length - 1].step && roll < 0.24) { out[out.length - 1] = { ...out[out.length - 1], dur: out[out.length - 1].dur + n.dur }; continue; }
    if (next && n.deg != null && next.deg != null && Math.abs(next.deg - n.deg) === 2 && n.dur >= 1.5 && roll < 0.6) {
      const d = (n.deg + next.deg) / 2;
      out.push({ ...n, dur: n.dur - 0.5 }, { at: n.at + n.dur - 0.5, dur: 0.5, midi: degMidi(th, d), deg: d, step: true });
      continue;
    }
    // A long note leans on its upper neighbour first (diatonic chords only).
    if (n.deg != null && n.dur >= 3 && roll > 0.8 && !chord.tones.includes((degMidi(th, n.deg + 1) + 1) % 12)) {
      out.push({ at: n.at, dur: 0.5, midi: degMidi(th, n.deg + 1), deg: n.deg + 1 }, { ...n, at: n.at + 0.5, dur: n.dur - 0.5 });
      continue;
    }
    out.push(n);
  }
  return out;
}

// Comping figures: [beat, voices, length in beats, weight]. Voices are places
// in the three-note hand; 3 is the lowest one an octave up.
const FIGURES = {
  4: {
    spread: [[0, [0, 1, 2], 3.6, 1]],
    broken: [[0, [0], 2, 1], [1, [1], 2, 0.8], [2, [2], 2, 0.85]],
    offbeat: [[1, [0, 1, 2], 1.2, 0.8], [2.5, [1, 2], 1.4, 0.7]],
    late: [[0.5, [0, 1], 3, 0.8], [2, [2], 2, 0.7]],
    skip: [[0, [0], 0.7, 1], [0.5, [2], 0.7, 0.7], [1.5, [1], 0.7, 0.8], [2.5, [2], 0.7, 0.75]],
    rise: [[0, [0], 2, 0.9], [1, [1], 2, 0.8], [2, [2], 2, 0.8], [3, [3], 1.5, 0.7]],
    pulse: [[0, [0], 1, 0.9], [1, [0], 1, 0.6], [2, [0], 1, 0.75], [3, [0], 1, 0.6]],
  },
  3: {
    waltz: [[1, [0, 1], 0.9, 0.8], [2, [1, 2], 0.9, 0.7]],
    climb: [[0, [0], 1.6, 0.9], [1, [1], 1.6, 0.8], [2, [2], 1.2, 0.8]],
    rock: [[0, [0, 1, 2], 2.7, 0.9]],
  },
};

// Everything one bar plays: [{ role, voice, midi, at, dur, vel }], at and dur in
// beats. `n` counts bars from the very first one and never wraps: n past the end
// of the piece is the same bar on a later pass, varied.
export function composeBar(id, n) {
  const c = compile(id), th = c.th, pass = Math.floor(n / c.bars), b = c.bar[n % c.bars], out = [];
  const r = rng(Math.imul(n + 1, 2654435761) ^ idSeed(id));
  const has = (f) => b.flags.includes(f), soft = has('q') ? 0.8 : 1, B = th.beats;
  const human = () => 0.92 + r() * 0.16;
  // Which section entry this is, and whether its tune was heard before.
  const at = n % c.bars, entry = Math.floor(at / SECTION_BARS);
  let again = pass > 0;
  for (let e = 0; e < entry && !again; e++) if (th.form[e][0] === b.section) again = true;

  out.push({ role: 'bass', voice: 'bass', midi: b.bass, at: 0, dur: B * (has('q') ? 0.95 : 0.9), vel: 0.2 * soft * human() });
  if (B === 4 && !has('q') && b.i % 4 === 3) out.push({ role: 'bass', voice: 'bass', midi: b.bass, at: 2.5, dur: 1.4, vel: 0.11 * human() });

  const figs = FIGURES[B], name = th.comps[(b.comp + pass + Math.floor(pass / th.leads.length)) % th.comps.length];
  // The last bar of each half just holds the chord, so phrases breathe.
  const fig = b.i % 4 === 3 ? figs[B === 4 ? 'spread' : 'rock'] : figs[name];
  for (const [beat, voices, dur, w] of fig) {
    if (beat > 0 && r() < 0.1) continue;
    voices.forEach((v, k) => out.push({ role: 'comp', voice: th.compVoice, midi: v === 3 ? b.hand[0] + 12 : b.hand[v], at: beat + k * 0.03, dur, vel: 0.085 * w * soft * human() / (voices.length > 1 ? 1.35 : 1) }));
  }
  if (has('p')) for (const m of b.hand) out.push({ role: 'pad', voice: 'pad', midi: m > 62 ? m - 12 : m, at: 0, dur: B, vel: 0.026 * soft });
  if (has('c')) out.push({ role: 'counter', voice: 'cello', midi: b.guide, at: 0.25, dur: B * 0.7, vel: 0.055 * soft * human() });

  // The tune, on this section's instrument; later passes hand it on.
  const lead = th.leads[(b.lead + pass) % th.leads.length];
  // Every third pass every other section sits an octave lower, where there is room.
  let shift = 0;
  if (pass % 3 === 2 && entry % 2 === 1 && th.tonic >= 63) shift = -12;
  const tune = again ? vary(b.tune, th, b.chord, r) : b.tune;
  for (const e of tune) out.push({ role: 'lead', voice: lead, midi: e.midi + shift, at: e.at, dur: e.dur, vel: 0.13 * soft * human() * (e.at === 0 ? 1.05 : 0.95) });
  return out;
}

// The closing bar after a stretch of music: home chord, no question left open.
export function closingBar(id, n) {
  const c = compile(id), th = c.th, B = th.beats, out = [];
  const b = c.bar[(n + c.bars - 1) % c.bars], lead = th.leads[(b.lead + Math.floor((n - 1) / c.bars)) % th.leads.length];
  out.push({ role: 'bass', voice: 'bass', midi: near(c.home.bass, 40), at: 0, dur: B, vel: 0.17 });
  c.homeHand.forEach((m, k) => out.push({ role: 'comp', voice: th.compVoice, midi: m, at: k * 0.08, dur: B, vel: 0.055 }));
  out.push({ role: 'lead', voice: lead, midi: th.tonic, at: 0.3, dur: B - 0.5, vel: 0.09 });
  return out;
}

export const THEME_IDS = Object.keys(THEMES);
