// ── Dual-track test view ─────────────────────────────────────────────────
// Each chapter exposes two evaluation paths:
//   • Practical  — the original hands-on scenario with a KDQ nonce that
//                  proves a live session ran.
//   • Theoretical — a 6-question MCQ drawn from a 10-12 question pool.
//                   Identical XP, no penalty for picking this track.
// Either passing path counts as "chapter passed" for unlock + badge logic
// (see Progress.isChapterTestPassed). The mode preference persists per
// chapter in localStorage so the player's choice sticks across reloads.

const TEST_MODE_KEY_PREFIX = 'ccq_test_mode_';
const TEST_MODE_PRACTICAL = 'practical';
const TEST_MODE_THEORETICAL = 'theoretical';

// ── Capstone "Your Own Playbook" ─────────────────────────────────────────────
// Each chapter's practical test also adds one REAL piece to the player's
// portable .claude/ Playbook. Threaded here (not by editing 16 curriculum
// blocks): a per-chapter framing banner + an `artifact` criterion appended at
// grade time, so passing means producing a well-formed Claude Code artifact.
// `kind` matches engine/evaluator.js checkArtifact; `file` is what to paste.
const CAPSTONE = {
  ch01: { kind: 'claude-md', heading: 'My Playbook', piece: 'a starter CLAUDE.md', file: 'a `CLAUDE.md`: a plain text file in your `kedash-support` folder that starts with a `# My Playbook` header, plus a line or two about the project' },
  ch02: { kind: 'claude-md', heading: 'About my work', piece: 'your "About my work" context', file: 'the `## About my work` section of your `CLAUDE.md`' },
  ch03: { kind: 'claude-md', list: true, piece: 'your conventions', file: 'your lean `CLAUDE.md` (headers + bullet conventions)' },
  ch04: { kind: 'claude-md', heading: 'Memory', piece: 'your memory map', file: 'a `## Memory` section in `CLAUDE.md` mapping the layers' },
  ch05: { kind: 'command', piece: 'a reusable command', file: 'your prompt saved as a reusable command: a text file `.claude/commands/<name>.md` that starts with a line `---`, then `description: what it does`, then `---`, then the prompt itself' },
  ch06: { kind: 'claude-md', heading: 'Editing', piece: 'a safe-edit convention', file: 'a `## Editing` convention block in `CLAUDE.md`' },
  ch07: { kind: 'claude-md', list: true, piece: 'your lean context doc', file: 'your trimmed `CLAUDE.md`' },
  ch08: { kind: 'skill', piece: 'a SKILL', file: 'a `SKILL.md` (`---` frontmatter with a `description:` + a body)' },
  ch09: { kind: 'learnings', piece: 'your learnings loop', file: 'a `learnings.md` (a `##` header + a real bullet you learned)' },
  ch10: { kind: 'claude-md', heading: 'Models', piece: 'your model preferences', file: 'a `## Models` block in `CLAUDE.md` (which model for which task)' },
  ch11: { kind: 'command', piece: 'a custom slash command', file: 'a `.claude/commands/<name>.md` (frontmatter `description:` + body)' },
  ch12: { kind: 'claude-md', heading: 'Plan first', piece: 'a plan-first rule', file: 'a `## Plan first` convention in `CLAUDE.md`' },
  ch13: { kind: 'mcp', piece: 'an MCP connection', file: 'your `.mcp.json` (a `mcpServers` object with one server)' },
  ch14: { kind: 'agent', piece: 'a subagent', file: 'a `.claude/agents/<name>.md` (frontmatter `name:` + `description:` + a body)' },
  ch15: { kind: 'settings', piece: 'your guardrails', file: 'a `settings.json` block (a `permissions` allow/ask/deny and/or a `hooks` object)' },
  ch16: { kind: 'cron', piece: 'a scheduled job', file: 'a scheduled `claude -p "…"` command (or a cron line that runs it)' },
  ch17: { kind: 'product', piece: 'your first real product', file: 'your build kit — a short README of the flow PLUS the real pieces it orchestrates (a skill/subagent, an `.mcp.json` or `settings.json`, the scheduled `claude -p` line, etc.). Several real shapes, not one.' },
};
function capstoneCriteria(chapterId) {
  const c = CAPSTONE[chapterId];
  return c ? [{
    type: 'artifact', value: { kind: c.kind, heading: c.heading, list: c.list }, weight: 3,
    description: `Real artifact for your Playbook (${c.piece})`,
    improvement: `Include ${c.file} in your answer — paste the real file, not a description of it.`,
  }] : [];
}

