// Character voices. Every spoken line in the game flows through play.js
// startTypewriter(), which calls speakLine() here.
//
// 1. The recordings that ship with the game: play/assets/voices/<sha256 of voice +
//    text>.mp3, listed in index.json there. Plain static files, so they play from
//    any server, also the Windows offline copy without Python. Who has which voice:
//    voiceCast.js. Made by scripts/tts/build-voice-pack.mjs.
// 2. A line without a recording: the server's /tts, if it has a voice service (the
//    dev PC does, so new dialogue is heard before it is recorded).
// 3. The browser's own voices (Web Speech API), also when the player switches the
//    recordings off (⚙ → Recorded character voices).
//
// For 3 the "voice" is derived from the same blip pitch the
// typewriter already uses (blipPitchForNpc in procedural.js): higher
// pitch → higher utterance pitch + a higher/female-sounding system
// voice when the platform exposes gender hints; lower → deeper. The
// mapping is deterministic so a character always sounds the same.

import { audio } from './AudioManager.js';
import { castVoice } from './voiceCast.js';

const LS_KEY = 'ccq_voice_enabled';

// Default ENABLED: the user explicitly asked for character voices.
// The OFF toggle lives in the in-world audio settings panel.
let enabled = (() => {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw === null) return true; // default on
    return raw === '1' || raw === 'true';
  } catch { return true; }
})();

export function isVoiceEnabled() { return enabled; }
export function setVoiceEnabled(on) {
  enabled = !!on;
  try { localStorage.setItem(LS_KEY, enabled ? '1' : '0'); } catch {}
  // Stop anything currently mid-utterance when turning off.
  if (!enabled) cancelSpeech();
}

// ─── Voice list (loads async on most browsers) ───────────────────────────────
let cachedVoices = [];
function refreshVoices() {
  try {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const v = synth.getVoices();
    if (v && v.length) cachedVoices = v;
  } catch {}
}
// Prime now + on the async 'voiceschanged' event. getVoices() is empty
// until that fires on Chrome/Safari; until then we speak with the
// platform default voice rather than dropping the line.
try {
  if (window.speechSynthesis) {
    refreshVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
  }
} catch {}

// Heuristic: does this voice name read as feminine? Platforms don't
// expose a reliable gender field, but names often hint. Returns
// 1 (feminine), -1 (masculine), 0 (unknown).
const FEMALE_HINTS = ['female', 'samantha', 'victoria', 'karen', 'moira', 'tessa', 'fiona', 'zira', 'susan', 'allison', 'ava', 'kate', 'serena', 'amelie', 'anna', 'paulina', 'google uk english female', 'google us english',
  // Edge / Azure "Natural" + other neural female voice names
  'aria', 'jenny', 'michelle', 'ana', 'natasha', 'clara', 'sonia', 'libby', 'maisie', 'emma', 'nova', 'jane', 'nancy', 'amber', 'ashley', 'cora', 'elizabeth', 'monica', 'sara', 'hazel', 'heera', 'catherine', 'neerja', 'yan'];
const MALE_HINTS = ['male', 'daniel', 'alex', 'fred', 'tom', 'oliver', 'rishi', 'david', 'mark', 'google uk english male', 'aaron', 'arthur', 'gordon',
  // Edge / Azure "Natural" + other neural male voice names
  'guy', 'davis', 'tony', 'jason', 'andrew', 'brian', 'christopher', 'eric', 'jacob', 'roger', 'steffan', 'ryan', 'thomas', 'william', 'liam', 'adam', 'ethan', 'prabhat', 'george', 'james', 'paul', 'richard', 'sean', 'wayne'];
function genderHint(name) {
  const n = (name || '').toLowerCase();
  for (const h of FEMALE_HINTS) if (n.includes(h)) return 1;
  for (const h of MALE_HINTS) if (n.includes(h)) return -1;
  return 0;
}

// Higher = more natural-sounding. Network/neural voices (Edge "Natural",
// Google network, Apple Siri/enhanced) sound dramatically closer to
// Alexa/ChatGPT than the old local "compact"/eSpeak/"Desktop" voices, so
// we rank them up and the robotic ones down.
function qualityScore(v) {
  const n = (v.name || '').toLowerCase();
  let s = 0;
  if (v.localService === false) s += 5;        // cloud/network voice
  if (n.includes('natural')) s += 7;
  if (n.includes('neural')) s += 7;
  if (n.includes('online')) s += 4;
  if (n.includes('siri')) s += 5;
  if (n.includes('enhanced') || n.includes('premium')) s += 4;
  if (n.includes('google')) s += 3;
  if (n.includes('compact') || n.includes('espeak') || n.includes('desktop')) s -= 5;
  return s;
}

