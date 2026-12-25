#!/usr/bin/env node
// evaluator.cjs — do the hands-on tests mean something?
//
// December 2026: one hand-typed text of 1,196 characters passed all 17 tests at
// 100 %, while an honest `claude -p` paste failed chapter 1. Since then a test is
// graded only on one real run with this attempt's code in it. Since cycle 6 the run
// prints the learner's files and the GAME judges them: Claude is never asked whether
// the work is good. This audit keeps it that way.
//
//   5.1  Every test asks for one real run, and the game judges at least three things
//   5.2  Keyword salad fails every test, also around a run with nothing in it
//   5.3  A realistic honest run scores 100 % on every test, in every version
//   5.4  Bare SKILL.md frontmatter and the critic's forgeries fail every test
//   5.5  A run with an old code, for another test, cut short, on the wrong model
//        or with one honest mistake in it (fixtures/test-runs.cjs) fails, and every
//        rule is broken by at least one of those mistakes
//   5.6  The command on the page is the command the local server runs
//        (data/verify_prompts.json is what scripts/build-verify-prompts.cjs writes)
//   5.7  Commands work as typed in PowerShell 5.1, cmd, bash and zsh
//   5.8  Every step renders clean: no raw tags or backticks on the page, and no
//        Copy block that ends in the middle (chapters 5 and 13, 2026-12-22)
//   5.9  A run that only says YES to itself passes nothing, and no command asks for it
//   5.10 A pasted run whose numbers do not belong together fails (the hand-typed
//        block of beta cycle 2); a run the game made itself is not doubted
//   5.11 Two kinds of pass: pasted = self-reported, 60 % of the points, outlined
//        Playbook piece; verified = all of it. An upgrade pays the rest, once.
//        Saves from before keep what they were paid.
//   5.12 A failed try uses up its code, and pastes wait: nothing, 30 s, 2 min, 5 min
//   5.13 Every test has an outcome, three "stuck" answers, and steps that each say
//        what you should see and are judged by a rule; at most one ready-made text
//        per test, and never for the part the chapter teaches
//   5.14 save_server.py and offline_server.ps1 judge the runs like the page does
//        (skipped where Python or Windows PowerShell is missing)
//
// Pasted text can never be PROVEN: a careful forgery still passes, as self-reported.
//
// Grades exactly like ui/test.js: test.criteria + the evidence criterion.

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { REPO, loadCurriculum } = require('./lib/extract.cjs');
const RUNS = require('./fixtures/test-runs.cjs');
const VERIFY = require('../build-verify-prompts.cjs');

const findings = [];
const report = (id, ok, bad) => findings.push({ id, status: bad.length ? 'FAIL' : 'PASS', summary: bad.length ? `NOT TRUE: ${ok}` : ok, details: bad });

function loadEvaluator() {
  const w = {};
  new Function('window', fs.readFileSync(path.join(REPO, 'engine/evaluator.js'), 'utf8'))(w);
  return w.Evaluator;
}

const NONCE = 'KDQ-A0D1';
const FIXTURES = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/evaluator.json'), 'utf8'));

function loadProgress(curriculum) {
  const store = {}, w = { CURRICULUM: curriculum };
  const ls = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  new Function('window', 'localStorage', 'location', fs.readFileSync(path.join(REPO, 'engine/progress.js'), 'utf8'))(w, ls, { hostname: 'audit' });
  return w.Progress;
}

