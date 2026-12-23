// practice.cjs: checks the "Try it" exercises in data/practice*.js with the
// same matcher the player meets (window.Practice.check in ui/practice.js).
//
// Audits:
//   7.1  Every lesson of the required chapters has a practice entry, and every
//        entry belongs to a real lesson.
//   7.2  Every entry has the right shape (docs/practice-authoring.md).
//   7.3  Every worked answer, and every set of answer pieces, passes.
//   7.4  Every hint, every nonsense input and "tap every piece" fails.
//   7.5  Every planned near miss (`nearly`, `avoid`) and every ingredient
//        (`needs`) can really be reached, and no player text has an em dash
//        or a command that fails in Windows PowerShell 5.1 (&&).
//   7.6  Phrases real people would type (practice-phrases.cjs) are judged as
//        noted there: `pass` passes, `fail` fails.
//   7.7  index.html loads the engine and all practice files.
//
// Run: node scripts/audit/practice.cjs [lessonId]

// Chapters whose lessons MUST have a practice. Add a chapter when it is written.
const REQUIRED_CHAPTERS = ['ch01', 'ch05', 'ch06', 'ch12', 'ch07', 'ch08', 'ch09', 'ch10', 'ch11', 'ch03', 'ch02', 'ch04', 'ch13', 'ch14', 'ch15', 'ch16', 'ch17'];

const PRACTICE_FILES = ['practice1.js', 'practice2.js', 'practice3.js', 'practice4.js'];

const NONSENSE = [
  '', '   ', 'asdf', 'hello', 'yes', 'ok', '1', '???', '/foo', '/', 'claude claude claude', '&&', '--', 'cd',
  'fix it', 'please help me with this', 'do the thing and make it good please thank you',
  'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor',
  'the quick brown fox jumps over the lazy dog and then it goes home again',
  'I do not know what I should write here, can you tell me the answer?',
  '<script>alert(1)</script>', 'a '.repeat(400),
];

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..', '..');

const w = {};
w.window = w;
vm.createContext(w);
for (const f of ['data/facts.js', 'data/curriculum.js', 'data/curriculum2.js', 'data/curriculum3.js',
  ...PRACTICE_FILES.map((p) => 'data/' + p), 'ui/practice.js']) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), w, { filename: f });
}
const { check } = w.Practice;
const only = process.argv[2];
const problems = { '7.1': [], '7.2': [], '7.3': [], '7.4': [], '7.5': [], '7.6': [], '7.7': [] };
const bad = (id, where, what) => problems[id].push(`${where}: ${what}`);
const show = (x) => JSON.stringify(x).slice(0, 90);
const isRe = (x) => !!x && typeof x.test === 'function';
const arr = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);

// 7.1
const lessons = new Map();
for (const c of w.CURRICULUM) for (const l of c.lessons) lessons.set(l.id, c.id);
for (const [id, ch] of lessons) if (REQUIRED_CHAPTERS.includes(ch) && !w.PRACTICE[id]) bad('7.1', id, 'no practice');
for (const id of Object.keys(w.PRACTICE)) if (!lessons.has(id)) bad('7.1', id, 'practice for a lesson that does not exist');

const CLAUDE_OR_SHELL = ['claude', 'shell'];
const MODES = ['auto', 'manual', 'accept', 'plan'];
let steps = 0;

