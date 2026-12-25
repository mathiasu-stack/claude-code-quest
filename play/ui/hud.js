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
/* The keys: for the first minute, and never beside the line that says what E does now (play.js tickHelp). */
.play-view .play-help { transition: opacity 0.6s, visibility 0.6s; }
.play-view .play-help.done, .play-view:has(.play-prompt.visible) .play-help { opacity: 0; visibility: hidden; }
.play-view .play-canvas-host canvas { cursor: grab; }
.play-view .play-canvas-host canvas.looking { cursor: grabbing; }
.play-view .play-prompt { bottom: 72px; }

/* ── The top of the picture ──────────────────────────────────────────────────
   One row (.hud-bar) and one card (.hud-goal), nothing else. The card's first
   line is the next step (gold); its second is somebody who asks for you (rose) or
   something optional (teal). Messages come under the card: --hud-b is its lower
   edge, measured in mountHud(). Room for a notch: --sa-*. */
.play-view { --hud-top: 12px; --sa-t: env(safe-area-inset-top, 0px); --sa-l: env(safe-area-inset-left, 0px); --sa-r: env(safe-area-inset-right, 0px); --sa-b: env(safe-area-inset-bottom, 0px); }
.play-view .hud-bar { position: absolute; z-index: 10; top: calc(var(--hud-top) + var(--sa-t)); left: calc(16px + var(--sa-l)); right: calc(16px + var(--sa-r)); display: flex; align-items: center; gap: 8px; pointer-events: none; }
.play-view .hud-bar > * { position: static; flex: none; box-sizing: border-box; height: 38px; margin: 0; padding: 0 13px; display: flex; align-items: center; font-size: 13px; line-height: 1.2; letter-spacing: 0.01em; white-space: nowrap; pointer-events: auto; }
.play-view .hud-bar > .play-back-btn { margin-right: auto; }
.play-view .hud-bar > .play-audio-gear { width: 38px; padding: 0; justify-content: center; }
.play-view .hud-bar .badge-label { white-space: pre; }
.play-view .hud-dash { display: none; }
/* The index: a gauge of the story. Wide window: a small plate under the row. */
.play-view .hud-bar > .play-normalcy { position: absolute; top: 46px; right: 0; height: 30px; padding: 0 11px; gap: 9px; }
.play-view .play-normalcy .normalcy-label { margin: 0; font-size: 12px; letter-spacing: 0.02em; }
.play-view .play-normalcy .normalcy-seg { width: 9px; height: 9px; border-radius: 50%; border-color: rgba(190,205,240,0.65); }
.play-view .play-normalcy .normalcy-seg.on { border-color: transparent; }
/* It stuck out from behind the lesson window. */
body:has(.lesson-overlay.visible:not(.minimized)) .play-view .play-normalcy { visibility: hidden; }

.play-view .hud-goal { position: absolute; z-index: 11; top: calc(8px + var(--sa-t)); left: 50%; transform: translateX(-50%); box-sizing: border-box; width: max-content; max-width: min(440px, calc(100vw - 680px)); display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 10px; align-items: center; padding: 5px 16px 5px 6px; border: 1px solid var(--k-line); border-radius: 27px; background: rgba(13,20,42,0.9); pointer-events: none; }
.play-view .hud-goal:not(:has(> .visible)) { display: none; }
.play-view .hud-goal > .play-compass, .play-view .hud-goal > .play-compass2 { display: none; }
.play-view .hud-goal > .play-compass.visible { display: contents; }
.play-view .hud-goal > .play-compass2.visible { display: flex; }
.play-view .hud-goal .play-compass-dial { width: 42px; height: 42px; box-sizing: border-box; box-shadow: none; }
.play-view .hud-goal:has(> .play-compass2.visible) .play-compass-dial { grid-row: 1 / span 2; }
.play-view .hud-goal .play-compass-label { min-width: 0; padding: 0; border: 0; border-radius: 0; background: none; white-space: normal; text-wrap: pretty; text-align: left; font-size: 14px; line-height: 1.35; letter-spacing: 0.01em; }
/* A conversation, a window, a scene: there is nowhere to go just now. */
.play-view:is(.play-busy, .st-open, .gd-act, .play-cinema) .hud-goal { display: none; }

