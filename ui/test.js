// ── Dual-track test view ─────────────────────────────────────────────────
// Each chapter exposes two evaluation paths:
//   • Hands-on test: the player makes something in their practice folder, in
//                  their own words, and runs one command. The run uses it once and
//                  prints the files; the GAME judges what was printed (criteria of
//                  type part and diff in engine/evaluator.js). Claude is never
//                  asked whether the work is good. The attempt's code also picks
//                  the details of the task (Evaluator.fillTest).
//                  Pasted = "self-reported" (60 % of the points, outlined Playbook
//                  piece); run by the local server = "verified" (all of it). A
//                  verified run can upgrade an earlier self-reported pass.
//   • Quiz: 6 multiple-choice questions drawn from the chapter's pool. A failed
//                  try means a short wait and other questions.
// These two names are the only ones the player sees; both together are "the
// chapter test". (In the code they are still practicalTest / theoreticalTest.)
// Either one passes the chapter (Progress.isChapterTestPassed). The points are kept
// per chapter (Progress.payChapterTest). The mode preference persists per
// chapter in localStorage so the player's choice sticks across reloads.

const TEST_MODE_KEY_PREFIX = 'ccq_test_mode_';
const TEST_MODE_PRACTICAL = 'practical';
const TEST_MODE_THEORETICAL = 'theoretical';

// ── Your Own Playbook ────────────────────────────────────────────────────────
// Each hands-on test makes one REAL file in the player's practice folder. The
// run that passes the test has read that file, so the pass is the proof.
const PLAYBOOK_PIECES = {
  ch01: 'a starter CLAUDE.md',
  ch02: 'your Business Brain',
  ch03: 'a short, sharp CLAUDE.md',
  ch04: 'your memory map',
  ch05: 'your first saved prompt',
  ch06: 'a rule for safe edits',
  ch07: 'your notes on a full session',
  ch08: 'your first skill',
  ch09: 'a skill that learns',
  ch10: 'your model choices',
  ch11: 'your own slash command',
  ch12: 'a plan you corrected',
  ch13: 'an MCP connection',
  ch14: 'a subagent',
  ch15: 'your guardrails',
  ch16: 'a job that runs from one line',
};

// Every test needs one real `claude -p … --output-format json` run with this
// attempt's code in it (test.evidence in the curriculum). It is a must-pass item.
function evidenceCriteria(test) {
  return test.evidence ? [{
    type: 'evidence', value: test.evidence, weight: 3, required: true,
    description: 'A Claude Code run with your code in it',
  }] : [];
}

// Why a paste holds no usable run (Evaluator.findRun), in plain words.
const RUN_PROBLEMS = {
  'empty': 'The answer box is empty. Run the command, copy everything it prints, and paste it here.',
  'no-run': 'This is not what the command prints. The output is one long block that starts with `{` and has the word `session_id` in it. Copy all of it.',
  'cut-short': 'The output was cut short. Run the command in your terminal, not inside Claude, and copy everything from the first `{` to the last `}`.',
  'error-run': 'Claude Code stopped with an error. Read what it says in the output, fix that, and run the command again.',
  'incomplete': 'Parts of the output are missing. Copy everything from the first `{` to the last `}`.',
  'numbers': 'The numbers in this output do not belong together. Run the command again and copy everything it prints, without changing it.',
  'no-code': 'Your code is not in Claude\'s answer. Copy the command from this page again, with the code at the end.',
  'old-code': 'This run has an older code in it. Copy the command from this page again and run it once more.',
  'reused': 'You already used this run for another test. Every test needs its own run: use the command on this page.',
  'wrong-model': 'This run used a different model. Copy the whole command: the part with `--model` picks the right one.',
  'few-subagents': 'Not enough subagents ran. Check that your subagent file is in place, close Claude with `/exit`, and run the command again.',
};

function needsNonce(test) {
  return !!test.evidence;
}

// Curriculum text uses `code` and **bold**. `<name>` placeholders inside code
// must be escaped or the browser swallows them as tags.
function inlineMd(text) {
  return String(text || '')
    .replace(/`([^`\n]+)`/g, (_, c) => `<code>${c.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code>`)
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
}

// A long line for the player to send is shown as a block with a Copy button.
// Every `code` pair is matched in order, short ones too: looking for long ones
// only paired the end of one with the start of the next (chapter 13, 2026-12-22).
function stepHtml(text) {
  const blocks = [];
  const out = inlineMd(String(text).replace(/`([^`\n]+)`/g, (all, c) => {
    if (c.length < 60) return all;
    blocks.push(c);
    return `\u0001${blocks.length - 1}\u0001`;
  }));
  return out.replace(/\u0001(\d+)\u0001/g, (_, i) => `<pre class="brief-say"><code>${_storyEscapeHtml(blocks[i])}</code></pre>`);
}

// The one card above the answer box: who is asking, what they want, what to
// do step by step, and the one command whose output is the answer.
function buildBrief(test, nonce, picker = '') {
  const cmd = _storyEscapeHtml(String(test.evidence?.prompt || '').replace(/\{nonce\}/g, nonce || 'YOUR-CODE'));
  const steps = [
    ...(test.ownStart ? [] : [{ do: 'Open a terminal, go to your practice folder with `cd kedash-support`, and type `claude`.', see: 'Claude\'s start screen, with `kedash-support` in it. Something else? Open "Stuck?" below.' }]),
    ...(test.steps || []),
  ];
  return `
    <section class="brief">
      <div class="brief-from">
        <span class="brief-avatar" data-person="${_storyEscapeHtml(test.scenarioFrom)}" aria-hidden="true">${Icons.svg('person')}</span>
        <span><strong>${test.scenarioFrom}</strong><br><small>${test.scenarioRole}</small></span>
      </div>
      <div class="brief-text">${inlineMd(test.scenario)}</div>
      ${picker}
      ${test.id === 'ch01-test' ? `
      <div class="brief-install">
        <strong>First time? Install Claude Code before you start.</strong>
        Windows, in PowerShell:
        <pre class="brief-command"><code>irm https://claude.ai/install.ps1 | iex</code></pre>
        Mac or Linux, in the terminal:
        <pre class="brief-command"><code>curl -fsSL https://claude.ai/install.sh | bash</code></pre>
        Wait until it says it is done, then <strong>close the terminal and open a new one</strong>. Already installed? Skip this.
        <details class="brief-install-fix">
          <summary>Windows still says <code>claude</code> is "not recognized"?</summary>
          The installer sometimes ends with a note that <code>.local\\bin</code> "is not in your PATH". That means Windows does not know where Claude Code was put. Paste these two lines in PowerShell and press Enter:
          <pre class="brief-command"><code>\$currentPath = [Environment]::GetEnvironmentVariable('PATH', 'User')
[Environment]::SetEnvironmentVariable('PATH', ("\$currentPath;\$env:USERPROFILE\\.local\\bin" -replace ';+', ';').TrimStart(';'), 'User')</code></pre>
          Nothing is printed, and that is normal. Close PowerShell, open a new window, and type <code><span style="white-space:nowrap">claude --version</span></code>. A version number means it is fixed.
        </details>
      </div>` : ''}
      <h2 class="brief-heading">What to do</h2>
      <ol class="brief-list">
        ${steps.map(s => `<li>${stepHtml(s.do)}${s.see ? `<div class="brief-see"><strong>You should see:</strong> ${stepHtml(s.see)}</div>` : ''}</li>`).join('')}
        <li>Hand it in. Close Claude with <code>/exit</code>, so you are back in the terminal, still in <code>kedash-support</code>. Then run this:
          <pre class="brief-command"><code>${cmd.replace(/--[\w-]+|KDQ-\w+/g, '<span style="white-space:nowrap">$&</span>')}</code></pre>
          ${test.runNote ? `<div class="brief-see">${inlineMd(test.runNote)}</div>` : ''}
          <div class="brief-see"><strong>You should see:</strong> one long block that starts with <code>{</code>. In it Claude prints your files, and what it made with them. Claude does not judge your work. The game reads what was printed and checks it against the task. The code at the end is only for this try.</div></li>
      </ol>
      <p class="brief-advice"><strong>Want a second opinion first?</strong> Ask Claude, before the last step, which part of your work is the weakest and why. That is advice. It gives no points, and it can be wrong.</p>
    </section>`;
}

