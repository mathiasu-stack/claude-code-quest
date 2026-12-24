// controls.js: which key does what, and which input the player is really using.
//
// One table of actions. Each has one main key the player can change (⚙ →
// Controls, kept in localStorage `ccq_controls`) plus fixed extra keys that
// always work (the arrow keys to walk, Enter to talk), so a bad choice can never
// lock anyone out. play.js asks `held(keys, 'forward')` or `isKey(e, 'talk')` and
// never names a key itself.
//
// The input in use (keys or touch) is read from real events, not from the screen
// size: a touch laptop shows the joystick only while it is touched. It is
// written to <body data-ccq-input="keys|touch">; hud.js styles follow it.

const LS_KEY = 'ccq_controls';

export const ACTIONS = [
  { id: 'forward',   label: 'Walk forward',  key: 'w',     also: ['arrowup'] },
  { id: 'back',      label: 'Walk back',     key: 's',     also: ['arrowdown'] },
  { id: 'left',      label: 'Step left',     key: 'a',     also: ['arrowleft'] },
  { id: 'right',     label: 'Step right',    key: 'd',     also: ['arrowright'] },
  { id: 'run',       label: 'Run (hold)',    key: 'shift', also: [] },
  { id: 'talk',      label: 'Talk or use',   key: 'e',     also: ['enter'] },
  { id: 'turnLeft',  label: 'Turn the view left',  key: 'q', also: [] },
  { id: 'turnRight', label: 'Turn the view right', key: 'r', also: [] },
  { id: 'jump',      label: 'Jump',          key: ' ',     also: [] },
];
const BY_ID = Object.fromEntries(ACTIONS.map((a) => [a.id, a]));
// Keys that already mean something fixed, here or in the browser.
const TAKEN = new Set(['escape', 'tab', 'enter', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright',
  'meta', 'os', 'contextmenu', 'capslock', 'dead', 'unidentified', 'process']);

const bound = Object.fromEntries(ACTIONS.map((a) => [a.id, a.key]));
try {
  const saved = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
  for (const a of ACTIONS) if (typeof saved[a.id] === 'string' && saved[a.id] && !TAKEN.has(saved[a.id])) bound[a.id] = saved[a.id];
} catch {}
const listeners = new Set();
function changed() {
  try { localStorage.setItem(LS_KEY, JSON.stringify(bound)); } catch {}
  for (const fn of listeners) { try { fn(); } catch {} }
}

// Keys are known by their place on the keyboard, not by the letter printed there:
// the four keys where W A S D sit on a QWERTY board walk on a French one too
// (there they say Z Q S D). `token` is the QWERTY letter of that place.
export function keyToken(e) {
  const m = /^(?:Key([A-Z])|Digit([0-9]))$/.exec(e.code || '');
  return m ? (m[1] || m[2]).toLowerCase() : String(e.key || '').toLowerCase();
}
// What is printed on those keys here: from the browser where it can tell, and
// from every key pressed.
const printed = {};
navigator.keyboard?.getLayoutMap?.().then((map) => {
  for (const [code, label] of map) { const t = keyToken({ code, key: '' }); if (t) printed[t] = label.toLowerCase(); }
  for (const fn of listeners) { try { fn(); } catch {} }
}).catch(() => {});
window.addEventListener('keydown', (e) => {
  const t = /^Key[A-Z]$/.test(e.code || '') && !e.ctrlKey && !e.altKey && !e.metaKey && String(e.key || '').length === 1 ? keyToken(e) : '';
  if (!t || printed[t] === e.key.toLowerCase()) return;
  const known = printed[t] || t;
  printed[t] = e.key.toLowerCase();
  if (known !== printed[t]) for (const fn of listeners) { try { fn(); } catch {} }
}, true);

