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
  levelCurve: 3,
  levelFloor: 0,
  // Story pages the player has read (data/story_docs.js, the "case file"). The
  // story itself keeps its own list; this one pays DOC_PP once per page.
  docsRead: [],
  // Hands-on stations finished in the 3D rooms, by chapter: { ch06: { at } }.
  stations: {},
  // Which stored version this copy was made from (see "Two tabs" below).
  rev: '',
  // Signed receipts of verified runs, by practical-test id, and the Claude
  // session each hands-on pass came from (one run answers one test).
  receipts: {},
  usedRuns: {},
  // What each chapter's test has paid so far: { ch01: 300 }. See payChapterTest.
  testPaid: {},
  // Waiting time after a failed quiz or a failed paste: { [testId]: { fails, until } }.
  quizLocks: {},
  // The first real run (ui/test.js, WARM_UP): '' | 'skipped' | 'self-reported' | 'verified'.
  warmUp: '',
  // Questions the player already answered: { [quizId]: [question ids, latest last] }.
  quizSeen: {},
};

// The points curve before 2026-12-22 (levelCurve 1).
const OLD_LEVEL_MINS = [0, 300, 800, 1500, 2500, 4000, 6000, 8000, 10000, 13000];
// The curve from 2026-12-22 to 2026-12-24 (levelCurve 2). Its tenth title was
// never earned with points, so it stops at Director.
const CURVE2_LEVEL_MINS = [0, 300, 800, 1500, 2500, 4500, 7000, 10000, 14000];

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
    if (p.levelCurve < 3) {
      const had = CURVE2_LEVEL_MINS.filter(min => (p.totalXP || 0) >= min).length - 1;
      p.levelFloor = Math.max(p.levelFloor || 0, had);
      p.levelCurve = 3;
    }
    const loaded = openPassedChapters({ ...DEFAULT_PROGRESS, ...p });
    if (!loaded.rev) loaded.rev = FIRST_REV;
    remember(loaded);
    return loaded;
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

// ── Two tabs, one save ───────────────────────────────────────────────────
// Every tab holds its own copy and writes the whole save, so two open tabs
// used to erase each other's lessons. Each copy now knows which stored version
// it came from (`rev`, copied along by every {...progress}). If the store has
// moved on since, the two are merged: nothing earned in either tab is lost.
const _versions = new Map(); // rev → JSON of the save as it was then

const FIRST_REV = '0'; // a save from before `rev` existed: the same name in every tab

function readStored() {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return s && typeof s === 'object' ? { ...s, rev: s.rev || FIRST_REV } : null;
  } catch { return null; } // damaged: overwrite
}

function newRev() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function remember(progress) {
  _versions.set(progress.rev, JSON.stringify(progress));
  if (_versions.size > 60) _versions.delete(_versions.keys().next().value);
}

// Every save names the saves it grew from (`revs`), so two copies can find the
// last one they share and merge from there.
const lineage = (p) => [...(p.revs || []), p.rev || ''];

