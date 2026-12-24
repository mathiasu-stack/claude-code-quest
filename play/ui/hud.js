// hud.js: layout and accessibility of what is drawn over the 3D view.
//
//  - CSS that depends on the input in use (<body data-ccq-input>, controls.js)
//    and on narrow or low screens. Scoped to .play-view and injected here, so
//    style.css keeps the base look.
//  - The canvas label, and two aria-live regions that repeat for a screen reader
//    what is drawn or typed: the spoken lines, and where to go / who to talk to.
//  - Dialogue cards get role="dialog", a name and the keyboard focus.

const CSS = `
.play-view .play-joystick, .play-view .play-jump-btn { display: none; }
.play-view .play-interact-btn, .play-view .play-interact-btn.visible { display: none; }
body[data-ccq-input="touch"] .play-view .play-joystick,
body[data-ccq-input="touch"] .play-view .play-jump-btn,
body[data-ccq-input="touch"] .play-view .play-interact-btn.visible { display: block; }
.play-view .play-help { display: block; font-family: inherit; font-size: 12.5px; line-height: 1.5; max-width: min(540px, 44vw); color: #e6ecf2; }
body[data-ccq-input="touch"] .play-view .play-help { display: none; }
.play-view .play-canvas-host canvas { cursor: grab; }
.play-view .play-canvas-host canvas.looking { cursor: grabbing; }
.play-view .play-prompt { bottom: 72px; }

/* The compass arrow has a head and a tail, so its tip is clear at every angle. */
.play-view .play-compass-arrow { width: 30px; height: 38px; clip-path: polygon(50% 0%, 100% 47%, 69% 47%, 69% 100%, 31% 100%, 31% 47%, 0% 47%); }
.play-view .play-compass-dial { width: 58px; height: 58px; }
.play-view .play-compass.behind .play-compass-dial { border-color: #fff; box-shadow: 0 0 0 3px rgba(255,193,7,0.75), inset 0 0 10px rgba(0,0,0,0.5); }

/* The second compass: somebody who wants to talk (rose), or the optional chapter (teal). */
.play-view .play-compass2 { position: absolute; top: 108px; left: 50%; transform: translateX(-50%); z-index: 11; display: flex; align-items: center; gap: 7px; padding: 3px 12px 3px 4px; border-radius: 999px; background: rgba(38,17,34,0.92); border: 1.5px solid #ff8fb1; color: #ffd3e0; font-size: 12px; font-weight: 700; line-height: 1.3; pointer-events: none; opacity: 0; visibility: hidden; transition: opacity 0.25s ease; max-width: calc(100vw - 24px); }
.play-view .play-compass2.visible { opacity: 1; visibility: visible; }
.play-view .play-compass2-dial { flex: none; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: rgba(255,143,177,0.2); }
.play-view .play-compass2-arrow { width: 13px; height: 18px; background: #ff8fb1; clip-path: polygon(50% 0%, 100% 47%, 69% 47%, 69% 100%, 31% 100%, 31% 47%, 0% 47%); }
.play-view .play-compass2.side { background: rgba(10,34,40,0.92); border-color: #5fd0c5; color: #c9f3ee; }
.play-view .play-compass2.side .play-compass2-dial { background: rgba(95,208,197,0.2); }
.play-view .play-compass2.side .play-compass2-arrow { background: #5fd0c5; }
.play-view:has(.play-compass2.visible) .play-toast.play-toast { top: 150px; }

/* No HUD text under 12 px. */
.play-view .play-compass-label, .play-view .play-kdq-badge, .play-view .elev-badge-line, .play-view .intro-eyebrow { font-size: 12px; }
.play-view .play-normalcy .normalcy-label { font-size: 12px; letter-spacing: 0.03em; }
.play-view .play-audio-panel .aud-note, .play-view .play-audio-panel .aud-credits,
.play-view .play-audio-panel .aud-choice-btn { font-size: 12px; }
.play-view .play-kdq-badge { top: 148px; }
.play-view .play-toast:not(.play-toast-hint):not(.play-promotion-toast) { top: 116px; }
.play-view .play-promotion-toast { top: 112px; }
.play-view .play-audio-panel { max-height: calc(100% - 72px); overflow-y: auto; z-index: 26; }
.play-view .dlg-card { max-height: calc(100vh - 40px); max-height: calc(100dvh - 40px); overflow-y: auto; outline: none; }
.play-view .play-elevator-modal .elev-panel { max-height: calc(100% - 24px); overflow-y: auto; }
.play-view .intro-card { max-height: calc(100% - 16px); overflow-y: auto; }
.play-view .intro-card .intro-need { font-size: 13px; border-left: 3px solid var(--gold); padding: 8px 12px; background: rgba(217,180,91,0.12); }

/* Phone held upright: one row for the buttons, the compass under it, then the pills. */
@media (max-width: 700px) {
  .play-view .play-back-btn { top: 12px; left: 12px; padding: 9px 12px; }
  .play-view .play-audio-gear { right: 12px; }
  .play-view .play-tier-badge { top: 12px; right: 56px; padding: 10px 12px; max-width: calc(100vw - 198px); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .play-view .play-compass { top: 58px; }
  .play-view .play-badge-hud { top: 58px; right: 12px; }
  .play-view .play-compass2 { top: 194px; white-space: nowrap; }
  .play-view:has(.play-compass2.visible) .play-kdq-badge { top: 230px; }
  .play-view:has(.play-compass2.visible) .play-toast.play-toast { top: 236px; }
  .play-view:has(.play-compass2.visible) .play-toast.play-promotion-toast { top: 236px; }
  .play-view .play-normalcy { top: 148px; right: 12px; }
  .play-view .play-kdq-badge { top: 198px; right: 12px; }
  .play-view .play-promotion-toast { top: 204px; }
  .play-view .play-toast:not(.play-promotion-toast), .play-view .play-toast.play-toast-hint { top: 236px; max-width: calc(100vw - 32px); width: max-content; border-radius: 14px; text-align: center; }
  body[data-ccq-input="touch"] .play-view .play-prompt { bottom: calc(218px + env(safe-area-inset-bottom, 0px)); max-width: calc(100vw - 32px); }
}
/* Phone held sideways: jump goes beside Talk, so the pills keep the right edge. */
@media (max-height: 500px) {
  body[data-ccq-input="touch"] .play-view .play-jump-btn { right: 124px; bottom: calc(40px + env(safe-area-inset-bottom, 0px)); }
  body[data-ccq-input="touch"] .play-view .play-interact-btn { bottom: calc(32px + env(safe-area-inset-bottom, 0px)); }
  body[data-ccq-input="touch"] .play-view .play-prompt { bottom: 24px; max-width: 44vw; }
  /* No room for a portrait and a person: the card stands right, the speaker left. */
  .play-view .play-dialogue { padding-bottom: 10px; justify-content: flex-end; background: linear-gradient(to left, rgba(10,18,35,0.55), rgba(10,18,35,0) 70%); }
  .play-view .play-dialogue .dlg-bust { display: none; }
  .play-view .play-dialogue .dlg-card { flex: 0 1 auto; width: 56vw; max-width: 56vw; min-height: 0; padding-left: 20px; }
  .play-view .intro-card { padding-bottom: 0; }
  .play-view .intro-card .intro-btn { position: sticky; bottom: 10px; margin-bottom: 14px; box-shadow: 0 0 0 10px var(--k-ink-800); }
}

/* The labels in the corner explain themselves: click, tap, or Tab and Enter. */
.play-view .hud-has-info { pointer-events: auto; cursor: help; }
.play-view .hud-has-info:focus-visible { outline: 3px solid var(--gold); outline-offset: 2px; }
.play-view .hud-info { position: absolute; z-index: 11; width: max-content; max-width: min(300px, calc(100vw - 24px)); padding: 11px 14px; font-size: 14px; line-height: 1.45; text-align: left; cursor: pointer; }
.play-view .hud-info::before { content: ''; position: absolute; width: 12px; height: 12px; background: #17223f; border: 1.5px solid var(--k-gold); border-width: 1.5px 0 0 1.5px; }
.play-view .hud-info[data-side="below"]::before { top: -8px; left: var(--tip, 24px); transform: rotate(45deg); }
.play-view .hud-info[data-side="above"]::before { bottom: -8px; left: var(--tip, 24px); transform: rotate(225deg); }
.play-view .hud-info[data-side="left"]::before { right: -8px; top: var(--tip, 12px); transform: rotate(135deg); }
.play-view .hud-info[data-side="right"]::before { left: -8px; top: var(--tip, 12px); transform: rotate(-45deg); }
.play-view .hud-info[data-side="free"]::before { display: none; }
/* The label a tip is about, so the two belong together even when they are apart. */
.play-view .hud-explained { outline: 2px solid var(--gold); outline-offset: 3px; }

/* A conversation, a lesson or a scene holds the controls: the touch buttons do nothing, so they go. */
.play-view.play-busy .play-joystick, .play-view.play-busy .play-jump-btn, .play-view.play-busy .play-interact-btn,
.play-view.play-busy .play-interact-btn.visible, .play-view.play-busy .play-help { display: none !important; }
/* The speaker stands in the upper half: only the lower half is darkened. */
.play-view .play-dialogue { background: linear-gradient(to top, rgba(10,18,35,0.62), rgba(10,18,35,0.18) 48%, rgba(10,18,35,0) 72%); }
/* Neither arrow stays up in a conversation: people's speech bubbles stand where they are. */
.play-view.play-busy:has(.play-dialogue.visible) .play-compass, .play-view.play-busy:has(.play-dialogue.visible) .play-compass2 { display: none; }
/* A hint that arrives during a conversation keeps clear of the speaker's face. */
.play-view.play-busy:has(.play-dialogue.visible) .play-toast.play-toast-hint { top: 72px; left: 16px; transform: none; max-width: min(300px, 30vw); border-radius: 12px; text-align: left; }
@media (max-width: 700px) {
  .play-view.play-busy:has(.play-dialogue.visible) .play-toast.play-toast-hint { top: 8px; left: 12px; right: 12px; width: auto; max-width: none; }
  .play-view.play-busy:has(.play-dialogue.visible) .play-normalcy, .play-view.play-busy:has(.play-dialogue.visible) .play-badge-hud, .play-view.play-busy:has(.play-dialogue.visible) .play-kdq-badge { display: none; }
}
/* Jump belongs to the same kit as Talk and the joystick. */
.play-view .play-jump-btn { background: rgba(26,39,68,0.88); color: #f0cd7a; border-color: rgba(201,164,76,0.95); }

/* The ending: nothing on the picture but the picture (play/ceremony/finale.js). */
.play-view.play-cinema .play-back-btn, .play-view.play-cinema .play-audio-gear, .play-view.play-cinema .play-tier-badge,
.play-view.play-cinema .play-badge-hud, .play-view.play-cinema .play-normalcy, .play-view.play-cinema .play-kdq-badge,
.play-view.play-cinema .play-compass, .play-view.play-cinema .play-compass2, .play-view.play-cinema .play-help, .play-view.play-cinema .play-prompt,
.play-view.play-cinema .hud-info, .play-view.play-cinema .play-audio-panel, .play-view.play-cinema .dlg-close,
.play-view.play-cinema .play-toast:not(.play-promotion-toast) { display: none !important; }

.play-view .link-btn { background: none; border: 0; padding: 0; font: inherit; text-decoration: underline; cursor: pointer; }

/* A camera of its own for a moment ({watch:cooler}): no labels, no card. */
.play-view.play-shot > :not(.play-canvas-host):not(.play-fade) { visibility: hidden !important; }

/* A sheet of paper a character shows (scene beats with \`paper\`). */
.play-view .dlg-paper.dlg-sheet { transform: none; white-space: pre-wrap; max-height: 34vh; overflow: auto; color: #263238; font: 500 14px/1.5 Consolas, "Courier New", monospace; }
.play-view .dlg-paper { display: inline-block; margin: 0 0 12px; padding: 12px 20px; background: #fdfbf2; color: #c2410c; border: 1px solid #e5dcc3; box-shadow: 0 3px 10px rgba(0,0,0,0.18); transform: rotate(-2deg); font: 700 19px/1.3 "Comic Sans MS", "Chalkboard SE", "Segoe Print", cursive; }

.play-controls-page { position: absolute; inset: 0; z-index: 45; display: flex; align-items: center; justify-content: center; padding: 12px; background: rgba(10,18,35,0.6); }
.play-controls-page .ctl-card { width: 100%; max-width: 460px; max-height: 100%; overflow-y: auto; padding: 20px 22px; font-size: 14px; line-height: 1.5; }
.play-controls-page h2 { margin: 0 0 6px; }
.play-controls-page h3 { margin: 14px 0 2px; font-size: 14px; color: var(--navy); }
.play-controls-page p { margin: 0 0 8px; }
.play-controls-page .ctl-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 4px 0; border-bottom: 1px solid var(--k-hair); }
.play-controls-page .ctl-key { min-width: 104px; min-height: 34px; padding: 4px 12px; font-size: 14px; font-weight: 700; color: var(--k-gold-hi); background: var(--k-ink-700); border: 1px solid var(--k-line); border-radius: 6px; cursor: pointer; }
.play-controls-page .ctl-key:focus-visible, .play-controls-page .ctl-key.waiting { outline: 3px solid var(--gold); outline-offset: 1px; }
.play-controls-page .ctl-note { min-height: 21px; margin-top: 8px; font-weight: 600; color: var(--green-text); }
.play-controls-page .ctl-actions { display: flex; gap: 10px; justify-content: flex-end; flex-wrap: wrap; margin-top: 12px; }
.play-view .play-audio-panel .aud-controls-btn { width: 100%; min-height: 36px; margin-bottom: 8px; font-size: 13px; font-weight: 600; color: var(--k-gold-hi); background: var(--k-ink-700); border: 1px solid var(--k-line); border-radius: 6px; cursor: pointer; }

.play-sr { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

@media (prefers-reduced-motion: reduce) {
  .play-view *, .play-view *::before, .play-view *::after { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; }
}
body.ccq-reduced-motion .play-view * { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; }
`;