// Evidence gate (owner decision 2026-11-25): every practical test declares
// `evidence` in the curriculum; it becomes a REQUIRED criterion, so no score
// passes without real Claude Code output — a `claude -p --output-format json`
// result that repeats this attempt's verification code, or a SKILL.md.
function evidenceCriteria(test) {
  const ev = test.evidence;
  if (!ev) return [];
  const kinds = ev.accept || ['headless-run'];
  const what = kinds.map(k => k === 'skill-md' ? 'a SKILL.md (frontmatter with a description, then instructions)'
    : 'the JSON from a real <code>claude -p … --output-format json</code> run whose reply includes your verification code').join(' or ');
  return [{
    type: 'evidence', value: ev, weight: 3, required: true,
    description: 'Required: real Claude Code evidence',
    improvement: `Paste ${what}.` + (kinds.includes('headless-run') ? ' If yours says “+99 lines (ctrl+o to expand)”, the output was cut short: run the command in your terminal, not inside Claude.' : '') + (ev.modelIncludes ? ` The run must use ${ev.modelIncludes}.` : '')
      + (ev.minSubagents ? ' The run must dispatch at least one subagent.' : ''),
  }];
}

function needsNonce(test) {
  return test.criteria.some(c => c.type === 'nonce')
    || !!(test.evidence && (test.evidence.accept || ['headless-run']).includes('headless-run'));
}

