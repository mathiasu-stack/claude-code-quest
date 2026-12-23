#!/usr/bin/env node
// evaluator.cjs — do the hands-on tests mean something?
//
// December 2026: one hand-typed text of 1,196 characters passed all 17 tests at
// 100 %, while an honest `claude -p` paste failed chapter 1. Since then a test is
// graded only on what Claude said in one real run (this attempt's code in it, YES
// to every check). This audit keeps it that way.
//
//   5.1  Every test asks for one real run, and has at least one check
//   5.2  Keyword salad fails every test, also around a run with nothing in it
//   5.3  A realistic honest run scores 100 % on every test
//   5.4  Bare SKILL.md frontmatter and the critic's forgeries fail every test
//   5.5  A run with an old code, for another test, cut short, on the wrong model
//        or with one NO fails
//   5.6  The command on the page is the command the local server runs
//        (data/verify_prompts.json), and every check is graded
//   5.7  Commands work as typed in PowerShell 5.1, cmd, bash and zsh
//   5.8  Every step renders clean: no raw tags or backticks on the page, and no
//        Copy block that ends in the middle (chapters 5 and 13, 2026-12-22)
//   5.9  What Claude said about a check is quoted from its first character
//
// Grades exactly like ui/test.js: test.criteria + the evidence criterion.

const fs = require('fs');
const path = require('path');
const { REPO, loadCurriculum } = require('./lib/extract.cjs');

const findings = [];
const report = (id, ok, bad) => findings.push({ id, status: bad.length ? 'FAIL' : 'PASS', summary: bad.length ? `NOT TRUE: ${ok}` : ok, details: bad });

function loadEvaluator() {
  const w = {};
  new Function('window', fs.readFileSync(path.join(REPO, 'engine/evaluator.js'), 'utf8'))(w);
  return w.Evaluator;
}

const NONCE = 'KDQ-A0D1';
const FIXTURES = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/evaluator.json'), 'utf8'));

// The shape Claude Code v2.1.355 prints (fields the grader does not use left out).
function runJson(test, result, over = {}) {
  const model = `claude-${test.evidence.modelIncludes || 'opus'}-5-6`;
  return JSON.stringify({
    type: 'result', subtype: 'success', is_error: false, duration_ms: 5321, num_turns: 3, result,
    session_id: '3f0c1f1e-5b1c-4c53-9d1e-0a6f2f3b7c11', total_cost_usd: 0.0123,
    usage: { input_tokens: 5, output_tokens: 210 }, modelUsage: { [model]: { inputTokens: 5, outputTokens: 210 } },
    subagent_stats: { spawned: test.evidence.minSubagents || 0 }, ...over,
  });
}
const checks = (test) => test.criteria.filter(c => c.type === 'check').map(c => c.value);
const answers = (test, no = 0) => checks(test).map(n => `CHECK ${n}: ${n === no ? 'NO' : 'YES'}, looked at the file.`).join('\n');
// What the test wants to see besides the checks.
const extras = (test) => test.criteria.map(c => c.type === 'keyword' ? [].concat(c.value)[0] : c.type === 'structure' ? '\n1. a step\n2. another step' : '').join(' ');
const salad = (test) => [extras(test), answers(test), NONCE, FIXTURES.skeletonKey.split('\n').slice(0, -1).join('\n')].join('\n');

