function renderDashboard() {
  const progress = window.App.progress;
  const main = document.getElementById('main-content');

  // How much of the main course is done, counted in lessons and chapter tests.
  // (Points are no measure for that: they also come from extras.) The optional
  // side quest is left out, so everyone can reach 100%.
  const mainChapters = CURRICULUM.filter(ch => !Progress.isSideQuestChapter(ch));
  const stepsTotal = mainChapters.reduce((n, ch) => n + ch.lessons.length + 1, 0);
  const stepsDone = mainChapters.reduce((n, ch) => n
    + ch.lessons.filter(l => Progress.isLessonComplete(progress, l.id)).length
    + (Progress.isChapterTestPassed(progress, ch) ? 1 : 0), 0);

  const earned = progress.totalXP;
  const pct = Math.floor((stepsDone / stepsTotal) * 100);
  const level = Scoring.getLevel(earned);

  // Story banner: once the Kedash Protocol has started (tier >= 1, i.e.
  // ch01's test passed), nudge 2D-first players toward the office where
  // the narrative actually plays out. window.Story is only present when
  // the 3D bundle has loaded; fall back to the tier-1 derivation.
  const storyTier = window.Story?.getTier?.() ?? (Progress.isTestCleared(progress, 'ch01-test') ? 1 : 0);

  main.innerHTML = `
    <div class="dashboard">
      <div class="dashboard-header">
        <div class="welcome-block">
          <span class="welcome-eyebrow">Welcome back,</span>
          <h1 class="welcome-name">${escapeHtml(progress.playerName || 'New Hire')}</h1>
          <span class="welcome-title">${level.label} · ${level.rank}</span>
          ${verifiedLine(progress)}
        </div>
        <div class="xp-summary">
          <div class="xp-big">${Scoring.formatXP(earned)}</div>
          <div class="xp-label">Performance Points (PP)</div>
          <div class="xp-progress-bar" aria-hidden="true">
            <div class="xp-progress-fill" style="width:${pct}%"></div>
          </div>
          <div class="xp-sub">${pct}% of the course done</div>
        </div>
      </div>

      <div class="play-cta-row">
        <button class="btn-primary play-cta-btn" id="play-cta-btn"><span aria-hidden="true">🎮</span> Play in 3D</button>
        <span class="play-cta-sub">Walk around the office, meet your colleagues, learn lessons in person.</span>
      </div>

      ${storyTier >= 1 ? `
      <div class="story-banner">
        <span class="story-banner-text">🏢 Something is off at Kedash Corp. Your colleagues are choosing their words carefully…</span>
        <button class="story-banner-btn" id="story-banner-btn">Continue in the office ▸</button>
      </div>` : ''}

      ${renderTrophyCabinet(progress)}

      <h2 class="section-title">Training Curriculum</h2>
      <div class="chapter-grid" role="list">
        ${CURRICULUM.filter(ch => !Progress.isSideQuestChapter(ch))
          .map(ch => renderChapterCard(ch, progress)).join('')}
      </div>

      ${CURRICULUM.some(ch => Progress.isSideQuestChapter(ch)) ? `
        <h2 class="section-title side-quest-title">
          <span class="side-quest-icon" aria-hidden="true">★</span> Side Quests
          <span class="side-quest-tag">Specialist track · opens the final chapter</span>
        </h2>
        <div class="chapter-grid side-quest-grid" role="list">
          ${CURRICULUM.filter(ch => Progress.isSideQuestChapter(ch))
            .map(ch => renderChapterCard(ch, progress)).join('')}
        </div>` : ''}
    </div>
    <!-- Fallback FAB: fixed-position so it's reachable even if any
         layout/cascade issue (Firefox Android) hides the inline CTA. -->
    <button class="play-fab" id="play-fab-btn" aria-label="Play in 3D">
      <span class="play-fab-icon">🎮</span><span class="play-fab-text">Play 3D</span>
    </button>
  `;

  // The button in each card covers the whole card (.card-open in style.css), so
  // a click anywhere and the keyboard both end here.
  main.querySelectorAll('.chapter-card').forEach(card => {
    card.addEventListener('click', () => {
      const chId = card.dataset.chapter;
      if (card.classList.contains('locked')) {
        window.App.notice(lockReason(CURRICULUM.find(c => c.id === chId)));
        return;
      }
      window.App.navigate('chapter', { chapterId: chId });
    });
  });

  const playBtn = document.getElementById('play-cta-btn');
  if (playBtn) playBtn.addEventListener('click', () => window.App.navigate('play'));
  const fabBtn = document.getElementById('play-fab-btn');
  if (fabBtn) fabBtn.addEventListener('click', () => window.App.navigate('play'));
  const trophyPlayBtn = document.getElementById('trophy-play-btn');
  if (trophyPlayBtn) trophyPlayBtn.addEventListener('click', () => window.App.navigate('play'));
  const storyBannerBtn = document.getElementById('story-banner-btn');
  if (storyBannerBtn) storyBannerBtn.addEventListener('click', () => window.App.navigate('play'));
}

