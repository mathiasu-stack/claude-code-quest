const STORAGE_KEY = 'ccq_progress';

// Bump when the save shape changes, and add a migration step in
// loadProgress — existing players' saves must never be silently
// reinterpreted under a new shape.
const SCHEMA_VERSION = 1;

const DEFAULT_PROGRESS = {
  schemaVersion: SCHEMA_VERSION,
  playerName: '',
  // 'hero' | 'heroine': chosen once in the welcome window, never changed.
  // Empty on older saves: the player is asked when they next start.
  playerCharacter: '',
  totalXP: 0,
  completedLessons: [],
  testResults: {},
  unlockedChapters: ['ch01'],
  unlockedAchievements: [],
  lastActiveDate: null,
  currentStreak: 0,
  longestStreak: 0,
  knowledgeChecks: {},
  // Per-test compliance verification codes (nonces). Keyed by practical-test
  // id, e.g. { 'ch01-test': 'KDQ-7F3A' }. Generated when the test view opens,
  // checked by the `nonce` criteria type, rotated (cleared) on pass.
  testNonces: {},
  // Corporate badge: the highest floor the player has access to. Each
  // floor holds 4 chapters; passing all 4 chapters' practical tests on a
  // floor bumps badgeFloor to the next one. Floor 1 is always accessible.
  badgeFloor: 1,
  // Desk Shop pilot: list of { id, cost } records for cosmetics the
  // player has purchased. Stored as objects (not just ids) so the
  // "spendable PP" math is independent of any future shop catalog
  // edits — once you've spent the PP, the spend sticks at the price
  // you paid. Guarded against double-purchase in purchaseItem.
  ownedItems: [],
  // Product Lab (ch17 capstone): ids of product templates the player has
  // built, e.g. ['kitchen-planner', 'money-sentinel']. Each first build
  // awards bonus PP (idempotent — rebuilding the same template awards none).
  // The ch17 chapter test itself is tracked in testResults like any chapter;
  // this array is the OPTIONAL post-unlock builds in the Lab.
  productsBuilt: [],
  // Chapters whose REAL Playbook file was pasted and recognised, e.g.
  // { ch08: true }. A chapter pass alone doesn't count (owner, 2026-12-22).
  playbookPieces: {},
  // Level curve this save was made on, and the level it may never drop below.
  levelCurve: 2,
  levelFloor: 0,
};

// The points curve before 2026-12-22 (levelCurve 1).
const OLD_LEVEL_MINS = [0, 300, 800, 1500, 2500, 4000, 6000, 8000, 10000, 13000];

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const p = JSON.parse(raw);
    const v = p.schemaVersion || 0;
    // Save written by a NEWER build than this code (e.g. stale cached
    // JS) — don't guess at the shape, start defaults without clobbering
    // the stored save; the fresh code will read it fine after reload.
    if (v > SCHEMA_VERSION) return { ...DEFAULT_PROGRESS };
    // v0 → v1: pre-versioning saves have the identical shape; stamp.
    p.schemaVersion = SCHEMA_VERSION;
    // The levels need more points now: an older save keeps the level it had.
    if (!p.levelCurve) {
      p.levelFloor = OLD_LEVEL_MINS.filter(min => (p.totalXP || 0) >= min).length - 1;
      p.levelCurve = 2;
    }
    return { ...DEFAULT_PROGRESS, ...p };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