function buildHelp(test, nonce) {
  return `
    <details class="brief-help">
      <summary>Stuck?</summary>
      <p class="brief-hint">${inlineMd(test.hint)}</p>
      ${(test.stuck || []).length ? `<h3>What most often goes wrong here</h3>
      <dl class="brief-stuck">${test.stuck.map(s => `<dt>${inlineMd(s.when)}</dt><dd>${inlineMd(s.fix)}</dd>`).join('')}</dl>` : ''}
      <h3>With every test</h3>
      <ul>
        <li>The terminal says <code>claude</code> is "not recognized" or "command not found"? Claude Code is not on this computer yet. Install it once: in Windows PowerShell paste <code>irm https://claude.ai/install.ps1 | iex</code>, on a Mac or Linux paste <code>curl -fsSL https://claude.ai/install.sh | bash</code>, and press Enter. Wait until it says it is done, then <strong>close the terminal and open a new one</strong>, type <code>cd kedash-support</code> and then <code>claude</code>. The first time, your browser opens so you can sign in (a paid Claude plan or an API key is needed). Still "not recognized" in the new window on Windows? Windows does not know where Claude Code was put. Paste these two lines in PowerShell, press Enter, then open a new window again:<pre class="brief-command"><code>\$currentPath = [Environment]::GetEnvironmentVariable('PATH', 'User')
[Environment]::SetEnvironmentVariable('PATH', ("\$currentPath;\$env:USERPROFILE\\.local\\bin" -replace ';+', ';').TrimStart(';'), 'User')</code></pre>The official <a href="https://code.claude.com/docs/en/troubleshoot-install" target="_blank" rel="noopener">install help</a> has the same fix and the one for Mac. The lesson "Installation &amp; Setup" in Chapter 1 explains each step.</li>
        <li>If the terminal says it can't find the file or folder, you are probably in the wrong place. Open a new terminal window and type <code>cd kedash-support</code>.</li>
        <li>A check did not pass? Repair that part in Claude, and run the command again. You can try as often as you like.</li>
        ${nonce ? `<li>Your code is <code>${nonce}</code>. It is already in the command. After a try that does not pass, you get a new one${test.freshOnFail ? ', and other questions with it' : '. The task stays the same'}.</li>` : ''}
      </ul>
    </details>`;
}

function getStoredTestMode(chapterId) {
  try {
    const v = localStorage.getItem(TEST_MODE_KEY_PREFIX + chapterId);
    if (v === TEST_MODE_THEORETICAL || v === TEST_MODE_PRACTICAL) return v;
  } catch {}
  return TEST_MODE_PRACTICAL;
}

function setStoredTestMode(chapterId, mode) {
  try { localStorage.setItem(TEST_MODE_KEY_PREFIX + chapterId, mode); } catch {}
}

// ── Mobile practical banner ──────────────────────────────────────────────
// Hands-on tests need a real terminal on a computer. On a phone, offer the
// Quiz up front instead of letting the player hit a wall.
const MOBILE_NOTE_KEY = 'ccq_mobile_practical_note';

function isProbablyMobile() {
  try {
    return window.matchMedia('(pointer: coarse)').matches &&
           window.matchMedia('(max-width: 820px)').matches;
  } catch {
    return (navigator.maxTouchPoints || 0) > 1 && Math.min(screen.width, screen.height) < 820;
  }
}

function isMobileNoteDismissed() {
  try { return localStorage.getItem(MOBILE_NOTE_KEY) === '1'; } catch { return false; }
}

function dismissMobileNote() {
  try { localStorage.setItem(MOBILE_NOTE_KEY, '1'); } catch {}
}

// ── Story surfacing (Kedash Protocol) — 2D post-pass memo ───────────────────
// The 3D office shows a one-shot postPassOnceByTier line when the player
// talks to the test NPC after newly passing. Players living in the 2D view
// never see those — so after a passing PRACTICAL submission we render the
// same line as an internal memo card, burning the SAME `postpass:` flag
// play.js uses so a line never plays twice across the two views.

// Exact replica of play.js resolveByTier: among keys T0..T7, the highest
// TN <= tier wins.
function storyResolveByTier(map, tier) {
  if (!map) return null;
  let bestN = -1, bestVal = null;
  for (const key of Object.keys(map)) {
    const n = parseInt(String(key).slice(1), 10);
    if (Number.isFinite(n) && n <= tier && n > bestN) { bestN = n; bestVal = map[key]; }
  }
  return bestN >= 0 ? { key: `T${bestN}`, value: bestVal } : null;
}

// STORY_LINES ids for test NPCs: hand-built cast for ch01/ch02, auto-spawned
// assessors ('auto-chNN-test') for everyone else — mirrors play.js spawning.
function storyNpcIdForChapter(chId) {
  if (chId === 'ch01') return 'sarah';
  if (chId === 'ch02') return 'noor';
  return 'auto-' + chId + '-test';
}

// Prefer the live Story module (3D bundle loaded); else a format-exact
// read/write fallback over localStorage `ccq_story`. getTier replicates
// play/story/storyState.js deriveTier verbatim against the same save.
function storyApi() {
  if (window.Story) return window.Story;
  const KEY = 'ccq_story';
  const load = () => {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return { schemaVersion: 1, scenesSeen: [], collectiblesRead: [], epilogue: false, flags: {} };
      const s = JSON.parse(raw);
      return {
        schemaVersion: 1,
        scenesSeen: Array.isArray(s.scenesSeen) ? s.scenesSeen : [],
        collectiblesRead: Array.isArray(s.collectiblesRead) ? s.collectiblesRead : [],
        epilogue: !!s.epilogue,
        flags: (s.flags && typeof s.flags === 'object') ? s.flags : {},
      };
    } catch {
      return { schemaVersion: 1, scenesSeen: [], collectiblesRead: [], epilogue: false, flags: {} };
    }
  };
  const state = load();
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  };
  const sceneSeen = (id) => state.scenesSeen.includes(id);
  const passed = (progress, testId) =>
    !!(window.Progress && progress && window.Progress.isTestCleared(progress, testId));
  return {
    getTier() {
      // VERBATIM replica of storyState.js deriveTier(progress).
      const progress = window.App?.progress || (window.Progress ? window.Progress.load() : null);
      let t = 0;
      if (passed(progress, 'ch01-test')) t = 1;
      if (t >= 1 && passed(progress, 'ch12-test')) t = 2;
      if (t >= 2 && passed(progress, 'ch04-test') && sceneSeen('twist1')) t = 3;
      if (t >= 3 && passed(progress, 'ch09-test')) t = 4;
      if (t >= 4 && passed(progress, 'ch10-test') && sceneSeen('twist2')) t = 5;
      if (t >= 5 && passed(progress, 'ch15-test')) t = 6;
      if (t >= 6 && passed(progress, 'ch17-test') && sceneSeen('finale')) t = 7;
      return t;
    },
    getFlag(key) { return !!state.flags[key]; },
    setFlag(key) {
      if (!state.flags[key]) { state.flags[key] = true; save(); }
    },
  };
}

function _storyEscapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// Fallback speakers when the resolved line doesn't relay one explicitly.
const _STORY_MEMO_SPEAKERS = {
  ch01: { name: 'Sarah Chen', role: 'Engineering Manager', portrait: '👩‍💼' },
  ch02: { name: 'Noor Ali', role: 'Senior Librarian', portrait: '👩‍🏫' },
};

function appendStoryMemo(feedbackEl, ch) {
  const npcId = storyNpcIdForChapter(ch.id);
  const lines = window.STORY_LINES && window.STORY_LINES[npcId];
  // Most chapters end with a short scene in the office: say who is waiting there.
  const beat = (window.STORY_BEATS || []).find(b => b.after === ch.id);
  const who = beat && window.STORY_SCENES?.[beat.scene]?.speaker;
  if (who) { addStoryMemo(feedbackEl, { ...who, text: `${beat.call}.` }); return; }
  if (!lines || !lines.postPassOnceByTier) return;
  const S = storyApi();
  const tier = S.getTier();
  const pp = storyResolveByTier(lines.postPassOnceByTier, tier);
  if (!pp) return;
  const flagKey = 'postpass:' + npcId + ':' + pp.key; // EXACT play.js format
  if (S.getFlag(flagKey)) return;
  S.setFlag(flagKey);

  const v = pp.value;
  const text = typeof v === 'string' ? v : (v.text || '');
  if (!text) return;
  const fallback = _STORY_MEMO_SPEAKERS[ch.id] || { name: 'Your assessor', role: `Kedash Corp, ${ch.title}`, portrait: '🧑‍💼' };
  const name = (typeof v === 'object' && v.speakerName) || fallback.name;
  const role = (typeof v === 'object' && v.speakerRole) || fallback.role;
  const heroText = typeof v === 'object' ? (v.heroReply || v.heroThought || '') : '';
  const heroIsThought = typeof v === 'object' && !v.heroReply && !!v.heroThought;
  addStoryMemo(feedbackEl, { name, role, text, heroText, heroIsThought });
}

function addStoryMemo(feedbackEl, { name, role, text, heroText = '', heroIsThought = false }) {
  const memo = document.createElement('div');
  memo.className = 'story-memo';
  memo.innerHTML = `
    <div class="story-memo-eyebrow">${Icons.svg('clip')} Internal · Kedash Corp</div>
    <div class="story-memo-head">
      <span class="story-memo-avatar" data-person="${_storyEscapeHtml(name)}" aria-hidden="true">${Icons.svg('person')}</span>
      <div class="story-memo-who">
        <span class="story-memo-name">${_storyEscapeHtml(name)}</span>
        <span class="story-memo-role">${_storyEscapeHtml(role)}</span>
      </div>
    </div>
    <div class="story-memo-body">${_storyEscapeHtml(text)}</div>
    ${heroText ? `<div class="story-memo-hero ${heroIsThought ? 'is-thought' : ''}">${_storyEscapeHtml(heroText)}</div>` : ''}
    <div class="story-memo-foot">Your colleagues have more to say. Find them in the 3D office.</div>
  `;
  feedbackEl.appendChild(memo);
  window.Portraits?.fillFaces(memo);
}

