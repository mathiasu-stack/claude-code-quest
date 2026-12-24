// ui/practice.js: the "Try it" practice terminal inside a lesson.
//
// Data lives in data/practice1.js … practice4.js (window.PRACTICE, keyed by
// lesson id). The format, the matcher options and the writing rules are in
// docs/practice-authoring.md; scripts/audit/practice.cjs checks every entry
// with the same matcher the player meets (window.Practice.check).
//
// The 3D game opens the same lesson view (play/lessons/overlay.js calls
// Lesson.renderLesson), so one mount in ui/lesson.js covers both.
//
// Progress: own localStorage key `ccq_practice`. Practice is optional: it never
// blocks "Mark as Complete". The one-time PP is guarded inside the save itself
// (progress.practicePaid), so clearing this key can't pay twice.
(function () {
  'use strict';

  const STORE_KEY = 'ccq_practice';
  const REWARD_PP = 5;
  const DISCLAIMER = 'Practice terminal. A simulation, so you can try safely. The Hands-on test uses the real Claude Code.';

  // Status line texts, read off the real tool (v2.1.355).
  const MODES = {
    auto:   '⏵⏵ auto mode on (shift+tab to cycle)',
    manual: '⏸ manual mode on · ? for shortcuts',
    accept: '⏵⏵ accept edits on (shift+tab to cycle)',
    plan:   '⏸ plan mode on (shift+tab to cycle)',
  };
  const MODE_NAMES = { auto: 'auto mode', manual: 'manual mode', accept: 'accept edits', plan: 'plan mode' };
  const MODE_ORDER = ['auto', 'manual', 'accept', 'plan'];
  const KEY_LABELS = { 'esc': 'Esc', 'shift+tab': 'Shift+Tab', 'ctrl+c': 'Ctrl+C', 'enter': 'Enter' };

  // Real commands a player may try in the wrong place, in plain words.
  const KNOWN_SLASH = {
    '/help': 'shows the help screen',
    '/clear': 'starts a new, empty conversation',
    '/compact': 'shortens a long conversation and keeps going',
    '/resume': 'opens an earlier conversation',
    '/rename': 'gives this conversation a name',
    '/rewind': 'goes back to an earlier point',
    '/undo': 'goes back to an earlier point',
    '/exit': 'closes Claude Code',
    '/model': 'changes the model',
    '/plan': 'asks for a plan before any work starts',
    '/permissions': 'shows what Claude may do without asking',
    '/init': 'writes a first CLAUDE.md for this folder',
    '/context': 'shows how full the conversation is',
    '/doctor': 'checks your setup',
    '/diff': 'shows what has changed in your files',
    '/usage': 'shows how much you have used',
    '/memory': 'opens the instruction files',
    '/agents': 'shows your agents',
    '/config': 'opens the settings',
  };

  // ── Text matching (no DOM; the audit runs these in Node) ────────────────

  function plainQuotes(s) {
    return String(s ?? '')
      .replace(/[\u2018\u2019\u201A\u02BC]/g, "'")
      .replace(/[\u201C\u201D\u201E]/g, '"')
      .replace(/\u00A0/g, ' ');
  }

  // One canonical form for a command, so that spacing, quotes, `--flag=value`,
  // a copied prompt sign, phone "smart" dashes and PowerShell/bash path styles
  // don't matter. Options keep their capitals: the real tool is strict there.
  function canonCommand(raw) {
    let s = plainQuotes(raw).replace(/\s+/g, ' ').trim();
    s = s.replace(/^(?:PS [^>]*>|[$%❯>])\s*/, '');
    s = s.replace(/(^|\s)[\u2013\u2014](?=[A-Za-z])/g, '$1--');
    s = s.replace(/;+$/, '').trim();
    s = s.replace(/(^|\s)(["'])([^"'\s]+)\2(?=\s|$)/g, '$1$3');
    s = s.replace(/(\s--[a-z][a-z-]*)=/g, '$1 ');
    const parts = s.split(' ').map((t) => (t.startsWith('-') ? t : t.toLowerCase()));
    if (parts[0] === 'claude.exe') parts[0] = 'claude';
    if (['chdir', 'set-location', 'sl'].includes(parts[0])) parts[0] = 'cd';
    if (parts[0] === 'cd' && parts.length === 2) {
      parts[1] = parts[1].replace(/^\.[\\/]/, '').replace(/(.)[\\/]+$/, '$1');
    }
    return parts.join(' ');
  }

  const isRe = (x) => !!x && typeof x.test === 'function';
  const list = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);
  function hits(patterns, text) {
    return list(patterns).some((p) => (isRe(p) ? p.test(text) : text.toLowerCase().includes(String(p).toLowerCase())));
  }

  function editDistance(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 0; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        // Two neighbouring letters swapped count as one slip.
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
    return d[a.length][b.length];
  }

  // What the terminal prints, and what we say, for an input nobody planned for.
  function genericCommandMiss(step, raw, canon, shell) {
    const first = canon.split(' ')[0] || '';
    const asCommand = list(step.accept).filter((a) => !isRe(a)).map(canonCommand);
    const near = asCommand.find((a) => a !== canon && editDistance(a, canon) <= (a.length > 7 ? 2 : 1));
    if (step.at === 'shell') {
      if (first.startsWith('/')) return { say: 'Commands with a slash work inside Claude Code. Right now you are still in the ordinary terminal.' };
      if (/&&/.test(raw) && shell === 'win') {
        return {
          out: "The token '&&' is not a valid statement separator in this version.",
          say: 'Windows PowerShell does not know `&&`. Type one command, press Enter, then type the next one.',
        };
      }
      if (/^(claude|cd|ls|dir|pwd|mkdir)$/.test(first)) {
        return { say: near ? 'Very close. Check the spelling, letter by letter.' : 'That is a real command, but not the one you need here. Read the situation once more.' };
      }
      return {
        out: shell === 'win'
          ? `${first} : The term '${first}' is not recognized as the name of a cmdlet, function, script file, or operable program.`
          : `command not found: ${first}`,
        say: near ? 'Very close. Check the spelling, letter by letter.' : 'The terminal only understands exact commands here, not sentences.',
      };
    }
    if (step.busy) return { say: 'Claude is still working, so your message would wait in line. Stop Claude first.' };
    if (first.startsWith('/')) {
      if (KNOWN_SLASH[first] && canon !== first) return { say: `Check what you typed after \`${first}\`.` };
      if (KNOWN_SLASH[first]) return { say: `\`${first}\` is a real command. It ${KNOWN_SLASH[first]}. That is not what you need here.` };
      const guess = Object.keys(KNOWN_SLASH).find((k) => editDistance(k, first) <= 1);
      return {
        out: `Unknown command: ${first}.${guess ? ` Did you mean ${guess}?` : ''}`,
        say: guess ? 'Very close. Check the spelling.' : 'Claude Code does not have that command.',
      };
    }
    return { say: 'Without a slash, this goes to Claude as an ordinary message. Here you need a command or a key.' };
  }

  // check(step, input, shell) → { ok, say?, out?, got?, missing? }
  // input: text for command/prompt steps, option index for choices, a mode for
  // mode steps, or { keys: [...] } for pressed keys.
  function check(step, input, shell = 'win') {
    if (step.kind === 'choice') {
      const o = step.options[input];
      return o ? { ok: !!o.ok, say: o.say } : { ok: false };
    }
    if (step.kind === 'modes') return { ok: input === step.target };

    if (input && input.keys) {
      const combos = list(step.keys).map((k) => list(k));
      const pressed = input.keys;
      if (combos.some((c) => c.join() === pressed.join())) return { ok: true };
      if (combos.some((c) => c.length > pressed.length && c.slice(0, pressed.length).join() === pressed.join())) {
        return { ok: false, partial: true, say: 'Good. Now press it once more.' };
      }
      const last = pressed[pressed.length - 1];
      return { ok: false, say: step.wrongKeys?.[last] || `${KEY_LABELS[last] || last} does something else here.` };
    }

    if (step.kind === 'command') {
      const canon = canonCommand(input);
      if (!canon) return { ok: false, empty: true, say: 'Type something first.' };
      if (list(step.accept).some((a) => (isRe(a) ? a.test(canon) : canonCommand(a) === canon))) return { ok: true };
      const near = (step.nearly || []).find((n) => hits(n.match, canon));
      if (near) return { ok: false, say: near.say, out: near.out };
      return { ok: false, ...genericCommandMiss(step, String(input), canon, shell) };
    }

    // prompt: ingredients
    const text = plainQuotes(input).replace(/\s+/g, ' ').trim();
    if (!text) return { ok: false, empty: true, say: 'Type something first.' };
    const got = step.needs.filter((n) => hits(n.any, text));
    const missing = step.needs.filter((n) => !got.includes(n));
    if (/^\/\S/.test(text) && !/^\/plan\s/.test(text)) {
      return { ok: false, got: [], missing: step.needs, say: 'Here you talk to Claude in ordinary sentences. No slash needed.' };
    }
    const bad = (step.avoid || []).find((a) => hits(a.any, text));
    if (bad) return { ok: false, got, missing, say: bad.say, out: bad.out };
    if (!got.length) return { ok: false, got, missing, say: step.lost || 'Claude could not do much with that. Say what you want in a full sentence.' };
    if (missing.length) return { ok: false, got, missing, say: missing[0].missing, out: missing[0].out };
    if (text.split(' ').length < 4) return { ok: false, got, missing, say: 'The right words are there. Now make it a full sentence.' };
    return { ok: true, got, missing: [] };
  }

  // ── Small text helpers ──────────────────────────────────────────────────

  const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // Coach and situation text: `code` and **bold**, everything else is escaped.
  const inline = (t) => esc(fill(t)).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

  function fill(t) {
    const F = window.FACTS || {};
    const version = String(F.cliVersion || 'v2.1.355').replace(/^v/, '');
    return String(t ?? '')
      .replace(/\{\{version\}\}/g, version)
      .replace(/\{\{model\}\}/g, F[F.defaultModelKey]?.name || 'Opus')
      .replace(/\{\{folder\}\}/g, () => (getShell() === 'win' ? '~\\kedash-support' : '~/kedash-support'));
  }
  // The real start screen without its block-character logo (phone fonts break it).
  const WELCOME = ' Claude Code v{{version}}\n {{model}} · Claude Pro\n {{folder}}';
  const perShell = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v[getShell()] : v);

  function lineClass(line) {
    if (/^\s*\d+ \+/.test(line)) return 'pt-add';
    if (/^\s*\d+ -/.test(line)) return 'pt-del';
    if (/^\s*⎿|^\s*[✻✢]|^\(/.test(line)) return 'pt-dim';
    if (/^❯ |^PS |^\S+ \$ /.test(line)) return 'pt-user';
    return '';
  }

  // ── Store ───────────────────────────────────────────────────────────────

  function readStore() {
    try {
      const s = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (s && typeof s === 'object') return { v: 1, ...s, done: s.done && typeof s.done === 'object' ? s.done : {} };
    } catch { /* damaged or blocked storage: start clean */ }
    return { v: 1, done: {} };
  }
  function writeStore(change) {
    const s = readStore();   // read again: another tab may have saved meanwhile
    change(s);
    try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch { /* storage blocked: practice still works */ }
  }
  let shellChoice = null;
  function getShell() {
    if (shellChoice) return shellChoice;
    let saved = null;
    try { saved = readStore().shell; } catch { /* no storage in the audit */ }
    const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
    shellChoice = saved === 'win' || saved === 'mac' ? saved : (/Macintosh|X11; Linux/.test(ua) ? 'mac' : 'win');
    return shellChoice;
  }
  const isDone = (lessonId) => !!readStore().done[lessonId];

  // Returns the PP paid (0 when this lesson's practice was paid before).
  function recordDone(lessonId, misses, helped) {
    writeStore((s) => { if (!s.done[lessonId]) s.done[lessonId] = { at: new Date().toISOString(), misses, helped }; });
    const P = window.Progress;
    const save = window.App?.progress;
    if (!P?.addBonusXP || !save || (save.practicePaid || []).includes(lessonId)) return 0;
    let next = { ...P.addBonusXP(save, REWARD_PP), practicePaid: [...(save.practicePaid || []), lessonId] };
    if (window.Achievements?.sweep) next = window.Achievements.sweep(next);
    P.save(next);
    window.App.progress = next;
    try { window.App.refreshSidebar?.(); } catch { /* sidebar not on screen */ }
    return REWARD_PP;
  }

  // Where the player is in each practice, for this browser session: closing the
  // lesson (or switching Windows / Mac) must not cost the steps already done.
  const STEP_KEY = 'ccq_practice_step';
  const readSteps = () => { try { return JSON.parse(sessionStorage.getItem(STEP_KEY)) || {}; } catch { return {}; } };
  function keepStep(lessonId, st) {
    const all = readSteps();
    if (st?.i > 0) all[lessonId] = { i: st.i, totalMisses: st.totalMisses, helped: st.helped };
    else delete all[lessonId];
    try { sessionStorage.setItem(STEP_KEY, JSON.stringify(all)); } catch { /* storage blocked */ }
  }

  // ── View ────────────────────────────────────────────────────────────────

  const touchFirst = () => !!window.matchMedia?.('(pointer: coarse)').matches;
  const sound = (name) => { try { window.PlayAudio?.[name]?.(); } catch { /* audio not ready */ } };

  function placeholderHtml(lessonId) {
    return window.PRACTICE?.[lessonId] ? '<section class="practice" id="practice-block"></section>' : '';
  }
  function nudgeHtml(lessonId) {
    if (!window.PRACTICE?.[lessonId] || isDone(lessonId)) return '';
    return '<p class="pt-nudge" id="practice-nudge">You have not tried the practice yet. It takes about a minute. <button type="button" class="pt-link" id="practice-jump">Go to the practice</button></p>';
  }

  function mount(container, lesson) {
    const root = container?.querySelector('#practice-block');
    const data = window.PRACTICE?.[lesson.id];
    if (!root || !data) return;
    container.querySelector('#practice-jump')?.addEventListener('click', () => {
      root.scrollIntoView({ block: 'start' });
      root.querySelector('.pt-title')?.focus({ preventScroll: true });
    });
    run(root, container, lesson, data);
  }

  function run(root, container, lesson, data) {
    const st = { i: 0, misses: 0, totalMisses: 0, helped: false, keys: [], mode: null, last: '' };
    const kept = readSteps()[lesson.id];
    if (kept?.i > 0 && kept.i < data.steps.length) Object.assign(st, kept);
    const usesShell = data.steps.some((s) => s.at === 'shell' && !s.shell);
    root.setAttribute('aria-labelledby', 'pt-title');
    root.innerHTML = `
      <div class="pt-head">
        <span class="pt-label">Try it</span>
        <span class="pt-count" id="pt-count"></span>
        <button type="button" class="pt-link" id="pt-restart" hidden>Start again</button>
        ${isDone(lesson.id) ? '<span class="pt-done-badge">✓ Practised</span>' : ''}
      </div>
      <h2 class="pt-title" id="pt-title" tabindex="-1">${inline(data.title)}</h2>
      <div class="pt-say" id="pt-say" tabindex="-1"></div>
      <div class="pt-term">
        <div class="pt-bar">
          <span class="pt-dots" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="pt-bar-title">Practice terminal</span>
          ${usesShell ? `
          <span class="pt-shell" role="group" aria-label="Your computer">
            <button type="button" data-shell="win" aria-pressed="${getShell() === 'win'}">Windows</button>
            <button type="button" data-shell="mac" aria-pressed="${getShell() === 'mac'}">Mac or Linux</button>
          </span>` : ''}
        </div>
        <div class="pt-screen" id="pt-screen" role="log" aria-live="polite" aria-label="Terminal output" tabindex="0"></div>
        <div class="pt-entry" id="pt-entry"></div>
      </div>
      <p class="pt-note">${DISCLAIMER}</p>
      <div class="pt-coach" id="pt-coach" role="status"></div>
      <div class="pt-actions" id="pt-actions"></div>
      <div class="pt-tools" id="pt-tools"></div>
    `;
    const $ = (id) => root.querySelector('#' + id);
    const screen = $('pt-screen'), entry = $('pt-entry'), coach = $('pt-coach'), actions = $('pt-actions'), tools = $('pt-tools');

    root.querySelectorAll('[data-shell]').forEach((b) => b.addEventListener('click', () => {
      shellChoice = b.dataset.shell;
      writeStore((s) => { s.shell = shellChoice; });
      run(root, container, lesson, data);
      root.querySelector(`[data-shell="${shellChoice}"]`)?.focus();
    }));

    // In the 3D game Esc closes the lesson window. A step that asks for Esc must
    // get the key wherever the focus is. (Closing loses nothing: see keepStep.)
    // Runs before every other Esc listener; removes itself when this practice is
    // gone or was started again.
    const onEsc = (e) => {
      if (!root.isConnected || root._ptEsc !== onEsc) { window.removeEventListener('keydown', onEsc, true); return; }
      if (e.key !== 'Escape' || !root.offsetParent || document.querySelector('.modal-overlay')) return;
      const input = $('pt-input');
      const take = () => { e.preventDefault(); e.stopPropagation(); };
      if (data.steps[st.i].keys && input && !input.value) { take(); if (!e.repeat) st.press('esc'); }
    };
    root._ptEsc = onEsc;
    window.addEventListener('keydown', onEsc, true);

    // ── terminal output ──
    function print(text) {
      if (text == null || text === '') return;
      const block = document.createElement('div');
      block.className = 'pt-block';
      const source = text === '@welcome' ? WELCOME : perShell(text);
      for (const line of fill(source).split('\n')) {
        const el = document.createElement('div');
        if (line.trim() === '---') el.className = 'pt-rule';
        else { el.className = ('pt-line ' + lineClass(line)).trim(); el.textContent = line || ' '; }
        block.appendChild(el);
      }
      screen.appendChild(block);
      screen.scrollTop = screen.scrollHeight;
    }
    function promptSign(step) {
      if (step.at !== 'shell') return '❯';
      const folder = step.cwd || '';
      return (step.shell || getShell()) === 'win'
        ? `PS C:\\Users\\you${folder ? '\\' + folder : ''}>`
        : `~${folder ? '/' + folder : ''} $`;
    }

    // ── coach ──
    // tone: 'good' | 'miss' | 'info'. The words carry the meaning, not the colour.
    function say(tone, html) {
      const lead = tone === 'good' ? '<strong>✓ Right.</strong> ' : tone === 'miss' ? '<strong>Not yet.</strong> ' : '';
      coach.className = 'pt-coach pt-' + tone;
      coach.innerHTML = lead + html;
    }
    function clearCoach() { coach.className = 'pt-coach'; coach.innerHTML = ''; actions.innerHTML = ''; }

    // ── one step ──
    function showStep() {
      const step = data.steps[st.i];
      st.misses = 0; st.keys = []; st.pieces = [];
      st.mode = step.mode || step.start || null;
      $('pt-count').textContent = `Step ${st.i + 1} of ${data.steps.length}`;
      $('pt-restart').hidden = st.i === 0;
      keepStep(lesson.id, st);
      $('pt-say').innerHTML = list(step.say).map((p) => `<p>${inline(perShell(p))}</p>`).join('');
      if (step.clear) screen.innerHTML = '';
      print(step.screen);
      clearCoach();
      tools.innerHTML = '';
      if (step.kind === 'choice') renderChoice(step);
      else renderInput(step);
      screen.scrollTop = screen.scrollHeight;
    }

    function renderChoice(step) {
      screen.onclick = null;
      const order = step.options.map((_, i) => i);
      if (!step.menu) {
        for (let i = order.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [order[i], order[j]] = [order[j], order[i]];
        }
      }
      entry.className = 'pt-entry pt-entry-choice' + (step.menu ? ' pt-menu' : '');
      entry.innerHTML = `
        <div class="pt-question" id="pt-question">${inline(step.ask)}</div>
        <div class="pt-options" role="group" aria-labelledby="pt-question">
          ${order.map((o, n) => `<button type="button" class="pt-option" data-o="${o}"><span class="pt-num">${n + 1}.</span><span>${inline(step.options[o].t)}</span></button>`).join('')}
        </div>
        <div class="pt-keyhint">Tap an answer, or press its number.</div>`;
      const btns = [...entry.querySelectorAll('.pt-option')];
      const pick = (b) => {
        if (!b || b.disabled) return;
        const idx = Number(b.dataset.o);
        const r = check(step, idx);
        if (r.ok) {
          btns.forEach((x) => { x.disabled = true; });
          b.classList.add('is-right');
          b.insertAdjacentHTML('beforeend', '<span class="pt-verdict">✓ Your answer</span>');
          success(step, r);
        } else {
          b.disabled = true;
          b.classList.add('is-wrong');
          b.insertAdjacentHTML('beforeend', '<span class="pt-verdict">✗ Not this one</span>');
          btns.find((x) => !x.disabled)?.focus({ preventScroll: true });
          st.misses++; st.totalMisses++;
          sound('kcIncorrect');
          say('miss', inline(r.say));
        }
      };
      btns.forEach((b) => b.addEventListener('click', () => pick(b)));
      entry.onkeydown = (e) => {
        if (/^[1-9]$/.test(e.key) && !e.ctrlKey && !e.altKey && !e.metaKey) { e.preventDefault(); pick(btns[Number(e.key) - 1]); }
      };
    }

    function statusText(step) {
      if (step.at === 'shell') return '';
      const base = MODES[st.mode] || MODES.manual;
      return step.busy ? base.replace(/ \(shift\+tab to cycle\)| · \? for shortcuts/, '') + ' · esc to interrupt' : base;
    }

    function renderInput(step) {
      const isPrompt = step.kind === 'prompt', isModes = step.kind === 'modes';
      const label = isModes ? 'Press Shift+Tab here to change the mode' : isPrompt ? 'Write your message to Claude' : step.keys ? 'Press the key here, or type a command' : 'Type your command';
      entry.onkeydown = null;
      entry.className = 'pt-entry' + (step.at === 'shell' ? ' pt-entry-shell' : ' pt-entry-claude');
      entry.innerHTML = `
        <div class="pt-inputrow">
          <span class="pt-sign" aria-hidden="true">${esc(promptSign(step))}</span>
          <textarea class="pt-input" id="pt-input" rows="1" aria-label="${label}" aria-describedby="pt-say"
            placeholder="${isModes ? 'Shift+Tab' : isPrompt ? 'Write to Claude' : step.keys ? 'Press the key here' : 'Type your command'}" autocomplete="off" autocorrect="off" ${isPrompt ? '' : 'autocapitalize="off"'} spellcheck="false" enterkeyhint="send" ${isModes ? 'readonly' : ''}></textarea>
          ${isModes ? '' : '<button type="button" class="pt-send" id="pt-send">Enter</button>'}
        </div>
        ${step.at === 'shell' ? '' : `<div class="pt-status" id="pt-status" aria-live="polite">${esc(statusText(step))}</div>`}`;
      const input = $('pt-input');
      const grow = () => { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 200) + 'px'; };
      input.addEventListener('input', () => { grow(); st.keys = []; if (!input.value) untick(); });
      // An empty line has no pieces in it, so none may look chosen.
      const untick = () => {
        st.pieces = [];
        tools.querySelectorAll('.pt-piece').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      };
      st.untick = untick;
      // A click anywhere on the terminal puts the cursor in the line, like the real one.
      screen.onclick = () => { if (!touchFirst() && !String(window.getSelection())) input.focus({ preventScroll: true }); };

      const cycle = () => {
        st.mode = MODE_ORDER[(MODE_ORDER.indexOf(st.mode) + 1) % MODE_ORDER.length];
        $('pt-status').textContent = MODES[st.mode];
        clearCoach();   // "You are in auto mode now" is no longer true
      };
      const settle = () => {
        const r = check(step, st.mode);
        if (r.ok) success(step, r);
        else miss(step, { say: `You are in ${MODE_NAMES[st.mode]} now. ${step.off?.[st.mode] || 'That is not the one you need.'}` });
      };
      const press = (key) => {
        if (isModes) { if (key === 'shift+tab') cycle(); else if (key === 'enter') settle(); return; }
        st.keys.push(key);
        const r = check(step, { keys: st.keys });
        if (r.ok) { success(step, r); return; }
        if (r.partial) { say('info', inline(r.say)); return; }
        st.keys = [];
        miss(step, r);
      };
      st.press = press;
      const send = () => {
        if (isModes) { settle(); return; }
        submit(step, input, grow);
      };
      input.addEventListener('keydown', (e) => {
        if (e.isComposing) return;
        const key = e.key === 'Tab' && e.shiftKey ? 'shift+tab'
          : (e.key === 'c' || e.key === 'C') && e.ctrlKey ? 'ctrl+c' : null;
        // Keys are taken over only while a step asks for them and the line is
        // empty; otherwise they keep their normal page behaviour. (Esc: see onEsc.)
        if (key && !input.value && ((isModes && key === 'shift+tab') || step.keys)) {
          e.preventDefault(); e.stopPropagation();
          if (!e.repeat) press(key);
          return;
        }
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.stopPropagation(); send(); return; }
        if (e.key === 'ArrowUp' && !input.value && st.last) { e.preventDefault(); input.value = st.last; grow(); }
      });
      $('pt-send')?.addEventListener('click', send);

      // Keys as buttons: for phones, and for anyone who would rather tap.
      if (isModes || step.keys) {
        const pad = isModes ? ['shift+tab'] : (step.keypad || ['esc', 'shift+tab', 'ctrl+c']);
        tools.innerHTML = `<div class="pt-tray"><div class="pt-tray-label">${isModes ? 'Press the key, or tap it here. Stop at the mode you want.' : 'Press the key on your keyboard, or tap it here.'}</div>
          <div class="pt-pieces">${pad.map((k) => `<button type="button" class="pt-key" data-key="${k}">${KEY_LABELS[k]}</button>`).join('')}
          ${isModes ? '<button type="button" class="btn-primary pt-stay" id="pt-stay">Stay in this mode</button>' : ''}</div>
          ${isModes ? '<div class="pt-tray-label">While the terminal line is active, Shift+Tab changes the mode. Press Tab to move on.</div>' : ''}</div>`;
        tools.querySelectorAll('[data-key]').forEach((b) => b.addEventListener('click', () => press(b.dataset.key)));
        $('pt-stay')?.addEventListener('click', settle);
      } else if (step.pieces) {
        const openTray = () => {
          tools.innerHTML = `<div class="pt-tray"><div class="pt-tray-label">Tap the pieces you need. Some do not belong.</div>
            <div class="pt-pieces">${step.pieces.map((p, i) => `<button type="button" class="pt-piece" data-p="${i}" aria-pressed="false">${esc(p)}</button>`).join('')}</div></div>`;
          tools.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => {
            // Pieces toggle; the line is rebuilt in the order they were tapped.
            const i = Number(b.dataset.p), at = st.pieces.indexOf(i);
            if (at >= 0) st.pieces.splice(at, 1); else st.pieces.push(i);
            b.setAttribute('aria-pressed', String(at < 0));
            input.value = st.pieces.map((n) => step.pieces[n]).join(' ');
            grow();
          }));
        };
        if (touchFirst()) openTray();
        else {
          tools.innerHTML = '<button type="button" class="pt-link" id="pt-tray-open">Rather tap than type?</button>';
          $('pt-tray-open').addEventListener('click', () => { openTray(); tools.querySelector('button')?.focus({ preventScroll: true }); });
        }
      }
    }

    function submit(step, input, grow) {
      const raw = input.value.trim();
      const r = check(step, raw, step.shell || getShell());
      if (r.empty) { say('info', inline(r.say)); return; }
      st.last = raw;
      const echo = `${promptSign(step)} ${raw}`;
      if (r.ok) { input.value = ''; grow(); print(echo); success(step, r); return; }
      // A command that fails is gone from the line (arrow up brings it back). A
      // message stays, so the player only adds what is missing.
      if (step.kind === 'command') { input.value = ''; st.untick(); print(echo); } else if (r.out) print(echo);
      print(r.out);
      grow();
      miss(step, r);
      input.focus({ preventScroll: true });
    }

    function miss(step, r) {
      st.misses++; st.totalMisses++;
      sound('kcIncorrect');
      let html = inline(r.say || 'Read the situation once more.');
      if (step.kind === 'prompt' && r.missing?.length) {
        html += `<ul class="pt-check">${step.needs.map((n) => {
          const ok = r.got.includes(n);
          return `<li class="${ok ? 'is-got' : 'is-missing'}"><span>${ok ? '✓ Has:' : '○ Missing:'}</span> ${inline(n.label)}</li>`;
        }).join('')}</ul>${r.out ? '<p>We put everything back as it was.</p>' : ''}<p>Your text is still in the line. Add to it and press Enter again.</p>`;
      }
      say('miss', html);
      actions.innerHTML = '';
      if (step.hint && st.misses >= 2) {
        addAction('Show a hint', () => { st.helped = true; reveal(`<strong>Hint.</strong> ${inline(step.hint)}`); });
      }
      if (step.answer && st.misses >= 3) {
        addAction('Show one good answer', () => {
          st.helped = true;
          reveal(step.answer.keys
            ? `<strong>The answer.</strong> Press this key:<span class="pt-answer">${step.answer.keys.map((k) => KEY_LABELS[k]).join(', then ')}</span>`
            : `<strong>One answer that works.</strong> ${step.kind === 'prompt' ? 'Type it, or say it in your own words:' : 'Type it into the line:'}<span class="pt-answer">${esc(fill(step.answer))}</span>`);
        });
      }
    }
    function addAction(label, fn) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'pt-help'; b.textContent = label;
      b.addEventListener('click', () => { fn(); b.remove(); $('pt-input')?.focus({ preventScroll: true }); });
      actions.appendChild(b);
    }
    function reveal(html) {
      const d = document.createElement('div');
      d.className = 'pt-reveal'; d.innerHTML = html;
      coach.appendChild(d);
    }

    function success(step, r) {
      print(step.reply);
      sound('kcCorrect');
      say('good', inline(r.say || step.good || ''));
      if (step.kind !== 'choice') { entry.innerHTML = ''; entry.className = 'pt-entry'; }
      tools.innerHTML = ''; actions.innerHTML = '';
      const last = st.i === data.steps.length - 1;
      if (last) { finish(); return; }
      keepStep(lesson.id, { ...st, i: st.i + 1 });   // a reload now goes on with the next step
      const next = document.createElement('button');
      next.type = 'button'; next.className = 'btn-primary pt-next'; next.textContent = 'Next step →';
      next.addEventListener('click', () => {
        st.i++;
        showStep();
        // Touch: put the reader on the new situation instead of popping up the keyboard.
        const to = touchFirst() ? $('pt-say') : (entry.querySelector('.pt-input') || entry.querySelector('.pt-option'));
        to?.focus({ preventScroll: true });
        root.scrollIntoView({ block: 'start' });
      });
      actions.appendChild(next);
      next.focus({ preventScroll: true });
      next.scrollIntoView({ block: 'nearest' });
    }

    function finish() {
      keepStep(lesson.id, null);
      $('pt-restart').hidden = true;
      const pp = recordDone(lesson.id, st.totalMisses, st.helped);
      container.querySelector('#practice-nudge')?.remove();
      $('pt-count').textContent = 'Finished';
      actions.innerHTML = `<div class="pt-finish" tabindex="-1" id="pt-finish"><strong>Practice done.</strong> ${inline(data.takeaway)}${pp ? ` <span class="pt-pp">+${pp} PP</span>` : ''}</div>
        <button type="button" class="pt-help" id="pt-again">Practise again</button>`;
      $('pt-again').addEventListener('click', () => { run(root, container, lesson, data); root.querySelector('.pt-title')?.focus(); });
      $('pt-finish').focus({ preventScroll: true });
      $('pt-finish').scrollIntoView({ block: 'nearest' });
      if (pp) sound('ppPing');   // no toast: it would cover this text on a phone
    }

    $('pt-restart').addEventListener('click', () => { keepStep(lesson.id, null); run(root, container, lesson, data); root.querySelector('.pt-title')?.focus({ preventScroll: true }); });
    // Coming back: the terminal shows what happened in the steps before this one.
    for (const step of data.steps.slice(0, st.i)) {
      if (step.clear) screen.innerHTML = '';
      print(step.screen);
      if (typeof step.answer === 'string') print(`${promptSign(step)} ${fill(step.answer)}`);
      print(step.reply);
    }
    showStep();
  }

  // "Reset progress" clears the save; the practice marks belong to it.
  if (window.Progress?.reset) {
    const reset = window.Progress.reset;
    window.Progress.reset = function () {
      const out = reset.apply(this, arguments);
      try { localStorage.removeItem(STORE_KEY); sessionStorage.removeItem(STEP_KEY); } catch { /* storage blocked */ }
      shellChoice = null;
      return out;
    };
  }

  window.PRACTICE = window.PRACTICE || {};
  window.Practice = { mount, placeholderHtml, nudgeHtml, isDone, recordDone, inline, check, canonCommand, STORE_KEY, REWARD_PP };
})();
