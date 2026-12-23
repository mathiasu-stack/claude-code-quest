const App = {
  progress: null,
  _currentView: 'dashboard',
  _currentParams: {},

  init() {
    AdminGate.sync();
    AdminGate.maybeApplyFinaleDryRun();
    this.progress = Progress.load();
    this._applyMotion();
    this._watchToasts();
    this.boot();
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
    this.navigate('landing');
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
  // True when the computer asks for less motion, or the player ticked "Reduce
  // motion" in the menu (localStorage ccq_motion = 'reduce'). The 3D game may
  // read this at any time; `ccq-motion-change` fires on window when it changes.
  reducedMotion() {
    try { if (localStorage.getItem('ccq_motion') === 'reduce') return true; } catch {}
    return !!motionQuery?.matches;
  },

  setReducedMotion(on) {
    try {
      if (on) localStorage.setItem('ccq_motion', 'reduce');
      else localStorage.removeItem('ccq_motion');
    } catch {}
    this._applyMotion();
  },

  _applyMotion() {
    const reduced = this.reducedMotion();
    document.documentElement.classList.toggle('reduce-motion', reduced);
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
      !el.inert && el.id !== 'live-region' && !/^(SCRIPT|STYLE|LINK)$/.test(el.tagName));
    behind.forEach(el => { el.inert = true; });
    document.body.appendChild(overlay);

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
      document.removeEventListener('keydown', onKeydown, true);
      behind.forEach(el => { el.inert = false; });
      if (restoreFocus && returnTo?.isConnected) returnTo.focus();
      onClose?.();
    };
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
            <div class="modal-logo" aria-hidden="true">🏢</div>
            <h2 id="welcome-title">Welcome to Kedash Corp</h2>
            <p>You've been enrolled in the <strong>Claude Code Quest</strong> training programme.${needName ? ' Before we begin, what should we call you?' : ''}</p>
            ${needName ? '<input type="text" id="name-input" class="modal-input" placeholder="Your first name" aria-label="Your first name" maxlength="40" aria-describedby="name-hint"><p class="modal-hint" id="name-hint" role="alert" hidden>Please type your first name.</p>' : ''}
            ${needChar ? `
            <p class="char-pick-title" id="char-pick-title">Who are you playing? <span class="char-pick-note">You choose once; your look changes as you level up.</span></p>
            <div class="char-pick" role="group" aria-labelledby="char-pick-title">
              <button type="button" class="char-card" aria-pressed="false" data-char="hero">
                <img src="play/assets/characters/portraits/hero.jpg" alt="" width="120" height="160"><span>Hero</span></button>
              <button type="button" class="char-card" aria-pressed="false" data-char="heroine">
                <img src="play/assets/characters/portraits/heroine.jpg" alt="" width="120" height="160"><span>Heroine</span></button>
            </div>` : ''}
            <button class="btn-primary modal-btn" id="start-btn">Continue →</button>
          </div>
          ${showDoor ? `<section class="welcome-door" aria-labelledby="door-title">
            <h3 id="door-title">Before you start</h3>
            ${narrow ? `<p class="door-short"><strong>Unofficial training game, not affiliated with or endorsed by Anthropic.</strong> Lessons and quizzes work on any device. Hands-on tests need a computer, Claude Code and a paid Claude plan or API credit.</p>
            <details class="door-more"><summary>Read more</summary>${doorFactsHtml()}</details>` : doorFactsHtml()}
          </section>` : ''}
        </div>
    `, {
      className: showDoor ? 'modal-wide modal-welcome' : '',
      labelledBy: 'welcome-title',
      initialFocus: showDoor && narrow ? null : (needName ? '#name-input' : '.char-card'),
    });

    const input = overlay.querySelector('#name-input');
    const btn = overlay.querySelector('#start-btn');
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
    if (this.progress.playerName && ['hero', 'heroine'].includes(this.progress.playerCharacter)) { then(); return; }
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

  navigate(view, params = {}) {
    AdminGate.sync();
    document.querySelector('.app-notice')?.remove();
    const gate = this.canOpen(view, params);
    if (!gate.ok) {
      view = gate.fallback;
      params = view === 'chapter' ? { chapterId: params.chapterId } : {};
      this.notice(gate.reason);
    }
    if (this._currentView === 'play' && view !== 'play' && window.Play) {
      window.Play.stop();
    }
    document.body.classList.toggle('in-play', view === 'play');
    document.body.classList.toggle('on-landing', view === 'landing');
    if (view !== 'landing') document.getElementById('sidebar')?.classList.remove('hidden-on-landing');
    this._currentView = view;
    this._currentParams = params;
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
    this.updateSidebarActive(view, params);
    this._arriveOn(view);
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

  renderLanding() {
    const main = document.getElementById('main-content');
    const sidebar = document.getElementById('sidebar');
    // The landing page is the front door — keep the sidebar tucked away
    // so the player sees the title screen, not the chapter list.
    if (sidebar) sidebar.classList.add('hidden-on-landing');
    const hasName = !!this.progress?.playerName;
    const playerName = escHtml(this.progress?.playerName || 'New Hire');
    const isReturning = (this.progress?.totalXP || 0) > 0
      || (this.progress?.completedLessons?.length || 0) > 0;
    const ctaLabel = isReturning ? 'CONTINUE' : 'BEGIN TRAINING';
    const subline = isReturning
      ? `Welcome back, <strong>${playerName}</strong>. Kedash Corp will see you now.`
      : (hasName
        ? `Welcome, <strong>${playerName}</strong>. Your first day at Kedash Corp begins now.`
        : 'Welcome. Your first day at Kedash Corp begins now.');

    main.innerHTML = `
      <div class="landing-view">
        <div class="landing-skyline" aria-hidden="true">
          <!-- Stylized Kedash tower silhouette, pure SVG so it inherits
               the brand palette and scales without artifacts. -->
          <svg viewBox="0 0 800 540" preserveAspectRatio="xMidYMax slice">
            <defs>
              <linearGradient id="ldgSky" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stop-color="#162042"/>
                <stop offset="60%" stop-color="#0a1230"/>
                <stop offset="100%" stop-color="#05091e"/>
              </linearGradient>
              <linearGradient id="ldgTower" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stop-color="#3a4a78"/>
                <stop offset="100%" stop-color="#0e1830"/>
              </linearGradient>
              <radialGradient id="ldgMoon" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0%" stop-color="#ffefb6" stop-opacity="0.9"/>
                <stop offset="60%" stop-color="#ffefb6" stop-opacity="0.25"/>
                <stop offset="100%" stop-color="#ffefb6" stop-opacity="0"/>
              </radialGradient>
            </defs>
            <rect width="800" height="540" fill="url(#ldgSky)"/>
            <!-- Moon / corporate sun -->
            <circle cx="640" cy="120" r="120" fill="url(#ldgMoon)"/>
            <circle cx="640" cy="120" r="38" fill="#fff5d0" opacity="0.75"/>
            <!-- Distant towers -->
            <g opacity="0.55">
              <rect x="60"  y="320" width="60"  height="220" fill="#1a2444"/>
              <rect x="130" y="280" width="46"  height="260" fill="#1a2444"/>
              <rect x="730" y="290" width="50"  height="250" fill="#1a2444"/>
            </g>
            <!-- Kedash tower (center, taller) -->
            <rect x="320" y="80" width="160" height="460" fill="url(#ldgTower)" stroke="#c9a44c" stroke-width="2"/>
            <rect x="320" y="80" width="160" height="20"  fill="#c9a44c"/>
            <rect x="386" y="60" width="28"  height="22"  fill="#c9a44c"/>
            <!-- Window grid (warm office lights) -->
            ${this._landingWindowGrid()}
            <!-- Ground band -->
            <rect x="0" y="500" width="800" height="40" fill="#05091e"/>
            <!-- Gold accent strip -->
            <rect x="320" y="498" width="160" height="3" fill="#c9a44c"/>
          </svg>
        </div>

        <div class="landing-content">
          <div class="landing-logo" aria-hidden="true">🏢</div>
          <h1 class="landing-title">CLAUDE CODE<br>QUEST</h1>
          <div class="landing-subtitle">Kedash Corp · Training Programme</div>
          <p class="landing-flavor">${subline}</p>
          <button class="landing-play-btn" id="landing-play-btn">
            <span class="landing-play-icon" aria-hidden="true">▶</span>
            <span class="landing-play-label">${ctaLabel}</span>
          </button>
          <button class="landing-secondary-btn" id="landing-dashboard-btn">
            View dashboard
          </button>
          <p class="landing-unofficial">Unofficial training game. Not affiliated with or endorsed by Anthropic.
            <button type="button" class="landing-about-btn" id="landing-about-btn">About and what you need</button></p>
          ${isReturning ? `
            <div class="landing-stats">
              <span>Level: <strong>${escHtml(this.getCurrentTierLabel())}</strong></span>
              <span>·</span>
              <span><strong>${this.progress?.totalXP || 0}</strong> PP</span>
              <span>·</span>
              <span>Day-<strong>${this.progress?.currentStreak || 1}</strong> streak</span>
            </div>` : ''}
        </div>
      </div>
    `;

    document.getElementById('landing-about-btn').addEventListener('click', () => this.showAbout());
    document.getElementById('landing-play-btn').addEventListener('click', () => {
      this._ensureName(() => {
        this.navigate('play');
      });
    });
    document.getElementById('landing-dashboard-btn').addEventListener('click', () => {
      this._ensureName(() => {
        this.navigate('dashboard');
      });
    });
  },

  _landingWindowGrid() {
    // 8 columns × 18 rows of small office windows, ~70 % lit warm.
    const cellW = 14, cellH = 18, ox = 332, oy = 110;
    const out = [];
    for (let r = 0; r < 18; r++) {
      for (let c = 0; c < 8; c++) {
        // Deterministic flicker pattern — seeded by r/c so the SVG is
        // identical on every render but feels alive.
        const lit = ((r * 7 + c * 11) % 13) > 4;
        const fill = lit ? '#ffe28a' : '#0b1530';
        const op = lit ? 0.85 : 1;
        out.push(`<rect x="${ox + c * cellW}" y="${oy + r * cellH + (c%2?2:0)}" width="9" height="11" fill="${fill}" opacity="${op}"/>`);
      }
    }
    return out.join('');
  },

  renderPlayView() {
    const main = document.getElementById('main-content');
    const playerName = escHtml(this.progress?.playerName || 'New Hire');
    main.innerHTML = `
      <div class="play-view">
        <h1 class="sr-only">The 3D office</h1>
        <p class="sr-only">This is a 3D office you walk through. Every lesson and quiz is also on the dashboard, which works with a keyboard and a screen reader.</p>
        <div class="play-canvas-host" id="play-canvas-host" role="group" aria-label="3D view of the Kedash Corp office"></div>
        <button class="play-back-btn" id="play-back-btn">← Dashboard</button>
        <div class="play-tier-badge" id="play-tier-badge">Level: ${this.getCurrentTierLabel()}</div>
        <div class="play-help">WASD or arrows to walk · Shift to run · Q / E turn the view · E next to someone to talk</div>
        <div class="play-badge-hud" id="play-badge-hud" title="Your badge: the floors you may visit">
          <span class="badge-icon">🪪</span>
          <span class="badge-label">F<span id="play-badge-level">1</span></span>
        </div>
        <div class="play-compass" id="play-compass">
          <div class="play-compass-dial">
            <div class="play-compass-arrow" id="play-compass-arrow"></div>
          </div>
          <div class="play-compass-label" id="play-compass-label"></div>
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
        <button class="play-jump-btn" id="play-jump-btn" aria-label="Jump">↑</button>

        <div class="play-intro-overlay" id="play-intro-overlay">
          <div class="intro-card" role="dialog" aria-labelledby="intro-title">
            <div class="intro-eyebrow">DAY 1 · KEDASH CORP HQ</div>
            <h2 id="intro-title">Welcome, <span class="intro-name">${playerName}</span>.</h2>
            <p>You've just been hired. The reception floor is buzzing: this is where everyone at Kedash learns to work with Claude Code.</p>
            <p>Walk around with <strong>WASD</strong> (or the on-screen joystick on mobile). Approach a colleague and press <strong>E</strong> (or tap <strong>Talk</strong>) to learn what they teach. Each colleague will point you to the next.</p>
            <p><strong>Start with Linda</strong> at the reception desk, at the far end of the lobby past the gold K. The compass at the top of the screen always points to your next colleague.</p>
            <p class="intro-unofficial">Unofficial training game, not affiliated with or endorsed by Anthropic. Hands-on tests need a computer, Claude Code and a paid Claude plan or API credit. Quizzes need none of that. More under About on the dashboard.</p>
            <button class="btn-primary intro-btn">Got it, let's go →</button>
          </div>
        </div>

        <div class="play-dialogue" id="play-dialogue" role="region" aria-label="Conversation"></div>
      </div>
    `;
    const tryStart = (attempts = 0) => {
      const host = document.getElementById('play-canvas-host');
      if (!host) return; // player navigated away mid-poll
      if (window.Play && window.Play.start) {
        window.Play.start(host);
      } else if (attempts < 50) {
        setTimeout(() => tryStart(attempts + 1), 100);
      } else {
        host.innerHTML = `
          <div class="play-load-fail">
            <p>The 3D office has not loaded yet. Usually that means a slow connection. Give it a moment, then try again.</p>
            <button class="btn-primary" id="play-retry-btn">Try again</button>
            <button class="btn-secondary" id="play-reload-btn">Reload page</button>
          </div>
        `;
        host.querySelector('#play-retry-btn').addEventListener('click', () => {
          host.innerHTML = '';
          tryStart(0);
        });
        host.querySelector('#play-reload-btn').addEventListener('click', () => {
          window.location.reload();
        });
      }
    };
    tryStart();
  },

  // Single progression ladder: the level label always comes from the PP
  // (totalXP) ladder in engine/scoring.js — no parallel "tier" names.
  getCurrentTierLabel() {
    return window.Scoring ? Scoring.getLevelLabel(this.progress?.totalXP || 0) : 'New Hire';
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
        <div class="brand-logo" aria-hidden="true">🏢</div>
        <div>
          <div class="brand-name">Kedash Corp</div>
          <div class="brand-sub">Claude Code Quest</div>
        </div>
        <button type="button" class="sidebar-close-btn" id="sidebar-close-btn" aria-label="Close menu">×</button>
      </div>

      <div class="sidebar-player" id="sidebar-player-info">
        <div class="player-name">${escHtml(progress.playerName || 'New Hire')}</div>
        <div class="player-level">${level.label}${verifiedNote(progress)}</div>
        <div class="player-xp">${Scoring.formatXP(progress.totalXP)}</div>
        <div class="player-pp-hint">PP = Performance Points. You earn them for lessons, practice and tests, and they raise your level.</div>
        <div class="level-bar">
          <div class="level-fill" style="width:${level.progressToNext}%"></div>
        </div>
        ${level.next ? `<div class="level-next">Next: ${level.next.label}</div>` : '<div class="level-next">Max Level!</div>'}
        ${Progress.getCurrentStreak(progress) > 0 ? `<div class="player-streak" title="Current daily streak"><span class="streak-flame" aria-hidden="true">🔥</span> ${Progress.getCurrentStreak(progress)}-day streak</div>` : ''}
      </div>

      <nav class="sidebar-nav" id="sidebar-nav" aria-label="Pages and chapters">
        <button type="button" class="nav-item" data-nav="dashboard">
          <span class="nav-icon" aria-hidden="true">🏠</span><span>Dashboard</span>
        </button>
        <button type="button" class="nav-item" data-nav="shop">
          <span class="nav-icon" aria-hidden="true">🛍️</span><span>Desk Shop</span>
        </button>
        ${CURRICULUM.filter(ch => !Progress.isSideQuestChapter(ch)).map(navChapter).join('')}
        ${CURRICULUM.some(ch => Progress.isSideQuestChapter(ch)) ? `
          <div class="nav-side-quest-header"><span aria-hidden="true">★</span> Side Quests</div>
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
          <span class="nav-icon" aria-hidden="true">${unlocked ? ch.icon : '🔒'}</span>
          <span class="nav-chapter-title">${ch.title}</span>
          ${unlocked ? '' : '<span class="sr-only">, locked</span>'}
          ${passed ? '<span class="nav-tick" aria-hidden="true">✓</span><span class="sr-only">, passed</span>' : ''}
        </button>`;
    }

    document.getElementById('sidebar-close-btn').addEventListener('click', () => App.closeSidebar());
    document.getElementById('about-btn').addEventListener('click', () => { App.closeSidebar(); App.showAbout(); });
    document.getElementById('reduce-motion-toggle').addEventListener('change', e => {
      App.setReducedMotion(e.target.checked);
      if (!e.target.checked && App.reducedMotion()) {
        e.target.checked = true;
        App.notice('Your computer itself asks for reduced motion, so it stays on here.');
      }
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

    document.getElementById('export-progress-btn').addEventListener('click', () => {
      const json = JSON.stringify(Progress.exportAllData(), null, 2);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const d = new Date();
      const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      a.href = url;
      a.download = `ccq-backup-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });

    const importInput = document.getElementById('import-progress-file');
    document.getElementById('import-progress-btn').addEventListener('click', () => {
      importInput.click();
    });
    importInput.addEventListener('change', () => {
      const file = importInput.files && importInput.files[0];
      importInput.value = '';
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!confirm('Replace current progress with this backup?')) return;
          if (Progress.importAllData(parsed)) {
            window.location.reload();
          } else {
            window.alert('That file isn\'t a Claude Code Quest backup.');
          }
        } catch {
          window.alert('Couldn\'t read that file. It is not a backup of this game.');
        }
      };
      reader.onerror = () => window.alert('Couldn\'t read that file.');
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

  // Confirmation modal for the destructive reset — requires typing RESET
  // so a stray click can't wipe a save; points at Export as the backup.
  showResetModal() {
    const { overlay, close } = this.openModal(`
        <div class="modal-logo" aria-hidden="true">⚠️</div>
        <h2 id="reset-title">Reset all progress?</h2>
        <p id="reset-desc">This wipes <strong>everything</strong>: PP, completed lessons, test results, story progress, purchases. It cannot be undone.</p>
        <p>Want a safety net? Use <strong>Export progress</strong> first to download a backup you can import later.</p>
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
      Progress.reset();
      window.location.reload();
    });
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
    if (el) el.textContent = `Level: ${this.getCurrentTierLabel()}`;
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

function escHtml(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

// ── What a new player must know before starting ────────────────────────────
// Shown in the welcome window and under "About and requirements". Counts and
// reading time come from the curriculum, so they stay right when it changes.
function doorFactsHtml() {
  const lessons = CURRICULUM.flatMap(ch => ch.lessons);
  const words = lessons.reduce((n, l) => n + String(l.content || '').replace(/<[^>]+>/g, ' ').split(/\s+/).length, 0);
  const hours = Math.max(1, Math.round(words / 200 / 60 * 2) / 2);
  return `
    <dl class="door-facts">
      <div><dt>What this is</dt>
        <dd>A story game that teaches you to use Claude Code, a tool that does computer work when you ask it in plain words. You read short lessons, take quizzes and do real tasks.</dd></div>
      <div><dt>Unofficial</dt>
        <dd>This is an <strong>unofficial training game</strong>. It is <strong>not affiliated with or endorsed by Anthropic</strong>. “Claude” and “Claude Code” are Anthropic's names and products.</dd></div>
      <div><dt>What the hands-on tests need</dt>
        <dd>A computer with a terminal (a window where you type commands; Windows, Mac and Linux all have one), Claude Code installed on it, and a <strong>paid Claude plan or API credit</strong>. You pay Anthropic for that, separately from this game. Chapter 1 shows you how to install it.</dd></div>
      <div><dt>On a phone</dt>
        <dd>Lessons and quizzes work. Hands-on tests do not: they need a computer. You can finish by quizzes alone, but then you have not practised with the real tool.</dd></div>
      <div><dt>How long it takes</dt>
        <dd>${CURRICULUM.length} chapters and ${lessons.length} lessons: about ${hours} hours of reading. The hands-on tests come on top. Our estimate is 20 to 40 minutes for each one.</dd></div>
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
  history.replaceState(null, '', location.pathname);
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