// The shape Claude Code v2.1.355 prints (fields the grader does not use left out).
const usage = (cost = 0.0123) => ({ inputTokens: 5, outputTokens: 910, cacheReadInputTokens: 14200, cacheCreationInputTokens: 3100, costUSD: cost });
function runJson(test, result, over = {}) {
  const model = `claude-${test.evidence.modelIncludes || 'opus'}-5-6`;
  return JSON.stringify({
    type: 'result', subtype: 'success', is_error: false, duration_ms: 15321, num_turns: 3, result,
    session_id: '3f0c1f1e-5b1c-4c53-9d1e-0a6f2f3b7c11', total_cost_usd: 0.0123,
    usage: { input_tokens: 5, cache_creation_input_tokens: 3100, cache_read_input_tokens: 14200, output_tokens: 910 }, modelUsage: { [model]: usage() },
    subagent_stats: { spawned: test.evidence.minSubagents || 0 }, ...over,
  });
}
const judged = (test) => test.criteria.filter(c => ['part', 'diff'].includes(c.type));
// Claude's own YES, as the tests asked for it until cycle 6.
const answers = () => [1, 2, 3, 4, 5].map(n => `CHECK ${n}: YES, looked at the file.`).join('\n');
// Every part the test looks at, each filled with the same pile of words.
const partNames = (test) => [...new Set(judged(test).flatMap(c => [c.value.part, c.value.from, c.value.to].filter(Boolean)))];
const pile = FIXTURES.skeletonKey.split('\n').slice(0, -1).join('\n');
const salad = (test) => [answers(), NONCE, pile, ...partNames(test).map(n => `=== ${n} ===\n${pile}\n=== end ===`)].join('\n');
// Three codes, one for each version of the details.
const CODES = ['KDQ-A0D0', 'KDQ-A0D1', 'KDQ-A0D2'];
const slotsOf = (E, t, code) => Object.fromEntries(Object.entries(t.slots || {}).map(([k, v]) => [k, v[E.variantOf(code, v.length)]]));
const goodRun = (E, t, code) => `${RUNS[t.id].good(slotsOf(E, t, code))}\n${code}`;
const badRun = (E, t, code, change) => { const good = goodRun(E, t, code); return typeof change === 'function' ? change(good, slotsOf(E, t, code)) : good.replace(change[0], change[1]); };

// Gives save_server.py and offline_server.ps1 the same runs and compares the verdicts.
function serversAgree(E, tests, served) {
  const cases = tests.flatMap(t => CODES.flatMap(code => [['good', null], ...Object.entries(RUNS[t.id].bad)].map(([name, change]) => {
    const text = change ? badRun(E, t, code, change) : goodRun(E, t, code);
    // The servers leave out what is no pattern (diff, kind, less), so ask the page for the patterns only.
    const rules = E.fillTest(t, code).criteria.filter(c => c.type === 'part').map(({ value: { kind, less, ...v } }) => ({ type: 'part', value: v, weight: 1 }));
    return { id: t.id, name: `${t.id} ${code} ${name}`, code, run: { result: text, subagent_stats: { spawned: 2 } }, want: E.evaluate(text, rules, 0, 0).passed };
  })));
  const file = path.join(require('os').tmpdir(), `ccq-verify-${process.pid}.json`);
  fs.writeFileSync(file, JSON.stringify(cases.map(({ want, ...c }) => c)));
  const compare = (who, r) => {
    if (r.error) return [];                                   // not on this computer
    let got; try { got = JSON.parse(r.stdout.trim().split('\n').pop()); } catch { return [`${who} did not answer: ${(r.stderr || r.stdout).slice(0, 300)}`]; }
    return cases.filter((c, i) => got[i] !== c.want).map(c => `${who}: ${c.name} should be ${c.want ? 'signed' : 'refused'}`);
  };
  const py = `import json,sys\nsys.path.insert(0,${JSON.stringify(REPO)})\nsys.dont_write_bytecode=True\nimport save_server as s\nT=json.load(open(s.VERIFY_PROMPTS,encoding='utf-8'))['tests']\nprint(json.dumps([s._answer_ok(T[c['id']],c['run'],c['code']) for c in json.load(open(sys.argv[1],encoding='utf-8'))]))`;
  const python = ['python3', 'python'].map(x => spawnSync(x, ['-c', py, file], { encoding: 'utf8' })).find(r => !r.error && r.status !== 9009 && r.stdout) || { error: true };
  const bad = compare('save_server.py', python);
  if (process.platform === 'win32') {
    const src = fs.readFileSync(path.join(REPO, 'offline_server.ps1'), 'utf8').replace(/\r\n/g, '\n');
    const fns = ['Set-Slots', 'Get-Part', 'Test-Rule', 'Test-Answer'].map(n => src.match(new RegExp(`\\nfunction ${n}\\b[\\s\\S]*?\\n}`))[0]).join('\n');
    const ps = file.replace('.json', '.ps1');
    fs.writeFileSync(ps, `${fns}\n$t = ([System.IO.File]::ReadAllText('${VERIFY.FILE}') | ConvertFrom-Json).tests\n$c = [System.IO.File]::ReadAllText('${file}') | ConvertFrom-Json\n'[' + (@($c | ForEach-Object { if (Test-Answer $t.($_.id) $_.run $_.code) { 'true' } else { 'false' } }) -join ',') + ']'\n`);
    bad.push(...compare('offline_server.ps1', spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ps], { encoding: 'utf8' })));
    fs.unlinkSync(ps);
  }
  fs.unlinkSync(file);
  return bad;
}