// Fisher-Yates over an integer index range — mirrors the just-landed KC
// shuffle pattern in ui/lesson.js so the visual feel matches across the
// app. Used for both pool-sampling and per-question option-order shuffles.
function _mcqShuffleIndexes(n) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Per-attempt MCQ state, keyed by chapter id. Holds the drawn questions and
// the displayed→original option-index mapping per question so the click
// handler can grade against ORIGINAL correctIndexes without re-shuffling.
const _mcqAttempts = new Map();

// The open quiz, kept for a reload of this tab: the same questions in the same
// order, with the answers picked so far.
const QUIZ_KEY = 'ccq_quiz_open';
let _quizRestored = false;
function keepQuiz(chapterId, attempt) {
  try {
    if (!attempt) sessionStorage.removeItem(QUIZ_KEY);
    else sessionStorage.setItem(QUIZ_KEY, JSON.stringify({ chapterId, ids: attempt.drawn.map(q => q.id), displayOrders: attempt.displayOrders, selections: attempt.selections }));
  } catch { /* storage blocked: the quiz still works */ }
}
function keptQuiz(chapterId, theoreticalTest) {
  try {
    const k = JSON.parse(sessionStorage.getItem(QUIZ_KEY));
    if (k?.chapterId !== chapterId) return null;
    const drawn = k.ids.map(id => theoreticalTest.questionPool.find(q => q.id === id));
    if (!drawn.length || !drawn.every(Boolean)) return null;
    return { drawn, displayOrders: k.displayOrders, selections: k.selections };
  } catch { return null; }
}

function buildMcqAttempt(theoreticalTest, seen = []) {
  const pool = Array.isArray(theoreticalTest?.questionPool) ? theoreticalTest.questionPool : [];
  const drawCount = Math.min(Number(theoreticalTest?.drawCount || 6), pool.length);
  // Questions the player has not answered yet come first, then the ones they
  // answered longest ago. (The pool holds 11 to 14, so a second quiz can need one
  // or two again.) Shuffled at the end: the place must not tell old from new.
  const age = (i) => seen.indexOf(pool[i].id);
  const picked = _mcqShuffleIndexes(pool.length).sort((a, b) => age(a) - age(b)).slice(0, drawCount);
  const drawn = _mcqShuffleIndexes(picked.length).map(k => pool[picked[k]]);
  // Per-question display order — array of original option indexes in the
  // position they're rendered. options[origIdx] is what the player sees,
  // they click → handler reads dataset.origIdx (already the original idx),
  // grading compares directly against q.correctIndexes.
  const displayOrders = drawn.map(q => _mcqShuffleIndexes((q.options || []).length));
  return { drawn, displayOrders };
}

