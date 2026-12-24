// phone.js: what you type in stays visible above the on-screen keyboard.
//
// A phone's keyboard does not make the page smaller; it only covers it
// (window.visualViewport is what is left). While a text box has the focus and
// a good part of the height is gone, this sets
//   <body class="kb-open">       and "kb-short" when under 260 px are left
//   --vv-top, --vv-h, --kb       the visible part, and the covered part
// ui/phone.css moves the panel there, and reveal() scrolls the box and the
// button that sends it into view. Nothing happens with a real keyboard.
(function () {
  const vv = window.visualViewport;
  if (!vv) return;
  const TYPES = /^(text|search|number|email|url|tel|password|)$/;
  // The box together with the button beside or under it.
  const GROUPS = '.pt-inputrow, .st-line';
  const SENDS = { 'test-submission': '#submit-test', 'warm-up-text': '.warm-up-actions' };
  const sendOf = (f) => {
    const box = f.closest('.modal, .product-lab-card') || f.closest('.test-view, .lesson-content') || document.body;
    return box.querySelector(SENDS[f.id] || (box.matches('.modal, .product-lab-card') ? '.modal-danger-btn, [data-submit], .btn-primary' : 'x-none'));
  };
  const root = document.documentElement;
  const full = {};          // the tallest view seen, per width: the height without a keyboard
  let open = false, timer = 0;

  const field = () => {
    const f = document.activeElement;
    if (!f || f.readOnly || f.disabled) return null;
    return f.tagName === 'TEXTAREA' || (f.tagName === 'INPUT' && TYPES.test(f.getAttribute('type') || '')) ? f : null;
  };
  const coarse = () => matchMedia('(pointer: coarse)').matches;

  function update() {
    const h = vv.height * vv.scale, w = Math.round(vv.width * vv.scale), f = field();
    if (!f || !full[w]) full[w] = Math.max(f ? 0 : h, window.innerHeight, full[w] && f ? full[w] : 0);
    const on = !!f && coarse() && full[w] - h > 110;
    if (on) {
      root.style.setProperty('--vv-top', `${Math.round(vv.offsetTop)}px`);
      root.style.setProperty('--vv-h', `${Math.round(vv.height)}px`);
      root.style.setProperty('--kb', `${Math.max(0, Math.round(window.innerHeight - vv.offsetTop - vv.height))}px`);
    }
    document.body.classList.toggle('kb-open', on);
    document.body.classList.toggle('kb-short', on && vv.height < 260);
    if (on && !open) requestAnimationFrame(() => reveal(f));
    open = on;
  }

  function reveal(f) {
    if (!f.isConnected) return;
    const top = vv.offsetTop + 6, bottom = vv.offsetTop + vv.height - 8;
    const a = (f.closest(GROUPS) || f).getBoundingClientRect();
    const send = sendOf(f);
    let to = a.bottom;
    if (send) { const s = send.getBoundingClientRect(); if (s.height && s.bottom > a.top && s.bottom - a.top < bottom - top) to = Math.max(to, s.bottom); }
    // First so that the end is visible, then never so far that the start is not.
    let by = Math.max(0, to - bottom);
    if (a.top - by < top) by = a.top - top;
    if (Math.abs(by) < 1) return;
    for (let s = f.parentElement; s; s = s.parentElement) {
      if (s.scrollHeight > s.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(s).overflowY)) { s.scrollTop += by; return; }
    }
  }

  // After the focus is gone, wait: a tap on "Send" takes it away before the tap
  // counts, and the button must still be under the finger then.
  const later = (ms) => { clearTimeout(timer); timer = setTimeout(update, ms); };
  vv.addEventListener('resize', () => { if (field()) { update(); if (open) reveal(field()); } else later(300); });
  vv.addEventListener('scroll', () => { if (open && field()) update(); });
  window.addEventListener('orientationchange', () => later(400));
  document.addEventListener('focusin', () => { update(); later(350); });
  document.addEventListener('focusout', () => later(300));
  update();
})();