// Pick a system voice for a speaker profile { gender, lang, pitch, seed }.
//   gender — 'male' | 'female' | null (null → infer from pitch)
//   lang   — preferred accent like 'en-GB' / 'en-IN' (used only if the
//            platform actually has a matching voice; else falls back to
//            any English voice of the right gender)
//   seed   — a per-character integer (hash of the id) so DIFFERENT
//            same-gender characters get DIFFERENT voices even though most
//            NPCs share the default pitch of 1.0 (the old code keyed only
//            on pitch, so every default-pitch NPC got the identical voice).
// Returns { voice, matchedGender }. matchedGender is true when the chosen
// system voice's NAME actually reads as the requested gender — when it's
// false (common: platforms like Android Chrome expose a single un-gendered
// or female default), the caller compensates with a decisive pitch shift so
// a male character still sounds male.
function pickVoice(profile) {
  const voices = cachedVoices;
  if (!voices || !voices.length) return { voice: null, matchedGender: false };
  const pitch = (typeof profile.pitch === 'number') ? profile.pitch : 1.0;

  let enPool = voices.filter(v => /^en(-|_|$)/i.test(v.lang || ''));
  if (!enPool.length) enPool = voices.slice();
  // A character without its own accent (profile.lang) speaks US or UK
  // English. Phones list many English locales (en-IN, en-AU, en-NG…) and a
  // random pick gave Linda an Indian voice (owner, 2026-12-22). Accented
  // characters still look in the full pool for their own locale below.
  const usUk = enPool.filter(v => /^en[-_](us|gb)/i.test(v.lang || ''));
  const basePool = usUk.length ? usUk : enPool;

  // Real gender if we know it; otherwise infer from pitch (legacy).
  const wantFeminine = profile.gender
    ? (profile.gender === 'female')
    : (pitch >= 1.0);
  const matchGender = (v) => genderHint(v.name) === (wantFeminine ? 1 : -1);

  // Prefer the requested accent, but only when it yields a matching-gender
  // voice; otherwise drop the accent and use the whole English pool.
  let candidates = basePool.filter(matchGender);
  let matchedGender = candidates.length > 0;
  if (profile.lang) {
    const want = profile.lang.toLowerCase().replace('_', '-');
    const accent = enPool.filter(v =>
      (v.lang || '').toLowerCase().replace('_', '-').startsWith(want) && matchGender(v));
    if (accent.length) { candidates = accent; matchedGender = true; }
  }
  if (!candidates.length) candidates = basePool;

  // Rank by naturalness first, then pick deterministically WITHIN the best
  // quality tier so a character always sounds the same yet two same-gender
  // NPCs still differ when several top-tier voices exist.
  let best = -Infinity;
  for (const v of candidates) best = Math.max(best, qualityScore(v));
  const topTier = candidates.filter(v => qualityScore(v) >= best - 1);
  const pool = topTier.length ? topTier : candidates;

  const seed = (Math.round((pitch + 0.0001) * 1000) + (profile.seed | 0)) >>> 0;
  const voice = pool[seed % pool.length] || null;
  return { voice, matchedGender, quality: voice ? qualityScore(voice) : 0 };
}

