// Points curve 3 (beta, 2026-12-24): a new title every second chapter, and the
// last one that is earned (Director) after chapter 15 or in the final chapter.
//   chapter              1    3     5     7     9     11    13     15     17
//   Quiz, no extras    550  1751  3390  4827  6362  8255  10445  13135  14305
//   Quiz and extras    750  2141  3990  5597  7292  9390  11935  14775  15975
//   verified, extras   950  2795  5170  7375  9740 12580  15985  19785  21465
// (2026-12-25: 55 PP less from chapter 4 on, and the Quiz rounded to 5 PP.)
// (points after that chapter; extras = garden, practice, right first answers,
// pages; without the optional chapter 16.) The points alone would let the last
// row run ahead, so a title also waits for its chapter: 1, 3, 5 ... 15.
// A save made on an older curve keeps its level (levelFloor, engine/progress.js).
// The top title is not bought with points: "VP of AI" is awarded by the ending
// (Maya's ceremony); its `min` only drives the progress bar.
const LEVELS = [
  { min: 0,    label: 'New Hire',         rank: 'Grade 1' },
  { min: 500,  label: 'Junior Associate', rank: 'Grade 2' },
  { min: 2000, label: 'Associate',        rank: 'Grade 3' },
  { min: 3800, label: 'Senior Associate', rank: 'Grade 4' },
  { min: 5400, label: 'Consultant',       rank: 'Grade 5' },
  { min: 7000, label: 'Senior Consultant',rank: 'Grade 6' },
  { min: 9100, label: 'Manager',          rank: 'Grade 7' },
  { min: 11600,label: 'Senior Manager',   rank: 'Grade 8' },
  { min: 13500,label: 'Director',         rank: 'Grade 9' },
  { min: 15500,label: 'VP of AI',         rank: 'Grade 10' },
];

const TOP = LEVELS.length - 1;

// Has the ending been played? (window.Story exists only with the 3D world.)
function finaleSeen() {
  if (window.Story?.sceneSeen) return window.Story.sceneSeen('finale');
  try {
    return (JSON.parse(localStorage.getItem('ccq_story'))?.scenesSeen || []).includes('finale');
  } catch { return false; }
}

// Chapters of the main path passed so far. Title number n (1 = Junior Associate)
// waits for chapter 2n - 1.
const mainPassed = (progress) => (window.CURRICULUM || []).filter(c => !c.sideQuest && window.Progress?.isChapterTestPassed(progress, c)).length;
const titleChapter = (idx) => (idx > 0 && idx < TOP ? 2 * idx - 1 : 0);

// levelFloor: the level a save had reached on the old, lower points curve
// (set once by engine/progress.js), so nobody is demoted.
function getLevel(xp, progress = window.App?.progress) {
  let idx = 0;
  const passed = progress?.testResults && window.CURRICULUM?.length ? mainPassed(progress) : Infinity;
  for (let i = 0; i < TOP; i++) if (xp >= LEVELS[i].min && passed >= titleChapter(i)) idx = i;
  idx = Math.max(idx, Math.min(TOP, progress?.levelFloor || 0));
  if (finaleSeen()) idx = TOP;
  const current = LEVELS[idx];
  const next = LEVELS[idx + 1] || null;
  // The next title waits for this chapter (0 = only for points).
  const nextChapter = next && passed < titleChapter(idx + 1) ? titleChapter(idx + 1) : 0;
  const progressToNext = next
    ? Math.max(0, Math.min(100, Math.round(((xp - current.min) / (next.min - current.min)) * 100)))
    : 100;
  return { ...current, next, nextChapter, progressToNext: nextChapter ? Math.min(90, progressToNext) : progressToNext };
}

function getLevelLabel(xp) {
  return getLevel(xp).label;
}

// Place on the ladder: 0 (New Hire) to 9 (VP of AI).
function getLevelIndex(xp, progress = window.App?.progress) {
  const { label } = getLevel(xp, progress);
  return LEVELS.findIndex(l => l.label === label);
}

// The title as other people see it. The optional chapter 16 adds a suffix.
function getTitle(progress = window.App?.progress) {
  const label = getLevel(progress?.totalXP || 0, progress).label;
  const side = (window.CURRICULUM || []).find(c => c.sideQuest);
  return side && window.Progress?.isChapterTestPassed(progress, side) ? `${label}, Remote Ops` : label;
}