function renderTest(chapterId, targetEl = null) {
  const ch = CURRICULUM.find(c => c.id === chapterId);
  if (!ch) return;
  let test = ch.practicalTest;
  const theoreticalTest = ch.theoreticalTest || null;
  let progress = window.App.progress;
  // Allow the test to render into a custom container (e.g. the in-world
  // lesson/test overlay). Falls back to the dashboard's #main-content for
  // the legacy 2D route. Only one test renders at a time, so the inner
  // global IDs (test-submission / submit-test / etc.) still resolve.
  const main = targetEl || document.getElementById('main-content');
  const prevPracticalResult = progress.testResults[test.id];
  const prevTheoryResult = theoreticalTest ? progress.testResults[theoreticalTest.id] : null;

  // Compliance verification code: tests carrying a `nonce` criterion get a
  // per-attempt code minted when the view opens. Persisted via the normal
  // save path so a reload mid-attempt keeps the same code. Practical track
  // ONLY — the MCQ track has no notion of a live session.
  let nonce = null;
  if (needsNonce(test)) {
    const minted = Progress.ensureTestNonce(progress, test.id);
    if (minted.progress !== progress) {
      progress = minted.progress;
      Progress.save(progress);
      window.App.progress = progress;
    }
    nonce = minted.nonce;
    test = Evaluator.fillTest(test, nonce);   // the code picks the details of this try
  }

  // Resolve initial mode — stored preference, falling back to practical.
  // If the chapter has no theoretical test, force practical (defensive,
  // shouldn't happen once all 16 pools land).
  let mode = getStoredTestMode(chapterId);
  if (mode === TEST_MODE_THEORETICAL && !theoreticalTest) mode = TEST_MODE_PRACTICAL;

  const fromPlay = !!window.App._currentParams?.fromPlay;

  // Leaving the test: when the in-world overlay is open, CLOSE it (the play
  // scene is alive behind it) instead of navigating away. Otherwise fall
  // back to the dashboard route — to play if we came from play, else to the
  // chapter view.
  const exitToWorld = () => {
    if (window.LessonOverlay?.isOpen?.()) window.LessonOverlay.close();
    else if (fromPlay) window.App.navigate('play');
    else window.App.navigate('chapter', { chapterId });
  };

  function header(name, prevResult, testId) {
    return `
      <div class="test-header">
        <div class="test-eyebrow">${Icons.chapter(ch.id)} ${ch.title} · Chapter test</div>
        <h1 class="test-title">${name}</h1>
        ${test.outcome ? `<p class="test-outcome">${inlineMd(test.outcome)}</p>` : ''}
        ${statusLine(prevResult, testId, progress, theoreticalTest)}
      </div>
    `;
  }

  function toggle() {
    if (!theoreticalTest) return '';
    return `
      <div class="test-mode-toggle" role="tablist" aria-label="Quiz or Hands-on test">
        <button class="test-mode-btn ${mode === TEST_MODE_PRACTICAL ? 'active' : ''}" data-mode="${TEST_MODE_PRACTICAL}" role="tab" aria-selected="${mode === TEST_MODE_PRACTICAL}">
          ${Icons.svg('tools')} Hands-on test
        </button>
        <button class="test-mode-btn ${mode === TEST_MODE_THEORETICAL ? 'active' : ''}" data-mode="${TEST_MODE_THEORETICAL}" role="tab" aria-selected="${mode === TEST_MODE_THEORETICAL}">
          ${Icons.svg('quiz')} Quiz
        </button>
      </div>
      <p class="test-mode-help">${modeHelp(ch, progress, mode === TEST_MODE_THEORETICAL)}</p>
    `;
  }

  function renderShell(innerHtml, name, prevResult, testId) {
    main.innerHTML = `
      <div class="test-view">
        <button class="back-btn" id="back-to-chapter">← ${fromPlay ? 'Back to the office' : ch.title}</button>
        ${header(name, prevResult, testId)}
        ${toggle()}
        ${innerHtml}
        <div id="test-feedback" class="test-feedback hidden"></div>
      </div>
    `;

    Lesson.injectCopyButtons(main);

    document.getElementById('back-to-chapter').addEventListener('click', exitToWorld);

    document.querySelectorAll('.test-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const newMode = btn.dataset.mode;
        if (newMode === mode) return;
        mode = newMode;
        setStoredTestMode(chapterId, mode);
        // Drop any held MCQ attempt when leaving theoretical so we re-draw
        // on the next visit; practical state is server-side (textarea only).
        _mcqAttempts.delete(chapterId);
        if (mode === TEST_MODE_PRACTICAL) renderPractical();
        else                              renderTheoretical();
      });
    });
  }

  function renderPractical() {
    const showMobileNote = isProbablyMobile() && !!theoreticalTest && !isMobileNoteDismissed();
    const innerHtml = `
      ${showMobileNote ? `
      <div class="mobile-practical-note">
        <span class="mpn-icon" aria-hidden="true">${Icons.svg('phone', { size: 24 })}</span>
        <div class="mpn-body">
          <strong>On a phone?</strong> The Hands-on test needs a computer with Claude Code. The Quiz works right here${opensNext(ch) ? ' and opens the next chapter' : ''}. You can do the Hands-on test later, on a computer.
          <button class="btn-primary mpn-switch" id="mpn-switch">Take the Quiz</button>
        </div>
        <button class="mpn-dismiss" id="mpn-dismiss" aria-label="Dismiss">${Icons.svg('close')}</button>
      </div>` : ''}
      ${ch.id === 'ch01' ? '<div id="warm-up-slot"></div>' : ''}
      ${buildBrief(test, nonce, buildTemplatePicker())}
      <section class="verify-box" id="verify-box" hidden></section>

      <label class="answer-label" for="test-submission">Your answer</label>
      <p class="answer-help">Copy everything the command printed, from the first <code>{</code> to the last <code>}</code>, and paste it here.</p>
      <textarea id="test-submission" class="test-textarea" placeholder="Paste the output of the command here" rows="7"></textarea>
      ${buildHelp(test, nonce)}

      <button class="btn-primary submit-btn" id="submit-test">Hand in →</button>
    `;
    renderShell(innerHtml, 'Hands-on test', prevPracticalResult, test.id);
    if (ch.id === 'ch01') mountWarmUp(document.getElementById('warm-up-slot'), 'in');
    window.Portraits?.fillFaces(main);
    offerVerifiedRun(ch, test, nonce);

    // Mobile banner wiring: the switch hops to the Quiz via the real
    // mode-toggle button; dismiss persists so the note doesn't nag.
    const mpnSwitch = document.getElementById('mpn-switch');
    if (mpnSwitch) mpnSwitch.addEventListener('click', () => {
      document.querySelector(`.test-mode-btn[data-mode="${TEST_MODE_THEORETICAL}"]`)?.click();
    });
    const mpnDismiss = document.getElementById('mpn-dismiss');
    if (mpnDismiss) mpnDismiss.addEventListener('click', () => {
      dismissMobileNote();
      document.querySelector('.mobile-practical-note')?.remove();
    });

    // ch17 template picker: shows what the chosen product is made of. The pick is
    // framing only; the same checks grade every product.
    if (ch.id === 'ch17' && Array.isArray(window.PRODUCT_TEMPLATES)) {
      const kitEl = document.getElementById('ptpl-kit');
      const paint = () => {
        const idx = parseInt(document.querySelector('input[name="product-template"]:checked')?.value || '0', 10);
        const t = window.PRODUCT_TEMPLATES[idx];
        if (t && kitEl) kitEl.innerHTML = `${Icons.svg('box')} <strong>${t.name}</strong> is made of ${t.kit}.`;
      };
      document.querySelectorAll('input[name="product-template"]').forEach(r => r.addEventListener('change', paint));
      paint();
    }

    document.getElementById('submit-test').addEventListener('click', () => {
      handleTestSubmit(ch, test);
    });
    holdSubmit(test);
  }

  // Chapter 17 only: a radio catalog of the 18 product templates, rated
  // 🟢/🟡/🔴, sourced from window.PRODUCT_TEMPLATES. The player picks the one
  // that fits their life; they build the rest later in the Product Lab.
  function buildTemplatePicker() {
    if (ch.id !== 'ch17' || !Array.isArray(window.PRODUCT_TEMPLATES)) return '';
    const badge = { easy: Icons.level(1, 'Easy'), medium: Icons.level(2, 'Medium'), hard: Icons.level(3, 'Hard') };
    const items = window.PRODUCT_TEMPLATES.map((t, i) => `
      <label class="ptpl-option" data-idx="${i}">
        <input type="radio" name="product-template" value="${i}" ${i === 0 ? 'checked' : ''} />
        <span class="ptpl-head"><span class="ptpl-badge ptpl-${t.complexity}">${badge[t.complexity] || t.complexity}</span><span class="ptpl-name">${t.name}</span></span>
        <span class="ptpl-aud">${t.audience}</span>
        <span class="ptpl-blurb">${t.blurb}</span>
      </label>`).join('');
    return `
      <div class="test-template-picker">
        <div class="task-label">Pick a product to plan and try</div>
        <p class="ptpl-intro">Choose the one that fits your life and the tools you have. The simplest version, one that only reads and writes files in your folder, is fine. You can build the others later at the Product Lab in reception.</p>
        <div class="ptpl-list">${items}</div>
        <div class="ptpl-kit" id="ptpl-kit"></div>
      </div>`;
  }

  function renderTheoretical() {
    if (!theoreticalTest) { renderPractical(); return; }

    // Fresh draw per render (each toggle to theoretical starts a new
    // attempt). The drawn set persists for THIS render only — clicks on
    // option buttons mutate the local selection state below.
    if (Progress.quizWaitMs(Progress.load(), theoreticalTest.id) > 0) {
      renderShell('<div id="quiz-wait"></div>', 'Quiz', prevTheoryResult, theoreticalTest.id);
      showQuizWait(document.getElementById('quiz-wait'), ch, theoreticalTest);
      return;
    }
    let attempt = _mcqAttempts.get(chapterId);
    if (!attempt) {
      attempt = buildMcqAttempt(theoreticalTest, Progress.load().quizSeen?.[theoreticalTest.id]);
      // Per-question selected ORIGINAL option indexes. single → length 0/1,
      // multi → length 0..n.
      attempt.selections = attempt.drawn.map(() => []);
      _mcqAttempts.set(chapterId, attempt);
    }
    keepQuiz(chapterId, attempt);

    const { drawn, displayOrders, selections } = attempt;
    const drawCount = drawn.length;
    const needed = Math.ceil(drawCount * (theoreticalTest.passThreshold || 80) / 100);

    const questionsHtml = drawn.map((q, qi) => {
      const order = displayOrders[qi];
      const isMulti = q.type === 'multi';
      const inputType = isMulti ? 'checkbox' : 'radio';
      const optionsHtml = order.map((origIdx, displayIdx) => {
        const opt = q.options[origIdx];
        const letter = String.fromCharCode(65 + displayIdx);
        return `
          <label class="mcq-option" data-qi="${qi}" data-orig="${origIdx}">
            <input type="${inputType}" name="mcq-q${qi}" data-qi="${qi}" data-orig="${origIdx}" ${selections[qi].includes(origIdx) ? 'checked' : ''} />
            <span class="mcq-option-letter">${letter}</span>
            <span class="mcq-option-text">${(window.kcInline || String)(opt)}</span>
          </label>
        `;
      }).join('');
      return `
        <div class="mcq-question" data-qi="${qi}">
          <div class="mcq-question-header">
            <span class="mcq-question-num">Question ${qi + 1} of ${drawCount}</span>
            ${isMulti ? '<span class="mcq-multi-badge">Select all that apply</span>' : ''}
          </div>
          <div class="mcq-question-prompt">${(window.kcInline || String)(q.prompt)}</div>
          <div class="mcq-options">${optionsHtml}</div>
        </div>
      `;
    }).join('');

    const innerHtml = `
      <div class="mcq-intro">
        <p>${drawCount} questions from this chapter. You need ${needed} right to pass, and some have more than one right answer. Answer all of them. If you don't pass, you can try again after a short wait. You then get other questions first; one or two may come back.</p>
      </div>
      ${questionsHtml}
      <p class="mcq-open-note" id="mcq-open-note" role="alert" hidden></p>
      <button class="btn-primary submit-btn" id="submit-mcq">Hand in →</button>
    `;
    renderShell(innerHtml, 'Quiz', prevTheoryResult, theoreticalTest.id);

    // Wire option clicks. The whole row is clickable; the inner input is
    // the source of truth (and gets toggled by the label's native behavior).
    document.querySelectorAll('.mcq-option input').forEach(input => {
      input.addEventListener('change', () => {
        const qi = Number(input.dataset.qi);
        const orig = Number(input.dataset.orig);
        const q = drawn[qi];
        if (q.type === 'multi') {
          if (input.checked) {
            if (!selections[qi].includes(orig)) selections[qi] = [...selections[qi], orig];
          } else {
            selections[qi] = selections[qi].filter(x => x !== orig);
          }
        } else {
          // single — replace
          selections[qi] = input.checked ? [orig] : [];
        }
        keepQuiz(chapterId, attempt);
      });
    });

    document.getElementById('submit-mcq').addEventListener('click', () => {
      handleMcqSubmit(ch, theoreticalTest, attempt);
    });
  }

  // Opening the test always starts a new attempt, except right after a reload.
  _mcqAttempts.delete(chapterId);
  if (!_quizRestored && theoreticalTest) {
    _quizRestored = true;
    const kept = keptQuiz(chapterId, theoreticalTest);
    if (kept) _mcqAttempts.set(chapterId, kept);
  }
  if (mode === TEST_MODE_THEORETICAL && theoreticalTest) renderTheoretical();
  else                                                   renderPractical();
}

// After a failed paste the button waits (same waits as the Quiz), with a countdown.
function holdSubmit(test) {
  const btn = document.getElementById('submit-test');
  if (!btn) return;
  let timer = null;
  const tick = () => {
    if (!btn.isConnected) { clearInterval(timer); return; }
    const left = Progress.quizWaitMs(window.App.progress, test.id);
    btn.disabled = left > 0;
    btn.textContent = left > 0 ? `Next try in ${mmss(left)}` : 'Hand in →';
    if (left <= 0) clearInterval(timer);
  };
  clearInterval(btn._ccqTimer);
  tick();
  if (btn.disabled) timer = btn._ccqTimer = setInterval(tick, 500);
}

// The line under the title of the page: how the last try went. Drawn again with
// every result (redrawStatus), so it never contradicts the result below it. A
// Hands-on test has no "nearly": every check must pass, so a failed one has no score.
function statusLine(prev, testId, progress, quiz) {
  if (!prev) return '';
  const isQuiz = quiz?.id === testId;
  const score = isQuiz ? ` · ${Math.round(prev.score * quiz.drawCount / 100)} of ${quiz.drawCount} right` : prev.passed ? ` · Score: ${prev.score}%` : '';
  const proof = prev.passed ? PROOF_LABELS[Progress.testProof(testId, progress)] : '';
  return `<div class="prev-result ${prev.passed ? 'pass' : 'fail'}">${prev.passed ? 'You passed this ✓' : 'Last try: not passed yet'}${score}${proof ? ` · ${proof}` : ''}</div>`;
}
function redrawStatus(testId, ch) {
  const head = document.querySelector('.test-view .test-header');
  if (!head) return;
  head.querySelector('.prev-result')?.remove();
  head.insertAdjacentHTML('beforeend', statusLine(window.App.progress.testResults[testId], testId, window.App.progress, ch.theoreticalTest));
  const help = document.querySelector('.test-view .test-mode-help');
  if (help) help.innerHTML = modeHelp(ch, window.App.progress, ch.theoreticalTest?.id === testId);
}

