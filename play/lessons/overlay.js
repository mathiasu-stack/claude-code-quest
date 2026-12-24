// overlay.js — in-world lesson overlay.
//
// This is the Pillar 3 centrepiece: lessons render in an HTML panel
// LAYERED OVER the canvas. The 3D world keeps rendering behind (canvas
// is not removed; the overlay just sits above it with backdrop blur).
//
// Public API (exposed as window.LessonOverlay):
//   .open({ chapterId, lessonId, kind })    — open with a skin
//   .close({ animateOut = true } = {})       — close + cleanup
//   .toggleMinimize()                        — minimize / restore
//   .isMinimized()
//   .isOpen()
//
// Skins (terminal / book / whiteboard / video / dialogue) are CSS
// classes applied to the overlay shell. The lesson content itself
// renders the same way (Lesson.renderLesson into the overlay's content
// div), but the surrounding chrome changes per kind.

const OVERLAY_ID = 'lesson-overlay';
const CONTENT_ID = 'lesson-overlay-content';
const KIND_TO_SKIN = {
  computer:   'skin-terminal',
  book:       'skin-book',
  whiteboard: 'skin-whiteboard',
  display:    'skin-video',
  phone:      'skin-video',
  dialogue:   'skin-dialogue',
  npc:        'skin-dialogue',
  test:       'skin-terminal',
};

// What is open, for a reload of this tab: the same page of the same lesson.
const OPEN_KEY = 'ccq_open';
function keepOpen() {
  try {
    if (!_state.open || !_state.info) { sessionStorage.removeItem(OPEN_KEY); return; }
    sessionStorage.setItem(OPEN_KEY, JSON.stringify({ ..._state.info, scroll: _state.contentEl?.scrollTop || 0, minimized: _state.minimized }));
  } catch {}
}
window.addEventListener('pagehide', () => { if (_state.open) keepOpen(); });

// Called when the office stands again. True when a lesson or test came back.
export function restoreLessonOverlay() {
  let kept = null;
  try { kept = JSON.parse(sessionStorage.getItem(OPEN_KEY)); sessionStorage.removeItem(OPEN_KEY); } catch {}
  if (!kept?.chapterId || kept.station) return false;
  const gate = window.App?.canOpen?.(kept.isTest ? 'test' : 'lesson', kept);
  if (!gate?.ok) return false;
  _api.open(kept);
  window.App?.restoreTyped?.();
  if (kept.minimized) _api.toggleMinimize();
  // After toTop(), which runs once more on the next frame.
  requestAnimationFrame(() => requestAnimationFrame(() => { if (_state.contentEl) _state.contentEl.scrollTop = kept.scroll || 0; }));
  return true;
}

const _state = {
  el: null,
  info: null,
  contentEl: null,
  minimized: false,
  open: false,
  currentKind: null,
  // Hooks supplied by play.js so we can lock input + duck audio
  hooks: {
    setInputLocked: () => {},
    duckMusic:      () => {},
    restoreMusic:   () => {},
  },
};

function el(tag, attrs = {}, kids = []) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v;
    else if (k === 'style') e.style.cssText = v;
    else e.setAttribute(k, v);
  }
  for (const c of kids) {
    if (c == null) continue;
    e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return e;
}

function toTop() {
  const c = _state.contentEl;
  if (!c) return;
  c.scrollTop = 0;
  // Focus on the page itself: arrow keys and Page Down scroll it, Tab goes to
  // its first control. A field the page has focused by itself keeps the focus.
  const on = document.activeElement;
  if (!on || !c.contains(on) || on === c) { try { c.focus({ preventScroll: true }); } catch {} }
}

function ensureBuilt(host) {
  if (_state.el) return _state.el;
  const overlay = el('div', { id: OVERLAY_ID, class: 'lesson-overlay hidden' });
  // Header strip (chapter, minimize, close)
  const header = el('div', { class: 'lo-header' }, [
    el('div', { class: 'lo-eyebrow', id: 'lo-eyebrow' }, ['Chapter']),
    el('div', { class: 'lo-title', id: 'lo-title' }, ['Lesson']),
    el('div', { class: 'lo-actions' }, [
      (() => {
        const b = el('button', { class: 'lo-min-btn', type: 'button', 'aria-label': 'Minimize' }, []);
        b.innerHTML = window.Icons.svg('minus');
        b.addEventListener('click', () => _api.toggleMinimize());
        return b;
      })(),
      (() => {
        const b = el('button', { class: 'lo-close-btn', type: 'button', 'aria-label': 'Close' }, []);
        b.innerHTML = window.Icons.svg('close');
        b.addEventListener('click', () => _api.close());
        return b;
      })(),
    ]),
  ]);
  overlay.appendChild(header);
  // Body — lesson content goes here
  const content = el('div', { id: CONTENT_ID, class: 'lo-content', tabindex: '-1', style: 'outline:none' });
  overlay.appendChild(content);
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-labelledby', 'lo-title');
  // One element shows every lesson and test, so it kept the scroll position of the
  // last one: lesson 2 opened past its text (playtest 2026-12-23). A new page in
  // the window starts at its top; answers and results inside a page do not count.
  _state.observer = new MutationObserver((list) => {
    if (_state.open && list.some((m) => m.addedNodes.length)) toTop();
  });
  _state.observer.observe(content, { childList: true });
  // The overlay mounts INSIDE the play view container so it sits above
  // the canvas but below any other top-level dialogues.
  (host || document.body).appendChild(overlay);
  _state.el = overlay;
  _state.contentEl = content;
  return overlay;
}

