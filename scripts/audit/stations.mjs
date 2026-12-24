// stations.mjs: checks the hands-on stations (play/world/stationJobs.js)
// against the practice exercises they borrow. No browser needed.
//   node scripts/audit/stations.mjs
// Every chapter has one; every step exists, its worked answer passes, a wrong
// option and "all pieces" do not; every step has a rig act; text stays short.

import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const fails = [], ok = (c, m) => { if (!c) fails.push(m); };

const el = () => ({ style: {}, classList: { add() {}, remove() {} }, setAttribute() {}, appendChild() {}, addEventListener() {} });
const box = { console, setTimeout, localStorage: { getItem: () => null, setItem() {} }, document: { ...el(), createElement: el, head: el(), body: el(), getElementById: () => null, querySelector: () => null } };
box.window = box; box.addEventListener = () => {};
vm.createContext(box);
const scripts = [...read('index.html').matchAll(/<script src="([^"?]+)/g)].map((m) => m[1]);
for (const f of scripts.filter((s) => /^data\/(facts|curriculum\d*|practice\d*)\.js$/.test(s) || s === 'ui/practice.js')) vm.runInContext(read(f), box, { filename: f });

const url = (f) => `${pathToFileURL(path.join(ROOT, f)).href}?t=${Date.now()}`;
const { JOBS } = await import(url('play/world/stationJobs.js'));
const rigs = [1, 2, 3].map((n) => read(`play/world/stationRigs${n}.js`)).join('\n');

for (const c of box.CURRICULUM) if (!c.sideQuest && c.id !== 'ch16') ok(JOBS[c.id], `${c.id}: no station`);
let steps = 0;
for (const [ch, job] of Object.entries(JOBS)) {
  const chap = box.CURRICULUM.find((c) => c.id === ch), body = rigs.split(`export function ${ch}(k)`)[1]?.split('\nexport function ')[0];
  ok(chap, `${ch}: no such chapter`); ok(body, `${ch}: no rig`);
  const order = chap.lessons.map((l) => l.id);
  for (const id of [job.lesson, job.after || job.lesson]) ok(order.includes(id), `${ch}: ${id} is not one of its lessons`);
  ok(job.steps.length >= 3 && job.steps.length <= 5, `${ch}: ${job.steps.length} steps`);
  ok(job.teacher.length === 2, `${ch}: needs two teacher lines`);
  const good = body?.split(/\n {4}good: \[/)[1]?.split(/\n {4}\],/)[0] || '';
  const acts = (good.match(/^ {6}async \(\) => \{/gm) || []).length;
  ok(acts === job.steps.length, `${ch}: ${acts} acts for ${job.steps.length} steps`);
  for (const own of job.steps) {
    steps++;
    const [id, n] = own.from.split(':'), st = box.PRACTICE[id]?.steps[+n], at = `${ch} ${own.from}`;
    if (!st) { fails.push(`${at}: no such exercise`); continue; }
    // Nothing the player has not read about yet.
    ok(order.indexOf(id) >= 0 && order.indexOf(id) <= order.indexOf(job.after || job.lesson), `${at}: comes after the lesson that opens the station`);
    const step = { ...st, ...own }, check = (x) => box.Practice.check(step, x, step.shell);
    if (st.kind === 'choice') st.options.forEach((o, i) => ok(!!check(i).ok === !!o.ok, `${at}: option ${i} is judged wrong`));
    else {
      ok(check(st.answer).ok, `${at}: its own answer fails`);
      ok(!check('hello').ok, `${at}: "hello" passes`);
      if (st.pieces) ok(!check(st.pieces.join(' ')).ok, `${at}: tapping every piece passes`);
    }
    const say = [].concat(step.say).join(' ');
    ok(say.length < 420, `${at}: ${say.length} characters of text`);
  }
}
for (const f of fails) console.log(`FAIL  ${f}`);
console.log(`${Object.keys(JOBS).length} stations, ${steps} steps, ${fails.length} problems`);
process.exit(fails.length ? 1 : 0);
