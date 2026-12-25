// landing.js: the title page (window.Landing), drawn before the rest of the game
// is here. index.html runs this right after <main>, with only the icons loaded;
// app.js takes the page over once it is ready (App.renderLanding) and does not
// draw it again. Buttons pressed before that are remembered and pressed then.
//
//   Landing.early()                  draw it now, from the saved progress
//   Landing.render(progress, level)  draw it, or keep what is there if it is right
//   Landing.ready({ play, dashboard, about, film, undo })   what the buttons do
//   Landing.keptSave()               is there an older save worth bringing back?
window.Landing = (() => {
  const LEVEL_KEY = 'ccq_landing_level';   // the title needs every chapter to work out: kept from last time
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const IDS = { play: 'landing-play-btn', dashboard: 'landing-dashboard-btn', about: 'landing-about-btn', film: 'landing-film-btn', undo: 'landing-undo-btn' };
  let shown = '', actions = null, waiting = null;

  // The copy that a reset or an import made first (COPY_KEY in app.js). After it was
  // brought back, the copy is the empty save it replaced: nothing to offer then.
  function keptSave() {
    try {
      const old = JSON.parse(JSON.parse(localStorage.getItem('ccqbackup')).data.keys.ccq_progress);
      return old.totalXP > 0 || old.completedLessons?.length > 0;
    } catch { return false; }
  }

  // Seen once, or a save from before there was one: then it can be watched again.
  function filmSeen() {
    try { return localStorage.getItem('ccq_film_seen') === '1' || localStorage.getItem('ccq_play_intro_seen') === '1'; } catch { return false; }
  }

  function content(progress, level) {
    const name = progress?.playerName;
    const returning = (progress?.totalXP || 0) > 0 || (progress?.completedLessons?.length || 0) > 0;
    const line = returning
      ? `Welcome back, <strong>${esc(name || 'New Hire')}</strong>. Kedash Corp will see you now.`
      : name
        ? `Welcome, <strong>${esc(name)}</strong>. Your first day at Kedash Corp begins now.`
        : 'Welcome. Your first day at Kedash Corp begins now.';
    return `
          <div class="landing-brand">${Icons.wordmark()}</div>
          <div class="landing-subtitle">Training Programme</div>
          <h1 class="landing-title">Claude Code<br>Quest</h1>
          <p class="landing-flavor">${line}</p>
          <div class="landing-actions">
            <button class="landing-play-btn" id="landing-play-btn">
              <span class="landing-play-icon" aria-hidden="true">${Icons.svg('play')}</span>
              <span class="landing-play-label">${returning ? 'CONTINUE' : 'BEGIN TRAINING'}</span>
            </button>
            <button class="landing-secondary-btn" id="landing-dashboard-btn">
              View dashboard
            </button>
            ${filmSeen() ? '<button class="landing-secondary-btn" id="landing-film-btn">Watch the intro</button>' : ''}
          </div>
          ${keptSave() ? '<p class="landing-undo"><span>The game kept a copy of your old save. </span><button type="button" class="landing-about-btn" id="landing-undo-btn">Bring back my old save</button></p>' : ''}
          <p class="landing-unofficial">Unofficial training game. Not affiliated with or endorsed by Anthropic.
            <button type="button" class="landing-about-btn" id="landing-about-btn">About and what you need</button></p>
          ${returning ? `
            <div class="landing-stats">
              <span>Level: <strong>${esc(level || '…')}</strong></span>
              <span>·</span>
              <span><strong>${Number(progress.totalXP) || 0}</strong> PP</span>
              <span>·</span>
              <span>Day-<strong>${Number(progress.currentStreak) || 1}</strong> streak</span>
            </div>` : ''}`;
  }

  function render(progress, level) {
    if (level) try { localStorage.setItem(LEVEL_KEY, level); } catch { /* not kept: "…" next time */ }
    const main = document.getElementById('main-content');
    // As in renderLanding of old: the menu stays away from the front door.
    document.getElementById('sidebar')?.classList.add('hidden-on-landing');
    document.body.classList.add('on-landing');
    const html = content(progress, level);
    let box = main.querySelector('.landing-view .landing-content');
    if (box && html === shown) return;
    if (!box) {
      main.innerHTML = `
      <div class="landing-view">
        <div class="landing-art" aria-hidden="true">
          <img class="landing-room" src="ui/title/lobby.webp" srcset="ui/title/lobby-900.webp 900w, ui/title/lobby.webp 1344w" sizes="100vw" alt="" width="1344" height="768">
          <img class="landing-cast" src="ui/title/cast.webp" srcset="ui/title/cast-1000.webp 1000w, ui/title/cast.webp 1500w" sizes="(max-width: 768px) and (orientation: portrait) 100vw, min(60vw, 158vh)" alt="" width="1500" height="840">
          <div class="landing-shade"></div>
        </div>
        <div class="landing-content"></div>
      </div>`;
      box = main.querySelector('.landing-content');
      box.addEventListener('click', (e) => {
        const id = e.target.closest?.('button')?.id;
        const what = Object.keys(IDS).find((k) => IDS[k] === id);
        if (!what) return;
        if (actions) { actions[what](); return; }
        waiting = what;
        document.getElementById(id).setAttribute('aria-busy', 'true');
      });
    }
    box.innerHTML = html;
    shown = html;
  }

  function early() {
    if (location.hash.startsWith('#/')) return;     // another page: app.js draws it
    try { if (sessionStorage.getItem('ccq_play_live') === '1') return; } catch { /* no session kept */ }
    let progress = null, level = '';
    try {
      progress = JSON.parse(localStorage.getItem('ccq_progress'));
      level = localStorage.getItem(LEVEL_KEY) || '';
    } catch { /* unreadable: app.js deals with it */ }
    try { render(progress, level); } catch (e) { console.warn('[landing] early drawing skipped:', e); }
  }

  function ready(todo) {
    actions = todo;
    const first = waiting;
    waiting = null;
    if (!first) return;
    document.getElementById(IDS[first])?.removeAttribute('aria-busy');
    actions[first]();
  }

  return { early, render, ready, keptSave };
})();
