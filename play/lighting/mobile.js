// Single source of truth for mobile detection inside the play module.
// Used by lighting (shadow-map size + count) and post-fx (bloom resolution,
// grain on/off). Mirrors the existing CSS heuristic
// (@media (hover: none) and (pointer: coarse)).
// Asked several times a frame, so the query is made once; `matches` stays live.
let _touch = null, _phoneName = false;
export function isMobile() {
  if (typeof window === 'undefined') return false;
  if (!_touch) {
    _touch = window.matchMedia?.('(hover: none) and (pointer: coarse)') || { matches: false };
    _phoneName = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
  }
  // Coarse pointer / no hover ⇒ touch device; else the browser's own name
  return _touch.matches || _phoneName;
}

// Pixel ratio capped tighter on mobile; full DPR on desktop is already
// capped to 2 by setupRenderer.
export function effectivePixelRatio() {
  const dpr = window.devicePixelRatio || 1;
  return isMobile() ? Math.min(1.25, dpr) : Math.min(2, dpr);
}