// What the chosen test is for, and what it pays.
function modeHelp(ch, progress, isQuiz) {
  const paid = Progress.testPaid(progress, ch), full = Progress.testPay(ch, true), base = Progress.testPay(ch, false);
  return `${isQuiz ? '<strong>The Quiz shows that you know how it works.</strong> It does not show that you have done it: that is what the Hands-on test is for. ' : '<strong>The Hands-on test shows that you have done it</strong>, on your own computer. '}${Progress.isChapterTestPassed(progress, ch)
    ? `You passed this chapter and earned ${paid} of ${full} PP. ${paid < full ? `The other ${full - paid} PP are for a Hands-on test that the game runs itself (in the downloaded game).` : 'You can still do both tests again for practice.'}`
    : `Pick one. Either one ${isLastChapter(ch) ? 'finishes your training' : ch.sideQuest ? 'finishes this optional chapter' : 'unlocks the next chapter'} and earns ${base} PP. If the game runs the Hands-on test itself (in the downloaded game), you earn all ${full} PP.`}${ch.capstone ? '' : ' Only the Hands-on test adds a file to your Playbook.'}`;
}
const isLastChapter = (ch) => ch === CURRICULUM[CURRICULUM.length - 1];
const opensNext = (ch) => !ch.sideQuest && !isLastChapter(ch);
const unlockText = (ch) => (isLastChapter(ch) ? 'That was the last chapter. You did it!'
  : ch.sideQuest ? 'Optional chapter done! “Remote Ops” now stands behind your title, and moonflowers grow in the Prompt Garden.' : 'Next chapter unlocked!');

// How sure is a pass? (Progress.testProof)
const PROOF_LABELS = { verified: 'Checked by the game', unchecked: 'Checked on another computer', 'self-reported': 'Self-reported' };

// ── Verified runs ────────────────────────────────────────────────────────
// Only the player's own local server offers this (save_server.py started by the
// launcher, or offline_server.ps1). It runs the fixed command for this test and
// signs a receipt. Anywhere else GET /verify-run is a 404 and nothing is shown.
const VERIFY_PROBLEMS = {
  'no-claude': 'The game can\'t find Claude Code on this computer. Install it first (chapter 1 shows how), then start the game again.',
  'not-signed-in': 'Claude Code is not signed in yet. Open a terminal, type `claude`, sign in, and come back.',
  'limit': 'Your Claude account has reached its limit for now. Try again later.',
  'busy': 'A run is already going. Wait until it is done.',
  'hourly-limit': 'You did many runs in one hour. Take a break, or paste the output yourself.',
  'timeout': 'Claude took too long, so the game stopped the run. Try again, or run the command yourself and paste the output.',
  'failed': 'The run did not work. Run the command yourself to see what happens, and paste the output.',
};

async function verifyInfo() {
  try {
    const res = await fetch('/verify-run', { cache: 'no-store' });
    return res.ok ? await res.json() : null;
  } catch { return null; /* no local server */ }
}

// Asks the local server for one run, shows the seconds, and hands over the result.
async function runVerified(testId, code, btn, status, text, box, done) {
  btn.disabled = true;
  const t0 = Date.now();
  const tick = () => { status.textContent = `${text} (${Math.round((Date.now() - t0) / 1000)} s)`; };
  tick();
  const timer = setInterval(tick, 1000);
  let out = null;
  try {
    const res = await fetch('/verify-run', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ testId, code }) });
    out = await res.json();
  } catch { /* server stopped */ }
  clearInterval(timer);
  if (!box.isConnected) return;
  btn.disabled = false;
  status.textContent = '';
  if (out?.ok) done(out);
  else status.innerHTML = inlineMd(VERIFY_PROBLEMS[out?.reason] || VERIFY_PROBLEMS.failed);
}

async function offerVerifiedRun(ch, test, code) {
  const info = await verifyInfo();
  const box = document.getElementById('verify-box');
  if (!info?.available || !box) return;
  box.innerHTML = `
    <h2 class="brief-heading">Or let the game run it for you</h2>
    <p>The game runs on your own computer, so it can do the last step itself. It starts Claude Code in <code>${_storyEscapeHtml(info.folder || 'kedash-support')}</code> with the command above and reads the answer. Nothing to paste, and your pass is marked <strong>checked by the game</strong>: you earn all the PP and a solid piece on your Playbook board. That also works for a test you already passed. It uses your own Claude account, like any run.</p>
    <button class="btn-primary" id="verify-run">Run it for me</button>
    <div class="verify-status" id="verify-status" role="status"></div>`;
  box.hidden = false;
  Array.from(document.querySelectorAll('.answer-label')).forEach(l => { l.textContent = 'Or paste your answer'; });
  const btn = document.getElementById('verify-run');
  const status = document.getElementById('verify-status');
  btn.addEventListener('click', () => runVerified(test.id, code, btn, status, 'Claude is working in your folder. This can take a minute or two. Stay on this page.', box, out => handleTestSubmit(ch, test, out)));
}

// ── The first real run ───────────────────────────────────────────────────
// Everything before the first test happens in a drawing of a terminal. This is
// two minutes with the real one: after the install lesson, and again on top of the
// first test. No grade, no wait, nothing depends on it, and Skip is always there.
const WARM_UP = {
  id: 'warm-up',
  evidence: { accept: ['headless-run'], prompt: 'claude -p "Welcome a new colleague to the Kedash support team in one friendly sentence. Put it between a line === hello === and a line === end ===. Do not change any file. End with the code {nonce}." --output-format json' },
  criteria: [{ type: 'part', value: { part: 'hello', minChars: 15 }, weight: 1, description: 'Claude wrote a welcome' }],
};

function mountWarmUp(at, where) {
  if (!at) return;
  let box = document.getElementById('warm-up');
  if (!box) {
    box = document.createElement('section');
    box.id = 'warm-up';
    if (where === 'after') at.after(box); else at.appendChild(box);
  }
  box.className = 'brief warm-up';
  const state = window.App.progress.warmUp;
  if (Progress.isWarmUpDone(window.App.progress)) {
    box.innerHTML = `<p class="warm-up-line">${Icons.svg('check')} <strong>Your first ${state === 'self-reported' ? 'run is done.</strong> Self-reported: you pasted it.' : 'real run is done.</strong>'}</p>`;
    return;
  }
  if (state === 'skipped') {
    box.innerHTML = '<p class="warm-up-line">You skipped the first real run. That is fine. <button type="button" class="link-btn" id="warm-up-open">Do it now, it takes two minutes</button></p>';
    box.querySelector('#warm-up-open').addEventListener('click', () => { saveWarmUp(''); mountWarmUp(at, where); });
    return;
  }
  const minted = Progress.ensureTestNonce(window.App.progress, WARM_UP.id);
  if (minted.progress !== window.App.progress) { window.App.progress = minted.progress; Progress.save(minted.progress); }
  const code = minted.nonce;
  box.innerHTML = `
    <h2 class="brief-heading">Your first real run <small>2 minutes, not a test</small></h2>
    <p>The terminals in the lessons are drawings. This is the real one: one command, one answer from Claude on your own computer. Nothing can break and nothing depends on it. It pays ${Progress.WARM_UP_PP} PP, once.</p>
    ${isProbablyMobile() ? '<p><strong>On a phone?</strong> This needs a computer with Claude Code. Skip it for now.</p>' : ''}
    <div id="warm-up-auto" hidden></div>
    <ol class="brief-list">
      <li>Open a terminal and run this:
        <pre class="brief-command"><code>${_storyEscapeHtml(WARM_UP.evidence.prompt.replace('{nonce}', code))}</code></pre>
        <div class="brief-see"><strong>You should see:</strong> nothing for a few seconds, then one long block that starts with <code>{</code>. Claude's sentence is in it, after the word <code>result</code>. Does it ask you to sign in? Type <code>claude</code>, sign in once, type <code>/exit</code>, and run the command again.</div></li>
      <li><label for="warm-up-text">Copy the whole block and paste it here.</label>
        <textarea id="warm-up-text" class="test-textarea" rows="3" placeholder="Paste the output of the command here"></textarea></li>
    </ol>
    <div class="warm-up-actions">
      <button type="button" class="btn-primary" id="warm-up-check">Look at my run</button>
      <button type="button" class="btn-secondary" id="warm-up-skip">Skip, I'll do it later</button>
    </div>
    <div class="verify-status" id="warm-up-status" role="status"></div>`;
  Lesson.injectCopyButtons(box);
  const status = box.querySelector('#warm-up-status');
  const finish = (served) => {
    const verified = !!served?.receipt && served.receipt.testId === WARM_UP.id;
    const text = served ? JSON.stringify(served.run) : box.querySelector('#warm-up-text').value;
    const r = Evaluator.evaluate(text, WARM_UP.criteria.concat(evidenceCriteria(WARM_UP)), 0, 80, { nonce: code, trusted: verified, usedSessions: Progress.usedSessions(window.App.progress, WARM_UP.id) });
    if (!r.passed) { status.innerHTML = inlineMd(RUN_PROBLEMS[r.problem] || 'Claude ran, but its sentence is not in the output. Run the command once more.'); return; }
    let p = Progress.recordWarmUp(window.App.progress, verified ? 'verified' : 'self-reported');
    p = Progress.clearTestNonce(Progress.recordUsedRun(p, WARM_UP.id, r.run.session_id), WARM_UP.id);
    window.App.progress = p; Progress.save(p); window.App.refreshSidebar();
    Lesson.showXpToast(Progress.WARM_UP_PP);
    box.innerHTML = `
      <h2 class="brief-heading">${Icons.svg('check')} ${verified ? 'That was real' : 'Your first run is in'}</h2>
      <blockquote class="warm-up-said">${_storyEscapeHtml(Evaluator.partText(r.run.result, 'hello'))}</blockquote>
      <p>${verified ? 'The game started Claude Code on your computer and read this answer.' : '<strong>Self-reported.</strong> You pasted this answer. The game did not see the run, so it takes your word for it.'} Every Hands-on test ends in the same way. +${Progress.WARM_UP_PP} PP.</p>`;
  };
  box.querySelector('#warm-up-check').addEventListener('click', () => finish(null));
  box.querySelector('#warm-up-skip').addEventListener('click', () => { saveWarmUp('skipped'); mountWarmUp(at, where); });
  verifyInfo().then((info) => {
    const auto = box.querySelector('#warm-up-auto');
    if (!info?.available || !auto) return;
    auto.innerHTML = '<p>The game runs on your own computer, so it can also start Claude for you:</p><button type="button" class="btn-primary" id="warm-up-run">Run it for me</button><p>Or do it yourself:</p>';
    auto.hidden = false;
    const btn = auto.querySelector('#warm-up-run');
    btn.addEventListener('click', () => runVerified(WARM_UP.id, code, btn, status, 'Claude is writing. This takes a few seconds.', box, finish));
  });
}