function main() {
  const E = loadEvaluator();
  const tests = loadCurriculum().map(c => c.practicalTest).filter(Boolean);
  const grade = (t, text, ctx = {}) => E.evaluate(text, t.criteria.concat({ type: 'evidence', value: t.evidence, weight: 3, required: true, description: 'evidence' }),
    t.minLength || 0, t.passThreshold, { nonce: NONCE, ...ctx });
  const each = (fn) => tests.flatMap(t => [].concat(fn(t) || []).map(m => `${t.id}: ${m}`));

  report('5.1', `Every practical test asks for one real run and has checks (${tests.length})`, each(t =>
    (!t.evidence?.prompt || JSON.stringify(t.evidence.accept) !== '["headless-run"]') ? 'evidence must be one headless run with a prompt'
      : !checks(t).length ? 'no check criteria' : null));

  report('5.2', 'Keyword salad fails every test, also around an empty run', each(t => [
    grade(t, salad(t)).passed && 'salad alone passes',
    grade(t, salad(t) + '\n' + runJson(t, NONCE)).passed && 'salad around a run that says nothing passes',
  ].filter(Boolean)));

  report('5.3', 'A realistic honest run scores 100 % on every test', each(t => {
    const r = grade(t, runJson(t, `Here is what I found.\n${extras(t)}\n\n${answers(t)}\n\n${NONCE}`));
    return r.passed && r.score === 100 ? null : `scored ${r.score}, problem ${r.problem}`;
  }));

  const forgeries = { 'skeleton key (1,196 characters)': FIXTURES.skeletonKey, 'capstone_fake_answer': FIXTURES.capstoneFake,
    'bare frontmatter': '---\nname: x\ndescription: does a thing\n---\n\nStep one: do the thing carefully.\nStep two: report what changed and why.\n1. a\n- b NONCE' };
  report('5.4', 'The critic\'s forgeries and a bare SKILL.md fail every test', each(t => Object.entries(forgeries)
    .filter(([, text]) => grade(t, text.replace(/NONCE/g, NONCE)).passed).map(([name]) => `${name} passes`)));

  report('5.5', 'A wrong, reused, cut or half-good run fails', each(t => {
    const good = `${extras(t)}\n${answers(t)}\n${NONCE}`;
    const cases = {
      'no code': [runJson(t, good.replace(NONCE, ''))],
      'old code': [runJson(t, good.replace(NONCE, 'KDQ-0001'))],
      'cut short': [runJson(t, good).slice(0, -40)],
      'error run': [runJson(t, good, { is_error: true })],
      'used for another test': [runJson(t, good), { usedSessions: { '3f0c1f1e-5b1c-4c53-9d1e-0a6f2f3b7c11': 'other-test' } }],
      'no code given to the player': [runJson(t, good), { nonce: null }],
    };
    if (t.evidence.modelIncludes) cases['wrong model'] = [runJson(t, good, { modelUsage: { 'claude-other': {} } })];
    if (t.evidence.minSubagents) cases['no subagents'] = [runJson(t, good, { subagent_stats: { spawned: 0 } })];
    for (const n of checks(t)) cases[`NO on check ${n}`] = [runJson(t, `${extras(t)}\n${answers(t, n)}\n${NONCE}`)];
    return Object.entries(cases).filter(([, [text, ctx]]) => grade(t, text, ctx).passed).map(([name]) => `${name} passes`);
  }));

  const served = JSON.parse(fs.readFileSync(path.join(REPO, 'data/verify_prompts.json'), 'utf8')).tests;
  report('5.6', 'Page and local server run the same command, and every check is graded', each(t => {
    const s = served[t.id];
    if (!s) return 'missing in data/verify_prompts.json';
    const cmd = ['claude -p', `"${s.prompt}"`, ...s.flags, '--output-format json'].join(' ');
    const asked = [...s.prompt.matchAll(/Check (\d)/g)].map(m => Number(m[1]));
    return [cmd !== t.evidence.prompt && 'command differs from data/verify_prompts.json',
      (s.checks !== asked.length || JSON.stringify(asked) !== JSON.stringify(checks(t))) && `checks asked ${asked}, graded ${checks(t)}, counted ${s.checks}`,
      (s.minSubagents || 0) !== (t.evidence.minSubagents || 0) && 'minSubagents differs',
      !s.prompt.includes('{nonce}') && 'no {nonce}',
      s.flags.some(f => /skip|bypass|dontAsk|acceptEdits|allowed/i.test(f)) && 'a flag loosens permissions'].filter(Boolean);
  }).concat(Object.keys(served).filter(id => !tests.some(t => t.id === id)).map(id => `${id}: no such test`)));

  // Inside double quotes these mean something to one of the shells.
  report('5.7', 'Commands are safe to paste in PowerShell 5.1, cmd, bash and zsh', each(t => {
    const m = String(t.evidence?.prompt).match(/^claude -p "([^"]+)"((?: --?[\w-]+(?: \w+)?)+)$/);
    const typed = (t.steps || []).flatMap(s => [...s.matchAll(/<pre><code>([\s\S]*?)<\/code>/g)].map(x => x[1])).join('\n');
    return [!m && 'not of the form claude -p "…" --flags', m && /[$`\\!%^&|<>\u0080-\uffff]/.test(m[1]) && `character with a special meaning: ${m[1].match(/[$`\\!%^&|<>\u0080-\uffff]/)[0]}`,
      /&&|\|\||\$\(/.test(typed) && 'a typed line uses && or $(…)'].filter(Boolean);
  }));

  const w = { addEventListener() {} };
  new Function('window', fs.readFileSync(path.join(REPO, 'ui/test.js'), 'utf8'))(w);
  report('5.8', 'Every step of every test renders without raw code, and every Copy block is complete', each(t => (t.steps || []).flatMap((s, i) => {
    const html = w.TestView.stepHtml(s);
    const text = html.replace(/<[^>]+>/g, '');
    const blocks = [...html.matchAll(/<pre[^>]*><code>([\s\S]*?)<\/code><\/pre>/g)].map(m => m[1].replace(/<[^>]+>/g, ''));
    return [/&lt;\/?(pre|code|span|br)/.test(html) && `step ${i + 1} shows raw tags`, text.includes('`') && `step ${i + 1} shows a backtick`,
      blocks.some(b => /[:,]$/.test(b.trim())) && `step ${i + 1}: a Copy block stops halfway`].filter(Boolean);
  })));

  const quoted = (said) => E.evaluate(runJson(tests[0], `CHECK 1: ${said}\nCHECK 2: YES\n${NONCE}`), [{ type: 'check', value: 1, weight: 1 }, { type: 'evidence', value: tests[0].evidence, weight: 1, required: true }], 0, 0, { nonce: NONCE }).criteriaResults[0].note;
  report('5.9', 'The reason Claude gives is quoted from its first character', Object.entries({
    'YES. `.claude/settings.json` exists': '`.claude/settings.json` exists', '**YES** - .mcp.json has it': '.mcp.json has it',
    'NO \u2014 the file is missing': 'the file is missing', 'YES, (all of them)': '(all of them)', 'YES': '',
  }).map(([said, want]) => [said, want, quoted(said)]).filter(([, want, got]) => want !== got).map(([said, , got]) => `"${said}" became "${got}"`));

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
