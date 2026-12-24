// data-consistency.cjs — NPC ↔ curriculum cross-checks.
//
// Each audit prints one PASS/FAIL line and contributes its failure
// count to the script's exit code (capped at 254).
//
// Audits implemented:
//   1.1  NPC role ≠ player-rank label
//   1.2  NPC.chapterId resolves to a real chapter
//   1.3  Lesson NPC.lessonId resolves inside its chapter
//   1.4  Test NPC.testId matches the chapter's practicalTest.id
//   1.5  Every chapter has ≥1 lesson NPC + a test NPC
//   1.6  No duplicate lessonId across the merged NPC roster
//   2.1  Unique chapter ids
//   2.2  Unique lesson ids globally
//   2.4  Every chapter has a practicalTest
//   2.8  Test criterion `type` values are valid evaluator types
//   2.9  Regex criteria compile
//   2.12 Knowledge-check correctIndex in range
//   2.13 data/facts.js re-verified within 35 days
//   2.14 Lesson video links well-formed
//   2.15 Quiz pools: answer length and position don't give the answer away
//   2.16 Knowledge checks: the same
//   2.17 No question has duplicate options
//   2.18 Dialogue portraits: size, index.json, and a real character for each

const fs = require('fs');
const path = require('path');
const { loadCurriculum, loadFacts, loadNpcsHandBuilt, generateAutoNpcs } = require('./lib/extract.cjs');

const PLAYER_RANKS = [
  'Intern', 'Junior Hire', 'Associate', 'Engineer', 'Senior',
  'Lead', 'Principal', 'Director',
];

const EVALUATOR_TYPES = new Set(['keyword', 'regex', 'length', 'structure', 'nonce', 'part', 'diff']);
const STRUCTURE_NAMES = new Set(['numbered-steps', 'question-mark', 'code-block']);

const findings = [];
function pass(id, summary)          { findings.push({ id, status: 'PASS', summary }); }
function fail(id, summary, details) { findings.push({ id, status: 'FAIL', summary, details }); }

function main() {
  const curriculum = loadCurriculum();
  const handBuiltNpcs = loadNpcsHandBuilt();
  const autoNpcs = generateAutoNpcs(curriculum);
  const allNpcs = [...handBuiltNpcs, ...autoNpcs];

  audit_1_1_role_vs_rank(allNpcs);
  audit_1_2_chapter_xref(allNpcs, curriculum);
  audit_1_3_lesson_xref(allNpcs, curriculum);
  audit_1_4_test_xref(allNpcs, curriculum);
  audit_1_5_chapter_has_npcs(allNpcs, curriculum);
  audit_1_6_no_duplicate_lessons(allNpcs);
  audit_2_1_unique_chapter_ids(curriculum);
  audit_2_2_unique_lesson_ids(curriculum);
  audit_2_4_chapter_has_test(curriculum);
  audit_2_8_evaluator_types(curriculum);
  audit_2_9_regex_compiles(curriculum);
  audit_2_12_knowledge_check_index(curriculum);
  audit_2_13_facts_fresh(curriculum);
  audit_2_14_video_links(curriculum);
  audit_answer_tells('2.15', 'Quiz pools', quizQuestions(curriculum).filter(q => q.correct.length === 1));
  audit_answer_tells('2.16', 'Knowledge checks', knowledgeChecks(curriculum));
  audit_2_17_duplicate_options([...quizQuestions(curriculum), ...knowledgeChecks(curriculum)]);
  audit_2_18_portraits(allNpcs);

  report();
}

// ── Audits ───────────────────────────────────────────────────────────

function audit_1_1_role_vs_rank(npcs) {
  const collisions = [];
  for (const n of npcs) {
    if (PLAYER_RANKS.includes(n.role)) {
      collisions.push(`${n.name} (id=${n.id}, ${n._file}:${n._line || '?'}) → role="${n.role}"`);
    }
  }
  if (collisions.length === 0) {
    pass('1.1', `NPC role ≠ player-rank label (${npcs.length} NPCs checked, 0 collisions)`);
  } else {
    fail('1.1', `${collisions.length} NPC(s) have a role string that matches a player rank label`, collisions);
  }
}