function saveProgress(progress) {
  // Nothing stored = never saved, or reset in another tab.
  const stored = readStored() || { ...DEFAULT_PROGRESS, revs: lineage(progress) };
  if ((stored.rev || '') !== (progress.rev || '')) mergeInto(progress, stored);
  progress.revs = lineage(progress).slice(-40);
  progress.rev = newRev();
  remember(progress);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

// Bring what another tab saved into `progress`. In place: the caller keeps
// using this object as the current save.
function mergeInto(progress, stored) {
  const theirs = lineage(stored);
  const shared = lineage(progress).reverse().find(r => theirs.includes(r) && (r === '' || _versions.has(r)));
  const base = shared === undefined ? null : _versions.has(shared) ? JSON.parse(_versions.get(shared)) : DEFAULT_PROGRESS;
  const revs = [...new Set([...lineage(progress), ...(stored.revs || [])])].filter(r => r !== stored.rev);
  Object.assign(progress, mergeProgress(base, progress, { ...DEFAULT_PROGRESS, ...stored }), { rev: stored.rev || '', revs });
  _versions.set(progress.rev, JSON.stringify({ ...DEFAULT_PROGRESS, ...stored }));
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Three-way merge: `base` is what both copies started from (null = unknown).
function mergeProgress(base, mine, theirs) {
  const b = base || {};
  const out = { ...theirs };
  for (const k of Object.keys(mine)) {
    if (k === 'rev' || k === 'revs' || k === 'totalXP' || same(mine[k], b[k])) continue;
    out[k] = same(theirs[k], b[k]) ? mine[k] : mergeField(k, b[k], mine[k], theirs[k]);
  }
  const my = mine.totalXP || 0, their = theirs.totalXP || 0;
  out.totalXP = base
    ? their + Math.max(0, my - (base.totalXP || 0) - earnedTwice(base, mine, theirs))
    : Math.max(my, their);
  return out;
}

function mergeField(key, base, mine, theirs) {
  if (Array.isArray(mine) && Array.isArray(theirs)) {
    const id = (x) => (x && typeof x === 'object' ? x.id : x);
    return [...theirs, ...mine.filter(x => !theirs.some(y => id(y) === id(x)))];
  }
  if (typeof mine === 'number' && typeof theirs === 'number') return Math.max(mine, theirs);
  if (mine && theirs && typeof mine === 'object' && typeof theirs === 'object') {
    const b = base || {};
    const out = { ...theirs };
    for (const k of new Set([...Object.keys(mine), ...Object.keys(b)])) {
      if (same(mine[k], b[k])) continue;
      if (mine[k] === undefined) delete out[k];                  // I cleared it
      else if (same(theirs[k], b[k])) out[k] = mine[k];
      else out[k] = mergeRecord(b[k], mine[k], theirs[k]);
    }
    return out;
  }
  return mine;
}

// One entry both tabs changed: a test result, a knowledge check, a quiz lock…
function mergeRecord(base, mine, theirs) {
  if (typeof mine === 'number' && typeof theirs === 'number') return Math.max(mine, theirs);
  if (!mine || !theirs || typeof mine !== 'object' || typeof theirs !== 'object') return mine;
  if (Array.isArray(mine)) return [...new Set([...theirs, ...mine])];
  const out = { ...theirs, ...mine };
  for (const k of ['passed', 'correct', 'firstTry']) if (k in out) out[k] = !!(mine[k] || theirs[k]);
  for (const k of ['score', 'until', 'fails']) if (k in out) out[k] = Math.max(mine[k] || 0, theirs[k] || 0);
  if ('attempts' in out) out.attempts = (mine.attempts || 0) + (theirs.attempts || 0) - (base?.attempts || 0);
  return out;
}

// Points both tabs added for the same thing since `base` count once.
function earnedTwice(base, mine, theirs) {
  let xp = 0;
  const newly = (test) => !test(base) && test(mine) && test(theirs);
  for (const ch of (typeof window !== 'undefined' && window.CURRICULUM) || []) {
    for (const l of ch.lessons || []) {
      if (newly(p => p.completedLessons.includes(l.id))) xp += l.xpReward || 0;
      if (newly(p => !!p.knowledgeChecks?.[l.id]?.firstTry)) xp += KC_FIRST_TRY_PP;
    }
    // The chapter test pays once, also when each tab passed a different one.
    xp += Math.max(0, Math.min(testPaid(mine, ch), testPaid(theirs, ch)) - testPaid(base, ch));
  }
  for (const id of Object.keys(mine.knowledgeChecks || {})) {
    if (id.startsWith('garden-') && newly(p => !!p.knowledgeChecks?.[id]?.correct)) xp += GARDEN_PP;
  }
  for (const id of Object.keys(mine.stations || {})) if (newly(p => !!p.stations?.[id])) xp += STATION_PP;
  if (newly(isWarmUpDone)) xp += WARM_UP_PP;
  for (const id of mine.docsRead || []) if (newly(p => (p.docsRead || []).includes(id))) xp += DOC_PP;
  return xp;
}
const KC_FIRST_TRY_PP = 5; // ui/lesson.js
const GARDEN_PP = 50;      // a Prompt Garden job (play/world/garden.js)
const STATION_PP = 40;     // a hands-on station in a chapter room (play/world/stations.js)
const DOC_PP = 25;         // a page of the case file (play/play.js)

if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('storage', (e) => {
    if ((e.key !== STORAGE_KEY && e.key !== null) || !window.App?.progress) return;
    const stored = readStored();
    const mine = window.App.progress;
    if (!stored) window.App.progress = loadProgress();          // reset in the other tab
    else if (stored.rev !== mine.rev) {
      if (lineage(stored).includes(mine.rev || '')) mergeInto(mine, stored);
      // Both tabs saved in the same moment and one overwrote the other (browsers
      // do not lock localStorage). One tab repairs it; the other checks later.
      else setTimeout(repair, (mine.rev || '') < stored.rev ? 0 : 400);
    }
    try { window.App.refreshSidebar?.(); } catch { /* the page may be mid-render */ }
    window.dispatchEvent(new CustomEvent('ccq:progress-synced'));
  });
}

function repair() {
  const mine = window.App.progress;
  const stored = readStored();
  if (!stored || stored.rev === mine.rev || lineage(stored).includes(mine.rev || '')) return;
  saveProgress(mine);
  try { window.App.refreshSidebar?.(); } catch { /* the page may be mid-render */ }
}

// How this person likes the game to look, sound and handle. A reset keeps these;
// every other `ccq_` key belongs to the player who leaves (story, intro seen,
// explained corners, garden, practice, chosen test modes, …), so a key added
// later is cleared without anybody having to remember it here.
const PREFERENCE_KEYS = ['ccq_audio_prefs', 'ccq_voice_enabled', 'ccq_voice_recorded', 'ccq_graphics',
  'ccq_motion', 'ccq_controls', 'ccq_look'];

function resetProgress() {
  const all = [];
  for (let i = 0; i < localStorage.length; i++) all.push(localStorage.key(i));
  for (const k of all) if (k && k.startsWith('ccq_') && !PREFERENCE_KEYS.includes(k)) localStorage.removeItem(k);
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
          until: correct ? 0 : Date.now() + KC_WAIT_MS,
        },
      },
    };
  }
  return {
    ...progress,
    knowledgeChecks: {
      ...progress.knowledgeChecks,
      // firstTry = right on the very first attempt (a wrong first answer is not).
      [lessonId]: { correct, firstTry: !!firstTry && !!correct, attempts: 1, until: 0 },   // the first miss has no wait
    },
  };
}

