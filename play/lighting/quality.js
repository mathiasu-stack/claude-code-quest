// Graphics quality tier — deliberately NOT the same question as isMobile().
//
// The engine always had a "reduced" tier (smaller bloom targets, no grain, no
// spot shadows, no dust motes, fewer skyline blocks), but every one of those
// switches hung off isMobile(). A locked-down work laptop with an integrated
// GPU reads as a desktop by that test, so it got the full treatment: device
// pixel ratio up to 2 (four times the fragments of a 1x buffer), MSAA, a
// full-resolution bloom chain, soft shadows and every accent light. That
// machine is exactly the one that cannot afford any of it.
//
// So: isMobile() keeps answering "is this a touch device" (it drives input and
// layout), and isLowGraphics() answers "should we spend GPU here". They agree
// on phones and diverge precisely where it matters.
//
// Modes, stored in localStorage under `ccq_graphics`:
//   'auto' (default) — low on touch devices, and low if the runtime sampler
//                      below decides the machine can't hold a playable rate
//   'high'           — force the full pipeline
//   'low'            — force the cheap pipeline
//
// Progress lives in localStorage keyed by origin+port, and so does this, which
// is why the offline launcher pins a fixed port: a player who turns graphics
// down keeps that setting the next time they launch.

import { isMobile } from './mobile.js';

const KEY = 'ccq_graphics';
const VALID = new Set(['auto', 'high', 'low']);

// What the sampler decided, in stages (0 = nothing wrong). Kept for this tab only:
// a machine that was busy once shouldn't be branded slow forever, but a reload in
// the same sitting starts where it left off instead of stuttering again.
//   desktop   1 fewer pixels   2 + the sun's shadows stand still   3 Low   4 Low + coarse
//   touch     1..3 fewer pixels (TOUCH_RATIOS)                     4 Low   5 Low + coarse
const STAGE_KEY = 'ccq_auto_stage';
let _stage = 0;
let _autoLow = false;
const lowStage = () => (isMobile() ? 4 : 3);
const COARSE = 0.7;   // pixels per CSS pixel when even Low is too slow (no working graphics card)
function setStage(n, keep = true) {
  _stage = Math.min(n, lowStage() + 1);
  _autoLow = _stage >= lowStage();
  if (keep) try { if (_stage) sessionStorage.setItem(STAGE_KEY, String(_stage)); else sessionStorage.removeItem(STAGE_KEY); } catch {}
}
try { const n = +sessionStorage.getItem(STAGE_KEY); if (n > 0) setStage(n, false); } catch {}

let _mode = null;   // asked many times a frame: read from storage once per visit
export function getGraphicsMode() {
  if (_mode) return _mode;
  let v = null;
  try { v = localStorage.getItem(KEY); } catch {}
  return (_mode = VALID.has(v) ? v : 'auto');
}

export function setGraphicsMode(mode) {
  if (!VALID.has(mode)) return;
  _mode = mode;
  try { localStorage.setItem(KEY, mode); } catch {}
  // An explicit choice retires the sampler's verdict in both directions:
  // picking High after an auto-downgrade must actually restore quality.
  if (mode !== 'auto') setStage(0);
}

export function isLowGraphics() {
  const mode = getGraphicsMode();
  if (mode === 'low') return true;
  if (mode === 'high') return false;
  return isMobile() || _autoLow;
}

// True only when 'auto' resolved to low *because of the sampler* — used to
// explain the downgrade to the player rather than leaving them wondering why
// the office lost its bloom.
export function isAutoDowngraded() {
  return getGraphicsMode() === 'auto' && _autoLow;
}
// 0 while nothing was turned down; see the stages above.
export const autoStage = () => (getGraphicsMode() === 'auto' ? _stage : 0);
// The sun's shadow map stays as last drawn (furniture keeps its shadow, people
// lose theirs): no second drawing of the room, and no shader to rebuild.
export const shadowsFrozen = () => !isMobile() && autoStage() >= 2;