function audit_1_2_chapter_xref(npcs, curriculum) {
  const valid = new Set(curriculum.map(c => c.id));
  const bad = [];
  for (const n of npcs) {
    if (!n.chapterId) continue;
    if (!valid.has(n.chapterId)) {
      bad.push(`${n.name} (id=${n.id}) → chapterId="${n.chapterId}" not in curriculum`);
    }
  }
  if (bad.length === 0) pass('1.2', `NPC.chapterId xrefs (${npcs.filter(n => n.chapterId).length} checked, 0 dangling)`);
  else fail('1.2', `${bad.length} NPC chapterId(s) don't resolve`, bad);
}

function audit_1_3_lesson_xref(npcs, curriculum) {
  const lessonsByChapter = new Map(curriculum.map(c => [c.id, new Set((c.lessons || []).map(l => l.id))]));
  const bad = [];
  let checked = 0;
  for (const n of npcs) {
    if (n.kind !== 'lesson' || !n.lessonId || !n.chapterId) continue;
    checked++;
    const set = lessonsByChapter.get(n.chapterId);
    if (!set || !set.has(n.lessonId)) {
      bad.push(`${n.name} (id=${n.id}) → ${n.chapterId}.${n.lessonId} not found`);
    }
  }
  if (bad.length === 0) pass('1.3', `Lesson NPC.lessonId xrefs (${checked} checked, 0 dangling)`);
  else fail('1.3', `${bad.length} lesson NPCs reference unknown lesson ids`, bad);
}

function audit_1_4_test_xref(npcs, curriculum) {
  const testIds = new Map(curriculum.map(c => [c.id, c.practicalTest?.id]));
  const bad = [];
  let checked = 0;
  for (const n of npcs) {
    if (n.kind !== 'test' || !n.testId || !n.chapterId) continue;
    checked++;
    const expected = testIds.get(n.chapterId);
    if (expected !== n.testId) {
      bad.push(`${n.name} (id=${n.id}) → testId="${n.testId}" but ${n.chapterId}.practicalTest.id="${expected}"`);
    }
  }
  if (bad.length === 0) pass('1.4', `Test NPC.testId xrefs (${checked} checked, 0 mismatches)`);
  else fail('1.4', `${bad.length} test NPCs disagree with their chapter's practicalTest.id`, bad);
}

function audit_1_5_chapter_has_npcs(npcs, curriculum) {
  const lessonNpcsByChapter = new Map();
  const testNpcsByChapter = new Map();
  for (const n of npcs) {
    if (!n.chapterId) continue;
    if (n.kind === 'lesson') lessonNpcsByChapter.set(n.chapterId, (lessonNpcsByChapter.get(n.chapterId) || 0) + 1);
    if (n.kind === 'test')   testNpcsByChapter.set(n.chapterId,   (testNpcsByChapter.get(n.chapterId)   || 0) + 1);
  }
  const orphans = [];
  for (const c of curriculum) {
    // Capstone chapters (e.g. ch17 "Build Your First Product") are delivered
    // via a reception prop + the dashboard, not a dedicated 3D zone, so they
    // intentionally have no lesson/test NPCs — exempt them from this check.
    if (c.capstone) continue;
    if (!(lessonNpcsByChapter.get(c.id) > 0)) orphans.push(`${c.id} (${c.title}) → no lesson NPCs`);
    if (!(testNpcsByChapter.get(c.id)   > 0)) orphans.push(`${c.id} (${c.title}) → no test NPC`);
  }
  if (orphans.length === 0) pass('1.5', `Every chapter has lesson NPCs + a test NPC (${curriculum.length} chapters)`);
  else fail('1.5', `${orphans.length} chapter(s) missing NPCs`, orphans);
}

function audit_1_6_no_duplicate_lessons(npcs) {
  const seen = new Map();
  const dupes = [];
  for (const n of npcs) {
    if (n.kind !== 'lesson' || !n.lessonId) continue;
    if (seen.has(n.lessonId)) {
      dupes.push(`lessonId="${n.lessonId}" taught by both ${seen.get(n.lessonId)} and ${n.name}`);
    } else {
      seen.set(n.lessonId, n.name);
    }
  }
  if (dupes.length === 0) pass('1.6', `No duplicate lesson assignments (${seen.size} unique lessons)`);
  else fail('1.6', `${dupes.length} duplicate lessonId assignment(s)`, dupes);
}