// After a wrong answer the options rest for a moment: time to read the passage.
const KC_WAIT_MS = 10000;
function knowledgeCheckWaitMs(progress, lessonId) {
  return Math.max(0, Math.min(KC_WAIT_MS, (progress.knowledgeChecks[lessonId]?.until || 0) - Date.now()));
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
  // A chapter has two tests (Quiz and Hands-on test) and pays for one: whichever
  // is passed first. Points a save already has are never taken back.
  const xpGain = result.passed && !alreadyPassed && !isTestCleared(progress, testId) ? xpReward : 0;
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

// Which chapter opens a chapter: the one before it on the main path. A side quest
// never stands in the way (chapter 17 opens after 15; 16 is optional).
function gateChapterOf(ch) {
  const all = window.CURRICULUM || [];
  for (let i = all.indexOf(ch) - 1; i >= 0; i--) if (!all[i].sideQuest) return all[i];
  return null;
}

// Everything that opens when `ch` is passed.
function unlockAfter(progress, ch) {
  for (const next of window.CURRICULUM || []) if (gateChapterOf(next) === ch) progress = unlockChapter(progress, next.id);
  return progress;
}

// Saves from before the side quest became optional: open what is already earned.
function openPassedChapters(progress) {
  if (typeof window === 'undefined') return progress;
  for (const ch of window.CURRICULUM || []) if (isChapterTestPassed(progress, ch)) progress = unlockAfter(progress, ch);
  return progress;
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
// Neither track is required to advance, and how a pass was proven never matters
// for that. It matters for the points: see payChapterTest.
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

// What a chapter can pay, so every page shows the same numbers: lessons, the
// practice terminal (5 each), right first answers (5 each) and the chapter test
// (its reward plus the chapter bonus, paid together, once).
function chapterPoints(ch) {
  const lessons = ch.lessons.reduce((n, l) => n + (l.xpReward || 0), 0);
  const practice = ch.lessons.filter(l => window.PRACTICE?.[l.id]).length * (window.Practice?.REWARD_PP || 5);
  const checks = ch.lessons.filter(l => l.check).length * KC_FIRST_TRY_PP;
  const test = (ch.practicalTest?.xpReward || 0) + (ch.xpReward || 0);
  return { lessons, practice, checks, test, total: lessons + practice + checks + test };
}

// ── What a chapter test pays ─────────────────────────────────────────────
// A VERIFIED run (the game started Claude Code itself) pays the test in full. A
// pasted answer (SELF-REPORTED) and the Quiz pay 60 %: the game did not see the
// run. A later verified run adds what is missing, once. Saves from before
// testPaid existed were paid in full, and keep it. Rounded to 5 PP, like every reward.
const UNVERIFIED_RATE = 0.6;

function testPay(ch, verified) {
  const full = (ch.practicalTest?.xpReward || 0) + (ch.xpReward || 0);
  return verified ? full : Math.round(full * UNVERIFIED_RATE / 5) * 5;
}

function testPaid(progress, ch) {
  const paid = progress.testPaid?.[ch.id];
  return typeof paid === 'number' ? paid : isChapterTestPassed(progress, ch) ? testPay(ch, true) : 0;
}

// Call BEFORE recordTestResult (which then gets 0 points). → { progress, gain }
function payChapterTest(progress, ch, verified) {
  const paid = testPaid(progress, ch);
  const gain = Math.max(0, testPay(ch, verified) - paid);
  return { gain, progress: { ...progress, totalXP: progress.totalXP + gain, testPaid: { ...progress.testPaid, [ch.id]: paid + gain } } };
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

// 'none' | 'self-reported' (outlined: the player says so) | 'verified' (solid:
// the game's own run read the file). Both count for whatever the Playbook opens.
function playbookPieceState(progress, chapterId) {
  if (verifiedRuns.is(`${chapterId}-test`, progress)) return 'verified';
  return hasPlaybookPiece(progress, chapterId) ? 'self-reported' : 'none';
}

// ── The case file ────────────────────────────────────────────────────────
// The readable pages of the story (the ones with a `body` in STORY_DOCS).
const CASE_FILE_IDS = ['learnings_fragment_1', 'client_profiles', 'cycle_report_01', 'cycle_report_02', 'cycle_report_03',
  'cycle_report_04', 'cycle_report_05', 'cycle_report_06', 'learnings_fragment_2'];
const caseFileCount = (progress) => CASE_FILE_IDS.filter(id => (progress.docsRead || []).includes(id)).length;

// The same progress object comes back when the page was read before.
function recordDocRead(progress, docId) {
  if (!CASE_FILE_IDS.includes(docId) || (progress.docsRead || []).includes(docId)) return progress;
  return addBonusXP({ ...progress, docsRead: [...(progress.docsRead || []), docId] }, DOC_PP);
}

const isStationDone = (progress, chapterId) => !!progress?.stations?.[chapterId];
// Pays once; the same progress object comes back when it was done before.
function recordStationDone(progress, chapterId) {
  if (isStationDone(progress, chapterId)) return progress;
  return addBonusXP({ ...progress, stations: { ...progress.stations, [chapterId]: { at: new Date().toISOString() } } }, STATION_PP);
}

const gardenJobsDone = (progress) =>
  Object.entries(progress.knowledgeChecks || {}).filter(([id, r]) => id.startsWith('garden-') && r?.correct).length;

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

// After a failed try: that code is used up, the next command has a new one.
// `ok(code)`: the code also picks the details of the task (Evaluator.variantOf),
// so the caller can ask for one that keeps them, or one that changes them.
function rotateTestNonce(progress, testId, ok = () => true) {
  let next = ensureTestNonce(clearTestNonce(progress, testId), testId);
  for (let i = 0; i < 60 && !ok(next.nonce); i++) next = ensureTestNonce(clearTestNonce(progress, testId), testId);
  return next;
}

// ── The first real run ───────────────────────────────────────────────────
// A two-minute warm-up before the first test (ui/test.js). It pays once, and
// nothing ever asks for it.
const WARM_UP_PP = 25;
const isWarmUpDone = (progress) => ['self-reported', 'verified'].includes(progress?.warmUp);
function recordWarmUp(progress, state) {
  if (isWarmUpDone(progress)) return progress;
  const next = { ...progress, warmUp: state };
  return isWarmUpDone(next) ? addBonusXP(next, WARM_UP_PP) : next;
}

// ── Verified runs ────────────────────────────────────────────────────────
// When the game runs from the player's own computer, its server can run Claude
// Code itself and sign a receipt (POST /verify-run in save_server.py). A pass
// counts as "verified" only after that server has checked the signature again
// on this page (POST /verify-receipt), so writing something into localStorage
// is never enough. Everything else is "self-reported".
const verifiedRuns = (() => {
  const confirmed = new Set(); // signatures the server confirmed on this page
  const current = () => window.App?.progress || loadProgress();

  function record(progress, receipt) {
    confirmed.add(receipt.sig);
    return { ...progress, receipts: { ...progress.receipts, [receipt.testId]: receipt } };
  }

  // Asks the server which stored receipts are real. Quiet when there are none.
  async function check() {
    const list = Object.entries(current().receipts || {}).filter(([id, r]) => r && r.testId === id).map(([, r]) => r);
    if (!list.length || !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return 0;
    try {
      const res = await fetch('/verify-receipt', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ receipts: list }) });
      if (!res.ok) return 0;
      for (const sig of (await res.json()).valid || []) confirmed.add(sig);
    } catch { return 0; }
    try { window.App?.refreshSidebar?.(); } catch { /* nothing drawn yet */ }
    window.dispatchEvent(new CustomEvent('ccq:verified-changed'));
    return confirmed.size;
  }

  // 'none' | 'verified' | 'unchecked' | 'self-reported' | 'quiz'
  // unchecked = there is a receipt, but this copy of the game can't check it.
  function proof(testId, progress = current()) {
    if (!isTestPassed(progress, testId)) return 'none';
    if ((window.CURRICULUM || []).some(c => c.theoreticalTest?.id === testId)) return 'quiz';
    const r = progress.receipts?.[testId];
    if (!r || r.testId !== testId) return 'self-reported';
    return confirmed.has(r.sig) ? 'verified' : 'unchecked';
  }

  function chapterProof(chapter, progress = current()) {
    const all = chapterTestIds(chapter).map(id => proof(id, progress));
    return ['verified', 'unchecked', 'self-reported', 'quiz'].find(k => all.includes(k)) || 'none';
  }

  return { record, check, proof, chapterProof,
    is: (testId, progress) => proof(testId, progress) === 'verified',
    count: (progress = current()) => (window.CURRICULUM || []).filter(c => chapterProof(c, progress) === 'verified').length };
})();
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => { verifiedRuns.check(); });