const TOUCH_RATIOS = [2, 1.6, 1.25, 1];

// Smooth edges. Desktop: with the full pipeline, and when a player picks Low by hand:
// drawn straight to the screen at one pixel per pixel it costs little, and without it
// every face in a conversation had ragged hair. Not when the machine was found too
// slow. Touch: unless the player or the
// hardware probe chose low; the tile-based GPUs of phones do it almost for free.
export function wantsAntialias() {
  return !isLowGraphics() || (isMobile() ? getGraphicsMode() !== 'low' && !_autoLow : getGraphicsMode() === 'low');
}

// Pixel ratio is the single biggest lever: at DPR 2 the renderer fills four
// fragments for every one at DPR 1, and a weak GPU feels that before it feels
// any amount of geometry. Supersedes the copy in mobile.js.
export function effectivePixelRatio() {
  const dpr = window.devicePixelRatio || 1;
  if (autoStage() > lowStage()) return COARSE;
  // Touch screens are held close and have two or three pixels per CSS pixel:
  // 1.25 looked like stairs. Start at 2 and let the sampler below step it down
  // on a phone that drops frames. 'low' stays at the cheap setting.
  if (isMobile()) {
    const mode = getGraphicsMode();
    if (mode === 'low') return Math.min(1.25, dpr);
    return Math.min(TOUCH_RATIOS[mode === 'auto' ? Math.min(_stage, 3) : 0], dpr);
  }
  return isLowGraphics() || autoStage() >= 1 ? 1 : Math.min(2, dpr);
}

// ── up-front hardware probe ─────────────────────────────────────────────────
// The sampler below only reaches a verdict after several seconds of bad
// frames, which means a struggling machine still gets a bad first impression.
// Some hardware can be recognised before the first frame is drawn, so this
// runs once at start-up and pre-seeds the verdict.
//
// The signal that matters most on a locked-down work laptop is a software
// renderer: with no usable GPU driver, browsers fall back to SwiftShader or
// Microsoft's Basic Render Driver and rasterise on the CPU. That is not a
// "slightly slow GPU", it is no GPU at all, and no amount of tuning makes the
// full pipeline viable there.
//
// Deliberately narrow. It only ever downgrades, never upgrades, and anything
// it can't positively identify is left to the sampler — guessing that a GPU
// is weak from its name is how you end up degrading hardware that was fine.
const SOFTWARE_RENDERER = /swiftshader|basic render|llvmpipe|softpipe|software|microsoft basic/i;

export function probeHardware() {
  if (getGraphicsMode() !== 'auto' || _autoLow) return null;
  const giveUp = (more = 0) => setStage(lowStage() + more, false);
  let canvas = null;
  let gl = null;
  try {
    canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      // No WebGL at all — the caller has bigger problems, but low is right.
      giveUp();
      return 'no-webgl';
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const name = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '') : '';
    if (name && SOFTWARE_RENDERER.test(name)) {
      giveUp(1);
      return `software-renderer:${name}`;
    }
    // A machine reporting very few logical cores is usually a thin client or
    // a heavily restricted VM; paired with no dedicated GPU it will struggle.
    const cores = navigator.hardwareConcurrency;
    if (typeof cores === 'number' && cores > 0 && cores <= 2) {
      giveUp();
      return `low-core-count:${cores}`;
    }
    return null;
  } catch {
    return null;   // never let a probe failure decide anything
  } finally {
    // Release the probe context immediately; browsers cap how many a page may
    // hold, and the real renderer needs one.
    try { gl?.getExtension('WEBGL_lose_context')?.loseContext(); } catch {}
    canvas = null;
  }
}