// keys: play.js's { 'w': true } map of keys held down.
export function held(keys, id) {
  return !!keys[bound[id]] || BY_ID[id].also.some((k) => keys[k]);
}
export function isKey(e, id) {
  const k = keyToken(e);
  return k === bound[id] || BY_ID[id].also.includes(k);
}
export function keyLabel(id) {
  const k = printed[bound[id]] || bound[id];
  const names = { ' ': 'Space', shift: 'Shift', control: 'Ctrl', alt: 'Alt', backspace: 'Backspace', delete: 'Delete' };
  return names[k] || (k.length === 1 ? k.toUpperCase() : k[0].toUpperCase() + k.slice(1));
}
// Gives `id` the key; an action that had it takes the old key in exchange.
// Returns '' or a sentence saying why not.
export function setKey(id, key) {
  const k = String(key || '').toLowerCase();
  if (!k || TAKEN.has(k)) return 'That key is already used by the game or the browser. Try another one.';
  const other = ACTIONS.find((a) => a.id !== id && bound[a.id] === k);
  if (other) bound[other.id] = bound[id];
  bound[id] = k;
  changed();
  return other ? `“${other.label}” now uses ${keyLabel(other.id)}.` : '';
}
export function resetKeys() {
  for (const a of ACTIONS) bound[a.id] = a.key;
  changed();
}
export function onControlsChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

// ─── The input in use ────────────────────────────────────────────────────────
let mode = null;
function firstGuess() {
  return window.matchMedia?.('(hover: none) and (pointer: coarse)').matches ? 'touch' : 'keys';
}
function setMode(m) {
  if (m === mode && document.body.dataset.ccqInput === m) return;
  mode = m;
  document.body.dataset.ccqInput = m;
  for (const fn of listeners) { try { fn(); } catch {} }
}
export function inputMode() { return mode || firstGuess(); }

let tracking = false;
export function trackInput() {
  setMode(mode || firstGuess());
  if (tracking) return;
  tracking = true;
  const pointer = (e) => {
    if (e.pointerType === 'touch') setMode('touch');
    else if (e.pointerType === 'mouse' && (e.type === 'pointerdown' || Math.hypot(e.movementX || 0, e.movementY || 0) > 2)) setMode('keys');
  };
  window.addEventListener('pointerdown', pointer, { capture: true, passive: true });
  window.addEventListener('pointermove', pointer, { capture: true, passive: true });
  window.addEventListener('keydown', (e) => {
    // A phone's on-screen keyboard also sends keydown, while typing in a field.
    if (e.isTrusted && e.key && !typingIn(e.target) && ACTIONS.some((a) => isKey(e, a.id))) setMode('keys');
  }, { capture: true, passive: true });
}

// True while the key press belongs to a form field, not to the game.
export function typingIn(target) {
  return !!target?.closest?.('input, textarea, select, [contenteditable=""], [contenteditable="true"]');
}

// ─── Words on screen ─────────────────────────────────────────────────────────
// Prompt texts are written for the standard key ("Press E to read the book").
export function promptWords(text) {
  const t = String(text || '').replace(/\s+—\s+(?=press E)/i, ': ').replace(/(press E)\s+—\s+/i, '$1: ');
  const touch = inputMode() === 'touch';
  return t.replace(/\b(P|p)ress E\b/g, (_, p) => (touch ? (p === 'P' ? 'Tap Talk' : 'tap Talk') : `${p}ress ${keyLabel('talk')}`));
}
export function helpWords() {
  const wasd = ['forward', 'left', 'back', 'right'].map(keyLabel);
  const walk = wasd.every((k) => k.length === 1) ? wasd.join('') : wasd.join(' ');
  return `Arrow keys or ${walk}: walk · ${keyLabel('run')}: run · ${keyLabel('talk')}: talk · Or click where you want to go · Drag the mouse, or ${keyLabel('turnLeft')} / ${keyLabel('turnRight')}: look around`;
}