// Why a chapter is locked: chapters open in curriculum order.
function lockReason(ch) {
  const prev = CURRICULUM[CURRICULUM.indexOf(ch) - 1];
  return prev ? `To open it, pass “${prev.title}” first.` : 'It is not open yet.';
}

// How a chapter was passed, from engine/progress.js: 'verified' (the game itself
// ran Claude Code and signed the result), 'unchecked' (signed, but this copy
// cannot check it), 'self-reported', 'quiz' or 'none'. '' when that API is missing.
function chapterProof(progress, ch) {
  return typeof Progress.chapterProof === 'function' ? Progress.chapterProof(ch, progress) : '';
}

function verifiedSummary(progress) {
  const proofs = CURRICULUM.map(ch => chapterProof(progress, ch)).filter(p => p && p !== 'none');
  return proofs.length ? { passed: proofs.length, verified: proofs.filter(p => p === 'verified').length,
    handsOn: proofs.filter(p => p !== 'quiz').length } : null;
}

// Says what the player did. Never a "0 of N": that read as an accusation right
// after a real run (new-player playtest, 2026-12-22).
function verifiedLine(progress) {
  const v = verifiedSummary(progress);
  if (!v?.handsOn) return '';
  const done = `You passed ${v.handsOn} ${v.handsOn === 1 ? 'hands-on test' : 'hands-on tests'} with the real Claude Code.`;
  return `<div class="welcome-verified">${done}${v.verified ? ` The game checked ${v.verified === v.handsOn ? (v.verified === 1 ? 'it' : 'them all') : v.verified} itself.` : ''}</div>`;
}

const PROOF_BADGES = {
  verified: ['Hands-on test · checked by the game', 'The game ran Claude Code itself and read the answer.'],
  unchecked: ['Hands-on test · checked on another computer', 'The game checked this run on the computer where you did it.'],
  'self-reported': ['Hands-on test · self-reported', 'You ran Claude Code yourself and pasted its answer.'],
  quiz: ['Quiz', 'You passed this chapter with the Quiz.'],
};

function verifiedBadge(progress, ch) {
  const proof = chapterProof(progress, ch);
  const badge = PROOF_BADGES[proof];
  return badge ? `<span class="badge ${proof === 'verified' ? 'badge-verified' : 'badge-self'}" title="${badge[1]}">${badge[0]}</span>` : '';
}

// The parts always add up to pp.total.
function pointsLine(pp) {
  return [[pp.lessons, 'lessons'], [pp.practice, 'practice'], [pp.checks, 'right first answers'], [pp.test, 'chapter test']]
    .filter(([n]) => n).map(([n, what]) => `${n} ${what}`).join(' + ');
}

function renderChapterCard(ch, progress) {
  const unlocked = Progress.isChapterUnlocked(progress, ch.id);
  // Either test passes the chapter: the Quiz or the Hands-on test.
  const testPassed = Progress.isChapterTestPassed(progress, ch);
  const completedLessons = ch.lessons.filter(l => Progress.isLessonComplete(progress, l.id)).length;
  const totalLessons = ch.lessons.length;
  const lessonPct = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  const pp = Progress.chapterPoints(ch);

  let statusBadge = '';
  if (!unlocked) {
    statusBadge = `<span class="badge badge-locked"><span aria-hidden="true">🔒</span> Locked</span>
      <div class="card-lock-reason">${lockReason(ch)}</div>`;
  } else if (testPassed) {
    statusBadge = '<span class="badge badge-complete"><span aria-hidden="true">✓</span> Complete</span> ' + verifiedBadge(progress, ch);
  } else if (completedLessons > 0) {
    statusBadge = '<span class="badge badge-progress">In Progress</span>';
  } else {
    statusBadge = '<span class="badge badge-available">Available</span>';
  }

  const sideQuest = Progress.isSideQuestChapter(ch);
  return `
    <div class="chapter-card ${unlocked ? 'unlocked' : 'locked'} ${testPassed ? 'completed' : ''} ${sideQuest ? 'is-side-quest' : ''}" data-chapter="${ch.id}" role="listitem">
      <div class="card-icon" aria-hidden="true">${ch.icon}</div>
      <div class="card-body">
        ${sideQuest ? '<div class="card-side-quest-tag"><span aria-hidden="true">★</span> Side Quest</div>' : ''}
        <div class="card-eyebrow">${ch.subtitle}</div>
        <h3 class="card-title"><button type="button" class="card-open" aria-describedby="card-status-${ch.id}" ${unlocked ? '' : 'aria-disabled="true"'}>${ch.title}</button></h3>
        <div class="card-meta">
          <span>${totalLessons} lessons</span>
          <span>${pp.total} PP in total</span>
        </div>
        <div class="card-points">${pointsLine(pp)}</div>
        ${unlocked ? `
          <div class="card-progress">
            <div class="progress-bar" aria-hidden="true">
              <div class="progress-fill" style="width:${lessonPct}%"></div>
            </div>
            <span class="progress-label">${completedLessons}/${totalLessons} lessons</span>
          </div>
        ` : ''}
        <div id="card-status-${ch.id}">${statusBadge}</div>
      </div>
    </div>
  `;
}

