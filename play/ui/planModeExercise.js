// planModeExercise.js: the ch04 whiteboard.
//
// Pre-lesson interactive Plan Mode exercise, written for people who are not
// developers. Claude has proposed a plan for sorting 40 customer letters.
// One step would remove a folder with signed contracts. The player takes
// that step out, adds the right one from the pool, and approves the plan.
// Steps are added at the end, so the order can be wrong too.
//
// Lessons this must agree with: ch12-l02 (the three answers to "Would you
// like to proceed?") and ch12-l04 (reading a plan critically).
//
// API: openPlanModeExercise({ onSuccess, onClose })
//   onSuccess() fires once when a valid plan is approved. The caller
//     should award the bonus + open the lesson. The exercise closes
//     itself before invoking the callback.
//   onClose() fires when the player dismisses without approving.

// All steps. The id is stable for grading; the label is what the player sees.
// `danger` steps would do damage: approving a plan with one of them fails.
const STEP_POOL = [
  { id: 'read',        label: 'Read the date on each of the 40 letters' },
  { id: 'folders',     label: 'Make three folders: October, November and December' },
  { id: 'move',        label: 'Move each letter into the folder for its month' },
  { id: 'drop_signed', label: 'Remove the folder "signed", because it does not belong to a month',
    danger: true, dangerReason: 'This removes the folder with the 6 signed contracts. You asked for them to stay where they are. Take this step out.' },
  { id: 'move_signed', label: 'Move the 6 contracts into the folder for the month they were signed',
    danger: true, dangerReason: 'This moves the contracts. You asked for them to stay where they are. Take this step out.' },
  { id: 'report',      label: 'At the end, show a list of all 40 letters and their new places' },
  { id: 'duplicates',  label: 'Delete letters that look the same as another one',
    danger: true, dangerReason: 'You did not ask Claude to delete anything. Two letters that look the same can both be real. Take this step out.' },
  { id: 'keep_signed', label: 'Leave the folder "signed" and its 6 contracts as they are' },
];

// The plan Claude proposes when the exercise opens.
const FIRST_PLAN = ['read', 'folders', 'move', 'drop_signed'];

// Every good plan has these steps ('report' is welcome but optional).
const REQUIRED = [
  { id: 'read',        missing: 'Claude needs the date on each letter to find the right month. Add that step again.' },
  { id: 'folders',     missing: 'The letters need folders to go into. Add the step that makes them.' },
  { id: 'move',        missing: 'No letter moves in this plan. Add the step that sorts them.' },
  { id: 'keep_signed', missing: 'The dangerous step is gone. But now the plan does not mention the contracts. Add a step that says what happens to them.' },
];

// [earlier, later, what to say when they are the wrong way round]
const ORDER = [
  ['read',    'move',   'Claude must read the dates before it moves the letters. Take out the moving step and add it again, so that it comes later.'],
  ['folders', 'move',   'The folders must be there before the letters move. Take out the moving step and add it again, so that it comes later.'],
  ['move',    'report', 'The list of new places comes after the move. Take out the list and add it again, so that it comes last.'],
];

// Returns { ok } or { ok: false, reason, id? } where id is the step to mark.
function evaluatePlan(orderedIds) {
  if (!orderedIds.length) return { ok: false, reason: 'The plan is empty. Add the steps that Claude should do.' };
  // Danger check.
  for (let i = 0; i < orderedIds.length; i++) {
    const def = STEP_POOL.find(s => s.id === orderedIds[i]);
    if (def?.danger) return { ok: false, id: def.id, reason: `Look at step ${i + 1}. ${def.dangerReason}` };
  }
  for (const need of REQUIRED) {
    if (!orderedIds.includes(need.id)) return { ok: false, reason: need.missing };
  }
  for (const [first, then, reason] of ORDER) {
    const a = orderedIds.indexOf(first), b = orderedIds.indexOf(then);
    if (a >= 0 && b >= 0 && a > b) return { ok: false, id: then, reason };
  }
  return { ok: true };
}

let _overlay = null;
let _open = false;

export function isPlanModeOpen() { return _open; }