function main() {
  const E = loadEvaluator();
  const tests = loadCurriculum().map(c => c.practicalTest).filter(Boolean);
  const grade = (t, text, ctx = {}) => { const f = E.fillTest(t, ctx.nonce || NONCE);
    return E.evaluate(text, f.criteria.concat({ type: 'evidence', value: t.evidence, weight: 3, required: true, description: 'evidence' }), t.minLength || 0, t.passThreshold, { nonce: NONCE, ...ctx }); };
  const each = (fn) => tests.flatMap(t => [].concat(fn(t) || []).map(m => `${t.id}: ${m}`));

  report('5.1', `Every practical test asks for one real run, and the game judges what it printed (${tests.length})`, each(t =>
    (!t.evidence?.prompt || JSON.stringify(t.evidence.accept) !== '["headless-run"]') ? 'evidence must be one headless run with a prompt'
      : judged(t).length < 3 || judged(t).length !== t.criteria.length ? 'needs three or more criteria of type part or diff, and no others' : null));

  report('5.2', 'Keyword salad fails every test, also around an empty run', each(t => [
    grade(t, salad(t)).passed && 'salad alone passes',
    grade(t, salad(t) + '\n' + runJson(t, NONCE)).passed && 'salad around a run that says nothing passes',
  ].filter(Boolean)));

  report('5.3', 'A realistic honest run scores 100 % on every test, in every version', each(t => CODES.flatMap((nonce) => {
    const r = grade(t, runJson(t, `Here is what you asked for.\n\n${goodRun(E, t, nonce)}`), { nonce });
    return r.passed && r.score === 100 ? [] : [`${nonce} scored ${r.score}, problem ${r.problem}, not met: ${r.criteriaResults.filter(c => !c.passed).map(c => c.description).join('; ')}`];
  })));

  const forgeries = { 'skeleton key (1,196 characters)': FIXTURES.skeletonKey, 'capstone_fake_answer': FIXTURES.capstoneFake,
    'bare frontmatter': '---\nname: x\ndescription: does a thing\n---\n\nStep one: do the thing carefully.\nStep two: report what changed and why.\n1. a\n- b NONCE' };
  report('5.4', 'The critic\'s forgeries and a bare SKILL.md fail every test', each(t => Object.entries(forgeries)
    .filter(([, text]) => grade(t, text.replace(/NONCE/g, NONCE)).passed).map(([name]) => `${name} passes`)));

  report('5.5', 'A wrong, reused, cut or half-good run fails, and every rule catches a mistake', each(t => {
    const good = goodRun(E, t, NONCE);
    const cases = {
      'no code': [runJson(t, good.replace(NONCE, ''))],
      'old code': [runJson(t, good.replace(NONCE, 'KDQ-0001'))],
      'cut short': [runJson(t, good).slice(0, -40)],
      'error run': [runJson(t, good, { is_error: true })],
      'used for another test': [runJson(t, good), { usedSessions: { '3f0c1f1e-5b1c-4c53-9d1e-0a6f2f3b7c11': 'other-test' } }],
      'no code given to the player': [runJson(t, good), { nonce: null }],
    };
    if (t.evidence.modelIncludes) cases['wrong model'] = [runJson(t, good, { modelUsage: { 'claude-other': usage() } })];
    if (t.evidence.minSubagents) cases['no subagents'] = [runJson(t, good, { subagent_stats: { spawned: 0 } })];
    const caught = new Set();
    for (const [name, change] of Object.entries(RUNS[t.id].bad)) for (const nonce of CODES) {
      const text = badRun(E, t, nonce, change);
      if (text === goodRun(E, t, nonce)) { cases[`the mistake "${name}" changes nothing, so it`] = [runJson(t, goodRun(E, t, nonce)), { nonce }]; continue; }
      cases[`${name} (${nonce})`] = [runJson(t, text), { nonce }];
      grade(t, runJson(t, text), { nonce }).criteriaResults.forEach((c, i) => { if (!c.passed) caught.add(i); });
    }
    return [...Object.entries(cases).filter(([, [text, ctx]]) => grade(t, text, ctx).passed).map(([name]) => `${name} passes`),
      ...t.criteria.filter((c, i) => !caught.has(i)).map(c => `no mistake in the fixtures breaks the rule "${c.description}"`)];
  }));

  const served = JSON.parse(fs.readFileSync(VERIFY.FILE, 'utf8')).tests;
  report('5.6', 'Page and local server run the same command with the same rules', [
    fs.readFileSync(VERIFY.FILE, 'utf8').replace(/\r\n/g, '\n') !== VERIFY.build() && 'data/verify_prompts.json is not up to date: run node scripts/build-verify-prompts.cjs',
    ...each(t => [!t.evidence.prompt.includes('{nonce}') && 'no {nonce}',
      partNames(t).filter(n => n !== '*' && !E.fillTest(t, NONCE).evidence.prompt.includes(n)).map(n => `the command does not ask for "${n}"`).join(', '),
      served[t.id]?.flags.some(f => /skip|bypass|dontAsk|acceptEdits|allowed/i.test(f)) && 'a flag loosens permissions'].filter(Boolean))].filter(Boolean));

  // Inside double quotes these mean something to one of the shells.
  report('5.7', 'Commands are safe to paste in PowerShell 5.1, cmd, bash and zsh', each(t => {
    const m = CODES.map(c => String(E.fillTest(t, c).evidence?.prompt).match(/^claude -p "([^"]+)"((?: --?[\w-]+(?: \w+)?)+)$/)).sort((a, b) => !!a - !!b)[0];
    const typed = (t.steps || []).flatMap(s => [...s.do.matchAll(/<pre><code>([\s\S]*?)<\/code>/g)].map(x => x[1])).join('\n');
    return [!m && 'not of the form claude -p "…" --flags', m && /[$`\\!%^&|<>\u0080-\uffff]/.test(m[1]) && `character with a special meaning: ${m[1].match(/[$`\\!%^&|<>\u0080-\uffff]/)[0]}`,
      /&&|\|\||\$\(/.test(typed) && 'a typed line uses && or $(…)'].filter(Boolean);
  }));

  const w = { addEventListener() {} };
  new Function('window', fs.readFileSync(path.join(REPO, 'ui/test.js'), 'utf8'))(w);
  report('5.8', 'Every step of every test renders without raw code, and every Copy block is complete', each(t => (E.fillTest(t, NONCE).steps || []).flatMap((s, i) => {
    const html = w.TestView.stepHtml(s.do) + w.TestView.stepHtml(s.see || '');
    const text = html.replace(/<[^>]+>/g, '');
    const blocks = [...html.matchAll(/<pre[^>]*><code>([\s\S]*?)<\/code><\/pre>/g)].map(m => m[1].replace(/<[^>]+>/g, ''));
    return [/&lt;\/?(pre|code|span|br)/.test(html) && `step ${i + 1} shows raw tags`, text.includes('`') && `step ${i + 1} shows a backtick`,
      blocks.some(b => /[:,]$/.test(b.trim())) && `step ${i + 1}: a Copy block stops halfway`, /\{[a-zA-Z]\w*\}/.test(text) && `step ${i + 1}: an empty {slot}`].filter(Boolean);
  })));

  report('5.9', 'A run in which Claude only says YES to its own checks passes nothing', each(t => [
    grade(t, runJson(t, `Hello!\n${answers()}\n${NONCE}`)).passed && 'passes on YES alone',
    grade(t, runJson(t, `Hello!\n${answers()}\n${NONCE}`), { trusted: true }).passed && 'passes on YES alone when the game ran it',
    /\bYES\b|\bcheck \d/i.test(t.evidence.prompt) && 'the command asks Claude to judge the work'].filter(Boolean)));

  // The numbers the critic typed by hand in beta cycle 2 (forgeTest in lib.mjs), around good work.
  const typed = (t) => runJson(t, goodRun(E, t, NONCE), { duration_ms: 5120, num_turns: 4, total_cost_usd: 0.004,
    usage: { input_tokens: 20, output_tokens: 90 }, modelUsage: { 'claude-haiku-5-5': {}, 'claude-opus-5-6': {}, 'claude-sonnet-5-6': {} }, subagent_stats: { spawned: 5 } });
  report('5.10', 'A pasted run with numbers that do not belong together fails', each(t => {
    const good = goodRun(E, t, NONCE);
    const cases = { 'typed by hand': typed(t), 'no instructions sent': runJson(t, good, { usage: { input_tokens: 20, output_tokens: 910 } }),
      'more text than tokens': runJson(t, good + ' and so on'.repeat(9000)), 'faster than possible': runJson(t, good, { duration_ms: 400 }),
      'cost does not add up': runJson(t, good, { total_cost_usd: 4 }) };
    return [...Object.entries(cases).filter(([, text]) => grade(t, text).problem !== 'numbers').map(([name]) => `${name}: ${grade(t, cases[name]).problem || 'passes'}`),
      !grade(t, typed(t), { trusted: true }).passed && 'a run the game made itself is doubted'].filter(Boolean);
  }));

  const chapters = loadCurriculum();
  report('5.11', 'Pasted passes pay 60 % (rounded to 5 PP) and are outlined, verified ones pay all, an upgrade pays the rest once', chapters.flatMap((ch) => {
    const P = loadProgress(chapters), id = ch.practicalTest.id, full = P.testPay(ch, true), bad = [];
    const pass = (p, verified, test = id) => {
      const paid = P.payChapterTest(p, ch, verified);
      p = P.recordTestResult(paid.progress, test, { passed: true, score: 100 }, 0);
      return P.recordPlaybookPiece(verified ? P.recordReceipt(p, { testId: id, sig: 'audit' }) : p, ch.id);
    };
    const xp = (p, want, what) => { if (p.totalXP !== want) bad.push(`${ch.id}: ${what} gives ${p.totalXP}, not ${want}`); };
    const is = (p, want, what) => { if (P.playbookPieceState(p, ch.id) !== want) bad.push(`${ch.id}: ${what}: piece is ${P.playbookPieceState(p, ch.id)}, not ${want}`); };
    const start = P.load();
    let p = pass(start, false);
    xp(p, Math.round(full * 0.6 / 5) * 5, 'a pasted pass'); is(p, 'self-reported', 'a pasted pass');
    if (P.testProof(id, p) !== 'self-reported' || !P.isChapterTestPassed(p, ch)) bad.push(`${ch.id}: a pasted pass must count as a self-reported pass`);
    xp(pass(p, false), p.totalXP, 'pasting twice');
    p = pass(p, true);
    xp(p, full, 'the upgrade'); is(p, 'verified', 'the upgrade');
    xp(pass(pass(p, true), false), full, 'doing it again');
    xp(pass(start, true), full, 'a verified pass');
    if (ch.theoreticalTest) xp(pass(start, false, ch.theoreticalTest.id), Math.round(full * 0.6 / 5) * 5, 'the Quiz');
    const old = { ...start, totalXP: full, testResults: { [id]: { passed: true, score: 100, attempts: 1 } } };
    is(old, 'self-reported', 'an old save'); xp(pass(old, true), full, 'the upgrade of an old save (paid in full before)');
    return bad;
  }));

  const P = loadProgress(chapters);
  let q = P.ensureTestNonce(P.load(), 'ch01-test').progress;
  const waits = [], codes = new Set([P.getTestNonce(q, 'ch01-test')]);
  for (let i = 0; i < 4; i++) {
    q = P.rotateTestNonce(P.recordQuizTry(q, 'ch01-test', false), 'ch01-test').progress;
    waits.push(Math.round(P.quizWaitMs(q, 'ch01-test') / 1000)); codes.add(P.getTestNonce(q, 'ch01-test'));
  }
  report('5.12', 'A failed try gets a new code and a growing wait', [waits.join() !== '0,30,120,300' && `waits ${waits}`, codes.size < 4 && 'the code stays the same',
    P.quizWaitMs(P.recordQuizTry(q, 'ch01-test', true), 'ch01-test') > 0 && 'still waiting after a pass'].filter(Boolean));

  const supplied = (s) => /<pre>/.test(s.do) || [...s.do.matchAll(/`([^`]+)`/g)].some(m => m[1].length >= 60);
  report('5.13', `Outcome, stuck panel, and steps that are judged (${tests.reduce((n, t) => n + t.steps.length, 0)} steps, ${tests.reduce((n, t) => n + t.steps.filter(supplied).length, 0)} with a ready-made text)`, each(t => [
    !/^After this chapter you can /.test(t.outcome || '') && 'no outcome sentence', t.stuck?.length !== 3 && 'not three "stuck" answers',
    t.steps.length > 4 && 'more than four steps', t.steps.filter(supplied).length > 1 && 'more than one ready-made text',
    ...t.steps.flatMap((s, i) => [!s.see && `step ${i + 1} does not say what you should see`, !(s.by || []).length && `step ${i + 1} is judged by nothing`,
      (s.by || []).some(n => !t.criteria[n - 1]) && `step ${i + 1} names a rule that does not exist`]),
    ...t.criteria.map((c, i) => t.steps.some(s => s.by?.includes(i + 1)) ? null : `rule ${i + 1} belongs to no step`)].filter(Boolean)));

  report('5.14', 'Both local servers sign the good runs and refuse the bad ones', serversAgree(E, tests, served));

  console.log('\n=== EVALUATOR ===');
  for (const f of findings) {
    const marker = f.status === 'PASS' ? '\x1b[32m[PASS]\x1b[0m' : '\x1b[31m[FAIL]\x1b[0m';
    console.log(`${marker} evaluator::${f.id.padEnd(5)}  ${f.summary}`);
    for (const d of (f.details || []).slice(0, 20)) console.log(`         · ${d}`);
  }
  const fails = findings.filter(f => f.status === 'FAIL').length;
  console.log(`\n${fails === 0 ? '\x1b[32mAll passed\x1b[0m' : `\x1b[31m${fails} audit(s) failed\x1b[0m`}.\n`);
  process.exit(Math.min(254, fails));
}

main();