// ─── Text cleanup ────────────────────────────────────────────────────────────
// Strip what shouldn't be spoken: stage directions in parens, surrounding
// quotes, leaked markdown/HTML, collapse whitespace.
export function cleanForSpeech(raw, keepQuotes = false) {
  if (raw == null) return '';
  let t = String(raw);
  // Strip HTML tags if any leak in.
  t = t.replace(/<[^>]*>/g, ' ');
  // Decode a couple of common entities.
  t = t.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  // Remove stage directions: ( ... ) and [ ... ].
  t = t.replace(/\([^)]*\)/g, ' ');
  t = t.replace(/\[[^\]]*\]/g, ' ');
  // *word* is emphasis in the story copy ("we're *confident*"): keep the
  // word, drop the stars. (Removing the whole span used to delete words.)
  t = t.replace(/\*([^*]+)\*/g, '$1');
  // Strip leftover markdown emphasis/code markers.
  t = t.replace(/[*_`#>]/g, ' ');
  // Strip quote marks, but keep apostrophes inside words: dropping them made
  // the voice read "You ve got" and "Don t" (playtest, 2026-12-22).
  t = t.replace(/[‘’]/g, "'");
  if (!keepQuotes) t = t.replace(/[“”"]/g, ' ');
  const isWord = (c) => !!c && /[\p{L}\p{N}]/u.test(c);
  t = t.replace(/'/g, (q, i, all) => (isWord(all[i - 1]) && isWord(all[i + 1]) ? q : ' '));
  // Collapse whitespace, also the gap a dropped quote mark left before a comma,
  // and the second full stop of: the lesson "What is Claude Code?".
  t = t.replace(/\s+/g, ' ').replace(/ +([,;:!?]|\.(?!\w))/g, '$1').replace(/([!?])\.(?!\w)/g, '$1').trim();
  return t;
}

// ─── The recordings ──────────────────────────────────────────────────────────
// Its own key: the switch used to be called "needs internet", which was not true,
// so an old "off" does not count.
const PACK_LS_KEY = 'ccq_voice_recorded';
let packPref = (() => {
  try { return localStorage.getItem(PACK_LS_KEY) !== '0'; } catch { return true; }
})();
let serverHasNoVoices = false;        // set after a 503 so we stop asking /tts
let _lineAudio = null;                // current HTMLAudioElement
let _speakToken = 0;                  // guards against stale async responses

export function isRecordedVoiceEnabled() { return packPref; }
export function setRecordedVoiceEnabled(on) {
  packPref = !!on;
  try { localStorage.setItem(PACK_LS_KEY, packPref ? '1' : '0'); } catch {}
  if (!packPref) cancelSpeech();
}

const PACK_URL = new URL('../assets/voices/', import.meta.url);
let _pack = null;   // Promise of { build, files: Set of names (first 16 characters) } or null
function pack() {
  _pack = _pack || fetch(new URL('index.json', PACK_URL), { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => (j && Array.isArray(j.files) ? { build: j.build || '', files: new Set(j.files) } : null))
    .catch(() => null);
  return _pack;
}
if (packPref && enabled && typeof fetch === 'function') pack();   // ready for the first line

// SHA-256 as hex. crypto.subtle only exists on https and localhost, and the game is
// also played on plain http in the home network.
const SHA_K = [], SHA_H = [];
for (let n = 2; SHA_K.length < 64; n++) {
  let prime = true;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) { prime = false; break; }
  if (!prime) continue;
  const frac = (x) => Math.floor((x - Math.floor(x)) * 4294967296);
  if (SHA_H.length < 8) SHA_H.push(frac(Math.sqrt(n)));
  SHA_K.push(frac(Math.cbrt(n)));
}
export function sha256Hex(text) {
  const src = new TextEncoder().encode(text);
  const len = ((src.length + 8) >> 6 << 6) + 64;
  const buf = new Uint8Array(len);
  buf.set(src); buf[src.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(len - 4, src.length * 8);
  const h = SHA_H.slice(), w = new Uint32Array(64);
  const rot = (x, n) => (x >>> n) | (x << (32 - n));
  for (let at = 0; at < len; at += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(at + i * 4);
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15], b = w[i - 2];
      w[i] = w[i - 16] + w[i - 7] + (rot(a, 7) ^ rot(a, 18) ^ (a >>> 3)) + (rot(b, 17) ^ rot(b, 19) ^ (b >>> 10));
    }
    const v = h.slice();
    for (let i = 0; i < 64; i++) {
      const t1 = (v[7] + (rot(v[4], 6) ^ rot(v[4], 11) ^ rot(v[4], 25)) + ((v[4] & v[5]) ^ (~v[4] & v[6])) + SHA_K[i] + w[i]) | 0;
      const t2 = ((rot(v[0], 2) ^ rot(v[0], 13) ^ rot(v[0], 22)) + ((v[0] & v[1]) ^ (v[0] & v[2]) ^ (v[1] & v[2]))) | 0;
      v.pop(); v.unshift((t1 + t2) | 0); v[4] = (v[4] + t1) | 0;
    }
    for (let i = 0; i < 8; i++) h[i] = (h[i] + v[i]) | 0;
  }
  return h.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
}

// The address of a line's recording, or null: the opening film plays its own sound in
// time with the music, and has no other voice for a line that is not recorded.
export async function recordingUrl(text, opts = {}) {
  if (!enabled || !packPref || !audioAllowsVoice()) return null;
  const p = await pack(), name = sha256Hex(castVoice(opts).voice + '\n' + cleanForSpeech(text));
  return p?.files.has(name.slice(0, 16)) ? new URL(`${name}.mp3?v=${p.build}`, PACK_URL).href : null;
}

function playAudio(url, opts, token, onFail) {
  const a = new Audio(url);
  a.volume = effectiveVoiceVolume() * (opts.whisper ? 0.75 : 1.0);
  _lineAudio = a;
  a.addEventListener('error', () => { if (token === _speakToken) onFail(); }, { once: true });
  // The music steps back while the line plays (AudioManager.duckForVoice).
  a.addEventListener('playing', () => { if (_lineAudio === a) audio.duckForVoice(true); });
  a.addEventListener('ended', () => { if (_lineAudio === a) audio.duckForVoice(false); });
  a.play().catch(() => { /* autoplay/interrupt: ignore; a broken file fires 'error' */ });
  return a;
}

async function speakRecorded(spoken, opts, token) {
  const { voice } = castVoice(opts);
  const stale = () => token !== _speakToken || !enabled || !audioAllowsVoice();
  // recordedOnly: this line has its recording or stays silent (no voice service, no browser voice).
  const local = () => { if (token === _speakToken && !opts.recordedOnly) speakLocal(spoken, opts); };
  try {
    const p = await pack();
    if (stale()) return;                          // a newer line started, or muted
    const name = sha256Hex(voice + '\n' + spoken);
    if (p?.files.has(name.slice(0, 16))) { playAudio(new URL(`${name}.mp3?v=${p.build}`, PACK_URL).href, opts, token, local); return; }
    if (opts.recordedOnly) return;
    if (serverHasNoVoices) { local(); return; }
    const r = await fetch('/tts', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: spoken, voice }),
    });
    if (r.status === 503) serverHasNoVoices = true;
    if (r.status !== 200) { local(); return; }    // 204 = this server can't make one
    const url = URL.createObjectURL(await r.blob());
    if (stale()) { URL.revokeObjectURL(url); return; }
    playAudio(url, opts, token, local).addEventListener('ended', () => URL.revokeObjectURL(url));
  } catch { local(); }
}

function cancelSpeech() {
  try { window.speechSynthesis?.cancel(); } catch {}
  try { if (_lineAudio) { _lineAudio.pause(); _lineAudio = null; } } catch {}
  audio.duckForVoice(false);
}

// True if the dedicated TTS flag is on AND the AudioManager 'voice'
// channel (and master) aren't muted — so the existing Voice mute in the
// settings panel also silences TTS.
function audioAllowsVoice() {
  try {
    const prefs = audio.getPrefs();
    if (!prefs) return true;
    if (prefs.masterMute) return false;
    const ch = prefs.channels?.voice;
    if (ch && ch.mute) return false;
  } catch {}
  return true;
}

// TTS goes through the browser's SpeechSynthesis, NOT the Web Audio
// graph, so the Voice channel's GAIN node can't touch it. Mirror that
// slider onto the utterance.volume instead: effective = master × voice.
// This is what makes the Voice dial actually change spoken-line loudness.
function effectiveVoiceVolume() {
  try {
    const prefs = audio.getPrefs();
    if (!prefs) return 0.95;
    const master = (typeof prefs.master === 'number') ? prefs.master : 0.85;
    const ch = prefs.channels?.voice;
    const chVol = (ch && typeof ch.volume === 'number') ? ch.volume : 0.8;
    return Math.max(0, Math.min(1, master * chVol));
  } catch { return 0.95; }
}

// Simple string hash → small int, for per-character voice variety.
function hashSeed(s) {
  let h = 2166136261;
  for (let i = 0; i < (s || '').length; i++) {
    h ^= s.charCodeAt(i);
    h = (h * 16777619) >>> 0;
  }
  return h;
}

// ─── Public: speak one line ──────────────────────────────────────────────────
// opts: { pitch, whisper, gender:'male'|'female', lang:'en-GB'|…, id:String }
// The recording first, the browser's own voices if there is none (see the top).
export function speakLine(text, opts = {}) {
  if (!enabled) return;
  try {
    if (!audioAllowsVoice()) return;
    const spoken = cleanForSpeech(text);
    if (!spoken) return;
    opts = { ...opts, gender: castVoice(opts).gender };   // the cast knows better than the 3D model's name
    // scripts/tts/build-voice-pack.mjs collects every line this way. `say` is the same
    // line with what only the recording needs: the pauses of the stage cues and of
    // paragraphs ("{}"), and the quote marks around a title.
    if (window.__voiceTap) {
      const written = String(window.StoryCues?.cued(text) ?? text).replace(/\{(pause|watch)[^}]*\}|\n\s*\n/g, ' {} ').replace(/\{\w[^}]*\}/g, ' ');
      window.__voiceTap({ voice: castVoice(opts).voice, text: spoken, say: cleanForSpeech(written, true), id: opts.id || '' });
      return;
    }

    // New line → bump the token and stop anything still playing so rapid
    // line changes / skipping the typewriter don't stack overlapping speech.
    const token = ++_speakToken;
    cancelSpeech();

    if (packPref && typeof fetch === 'function' && typeof Audio !== 'undefined') { speakRecorded(spoken, opts, token); return; }
    if (!opts.recordedOnly) speakLocal(spoken, opts);
  } catch {
    // Voice must never break dialogue.
  }
}

// The browser's own voices.
function speakLocal(spoken, opts = {}) {
  try {
    const synth = window.speechSynthesis;
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return;
    if (!enabled || !audioAllowsVoice()) return;

    // Lazily ensure we have the latest voice list.
    if (!cachedVoices.length) refreshVoices();

    const blipPitch = (typeof opts.pitch === 'number' && isFinite(opts.pitch)) ? opts.pitch : 1.0;

    const u = new SpeechSynthesisUtterance(spoken);

    const { voice: v, matchedGender, quality } = pickVoice({
      pitch: blipPitch,
      gender: opts.gender || null,
      lang: opts.lang || null,
      seed: hashSeed(opts.id || ''),
    });
    if (v) { u.voice = v; if (v.lang) u.lang = v.lang; }

    // Pitch strategy — pitch-shifting is the #1 cause of "robotic", so do as
    // little of it as we can get away with:
    //  • Right-gender voice found → keep pitch essentially natural (tiny bias).
    //  • No gender match but the voice is high quality (neural/network) →
    //    only a GENTLE shift; these voices stay natural through ±0.15.
    //  • No gender match AND a low-quality local voice → last-resort stronger
    //    shift so a male at least reads male (accept some artificiality).
    if (opts.child) {
      // No on-device child voices exist — raise pitch decisively so the local
      // fallback at least reads as a young girl rather than a grown woman.
      u.pitch = quality >= 4 ? 1.5 : 1.7;
    } else if (opts.gender && !matchedGender) {
      const gentle = quality >= 4; // neural / network voice tolerates less shift
      if (opts.gender === 'male')   u.pitch = gentle ? 0.82 : 0.6;
      else                          u.pitch = gentle ? 1.18 : 1.32;
    } else {
      const genderBias = opts.gender === 'female' ? 0.05 : (opts.gender === 'male' ? -0.05 : 0);
      u.pitch = Math.max(0.85, Math.min(1.15, 1.0 + genderBias));
    }
    // Slight per-character rate variation so same-voice characters differ.
    const rateJitter = (((hashSeed(opts.id || '') % 14)) - 7) / 100; // -0.07..+0.06
    const baseRate = (opts.whisper ? 0.94 : 1.0) + (opts.child ? 0.06 : 0);
    u.rate = Math.max(0.9, Math.min(1.12, baseRate + rateJitter));
    // Follow the Voice slider (× master). Whisper lines a touch quieter.
    u.volume = effectiveVoiceVolume() * (opts.whisper ? 0.75 : 1.0);

    u.onstart = () => audio.duckForVoice(true);
    // A cancelled line ends after the next one has started: only the current one counts.
    const token = _speakToken;
    u.onend = u.onerror = () => { if (token === _speakToken) audio.duckForVoice(false); };
    synth.speak(u);
  } catch {
    // SpeechSynthesis must never break dialogue.
  }
}

// Allow callers (e.g. dialogue teardown) to silence speech.
export function stopVoice() { cancelSpeech(); }