function saveProgress(progress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

function resetProgress() {
  localStorage.removeItem(STORAGE_KEY);
  // Story flags (Kedash Protocol) derive from progress — a fresh start
  // must also clear scene-seen / collectible / post-pass state.
  localStorage.removeItem('ccq_story');
  if (window.Story) window.Story.reset();
}

function todayStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function daysBetween(a, b) {
  const da = new Date(a + 'T00:00:00');
  const db = new Date(b + 'T00:00:00');
  return Math.round((db - da) / (1000 * 60 * 60 * 24));
}

function recordActivity(progress) {
  const today = todayStr();
  if (progress.lastActiveDate === today) return progress;

  let streak = progress.currentStreak || 0;
  if (!progress.lastActiveDate) {
    streak = 1;
  } else {
    const gap = daysBetween(progress.lastActiveDate, today);
    streak = gap === 1 ? streak + 1 : 1;
  }

  return {
    ...progress,
    lastActiveDate: today,
    currentStreak: streak,
    longestStreak: Math.max(progress.longestStreak || 0, streak),
  };
}

function getCurrentStreak(progress) {
  if (!progress.lastActiveDate) return 0;
  const gap = daysBetween(progress.lastActiveDate, todayStr());
  if (gap > 1) return 0;
  return progress.currentStreak || 0;
}

function unlockAchievement(progress, achievementId) {
  if (progress.unlockedAchievements.includes(achievementId)) return progress;
  return {
    ...progress,
    unlockedAchievements: [...progress.unlockedAchievements, achievementId],
  };
}

function hasAchievement(progress, achievementId) {
  return progress.unlockedAchievements.includes(achievementId);
}

function recordKnowledgeCheck(progress, lessonId, correct, firstTry) {
  const existing = progress.knowledgeChecks[lessonId];
  if (existing) {
    return {
      ...progress,
      knowledgeChecks: {
        ...progress.knowledgeChecks,
        [lessonId]: {
          ...existing,
          attempts: existing.attempts + 1,
          correct: existing.correct || correct,
        },
      },
    };
  }
  return {
    ...progress,
    knowledgeChecks: {
      ...progress.knowledgeChecks,
      // firstTry = right on the very first attempt (a wrong first answer is not).
      [lessonId]: { correct, firstTry: !!firstTry && !!correct, attempts: 1 },
    },
  };
}

function isKnowledgeCheckPassed(progress, lessonId) {
  return !!progress.knowledgeChecks[lessonId]?.correct;
}

function markLessonComplete(progress, lessonId, xpReward) {
  if (progress.completedLessons.includes(lessonId)) return progress;
  return {
    ...progress,
    completedLessons: [...progress.completedLessons, lessonId],
    totalXP: progress.totalXP + xpReward,
  };
}

function recordTestResult(progress, testId, result, xpReward) {
  // A failed retry never takes back a pass (it used to lock the rooms again).
  const prev = progress.testResults[testId];
  const alreadyPassed = !!prev?.passed;
  const xpGain = alreadyPassed ? 0 : (result.passed ? xpReward : 0);
  return {
    ...progress,
    totalXP: progress.totalXP + xpGain,
    testResults: {
      ...progress.testResults,
      [testId]: {
        passed: alreadyPassed || result.passed,
        score: alreadyPassed ? Math.max(prev.score || 0, result.passed ? result.score : 0) : result.score,
        attempts: (prev?.attempts || 0) + 1,
      },
    },
  };
}

function unlockChapter(progress, chapterId) {
  if (progress.unlockedChapters.includes(chapterId)) return progress;
  return {
    ...progress,
    unlockedChapters: [...progress.unlockedChapters, chapterId],
  };
}

function isChapterUnlocked(progress, chapterId) {
  return progress.unlockedChapters.includes(chapterId);
}

function isLessonComplete(progress, lessonId) {
  return progress.completedLessons.includes(lessonId);
}

function isTestPassed(progress, testId) {
  return progress.testResults[testId]?.passed === true;
}

// ── Dual-track test gating ───────────────────────────────────────────────
// Every chapter has both a Practical (hands-on) test and a Theoretical
// (MCQ) test. Either passing path counts as "chapter passed" for the
// purposes of unlocking the next chapter and bumping the badge floor.
// XP is mirrored on both tracks, so the player isn't economically pushed
// toward one or the other — the choice is just about format. The KDQ
// compliance nonce stays scoped to the practical track (it proves a live
// terminal session ran), but neither track is required to advance.
function chapterTestIds(chapter) {
  if (!chapter) return [];
  const practicalId = chapter.practicalTest?.id || `${chapter.id}-test`;
  const theoreticalId = chapter.theoreticalTest?.id || null;
  return theoreticalId ? [practicalId, theoreticalId] : [practicalId];
}

function isChapterTestPassed(progress, chapter) {
  return chapterTestIds(chapter).some(id => isTestPassed(progress, id));
}

// Is the chapter behind this test cleared, by EITHER track? World gates, story
// tiers and NPCs name the practical test ('ch01-test'); asking isTestPassed
// about it locked out everyone who passed the Quiz instead (playtest,
// 2026-12-22: the library stayed shut after chapter 1).
function isTestCleared(progress, testId) {
  const ch = (window.CURRICULUM || []).find(c => chapterTestIds(c).includes(testId));
  return ch ? isChapterTestPassed(progress, ch) : isTestPassed(progress, testId);
}

// ── Playbook pieces ──────────────────────────────────────────────────────
// Saves from before playbookPieces existed: a 100 % hands-on score means the
// file was in the answer (it was one of the graded items).
function hasPlaybookPiece(progress, chapterId) {
  if (progress.playbookPieces?.[chapterId]) return true;
  const r = progress.testResults[`${chapterId}-test`];
  return !!r?.passed && r.score === 100;
}

function recordPlaybookPiece(progress, chapterId) {
  if (progress.playbookPieces?.[chapterId]) return progress;
  return { ...progress, playbookPieces: { ...progress.playbookPieces, [chapterId]: true } };
}

function addBonusXP(progress, amount) {
  return { ...progress, totalXP: progress.totalXP + amount };
}

// ── Product Lab (ch17 capstone) ──────────────────────────────────────────
// Optional product builds in the Lab. Idempotent: a template's FIRST build
// records its id and awards `pp` bonus PP; rebuilding the same template is a
// no-op (no double PP). The ch17 chapter test itself is recorded in
// testResults via recordTestResult — this is only the post-unlock extras.
function isProductBuilt(progress, productId) {
  return (progress.productsBuilt || []).includes(productId);
}

function recordProductBuilt(progress, productId, pp = 0) {
  if (!productId || isProductBuilt(progress, productId)) return progress;
  const next = {
    ...progress,
    productsBuilt: [...(progress.productsBuilt || []), productId],
  };
  return pp ? addBonusXP(next, pp) : next;
}

// ── Test nonces (compliance verification codes) ───────────────────────────
// A short per-attempt code (e.g. KDQ-7F3A) the player must have Claude echo
// inside a real session, proving the submission came from live terminal
// output rather than pasted keywords.

function generateTestNonce() {
  let n;
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const buf = new Uint16Array(1);
    crypto.getRandomValues(buf);
    n = buf[0];
  } else {
    n = Math.floor(Math.random() * 0x10000);
  }
  return 'KDQ-' + n.toString(16).toUpperCase().padStart(4, '0');
}