// ── One run, one test ────────────────────────────────────────────────────
function recordUsedRun(progress, testId, sessionId) {
  return sessionId ? { ...progress, usedRuns: { ...progress.usedRuns, [testId]: sessionId } } : progress;
}

// { session_id: testId } of the runs that already passed ANOTHER test.
function usedSessions(progress, testId) {
  return Object.fromEntries(Object.entries(progress.usedRuns || {}).filter(([id]) => id !== testId).map(([id, sid]) => [sid, id]));
}

// ── Waiting time after a failed quiz or a failed paste ───────────────────
const QUIZ_WAITS = [0, 30, 120, 300]; // seconds after the 1st, 2nd, 3rd, 4th+ failure: one slip costs nothing
const QUIZ_FORGET_MS = 12 * 3600 * 1000; // a new day starts from zero

function quizWaitMs(progress, quizId) {
  const left = (progress.quizLocks?.[quizId]?.until || 0) - Date.now();
  return Math.max(0, Math.min(left, QUIZ_WAITS[QUIZ_WAITS.length - 1] * 1000));
}

// Remember what was asked, latest last, so the next quiz can start with the rest.
function recordQuizSeen(progress, quizId, questionIds) {
  const old = (progress.quizSeen?.[quizId] || []).filter(id => !questionIds.includes(id));
  return { ...progress, quizSeen: { ...progress.quizSeen, [quizId]: [...old, ...questionIds] } };
}