function audit_2_1_unique_chapter_ids(curriculum) {
  const seen = new Set();
  const dupes = [];
  for (const c of curriculum) {
    if (seen.has(c.id)) dupes.push(c.id);
    seen.add(c.id);
  }
  if (dupes.length === 0) pass('2.1', `Chapter ids unique (${seen.size})`);
  else fail('2.1', `${dupes.length} duplicate chapter id(s)`, dupes);
}

function audit_2_2_unique_lesson_ids(curriculum) {
  const seen = new Map();
  const dupes = [];
  for (const c of curriculum) {
    for (const l of (c.lessons || [])) {
      if (seen.has(l.id)) {
        dupes.push(`${l.id} appears in both ${seen.get(l.id)} and ${c.id}`);
      } else {
        seen.set(l.id, c.id);
      }
    }
  }
  if (dupes.length === 0) pass('2.2', `Lesson ids globally unique (${seen.size})`);
  else fail('2.2', `${dupes.length} duplicate lesson id(s)`, dupes);
}

function audit_2_4_chapter_has_test(curriculum) {
  const missing = curriculum.filter(c => !c.practicalTest || !c.practicalTest.id).map(c => c.id);
  if (missing.length === 0) pass('2.4', `Every chapter has a practicalTest (${curriculum.length})`);
  else fail('2.4', `${missing.length} chapter(s) missing practicalTest`, missing);
}

function audit_2_8_evaluator_types(curriculum) {
  const bad = [];
  let checked = 0;
  for (const c of curriculum) {
    for (const crit of (c.practicalTest?.criteria || [])) {
      checked++;
      if (!EVALUATOR_TYPES.has(crit.type)) {
        bad.push(`${c.id}.${c.practicalTest.id}: criterion type="${crit.type}" (valid: ${[...EVALUATOR_TYPES].join(',')})`);
      } else if (crit.type === 'structure' && !STRUCTURE_NAMES.has(crit.value)) {
        bad.push(`${c.id}.${c.practicalTest.id}: structure value="${crit.value}" (valid: ${[...STRUCTURE_NAMES].join(',')})`);
      }
    }
  }
  if (bad.length === 0) pass('2.8', `All test criteria use valid evaluator types (${checked} checked)`);
  else fail('2.8', `${bad.length} invalid criterion type(s)`, bad);
}

function audit_2_9_regex_compiles(curriculum) {
  const bad = [];
  let checked = 0;
  for (const c of curriculum) {
    for (const crit of (c.practicalTest?.criteria || [])) {
      if (crit.type !== 'regex') continue;
      checked++;
      try { new RegExp(crit.value, 'i'); }
      catch (e) {
        bad.push(`${c.id}.${c.practicalTest.id}: regex /${crit.value}/ — ${e.message}`);
      }
    }
  }
  if (bad.length === 0) pass('2.9', `Regex criteria compile (${checked} regexes checked)`);
  else fail('2.9', `${bad.length} regex criterion(s) don't compile`, bad);
}

function audit_2_12_knowledge_check_index(curriculum) {
  const bad = [];
  let checked = 0;
  for (const c of curriculum) {
    for (const l of (c.lessons || [])) {
      if (!l.check || !Array.isArray(l.check.options)) continue;
      checked++;
      const idx = l.check.correctIndex;
      if (typeof idx !== 'number' || idx < 0 || idx >= l.check.options.length) {
        bad.push(`${c.id}.${l.id}: correctIndex=${idx} not in [0..${l.check.options.length - 1}]`);
      }
    }
  }
  if (bad.length === 0) pass('2.12', `Knowledge-check correctIndex values valid (${checked} checked)`);
  else fail('2.12', `${bad.length} out-of-range correctIndex value(s)`, bad);
}

// ── Reporter ─────────────────────────────────────────────────────────

