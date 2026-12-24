// hints.js: the short messages that slide in over the 3D view.
//
// One at a time, in the order they came: a second one used to land on top of
// the first. Each stays as long as it takes to read (longer text, longer time),
// waits while the mouse or the keyboard is on it, and can be closed with its ×.
// The last ones can be read again in Settings → "Hints you have seen".

const queue = [], seen = [];
let deps = null, now = null;   // now: { el, left, t, until }
let timer = 0;

const TICK = 200;
const readingTime = (text) => Math.max(4500, Math.min(16000, 2500 + text.length * 65));
export const recentHints = () => seen.slice();

// deps: { host, wait() -> true while hints must hold back, busy(on), say(text) }
export function mountHints(d) {
  unmountHints();
  deps = d;
  timer = setInterval(tick, TICK);
}
export function unmountHints() {
  clearInterval(timer);
  now?.el.remove();
  now = null; queue.length = 0;
  deps?.busy(false);
  deps = null;
}

// until: () => true when the message is no longer true (then it goes, or never comes).
// action: { label, run } adds a button.
export function showHint(text, { until = null, keep = true, action = null } = {}) {
  if (!deps || !text) return;
  if (now?.text === text || queue.some((h) => h.text === text)) return;
  queue.push({ text, until, keep, action });
  deps.busy(true);
  if (!now && !deps.wait()) next();
}

function next() {
  let h = queue.shift();
  while (h?.until?.()) h = queue.shift();
  if (!h) { deps.busy(false); return; }
  const el = document.createElement('div');
  el.className = 'play-toast play-toast-hint';
  el.innerHTML = `<span class="hint-text">${window.Icons.swap(h.text)}</span>${h.action ? `<button type="button" class="hint-do">${h.action.label}</button>` : ''}<button type="button" class="hint-x" aria-label="Close this hint">${window.Icons.svg('close')}</button>`;
  deps.host.appendChild(el);
  now = { ...h, el, left: readingTime(h.text) * (h.action ? 1.5 : 1) };
  el.querySelector('.hint-x').addEventListener('click', close);
  el.querySelector('.hint-do')?.addEventListener('click', () => { h.action.run(); close(); });
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('visible')));
  const plain = el.querySelector('.hint-text').textContent.trim();
  deps.say(plain);
  if (h.keep) { const i = seen.indexOf(plain); if (i >= 0) seen.splice(i, 1); seen.unshift(plain); seen.length = Math.min(seen.length, 12); }
}
function close() {
  const el = now?.el;
  if (!el) return;
  now = null;
  el.classList.remove('visible');
  setTimeout(() => el.remove(), 350);
  if (!queue.length) deps?.busy(false);
}
function tick() {
  if (!deps) return;
  const waiting = deps.wait();
  if (!now) { if (queue.length && !waiting) next(); return; }
  if (now.until?.()) { close(); return; }
  now.el.classList.toggle('visible', !waiting);   // out of the way while a tip, a conversation or a window is open
  if (waiting || now.el.matches(':hover, :focus-within')) return;
  if ((now.left -= TICK) <= 0) close();
}