function saveWarmUp(state) {
  window.App.progress = Progress.recordWarmUp(window.App.progress, state);
  Progress.save(window.App.progress);
}

// `served` = { run, receipt } from the local server; without it the player pasted.
function handleTestSubmit(ch, test, served = null) {
  test = Evaluator.fillTest(ch.practicalTest, Progress.getTestNonce(window.App.progress, test.id));
  const submission = served ? JSON.stringify(served.run) : document.getElementById('test-submission').value;
  let progress = window.App.progress;
  // Another tab may have failed this test a moment ago.
  if (!served && Progress.quizWaitMs(Progress.load(), test.id) > 0) { holdSubmit(test); return; }
  const verified = !!served?.receipt && served.receipt.testId === test.id;
  const gradedCriteria = test.criteria.concat(evidenceCriteria(test));
  const result = Evaluator.evaluate(submission, gradedCriteria, test.minLength, test.passThreshold, {
    nonce: Progress.getTestNonce(progress, test.id),
    usedSessions: Progress.usedSessions(progress, test.id),
    trusted: verified,
  });
  if (result.problem === 'empty') { renderFeedback(result, test, false, ch, null); return; }   // not a try

  const levelBefore = window.Scoring ? Scoring.getLevel(progress.totalXP).label : null;
  const wasAlreadyPassed = Progress.isTestPassed(progress, test.id);
  result.chapterWasPassed = Progress.isChapterTestPassed(progress, ch);
  const attemptsBefore = progress.testResults[test.id]?.attempts || 0;
  // What was not verified before and is now: the solid piece, and the rest of the PP.
  result.upgraded = result.passed && verified && result.chapterWasPassed && Progress.testProof(test.id, progress) !== 'verified';
  if (result.passed) {
    const paid = Progress.payChapterTest(progress, ch, verified);
    progress = paid.progress;
    result.pp = paid.gain;
  }
  progress = Progress.recordTestResult(progress, test.id, result, 0);
  if (!served || result.passed) progress = Progress.recordQuizTry(progress, test.id, result.passed);
  // A run that did not pass has used up its code. (No run in the paste: the
  // player copied the wrong thing, and the run they made is still good.)
  const spent = !result.passed && !['no-run', 'cut-short'].includes(result.problem);
  if (spent) {
    // A task you worked on keeps its details. Only where the decision IS the
    // test (freshOnFail) does the new code bring other questions.
    const n = Evaluator.variantCount(ch.practicalTest), was = Evaluator.variantOf(Progress.getTestNonce(progress, test.id), n);
    progress = Progress.rotateTestNonce(progress, test.id, code => n === 1 || (Evaluator.variantOf(code, n) === was) !== !!test.freshOnFail).progress;
  }

  if (result.passed) {
    // Rotate the compliance code: a passed submission can't be replayed.
    progress = Progress.clearTestNonce(progress, test.id);
    progress = Progress.recordUsedRun(progress, test.id, result.run?.session_id);
    if (verified) progress = Progress.recordReceipt(progress, served.receipt);
  }

  progress = applyChapterPassSideEffects(progress, ch, result, wasAlreadyPassed);

  // Solid when the game's own run read the file, outlined when the player says so.
  const piece = PLAYBOOK_PIECES[ch.id];
  if (piece && result.passed) {
    const had = Progress.hasPlaybookPiece(progress, ch.id);
    progress = Progress.recordPlaybookPiece(progress, ch.id);
    if (verified && (!had || result.upgraded)) result.playbookNote = `${had ? 'Now solid' : 'Added'} in your Playbook: ${piece}. The game read the file itself.`;
    else if (!had) result.playbookNote = `Added to your Playbook as self-reported (an outlined piece): ${piece}.`;
  }

  const streakBefore = progress.currentStreak || 0;
  progress = Progress.recordActivity(progress);
  const streakAfter = progress.currentStreak || 0;

  if (window.Achievements) {
    progress = Achievements.checkAfterTest(progress, ch, test, result, attemptsBefore, wasAlreadyPassed);
    progress = Achievements.checkAfterActivity(progress, streakBefore, streakAfter);
  }

  Progress.save(progress);
  window.App.progress = progress;
  window.App.refreshSidebar();

  // A new code means a new command on the page.
  if (spent) renderTest(ch.id, document.querySelector('.test-view')?.parentElement);
  redrawStatus(test.id, ch);
  renderFeedback(result, test, wasAlreadyPassed, ch, levelBefore);
  if (!result.passed) {
    holdSubmit(test);
    if (spent) document.querySelector('#test-feedback .feedback-banner')?.insertAdjacentHTML('beforeend',
      `<div class="feedback-required">You have a new code. Copy the command from this page again before you run it.${test.freshOnFail ? ' The questions are new too, so read the message above again.' : ''}</div>`);
    // The lesson window jumps to the top of a page that was drawn again.
    if (spent) setTimeout(() => document.getElementById('test-feedback')?.scrollIntoView({ block: 'start' }), 60);
  }
}