let live = null, view = null, observer = null;

function region(id) {
  const el = document.createElement('div');
  el.id = id;
  el.className = 'play-sr';
  el.setAttribute('aria-live', 'polite');
  view.appendChild(el);
  return el;
}

export function mountHud({ host, canvas, dialogueEl, reduced }) {
  if (!document.getElementById('ccq-hud-css')) {
    const s = document.createElement('style');
    s.id = 'ccq-hud-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  document.body.classList.toggle('ccq-reduced-motion', !!reduced);
  view = host.closest('.play-view') || host.parentElement || host;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'The Kedash Corp office in 3D');
  const about = document.createElement('p');
  about.id = 'play-canvas-about';
  about.className = 'play-sr';
  about.textContent = 'A 3D office you walk through. Colleagues stand in its rooms, and each one teaches a lesson or gives a test. '
    + 'Spoken lines and directions are repeated as text here. Every lesson and test is also on the dashboard, without the 3D view.';
  view.appendChild(about);
  canvas.setAttribute('aria-describedby', about.id);
  live = { speech: region('play-live-speech'), guide: region('play-live-guide') };
  observer?.disconnect();
  if (dialogueEl) {
    observer = new MutationObserver(() => {
      const card = dialogueEl.querySelector('.dlg-card');
      if (card) closeHudInfo();
      if (!card || card.getAttribute('role')) return;
      card.setAttribute('role', 'dialog');
      card.setAttribute('aria-label', card.querySelector('.dlg-name')?.textContent.trim() || 'Conversation');
      card.tabIndex = -1;
      try { card.focus({ preventScroll: true }); } catch {}
    });
    observer.observe(dialogueEl, { childList: true });
  }
  document.getElementById('play-prompt')?.setAttribute('role', 'button');
  const lift = document.querySelector('#play-elevator-modal .elev-panel');
  lift?.setAttribute('role', 'dialog');
  lift?.setAttribute('aria-label', 'Elevator');
}