/* A small window or a phone: icons and numbers instead of words, all in the one row. */
@media (max-width: 1000px), (max-height: 560px) {
  .play-view { --hud-top: 8px; }
  .play-view .hud-bar { left: calc(8px + var(--sa-l)); right: calc(8px + var(--sa-r)); gap: 6px; }
  .play-view .hud-bar > * { height: 44px; padding: 0 11px; font-size: 14px; }
  .play-view .hud-bar .hud-word, .play-view .play-normalcy .normalcy-label { display: none; }
  .play-view .hud-dash { display: inline; }
  .play-view .hud-bar > .play-back-btn { width: 44px; padding: 0; justify-content: center; margin: 0; }
  .play-view .hud-bar > .play-tier-badge { flex: 0 1 auto; min-width: 44px; margin-right: auto; }
  /* "Senior Consultant" takes two short lines when the row is full. */
  .play-view .play-tier-badge .hud-value { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; white-space: normal; line-height: 1.2; }
  /* "Senior Consultant, Remote Ops": three small lines on a phone held upright, never cut off. */
  html body .play-view .hud-bar > .play-tier-badge.long { padding: 0 7px; font-size: 12px; letter-spacing: 0; }
  .play-view .hud-bar > .play-tier-badge.long .hud-value { -webkit-line-clamp: 3; line-height: 1.12; }
  .play-view .hud-bar > .play-tier-badge.long ~ .play-normalcy { padding: 0 6px; }
  .play-view .hud-bar > .play-audio-gear { width: 44px; }
  .play-view .play-badge-hud { gap: 6px; }
  .play-view .hud-bar > .play-normalcy { position: static; height: 44px; min-width: 44px; padding: 0 9px; justify-content: center; }
  .play-view .play-normalcy .normalcy-bar { gap: 4px; }
  .play-view .play-normalcy .normalcy-seg { width: 8px; height: 8px; }
  .play-view .hud-goal { max-width: calc(100vw - 420px - var(--sa-l) - var(--sa-r)); }
}
@media (max-width: 700px) {
  .play-view .hud-goal { top: calc(58px + var(--sa-t)); max-width: calc(100vw - 16px - var(--sa-l) - var(--sa-r)); }
}
@media (max-width: 1000px), (max-height: 560px) {
  /* A tip hangs right under its label; the card makes way for it. */
  .play-view.hud-tip .hud-goal { visibility: hidden; }
}
/* On a phone a message takes the card's place for as long as it shows: one bar, not two. */
@media (max-width: 700px), (max-height: 500px) {
  .play-view:not(.play-busy, .st-open, .hud-tip):has(> .play-canvas-host .play-toast-hint.visible, > .play-toast-hint.visible) .hud-goal { visibility: hidden; }
}