// MCQ submit mirrors handleTestSubmit closely, but reads selections from
// the in-memory attempt and grades via Evaluator.evaluateMcq.
function handleMcqSubmit(ch, theoreticalTest, attempt) {
  // One form, one try: a form that was already handed in is dead.
  if (_mcqAttempts.get(ch.id) !== attempt) return;
  let progress = window.App.progress;
  const selections = attempt.selections || attempt.drawn.map(() => []);

  // Handing in with open questions is refused. Nothing is graded or given away,
  // so the player keeps the answers they already picked.
  const open = selections.map((sel, i) => (sel.length ? -1 : i)).filter(i => i >= 0);
  document.querySelectorAll('.mcq-question').forEach((el, i) => el.classList.toggle('mcq-open', open.includes(i)));
  const openNote = document.getElementById('mcq-open-note');
  openNote.hidden = !open.length;
  if (open.length) {
    openNote.textContent = open.length === 1 ? `Question ${open[0] + 1} still needs an answer.`
      : `Questions ${open.slice(0, -1).map(i => i + 1).join(', ')} and ${open[open.length - 1] + 1} still need an answer.`;
    document.querySelectorAll('.mcq-question')[open[0]]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  // Another tab may have failed this quiz a moment ago.
  if (Progress.quizWaitMs(Progress.load(), theoreticalTest.id) > 0) { renderTest(ch.id, document.querySelector('.test-view')?.parentElement); return; }
  _mcqAttempts.delete(ch.id);
  keepQuiz(ch.id, null);
  const result = Evaluator.evaluateMcq(selections, theoreticalTest, attempt.drawn);

  const levelBefore = window.Scoring ? Scoring.getLevel(progress.totalXP).label : null;
  const wasAlreadyPassed = Progress.isTestPassed(progress, theoreticalTest.id);
  result.chapterWasPassed = Progress.isChapterTestPassed(progress, ch);
  const attemptsBefore = progress.testResults[theoreticalTest.id]?.attempts || 0;
  if (result.passed) {
    const paid = Progress.payChapterTest(progress, ch, false);
    progress = paid.progress;
    result.pp = paid.gain;
  }
  progress = Progress.recordTestResult(progress, theoreticalTest.id, result, 0);
  progress = Progress.recordQuizTry(progress, theoreticalTest.id, result.passed);
  progress = Progress.recordQuizSeen(progress, theoreticalTest.id, attempt.drawn.map(q => q.id));

  progress = applyChapterPassSideEffects(progress, ch, result, wasAlreadyPassed);

  const streakBefore = progress.currentStreak || 0;
  progress = Progress.recordActivity(progress);
  const streakAfter = progress.currentStreak || 0;

  if (window.Achievements) {
    // Re-use the same achievement hook — it doesn't care which track passed.
    progress = Achievements.checkAfterTest(progress, ch, theoreticalTest, result, attemptsBefore, wasAlreadyPassed);
    progress = Achievements.checkAfterActivity(progress, streakBefore, streakAfter);
  }

  Progress.save(progress);
  window.App.progress = progress;
  window.App.refreshSidebar();

  redrawStatus(theoreticalTest.id, ch);
  renderMcqFeedback(result, theoreticalTest, attempt, wasAlreadyPassed, ch, levelBefore);
}

// Shared side-effects after a passing test on either track — chapter unlock,
// chapter-bonus XP, badge floor recompute, promotion ceremony flag.
function applyChapterPassSideEffects(progress, ch, result, wasAlreadyPassed) {
  if (!result.passed) return progress;
  // The points, chapter bonus included, are paid by Progress.payChapterTest.
  if (!wasAlreadyPassed) {
    progress = Progress.unlockAfter(progress, ch);   // a side quest never blocks the way
    progress = Progress.recordTestResult(progress, ch.id + '_chapter_bonus', { passed: true, score: 100 }, 0);
    // Recompute badge floor — if this test was the last chapter of its
    // floor, the player gains elevator access to the next floor.
    progress = Progress.applyBadgeBumpsIfDue(progress);
  }
  return progress;
}

// What this pass paid (Progress.payChapterTest): the test plus the chapter bonus.
const passPP = (result) => (result.passed ? result.pp || 0 : 0);
function pointsText(result, ch) {
  if (!result.passed) return result.chapterWasPassed ? 'Your earlier pass of this chapter still counts.' : 'No PP this time. You can try again.';
  const pp = passPP(result), full = Progress.testPay(ch, true);
  if (!pp) return 'This chapter\'s PP were already paid, so there are no more. Your pass is saved.';
  return pp < full && !result.chapterWasPassed ? `+${pp} of ${full} PP` : `+${pp} PP`;
}

function renderFeedback(result, test, wasAlreadyPassed, ch, levelBefore) {
  const feedbackEl = document.getElementById('test-feedback');
  feedbackEl.classList.remove('hidden');

  // tooShort branch retained as a safety net for any legacy test entry
  // that still carries a non-zero minLength — current curriculum has
  // them all zeroed (the criteria + nonce do the integrity work now).
  if (result.tooShort) {
    feedbackEl.innerHTML = `
      <div class="feedback-banner fail">
        <strong>Response too short.</strong> You submitted ${document.getElementById('test-submission').value.length} characters.
      </div>
    `;
    feedbackEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }

  const passClass = result.passed ? 'pass' : 'fail';
  const passText = result.passed ? '✓ Hands-on test passed!' : 'Not passed yet';
  const xpText = pointsText(result, ch);
  // Where every check is a must there is no "80% needed" to compare a score with.
  const allMust = result.criteriaResults.every(c => c.required);

  const nextHint = result.passed ? window.PlayHints?.getNextHintForTest?.(test.id) : null;
  // In the 3D world the assessor says this themselves once the window closes.
  if (nextHint) {
    try { sessionStorage.setItem('ccq_next_stop', JSON.stringify({ testId: ch.practicalTest.id })); } catch {}
  }

  feedbackEl.innerHTML = `
    <div class="feedback-banner ${passClass}">
      <div class="feedback-title">${passText}</div>
      ${result.passed ? `<div class="feedback-score">Score: ${result.score}%</div>`
        : result.problem ? '' : `<div class="feedback-score">${result.criteriaResults.filter(c => c.passed).length} of ${result.criteriaResults.length} checks right. ${allMust ? 'You need all of them.' : 'The ones marked “must pass” all have to be right.'}</div>`}
      ${result.problem ? `<div class="feedback-required">${inlineMd(RUN_PROBLEMS[result.problem])}</div>`
        : result.missingRequired ? '<div class="feedback-required">Something is still missing in what the run printed. Look at the list below, repair it, and run the command again.</div>' : ''}
      <div class="feedback-xp">${xpText}</div>
    </div>
    ${result.playbookNote ? `<div class="next-hint-banner">${inlineMd(result.playbookNote)}</div>` : ''}
    ${result.passed ? proofCard(test.id, ch) : ''}
    ${nextHint && !window.App._currentParams?.fromPlay ? `<div class="next-hint-banner">${Icons.svg('pin')} <strong>Next stop:</strong> ${nextHint}</div>` : ''}

    ${allMust || result.missingRequired ? '' : `<div class="score-bar-container">
      <div class="score-bar">
        <div class="score-fill ${passClass}" style="width:${result.score}%"></div>
        <div class="score-threshold" style="left:${test.passThreshold}%"></div>
      </div>
      <div class="score-bar-labels">
        <span>0%</span>
        <span style="margin-left:${test.passThreshold - 3}%">${test.passThreshold}% needed</span>
        <span>100%</span>
      </div>
    </div>`}

    <div class="criteria-feedback" ${result.problem ? 'hidden' : ''}>
      <h3>What the game found in the output</h3>
      ${result.criteriaResults.map(c => `
        <div class="criterion-row ${c.passed ? 'pass' : 'fail'}">
          <span class="criterion-icon">${c.passed ? '✓' : '✗'}</span>
          <div class="criterion-body">
            <div class="criterion-desc">${c.description}${c.required ? ' <span class="criterion-required">must pass</span>' : ''}</div>
            ${c.absent?.length ? `<div class="criterion-note">Not in the output: ${c.absent.map(n => `<code>${_storyEscapeHtml(n)}</code>`).join(', ')}. The file is missing or empty, or Claude left it out.</div>` : ''}
            ${!c.passed && c.improvement && !result.problem ? `<div class="criterion-improvement">→ ${inlineMd(c.improvement)}</div>` : ''}
          </div>
          <span class="criterion-weight">${c.weight} pt${c.weight !== 1 ? 's' : ''}</span>
        </div>
      `).join('')}
    </div>

    ${!result.passed && test.exemplar ? `
      <details class="exemplar-reveal">
        <summary>${Icons.svg('bulb')} Show what a good result looks like</summary>
        <div class="exemplar-body">${test.exemplar}</div>
      </details>
    ` : ''}

    ${result.passed && !result.chapterWasPassed ? `<div class="unlock-notice">${unlockText(ch)}</div>` : ''}

    <button class="btn-primary continue-cta" id="back-to-play-from-test" style="margin-top:16px">${Icons.svg('door')} ${window.App._currentParams?.fromPlay ? 'Return to the office' : 'Back to the 3D world'}</button>
  `;

  // This try is over: its code is used up. Opening the test again starts a new one.
  if (result.passed) document.querySelectorAll('#test-submission, #submit-test, #verify-box, .answer-label, .answer-help, .brief-help').forEach(el => el.remove());

  // Story memo BEFORE the scroll target settles: practical track only, and
  // only on a pass (Progress.save already ran in handleTestSubmit, so the
  // derived tier reflects this pass).
  if (result.passed) appendStoryMemo(feedbackEl, ch);
  // Maya shows the player what they built (scene mayaScene): keep the pick.
  if (result.passed && ch.id === 'ch17') {
    const t = window.PRODUCT_TEMPLATES?.[parseInt(document.querySelector('input[name="product-template"]:checked')?.value || '0', 10)];
    if (t) storyApi().setFlag(`product:${t.id}`);
  }

  Lesson.injectCopyButtons(feedbackEl);

  feedbackEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  landOnResult(feedbackEl);

  applyPassSideEffectsUi(result, test, ch, levelBefore);
  bindBackToPlay(result.passed);
}

// The result is a heading with the keyboard on it: a screen reader says it, and
// Tab goes on from there instead of from the top of the page.
function landOnResult(feedbackEl) {
  const banner = feedbackEl.querySelector('.feedback-banner'), title = banner?.querySelector('.feedback-title');
  if (!title) return;
  banner.setAttribute('role', 'status');
  title.setAttribute('role', 'heading');
  title.setAttribute('aria-level', '2');
  title.tabIndex = -1;
  title.focus({ preventScroll: true });
}

// What this pass is worth, said plainly.
function proofCard(testId, ch) {
  const ok = Progress.isVerified(testId);
  const rest = Progress.testPay(ch, true) - Progress.testPaid(window.App.progress, ch);
  return `<div class="proof-card ${ok ? 'is-verified' : ''}"><strong>${ok ? Icons.svg('shield') + ' Checked by the game.' : 'Self-reported.'}</strong> ${ok
    ? 'The game ran Claude Code on this computer, and checked what it printed against the task.'
    : `You pasted this answer. The game did not see the run, so it takes your word for it.${opensNext(ch) ? ' The next chapter opens all the same.' : ''}${rest > 0 ? ` In the downloaded game you can let the game run this test itself: that adds the other ${rest} PP${ch.capstone ? '' : ' and makes your Playbook piece solid'}.` : ''}`}</div>`;
}

const mmss = (ms) => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// The friendly pause after a failed quiz: a countdown, then new questions.
function showQuizWait(el, ch, theoreticalTest) {
  if (!el) return;
  el.innerHTML = `
    <div class="quiz-wait">
      <strong id="quiz-wait-title"></strong>
      <p>You get other questions first; one or two may come back. This is a good moment to look at the lessons again.</p>
      <div class="quiz-wait-lessons">${ch.lessons.map(l => `<button class="btn-secondary" data-lesson="${l.id}">${l.title}</button>`).join('')}</div>
      <button class="btn-primary" id="quiz-again">Try again →</button>
    </div>`;
  el.querySelectorAll('[data-lesson]').forEach(b => b.addEventListener('click', () => window.App.navigate('lesson', { chapterId: ch.id, lessonId: b.dataset.lesson })));
  const btn = el.querySelector('#quiz-again');
  const title = el.querySelector('#quiz-wait-title');
  const host = document.querySelector('.test-view')?.parentElement;
  btn.addEventListener('click', () => { _mcqAttempts.delete(ch.id); renderTest(ch.id, host); (host || document.body).scrollIntoView({ block: 'start' }); });
  let timer = null;
  const tick = () => {
    if (!el.isConnected) { clearInterval(timer); return; }
    const left = Progress.quizWaitMs(window.App.progress, theoreticalTest.id);
    btn.disabled = left > 0;
    title.textContent = left > 0 ? `Take a breath. Next try in ${mmss(left)}` : 'Ready when you are.';
    if (left <= 0) clearInterval(timer);
  };
  tick();
  timer = setInterval(tick, 500);
}

// MCQ feedback: per-question correct/incorrect + chosen/expected + lesson
// explanation, then the same pass banner + level-up audio + ceremony path
// as the practical track. No criteria breakdown, no exemplar — those don't
// apply to MCQ; the per-question explanations carry the teaching weight.
function renderMcqFeedback(result, theoreticalTest, attempt, wasAlreadyPassed, ch, levelBefore) {
  const feedbackEl = document.getElementById('test-feedback');
  feedbackEl.classList.remove('hidden');

  const passClass = result.passed ? 'pass' : 'fail';
  const passText = result.passed ? '✓ Quiz passed!' : 'Not passed yet';
  const xpText = pointsText(result, ch);
  const needed = Math.ceil(result.total * theoreticalTest.passThreshold / 100), neededPct = Math.round(needed / result.total * 100);

  const nextHint = result.passed ? window.PlayHints?.getNextHintForTest?.(theoreticalTest.id) || window.PlayHints?.getNextHintForTest?.(ch.practicalTest.id) : null;
  if (nextHint) {
    try { sessionStorage.setItem('ccq_next_stop', JSON.stringify({ testId: ch.practicalTest.id })); } catch {}
  }

  // A failed try never gives the answers away (they used to be printed here and
  // could be ticked in the same form): it names the lesson to read instead.
  const lessonPointer = (explanation) => {
    const m = String(explanation || '').match(/^Lessons? "([^"]+)"/);
    return m ? `The answer is in the lesson "${m[1]}".` : 'The answer is in the lessons of this chapter.';
  };
  const perQuestionHtml = result.perQuestion.map((pq, qi) => {
    const q = attempt.drawn[qi];
    const show = (idxs) => `<ul class="mcq-picks">${attempt.displayOrders[qi].filter(i => idxs.includes(i))
      .map(i => `<li>${(window.kcInline || String)(q.options[i])}</li>`).join('')}</ul>`;
    // "Select all": say only that the set is not right. Marking each pick would
    // give half of the answer away.
    const verdict = pq.correct ? 'Your answer, right:'
      : pq.selected.length > 1 || q.type === 'multi' ? 'Your answer, not the right combination:' : 'Your answer, not right:';
    return `
      <div class="mcq-result ${pq.correct ? 'correct' : 'wrong'}" data-qi="${qi}">
        <div class="mcq-result-header">
          <span class="mcq-result-icon">${pq.correct ? '✓' : '✗'}</span>
          <span class="mcq-result-num">Question ${qi + 1}</span>
          <span class="mcq-result-tag">${pq.correct ? 'Right' : 'Not right'}</span>
        </div>
        <div class="mcq-result-prompt">${(window.kcInline || String)(q.prompt)}</div>
        <div class="mcq-result-row"><strong>${verdict}</strong>${show(pq.selected)}</div>
        ${result.passed ? `
        ${!pq.correct ? `<div class="mcq-result-row"><strong>The right answer:</strong>${show(pq.expected)}</div>` : ''}
        ${pq.explanation ? `<div class="mcq-explanation">${(window.kcInline || String)(pq.explanation)}</div>` : ''}`
        : !pq.correct ? `<div class="mcq-explanation">${lessonPointer(pq.explanation)}</div>` : ''}
      </div>
    `;
  }).join('');

  feedbackEl.innerHTML = `
    <div class="feedback-banner ${passClass}">
      <div class="feedback-title">${passText}</div>
      <div class="feedback-score">${result.correctCount} of ${result.total} right. You need ${needed}.</div>
      <div class="feedback-xp">${xpText}</div>
    </div>
    ${nextHint && !window.App._currentParams?.fromPlay ? `<div class="next-hint-banner">${Icons.svg('pin')} <strong>Next stop:</strong> ${nextHint}</div>` : ''}

    <div class="score-bar-container">
      <div class="score-bar">
        <div class="score-fill ${passClass}" style="width:${result.score}%"></div>
        <div class="score-threshold" style="left:${neededPct}%"></div>
      </div>
      <div class="score-bar-labels">
        <span>0</span>
        <span style="margin-left:${neededPct - 3}%">${needed} needed</span>
        <span>${result.total}</span>
      </div>
    </div>

    <div class="mcq-results-list">
      <h3>Your answers</h3>
      ${perQuestionHtml}
    </div>

    ${!result.passed ? '<div id="quiz-wait"></div>' : ''}

    ${result.passed && !result.chapterWasPassed ? `<div class="unlock-notice">${unlockText(ch)}</div>` : ''}

    <button class="btn-primary continue-cta" id="back-to-play-from-test" style="margin-top:16px">${Icons.svg('door')} ${window.App._currentParams?.fromPlay ? 'Return to the office' : 'Back to the 3D world'}</button>
  `;

  // The form is used up. After a pass it stays readable next to the answers.
  document.getElementById('submit-mcq')?.remove();
  if (result.passed) document.querySelectorAll('.mcq-option input').forEach(i => { i.disabled = true; });
  else {
    document.querySelectorAll('.mcq-question, .mcq-intro').forEach(el => el.remove());
    showQuizWait(document.getElementById('quiz-wait'), ch, theoreticalTest);
  }

  Lesson.injectCopyButtons(feedbackEl);

  feedbackEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  landOnResult(feedbackEl);

  applyPassSideEffectsUi(result, theoreticalTest, ch, levelBefore);
  bindBackToPlay(result.passed);
}

