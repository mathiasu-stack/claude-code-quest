const App = {
  progress: null,
  _currentView: 'dashboard',
  _currentParams: {},
  _modals: [],       // open windows of openModal(), the top one last

  init() {
    try {
      AdminGate.sync();
      AdminGate.maybeApplyFinaleDryRun();
      this.progress = Progress.load();
      this._applyMotion();
      this._watchToasts();
      this.boot();
    } catch (err) {
      this._showBroken(err);
    }
    this._watchStorage();
  },

  // Something broke while a page was drawn: say so, with a way on. Never an
  // empty page.
  _showBroken(err) {
    console.error('[app] page failed:', err);
    document.body.classList.remove('in-play', 'on-landing');
    const main = document.getElementById('main-content');
    main.innerHTML = `
      <section class="app-broken" role="alert">
        <h1 tabindex="-1">This page did not open</h1>
        <p>Something went wrong in the game. Your progress is still saved in this browser.</p>
        <p>Try the page again first. If it keeps happening, go to the dashboard: every lesson and test is there as well.</p>
        <p><button type="button" class="btn-primary" data-act="reload">Try again</button>
          <button type="button" class="btn-secondary" data-act="dashboard">Go to the dashboard</button>
          <button type="button" class="btn-secondary" data-act="export">Download my progress</button></p>
      </section>`;
    main.querySelector('[data-act="reload"]').addEventListener('click', () => window.location.reload());
    main.querySelector('[data-act="dashboard"]').addEventListener('click', () => {
      window.location.hash = '#/dashboard';
      window.location.reload();
    });
    main.querySelector('[data-act="export"]').addEventListener('click', () => this.exportProgress());
    main.querySelector('h1').focus();
  },

  // ── The browser refuses to save (engine/storage.js) ─────────────────────
  _watchStorage() {
    const show = () => this._showStorageProblem(window.SafeStorage?.problem);
    window.addEventListener('ccq-storage-problem', show);
    window.addEventListener('ccq-storage-ok', () => {
      document.getElementById('storage-banner')?.remove();
      document.body.classList.remove('not-saved');
      this.notice('Saving works again. Your progress is stored in this browser.');
    });
    window.addEventListener('beforeunload', e => {
      if (!window.SafeStorage?.problem || !(this.progress?.playerName)) return;
      e.preventDefault();
      e.returnValue = '';
    });
    if (window.SafeStorage?.problem) show();
  },

  _showStorageProblem(problem) {
    if (!problem || document.getElementById('storage-banner')) return;
    document.body.classList.add('not-saved');
    const full = problem.kind === 'full';
    const el = document.createElement('section');
    el.id = 'storage-banner';
    el.className = 'storage-banner';
    el.setAttribute('role', 'alert');
    el.innerHTML = `
      <div class="sb-text">
        <strong>Your progress is not being saved.</strong>
        ${full ? 'This browser has no storage space left for this game.' : 'This browser does not let this game store anything.'}
        You can play on, but when you close this tab, what you do now is lost.
        <details><summary>How to fix it</summary><ul>
          ${full ? '<li>In the browser settings, open “Clear browsing data” and remove cached images and files. Leave “Cookies and site data” ticked off, because your progress is in there.</li>'
            : '<li>Are you in a private or incognito window? Open the game in a normal window.</li><li>Otherwise, allow cookies and site data for this page in the browser settings.</li>'}
          <li>Then press “Try saving again”.</li>
          <li>To be safe, download your progress now. You can bring it back later with “Import progress” in the menu.</li>
        </ul></details>
      </div>
      <div class="sb-actions">
        <button type="button" class="btn-primary" data-act="export">Download my progress</button>
        <button type="button" class="btn-secondary" data-act="retry">Try saving again</button>
        <button type="button" class="btn-secondary" data-act="hide">Hide</button>
      </div>`;
    // First in the page, so it is also first in the tab order and never inert.
    document.body.prepend(el);
    el.querySelector('[data-act="export"]').addEventListener('click', () => this.exportProgress());
    el.querySelector('[data-act="retry"]').addEventListener('click', () => {
      if (!window.SafeStorage.retry()) this.notice('Saving still does not work. Open “How to fix it” for what to try.');
    });
    // Hidden means small, not gone: "Not saved" stays in the corner and opens it again.
    el.querySelector('[data-act="hide"]').addEventListener('click', () => this._shrinkStorageBanner(true));
  },

  // Also when a form or the office opens: the banner would lie over its buttons.
  _shrinkStorageBanner(focusIt) {
      const el = document.getElementById('storage-banner');
      if (!el || el.classList.contains('small')) return;
      el.classList.add('small');
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'sb-chip';
      chip.textContent = 'Not saved';
      chip.setAttribute('aria-label', 'Progress is not being saved. Show what to do.');
      chip.addEventListener('click', () => { chip.remove(); el.classList.remove('small'); el.querySelector('button').focus(); });
      el.appendChild(chip);
      if (focusIt) chip.focus();
  },

  touchActivity() {
    const before = this.progress.currentStreak || 0;
    this.progress = Progress.recordActivity(this.progress);
    Progress.save(this.progress);
    if (window.Achievements) {
      this.progress = Achievements.checkAfterActivity(this.progress, before, this.progress.currentStreak);
      Progress.save(this.progress);
    }
  },

  boot() {
    this.touchActivity();
    this._announced = this._progressMarks();
    this.renderSidebar();
    this.setupMobileNav();
    this._applyAdminBodyClass();
    this._startHistory();
    this._warmPlay();
  },

  // ── Address bar and browser history ─────────────────────────────────────
  // Every page has its own address after the #, so Back, Forward, reload and a
  // copied link all work: #/dashboard, #/chapter/ch01, #/lesson/ch01/ch01-l02,
  // #/test/ch01, #/shop, #/office. The title page has none. A link can never
  // open more than a click: navigate() asks canOpen() either way.
  _routeOf(view, params = {}) {
    const id = encodeURIComponent;
    if (view === 'landing') return '';
    if (view === 'play') return '#/office';
    if (view === 'chapter') return `#/chapter/${id(params.chapterId)}`;
    if (view === 'lesson') return `#/lesson/${id(params.chapterId)}/${id(params.lessonId)}`;
    if (view === 'test') return `#/test/${id(params.chapterId)}`;
    return view === 'shop' ? '#/shop' : '#/dashboard';
  },

  _parseRoute(hash) {
    const m = /^#\/([a-z]+)(?:\/([^/]+))?(?:\/([^/]+))?\/?$/.exec(hash || '');
    if (!m) return null;
    let [, view, a, b] = m;
    try { a = a && decodeURIComponent(a); b = b && decodeURIComponent(b); } catch { return null; }
    if (view === 'office') return { view: 'play', params: {} };
    if (view === 'dashboard' || view === 'shop') return { view, params: {} };
    if ((view === 'chapter' || view === 'test') && a) return { view, params: { chapterId: a } };
    if (view === 'lesson' && a && b) return { view, params: { chapterId: a, lessonId: b } };
    return null;
  },

  _hasPlayer() {
    return !!this.progress.playerName && ['hero', 'heroine'].includes(this.progress.playerCharacter);
  },

  _startHistory() {
    window.addEventListener('popstate', e => this._onPop(e));
    window.addEventListener('pagehide', () => this._keepPage());
    const kept = history.state?.ccq ? history.state : null;
    let to = this._parseRoute(location.hash) || { view: 'landing', params: {} };
    if (kept && kept.view === to.view) to = { view: to.view, params: { ...kept.params, ...to.params } };
    this._histAt = kept?.i || 0;
    // The office was open in this tab and was reloaded without its address: back
    // to the office (play.js sets the flag once the office stands). Taken away
    // first, so if opening it breaks the page, the next reload is the title page.
    try {
      if (sessionStorage.getItem('ccq_play_live') === '1' && to.view === 'landing' && this._hasPlayer()) to = { view: 'play', params: {} };
      sessionStorage.removeItem('ccq_play_live');
    } catch {}
    // The office failed to open twice in a row: the title page, not a third try.
    let tries = 0;
    try { tries = +sessionStorage.getItem('ccq_office_tries') || 0; sessionStorage.removeItem('ccq_office_tries'); } catch {}
    const gaveUp = to.view === 'play' && tries >= 2;
    if (!this._hasPlayer() && to.view !== 'landing') {
      this.navigate('landing', {}, 'replace');
      this._ensureName(() => this.navigate(to.view, to.params));
      return;
    }
    if (to.view === 'play' && !gaveUp) {
      // Back must find a page of ours behind the office, also when the office
      // is the first page of this tab.
      if (!this._histAt) this.navigate('landing', {}, 'replace');
      try { sessionStorage.setItem('ccq_office_tries', String(tries)); } catch {}
      this.navigate('play', to.params, this._histAt ? 'replace' : 'push');
      return;
    }
    this.navigate(gaveUp ? 'landing' : to.view, gaveUp ? {} : to.params, 'replace');
    if (gaveUp) this.notice('The 3D office did not open. Try once more, or use the dashboard: every lesson and test is there too.');
    this._putBack(kept?.scroll);
  },

  _writeHistory(view, params, how) {
    if (how === 'none') return;
    const url = location.pathname + location.search + this._routeOf(view, params);
    const state = { ccq: true, view, params, i: this._histAt || 0, scroll: 0 };
    try {
      const here = history.state;
      const samePage = here?.ccq && this._routeOf(here.view, here.params) === this._routeOf(view, params);
      if (how === 'replace' || samePage || !here?.ccq) { history.replaceState(state, '', url); return; }
      history.replaceState({ ...here, scroll: this._scrollNow }, '');
      this._histAt = state.i = (here.i || 0) + 1;
      history.pushState(state, '', url);
    } catch { /* a sandboxed page without history: the game works without it */ }
  },

  // Back arrived somewhere the player should not go yet: put this page's own
  // entry back on top.
  _stay() {
    this._histAt = (history.state?.i || 0) + 1;
    const view = this._currentView, params = this._pageParams || {};
    try {
      history.pushState({ ccq: true, view, params, i: this._histAt, scroll: 0 }, '',
        location.pathname + location.search + this._routeOf(view, params));
    } catch {}
  },

  _onPop(e) {
    const to = e.state?.ccq ? e.state : this._parseRoute(location.hash) || { view: 'landing', params: {} };
    const modal = this._modals[this._modals.length - 1];
    if (modal && !modal.leaving) { this._stay(); modal.close(); return; }
    if (document.getElementById('sidebar')?.classList.contains('open')) { this._stay(); this.closeSidebar(); return; }
    if (this._currentView === 'play' && to.view !== 'play' && !this._mayLeave) {
      if (modal) modal.close({ restoreFocus: false });      // Back a second time: yes, leave
      else {
        this._stay();
        // The window on top closes first; with nothing open, ask.
        if (!window.Play?.closeTop?.()) this._askLeaveOffice();
        return;
      }
    }
    this._mayLeave = false;
    this._histAt = to.i || 0;
    if (this._currentView === 'play' && to.view === 'play') return;
    if (!this._hasPlayer() && to.view !== 'landing') { this.navigate('landing', {}, 'replace'); return; }
    this.navigate(to.view, to.params || {}, 'replace');
    this._putBack(to.scroll);
  },

  _askLeaveOffice() {
    const { overlay, close } = this.openModal(`
      <h2 id="leave-title">Leave the office?</h2>
      <p id="leave-desc">Your progress is saved, and you come back to the spot where you stand now.</p>
      <button type="button" class="btn-primary modal-btn" id="leave-stay">Stay in the office</button>
      <button type="button" class="btn-secondary modal-cancel-btn" id="leave-go">Leave</button>
    `, { labelledBy: 'leave-title', describedBy: 'leave-desc', initialFocus: '#leave-stay' });
    this._modals[this._modals.length - 1].leaving = true;
    overlay.querySelector('#leave-stay').addEventListener('click', () => close());
    overlay.querySelector('#leave-go').addEventListener('click', () => {
      close({ restoreFocus: false });
      this._mayLeave = true;
      history.back();
    });
  },

  // Where the page was scrolled to and what was typed in it, for a reload.
  get _scrollNow() { return document.getElementById('main-content')?.scrollTop || 0; },

  _keepPage() {
    const fields = {};
    for (const f of document.querySelectorAll('#main-content textarea[id], #main-content input[type="text"][id]')) {
      if (f.value.trim() && !f.closest('.practice')) fields[f.id] = f.value;
    }
    try {
      if (history.state?.ccq) history.replaceState({ ...history.state, scroll: this._scrollNow }, '');
      sessionStorage.setItem('ccq_typed', JSON.stringify({ route: location.hash, fields }));
    } catch {}
  },

  // Once, after a reload: type back what was there.
  restoreTyped() {
    let kept = null;
    try { kept = JSON.parse(sessionStorage.getItem('ccq_typed')); sessionStorage.removeItem('ccq_typed'); } catch {}
    if (!kept || kept.route !== location.hash) return;
    for (const [id, value] of Object.entries(kept.fields || {})) {
      const f = document.getElementById(id);
      if (!f || f.value) continue;
      f.value = value;
      f.dispatchEvent(new Event('input', { bubbles: true }));
    }
  },

  _putBack(scroll) {
    if (this._currentView !== 'play') this.restoreTyped();
    const main = document.getElementById('main-content');
    if (scroll > 0 && this._currentView !== 'play') main.scrollTop = scroll;
  },

  // Stamps body.is-admin when the admin passcode was entered this session.
  // Used by CSS to reveal author-facing scaffolding (the .lesson-todo-shot
  // screenshot placeholders) without leaking it to regular players.
  _applyAdminBodyClass() {
    document.body.classList.toggle('is-admin', AdminGate.isAdmin());
  },

  // True only after the real passcode was entered (see AdminGate).
  isAdmin() { return AdminGate.isAdmin(); },

  // ── Reduced motion ──────────────────────────────────────────────────────
  // The computer's own setting, unless the player chose otherwise in the menu or
  // in the office settings (localStorage ccq_motion = 'reduce' | 'full'). The 3D game may
  // read this at any time; `ccq-motion-change` fires on window when it changes.
  reducedMotion() {
    try {
      const own = localStorage.getItem('ccq_motion');
      if (own === 'reduce') return true;
      if (own === 'full') return false;
    } catch {}
    return !!motionQuery?.matches;
  },

  setReducedMotion(on) {
    try {
      // What the computer itself asks for is the default; only a choice that
      // differs from it is kept.
      if (!!on === !!motionQuery?.matches) localStorage.removeItem('ccq_motion');
      else localStorage.setItem('ccq_motion', on ? 'reduce' : 'full');
    } catch {}
    this._applyMotion();
  },

  _applyMotion() {
    const reduced = this.reducedMotion();
    document.documentElement.classList.toggle('reduce-motion', reduced);
    document.body.classList.toggle('ccq-reduced-motion', reduced);   // play/ui/hud.js
    const box = document.getElementById('reduce-motion-toggle');
    if (box) box.checked = reduced;
    window.dispatchEvent(new CustomEvent('ccq-motion-change', { detail: { reduced } }));
  },

  // ── Screen-reader announcements and short on-screen messages ────────────
  // One polite live region (#live-region in index.html). Messages that arrive
  // together are read as one sentence list instead of cutting each other off.
  announce(text) {
    if (!text) return;
    (this._announceQueue ||= []).push(String(text).trim());
    clearTimeout(this._announceTimer);
    this._announceTimer = setTimeout(() => {
      const region = document.getElementById('live-region');
      const message = this._announceQueue.map(t => /[.!?]$/.test(t) ? t : t + '.').join(' ');
      this._announceQueue = [];
      if (!region) return;
      region.textContent = '';
      setTimeout(() => { region.textContent = message; }, 40);
    }, 150);
  },

  // A plain message at the bottom of the screen, also read aloud.
  notice(text) {
    document.querySelector('.app-notice')?.remove();
    const el = document.createElement('div');
    el.className = 'app-notice';
    el.textContent = text;
    document.body.appendChild(el);
    this.announce(text);
    setTimeout(() => el.remove(), 7000);
  },

  _progressMarks() {
    const p = this.progress;
    return {
      pp: p.totalXP || 0,
      level: Scoring.getLevelLabel(p.totalXP || 0),
      chapters: [...(p.unlockedChapters || [])],
    };
  },

  // Every progress change ends in refreshSidebar(), so PP gains, level-ups and
  // newly opened chapters are announced from there.
  _announceProgress() {
    const before = this._announced;
    const now = this._announced = this._progressMarks();
    if (!before) return;
    if (now.pp > before.pp) this.announce(`You earned ${now.pp - before.pp} Performance Points. Total ${now.pp}.`);
    if (now.level !== before.level) this.announce(`Your new level: ${now.level}.`);
    for (const id of now.chapters.filter(c => !before.chapters.includes(c))) {
      const ch = CURRICULUM.find(c => c.id === id);
      if (ch) this.announce(`New chapter open: ${ch.title}.`);
    }
  },

  // Achievement toasts are drawn by engine/achievements.js.
  _watchToasts() {
    new MutationObserver(records => {
      for (const r of records) for (const n of r.addedNodes) {
        if (!n.classList?.contains('achievement-toast')) continue;
        const label = n.querySelector('.ach-toast-label')?.textContent;
        const desc = n.querySelector('.ach-toast-desc')?.textContent;
        this.announce(`Achievement unlocked: ${label}. ${desc || ''}`);
      }
    }).observe(document.body, { childList: true });
  },

  // ── Modal windows ───────────────────────────────────────────────────────
  // The one way to open a 2D modal: role=dialog, focus moved in and kept in,
  // the page behind it inert, Escape / backdrop closes, focus returned.
  // Returns { overlay, close }. `initialFocus` is a selector or element.
  openModal(html, { className = '', labelledBy, describedBy, initialFocus, onClose } = {}) {
    const returnTo = document.activeElement;
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `<div class="modal ${className}" role="dialog" aria-modal="true" tabindex="-1"
      ${labelledBy ? `aria-labelledby="${labelledBy}"` : ''} ${describedBy ? `aria-describedby="${describedBy}"` : ''}>${html}</div>`;
    const behind = [...document.body.children].filter(el =>
      !el.inert && el.id !== 'live-region' && el.id !== 'storage-banner' && !/^(SCRIPT|STYLE|LINK)$/.test(el.tagName));
    behind.forEach(el => { el.inert = true; });
    document.body.appendChild(overlay);
    this._shrinkStorageBanner();
    const inPlay = this._currentView === 'play';
    if (inPlay) window.Play?.hold?.(true);
    // On the first page of a tab, Back would leave the site and the window with
    // it: one more entry of the same page, so Back closes the window instead.
    else if (history.state?.ccq && !history.state.i) this._stay();

    const focusable = () => [...overlay.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex="0"]')]
      .filter(el => !el.disabled && el.offsetParent !== null);
    const onKeydown = e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
      if (e.key !== 'Tab') return;
      const items = focusable();
      if (!items.length) { e.preventDefault(); return; }
      const at = items.indexOf(document.activeElement);
      const inside = overlay.contains(document.activeElement);
      if (e.shiftKey ? at <= 0 : (at === items.length - 1 || !inside)) {
        e.preventDefault();
        items[e.shiftKey ? items.length - 1 : 0].focus();
      }
    };
    const close = ({ restoreFocus = true } = {}) => {
      if (!overlay.isConnected) return;
      overlay.remove();
      this._modals = this._modals.filter(m => m !== entry);
      document.removeEventListener('keydown', onKeydown, true);
      behind.forEach(el => { el.inert = false; });
      if (inPlay) window.Play?.hold?.(false);
      if (restoreFocus && returnTo?.isConnected && returnTo !== document.body) returnTo.focus();
      else if (restoreFocus && inPlay) window.Play?.focusWorld?.();
      onClose?.();
    };
    const entry = { close };
    this._modals.push(entry);
    document.addEventListener('keydown', onKeydown, true);
    overlay.addEventListener('mousedown', e => { if (e.target === overlay) close(); });

    const target = (typeof initialFocus === 'string' ? overlay.querySelector(initialFocus) : initialFocus)
      || overlay.querySelector('.modal');
    target.focus({ preventScroll: target.classList.contains('modal') });
    return { overlay, close };
  },

  // What the game is, who made the tool it teaches, and what it takes.
  showAbout() {
    const { overlay, close } = this.openModal(`
      <h2 id="about-title">About this game and what you need</h2>
      ${doorFactsHtml()}
      <button class="btn-primary modal-btn" id="about-close-btn">Close</button>
    `, { className: 'modal-wide', labelledBy: 'about-title' });
    overlay.querySelector('#about-close-btn').addEventListener('click', () => close());
  },

  // Name capture happens lazily — the landing page renders first (cold
  // open), and the modal only appears when the player tries to leave it.
  // Dismissing the modal (backdrop click / Escape) cancels the exit
  // without calling onDone, keeping the player on the landing page.
  showNameModal(onDone) {
    // Asks for whatever the save is missing: the first name, and the
    // character (Hero or Heroine). The character is chosen once and never
    // changed; their look then follows the level (play/characters/lookLadder.js).
    const needName = !this.progress.playerName;
    const needChar = !['hero', 'heroine'].includes(this.progress.playerCharacter);
    // A brand-new player also reads what the game is and what it needs, before
    // anything starts. On a phone the long text waits behind "Read more", so the
    // name, the character and Continue are on the first screen; focus starts on
    // the window itself, because the keyboard would cover half of it.
    const showDoor = needName;
    const narrow = window.matchMedia('(max-width: 820px)').matches;
    const { overlay, close } = this.openModal(`
        <div class="${showDoor ? 'welcome-cols' : ''}">
          <div class="welcome-form">
            <div class="modal-logo" aria-hidden="true">${Icons.wordmark()}</div>
            <h2 id="welcome-title">Welcome to Kedash Corp</h2>
            <p>You've been enrolled in the <strong>Claude Code Quest</strong> training programme.${needName ? ' Before we begin, what should we call you?' : ''}</p>
            ${needName ? '<input type="text" id="name-input" class="modal-input" placeholder="Your first name" aria-label="Your first name" maxlength="40" aria-describedby="name-hint"><p class="modal-hint" id="name-hint" role="alert" hidden>Please type your first name.</p>' : ''}
            ${needChar ? `
            <p class="char-pick-title" id="char-pick-title">Who are you playing? <span class="char-pick-note">You choose once; your look changes as you level up.</span></p>
            <!-- The first look of each (play/characters/lookLadder.js): what they wear in the lobby. -->
            <div class="char-pick" role="group" aria-labelledby="char-pick-title">
              <button type="button" class="char-card" aria-pressed="false" data-char="hero">
                <img src="play/assets/portraits/hero_hoodie.webp" alt="" width="583" height="768"><span>Hero</span></button>
              <button type="button" class="char-card" aria-pressed="false" data-char="heroine">
                <img src="play/assets/portraits/heroine_casual.webp" alt="" width="487" height="768"><span>Heroine</span></button>
            </div>` : ''}
            <button class="btn-primary modal-btn" id="start-btn">Continue →</button>
            ${needName && Landing.keptSave() ? '<p class="welcome-undo"><button type="button" class="link-btn" id="welcome-undo-btn">Bring back my old save</button></p>' : ''}
          </div>
          ${showDoor ? `<section class="welcome-door" aria-labelledby="door-title">
            <h3 id="door-title">Before you start</h3>
            ${narrow ? `<p class="door-short">Lessons and quizzes work on any device. Hands-on tests need a computer, Claude Code and a paid Claude plan or API credit. By quizzes alone you can finish the story, but that does not show you can use the tool.</p>
            <details class="door-more"><summary>Read more</summary>${doorFactsHtml(false)}</details>` : doorFactsHtml(false)}
          </section>` : ''}
        </div>
    `, {
      className: showDoor ? 'modal-wide modal-welcome' : '',
      labelledBy: 'welcome-title',
      initialFocus: showDoor && narrow ? null : (needName ? '#name-input' : '.char-card'),
    });

    const input = overlay.querySelector('#name-input');
    const btn = overlay.querySelector('#start-btn');
    overlay.querySelector('#welcome-undo-btn')?.addEventListener('click', () => { close({ restoreFocus: false }); this.showUndoReset(); });
    let chosen = needChar ? '' : this.progress.playerCharacter;
    overlay.querySelectorAll('.char-card').forEach(card => {
      card.addEventListener('click', () => {
        chosen = card.dataset.char;
        overlay.querySelector('.char-pick')?.classList.remove('char-pick-missing');
        overlay.querySelectorAll('.char-card').forEach(c => {
          const on = c === card;
          c.classList.toggle('active', on);
          c.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      });
    });

    const submit = () => {
      const name = needName ? input.value.trim() : this.progress.playerName;
      // Show every missing piece at once, each with a visible message.
      const hint = overlay.querySelector('#name-hint');
      if (hint) hint.hidden = !!name;
      input?.classList.toggle('modal-input-missing', !name);
      if (!chosen) {
        overlay.querySelector('.char-pick')?.classList.add('char-pick-missing');
        this.announce('Pick Hero or Heroine.');
      }
      if (!name) { input.focus(); return; }
      if (!chosen) { overlay.querySelector('.char-card').focus(); return; }
      this.progress.playerName = name;
      this.progress.playerCharacter = chosen;
      Progress.save(this.progress);
      close({ restoreFocus: false });
      this.refreshSidebar();
      onDone();
    };

    btn.addEventListener('click', submit);
    input?.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });
    input?.addEventListener('input', () => {
      if (!input.value.trim()) return;
      input.classList.remove('modal-input-missing');
      const hint = overlay.querySelector('#name-hint'); if (hint) hint.hidden = true;
    });
  },

  // Runs `then` immediately when the player already has a name and a
  // character; otherwise asks for what is missing first and only proceeds on
  // submit (dismissal = stay put).
  _ensureName(then) {
    if (this._hasPlayer()) { then(); return; }
    this.showNameModal(then);
  },

  // May the player open this page now? { ok } or { ok: false, reason, fallback }.
  // The 2D pages, the menu and a typed App.navigate() all go through this.
  canOpen(view, params = {}) {
    if (!['chapter', 'lesson', 'test'].includes(view)) return { ok: true };
    const no = (reason, fallback = 'dashboard') => ({ ok: false, reason, fallback });
    const ch = CURRICULUM.find(c => c.id === params.chapterId);
    if (!ch) return no('That page does not exist. Here is your dashboard instead.');
    if (!Progress.isChapterUnlocked(this.progress, ch.id)) {
      return no(`“${ch.title}” is still locked. ${Dashboard.lockReason(ch)}`);
    }
    if (view === 'lesson' && !ch.lessons.some(l => l.id === params.lessonId)) {
      return no('That lesson does not exist. Here is your dashboard instead.');
    }
    if (view === 'test' && !Progress.isChapterTestPassed(this.progress, ch)) {
      const left = ch.lessons.filter(l => !Progress.isLessonComplete(this.progress, l.id)).length;
      if (left) return no(`Finish the lessons of “${ch.title}” first. ${left} still to do.`, 'chapter');
    }
    return { ok: true };
  },

  // `how`: 'push' (a new history entry), 'replace' (this page takes the place of
  // the current entry).
  navigate(view, params = {}, how = 'push') {
    AdminGate.sync();
    document.querySelector('.app-notice')?.remove();
    const gate = this.canOpen(view, params);
    if (!gate.ok) {
      view = gate.fallback;
      params = view === 'chapter' ? { chapterId: params.chapterId } : {};
      this.notice(gate.reason);
    }
    if (view !== 'play') this._film?.end();
    if (this._currentView === 'play' && view !== 'play' && window.Play) {
      window.Play.stop();
    }
    document.body.classList.toggle('in-play', view === 'play');
    document.body.classList.toggle('on-landing', view === 'landing');
    if (view !== 'landing') document.getElementById('sidebar')?.classList.remove('hidden-on-landing');
    this._writeHistory(view, params, how);
    this._currentView = view;
    this._currentParams = params;
    this._pageParams = params;      // the lesson window in the office overwrites _currentParams
    try { this._draw(view, params); }
    catch (err) { this._showBroken(err); return; }
    this.updateSidebarActive(view, params);
    this._arriveOn(view);
  },

  _draw(view, params) {
    if (view === 'play') this._shrinkStorageBanner();
    switch (view) {
      case 'dashboard':
        Dashboard.renderDashboard();
        break;
      case 'chapter':
        Dashboard.renderChapterView(params.chapterId);
        break;
      case 'lesson':
        Lesson.renderLesson(params.chapterId, params.lessonId);
        break;
      case 'test':
        TestView.renderTest(params.chapterId);
        break;
      case 'play':
        this.renderPlayView();
        break;
      case 'landing':
        this.renderLanding();
        break;
      case 'shop':
        if (window.Shop) window.Shop.render();
        else Dashboard.renderDashboard();
        break;
      default:
        Dashboard.renderDashboard();
    }
  },

  // After a page change: name the page in the tab and to screen readers, and
  // put the keyboard at the top of the new page instead of nowhere.
  _arriveOn(view) {
    const main = document.getElementById('main-content');
    const heading = main.querySelector('h1');
    const pageTitle = view === 'play' ? 'The 3D office' : view === 'landing' ? '' :
      view === 'dashboard' ? 'Dashboard' : (heading?.textContent || '').replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '').trim();
    document.title = (pageTitle ? pageTitle + ' · ' : '') + 'Claude Code Quest (unofficial training game)';
    if (view === 'landing') return;
    main.scrollTop = 0;
    if (view !== 'play' && heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
    this.announce(pageTitle);
  },

  // The page itself is ui/landing.js, which has usually drawn it already.
  renderLanding() {
    const p = this.progress;
    const returning = (p?.totalXP || 0) > 0 || (p?.completedLessons?.length || 0) > 0;
    Landing.render(p, returning ? this.getCurrentTierLabel() : '');
    Landing.ready({
      play: () => this._ensureName(() => this.navigate('play')),
      film: () => this._ensureName(() => this.watchFilm()),
      dashboard: () => this._ensureName(() => this.navigate('dashboard')),
      about: () => this.showAbout(),
      undo: () => this.showUndoReset(),
    });
  },

  // ── The 3D office's code (play/play.js, three.js and 150 more files) ──────
  // Fetched when the office opens, or earlier while a page has nothing else to
  // do. Resolves with window.Play; after a failure the next call tries again.
  loadPlay() {
    this._playCode ||= import('./play/play.js')
      .then(() => window.Play)
      .catch(err => { this._playCode = null; throw err; });
    return this._playCode;
  },

  // Once the page is drawn and quiet: get the office ready, so that opening it
  // takes seconds less. The 2D pages also borrow their sounds and the "where to go
  // next" line from there (window.PlayAudio, PlayHints). Not for a player who asked
  // the browser to save data, or on a very slow line.
  _warmPlay() {
    const c = navigator.connection;
    if (c && (c.saveData || /^(slow-2g|2g|3g)$/.test(c.effectiveType || ''))) return;
    const idle = window.requestIdleCallback ? fn => requestIdleCallback(fn, { timeout: 4000 }) : fn => setTimeout(fn, 500);
    const start = () => setTimeout(() => idle(() => {
      this.loadPlay().then(play => { if (this._currentView === 'landing') idle(() => play.warm?.()); }, () => {});
    }), 1200);
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
  },

  // ── The opening film (play/cinematic/intro.js) ───────────────────────────
  // Starts before the office does and hides its loading. A new player sees it once;
  // `replay` (from the title page) ends back on the title page.
  async _startFilm(replay = false) {
    if (!replay && localStorage.getItem('ccq_film_seen') === '1') return;
    try {
      const m = await import('./play/cinematic/intro.js');
      if (this._currentView !== 'play' || !(replay || m.filmWanted(this.progress))) return;
      const film = this._film = m.startFilm({ name: this.progress?.playerName || 'New Hire', character: this.progress?.playerCharacter, replay });
      film.done.then(() => {
        if (this._film === film) this._film = null;
        if (replay && this._currentView === 'play') this.navigate('landing', {}, 'replace');
      });
    } catch (err) { console.warn('[app] no opening film:', err); }   // the game starts without it
  },
  watchFilm() {
    this._replayFilm = true;
    this.navigate('play', {}, 'replace');
  },

  renderPlayView() {
    const replay = !!this._replayFilm; this._replayFilm = false;
    // Counted up here, forgotten when the office stands (play.js): see _startHistory.
    try { sessionStorage.setItem('ccq_office_tries', String((+sessionStorage.getItem('ccq_office_tries') || 0) + 1)); } catch {}
    const main = document.getElementById('main-content');
    const playerName = escHtml(this.progress?.playerName || 'New Hire');
    main.innerHTML = `
      <div class="play-view">
        <h1 class="sr-only">The 3D office</h1>
        <p class="sr-only">This is a 3D office you walk through. Every lesson and quiz is also on the dashboard, which works with a keyboard and a screen reader.</p>
        <div class="play-canvas-host" id="play-canvas-host" role="group" aria-label="3D view of the Kedash Corp office"></div>
        <!-- One row at the top (play/ui/hud.js): on a small screen .hud-word is left out. -->
        <div class="hud-bar" id="hud-bar">
          <button class="play-back-btn" id="play-back-btn" aria-label="Dashboard">${Icons.svg('back')}<span class="hud-word">Dashboard</span></button>
          <div class="play-tier-badge" id="play-tier-badge" aria-label="Level: ${this.getCurrentTierLabel()}"><span class="hud-word">Level:&nbsp;</span><span class="hud-value">${this.getCurrentTierLabel()}</span></div>
          <div class="play-badge-hud" id="play-badge-hud" title="Your badge: the floors you may visit">
            <span class="badge-icon" aria-hidden="true">${Icons.svg('badge')}</span>
            <span class="badge-label">F<span id="play-badge-level">1</span></span>
          </div>
        </div>
        <div class="play-help">WASD or arrows to walk · Shift to run · Q / E turn the view · E next to someone to talk</div>
        <!-- One card for where to go: the next step, and under it who else is asking. -->
        <div class="hud-goal" id="hud-goal">
          <div class="play-compass" id="play-compass">
            <div class="play-compass-dial">
              <div class="play-compass-arrow" id="play-compass-arrow"></div>
            </div>
            <div class="play-compass-label" id="play-compass-label"></div>
          </div>
          <div class="play-compass2" id="play-compass2">
            <span class="play-compass2-dial"><span class="play-compass2-arrow"></span></span>
            <span class="play-compass2-label"></span>
          </div>
        </div>
        <div class="play-elevator-modal" id="play-elevator-modal">
          <div class="elev-panel">
            <div class="elev-title">Elevator</div>
            <div class="elev-badge-line">Badge: floors 1 to <span id="elev-badge-cap">1</span></div>
            <div class="elev-floors" id="elev-floors"></div>
            <button class="btn-secondary elev-cancel" id="elev-cancel">Cancel</button>
          </div>
        </div>
        <div class="play-fade" id="play-fade"></div>
        <div class="play-prompt" id="play-prompt" role="status"></div>
        <div class="play-joystick" id="play-joystick">
          <div class="play-joystick-thumb" id="play-joystick-thumb"></div>
        </div>
        <button class="play-interact-btn" id="play-interact-btn">Talk</button>
        <button class="play-jump-btn" id="play-jump-btn" aria-label="Jump">${Icons.svg('up')}<span aria-hidden="true">Jump</span></button>

        <div class="play-intro-overlay" id="play-intro-overlay">
          <div class="intro-card" role="dialog" aria-labelledby="intro-title">
            <div class="intro-eyebrow">DAY 1 · KEDASH CORP HQ</div>
            <h2 id="intro-title">Welcome, <span class="intro-name">${playerName}</span>.</h2>
            <p>You've just been hired. The reception floor is buzzing: this is where everyone at Kedash learns to work with Claude Code.</p>
            <p>Walk around with <strong>WASD</strong> (or the on-screen joystick on mobile). Approach a colleague and press <strong>E</strong> (or tap <strong>Talk</strong>) to learn what they teach. Each colleague will point you to the next.</p>
            <p><strong>Start with Linda</strong> at the reception desk, at the far end of the lobby past the gold K. The compass at the top of the screen always points to your next colleague.</p>
            <p class="intro-unofficial">Lessons and quizzes work on any device. The hands-on tests need a computer with Claude Code. More under About on the dashboard.</p>
            <button class="btn-primary intro-btn">Got it, let's go →</button>
          </div>
        </div>

        <div class="play-dialogue" id="play-dialogue" role="region" aria-label="Conversation"></div>
      </div>
    `;
    const tryStart = () => {
      const host = document.getElementById('play-canvas-host');
      if (!host) return;
      // Until the office's own loading screen is up (loadingOverlay.js, same look).
      const card = document.createElement('div');
      card.className = 'play-boot';
      card.setAttribute('role', 'status');
      card.innerHTML = `<div class="play-boot-mark">${Icons.wordmark()}</div><div class="play-boot-title">Opening the office</div>`;
      host.appendChild(card);
      this.loadPlay().then(play => {
        if (!host.isConnected) return;       // the player went to another page meanwhile
        const started = play.start(host);
        setTimeout(() => card.remove(), 400);
        return started;
      }).catch(err => {
        console.error('[app] the 3D office did not load:', err);
        if (!host.isConnected) return;
        host.innerHTML = `
          <div class="play-load-fail">
            <p>The 3D office has not loaded yet. Usually that means a slow connection. Give it a moment, then try again.</p>
            <button class="btn-primary" id="play-retry-btn">Try again</button>
            <button class="btn-secondary" id="play-reload-btn">Reload page</button>
          </div>
        `;
        host.querySelector('#play-retry-btn').addEventListener('click', () => {
          host.innerHTML = '';
          tryStart();
        });
        host.querySelector('#play-reload-btn').addEventListener('click', () => {
          window.location.reload();
        });
      });
    };
    this._startFilm(replay).finally(tryStart);
  },

  // Single progression ladder: the level label always comes from the PP
  // (totalXP) ladder in engine/scoring.js — no parallel "tier" names.
  getCurrentTierLabel() {
    return window.Scoring ? Scoring.getTitle(this.progress) : 'New Hire';
  },

  renderSidebar() {
    const sidebar = document.getElementById('sidebar');
    const progress = this.progress;
    const level = Scoring.getLevel(progress.totalXP);

    // A redraw must not throw the keyboard back to the top of the page.
    const active = sidebar.contains(document.activeElement) ? document.activeElement : null;
    const hadFocus = !active ? '' : active.id ? '#' + active.id
      : active.dataset.chapter ? `[data-chapter="${active.dataset.chapter}"]`
      : active.dataset.nav ? `[data-nav="${active.dataset.nav}"]` : '';

    sidebar.innerHTML = `
      <div class="sidebar-brand">
        <div class="brand-logo" aria-hidden="true">${Icons.mark()}</div>
        <div>
          <div class="brand-name">${Icons.wordmark()}</div>
          <div class="brand-sub">Claude Code Quest</div>
        </div>
        <button type="button" class="sidebar-close-btn" id="sidebar-close-btn" aria-label="Close menu">×</button>
      </div>

      <div class="sidebar-player" id="sidebar-player-info">
        <div class="player-name">${escHtml(progress.playerName || 'New Hire')}</div>
        <div class="player-level">${Scoring.getTitle(progress)}${verifiedNote(progress)}</div>
        <div class="player-xp">${Scoring.formatXP(progress.totalXP)}</div>
        <div class="player-pp-hint">PP = Performance Points. You earn them for lessons, practice and tests, and they raise your level.</div>
        <div class="level-bar">
          <div class="level-fill" style="width:${level.progressToNext}%"></div>
        </div>
        ${level.next ? `<div class="level-next">Next: ${level.next.label}${level.nextChapter ? `, after chapter ${level.nextChapter}` : level.next.rank === 'Grade 10' ? ', at the very end' : ''}</div>` : '<div class="level-next">Max Level!</div>'}
        ${Progress.getCurrentStreak(progress) > 0 ? `<div class="player-streak" title="Current daily streak"><span class="streak-flame" aria-hidden="true">${Icons.svg('flame')}</span> ${Progress.getCurrentStreak(progress)}-day streak</div>` : ''}
      </div>

      <nav class="sidebar-nav" id="sidebar-nav" aria-label="Pages and chapters">
        <button type="button" class="nav-item" data-nav="dashboard">
          <span class="nav-icon" aria-hidden="true">${Icons.svg('home')}</span><span>Dashboard</span>
        </button>
        <button type="button" class="nav-item" data-nav="shop">
          <span class="nav-icon" aria-hidden="true">${Icons.svg('shop')}</span><span>Desk Shop</span>
        </button>
        ${CURRICULUM.filter(ch => !Progress.isSideQuestChapter(ch)).map(navChapter).join('')}
        ${CURRICULUM.some(ch => Progress.isSideQuestChapter(ch)) ? `
          <div class="nav-side-quest-header">Optional chapter</div>
          ${CURRICULUM.filter(ch => Progress.isSideQuestChapter(ch)).map(navChapter).join('')}
        ` : ''}
      </nav>

      <div class="sidebar-reset">
        <button type="button" class="reset-btn backup-btn about-btn" id="about-btn">About and requirements</button>
        <label class="motion-toggle"><input type="checkbox" id="reduce-motion-toggle" ${App.reducedMotion() ? 'checked' : ''}> Reduce motion</label>
        <a class="reset-btn backup-btn" id="download-offline-btn" href="/downloads/claude-code-quest-offline.zip" download>Download for offline play</a>
        <button type="button" class="reset-btn backup-btn" id="export-progress-btn">Export progress</button>
        <button type="button" class="reset-btn backup-btn" id="import-progress-btn">Import progress</button>
        <input type="file" id="import-progress-file" accept=".json,application/json" style="display:none">
        ${savedCopy() ? '<button type="button" class="reset-btn backup-btn" id="undo-reset-btn">Bring back my old save</button>' : ''}
        <button type="button" class="reset-btn" id="reset-progress-btn">Reset Progress</button>
        <p class="sidebar-unofficial">Unofficial. Not affiliated with or endorsed by Anthropic.</p>
      </div>
    `;
    if (hadFocus) sidebar.querySelector(hadFocus)?.focus();
    this.updateSidebarActive(this._currentView, this._currentParams);

    function navChapter(ch) {
      const unlocked = Progress.isChapterUnlocked(progress, ch.id);
      const passed = Progress.isChapterTestPassed(progress, ch);
      return `
        <button type="button" class="nav-item chapter-nav ${Progress.isSideQuestChapter(ch) ? 'nav-side-quest' : ''} ${unlocked ? '' : 'nav-locked'} ${passed ? 'nav-complete' : ''}"
             data-nav="chapter" data-chapter="${ch.id}" ${unlocked ? '' : `aria-disabled="true" title="${escHtml(Dashboard.lockReason(ch))}"`}>
          <span class="nav-icon" aria-hidden="true">${unlocked ? Icons.chapter(ch.id) : Icons.svg('lock')}</span>
          <span class="nav-chapter-title">${ch.title}</span>
          ${unlocked ? '' : '<span class="sr-only">, locked</span>'}
          ${passed ? '<span class="nav-tick" aria-hidden="true">' + Icons.svg('check') + '</span><span class="sr-only">, passed</span>' : ''}
        </button>`;
    }

    document.getElementById('sidebar-close-btn').addEventListener('click', () => App.closeSidebar());
    document.getElementById('about-btn').addEventListener('click', () => { App.closeSidebar(); App.showAbout(); });
    document.getElementById('reduce-motion-toggle').addEventListener('change', e => {
      App.setReducedMotion(e.target.checked);
    });

    sidebar.querySelectorAll('.nav-item').forEach(el => {
      el.addEventListener('click', () => {
        if (el.classList.contains('nav-locked')) {
          App.notice(Dashboard.lockReason(CURRICULUM.find(c => c.id === el.dataset.chapter)));
          return;
        }
        App.closeSidebar({ returnFocus: false });
        App.navigate(el.dataset.nav, el.dataset.chapter ? { chapterId: el.dataset.chapter } : {});
      });
    });

    document.getElementById('export-progress-btn').addEventListener('click', () => App.exportProgress());
    document.getElementById('undo-reset-btn')?.addEventListener('click', () => App.showUndoReset());

    const importInput = document.getElementById('import-progress-file');
    document.getElementById('import-progress-btn').addEventListener('click', () => {
      importInput.click();
    });
    importInput.addEventListener('change', () => {
      const file = importInput.files && importInput.files[0];
      importInput.value = '';
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => App.showImport(reader.result, file.name);
      reader.onerror = () => App.showImportProblem(file.name, 'The browser could not read it. Save the file on this computer first, not in a cloud folder that is offline, and pick it again.');
      reader.readAsText(file);
    });

    document.getElementById('reset-progress-btn').addEventListener('click', () => {
      App.showResetModal();
    });

    // Hidden admin trigger: 5 clicks on the brand logo within a rolling
    // 2-second window. Deliberately undiscoverable (no cursor affordance)
    // — the visible "🔓 Admin" button used to leak the existence of admin
    // mode to every player.
    let logoClicks = 0, logoTimer = null;
    sidebar.querySelector('.brand-logo')?.addEventListener('click', () => {
      logoClicks += 1;
      if (logoTimer) clearTimeout(logoTimer);
      logoTimer = setTimeout(() => { logoClicks = 0; }, 2000);
      if (logoClicks >= 5) {
        logoClicks = 0;
        clearTimeout(logoTimer);
        App.promptAdmin();
      }
    });
  },

  // Every backup is one JSON file (Progress.exportAllData).
  exportProgress() {
    const json = JSON.stringify(Progress.exportAllData(), null, 2);
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const a = document.createElement('a');
    const d = new Date();
    const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    a.href = url;
    a.download = `ccq-backup-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    this.notice(`Your progress was downloaded as ${a.download}. Keep that file. “Import progress” in the menu reads it.`);
  },

  showImportProblem(name, why) {
    const { overlay, close } = this.openModal(`
      <h2 id="import-title">That file did not work</h2>
      <p id="import-desc"><strong>${escHtml(name)}</strong>: ${why}</p>
      <p>Your current progress has not changed.</p>
      <button type="button" class="btn-primary modal-btn" id="import-ok">OK</button>
    `, { labelledBy: 'import-title', describedBy: 'import-desc', initialFocus: '#import-ok' });
    overlay.querySelector('#import-ok').addEventListener('click', () => close());
  },

  // Shows whose save the file holds before it replaces anything.
  showImport(text, name) {
    const looksFor = 'A backup of this game is a file named “ccq-backup-” with a date, ending in .json. You get one with “Export progress”.';
    let payload = null, save = null;
    try { payload = JSON.parse(text); } catch { this.showImportProblem(name, `It is not a backup of this game. ${looksFor}`); return; }
    if (payload?.app !== 'ccq-backup' || !payload.keys || typeof payload.keys !== 'object') {
      this.showImportProblem(name, `It is not a backup of this game. ${looksFor}`); return;
    }
    try { save = JSON.parse(payload.keys.ccq_progress); } catch {}
    if (!save || typeof save !== 'object' || !Array.isArray(save.completedLessons)) {
      this.showImportProblem(name, 'It is a backup of this game, but the progress in it is missing or damaged. Try an older backup file.'); return;
    }
    const line = p => `${escHtml(p.playerName || 'New Hire')}, ${p.totalXP || 0} PP, ${(p.completedLessons || []).length} lessons done`;
    const { overlay, close } = this.openModal(`
      <h2 id="import-title">Replace your progress with this backup?</h2>
      <dl class="import-compare" id="import-desc">
        <div><dt>In the file</dt><dd>${line(save)}</dd></div>
        <div><dt>In this browser now</dt><dd>${line(this.progress)}</dd></div>
      </dl>
      <p>The game keeps a copy of what you have now. “Bring back my old save” in the menu puts it back.</p>
      <button type="button" class="btn-primary modal-btn" id="import-go">Replace my progress</button>
      <button type="button" class="btn-secondary modal-cancel-btn" id="import-cancel">Cancel</button>
    `, { labelledBy: 'import-title', describedBy: 'import-desc', initialFocus: '#import-cancel' });
    overlay.querySelector('#import-cancel').addEventListener('click', () => close());
    overlay.querySelector('#import-go').addEventListener('click', () => {
      if (!keepCopy('import')) this.exportProgress();
      Progress.reset();
      Progress.importAllData(payload);
      forgetOpenPages();
      window.location.reload();
    });
  },

  // Undo for a reset or an import: swaps the kept copy with the current save.
  showUndoReset() {
    const copy = savedCopy();
    if (!copy) return;
    const old = JSON.parse(copy.data.keys.ccq_progress);
    const when = new Date(copy.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
    const { overlay, close } = this.openModal(`
      <h2 id="undo-title">Bring back your old save?</h2>
      <p id="undo-desc">The game kept a copy on ${when}, just before you ${copy.why === 'import' ? 'imported a backup' : 'reset your progress'}: <strong>${escHtml(old.playerName || 'New Hire')}, ${old.totalXP || 0} PP, ${(old.completedLessons || []).length} lessons done</strong>. It takes the place of your current save, and that one becomes the copy.</p>
      <button type="button" class="btn-primary modal-btn" id="undo-go">Bring it back</button>
      <button type="button" class="btn-secondary modal-cancel-btn" id="undo-cancel">Cancel</button>
    `, { labelledBy: 'undo-title', describedBy: 'undo-desc', initialFocus: '#undo-cancel' });
    overlay.querySelector('#undo-cancel').addEventListener('click', () => close());
    overlay.querySelector('#undo-go').addEventListener('click', () => {
      if (!keepCopy('import')) this.exportProgress();
      Progress.reset();
      Progress.importAllData(copy.data);
      forgetOpenPages();
      window.location.reload();
    });
  },

  // Confirmation modal for the destructive reset — requires typing RESET
  // so a stray click can't wipe a save; points at Export as the backup.
  showResetModal() {
    const { overlay, close } = this.openModal(`
        <div class="modal-logo" aria-hidden="true">${Icons.svg('warning')}</div>
        <h2 id="reset-title">Reset all progress?</h2>
        <p id="reset-desc">This removes <strong>everything</strong>: PP, completed lessons, test results, story progress, purchases. You start again as a new hire.</p>
        <p>The game keeps one copy of your save in this browser. “Bring back my old save”, on the title page and in the menu, puts it back. To keep it for longer, or for another computer, download it as well:</p>
        <button type="button" class="btn-secondary modal-cancel-btn" id="reset-export-btn">Download a backup</button>
        <input type="text" id="reset-confirm-input" class="modal-input" placeholder="Type RESET to confirm" aria-label="Type RESET to confirm" autocomplete="off">
        <button class="modal-danger-btn" id="reset-confirm-btn" disabled>Reset everything</button>
        <button class="btn-secondary modal-cancel-btn" id="reset-cancel-btn">Cancel</button>
    `, { labelledBy: 'reset-title', describedBy: 'reset-desc', initialFocus: '#reset-confirm-input' });

    const input = overlay.querySelector('#reset-confirm-input');
    const confirmBtn = overlay.querySelector('#reset-confirm-btn');
    input.addEventListener('input', () => {
      confirmBtn.disabled = input.value.trim().toUpperCase() !== 'RESET';
    });
    confirmBtn.addEventListener('click', () => {
      if (confirmBtn.disabled) return;
      // No room for the copy in this browser: it goes to the downloads instead.
      if (!keepCopy('reset')) this.exportProgress();
      Progress.reset();
      forgetOpenPages();
      location.hash = '';
      window.location.reload();
    });
    overlay.querySelector('#reset-export-btn').addEventListener('click', () => this.exportProgress());
    overlay.querySelector('#reset-cancel-btn').addEventListener('click', () => close());
  },

  // Admin unlock, reached only via the hidden brand-logo trigger.
  promptAdmin() {
    const entered = window.prompt('Enter admin passcode:');
    if (entered === null) return; // user cancelled
    if (AdminGate.enter(entered)) {
      this._applyAdminBodyClass();
      this.unlockEverything();
    } else {
      window.alert('Incorrect passcode.');
    }
  },

  // Admin-only: refuses unless the passcode was entered in this session.
  unlockEverything() { return AdminGate.unlockEverything(); },

  refreshSidebar() {
    this.renderSidebar();
    this.refreshTierBadge();
    this._announceProgress();
  },

  // The 3D view's "Level:" badge is drawn once by renderPlayView; every
  // progress change goes through refreshSidebar, so keep it current here.
  refreshTierBadge() {
    const el = document.getElementById('play-tier-badge');
    if (!el) return;
    el.querySelector('.hud-value').textContent = this.getCurrentTierLabel();
    el.setAttribute('aria-label', `Level: ${this.getCurrentTierLabel()}`);
  },

  // The phone menu. While it is open the page behind it is inert.
  openSidebar() {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('sidebar-backdrop').classList.add('visible');
    document.getElementById('hamburger-btn')?.setAttribute('aria-expanded', 'true');
    for (const id of ['skip-link', 'main-content', 'mobile-header']) document.getElementById(id).inert = true;
    document.getElementById('sidebar-close-btn')?.focus();
  },

  closeSidebar({ returnFocus = true } = {}) {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar.classList.contains('open')) return;
    sidebar.classList.remove('open');
    document.getElementById('sidebar-backdrop').classList.remove('visible');
    const burger = document.getElementById('hamburger-btn');
    burger?.setAttribute('aria-expanded', 'false');
    for (const id of ['skip-link', 'main-content', 'mobile-header']) document.getElementById(id).inert = false;
    if (returnFocus) burger?.focus();
  },

  setupMobileNav() {
    document.getElementById('hamburger-btn')?.addEventListener('click', () => this.openSidebar());
    document.getElementById('sidebar-backdrop')?.addEventListener('click', () => this.closeSidebar());
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !document.querySelector('.modal-overlay')) this.closeSidebar();
    });
    document.getElementById('skip-link')?.addEventListener('click', e => {
      e.preventDefault();
      const main = document.getElementById('main-content');
      (main.querySelector('h1') || main).focus();
    });
  },

  updateSidebarActive(view, params = {}) {
    const current = view === 'dashboard' ? '[data-nav="dashboard"]'
      : view === 'shop' ? '[data-nav="shop"]'
      : params.chapterId ? `[data-chapter="${params.chapterId}"]` : null;
    document.querySelectorAll('#sidebar .nav-item').forEach(el => {
      const on = !!current && el.matches(current);
      el.classList.toggle('active', on);
      if (on) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    });
  },
};

// The copy that a reset or an import makes first. Its key has no `ccq_` prefix:
// it must not end up inside exported backups.
const COPY_KEY = 'ccqbackup';
function savedCopy() {
  try {
    const c = JSON.parse(localStorage.getItem(COPY_KEY));
    return c?.data?.keys?.ccq_progress ? c : null;
  } catch { return null; }
}
function keepCopy(why) {
  if (!localStorage.getItem('ccq_progress')) return true;
  try {
    localStorage.setItem(COPY_KEY, JSON.stringify({ at: Date.now(), why, data: Progress.exportAllData() }));
    return !window.SafeStorage?.problem;
  } catch { return false; }
}
// What this tab remembers about open pages belongs to the save it came from.
function forgetOpenPages() {
  for (const k of ['ccq_open', 'ccq_stations', 'ccq_typed', 'ccq_quiz_open', 'ccq_practice_step', 'ccq_play_pos', 'ccq_play_live', 'ccq_next_stop', 'ccq_promotion_for', 'ccq_dance_for']) {
    try { sessionStorage.removeItem(k); } catch {}
  }
}

function escHtml(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

// ── What a new player must know before starting ────────────────────────────
// Shown in the welcome window and under "About and requirements". Counts and
// reading time come from the curriculum, so they stay right when it changes.
// The title page has just said that the game is unofficial: `legal` = false leaves it out.
function doorFactsHtml(legal = true) {
  const lessons = CURRICULUM.flatMap(ch => ch.lessons);
  const words = lessons.reduce((n, l) => n + String(l.content || '').replace(/<[^>]+>/g, ' ').split(/\s+/).length, 0);
  const hours = Math.max(1, Math.round(words / 200 / 60 * 2) / 2);
  return `
    <dl class="door-facts">
      <div><dt>What this is</dt>
        <dd>A story game that teaches you to use Claude Code, a tool that does computer work when you ask it in plain words. You read short lessons, take quizzes and do real tasks.</dd></div>
      ${legal ? `<div><dt>Unofficial</dt>
        <dd>This is an <strong>unofficial training game</strong>. It is <strong>not affiliated with or endorsed by Anthropic</strong>. “Claude” and “Claude Code” are Anthropic's names and products.</dd></div>` : ''}
      <div><dt>What the hands-on tests need</dt>
        <dd>A computer with a terminal (a window where you type commands; Windows, Mac and Linux all have one), Claude Code installed on it, and a <strong>paid Claude plan or API credit</strong>. You pay Anthropic for that, separately from this game. Chapter 1 shows you how to install it.</dd></div>
      <div><dt>On a phone</dt>
        <dd>Lessons and quizzes work. Hands-on tests do not: they need a computer. You can finish the story by quizzes alone.</dd></div>
      <div><dt>What a pass means</dt>
        <dd>A <strong>Quiz</strong> shows that you know how something works. It does not show that you can do it. A <strong>Hands-on test</strong> shows that you did it once, on your own computer: “checked by the game” if the game ran it, “self-reported” if you pasted the answer. The titles, up to the top title, are part of the story. They are not a certificate.</dd></div>
      <div><dt>How long it takes</dt>
        <dd>${CURRICULUM.length} chapters and ${lessons.length} lessons: about ${hours} hours of reading, and 3 to 4 hours of practice and quizzes. The hands-on tests come on top. Our estimate is 30 to 60 minutes for each one, so 8 to 15 hours for all of them.</dd></div>
      <div><dt>The free alternative</dt>
        <dd>Anthropic's own documentation is free at <a href="https://code.claude.com/docs" target="_blank" rel="noopener noreferrer">code.claude.com/docs<span class="sr-only"> (opens a new tab)</span></a>. This game adds practice and a story on top.</dd></div>
    </dl>`;
}

// "3 runs checked by the game", next to the level. Nothing to say = nothing said.
function verifiedNote(progress) {
  const n = Dashboard.verifiedSummary(progress)?.verified;
  return n ? ` <span class="verified-note">· ${n} ${n === 1 ? 'run' : 'runs'} checked by the game</span>` : '';
}

const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
motionQuery?.addEventListener?.('change', () => App._applyMotion());

// Pages ask for smooth scrolling from JavaScript, which CSS cannot switch off.
const nativeScrollIntoView = Element.prototype.scrollIntoView;
Element.prototype.scrollIntoView = function (arg) {
  const instant = arg && arg.behavior === 'smooth' && App.reducedMotion();
  return nativeScrollIntoView.call(this, instant ? { ...arg, behavior: 'auto' } : arg);
};

// ── Admin gate ────────────────────────────────────────────────────────────
// Everything admin-only lives in this closure, so none of it can be called
// from the console without the passcode. The check is a SHA-256 comparison:
// the plaintext never appears in shipped source. After a correct entry the
// plaintext stays in sessionStorage, because the room editor's "Save
// Permanently" sends it to the save server; it is also what proves admin after
// a reload. `ccq_admin = '1'` on its own proves nothing and is removed.
//
// This guards the game's own shortcuts. It cannot stop a player from editing
// their own save in their own browser; nothing client-side can.
const AdminGate = (() => {
const ADMIN_PASS_HASH = '9c9b0a28f8b739f13e77432f5d06038778f8651c07217b82ea9f645e5633571b';
let verified = false;

function enter(passcode) {
  if (sha256Hex(passcode) !== ADMIN_PASS_HASH) return false;
  verified = true;
  try { sessionStorage.setItem('ccq_admin_pass', passcode); } catch {}
  sync();
  return true;
}

function isAdmin() {
  if (verified) return true;
  let pass = null;
  try { pass = sessionStorage.getItem('ccq_admin_pass'); } catch {}
  if (pass && sha256Hex(pass) === ADMIN_PASS_HASH) verified = true;
  return verified;
}

// play/editor/roomsEditor.js reads the `ccq_admin` flag: keep it honest.
function sync() {
  try {
    if (isAdmin()) sessionStorage.setItem('ccq_admin', '1');
    else sessionStorage.removeItem('ccq_admin');
  } catch {}
}

// Marks every chapter unlocked, every lesson complete and every practical test
// passed, and lets applyBadgeBumpsIfDue push the badge up to floor 4.
// Progress.* functions are idempotent, so PP already earned is kept.
function unlockEverything() {
  if (!isAdmin()) {
    console.warn('unlockEverything: enter the admin passcode first.');
    return false;
  }
  let progress = App.progress;
  for (const ch of window.CURRICULUM || []) {
    progress = Progress.unlockChapter(progress, ch.id);
    for (const l of ch.lessons || []) {
      progress = Progress.markLessonComplete(progress, l.id, l.xpReward || 0);
    }
    if (ch.practicalTest) {
      progress = Progress.recordTestResult(progress, ch.practicalTest.id,
        { passed: true, score: 100 }, ch.practicalTest.xpReward || 0);
      progress = Progress.recordTestResult(progress, ch.id + '_chapter_bonus',
        { passed: true, score: 100 }, ch.xpReward || 0);
    }
  }
  progress = Progress.applyBadgeBumpsIfDue(progress);
  Progress.save(progress);
  App.progress = progress;
  window.alert('Admin mode: all chapters, lessons, and tests unlocked. Reloading…');
  window.location.reload();
  return true;
}

// Compact synchronous SHA-256 (FIPS 180-4, public-domain K constants),
// UTF-8 encoding the input. crypto.subtle is unavailable on this
// plain-HTTP origin, hence the pure-JS implementation. Verified against
// the standard test vectors ('' / 'abc') and node:crypto.
function sha256Hex(str) {
  const bytes = (typeof TextEncoder !== 'undefined')
    ? Array.from(new TextEncoder().encode(String(str)))
    : (() => { // manual UTF-8 for very old engines
        const s = String(str), out = [];
        for (let i = 0; i < s.length; i++) {
          let c = s.codePointAt(i);
          if (c > 0xffff) i++;
          if (c < 0x80) out.push(c);
          else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
          else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
          else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
        }
        return out;
      })();
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const byteLen = bytes.length;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  const hi = Math.floor(byteLen / 0x20000000); // upper 32 bits of bit length
  const lo = (byteLen << 3) >>> 0;             // lower 32 bits of bit length
  bytes.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255);
  bytes.push((lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));
  const w = new Array(64);
  for (let i = 0; i < bytes.length; i += 64) {
    for (let t = 0; t < 16; t++) {
      w[t] = (bytes[i + t * 4] << 24) | (bytes[i + t * 4 + 1] << 16) | (bytes[i + t * 4 + 2] << 8) | bytes[i + t * 4 + 3];
    }
    for (let t = 16; t < 64; t++) {
      const s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3);
      const s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
    }
    let a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
    for (let t = 0; t < 64; t++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[t] + w[t]) | 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
    H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
  }
  return H.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
}

// ── Finale dry-run boot hook ──────────────────────────────────────────────
// `?finaledry=1` (admin-gated) replaces the current save with an organic-
// shaped "everything passed, finale not yet seen" save so the finale chain
// can be play-tested end-to-end without 17 chapters of manual grinding.
// Unlike the room editor's chapter skip, the save has varied scores,
// failed attempts, streaks, knowledge checks — the shape a real player's
// save would have.
function maybeApplyFinaleDryRun() {
  let q; try { q = new URLSearchParams(location.search); } catch { return; }
  if (q.get('finaledry') !== '1') return;
  if (!isAdmin()) {
    alert('finaledry: unlock admin first, then reload with ?finaledry=1'); return;
  }
  buildFinaleDrySave();
  history.replaceState(null, '', location.pathname + location.hash);
}

function buildFinaleDrySave() {
  // Start from the same clean slate a reset produces (without the reload).
  Progress.reset();
  let p = Progress.load();

  const curriculum = window.CURRICULUM || [];
  curriculum.forEach((ch, i) => {
    p = Progress.unlockChapter(p, ch.id);
    for (const l of ch.lessons || []) {
      p = Progress.markLessonComplete(p, l.id, l.xpReward || 0);
    }
    if (ch.practicalTest) {
      // Some chapters get a recorded failed first attempt — organic saves
      // aren't a wall of first-try passes.
      if ((i * 5) % 3 > 0) {
        p = Progress.recordTestResult(p, ch.practicalTest.id,
          { passed: false, score: 40 + ((i * 13) % 25) },
          ch.practicalTest.xpReward || 0);
      }
      p = Progress.recordTestResult(p, ch.practicalTest.id,
        { passed: true, score: 70 + ((i * 7 + 3) % 26) },
        ch.practicalTest.xpReward || 0);
      // Chapter completion bonus — mirrors ui/test.js
      // applyChapterPassSideEffects (`${ch.id}_chapter_bonus`, score 100).
      p = Progress.recordTestResult(p, ch.id + '_chapter_bonus',
        { passed: true, score: 100 }, ch.xpReward || 0);
    }
  });

  // One live nonce, as if a test view had been opened and not yet re-passed.
  p = Progress.ensureTestNonce(p, 'ch16-test').progress;

  // A handful of in-lesson knowledge checks (first lesson of the first 6
  // chapters), mixed first-try/retry.
  curriculum.slice(0, 6).forEach((ch, idx) => {
    const lessonId = ch.lessons && ch.lessons[0] && ch.lessons[0].id;
    if (lessonId) p = Progress.recordKnowledgeCheck(p, lessonId, true, idx % 2 === 0);
  });

  // Two optional Product Lab builds (+75 PP each, idempotent).
  const templates = window.PRODUCT_TEMPLATES || [];
  for (const tpl of templates.slice(0, 2)) {
    p = Progress.recordProductBuilt(p, tpl.id, 75);
  }

  // Streaks — lastActiveDate in the exact local YYYY-MM-DD format that
  // engine/progress.js todayStr() writes.
  const d = new Date();
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  p = { ...p, currentStreak: 3, longestStreak: 6, lastActiveDate: today };

  p = Progress.applyBadgeBumpsIfDue(p);
  Progress.save(p);

  // Story flags: pre-finale state — twists seen, marcusDoor/mayaScene/
  // finale NOT seen. Shape matches play/story/storyState.js schema v1.
  const story = {
    schemaVersion: 1,
    scenesSeen: ['inesAnticipates', 'twist1', 'curtain1', 'twist2', 'seventh'],
    collectiblesRead: ['client_profiles'],
    epilogue: false,
    flags: { 'postpass:auto-ch04-test:T2': true, 'floor4_chime': true },
  };
  if (window.Story) {
    // storyState.js is a module that caches its state in memory at eval
    // time (it loads before DOMContentLoaded) — writing localStorage
    // directly would be shadowed by that stale cache on the next save().
    // Route through the public API instead; it produces the identical
    // stored shape AND keeps the in-memory state in sync.
    window.Story.reset();
    story.scenesSeen.forEach(id => window.Story.markSceneSeen(id));
    story.collectiblesRead.forEach(id => window.Story.markCollectibleRead(id));
    Object.keys(story.flags).forEach(k => window.Story.setFlag(k));
  } else {
    localStorage.setItem('ccq_story', JSON.stringify(story));
  }
}

return Object.freeze({ enter, isAdmin, sync, unlockEverything, maybeApplyFinaleDryRun });
})();

window.App = App;
document.addEventListener('DOMContentLoaded', () => App.init());
