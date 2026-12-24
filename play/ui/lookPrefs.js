// lookPrefs.js: how fast the view turns, and which way up is up (⚙ → View).
// One small table for touch and mouse alike, kept in localStorage `ccq_look`.
//   speed   0.4 to 2; 1 is the game's own speed
//   invert  swipe or drag down looks up instead of down
const KEY = 'ccq_look';
const prefs = { speed: 1, invert: false };
try {
  const s = JSON.parse(localStorage.getItem(KEY) || '{}');
  if (s.speed >= 0.4 && s.speed <= 2) prefs.speed = s.speed;
  prefs.invert = !!s.invert;
} catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch {} };

export const lookSpeed = () => prefs.speed;
export const lookInverted = () => prefs.invert;
export function setLookSpeed(v) { prefs.speed = Math.min(2, Math.max(0.4, Number(v) || 1)); save(); }
export function setLookInverted(on) { prefs.invert = !!on; save(); }

// play.js answers this: camera back behind the player at the usual height.
export function resetView() { window.dispatchEvent(new Event('ccq-reset-view')); }
