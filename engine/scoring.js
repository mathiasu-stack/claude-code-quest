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

function formatXP(xp) {
  return xp.toLocaleString() + ' PP';
}

window.Scoring = { getLevel, getLevelLabel, formatXP };