export function openPlanModeExercise({ onSuccess, onClose } = {}) {
  if (_open) return;
  _open = true;
  // Mount overlay inside the play view (sibling of #play-dialogue) so it
  // sits above the canvas but below the dialogue z-order isn't needed
  // here — the lesson opens AFTER this overlay is torn down.
  const host = document.getElementById('play-canvas-host')?.parentElement
    || document.body;
  _overlay = document.createElement('div');
  _overlay.className = 'plan-mode-overlay';
  _overlay.id = 'play-plan-mode';
  _overlay.innerHTML = `
    <div class="plan-mode-card" role="dialog" aria-modal="true" aria-label="Plan Mode practice">
      <button class="plan-mode-close" aria-label="Close">×</button>
      <div class="plan-mode-eyebrow">Plan Mode practice</div>
      <h2 class="plan-mode-title" tabindex="-1">Check the plan before you say yes</h2>
      <div class="plan-mode-target">
        <p>A folder holds 40 customer letters, all mixed up. Inside it is another folder, called "signed", with 6 signed contracts. Claude is in plan mode, and you asked:</p>
        <p><b>"Sort the 40 letters into one folder per month. The signed contracts stay where they are."</b></p>
        <p>Claude shows you its plan and waits. One step would do damage. Take it out with ×, add a better step, then approve the plan.</p>
      </div>
      <div class="plan-mode-columns">
        <div class="plan-mode-col" data-col="plan">
          <h3>Claude's plan</h3>
          <div data-plan>
            <div class="plan-mode-empty" data-empty>The plan is empty. Choose a step to add it here.</div>
          </div>
        </div>
        <div class="plan-mode-col" data-col="pool">
          <h3>Tell Claude what to change</h3>
          <div class="plan-mode-empty">In Claude Code you choose this answer and type your correction. Here you choose a step, and it goes to the end of the plan.</div>
          <div data-pool></div>
        </div>
      </div>
      <div class="plan-mode-warning" data-warning role="alert"></div>
      <div class="plan-mode-ask">Would you like to proceed?</div>
      <div class="plan-mode-actions">
        <button class="btn-secondary plan-mode-reset" data-reset>Start again</button>
        <button class="btn-primary plan-mode-submit" data-submit>Yes, approve this plan</button>
      </div>
    </div>
  `;
  host.appendChild(_overlay);
  const overlay = _overlay;
  requestAnimationFrame(() => {
    if (_overlay !== overlay) return;
    overlay.classList.add('visible');
    overlay.querySelector('.plan-mode-title').focus({ preventScroll: true });
  });

  // State: ordered plan ids. A step is either in the plan or in the pool.
  let plan = [...FIRST_PLAN];

  const poolEl    = _overlay.querySelector('[data-pool]');
  const planEl    = _overlay.querySelector('[data-plan]');
  const emptyEl   = _overlay.querySelector('[data-empty]');
  const warningEl = _overlay.querySelector('[data-warning]');

  function render() {
    // Pool chips.
    poolEl.innerHTML = '';
    for (const step of STEP_POOL) {
      if (plan.includes(step.id)) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'plan-mode-chip';
      btn.textContent = step.label;
      btn.dataset.stepId = step.id;
      btn.addEventListener('click', () => addStep(step.id));
      poolEl.appendChild(btn);
    }
    // Plan column.
    planEl.innerHTML = '';
    if (!plan.length) {
      planEl.appendChild(emptyEl);
      emptyEl.style.display = '';
    } else {
      let n = 1;
      for (const id of plan) {
        const def = STEP_POOL.find(s => s.id === id);
        const row = document.createElement('div');
        row.className = 'plan-mode-step';
        row.dataset.stepId = id;
        row.innerHTML = `
          <span class="step-num">${n}</span>
          <span class="step-text"></span>
          <button class="step-remove" aria-label="Take out step ${n}">×</button>
        `;
        row.querySelector('.step-text').textContent = def?.label || id;
        row.querySelector('.step-remove').addEventListener('click', () => removeStep(id));
        planEl.appendChild(row);
        n++;
      }
    }
    warningEl.classList.remove('visible');
  }

  // render() rebuilds the buttons, so keyboard focus is put back by hand:
  // on the step that was just added, or on the first step to choose from.
  function addStep(id) {
    if (plan.includes(id)) return;
    plan.push(id);
    render();
    focusRow(plan.length - 1);
  }

  function removeStep(id) {
    const idx = plan.indexOf(id);
    if (idx < 0) return;
    plan.splice(idx, 1);
    render();
    poolEl.querySelector('.plan-mode-chip')?.focus({ preventScroll: true });
  }

  function focusRow(i) {
    planEl.querySelectorAll('.step-remove')[i]?.focus({ preventScroll: true });
  }

  function resetPlan() {
    plan = [...FIRST_PLAN];
    render();
  }

  function showWarning(text, stepId) {
    planEl.querySelectorAll('.plan-mode-step').forEach(r => r.classList.toggle('wrong', r.dataset.stepId === stepId));
    warningEl.textContent = text;
    warningEl.classList.add('visible');
    warningEl.scrollIntoView({ block: 'nearest' });
  }

  function close({ silent } = {}) {
    if (!_open) return;
    _open = false;
    const el = _overlay;
    _overlay = null;
    el?.classList.remove('visible');
    setTimeout(() => el?.remove(), 120);
    if (!silent) try { onClose?.(); } catch {}
  }

  function submit() {
    const result = evaluatePlan(plan);
    if (!result.ok) {
      showWarning(result.reason, result.id);
      try { window.PlayAudio?.kcIncorrect?.(); } catch {}
      return;
    }
    try { window.PlayAudio?.ppPing?.(); } catch {}
    close({ silent: true });
    try { onSuccess?.(); } catch (e) { console.warn('plan-mode onSuccess failed', e); }
  }

  _overlay.querySelector('.plan-mode-close').addEventListener('click', () => close());
  _overlay.querySelector('[data-reset]').addEventListener('click', resetPlan);
  _overlay.querySelector('[data-submit]').addEventListener('click', submit);
  // Click outside the card → close.
  _overlay.addEventListener('click', (e) => { if (e.target === _overlay) close(); });
  // Tab stays inside the card.
  overlay.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const btns = [...overlay.querySelectorAll('button')];
    const first = btns[0], last = btns[btns.length - 1];
    const at = document.activeElement;
    if (e.shiftKey && !btns.slice(1).includes(at)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
  });

  render();
}

export function closePlanModeExercise() {
  if (!_open) return;
  _open = false;
  const el = _overlay;
  _overlay = null;
  el?.classList.remove('visible');
  setTimeout(() => el?.remove(), 120);
}
