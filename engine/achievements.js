const ACHIEVEMENTS = [
  { id: 'first-lesson', icon: '🌱', label: 'First Day on the Job', description: 'Complete your first lesson.' },
  { id: 'quiz-ace', icon: '🎯', label: 'Quick Study', description: 'Get a knowledge check right on the first try.' },
  { id: 'first-test-pass', icon: '🏅', label: 'Probation Cleared', description: 'Pass your first chapter test.' },
  { id: 'first-try', icon: '⚡', label: 'Nailed It', description: 'Pass a Hands-on test on your first try.' },
  { id: 'quiz-first', icon: '📝', label: 'Read the Question', description: 'Pass a chapter Quiz on your first try.' },
  { id: 'perfectionist', icon: '💎', label: 'Perfectionist', description: 'Score 100% on a chapter test.' },
  { id: 'chapter-clear', icon: '📚', label: 'Chapter complete', description: 'Finish all lessons and the test of a chapter.' },
  { id: 'practice-chapter', icon: '⌨️', label: 'Hands on the Keys', description: 'Do every practice of one chapter in the simulated terminal.' },
  { id: 'verified-run', icon: '🛡️', label: 'Seen to Work', description: 'Pass a Hands-on test that the game ran itself.' },
  { id: 'garden-5', icon: '🌷', label: 'Green Thumb', description: 'Do five jobs in the Prompt Garden.' },
  { id: 'garden-17', icon: '🌳', label: 'Head Gardener', description: 'Do all 17 jobs in the Prompt Garden.' },
  { id: 'own-desk', icon: '🪴', label: 'Settled In', description: 'Buy five things from the Desk Shop.' },
  { id: 'case-file', icon: '🗂️', label: 'Case Closed', description: 'Find and read all nine pages of the case file.' },
  { id: 'side-quest', icon: '🌙', label: 'Night Shift', description: 'Pass the optional chapter, Remote & Headless Claude Code.' },
  { id: 'graduated', icon: '🎓', label: 'All the Way Through', description: 'Pass every chapter of the main course, by Quiz or Hands-on test.' },
  // No longer given (beta, 2026-12-24): a course of a few hours should not ask for
  // 30 days in a row. Whoever has one keeps it.
  { id: 'streak-3', retired: true, icon: '🔥', label: 'Warming Up', description: '3-day learning streak.' },
  { id: 'streak-7', retired: true, icon: '🔥', label: 'On a Roll', description: '7-day learning streak.' },
  { id: 'streak-30', retired: true, icon: '🌋', label: 'Unstoppable', description: '30-day learning streak.' },
];

const ACHIEVEMENT_BY_ID = ACHIEVEMENTS.reduce((m, a) => { m[a.id] = a; return m; }, {});

function unlock(progress, id) {
  if (Progress.hasAchievement(progress, id)) return progress;
  const next = Progress.unlockAchievement(progress, id);
  showAchievementToast(ACHIEVEMENT_BY_ID[id]);
  return next;
}

// Everything that can be read from the save itself: for things done outside a
// lesson or a test (garden, practice, pages, shop), and again after those.
// quiet: no message, for what an older save already had.
function sweep(progress, { quiet = false } = {}) {
  const all = window.CURRICULUM || [], paid = progress.practicePaid || [], P = Progress;
  const passed = (ch) => P.isChapterTestPassed(progress, ch);
  const garden = P.gardenJobsDone(progress);
  const main = all.filter(ch => !ch.sideQuest), side = all.filter(ch => ch.sideQuest);
  const earned = {
    'practice-chapter': all.some(ch => { const l = ch.lessons.filter(x => window.PRACTICE?.[x.id]); return l.length > 0 && l.every(x => paid.includes(x.id)); }),
    'verified-run': P.verifiedCount(progress) > 0,
    'garden-5': garden >= 5,
    'garden-17': garden >= 17,
    'own-desk': P.ownedItemIds(progress).length >= 5,
    'case-file': P.caseFileCount(progress) >= P.CASE_FILE_TOTAL,
    'side-quest': side.length > 0 && side.every(passed),
    graduated: main.length > 0 && main.every(passed),
  };
  for (const [id, ok] of Object.entries(earned)) {
    if (!ok || P.hasAchievement(progress, id)) continue;
    progress = quiet ? P.unlockAchievement(progress, id) : unlock(progress, id);
  }
  return progress;
}

function checkAfterLesson(progress, ch, lesson) {
  if (progress.completedLessons.length >= 1) {
    progress = unlock(progress, 'first-lesson');
  }
  // chapter-clear: all lessons of this chapter complete AND its test passed
  const allLessonsDone = ch.lessons.every(l => Progress.isLessonComplete(progress, l.id));
  if (allLessonsDone && Progress.isChapterTestPassed(progress, ch)) {
    progress = unlock(progress, 'chapter-clear');
  }
  return sweep(progress);
}

function checkAfterTest(progress, ch, test, result, attemptsBefore, wasAlreadyPassed) {
  if (!result.passed) return progress;

  if (!wasAlreadyPassed) {
    progress = unlock(progress, 'first-test-pass');
  }
  if (attemptsBefore === 0 && !wasAlreadyPassed) {
    progress = unlock(progress, test.id === ch.theoreticalTest?.id ? 'quiz-first' : 'first-try');
  }
  if (result.score === 100) {
    progress = unlock(progress, 'perfectionist');
  }

  // chapter-clear: all lessons done AND this test now passed
  const allLessonsDone = ch.lessons.every(l => Progress.isLessonComplete(progress, l.id));
  if (allLessonsDone && Progress.isTestPassed(progress, test.id)) {
    progress = unlock(progress, 'chapter-clear');
  }

  return sweep(progress);
}

// A new day. (It used to give the streak trophies.)
function checkAfterActivity(progress) {
  return sweep(progress, { quiet: true });
}

function checkAfterKnowledgeCheck(progress) {
  return unlock(progress, 'quiz-ace');
}

// Two at once wait for each other: they used to lie on top of one another.
let _toastFree = 0;
function showAchievementToast(achievement) {
  if (!achievement) return;
  const wait = Math.max(0, _toastFree - Date.now());
  _toastFree = Date.now() + wait + 4700;
  if (wait) setTimeout(() => drawAchievementToast(achievement), wait);
  else drawAchievementToast(achievement);
}

function drawAchievementToast(achievement) {
  const toast = document.createElement('div');
  toast.className = 'achievement-toast';
  toast.innerHTML = `
    <div class="ach-toast-icon">${window.Icons.trophy(achievement.id)}</div>
    <div class="ach-toast-body">
      <div class="ach-toast-eyebrow">Achievement unlocked</div>
      <div class="ach-toast-label">${achievement.label}</div>
      <div class="ach-toast-desc">${achievement.description}</div>
    </div>
  `;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add('visible'), 80);
  setTimeout(() => {
    toast.classList.remove('visible');
    setTimeout(() => toast.remove(), 400);
  }, 4200);
  // Audio chime — uses the Play module's SFX bridge if loaded.
  try { window.PlayAudio?.achievement?.(); } catch {}
}

window.Achievements = {
  ALL: ACHIEVEMENTS,
  // What a trophy cabinet shows: a retired one only for whoever earned it.
  shown: progress => ACHIEVEMENTS.filter(a => !a.retired || Progress.hasAchievement(progress, a.id)),
  sweep,
  byId: id => ACHIEVEMENT_BY_ID[id],
  checkAfterLesson,
  checkAfterTest,
  checkAfterActivity,
  checkAfterKnowledgeCheck,
};