/* The compass arrow has a head and a tail, so its tip is clear at every angle. */
.play-view .play-compass-arrow { width: 21px; height: 28px; clip-path: polygon(50% 0%, 100% 47%, 69% 47%, 69% 100%, 31% 100%, 31% 47%, 0% 47%); }
.play-view .play-compass.behind .play-compass-dial { border-color: #fff; box-shadow: 0 0 0 3px rgba(255,193,7,0.75), inset 0 0 10px rgba(0,0,0,0.5); }

/* The second line: somebody who wants to talk (rose), or something optional (teal). */
.play-view .play-compass2 { grid-column: 2; min-width: 0; align-items: center; gap: 7px; color: #ffb9cd; font-size: 14px; font-weight: 600; line-height: 1.35; }
.play-view .play-compass2-dial { flex: none; width: 18px; height: 18px; display: flex; align-items: center; justify-content: center; }
.play-view .play-compass2-arrow { width: 12px; height: 16px; background: #ff8fb1; clip-path: polygon(50% 0%, 100% 47%, 69% 47%, 69% 100%, 31% 100%, 31% 47%, 0% 47%); }
.play-view .play-compass2.side { color: #a9ece4; }
.play-view .play-compass2.side .play-compass2-arrow { background: #5fd0c5; }

/* No HUD text under 12 px. */
.play-view .elev-badge-line, .play-view .intro-eyebrow { font-size: 12px; }
.play-view .play-audio-panel .aud-note, .play-view .play-audio-panel .aud-credits,
.play-view .play-audio-panel .aud-choice-btn { font-size: 12px; }
/* Every message starts under the card, never on it. */
.play-view .play-toast.play-toast { top: calc(var(--hud-top) + var(--sa-t) + var(--hud-b, 112px)); }
.play-view:is(.play-busy, .st-open, .hud-tip) .play-toast-hint { visibility: hidden; transition: none; }
.play-view .play-audio-panel { max-height: calc(100% - 72px); overflow-y: auto; z-index: 26; }
.play-view .dlg-card { max-height: calc(100vh - 40px); max-height: calc(100dvh - 40px); overflow-y: auto; outline: none; }
.play-view .play-elevator-modal .elev-panel { max-height: calc(100% - 24px); overflow-y: auto; }
.play-view .intro-card { max-height: calc(100% - 16px); overflow-y: auto; }
.play-view .intro-card .intro-need { font-size: 13px; border-left: 3px solid var(--gold); padding: 8px 12px; background: rgba(217,180,91,0.12); }

/* Phone held upright. */
@media (max-width: 700px) {
  .play-view.play-view .play-toast.play-toast-hint { top: calc(58px + var(--sa-t)); }
  .play-view .play-help { max-width: calc(100vw - 32px); box-sizing: border-box; }
  .play-view .play-toast:not(.play-promotion-toast), .play-view .play-toast.play-toast-hint { max-width: calc(100vw - 16px); width: max-content; border-radius: 14px; text-align: left; }
  body[data-ccq-input="touch"] .play-view .play-prompt { bottom: calc(218px + env(safe-area-inset-bottom, 0px)); max-width: calc(100vw - 32px); }
}
/* Phone held sideways: jump goes beside Talk, so the pills keep the right edge. */
@media (max-height: 500px) {
  html body[data-ccq-input="touch"] .play-view .play-toast.play-toast-hint { top: calc(8px + var(--sa-t)); max-width: calc(100vw - 420px - var(--sa-l) - var(--sa-r)); }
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

/* Over anything a click can use (ui/walkTo.js). */
.play-view .play-canvas-host canvas.can-use { cursor: pointer; }
/* The line "press E" is about the 3D view: gone while something else has the controls. */
.play-view.play-busy .play-prompt { display: none !important; }
/* A hint can be closed, and waits while the mouse is on it (ui/hints.js). */
.play-view .play-toast.play-toast-hint { display: flex; align-items: center; gap: 8px; padding-right: 6px; pointer-events: auto; }
.play-view .play-toast-hint:not(.visible) { pointer-events: none; }
.play-view .play-toast-hint .hint-text { flex: 1; }
.play-view .play-toast-hint .hint-x { flex: none; width: 44px; height: 44px; margin: -8px 0; display: inline-flex; align-items: center; justify-content: center; background: none; border: 0; border-radius: 8px; color: #f0cd7a; cursor: pointer; }
.play-view .play-toast-hint .hint-do { flex: none; min-height: 44px; margin: -8px 0; padding: 0 14px; background: none; border: 1px solid #a8842f; border-radius: 8px; color: #f0cd7a; font: inherit; font-weight: 700; cursor: pointer; }
.play-view .play-toast-hint .hint-x .ico { width: 16px; height: 16px; margin: 0; }
.play-view .play-promotion-toast .prom-skip { margin-top: 8px; font: 500 13px/1.4 var(--font-body); color: #d5dcec; }
.play-view .aud-hints { margin: 10px 0; font-size: 13px; line-height: 1.45; color: var(--k-text); }
.play-view .aud-hints summary { min-height: 28px; font-weight: 600; color: var(--k-gold-hi); cursor: pointer; }
.play-view .aud-hints ul { margin: 6px 0 0 18px; }
.play-view .aud-hints li { margin-bottom: 6px; }

/* Low window with a keyboard: a big zoom, or a small laptop. The middle of the
   picture stays free: arrows are the dial only, hints sit at the bottom edge,
   and only one message shows in the middle at a time. */
@media (max-height: 560px) {
  body[data-ccq-input="keys"] .play-view .play-help { display: none; }
  body[data-ccq-input="keys"] .play-view .play-prompt { bottom: 14px; }
  html body[data-ccq-input="keys"] .play-view .play-toast.play-toast-hint:not(.play-promotion-toast) { top: auto; bottom: 14px; z-index: 27; }
  body[data-ccq-input="keys"] .play-view:has(.play-prompt.visible) .play-toast.play-toast-hint { display: none; }
  html body[data-ccq-input="keys"] .play-view.play-busy .play-toast.play-toast-hint { display: none; }
  body[data-ccq-input="keys"] .play-view .play-audio-panel { top: 8px; max-height: calc(100% - 16px); width: min(620px, calc(100% - 32px)); }
  body[data-ccq-input="keys"] .play-view .play-audio-panel .aud-body { columns: 2; column-gap: 24px; }
  body[data-ccq-input="keys"] .play-view .play-audio-panel .aud-col { display: contents; }
  body[data-ccq-input="keys"] .play-view .play-audio-panel .aud-row, body[data-ccq-input="keys"] .play-view .play-audio-panel .aud-credits { break-inside: avoid; }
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
/* Jump belongs to the same kit as Talk and the joystick. */
.play-view .play-jump-btn { background: rgba(26,39,68,0.88); color: #f0cd7a; border-color: rgba(201,164,76,0.95); }

/* The ending: nothing on the picture but the picture (play/ceremony/finale.js). */
.play-view.play-cinema .hud-bar, .play-view.play-cinema .hud-goal, .play-view.play-cinema .play-help, .play-view.play-cinema .play-prompt,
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

let live = null, view = null, observer = null, sizes = null;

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
  watchTop();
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
      card.setAttribute('aria-modal', 'true');
      card.setAttribute('aria-label', card.querySelector('.dlg-name')?.textContent.trim() || 'Conversation');
      card.tabIndex = -1;
      try { card.focus({ preventScroll: true }); } catch {}
    });
    observer.observe(dialogueEl, { childList: true });
  }
  document.getElementById('play-prompt')?.setAttribute('role', 'button');
  const lift = document.querySelector('#play-elevator-modal .elev-panel');
  lift?.setAttribute('role', 'dialog');
  lift?.setAttribute('aria-modal', 'true');
  lift?.setAttribute('aria-label', 'Elevator');
}

// How far below the top of the row the row and the card reach: messages start there (--hud-b).
function watchTop() {
  sizes?.disconnect();
  const v = view, parts = [...v.querySelectorAll('.hud-bar, .hud-goal')];
  const badge = v.querySelector('.play-tier-badge');
  const measure = () => {
    badge?.classList.toggle('long', (badge.querySelector('.hud-value')?.textContent.length || 0) > 18);
    const low = Math.max(0, ...parts.map((e) => e.getBoundingClientRect()).filter((r) => r.height).map((r) => r.bottom));
    v.style.setProperty('--hud-b', `${Math.round(low - parts[0].getBoundingClientRect().top) + 8}px`);
  };
  sizes = new ResizeObserver(measure);
  for (const e of [v, ...parts, ...(badge ? [badge] : [])]) sizes.observe(e);
  measure();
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
  view?.classList.remove('hud-tip');
  infoEl = null; infoFor = '';
}
// Everything else in the corners of the view that a tip may not cover.
const HUD_PARTS = '.hud-bar > *, .hud-goal, .play-prompt.visible, .play-joystick, .play-jump-btn, .play-interact-btn, .play-reset-view';
// Beside the label (left or right), else under or over it, else under the whole column.
function placeInfo(el, target) {
  const v = view.getBoundingClientRect(), at = target.getBoundingClientRect();
  const w = el.offsetWidth, h = el.offsetHeight, GAP = 14;
  const a = { l: at.left - v.left, r: at.right - v.left, t: at.top - v.top, b: at.bottom - v.top };
  const cx = (a.l + a.r) / 2, cy = (a.t + a.b) / 2;
  const parts = [...view.querySelectorAll(HUD_PARTS)].filter((p) => getComputedStyle(p).visibility !== 'hidden').map((p) => p.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0)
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
  view.classList.add('hud-tip');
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
  sizes?.disconnect(); sizes = null;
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

// Screen areas a floating name tag must stay out of: the row and the card at the top, the touch buttons.
export function tagKeepOut() {
  const touch = document.body.dataset.ccqInput === 'touch';
  return ['play-back-btn', 'play-tier-badge', 'play-normalcy', 'play-badge-hud', 'play-audio-gear', 'hud-goal', ...(touch ? ['play-jump-btn', 'play-interact-btn', 'play-joystick', 'play-reset-view'] : [])]
    .map((id) => document.getElementById(id)).concat(document.querySelector('.play-toast-hint.visible'))
    .map((e) => e?.getBoundingClientRect())
    .filter((r) => r && r.width > 0);
}
