// loadingOverlay.js: the loading screen of the 3D office.
//
//   const overlay = createLoadingOverlay();
//   overlay.show('Loading the reception');
//   overlay.counted();   // all downloads have been started
//   overlay.setMessage('Building the reception');
//   overlay.hide();      // fades out and removes itself
//
// The bar and the numbers come from the real downloads (loadQueue.js
// progress()): finished files plus the part of each running file that is here.
import { beginProgress, endProgress, progress } from '../loadQueue.js';
import { reducedMotion } from '../ui/motion.js';

export function createLoadingOverlay() {
  const calm = reducedMotion();
  const root = document.createElement('div');
  root.id = 'ccq-loading-overlay';
  root.setAttribute('role', 'status');
  Object.assign(root.style, {
    position: 'fixed', inset: '0', zIndex: '9999',
    display: 'none', alignItems: 'center', justifyContent: 'center',
    background: 'rgba(15, 23, 42, 0.97)', color: '#e9eef3',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    transition: calm ? 'none' : 'opacity 0.3s ease', opacity: '0',
  });
  root.innerHTML = `
    <div style="text-align:center;max-width:320px;padding:24px">
      <div data-title style="font-size:18px;margin-bottom:14px;color:#f3e7d2"></div>
      <div data-bar role="progressbar" aria-label="Loading" aria-valuemin="0" aria-valuemax="100"
        style="width:260px;height:6px;background:rgba(255,255,255,0.16);border-radius:3px;overflow:hidden;margin:0 auto">
        <div data-fill style="width:0%;height:100%;background:#c9a44c;${calm ? '' : 'transition:width 0.2s ease'}"></div>
      </div>
      <div data-count aria-hidden="true" style="font-size:14px;margin-top:10px;color:#c3ccd8;min-height:20px"></div>
    </div>`;
  document.body.appendChild(root);
  const $ = (k) => root.querySelector(`[data-${k}]`);
  let shown = 0, timer = 0, counted = false;

  function paint() {
    const p = progress();
    if (!counted || !p.total) return;
    shown = Math.max(shown, Math.round(p.fraction * 100));   // more files can join: never run backwards
    $('fill').style.width = shown + '%';
    $('bar').setAttribute('aria-valuenow', shown);
    $('count').textContent = p.done < p.total
      ? `${p.done} of ${p.total} files, ${(p.bytes / 1e6).toFixed(1)} MB so far`
      : 'Everything is here';
  }

  return {
    show(message = 'Loading') {
      $('title').textContent = message;
      root.style.display = 'flex';
      if (calm) root.style.opacity = '1';
      // double-RAF so display change registers before opacity transition
      else requestAnimationFrame(() => requestAnimationFrame(() => { root.style.opacity = '1'; }));
      beginProgress();
      timer = setInterval(paint, 120);
    },
    // Every file is on the list now: before this the bar would show a share of
    // an unfinished list.
    counted() { counted = true; paint(); },
    setMessage(message) { $('title').textContent = message; paint(); },
    hide() {
      clearInterval(timer);
      endProgress();
      root.style.opacity = '0';
      root.style.pointerEvents = 'none';
      setTimeout(() => root.remove(), calm ? 0 : 320);
    },
  };
}