// Audio, ceremony flag and points message, shared by both tests: the first pass
// of the chapter starts the promotion, the second test of it does not.
function applyPassSideEffectsUi(result, test, ch, levelBefore) {
  if (result.passed) {
    Lesson.showXpToast(passPP(result));
    if (!result.chapterWasPassed) {
      try {
        sessionStorage.setItem('ccq_dance_for', test.id);
        // Promotion flag — read once on entry to play, kicks off the
        // full ceremony. ch.id is the chapter ID like 'ch01'.
        sessionStorage.setItem('ccq_promotion_for', ch.id);
      } catch {}
      // Fanfare + PP ping; level-up fanfare overrides if level changed.
      try {
        const levelAfter = window.Scoring ? Scoring.getLevel(window.App.progress.totalXP).label : null;
        if (levelAfter && levelBefore && levelAfter !== levelBefore) {
          window.PlayAudio?.levelUp?.();
        } else {
          window.PlayAudio?.ppPing?.();
        }
      } catch {}
    }
  } else {
    try { window.PlayAudio?.kcIncorrect?.(); } catch {}
  }
}

function bindBackToPlay(passed) {
  // When the in-world overlay is open, "return to the office" closes the
  // overlay (the play scene is alive behind it); otherwise navigate to play.
  const exitToWorld = () => {
    if (window.LessonOverlay?.isOpen?.()) window.LessonOverlay.close();
    else window.App.navigate('play');
  };
  const backToPlay = document.getElementById('back-to-play-from-test');
  if (backToPlay) {
    // No auto-return, pass or fail: a pass used to close itself after 2.6 s,
    // before anyone could read the breakdown or the colleague's memo, which is
    // shown only once (playtest, 2026-12-22). The player leaves when ready.
    backToPlay.addEventListener('click', exitToWorld);
  }
}

window.TestView = { renderTest, stepHtml, mountWarmUp, WARM_UP };