const _api = {
  open(info) {
    const host = document.getElementById('play-canvas-host')?.parentElement || document.body;
    ensureBuilt(host);
    const isTest = !!(info.isTest || info.kind === 'test');
    const skin = KIND_TO_SKIN[isTest ? 'test' : info.kind] || 'skin-dialogue';
    _state.currentKind = isTest ? 'test' : (info.kind || 'npc');
    _state.info = { chapterId: info.chapterId, lessonId: info.lessonId, kind: info.kind, isTest };
    _state.el.className = `lesson-overlay ${skin}`;
    _state.minimized = false;

    // Lock movement input on play.js (set by mountLessonOverlay).
    try { _state.hooks.setInputLocked(true); } catch {}
    try { _state.hooks.duckMusic(); } catch {}

    // Set the dynamic skin metadata.
    const ch = window.CURRICULUM?.find(c => c.id === info.chapterId);
    const lesson = ch?.lessons.find(l => l.id === info.lessonId);
    document.getElementById('lo-eyebrow').innerHTML =
      ch ? `${window.Icons.chapter(ch.id)} ${ch.title}` : 'Chapter';
    document.getElementById('lo-title').textContent =
      isTest ? 'Chapter test' : (lesson ? lesson.title : 'Lesson');

    if (isTest) {
      // Render the chapter test into our content div via the existing
      // Test module (made target-aware). fromPlay must be set so the test's
      // exit/return buttons behave as in-world (close the overlay).
      try {
        if (window.App) {
          window.App._currentParams = { chapterId: info.chapterId, fromPlay: true };
        }
      } catch {}
      if (window.TestView?.renderTest) {
        window.TestView.renderTest(info.chapterId, _state.contentEl);
      } else {
        _state.contentEl.innerHTML = `<div style="padding:24px;color:#1a2744">
          Test runtime not loaded. (chapter ${info.chapterId})
        </div>`;
      }
    } else if (window.Lesson?.renderLesson) {
      // Render lesson content into our content div via the existing
      // Lesson module (modified to accept a target).
      // Stash params on App so the existing fromPlay flag inside
      // renderLesson works without a real route change.
      try {
        if (window.App) {
          window.App._currentParams = {
            chapterId: info.chapterId, lessonId: info.lessonId, fromPlay: true,
          };
        }
      } catch {}
      window.Lesson.renderLesson(info.chapterId, info.lessonId, _state.contentEl);
    } else {
      _state.contentEl.innerHTML = `<div style="padding:24px;color:#1a2744">
        Lesson runtime not loaded. (chapter ${info.chapterId})
      </div>`;
    }

    // Show with animation
    _state.el.classList.remove('hidden');
    _state.open = true;
    keepOpen();
    toTop();
    requestAnimationFrame(() => { _state.el?.classList.add('visible'); toTop(); });
  },

  close({ animateOut = true } = {}) {
    if (!_state.open) return;
    _state.open = false;
    keepOpen();
    try { _state.hooks.setInputLocked(false); } catch {}
    try { _state.hooks.restoreMusic(); } catch {}
    // After a test, the play view stayed alive, so start()'s promotion-flag
    // check never re-ran. Re-poll here: if a just-passed test set
    // 'ccq_promotion_for', this fires the in-world ceremony. Flag-gated, so
    // it's a safe no-op for lessons / non-passing closes.
    try { window.__playApi?.maybeRunPromotionCeremony?.(); } catch {}
    // Whoever taught the lesson now says where to go next, in their own bubble.
    try { window.__playApi?.queueNpcHandoff?.(); } catch {}
    if (_state.el) {
      _state.el.classList.remove('visible');
      _state.el.classList.remove('minimized');
      const t = animateOut ? 280 : 0;
      setTimeout(() => {
        if (_state.open) return;   // opened again meanwhile
        _state.el?.classList.add('hidden');
        if (_state.contentEl) _state.contentEl.innerHTML = '';
      }, t);
    }
  },

  toggleMinimize() {
    if (!_state.open || !_state.el) return;
    _state.minimized = !_state.minimized;
    _state.el.classList.toggle('minimized', _state.minimized);
    // While minimized, unlock movement so the player can walk around.
    try { _state.hooks.setInputLocked(_state.minimized ? false : true); } catch {}
  },

  isOpen() { return !!_state.open; },
  isMinimized() { return !!_state.open && _state.minimized; },
};

// Esc closes the window. With something typed in it (a test answer), Esc only
// makes it small, so nothing is lost; the small window stays until it is
// opened again or closed with its × button.
function onKey(e) {
  if (e.key !== 'Escape' || !_state.open || _state.minimized || document.querySelector('.modal-overlay')) return;
  e.preventDefault();
  closeOrShrink();
}
export function closeOrShrink() {
  const typed = [...(_state.contentEl?.querySelectorAll('textarea, input[type="text"], input:not([type])') || [])]
    .some((f) => f.value.trim());
  if (typed) _api.toggleMinimize();
  else _api.close();
}

export function mountLessonOverlay({ setInputLocked, duckMusic, restoreMusic } = {}) {
  _state.hooks.setInputLocked = setInputLocked || (() => {});
  _state.hooks.duckMusic       = duckMusic       || (() => {});
  _state.hooks.restoreMusic    = restoreMusic    || (() => {});
  document.addEventListener('keydown', onKey);   // the same function each time, so it is added once
  window.LessonOverlay = _api;
  return _api;
}

export function unmountLessonOverlay() {
  try { sessionStorage.removeItem(OPEN_KEY); } catch {}
  _state.observer?.disconnect();
  if (_state.el?.parentElement) _state.el.parentElement.removeChild(_state.el);
  _state.el = null;
  _state.contentEl = null;
  _state.open = false;
  _state.minimized = false;
}