// Returns { progress, nonce }. Reuses the stored nonce if one exists (so a
// page reload mid-attempt keeps the same code); otherwise mints a new one.
// Caller is responsible for saving the returned progress.
function ensureTestNonce(progress, testId) {
  const existing = progress.testNonces?.[testId];
  if (existing) return { progress, nonce: existing };
  const nonce = generateTestNonce();
  return {
    progress: {
      ...progress,
      testNonces: { ...(progress.testNonces || {}), [testId]: nonce },
    },
    nonce,
  };
}

function getTestNonce(progress, testId) {
  return progress.testNonces?.[testId] || null;
}

// Rotation on pass: clearing the code means the next visit to the test view
// mints a fresh one, so a passed submission can't be replayed.
function clearTestNonce(progress, testId) {
  if (!progress.testNonces?.[testId]) return progress;
  const next = { ...progress.testNonces };
  delete next[testId];
  return { ...progress, testNonces: next };
}

// Recompute the player's badgeFloor from the testResults map. Idempotent
// — call after recording any test result. Floor N is "complete" when
// all 4 chapters on it (the 4 chapters at the corresponding positions
// in window.CURRICULUM) have their tests passed. Each complete floor
// grants access to the next, capped at floor 4.
//
// Note: lookups are by CURRICULUM array POSITION (display order), not
// by the chapter-ID numeric suffix. Curriculum reshuffles keep stable
// IDs in save data but rearrange display order, and this function
// must follow the display order so the player's "floor 2" matches the
// dashboard's positions 5–8.
// Shared with play.js via engine/layout.js (loaded first); the literals are
// only a fallback for pages that load progress.js on its own.
const CHAPTERS_PER_FLOOR = (typeof window !== 'undefined' && window.Layout && window.Layout.CHAPTERS_PER_FLOOR) || 4;
const FLOORS_TOTAL = (typeof window !== 'undefined' && window.Layout && window.Layout.FLOORS_TOTAL) || 4;
function isSideQuestChapter(ch) {
  return !!(ch && ch.sideQuest);
}