function recordQuizTry(progress, quizId, passed) {
  const locks = { ...progress.quizLocks };
  if (passed) delete locks[quizId];
  else {
    const old = locks[quizId];
    const fails = (old && Date.now() - old.until < QUIZ_FORGET_MS ? old.fails : 0) + 1;
    locks[quizId] = { fails, until: Date.now() + QUIZ_WAITS[Math.min(fails, QUIZ_WAITS.length) - 1] * 1000 };
  }
  return { ...progress, quizLocks: locks };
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
  unlockAfter,
  gateChapterOf,
  isChapterUnlocked,
  isLessonComplete,
  isTestPassed,
  isChapterTestPassed,
  isTestCleared,
  hasPlaybookPiece,
  recordPlaybookPiece,
  playbookPieceState,
  testPay,
  testPaid,
  payChapterTest,
  rotateTestNonce,
  WARM_UP_PP,
  isWarmUpDone,
  recordWarmUp,
  chapterTestIds,
  recordActivity,
  getCurrentStreak,
  unlockAchievement,
  hasAchievement,
  recordKnowledgeCheck,
  isKnowledgeCheckPassed,
  knowledgeCheckWaitMs,
  addBonusXP,
  recordDocRead,
  caseFileCount,
  CASE_FILE_IDS,
  CASE_FILE_TOTAL: CASE_FILE_IDS.length,
  gardenJobsDone,
  GARDEN_PP,
  STATION_PP,
  isStationDone,
  recordStationDone,
  DOC_PP,
  isProductBuilt,
  recordProductBuilt,
  purchaseItem,
  ownsItem,
  ownedItemIds,
  getSpendablePP,
  ensureTestNonce,
  getTestNonce,
  clearTestNonce,
  isVerified: verifiedRuns.is,
  verifiedCount: verifiedRuns.count,
  testProof: verifiedRuns.proof,
  chapterProof: verifiedRuns.chapterProof,
  recordReceipt: verifiedRuns.record,
  checkReceipts: verifiedRuns.check,
  recordUsedRun,
  usedSessions,
  quizWaitMs,
  recordQuizTry,
  recordQuizSeen,
  chapterPoints,
  applyBadgeBumpsIfDue,
  isSideQuestChapter,
  floorForChapter,
  CHAPTERS_PER_FLOOR,
  FLOORS_TOTAL,
};