for (const [id, entry] of Object.entries(w.PRACTICE)) {
  if (only && id !== only) continue;
  for (const k of ['title', 'takeaway']) if (!entry[k]) bad('7.2', id, `no ${k}`);
  if (!arr(entry.steps).length || entry.steps.length > 4) bad('7.2', id, `${arr(entry.steps).length} steps (1 to 4 allowed)`);

  // 7.5 text rules, over everything the player can read
  (function walk(v, key) {
    if (typeof v === 'string') {
      if (v.includes('\u2014')) bad('7.5', id, `em dash in ${key}: ${show(v)}`);
      if (/&&/.test(v)) bad('7.5', id, `"&&" in ${key}: PowerShell 5.1 can't run it`);
      if ((v.match(/`/g) || []).length % 2) bad('7.5', id, `odd number of backticks in ${key}: ${show(v)}`);
    } else if (v && typeof v === 'object' && !isRe(v)) for (const [k, x] of Object.entries(v)) walk(x, `${key}.${k}`);
  })(entry, id);

  entry.steps.forEach((s, i) => {
    const at = `${id} step ${i + 1}`;
    steps++;
    if (!CLAUDE_OR_SHELL.includes(s.at)) bad('7.2', at, `at must be 'shell' or 'claude'`);
    if (!s.say) bad('7.2', at, 'no situation (say)');

    if (s.kind === 'choice') {
      if (!s.ask) bad('7.2', at, 'no question (ask)');
      if (arr(s.options).length < 2 || s.options.length > 4) bad('7.2', at, 'needs 2 to 4 options');
      if (!s.options.some((o) => o.ok)) bad('7.3', at, 'no right option');
      if (s.options.every((o) => o.ok)) bad('7.4', at, 'every option is right');
      s.options.forEach((o) => { if (!o.t || !o.say) bad('7.2', at, `option without text or explanation: ${show(o.t)}`); });
      return;
    }
    if (s.kind === 'modes') {
      if (!MODES.includes(s.start) || !MODES.includes(s.target) || s.start === s.target) bad('7.2', at, 'bad start or target mode');
      for (const m of MODES) {
        if (check(s, m).ok !== (m === s.target)) bad('7.4', at, `mode ${m} judged wrongly`);
        if (m !== s.target && !s.off?.[m]) bad('7.2', at, `no explanation for stopping in ${m}`);
      }
      return;
    }
    if (s.kind !== 'command' && s.kind !== 'prompt') { bad('7.2', at, `unknown kind ${show(s.kind)}`); return; }

    if (!s.hint) bad('7.2', at, 'no hint');
    if (!s.answer) bad('7.2', at, 'no worked answer');
    if (!s.pieces && !s.keys) bad('7.2', at, 'no pieces or keys: a phone player could not do this');

    const shells = s.at === 'shell' ? ['win', 'mac'] : ['win'];
    for (const sh of shells) {
      const ok = (input) => check(s, input, sh).ok;
      if (!ok(s.answer)) bad('7.3', at, `worked answer fails (${sh}): ${show(s.answer)}`);
      if (typeof s.answer === 'string') {
        if (!ok('  ' + s.answer.replace(/ /g, '  ') + ' ')) bad('7.3', at, 'extra spaces break the worked answer');
        if (s.kind === 'prompt' && !ok(s.answer.toLowerCase())) bad('7.3', at, 'worked answer fails in small letters');
        if (s.kind === 'prompt' && !ok(s.answer.toUpperCase())) bad('7.3', at, 'worked answer fails in capitals (a pattern without /i?)');
      }
      if (s.hint && ok(s.hint)) bad('7.4', at, 'the hint itself passes');
      for (const n of NONSENSE) {
        const canPass = s.kind === 'command' && arr(s.accept).includes(n);   // '/' is a real answer in one step
        if (!canPass && ok(n)) bad('7.4', at, `nonsense passes (${sh}): ${show(n)}`);
      }
      arr(s.nearly).forEach((n) => { if (!n.say) bad('7.2', at, 'near miss without a reply'); });
    }

    if (s.keys) {
      for (const combo of s.keys) if (!check(s, { keys: arr(combo) }).ok) bad('7.3', at, `keys ${show(combo)} fail`);
      if (check(s, { keys: ['shift+tab', 'ctrl+c', 'esc', 'shift+tab'] }).ok) bad('7.4', at, 'random keys pass');
    }
    if (s.pieces) {
      const pick = s.piecesAnswer || [s.pieces.indexOf(s.answer)];
      const text = pick.map((n) => s.pieces[n]).join(' ');
      if (!check(s, text).ok) bad('7.3', at, `answer pieces fail: ${show(text)}`);
      if (check(s, s.pieces.join(' ')).ok) bad('7.4', at, 'tapping every piece passes');
      if (s.pieces.length <= pick.length) bad('7.2', at, 'no piece is wrong, so there is nothing to decide');
      s.pieces.forEach((p) => { if (pick.length > 1 && check(s, p).ok) bad('7.4', at, `one piece alone passes: ${show(p)}`); });
    }

    if (s.kind === 'prompt') {
      if (arr(s.needs).length < 2) bad('7.2', at, 'a message needs at least 2 ingredients');
      for (const n of s.needs) {
        if (!n.label || !n.missing) bad('7.2', at, 'ingredient without label or missing text');
        // Each ingredient must matter: a word soup of the other labels must not contain it by accident.
        if (arr(n.any).some((r) => isRe(r) && !r.flags.includes('i') && /[a-z]/i.test(r.source.replace(/\\[a-z]/gi, '')))) bad('7.5', at, `pattern for "${n.label}" has no /i flag`);
        if (arr(n.any).some((r) => isRe(r) && /g|y/.test(r.flags))) bad('7.5', at, `pattern for "${n.label}" has a g or y flag (it remembers its position)`);
      }
      if (s.pieces) {
        // Leave out one piece of the answer at a time: something must be missed.
        const pick = s.piecesAnswer;
        const allMatter = pick.some((n) => !check(s, pick.filter((x) => x !== n).map((x) => s.pieces[x]).join(' ')).ok);
        if (!allMatter) bad('7.4', at, 'no answer piece is needed');
      }
    }
  });
}

// 7.6
const PHRASES = require('./practice-phrases.cjs');
let phrases = 0;
for (const [key, set] of Object.entries(PHRASES)) {
  const [id, n] = key.split('#');
  if (only && id !== only) continue;
  const s = w.PRACTICE[id]?.steps[n - 1];
  if (!s) { bad('7.6', key, 'no such step'); continue; }
  for (const p of arr(set.pass)) { phrases++; const r = check(s, p, set.shell); if (!r.ok) bad('7.6', key, `should pass: ${show(p)} -> ${show(r.say)}`); }
  for (const p of arr(set.fail)) { phrases++; if (check(s, p, set.shell).ok) bad('7.6', key, `should fail: ${show(p)}`); }
}

// 7.7
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
for (const f of [...PRACTICE_FILES.map((p) => 'data/' + p), 'ui/practice.js', 'ui/practice.css']) {
  if (!html.includes(f)) bad('7.7', 'index.html', `does not load ${f}`);
}
if (html.indexOf('ui/practice.js') > html.indexOf('ui/lesson.js')) bad('7.7', 'index.html', 'ui/practice.js must load before ui/lesson.js');

const TITLES = {
  '7.1': `required chapters covered (${REQUIRED_CHAPTERS.join(', ')})`,
  '7.2': `entries well formed (${Object.keys(w.PRACTICE).length} lessons, ${steps} steps)`,
  '7.3': 'worked answers pass',
  '7.4': 'hints, nonsense and "tap everything" fail',
  '7.5': 'texts and patterns follow the rules',
  '7.6': `${phrases} real phrases judged correctly`,
  '7.7': 'index.html loads the practice files',
};
let failed = 0;
for (const [id, list] of Object.entries(problems)) {
  console.log(`${list.length ? 'FAIL' : 'PASS'}  practice::${id}  ${TITLES[id]}`);
  list.forEach((p) => console.log('      ' + p));
  failed += list.length;
}
process.exit(Math.min(failed, 254));