function applyBadgeBumpsIfDue(progress) {
  const curriculum = (typeof window !== 'undefined' && window.CURRICULUM) || [];
  if (!curriculum.length) return progress;
  let badge = progress.badgeFloor || 1;
  for (let floor = 1; floor <= FLOORS_TOTAL; floor++) {
    let allPassed = true;
    for (let i = (floor - 1) * CHAPTERS_PER_FLOOR; i < floor * CHAPTERS_PER_FLOOR; i++) {
      const ch = curriculum[i];
      // Side-quest chapters don't gate floor progression — a player can
      // earn the next badge by clearing every MAIN-path chapter on the
      // floor and leave the optional content for later (or never).
      if (isSideQuestChapter(ch)) continue;
      // Either the practical or the theoretical test counts as passing
      // the chapter — keep the dual track parity that ui/test.js exposes.
      if (!ch || !isChapterTestPassed(progress, ch)) { allPassed = false; break; }
    }
    if (allPassed) badge = Math.max(badge, Math.min(FLOORS_TOTAL, floor + 1));
  }
  return badge === progress.badgeFloor ? progress : { ...progress, badgeFloor: badge };
}

function floorForChapter(chapterId) {
  if (typeof window !== 'undefined' && window.Layout) return window.Layout.floorForChapterId(chapterId);
  const curriculum = (typeof window !== 'undefined' && window.CURRICULUM) || [];
  const idx = curriculum.findIndex(c => c.id === chapterId);
  if (idx < 0) return 1;
  return Math.min(FLOORS_TOTAL, Math.ceil((idx + 1) / CHAPTERS_PER_FLOOR));
}

// ── Desk Shop (PP cosmetics) ─────────────────────────────────────────────
// Spendable PP is totalXP minus the sum of every recorded purchase price.
// totalXP itself is NEVER mutated by a purchase — the player's level
// (derived from totalXP in engine/scoring.js) must not regress when they
// buy a mug. This keeps educational progress and economy progress on
// separate ledgers while still giving PP an in-world use.

function ownedItemIds(progress) {
  return (progress.ownedItems || []).map(o => o.id);
}

function ownsItem(progress, itemId) {
  return ownedItemIds(progress).includes(itemId);
}

function totalSpent(progress) {
  return (progress.ownedItems || []).reduce((sum, o) => sum + (o.cost || 0), 0);
}

function getSpendablePP(progress) {
  return Math.max(0, (progress.totalXP || 0) - totalSpent(progress));
}

// Returns the updated progress, or the same progress object if the
// purchase is rejected (already owned, insufficient PP, invalid cost).
// Caller checks identity (returned === progress) to detect rejection.
function purchaseItem(progress, itemId, cost) {
  if (!itemId || typeof cost !== 'number' || cost < 0) return progress;
  if (ownsItem(progress, itemId)) return progress;          // double-spend guard
  if (getSpendablePP(progress) < cost) return progress;     // can't afford
  return {
    ...progress,
    ownedItems: [...(progress.ownedItems || []), { id: itemId, cost }],
  };
}

// ── Backup / restore ─────────────────────────────────────────────────────
// Everything the app persists lives under localStorage keys prefixed
// `ccq_` (progress, story flags, audio prefs, …). Export snapshots them
// all into a portable JSON payload; import writes them back verbatim.

function exportAllData() {
  const keys = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith('ccq_')) keys[k] = localStorage.getItem(k);
  }
  return { app: 'ccq-backup', version: 1, exportedAt: new Date().toISOString(), keys };
}

function importAllData(payload) {
  if (!payload || payload.app !== 'ccq-backup' || typeof payload.keys !== 'object') return false;
  for (const [k, v] of Object.entries(payload.keys)) {
    if (k.startsWith('ccq_') && typeof v === 'string') localStorage.setItem(k, v);
  }
  return true;
}

window.Progress = {
  load: loadProgress,
  save: saveProgress,
  reset: resetProgress,
  exportAllData,
  importAllData,
  markLessonComplete,
  recordTestResult,
  unlockChapter,
  isChapterUnlocked,
  isLessonComplete,
  isTestPassed,
  isChapterTestPassed,
  isTestCleared,
  hasPlaybookPiece,
  recordPlaybookPiece,
  chapterTestIds,
  recordActivity,
  getCurrentStreak,
  unlockAchievement,
  hasAchievement,
  recordKnowledgeCheck,
  isKnowledgeCheckPassed,
  addBonusXP,
  isProductBuilt,
  recordProductBuilt,
  purchaseItem,
  ownsItem,
  ownedItemIds,
  getSpendablePP,
  ensureTestNonce,
  getTestNonce,
  clearTestNonce,
  applyBadgeBumpsIfDue,
  isSideQuestChapter,
  floorForChapter,
  CHAPTERS_PER_FLOOR,
  FLOORS_TOTAL,
};