// ── runtime sampler ─────────────────────────────────────────────────────────
// Most people on a constrained laptop will never open a settings panel, so
// 'auto' has to notice for them. It looks at the time BETWEEN frames, never at
// the time our own code took: WebGL calls return before the graphics card has
// done the work, so a slow card shows nowhere else.
//   • the first seconds don't count (shaders, models, textures), nor does a
//     frame in which a model arrived, a hidden tab, or a floor being built
//   • the verdict is the average over WINDOW_MS of played time, not over a number
//     of frames, so a card at one frame a second is found out as fast as one at
//     twenty. When one long frame fills most of a window, the next window has to
//     agree: a single spike weighs nothing
//   • when our own logic (not the drawing) takes a good part of the time, the processor
//     is the slow one: fewer pixels would only blur the picture, so those steps are skipped
//   • one step down at a time, then a pause to see whether that was enough; far
//     too slow goes to Low at once. It never steps up by itself: a tier that
//     flickers is more distracting than either tier
const WARMUP_MS = 4000;
const WINDOW_MS = 3000;
const SETTLE_MS = 2000;     // after a step
const BAD_MS = 40;          // slower than 25 fps. 30 fps is fine: a phone's battery saver
const AWFUL_MS = 110;
const OWN_MS = 8;           // our logic takes 1 to 3 ms a frame on a normal processor, 20 on one 8 times slower
const PAUSE_MS = 10000;     // nobody draws this slowly: the machine slept

let _last = 0, _from = 0, _quietUntil = 0, _played = 0, _hold = 0;
let _count = 0, _worst = 0, _own = 0, _doubt = false;
let _hidden = false;
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { _hidden = true; });

// A colleague or a piece of furniture that arrives while you play costs a slow
// frame (decoding, upload). That says nothing about the machine.
export function noteLoadHitch(nowMs = performance.now()) { _quietUntil = Math.max(_quietUntil, nowMs + 250); }
// While a floor is being built behind the loading card (nested calls count).
export function holdSampler(on) { _hold = Math.max(0, _hold + (on ? 1 : -1)); _last = 0; if (!on) noteLoadHitch(performance.now() + 750); }

// Called once a frame with the time the frame started and what the game's own logic
// took in it (ms, without drawing). Returns the stage it went
// down to, on the frame of the verdict, and 0 on every other frame.
export function noteFrame(nowMs, ownMs = 0) {
  const gap = nowMs - _last, first = !_last;
  _last = nowMs;
  if (_stage > lowStage() || getGraphicsMode() !== 'auto') return 0;
  if (!_from) _from = nowMs + WARMUP_MS;
  if (_hidden || document.hidden) { _hidden = document.hidden; return 0; }
  if (first || _hold || gap > PAUSE_MS || nowMs < _from || nowMs - gap < _quietUntil) return 0;
  _count++; _own += ownMs; _played += gap; _worst = Math.max(_worst, gap);
  if (_played < WINDOW_MS || _count < 2) return 0;
  const avg = _played / _count, spike = _worst > _played / 2, processor = _own > _count * OWN_MS;
  _count = _played = _worst = _own = 0;
  if (avg <= BAD_MS) { _doubt = false; return 0; }
  if (spike && !_doubt) { _doubt = true; return 0; }
  _doubt = false;
  if (processor) {
    if (_autoLow) return 0;
    setStage(isMobile() || _stage >= 2 || avg > AWFUL_MS ? lowStage() : 2);
    _from = nowMs + SETTLE_MS;
    return _stage;
  }
  const was = effectivePixelRatio();
  setStage(avg > AWFUL_MS && !_autoLow ? (isMobile() ? _stage + 2 : 3) : _stage + 1);
  // Skip notches this screen never had (one pixel per CSS pixel).
  while (_stage <= (isMobile() ? 3 : 1) && effectivePixelRatio() >= was) setStage(_stage + 1);
  _from = nowMs + SETTLE_MS;
  return _stage;
}

// Let a fresh session re-measure (stop() calls this). What was already turned
// down stays down: the room would only stutter again.
export function resetSampler() {
  _last = _from = _quietUntil = _played = _hold = _count = _worst = _own = 0;
  _doubt = false;
  _mode = null;
}
