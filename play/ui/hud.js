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

/* No HUD text under 12 px. */
.play-view .play-compass-label, .play-view .play-kdq-badge, .play-view .elev-badge-line, .play-view .intro-eyebrow { font-size: 12px; }
.play-view .play-normalcy .normalcy-label { font-size: 12px; letter-spacing: 0.03em; }
.play-view .play-audio-panel .aud-note, .play-view .play-audio-panel .aud-credits,
.play-view .play-audio-panel .aud-choice-btn { font-size: 12px; }
.play-view .play-kdq-badge { top: 148px; }
.play-view .play-toast:not(.play-toast-hint):not(.play-promotion-toast) { top: 116px; }
.play-view .play-promotion-toast { top: 112px; background: linear-gradient(135deg, #1a2744, #28375f); color: #fff; }
.play-view .play-promotion-toast .prom-title { color: #fff; }
.play-view .play-audio-panel { max-height: calc(100% - 72px); overflow-y: auto; z-index: 12; background: #fff; }
.play-view .dlg-card { max-height: calc(100vh - 40px); max-height: calc(100dvh - 40px); overflow-y: auto; outline: none; }
.play-view .play-elevator-modal .elev-panel { max-height: calc(100% - 24px); overflow-y: auto; }
.play-view .intro-card { max-height: calc(100% - 16px); overflow-y: auto; }
.play-view .intro-card .intro-need { font-size: 13px; border-left: 3px solid var(--gold); padding: 8px 12px; background: rgba(201,164,76,0.1); }

/* Phone held upright: one row for the buttons, the compass under it, then the pills. */
@media (max-width: 700px) {
  .play-view .play-back-btn { top: 12px; left: 12px; padding: 9px 12px; }
  .play-view .play-audio-gear { right: 12px; }
  .play-view .play-tier-badge { top: 12px; right: 56px; padding: 10px 12px; max-width: calc(100vw - 198px); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .play-view .play-compass { top: 58px; }
  .play-view .play-badge-hud { top: 58px; right: 12px; }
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
  .play-view .play-dialogue { padding-bottom: 10px; }
  .play-view .intro-card { padding-bottom: 0; }
  .play-view .intro-card .intro-btn { position: sticky; bottom: 10px; margin-bottom: 14px; box-shadow: 0 0 0 10px #fff; }
}

/* The labels in the corner explain themselves: click, tap, or Tab and Enter. */
.play-view .hud-has-info { pointer-events: auto; cursor: help; }
.play-view .hud-has-info:focus-visible { outline: 3px solid var(--gold); outline-offset: 2px; }
.play-view .hud-info { position: absolute; z-index: 11; width: max-content; max-width: min(300px, calc(100vw - 24px)); padding: 11px 14px; background: #fff; color: #1f2937; border: 2px solid var(--gold); border-radius: 10px; box-shadow: 0 6px 20px rgba(0,0,0,0.3); font-size: 14px; line-height: 1.45; text-align: left; cursor: pointer; }
.play-view .hud-info::before { content: ''; position: absolute; top: -8px; right: var(--tip, 24px); width: 12px; height: 12px; background: #fff; border: 2px solid var(--gold); border-width: 2px 0 0 2px; transform: rotate(45deg); }

.play-view .link-btn { background: none; border: 0; padding: 0; font: inherit; color: #1d4ed8; text-decoration: underline; cursor: pointer; }

/* A sheet of paper a character shows (scene beats with \`paper\`). */
.play-view .dlg-paper { display: inline-block; margin: 0 0 12px; padding: 12px 20px; background: #fdfbf2; color: #c2410c; border: 1px solid #e5dcc3; box-shadow: 0 3px 10px rgba(0,0,0,0.18); transform: rotate(-2deg); font: 700 19px/1.3 "Comic Sans MS", "Chalkboard SE", "Segoe Print", cursive; }

.play-controls-page { position: absolute; inset: 0; z-index: 45; display: flex; align-items: center; justify-content: center; padding: 12px; background: rgba(10,18,35,0.6); }
.play-controls-page .ctl-card { width: 100%; max-width: 460px; max-height: 100%; overflow-y: auto; background: #fff; color: var(--gray-800, #1f2937); border: 2px solid var(--gold); border-radius: 14px; padding: 20px 22px; font-size: 14px; line-height: 1.5; }
.play-controls-page h2 { margin: 0 0 6px; font-size: 20px; color: var(--navy); }
.play-controls-page h3 { margin: 14px 0 2px; font-size: 14px; color: var(--navy); }
.play-controls-page p { margin: 0 0 8px; }
.play-controls-page .ctl-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 4px 0; border-bottom: 1px solid #edf0f4; }
.play-controls-page .ctl-key { min-width: 104px; min-height: 34px; padding: 4px 12px; font-size: 14px; font-weight: 700; color: var(--navy); background: #f4f6fa; border: 1px solid #9aa5b8; border-radius: 6px; cursor: pointer; }
.play-controls-page .ctl-key:focus-visible, .play-controls-page .ctl-key.waiting { outline: 3px solid var(--gold); outline-offset: 1px; }
.play-controls-page .ctl-note { min-height: 21px; margin-top: 8px; font-weight: 600; color: #166534; }
.play-controls-page .ctl-actions { display: flex; gap: 10px; justify-content: flex-end; flex-wrap: wrap; margin-top: 12px; }
.play-view .play-audio-panel .aud-controls-btn { width: 100%; min-height: 36px; margin-bottom: 8px; font-size: 13px; font-weight: 600; color: var(--navy); background: #f4f6fa; border: 1px solid #9aa5b8; border-radius: 6px; cursor: pointer; }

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
export function closeHudInfo() {
  clearTimeout(infoTimer);
  infoEl?.remove();
  infoEl = null; infoFor = '';
}
function openHudInfo(id) {
  const it = infos[id], at = it?.el.isConnected ? it.el.getBoundingClientRect() : null;
  if (!view || !at?.width) return false;
  closeHudInfo();
  const text = typeof it.text === 'function' ? it.text() : it.text;
  infoFor = id;
  infoEl = document.createElement('div');
  infoEl.className = 'hud-info';
  infoEl.textContent = text;
  infoEl.addEventListener('click', closeHudInfo);
  const v = view.getBoundingClientRect(), right = Math.max(12, v.right - at.right);
  infoEl.style.top = `${at.bottom - v.top + 10}px`;
  infoEl.style.right = `${right}px`;
  infoEl.style.setProperty('--tip', `${Math.max(14, Math.min(120, v.right - right - (at.left + at.right) / 2 - 6))}px`);
  view.appendChild(infoEl);
  announceGuide(text);
  const seen = seenInfo();
  if (!seen.includes(id)) try { localStorage.setItem(INFO_KEY, JSON.stringify([...seen, id])); } catch {}
  infoTimer = setTimeout(closeHudInfo, 6000 + text.length * 60);
  return true;
}
// True when it was shown now; false when the player has already had it.
export const showHudInfoOnce = (id) => !seenInfo().includes(id) && openHudInfo(id);

export function unmountHud() {
  closeHudInfo();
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