// ─── What a label means ──────────────────────────────────────────────────────
const INFO_KEY = 'ccq_hud_explained';
let infos = {}, infoEl = null, infoFor = '', infoTimer = 0;
const seenInfo = () => { try { return JSON.parse(localStorage.getItem(INFO_KEY)) || []; } catch { return []; } };

export function hudInfo(el, id, text) {
  if (!el) return;
  infos[id] = { el, text };
  el.removeAttribute('title');
  el.classList.add('hud-has-info');
  el.setAttribute('role', 'button');
  el.tabIndex = 0;
  const toggle = (e) => { e.preventDefault(); e.stopPropagation(); if (infoFor === id) closeHudInfo(); else openHudInfo(id); };
  el.addEventListener('click', toggle);
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') toggle(e);
    else if (e.key === 'Escape' && infoFor) { e.stopPropagation(); closeHudInfo(); }
  });
}
export const isHudInfoOpen = () => !!infoEl;
let infoAt = 0, infoAuto = false, lastAuto = -1e9, busy = false;
const retried = new Set();
const TIP_GAP = 30000;   // never one tip after another
// The player moved: a tip has done its work.
export function hudInfoMoved() { if (infoEl && performance.now() - infoAt > 250) closeHudInfo(); }
// Every frame: does something else hold the controls? Touch buttons and tips go away then.
export function setHudBusy(on) {
  if (on === busy || !view) return;
  busy = on;
  view.classList.toggle('play-busy', on);
  if (on) closeHudInfo();
}
const markSeen = (id) => { const seen = seenInfo(); if (!seen.includes(id)) try { localStorage.setItem(INFO_KEY, JSON.stringify([...seen, id])); } catch {} };
export function closeHudInfo() {
  clearTimeout(infoTimer);
  // Walked off before it could be read: it may come back later, once more.
  if (infoAuto && infoEl) { if (performance.now() - infoAt > 1200 || retried.has(infoFor)) markSeen(infoFor); else retried.add(infoFor); lastAuto = performance.now(); }
  if (infoFor) infos[infoFor]?.el.classList.remove('hud-explained');
  infoAuto = false;
  infoEl?.remove();
  infoEl = null; infoFor = '';
}
// Everything else in the corners of the view that a tip may not cover.
const HUD_PARTS = '.play-back-btn, .play-audio-gear, .play-tier-badge, .play-badge-hud, .play-normalcy, .play-kdq-badge, .play-compass-dial, .play-compass-label, .play-compass2.visible, .play-compass2.visible, .play-prompt.visible, .play-joystick, .play-jump-btn, .play-interact-btn';
// Beside the label (left or right), else under or over it, else under the whole column.
function placeInfo(el, target) {
  const v = view.getBoundingClientRect(), at = target.getBoundingClientRect();
  const w = el.offsetWidth, h = el.offsetHeight, GAP = 14;
  const a = { l: at.left - v.left, r: at.right - v.left, t: at.top - v.top, b: at.bottom - v.top };
  const cx = (a.l + a.r) / 2, cy = (a.t + a.b) / 2;
  const parts = [...view.querySelectorAll(HUD_PARTS)].map((p) => p.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0)
    .map((r) => ({ l: r.left - v.left, r: r.right - v.left, t: r.top - v.top, b: r.bottom - v.top }));
  const fitX = (x) => Math.max(12, Math.min(v.width - w - 12, x)), fitY = (y) => Math.max(12, Math.min(v.height - h - 12, y));
  const column = Math.max(a.b, ...parts.filter((p) => p.t < v.height * 0.5).map((p) => p.b));
  const spots = [
    { side: 'left', x: a.l - w - GAP, y: fitY(cy - h / 2) }, { side: 'right', x: a.r + GAP, y: fitY(cy - h / 2) },
    { side: 'below', x: fitX(cx - w / 2), y: a.b + GAP }, { side: 'above', x: fitX(cx - w / 2), y: a.t - h - GAP },
    { side: 'free', x: fitX(a.r - w), y: column + GAP },   // no arrow: the ring round the label says which
  ];
  let best = null;
  for (const s of spots) {
    let bad = (s.x < 8 || s.y < 8 || s.x + w > v.width - 8 || s.y + h > v.height - 8) ? 1e6 : 0;
    for (const p of parts) bad += Math.max(0, Math.min(p.r + 4, s.x + w) - Math.max(p.l - 4, s.x)) * Math.max(0, Math.min(p.b + 4, s.y + h) - Math.max(p.t - 4, s.y));
    if (!best || bad < best.bad) best = { ...s, bad };
    if (!bad) break;
  }
  el.dataset.side = best.side;
  el.style.left = `${best.x}px`;
  el.style.top = `${best.y}px`;
  const tip = best.side === 'left' || best.side === 'right' ? cy - best.y - 8 : cx - best.x - 8;
  el.style.setProperty('--tip', `${Math.max(10, Math.min((best.side === 'left' || best.side === 'right' ? h : w) - 26, tip))}px`);
}
function openHudInfo(id, byItself = false) {
  const it = infos[id], at = it?.el.isConnected ? it.el.getBoundingClientRect() : null;
  if (!view || !at?.width) return false;
  closeHudInfo();
  const text = typeof it.text === 'function' ? it.text() : it.text;
  infoFor = id;
  infoEl = document.createElement('div');
  infoEl.className = 'hud-info';
  infoEl.textContent = text;
  infoEl.addEventListener('click', closeHudInfo);
  view.appendChild(infoEl);
  placeInfo(infoEl, it.el);
  it.el.classList.add('hud-explained');
  infoAt = performance.now(); infoAuto = byItself;
  announceGuide(text);
  if (!byItself) markSeen(id);
  infoTimer = setTimeout(closeHudInfo, 2500 + text.length * 45);
  return true;
}
// True when it was shown now; false when the player has already had it.
export const showHudInfoOnce = (id) => !busy && performance.now() - lastAuto > TIP_GAP && !seenInfo().includes(id) && openHudInfo(id, true);

export function unmountHud() {
  closeHudInfo();
  view?.classList.remove('play-busy', 'play-cinema', 'play-shot');
  busy = false; lastAuto = -1e9; retried.clear();
  infos = {};
  observer?.disconnect();
  observer = null; live = null; view = null;
}

const last = { speech: '', guide: '' };
function say(which, text) {
  const el = live?.[which];
  const t = String(text || '').replace(/\*/g, '').replace(/\s+/g, ' ').trim();
  if (!el || !t) return;
  last[which] = t;
  // Emptied first, so the same line said twice is announced twice.
  el.textContent = '';
  setTimeout(() => { if (last[which] === t) el.textContent = t; }, 60);
}
export const announceSpeech = (who, text) => say('speech', who ? `${who}: ${text}` : text);
export const announceGuide = (text) => say('guide', text);

// Screen areas a floating name tag must stay out of: the touch buttons.
export function tagKeepOut() {
  if (document.body.dataset.ccqInput !== 'touch') return [];
  return ['play-jump-btn', 'play-interact-btn', 'play-joystick']
    .map((id) => document.getElementById(id)?.getBoundingClientRect())
    .filter((r) => r && r.width > 0);
}