// How sure is this title? "verified" only when every chapter the player passed
// has a verified run AND those chapters (plus the lessons done so far) explain
// the level. The top title needs every main chapter verified. A number or a
// scene flag typed into the save never gives more than "self-reported".
function getTitleProof(progress = window.App?.progress) {
  const P = window.Progress, chapters = window.CURRICULUM || [];
  const title = getLevel(progress?.totalXP || 0, progress).label;
  const idx = LEVELS.findIndex(l => l.label === title);
  const proofs = progress && P ? chapters.map(c => [c, P.chapterProof(c, progress)]) : [];
  const passed = proofs.filter(([, k]) => k !== 'none');
  const verified = passed.filter(([, k]) => k === 'verified').length;
  const lessonPP = (c, all) => (c.lessons || []).reduce((n, l) => n + (all || progress.completedLessons.includes(l.id) ? (l.xpReward || 0) + 5 : 0), 0);
  let backed = 0;
  for (const [c, k] of proofs) {
    if (k === 'verified') backed += lessonPP(c, true) + (c.practicalTest?.xpReward || 0) + (c.xpReward || 0);
    else if (!c.sideQuest) { backed += lessonPP(c, false); break; }
  }
  const allMain = proofs.length > 0 && proofs.every(([c, k]) => c.sideQuest || k === 'verified');
  let kind = 'self-reported';
  if (idx === 0 && !passed.length) kind = 'none';
  else if (passed.length && verified === passed.length && (idx === TOP ? allMain : backed >= LEVELS[idx].min)) kind = 'verified';
  const done = `${passed.length} ${passed.length === 1 ? 'chapter' : 'chapters'} passed.`;
  const note = kind === 'none' ? ''
    : kind === 'verified' ? 'The game ran Claude Code on your computer and checked every chapter you passed.'
    : verified ? `${done} The game checked ${verified} of your runs itself.`
    : passed.some(([, k]) => k !== 'quiz') ? `${done} Self-reported: the answers were pasted, so the game did not see the runs.`
    : passed.length ? `${done} Passed with the Quiz.` : '';
  return { title, kind, label: kind === 'none' ? title : `${title} (${kind})`, note, verified, passed: passed.length };
}

// How the passed chapters were passed, said plainly wherever the game sums up what
// the player achieved (dashboard, promotion, title card). The Quiz is never
// counted as practice, and a pasted run never as one the game saw.
function getPassSummary(progress = window.App?.progress) {
  const P = window.Progress;
  const all = progress && P ? (window.CURRICULUM || []).map(c => P.chapterProof(c, progress)).filter(k => k !== 'none') : [];
  const n = (...kinds) => all.filter(k => kinds.includes(k)).length;
  const verified = n('verified'), pasted = n('self-reported', 'unchecked'), quiz = n('quiz');
  const parts = [verified && `${verified} with a run the game checked`, pasted && `${pasted} with a run you pasted`, quiz && `${quiz} by Quiz only`].filter(Boolean);
  const text = !all.length ? '' : `${all.length === 1 ? 'Chapter' : 'Chapters'} passed: ${parts.join(', ')}.`;
  return { passed: all.length, verified, pasted, quiz, text, quizOnly: all.length > 0 && quiz === all.length };
}

// The Playbook board in the lobby, in the words the board itself uses: a square is
// filled by a passed hands-on test. The final chapter has no square, so a player can
// have one more pasted run than squares; the sentence says so.
function getPlaybookSummary(progress = window.App?.progress) {
  const P = window.Progress;
  const squares = (window.CURRICULUM || []).filter(c => !c.capstone);
  const filled = progress && P ? squares.filter(c => P.playbookPieceState(progress, c.id) !== 'none').length : 0;
  const last = (window.CURRICULUM || []).find(c => c.capstone);
  const extra = last && progress && P && !['none', 'quiz'].includes(P.chapterProof(last, progress)) ? ' The final chapter has no square.' : '';
  return { filled, all: squares.length, text: `Playbook board: ${filled} of ${squares.length} squares filled by hands-on tests.${extra}` };
}

function formatXP(xp) {
  return xp.toLocaleString() + ' PP';
}

window.Scoring = { LEVELS, finaleSeen, getLevel, getLevelLabel, getLevelIndex, getTitle, getTitleProof, getPassSummary, getPlaybookSummary, formatXP };
