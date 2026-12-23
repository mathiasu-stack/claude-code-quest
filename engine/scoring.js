// Points curve (2026-12-22, owner): the main path of chapters 1-16 gives about
// 20,300 PP. The top title is not bought with points: "VP of AI" is awarded by
// the ending (Maya's ceremony); its `min` only drives the progress bar.
const LEVELS = [
  { min: 0,    label: 'New Hire',         rank: 'Grade 1' },
  { min: 300,  label: 'Junior Associate', rank: 'Grade 2' },
  { min: 800,  label: 'Associate',        rank: 'Grade 3' },
  { min: 1500, label: 'Senior Associate', rank: 'Grade 4' },
  { min: 2500, label: 'Consultant',       rank: 'Grade 5' },
  { min: 4500, label: 'Senior Consultant',rank: 'Grade 6' },
  { min: 7000, label: 'Manager',          rank: 'Grade 7' },
  { min: 10000,label: 'Senior Manager',   rank: 'Grade 8' },
  { min: 14000,label: 'Director',         rank: 'Grade 9' },
  { min: 21000,label: 'VP of AI',         rank: 'Grade 10' },
];

const TOP = LEVELS.length - 1;

// Has the ending been played? (window.Story exists only with the 3D world.)
function finaleSeen() {
  if (window.Story?.sceneSeen) return window.Story.sceneSeen('finale');
  try {
    return (JSON.parse(localStorage.getItem('ccq_story'))?.scenesSeen || []).includes('finale');
  } catch { return false; }
}

// levelFloor: the level a save had reached on the old, lower points curve
// (set once by engine/progress.js), so nobody is demoted.
function getLevel(xp, progress = window.App?.progress) {
  let idx = 0;
  for (let i = 0; i < TOP; i++) if (xp >= LEVELS[i].min) idx = i;
  idx = Math.max(idx, Math.min(TOP, progress?.levelFloor || 0));
  if (finaleSeen()) idx = TOP;
  const current = LEVELS[idx];
  const next = LEVELS[idx + 1] || null;
  const progressToNext = next
    ? Math.max(0, Math.min(100, Math.round(((xp - current.min) / (next.min - current.min)) * 100)))
    : 100;
  return { ...current, next, progressToNext };
}

function getLevelLabel(xp) {
  return getLevel(xp).label;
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
    : passed.some(([, k]) => k !== 'quiz') ? `${done} Self-reported: you ran Claude Code yourself and pasted what it said.`
    : passed.length ? `${done} Passed with the Quiz.` : '';
  return { title, kind, label: kind === 'none' ? title : `${title} (${kind})`, note, verified, passed: passed.length };
}

function formatXP(xp) {
  return xp.toLocaleString() + ' PP';
}

window.Scoring = { getLevel, getLevelLabel, getTitleProof, formatXP };
