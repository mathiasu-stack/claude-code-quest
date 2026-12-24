// topLayer.js: which window is on top of the 3D view, and where the keyboard is.
//
// Every window over the office (conversation, lesson, station, settings,
// elevator …) opens and closes in its own file. Three things are the same for all
// of them and live here:
//   - Tab stays inside the window on top;
//   - when the last one closes, the keyboard goes back to the 3D view, so the
//     next key walks, jumps or talks instead of pressing the button that opened it;
//   - play.js and the browser's Back button can ask which one is on top.

// Front one first.
const LAYERS = [
  '.play-controls-page', '.doc-viewer.visible', '#play-audio-panel:not(.hidden)', '.plan-mode-overlay', '#play-product-lab',
  '.play-shop-panel', '#play-elevator-modal.visible', '#play-intro-overlay.visible', '.play-toast-log',
  '.st-panel:not([hidden])', '.lesson-overlay.visible:not(.minimized)', '#play-dialogue.visible',
];
const shown = (el) => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';

export function topLayer() {
  for (const sel of LAYERS) for (const el of document.querySelectorAll(sel)) if (shown(el)) return el;
  return null;
}

const FIELDS = 'a[href], button, input, select, textarea, summary, [tabindex="0"]';
const stops = (el) => [...el.querySelectorAll(FIELDS)].filter((b) => !b.disabled && b.type !== 'hidden' && shown(b));

function onTab(e) {
  if (e.key !== 'Tab' || e.ctrlKey || e.altKey || e.metaKey || document.querySelector('.modal-overlay')) return;
  const el = topLayer();
  if (!el) return;
  const list = stops(el), on = document.activeElement;
  if (!list.length) { e.preventDefault(); return; }
  const i = list.indexOf(on);
  // Inside, and not at an end: the browser's own order.
  if (el.contains(on) && (e.shiftKey ? i > 0 : i !== list.length - 1)) return;
  e.preventDefault();
  list[e.shiftKey ? list.length - 1 : 0].focus();
}

let canvas = null, wasHeld = false;

export function mountTopLayer(cv) {
  canvas = cv;
  canvas.tabIndex = -1;                       // focus by code only: Tab goes to the buttons
  canvas.style.outline = 'none';
  wasHeld = false;
  window.addEventListener('keydown', onTab, true);
}
export function unmountTopLayer() {
  window.removeEventListener('keydown', onTab, true);
  canvas = null; wasHeld = false;
}

export function focusWorld() {
  if (!canvas?.isConnected) return;
  // A phone's keyboard closes with this too.
  try { canvas.focus({ preventScroll: true }); } catch {}
}

// Every frame, with "does something hold the controls?".
export function tickTopLayer(held) {
  if (held === wasHeld) return;
  wasHeld = held;
  if (held || document.querySelector('.modal-overlay') || topLayer()) return;
  focusWorld();
}
