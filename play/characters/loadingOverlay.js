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
    background: 'linear-gradient(180deg, #17223f, var(--k-ink-900, #0b1226))', color: 'var(--k-text, #e8edf8)',
    fontFamily: 'var(--font-body, system-ui, sans-serif)',
    transition: calm ? 'none' : 'opacity 0.3s ease', opacity: '0',
  });
  root.innerHTML = `
    <div style="text-align:center;max-width:320px;padding:24px">
      <div style="width:190px;margin:0 auto 26px">${window.Icons?.wordmark() || ''}</div>
      <div data-title style="font:700 19px/1.3 var(--k-serif, Georgia, serif);margin-bottom:14px;color:var(--k-cream, #f8efd8)"></div>
      <div data-bar role="progressbar" aria-label="Loading" aria-valuemin="0" aria-valuemax="100"
        style="width:260px;height:6px;background:rgba(255,255,255,0.16);border-radius:3px;overflow:hidden;margin:0 auto">
        <div data-fill style="width:0%;height:100%;background:var(--k-gold, #d9b45b);${calm ? '' : 'transition:width 0.2s ease'}"></div>
      </div>
      <div data-count aria-hidden="true" style="font-size:14px;margin-top:10px;color:#c3ccd8;min-height:20px"></div>
    </div>`;
  document.body.appendChild(root);
  const $ = (k) => root.querySelector(`[data-${k}]`);
  let shown = 0, timer = 0, counted = false, exitTimer = 0, track = null, gone = false;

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
      if (gone) return;
      $('title').textContent = message;
      root.style.display = 'flex';
      if (calm) root.style.opacity = '1';
      // double-RAF so display change registers before opacity transition
      else requestAnimationFrame(() => requestAnimationFrame(() => { root.style.opacity = '1'; }));
      track = beginProgress();
      timer = setInterval(paint, 120);
    },
    // Every file is on the list now: before this the bar would show a share of
    // an unfinished list.
    counted() { counted = true; paint(); },
    setMessage(message) { $('title').textContent = message; paint(); },
    // A slow line: after a few seconds, a way out that is not the browser's.
    offerExit(leave, after = 8000) {
      exitTimer = setTimeout(() => {
        const box = document.createElement('div');
        box.style.cssText = 'margin-top:26px;font-size:15px;line-height:1.5';
        box.innerHTML = `<p style="margin:0 0 12px">A slow connection? You can do every lesson and test without the 3D office.</p>
          <button type="button" class="btn-primary" style="min-height:44px">Go to the lessons</button>`;
        box.querySelector('button').addEventListener('click', () => { this.hide(); leave(); });
        root.firstElementChild.appendChild(box);
      }, after);
    },
    hide() {   // safe to call twice
      if (gone) return;
      gone = true;
      clearTimeout(exitTimer);
      clearInterval(timer);
      endProgress(track);
      root.style.opacity = '0';
      root.style.pointerEvents = 'none';
      setTimeout(() => root.remove(), calm ? 0 : 320);
    },
  };
}