function renderChapterView(chapterId) {
  const ch = CURRICULUM.find(c => c.id === chapterId);
  if (!ch) return;
  const progress = window.App.progress;
  const main = document.getElementById('main-content');
  const unlocked = Progress.isChapterUnlocked(progress, ch.id);
  if (!unlocked) { renderDashboard(); return; }

  const testPassed = Progress.isChapterTestPassed(progress, ch);
  const allLessonsDone = ch.lessons.every(l => Progress.isLessonComplete(progress, l.id));
  const testLocked = !allLessonsDone && !testPassed;
  const pp = Progress.chapterPoints(ch);

  main.innerHTML = `
    <div class="chapter-view">
      <button class="back-btn" id="back-to-dashboard">← Back to Dashboard</button>
      <div class="chapter-header">
        <span class="chapter-icon" aria-hidden="true">${ch.icon}</span>
        <div>
          <div class="chapter-eyebrow">${ch.subtitle}</div>
          <h1 class="chapter-title">${ch.title}</h1>
        </div>
      </div>
      <p class="chapter-points">You can earn <strong>${pp.total} PP</strong> here: ${pointsLine(pp)}. PP are Performance Points; they raise your level. The garden job in the 3D office gives a few extra.</p>

      <h2 class="sr-only">Lessons and chapter test</h2>
      <div class="lesson-list">
        ${ch.lessons.map((l, idx) => {
          const done = Progress.isLessonComplete(progress, l.id);
          return `
            <button type="button" class="lesson-item ${done ? 'done' : ''}" data-lesson="${l.id}" data-chapter="${ch.id}">
              <span class="lesson-num"><span class="sr-only">Lesson </span>${idx + 1}</span>
              <span class="lesson-title">${l.title}</span>
              <span class="lesson-xp">+${l.xpReward} PP</span>
              ${done ? '<span class="lesson-check"><span aria-hidden="true">✓</span><span class="sr-only">done</span></span>' : ''}
            </button>
          `;
        }).join('')}
        <button type="button" class="lesson-item test-item ${testLocked ? 'disabled' : ''} ${testPassed ? 'done' : ''}" id="open-test" ${testLocked ? 'aria-disabled="true"' : ''}>
          <span class="lesson-num" aria-hidden="true">★</span>
          <span class="lesson-title">Chapter test: Quiz or Hands-on test</span>
          <span class="lesson-xp">${testPassed ? '' : '+'}${pp.test} PP</span>
          ${testPassed ? '<span class="lesson-check"><span aria-hidden="true">✓</span> Passed</span>' : (testLocked ? '<span class="lesson-locked-note">Complete lessons first</span>' : '')}
        </button>
        ${testPassed ? verifiedBadge(progress, ch) : ''}
      </div>
    </div>
  `;

  document.getElementById('back-to-dashboard').addEventListener('click', () => {
    window.App.navigate('dashboard');
  });

  main.querySelectorAll('.lesson-item[data-lesson]').forEach(el => {
    el.addEventListener('click', () => {
      window.App.navigate('lesson', { chapterId: ch.id, lessonId: el.dataset.lesson });
    });
  });

  // A locked test still answers: navigate() says which lessons are left.
  document.getElementById('open-test').addEventListener('click', () => {
    window.App.navigate('test', { chapterId: ch.id });
  });
}

function renderTrophyCabinet(progress) {
  if (!window.Achievements) return '';
  const all = Achievements.ALL;
  const unlockedSet = new Set(progress.unlockedAchievements || []);
  const unlockedCount = all.filter(a => unlockedSet.has(a.id)).length;
  const streak = Progress.getCurrentStreak(progress);

  return `
    <section class="trophy-cabinet" aria-labelledby="trophy-title">
      <div class="trophy-header">
        <h2 class="trophy-title" id="trophy-title">Trophy Cabinet</h2>
        <div class="trophy-meta">
          <button class="btn-primary trophy-play-btn" id="trophy-play-btn"><span aria-hidden="true">🎮</span> Play in 3D</button>
          <span class="trophy-count">${unlockedCount} / ${all.length} unlocked</span>
          ${streak > 0 ? `<span class="trophy-streak"><span aria-hidden="true">🔥</span> ${streak}-day streak</span>` : ''}
        </div>
      </div>
      <div class="trophy-grid" role="list">
        ${all.map(a => {
          const got = unlockedSet.has(a.id);
          return `
            <div class="trophy ${got ? 'trophy-got' : 'trophy-locked'}" role="listitem">
              <div class="trophy-icon" aria-hidden="true">${got ? a.icon : '🔒'}</div>
              <div class="trophy-label">${a.label}<span class="sr-only">${got ? ', unlocked' : ', not unlocked yet'}</span></div>
              <div class="trophy-desc">${a.description}</div>
            </div>
          `;
        }).join('')}
      </div>
    </section>
  `;
}

function escapeHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

window.Dashboard = { renderDashboard, renderChapterView, lockReason, verifiedSummary };