// Curriculum text uses `code` and **bold**. `<name>` placeholders inside code
// must be escaped or the browser swallows them as tags.
function inlineMd(text) {
  return String(text || '')
    .replace(/`([^`\n]+)`/g, (_, c) => `<code>${c.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code>`)
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
}

// The one card above the answer box: who is asking, what they want, and the
// short list of things to paste. Anything explanatory goes in buildHelp().
function buildBrief(test, chapterId, nonce, picker = '') {
  const kinds = test.evidence?.accept || [];
  const run = kinds.includes('headless-run');
  const skill = kinds.includes('skill-md');
  const cmd = run && test.evidence.prompt
    ? test.evidence.prompt.replace(/\{nonce\}/g, nonce || 'YOUR-CODE').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    : '';
  const proof = skill && run ? 'Your full <code>SKILL.md</code>, <strong>or</strong> everything this command prints:'
    : run ? 'Everything this command prints:' : 'Your full <code>SKILL.md</code>.';
  const capstone = CAPSTONE[chapterId];
  return `
    <section class="brief">
      <div class="brief-from">
        <span class="brief-avatar">${test.scenarioAvatar}</span>
        <span><strong>${test.scenarioFrom}</strong><br><small>${test.scenarioRole}</small></span>
      </div>
      <div class="brief-text">${inlineMd(test.scenario)}</div>
      ${picker}
      <h2 class="brief-heading">What to send back</h2>
      <ol class="brief-list">
        <li>${inlineMd(test.task)}</li>
        ${kinds.length ? `<li>${proof}${cmd ? `<pre><code>${cmd.replace(/--[\w-]+|KDQ-\w+/g, '<span style="white-space:nowrap">$&</span>')}</code></pre>Run it in your terminal, <strong>not inside Claude</strong>. If Claude is open, type <code>/exit</code> first.` : ''}</li>` : ''}
        ${capstone ? `<li>For your Playbook: ${inlineMd(capstone.file)}<br><small class="brief-note">Your Playbook is the set of real Claude Code files you build up, one piece per chapter, and keep after the course. This piece earns extra points; it isn't required to pass.</small></li>` : ''}
      </ol>
    </section>`;
}

function buildHelp(test, nonce) {
  const badge = test.id === 'ch01-test' && window.Story?.getFlag?.('lobby_badge_printed')
    ? ' It is also printed at the lobby badge printer.' : '';
  return `
    <details class="brief-help">
      <summary>Need a hand?</summary>
      <ul>
        <li>${inlineMd(test.hint)}</li>
        <li>Run commands in a terminal on your computer, inside your project folder. Keep this tab open, then copy the output and paste it here.</li>
        ${nonce ? `<li>Your code is <code>${nonce}</code>. Claude has to repeat it in a reply you paste, which shows you really ran it. The command above already asks for it.${badge}</li>` : ''}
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
// Practical tests need a real terminal on a computer. On a phone, offer the
// MCQ track up front instead of letting the player hit a wall.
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
  const fallback = _STORY_MEMO_SPEAKERS[ch.id] || { name: `Assessor — ${ch.title}`, role: 'Kedash Corp', portrait: '🧑‍💼' };
  const name = (typeof v === 'object' && v.speakerName) || fallback.name;
  const role = (typeof v === 'object' && v.speakerRole) || fallback.role;
  const portrait = (typeof v === 'object' && v.speakerPortrait) || fallback.portrait;
  const heroText = typeof v === 'object' ? (v.heroReply || v.heroThought || '') : '';
  const heroIsThought = typeof v === 'object' && !v.heroReply && !!v.heroThought;

  const memo = document.createElement('div');
  memo.className = 'story-memo';
  memo.innerHTML = `
    <div class="story-memo-eyebrow">📎 Internal — Kedash Corp</div>
    <div class="story-memo-head">
      <span class="story-memo-avatar">${portrait}</span>
      <div class="story-memo-who">
        <span class="story-memo-name">${_storyEscapeHtml(name)}</span>
        <span class="story-memo-role">${_storyEscapeHtml(role)}</span>
      </div>
    </div>
    <div class="story-memo-body">${_storyEscapeHtml(text)}</div>
    ${heroText ? `<div class="story-memo-hero ${heroIsThought ? 'is-thought' : ''}">${_storyEscapeHtml(heroText)}</div>` : ''}
    <div class="story-memo-foot">Your colleagues have more to say — find them in the 3D office.</div>
  `;
  feedbackEl.appendChild(memo);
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

function buildMcqAttempt(theoreticalTest) {
  const pool = Array.isArray(theoreticalTest?.questionPool) ? theoreticalTest.questionPool : [];
  const drawCount = Math.min(Number(theoreticalTest?.drawCount || 6), pool.length);
  const order = _mcqShuffleIndexes(pool.length).slice(0, drawCount);
  const drawn = order.map(i => pool[i]);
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
  const test = ch.practicalTest;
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

  function header(eyebrowSuffix, prevResult, scoreLabel = 'Score') {
    return `
      <div class="test-header">
        <div class="test-eyebrow">${ch.icon} ${ch.title} — ${eyebrowSuffix}</div>
        <h1 class="test-title">Final Task</h1>
        ${prevResult ? `<div class="prev-result ${prevResult.passed ? 'pass' : 'fail'}">
          Previous attempt — ${scoreLabel}: ${prevResult.score}% — ${prevResult.passed ? 'Passed ✓' : 'Not yet passed'}
        </div>` : ''}
      </div>
    `;
  }

  function toggle() {
    if (!theoreticalTest) return '';
    return `
      <div class="test-mode-toggle" role="tablist" aria-label="Test format">
        <button class="test-mode-btn ${mode === TEST_MODE_PRACTICAL ? 'active' : ''}" data-mode="${TEST_MODE_PRACTICAL}" role="tab" aria-selected="${mode === TEST_MODE_PRACTICAL}">
          🛠 Hands-on
        </button>
        <button class="test-mode-btn ${mode === TEST_MODE_THEORETICAL ? 'active' : ''}" data-mode="${TEST_MODE_THEORETICAL}" role="tab" aria-selected="${mode === TEST_MODE_THEORETICAL}">
          📝 Quiz
        </button>
      </div>
      <p class="test-mode-help">Pick one. Either earns the full ${test.xpReward} PP and ${ch === CURRICULUM[CURRICULUM.length - 1] ? 'finishes your training' : 'unlocks the next chapter'}.${ch.capstone ? '' : ' Only Hands-on adds the file to your Playbook.'}</p>
    `;
  }

  function renderShell(innerHtml, eyebrowSuffix, prevResult, scoreLabel) {
    main.innerHTML = `
      <div class="test-view">
        <button class="back-btn" id="back-to-chapter">← ${fromPlay ? 'Back to the office' : ch.title}</button>
        ${header(eyebrowSuffix, prevResult, scoreLabel)}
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
        <span class="mpn-icon">📱</span>
        <div class="mpn-body">
          <strong>On a phone?</strong> Practical tests need a computer running Claude Code in a real terminal. You can take the written (MCQ) track right now — it awards the same PP and unlocks the chapter — and do the practical later from a computer.
          <button class="btn-primary mpn-switch" id="mpn-switch">📝 Switch to the written test</button>
        </div>
        <button class="mpn-dismiss" id="mpn-dismiss" aria-label="Dismiss">✕</button>
      </div>` : ''}
      ${buildBrief(test, ch.id, nonce, buildTemplatePicker())}

      <label class="answer-label" for="test-submission">Your answer</label>
      <textarea id="test-submission" class="test-textarea" placeholder="Paste everything here, one after the other" rows="7"></textarea>
      ${buildHelp(test, nonce)}

      <button class="btn-primary submit-btn" id="submit-test">Submit for review →</button>
    `;
    renderShell(innerHtml, 'Practical Assessment', prevPracticalResult, 'Structural score');

    // Mobile banner wiring — switch hops to the MCQ track via the real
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

    // ch17 template picker — keep the "what to paste" hint in sync with the
    // chosen product. Grading stays the generic composite, so the pick is
    // framing only (no per-template criteria).
    if (ch.id === 'ch17' && Array.isArray(window.PRODUCT_TEMPLATES)) {
      const kitEl = document.getElementById('ptpl-kit');
      const paint = () => {
        const idx = parseInt(document.querySelector('input[name="product-template"]:checked')?.value || '0', 10);
        const t = window.PRODUCT_TEMPLATES[idx];
        if (t && kitEl) kitEl.innerHTML = `📦 <strong>${t.name}</strong> — paste ${t.kit}.`;
      };
      document.querySelectorAll('input[name="product-template"]').forEach(r => r.addEventListener('change', paint));
      paint();
    }

    document.getElementById('submit-test').addEventListener('click', () => {
      handleTestSubmit(ch, test);
    });
  }

  // Chapter 17 only: a radio catalog of the 18 product templates, rated
  // 🟢/🟡/🔴, sourced from window.PRODUCT_TEMPLATES. The player picks the one
  // that fits their life; they build the rest later in the Product Lab.
  function buildTemplatePicker() {
    if (ch.id !== 'ch17' || !Array.isArray(window.PRODUCT_TEMPLATES)) return '';
    const badge = { easy: '🟢 Easy', medium: '🟡 Medium', hard: '🔴 Hard' };
    const items = window.PRODUCT_TEMPLATES.map((t, i) => `
      <label class="ptpl-option" data-idx="${i}">
        <input type="radio" name="product-template" value="${i}" ${i === 0 ? 'checked' : ''} />
        <span class="ptpl-head"><span class="ptpl-badge ptpl-${t.complexity}">${badge[t.complexity] || t.complexity}</span><span class="ptpl-name">${t.name}</span></span>
        <span class="ptpl-aud">${t.audience}</span>
        <span class="ptpl-blurb">${t.blurb}</span>
      </label>`).join('');
    return `
      <div class="test-template-picker">
        <div class="task-label">Pick a product to build</div>
        <p class="ptpl-intro">Choose the one that fits your life and the tools you actually have — you'll build its <strong>blueprint + wiring kit</strong>, and you can build the other 17 later at the Product Lab in reception. (WhatsApp is an optional stretch; Telegram / email-to-self / a local file are fine.)</p>
        <div class="ptpl-list">${items}</div>
        <div class="ptpl-kit" id="ptpl-kit"></div>
      </div>`;
  }

  function renderTheoretical() {
    if (!theoreticalTest) { renderPractical(); return; }

    // Fresh draw per render (each toggle to theoretical starts a new
    // attempt). The drawn set persists for THIS render only — clicks on
    // option buttons mutate the local selection state below.
    let attempt = _mcqAttempts.get(chapterId);
    if (!attempt) {
      attempt = buildMcqAttempt(theoreticalTest);
      // Per-question selected ORIGINAL option indexes. single → length 0/1,
      // multi → length 0..n.
      attempt.selections = attempt.drawn.map(() => []);
      _mcqAttempts.set(chapterId, attempt);
    }

    const { drawn, displayOrders, selections } = attempt;
    const drawCount = drawn.length;
    const threshold = theoreticalTest.passThreshold || 80;

    const questionsHtml = drawn.map((q, qi) => {
      const order = displayOrders[qi];
      const isMulti = q.type === 'multi';
      const inputType = isMulti ? 'checkbox' : 'radio';
      const optionsHtml = order.map((origIdx, displayIdx) => {
        const opt = q.options[origIdx];
        const letter = String.fromCharCode(65 + displayIdx);
        return `
          <label class="mcq-option" data-qi="${qi}" data-orig="${origIdx}">
            <input type="${inputType}" name="mcq-q${qi}" data-qi="${qi}" data-orig="${origIdx}" />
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
        <p>${drawCount} random questions. You need ${threshold}% to pass, and some have more than one right answer.</p>
      </div>
      ${questionsHtml}
      <button class="btn-primary submit-btn" id="submit-mcq">Submit Answers →</button>
    `;
    renderShell(innerHtml, 'Theoretical Assessment', prevTheoryResult);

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
      });
    });

    document.getElementById('submit-mcq').addEventListener('click', () => {
      handleMcqSubmit(ch, theoreticalTest, attempt);
    });
  }

  if (mode === TEST_MODE_THEORETICAL && theoreticalTest) renderTheoretical();
  else                                                   renderPractical();
}

function handleTestSubmit(ch, test) {
  const textarea = document.getElementById('test-submission');
  const submission = textarea.value;
  let progress = window.App.progress;
  // Capstone: append the chapter's artifact criterion so passing requires a
  // real Playbook piece (threaded here, not in the 16 curriculum blocks).
  const gradedCriteria = test.criteria.concat(capstoneCriteria(ch.id), evidenceCriteria(test));
  const result = Evaluator.evaluate(submission, gradedCriteria, test.minLength, test.passThreshold, {
    nonce: Progress.getTestNonce(progress, test.id),
  });

  const levelBefore = window.Scoring ? Scoring.getLevel(progress.totalXP).label : null;
  const wasAlreadyPassed = Progress.isTestPassed(progress, test.id);
  const attemptsBefore = progress.testResults[test.id]?.attempts || 0;
  progress = Progress.recordTestResult(progress, test.id, result, test.xpReward);

  if (result.passed) {
    // Rotate the compliance code: a passed submission can't be replayed.
    progress = Progress.clearTestNonce(progress, test.id);
  }

  progress = applyChapterPassSideEffects(progress, ch, result, wasAlreadyPassed);

  // The Playbook board lights only for a real file in the answer. Once the
  // chapter is cleared (either track) pasting just the file is enough.
  const piece = !ch.capstone && CAPSTONE[ch.id];
  if (piece) {
    const inAnswer = !result.tooShort && !!result.criteriaResults[test.criteria.length]?.passed;
    const added = inAnswer && Progress.isChapterTestPassed(progress, ch);
    const had = Progress.hasPlaybookPiece(progress, ch.id);
    if (added) progress = Progress.recordPlaybookPiece(progress, ch.id);
    if (added && !had) result.playbookNote = `📦 Added to your Playbook: ${piece.piece}.`;
    else if (result.passed && !had) result.playbookNote = `📦 Not in your Playbook yet: ${piece.piece}. Paste ${piece.file} here any time to add it.`;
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

  renderFeedback(result, test, wasAlreadyPassed, ch, levelBefore);
}

// MCQ submit mirrors handleTestSubmit closely, but reads selections from
// the in-memory attempt and grades via Evaluator.evaluateMcq.
function handleMcqSubmit(ch, theoreticalTest, attempt) {
  let progress = window.App.progress;
  const selections = attempt.selections || attempt.drawn.map(() => []);
  const result = Evaluator.evaluateMcq(selections, theoreticalTest, attempt.drawn);

  const levelBefore = window.Scoring ? Scoring.getLevel(progress.totalXP).label : null;
  const wasAlreadyPassed = Progress.isTestPassed(progress, theoreticalTest.id);
  const attemptsBefore = progress.testResults[theoreticalTest.id]?.attempts || 0;
  progress = Progress.recordTestResult(progress, theoreticalTest.id, result, theoreticalTest.xpReward);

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

  renderMcqFeedback(result, theoreticalTest, attempt, wasAlreadyPassed, ch, levelBefore);
}

// Shared side-effects after a passing test on either track — chapter unlock,
// chapter-bonus XP, badge floor recompute, promotion ceremony flag.
function applyChapterPassSideEffects(progress, ch, result, wasAlreadyPassed) {
  if (!result.passed) return progress;
  // Was the CHAPTER already cleared (via the OTHER track)? If so, no
  // unlock/bonus side-effects fire — same idempotency the practical path had.
  const chapterAlreadyDone = Progress.isChapterTestPassed(progress, ch) && (
    // Either-side passed BEFORE this attempt counts as already done. We
    // can't introspect pre-attempt state here, so we recompute from
    // testResults: if any OTHER track was already passed, the chapter
    // bonus was already awarded.
    (ch.theoreticalTest?.id && Progress.isTestPassed(progress, ch.theoreticalTest.id) && Progress.isTestPassed(progress, ch.practicalTest.id) && wasAlreadyPassed) ||
    (Progress.isTestPassed(progress, ch.practicalTest.id) && wasAlreadyPassed)
  );
  // Simpler rule: the chapter bonus is keyed by `${ch.id}_chapter_bonus`,
  // and recordTestResult is idempotent on XP (no double-credit). So we can
  // just call it unconditionally on first pass.
  if (!wasAlreadyPassed) {
    const chIdx = CURRICULUM.findIndex(c => c.id === ch.id);
    const nextCh = CURRICULUM[chIdx + 1];
    if (nextCh) {
      progress = Progress.unlockChapter(progress, nextCh.id);
    }
    progress = Progress.recordTestResult(progress, ch.id + '_chapter_bonus', { passed: true, score: 100 }, ch.xpReward);
    // Recompute badge floor — if this test was the last chapter of its
    // floor, the player gains elevator access to the next floor.
    progress = Progress.applyBadgeBumpsIfDue(progress);
  }
  return progress;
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
  const passText = result.passed ? '✓ Assessment Passed!' : '✗ Not Yet Passing';
  const xpText = result.passed && !wasAlreadyPassed ? `+${test.xpReward} PP awarded!` : (wasAlreadyPassed ? 'Already passed — no additional PP' : 'No PP awarded this attempt');

  const nextHint = result.passed ? window.PlayHints?.getNextHintForTest?.(test.id) : null;
  // In the 3D world the assessor says this themselves once the window closes.
  if (nextHint) {
    try { sessionStorage.setItem('ccq_next_stop', JSON.stringify({ testId: ch.practicalTest.id })); } catch {}
  }

  feedbackEl.innerHTML = `
    <div class="feedback-banner ${passClass}">
      <div class="feedback-title">${passText}</div>
      <div class="feedback-score">Structural score: ${result.score}% (pass threshold: ${test.passThreshold}%)</div>
      ${result.missingRequired ? '<div class="feedback-required">A required item is missing — see the breakdown below.</div>' : ''}
      <div class="feedback-xp">${xpText}</div>
    </div>
    ${result.playbookNote ? `<div class="next-hint-banner">${inlineMd(result.playbookNote)}</div>` : ''}
    <div class="score-honesty">ℹ️ Automated structural check of your pasted evidence — it verifies the shape of what you submitted (keywords, sections, artifacts), not mastery.</div>
    ${nextHint && !window.App._currentParams?.fromPlay ? `<div class="next-hint-banner">📍 <strong>Next stop:</strong> ${nextHint}</div>` : ''}

    <div class="score-bar-container">
      <div class="score-bar">
        <div class="score-fill ${passClass}" style="width:${result.score}%"></div>
        <div class="score-threshold" style="left:${test.passThreshold}%"></div>
      </div>
      <div class="score-bar-labels">
        <span>0%</span>
        <span style="margin-left:${test.passThreshold - 3}%">${test.passThreshold}% needed</span>
        <span>100%</span>
      </div>
    </div>

    <div class="criteria-feedback">
      <h3>Evaluation Breakdown</h3>
      ${result.criteriaResults.map(c => `
        <div class="criterion-row ${c.passed ? 'pass' : 'fail'}">
          <span class="criterion-icon">${c.passed ? '✓' : '✗'}</span>
          <div class="criterion-body">
            <div class="criterion-desc">${c.description}${c.required ? ' <span class="criterion-required">must pass</span>' : ''}</div>
            ${!c.passed && c.improvement ? `<div class="criterion-improvement">→ ${inlineMd(c.improvement)}</div>` : ''}
          </div>
          <span class="criterion-weight">${c.weight} pt${c.weight !== 1 ? 's' : ''}</span>
        </div>
      `).join('')}
    </div>

    ${!result.passed && test.exemplar ? `
      <details class="exemplar-reveal">
        <summary>💡 Show what a strong answer includes</summary>
        <div class="exemplar-body">${test.exemplar}</div>
      </details>
    ` : ''}

    ${result.passed && !wasAlreadyPassed ? `<div class="unlock-notice">🎉 ${ch === CURRICULUM[CURRICULUM.length - 1] ? 'That was the last chapter. You did it!' : 'Next chapter unlocked!'}</div>` : ''}

    <button class="btn-primary continue-cta" id="back-to-play-from-test" style="margin-top:16px">🎮 ${window.App._currentParams?.fromPlay ? 'Return to the office' : 'Back to the 3D world'}</button>
  `;

  // Story memo BEFORE the scroll target settles: practical track only, and
  // only on a pass (Progress.save already ran in handleTestSubmit, so the
  // derived tier reflects this pass).
  if (result.passed) appendStoryMemo(feedbackEl, ch);

  Lesson.injectCopyButtons(feedbackEl);

  feedbackEl.scrollIntoView({ behavior: 'smooth', block: 'start' });

  applyPassSideEffectsUi(result.passed, wasAlreadyPassed, test, ch, levelBefore);
  bindBackToPlay(result.passed);
}

// MCQ feedback: per-question correct/incorrect + chosen/expected + lesson
// explanation, then the same pass banner + level-up audio + ceremony path
// as the practical track. No criteria breakdown, no exemplar — those don't
// apply to MCQ; the per-question explanations carry the teaching weight.
function renderMcqFeedback(result, theoreticalTest, attempt, wasAlreadyPassed, ch, levelBefore) {
  const feedbackEl = document.getElementById('test-feedback');
  feedbackEl.classList.remove('hidden');

  const passClass = result.passed ? 'pass' : 'fail';
  const passText = result.passed ? '✓ Assessment Passed!' : '✗ Not Yet Passing';
  const xpText = result.passed && !wasAlreadyPassed ? `+${theoreticalTest.xpReward} PP awarded!` : (wasAlreadyPassed ? 'Already passed — no additional PP' : 'No PP awarded this attempt');

  const nextHint = result.passed ? window.PlayHints?.getNextHintForTest?.(theoreticalTest.id) || window.PlayHints?.getNextHintForTest?.(ch.practicalTest.id) : null;
  if (nextHint) {
    try { sessionStorage.setItem('ccq_next_stop', JSON.stringify({ testId: ch.practicalTest.id })); } catch {}
  }

  const perQuestionHtml = result.perQuestion.map((pq, qi) => {
    const q = attempt.drawn[qi];
    const order = attempt.displayOrders[qi];
    const letterFor = (origIdx) => {
      const di = order.indexOf(origIdx);
      return di >= 0 ? String.fromCharCode(65 + di) : '?';
    };
    const chosenStr = pq.selected.length
      ? pq.selected.map(letterFor).join(', ')
      : '(no answer)';
    const expectedStr = pq.expected.map(letterFor).join(', ');
    return `
      <div class="mcq-result ${pq.correct ? 'correct' : 'wrong'}">
        <div class="mcq-result-header">
          <span class="mcq-result-icon">${pq.correct ? '✓' : '✗'}</span>
          <span class="mcq-result-num">Question ${qi + 1}</span>
          <span class="mcq-result-tag">${pq.correct ? 'Correct' : 'Incorrect'}</span>
        </div>
        <div class="mcq-result-prompt">${(window.kcInline || String)(q.prompt)}</div>
        <div class="mcq-result-row"><strong>Your answer:</strong> ${chosenStr}</div>
        ${!pq.correct ? `<div class="mcq-result-row"><strong>Correct:</strong> ${expectedStr}</div>` : ''}
        ${pq.explanation ? `<div class="mcq-explanation">💡 ${(window.kcInline || String)(pq.explanation)}</div>` : ''}
      </div>
    `;
  }).join('');

  feedbackEl.innerHTML = `
    <div class="feedback-banner ${passClass}">
      <div class="feedback-title">${passText}</div>
      <div class="feedback-score">Score: ${result.score}% — ${result.correctCount}/${result.total} correct (pass threshold: ${theoreticalTest.passThreshold}%)</div>
      <div class="feedback-xp">${xpText}</div>
    </div>
    ${nextHint && !window.App._currentParams?.fromPlay ? `<div class="next-hint-banner">📍 <strong>Next stop:</strong> ${nextHint}</div>` : ''}

    <div class="score-bar-container">
      <div class="score-bar">
        <div class="score-fill ${passClass}" style="width:${result.score}%"></div>
        <div class="score-threshold" style="left:${theoreticalTest.passThreshold}%"></div>
      </div>
      <div class="score-bar-labels">
        <span>0%</span>
        <span style="margin-left:${theoreticalTest.passThreshold - 3}%">${theoreticalTest.passThreshold}% needed</span>
        <span>100%</span>
      </div>
    </div>

    <div class="mcq-results-list">
      <h3>Question-by-Question Breakdown</h3>
      ${perQuestionHtml}
    </div>

    ${!result.passed ? '<div class="mcq-retry-note">A new set of 6 questions will be drawn on your next attempt — switch back to this view to retry.</div>' : ''}

    ${result.passed && !wasAlreadyPassed ? `<div class="unlock-notice">🎉 ${ch === CURRICULUM[CURRICULUM.length - 1] ? 'That was the last chapter. You did it!' : 'Next chapter unlocked!'}</div>` : ''}

    <button class="btn-primary continue-cta" id="back-to-play-from-test" style="margin-top:16px">🎮 ${window.App._currentParams?.fromPlay ? 'Return to the office' : 'Back to the 3D world'}</button>
  `;

  Lesson.injectCopyButtons(feedbackEl);

  feedbackEl.scrollIntoView({ behavior: 'smooth', block: 'start' });

  applyPassSideEffectsUi(result.passed, wasAlreadyPassed, theoreticalTest, ch, levelBefore);
  bindBackToPlay(result.passed);

  // After a passing MCQ submission, drop the attempt so the next visit re-draws.
  if (result.passed) _mcqAttempts.delete(ch.id);
}

// Audio + ceremony flag + xp toast — shared between practical and MCQ pass
// paths so passing either track triggers the SAME promotion flow.
function applyPassSideEffectsUi(passed, wasAlreadyPassed, test, ch, levelBefore) {
  if (passed) {
    Lesson.showXpToast(wasAlreadyPassed ? 0 : test.xpReward);
    if (!wasAlreadyPassed) {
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

window.TestView = { renderTest };