// ─── The Controls page ───────────────────────────────────────────────────────
let pageEl = null, waiting = null, backTo = null;
export function isControlsOpen() { return !!pageEl; }
export function closeControls() {
  if (!pageEl) return;
  window.removeEventListener('keydown', catchKey, true);
  pageEl.remove();
  pageEl = null; waiting = null;
  try { backTo?.focus?.(); } catch {}
}
function catchKey(e) {
  e.stopPropagation();   // nothing on this page may walk, jump or talk
  if (waiting) {
    e.preventDefault();
    const id = waiting;
    waiting = null;
    paint(e.key === 'Escape' ? 'Nothing changed.' : (setKey(id, keyToken(e)) || 'Saved.'), id);
  } else if (e.key === 'Escape') { e.preventDefault(); closeControls(); }
}
function paint(note = '', focusId = null) {
  const list = pageEl.querySelector('[data-list]');
  list.innerHTML = '';
  for (const a of ACTIONS) {
    const row = document.createElement('div');
    row.className = 'ctl-row';
    const name = document.createElement('span');
    name.textContent = a.label;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ctl-key' + (waiting === a.id ? ' waiting' : '');
    b.textContent = waiting === a.id ? 'Press a key…' : keyLabel(a.id);
    b.setAttribute('aria-label', `${a.label}: ${keyLabel(a.id)}. Change key`);
    b.addEventListener('click', () => { waiting = a.id; paint('', a.id); });
    row.append(name, b);
    list.appendChild(row);
    if (a.id === focusId) b.focus();
  }
  pageEl.querySelector('[data-note]').textContent = note;
}
export function openControls(parent) {
  if (pageEl) return;
  backTo = document.activeElement;
  pageEl = document.createElement('div');
  // On a phone the touch help comes first and the keys wait behind a fold.
  const touch = inputMode() === 'touch';
  pageEl.className = 'play-controls-page' + (touch ? ' for-touch' : '');
  const keysHtml = `
      <p>Click a key to change it. The arrow keys always walk, Enter always talks and Esc closes any window.</p>
      <div data-list></div>
      <p class="ctl-note" data-note role="status"></p>
      <h3>Mouse or trackpad</h3>
      <p><b>Walk:</b> click a spot on the floor. A double click runs there.<br><b>Talk or use:</b> click a colleague, a station, a computer or the elevator. You walk there by yourself.<br><b>Look around:</b> hold the button and drag. <b>Closer or further away:</b> scroll.</p>
      <h3>Windows</h3>
      <p>Esc, or the Back button of the browser, closes the window on top. Tab goes from button to button. Look speed and “Reduce motion” are in Settings.</p>`;
  const touchHtml = touch ? `
      <ul class="ctl-touch">
        <li><b>Walk:</b> put your left thumb on the lower left of the screen and push.</li>
        <li><b>Run:</b> push to the edge of the circle.</li>
        <li><b>Look around:</b> swipe anywhere else.</li>
        <li><b>Closer or further away:</b> pinch with two fingers.</li>
        <li><b>View gone wrong?</b> Tap Reset view.</li>
        <li><b>Talk or use:</b> stand next to someone or something and tap Talk.</li>
        <li><b>Jump:</b> the button with the arrow.</li>
      </ul>` : `
      <h3>Phone or tablet</h3>
      <p>Left circle: walk. Push it to the edge to run. Swipe to look around, pinch to zoom, and tap Talk next to a colleague.</p>`;
  pageEl.innerHTML = `
    <div class="ctl-card" role="dialog" aria-modal="true" aria-label="Controls">
      <h2>Controls</h2>
      ${touch ? `${touchHtml}<details class="ctl-keys"><summary>Using a keyboard or mouse</summary>${keysHtml}</details>` : keysHtml + touchHtml}
      <div class="ctl-actions">
        <button type="button" class="btn-secondary" data-reset>Use the standard keys</button>
        <button type="button" class="btn-primary" data-close>Done</button>
      </div>
    </div>`;
  (parent || document.body).appendChild(pageEl);
  pageEl.addEventListener('click', (e) => { if (e.target === pageEl) closeControls(); });
  pageEl.querySelector('[data-reset]').addEventListener('click', () => { waiting = null; resetKeys(); paint('Standard keys are back.'); });
  pageEl.querySelector('[data-close]').addEventListener('click', closeControls);
  window.addEventListener('keydown', catchKey, true);
  paint();
  pageEl.querySelector(touch ? '[data-close]' : '.ctl-key').focus();
}
