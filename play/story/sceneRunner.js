// sceneRunner.js — Kedash Protocol scripted scenes (SYS-03).
//
// Plays an ordered list of dialogue beats inside the SAME dialogue-card
// chrome openDialogue() uses (play.js owns the DOM element + typewriter;
// they're injected via initSceneRunner so this module stays DOM-thin and
// play.js stays narrative-agnostic).
//
// Scope is deliberately small (production plan risk R-2):
//   - linear beat list, no branching trees (`flags` on a beat, one per choice,
//     are handed to onComplete: play.js keeps them and may start another scene)
//   - a beat's `choices` array renders buttons; clicking ANY of them
//     advances to the same next beat (single-choice = flavor response)
//   - `action` is a STRING naming a handler registered by play.js via
//     registerSceneActions({ name: fn }) — the runner never touches the
//     scene graph or camera itself
//   - input stays locked for the duration; Esc (or the × button) aborts
//     WITHOUT marking the scene seen, so it re-offers later
//   - the completion callback fires only when the FINAL beat is advanced
//     past — closing early never burns the scene
//
// Beat shape: { speaker?: {name, role, portrait}, text, choices?: [..],
//               replies?: [..] (one per choice, opens the NEXT beat's text),
//               action?: 'handlerName', thought?: true (italic, the player
//               thinking), paper?: 'text on a sheet shown on the card',
//               first?: 'handlerName' (runs before the line; the beat waits for the
//               promise it returns, with no card on screen: a page to read) }
// Scene shape: { id, promptLabel?, speaker: {..}, beats: [..], endLabel? }
// What characters do during a line is written into the text as cues, see
// staging.js and the top of data/story_lines.js.

let ctx = null;          // injected by play.js (initSceneRunner)
const actions = {};      // name → fn, registered by play.js
let active = null;       // { def, idx, pitch, onComplete, onAbort }

export function initSceneRunner(c) {
  ctx = c;
}

export function registerSceneActions(map) {
  Object.assign(actions, map || {});
}

export function isSceneActive() {
  return !!active;
}

export function runScene(def, { pitch = 1.0, onComplete, onAbort } = {}) {
  if (!ctx || !def || !Array.isArray(def.beats) || !def.beats.length) return false;
  if (active) return false;        // one scene at a time
  active = { def, idx: 0, pitch, onComplete, onAbort, picks: [] };
  ctx.setInputLocked(true);
  ctx.playUi('confirm');
  _renderBeat();
  return true;
}

// Advance to the next beat (E / Enter / Continue button). When the
// typewriter is still revealing, the first press just skips to the full
// text — the second press advances. On a beat with choices that takes the
// highlighted (first) one; keys 1, 2, … pick any of them (chooseScene). A beat
// stays for at least MIN_BEAT_MS, so nobody runs through a scene by accident.
const MIN_BEAT_MS = 600;
const tooSoon = () => performance.now() - active.shownAt < MIN_BEAT_MS;
export function advanceScene() {
  if (!active || active.waiting) return;
  if (ctx.skipTypewriter()) return;              // reveal first
  chooseScene(0);
}

export function chooseScene(i) {
  if (!active || active.waiting || tooSoon()) return;
  ctx.getDialogueEl()?.querySelector(`.dlg-choice[data-choice="${i}"]`)?.click();
}

// Abort: close without marking seen. The trigger condition stays true,
// so the scene re-offers on the next approach.
export function abortScene() {
  if (!active) return;
  const onAbort = active.onAbort;
  _teardown();
  ctx.playUi('cancel');
  if (onAbort) { try { onAbort(); } catch (e) { console.warn('[scene] onAbort failed', e); } }
}

function _next(choice = 0) {
  if (!active) return;
  // Remembered only when the scene is finished: onComplete gets the flags picked.
  const { flags } = active.def.beats[active.idx];
  if (flags?.[choice]) active.picks.push({ flag: flags[choice], of: flags });
  if (active.idx >= active.def.beats.length - 1) {
    // Final beat completed — THIS is the only path that resolves the scene.
    const { onComplete, picks } = active;
    _teardown();
    ctx.playUi('confirm');
    if (onComplete) { try { onComplete(picks); } catch (e) { console.warn('[scene] onComplete failed', e); } }
    return;
  }
  // What the player picked is answered at the start of the next beat.
  active.lead = active.def.beats[active.idx].replies?.[choice] || '';
  active.idx++;
  _renderBeat();
}