function report() {
  console.log('\n=== DATA CONSISTENCY ===');
  for (const f of findings) {
    const marker = f.status === 'PASS' ? '\x1b[32m[PASS]\x1b[0m' : '\x1b[31m[FAIL]\x1b[0m';
    console.log(`${marker} data::${f.id.padEnd(5)}  ${f.summary}`);
    if (f.details) {
      for (const d of f.details.slice(0, 6)) console.log(`         · ${d}`);
      if (f.details.length > 6) console.log(`         · … ${f.details.length - 6} more`);
    }
  }
  const fails = findings.filter(f => f.status === 'FAIL').length;
  console.log(`\n${fails === 0 ? '\x1b[32mAll passed\x1b[0m' : `\x1b[31m${fails} audit(s) failed\x1b[0m`}.\n`);
  process.exit(Math.min(254, fails));
}

// ── 2.13 data/facts.js is re-verified monthly (owner decision 2026-11-25) ──
function audit_2_13_facts_fresh(curriculum) {
  const F = loadFacts();
  const MAX_DAYS = 35;
  const age = Math.floor((Date.now() - Date.parse(F.verifiedOn + 'T00:00:00Z')) / 86400000);
  const ids = new Set();
  for (const ch of curriculum) {
    for (const l of ch.lessons) ids.add(l.id);
    if (ch.practicalTest) ids.add(ch.practicalTest.id);
    if (ch.theoreticalTest) ids.add(ch.theoreticalTest.id);
  }
  const dangling = (F.usedBy || []).filter(id => !ids.has(id));
  if (!(age >= 0)) fail('2.13', `data/facts.js verifiedOn is not a valid date (${F.verifiedOn})`);
  else if (age > MAX_DAYS) fail('2.13', `data/facts.js last verified ${age} days ago (${F.verifiedOn}) — monthly re-check overdue`, ['Re-verify every value against its source URL, then bump verifiedOn / cliVersion.']);
  else if (dangling.length) fail('2.13', `data/facts.js usedBy names ${dangling.length} unknown id(s)`, dangling);
  else pass('2.13', `data/facts.js verified ${age} day(s) ago (${F.verifiedOn}, ${F.cliVersion}); ${F.usedBy.length} dependants exist`);
}

// ── 2.14 Lesson videos are well-formed YouTube links (no embeds) ──────────
function audit_2_14_video_links(curriculum) {
  const RE = /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/;
  const bad = [];
  let n = 0;
  for (const ch of curriculum) for (const l of ch.lessons) for (const v of (l.videos || [])) {
    n++;
    if (!v || typeof v !== 'object' || !RE.test(v.url || '') || !v.title || !v.channel) bad.push(`${l.id}: ${JSON.stringify(v).slice(0, 80)}`);
  }
  if (bad.length) fail('2.14', `${bad.length} malformed lesson video entr(ies) — expected { title, channel, url }`, bad);
  else pass('2.14', `All ${n} lesson video links well-formed`);
}

// ── 2.15–2.17 A player can't guess the answer from its looks ──────────────
// In a fair four-option question the correct option is the longest (or the
// shortest) about 25 % of the time. Ties count as longest/shortest.
const MAX_TELL_SHARE = 0.35;
const MAX_CHAPTER_LONGEST_SHARE = 0.5; // a chapter has only 6–11 single-answer questions

function quizQuestions(curriculum) {
  return curriculum.flatMap(c => (c.theoreticalTest?.questionPool || []).map(q => ({
    id: q.id, chapter: c.id, options: q.options, correct: q.correctIndexes,
  })));
}

function knowledgeChecks(curriculum) {
  return curriculum.flatMap(c => (c.lessons || []).filter(l => l.check).map(l => ({
    id: `${l.id} check`, chapter: c.id, options: l.check.options, correct: [l.check.correctIndex],
  })));
}

// The option as the player sees it: no tags, no backticks, one char per entity.
const visibleText = s => String(s).replace(/<[^>]+>/g, '').replace(/`/g, '').replace(/&#?\w+;/g, 'x').trim();

function audit_answer_tells(id, label, questions) {
  const isExtreme = pick => q => {
    const lengths = q.options.map(o => visibleText(o).length);
    return lengths[q.correct[0]] === pick(...lengths);
  };
  const n = questions.length;
  const pct = k => `${Math.round(k / n * 100)}%`;
  const longest = questions.filter(isExtreme(Math.max));
  const shortest = questions.filter(isExtreme(Math.min));
  const positions = [];
  for (const q of questions) positions[q.correct[0]] = (positions[q.correct[0]] || 0) + 1;
  const letters = Array.from(positions, (k, i) => `${'ABCDEF'[i]} ${pct(k || 0)}`).join(', ');

  const bad = [];
  if (n === 0) bad.push('no single-answer questions found');
  if (longest.length > n * MAX_TELL_SHARE) bad.push(`correct option is the longest in ${longest.length}/${n} (${pct(longest.length)}, max 35%): ${longest.map(q => q.id).join(' ')}`);
  if (shortest.length > n * MAX_TELL_SHARE) bad.push(`correct option is the shortest in ${shortest.length}/${n} (${pct(shortest.length)}, max 35%): ${shortest.map(q => q.id).join(' ')}`);
  Array.from(positions, (k, i) => {
    if ((k || 0) > n * MAX_TELL_SHARE) bad.push(`option ${'ABCDEF'[i]} is correct in ${k}/${n} (${pct(k)}, max 35%)`);
  });
  for (const ch of new Set(questions.map(q => q.chapter))) {
    const all = questions.filter(q => q.chapter === ch).length;
    const long = longest.filter(q => q.chapter === ch);
    if (all >= 6 && long.length > all * MAX_CHAPTER_LONGEST_SHARE) bad.push(`${ch}: correct option is the longest in ${long.length}/${all} (max 50% per chapter)`);
  }
  if (bad.length) fail(id, `${label}: the look of an option gives the answer away`, bad);
  else pass(id, `${label}: no length or position tell (${n} questions; correct is longest ${pct(longest.length)}, shortest ${pct(shortest.length)}; ${letters})`);
}

function audit_2_17_duplicate_options(questions) {
  const bad = questions.filter(q => new Set(q.options.map(o => visibleText(o).toLowerCase())).size !== q.options.length);
  if (bad.length) fail('2.17', `${bad.length} question(s) with duplicate options`, bad.map(q => q.id));
  else pass('2.17', `No duplicate options (${questions.length} questions)`);
}

// ── 2.18 Dialogue portraits (engine/portraits.js, play/assets/portraits/) ──
function audit_2_18_portraits(npcs) {
  const repo = path.resolve(__dirname, '..', '..');
  const read = rel => fs.readFileSync(path.join(repo, rel), 'utf8');
  const dir = path.join(repo, 'play/assets/portraits');
  const MAX_KB = 200;
  const w = {};
  new Function('window', read('engine/portraits.js'))(w);
  const { CAST, POOL } = w.Portraits;
  const looks = read('play/characters/lookLadder.js').match(/LOOK_LADDER = \{[\s\S]*?\};/)[0].match(/'\w+'/g).map(s => s.slice(1, -1));
  const known = new Set([...Object.keys(CAST), ...POOL.map(r => `pool_${r}`), ...looks]);
  const bad = [];

  const index = JSON.parse(read('play/assets/portraits/index.json'));
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.webp')).map(f => f.slice(0, -5));
  for (const f of files) {
    const kb = fs.statSync(path.join(dir, `${f}.webp`)).size / 1024;
    if (kb > MAX_KB) bad.push(`${f}.webp is ${Math.round(kb)} KB (max ${MAX_KB})`);
    if (!index[f]) bad.push(`${f}.webp is not in index.json: run node scripts/portraits/build-index.mjs`);
    if (!known.has(f)) bad.push(`${f}.webp belongs to nobody in engine/portraits.js or lookLadder.js`);
  }
  for (const f of Object.keys(index)) if (!files.includes(f)) bad.push(`index.json lists ${f}, which has no picture`);

  // The table names real characters. The fin-* stand-ins are built in play.js itself.
  const play = read('play/play.js');
  const rosterIds = new Set(npcs.map(n => n.id));
  for (const [file, p] of Object.entries(CAST)) {
    for (const id of p.npcs) if (!rosterIds.has(id) && !play.includes(`id: '${id}'`)) bad.push(`${file}: no NPC "${id}" in the game`);
    for (const n of npcs) if (p.npcs.includes(n.id) && n.name && !n.id.startsWith('auto-') && n.name !== p.name) bad.push(`${file}: "${p.name}" is called "${n.name}" in the game`);
  }
  const shared = read('play/characters/npcCasting.js').match(/AUTO_POOL = \[([\s\S]*?)\]/)[1].match(/'\w+'/g).map(s => s.slice(1, -1));
  for (const r of shared) if (!POOL.includes(r)) bad.push(`shared model ${r} has no pool portrait name`);

  if (bad.length) fail('2.18', `${bad.length} dialogue portrait problem(s)`, bad);
  else pass('2.18', `Dialogue portraits consistent (${files.length} of ${known.size} pictures present)`);
}

main();