function _teardown() {
  ctx.skipTypewriter();
  const d = ctx.getDialogueEl();
  ctx.clearPortrait?.();
  if (d) { d.classList.remove('visible'); d.innerHTML = ''; }
  active = null;
  ctx.setInputLocked(false);
}

function _esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function _renderBeat() {
  active.shownAt = performance.now();
  const { def, idx, pitch } = active;
  const beat = def.beats[idx];
  if (beat.first && actions[beat.first] && active.readAt !== idx) {
    const scene = active, el = ctx.getDialogueEl();
    scene.readAt = idx; scene.waiting = true;
    ctx.clearPortrait?.();
    if (el) { el.classList.remove('visible'); el.innerHTML = ''; }
    const go = () => { if (active === scene) { scene.waiting = false; _renderBeat(); } };
    Promise.resolve().then(actions[beat.first]).then(go, (e) => { console.warn(`[scene] "${beat.first}" failed`, e); go(); });
    return;
  }
  const sp = beat.speaker || def.speaker || { name: '???', role: '', portrait: '💬' };
  const isLast = idx >= def.beats.length - 1;

  let buttonsHtml;
  if (beat.choices && beat.choices.length) {
    buttonsHtml = beat.choices
      .map((c, i) => `<button class="${i ? 'btn-secondary' : 'btn-primary'} dlg-choice" data-choice="${i}">${beat.choices.length > 1 ? `<kbd class="dlg-key" aria-hidden="true">${i + 1}</kbd>` : ''}${_esc(c)}</button>`)
      .join('');
    if (beat.choices.length > 1) buttonsHtml += `<div class="dlg-keyhint">Press ${beat.choices.map((_, i) => i + 1).join(' or ')}. Enter takes the first one.</div>`;
  } else {
    buttonsHtml = `<button class="btn-primary dlg-choice" data-choice="0">${
      _esc(isLast ? (def.endLabel || '…') : 'Continue →')
    }</button>`;
  }

  const d = ctx.getDialogueEl();
  ctx.skipTypewriter();          // cancel any prior beat's typewriter
  d.innerHTML = `
    <div class="dlg-card">
      <button class="dlg-close" aria-label="Close">×</button>
      <div class="dlg-header">
        <div class="dlg-portrait">${window.Icons.svg('person')}</div>
        <div class="dlg-who">
          <div class="dlg-name">${_esc(sp.name || '')}</div>
          <div class="dlg-role">${_esc(sp.role || '')}</div>
        </div>
      </div>
      <div class="dlg-body${beat.thought ? ' dlg-thought' : ''}" data-typewriter></div>
      ${beat.paper ? `<div class="dlg-paper${/\n/.test(beat.paper) ? ' dlg-sheet' : ''}">${_esc(beat.paper)}</div>` : ''}
      <div class="dlg-actions">${buttonsHtml}</div>
    </div>
  `;
  d.classList.add('visible');
  // PORT-01: play.js puts the speaker's portrait on the card; the emoji stays
  // when it has none.
  try { ctx.showPortrait?.(d.querySelector('.dlg-portrait'), sp); }
  catch (e) { console.warn('[scene] portrait failed', e); }
  // Each beat in its speaker's own voice (Ines, Marcus and Maya all used to
  // share the default one).
  try { ctx.setSpeaker?.(sp); } catch {}
  const text = [active.lead, beat.text].filter(Boolean).join(' ');
  ctx.startTypewriter(d.querySelector('[data-typewriter]'), text, pitch);

  d.querySelector('.dlg-close').onclick = () => abortScene();
  for (const btn of d.querySelectorAll('.dlg-choice')) {
    btn.onclick = (e) => {
      if (e?.isTrusted && active && tooSoon()) return;   // a double click, a held key
      ctx.playUi('click');
      ctx.skipTypewriter();
      _next(Number(btn.dataset.choice) || 0);
    };
  }

  // Mid-scene staging hook — fire and forget; a missing or throwing
  // handler must never block the dialogue.
  if (beat.action) {
    const fn = actions[beat.action];
    if (fn) { try { fn(); } catch (e) { console.warn(`[scene] action "${beat.action}" failed`, e); } }
  }
}
