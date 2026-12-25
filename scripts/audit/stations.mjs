// stations.mjs: checks the hands-on stations (play/world/stationJobs.js)
// against the practice exercises that train the same skill. No browser needed.
//   node scripts/audit/stations.mjs
// Every chapter has one; every step exists, its worked answer passes, a wrong
// option and "all pieces" do not; every step has a rig act; text stays short; and
// every station has its own case: no sentence of it stands in a practice.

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
// The words a player reads or types, for the "own case" rule. Command names and the
// buttons of the real tool (`menu`) are the same everywhere.
const texts = (st) => [...[].concat(st.say || []), st.ask, st.hint, st.good, st.lost, ...(st.kind === 'command' ? [] : [st.answer, ...(st.pieces || [])]),
  ...(st.options || []).flatMap((o) => (st.menu ? [o.say] : [o.t, o.say])), ...[...(st.nearly || []), ...(st.avoid || [])].map((n) => n.say), ...(st.needs || []).map((n) => n.missing)].filter(Boolean);
const words = (t) => t.toLowerCase().replace(/[^a-z0-9$/. -]/g, ' ').split(/\s+/).map((w) => w.replace(/^[.-]+|[.-]+$/g, '')).filter(Boolean);
const RUN = 7, taught = new Map();
for (const [id, p] of Object.entries(box.PRACTICE)) for (const t of p.steps.flatMap(texts)) { const w = words(t); for (let i = 0; i + RUN <= w.length; i++) taught.set(w.slice(i, i + RUN).join(' '), id); if (w.length > 2) taught.set(`=${w.join(' ')}`, id); }
const NONSENSE = ['hello', 'yes', 'fix it', 'please help me with this', 'do the thing and make it good please thank you', 'I do not know what I should write here, can you tell me the answer?'];
// What people would type: [passes, does not]. 'chapter:step', counted from 0.
const PHRASES = {
  'ch01:2': ['what deliveries do we get on thursday? check the list', 'what is delivered?'],
  'ch05:1': ['Move the date and the hall to the top of the invitation so that guests see them. The emergency line stays.', 'Make open-day.txt better for our guests'],
  'ch05:2': ['courses page: first aid is in room 21 now, leave the rest', 'first aid is in room 21 now, leave the rest'],
  'ch06:0': ['Which files mention Night Desk? do not change them', 'Replace Night Desk with Late Team in all files'],
  'ch06:1': ['Rename Night Desk to Late Team in every file but not in the certificate', 'Rename Night Desk to Late Team in every file'],
  'ch06:2': ['Check again if Night Desk is left anywhere', 'thanks, is it finished?'],
  'ch12:1': ['Only move the ones with an answer, requests.csv shows which. The rest stays.', 'Leave five on the table please'],
  'ch03:1': ['Move the event checklist to event-checklist.md and leave a line in CLAUDE.md that says to read it before an event', 'Move the event checklist to event-checklist.md please'],
  'ch02:1': ['Read voice.md and write two sentences: phones were down from 12:05 to 12:50, all fine now, we will call everyone back', 'Write that the phones were down from 12:05 to 12:50 and we call everyone back'],
  'ch04:2': ['Put in CLAUDE.local.md that I cover the front desk until September 20 and urgent things go to Priya', 'Put in CLAUDE.local.md that urgent things go to Priya'],
  'ch07:2': ['what day is the fire drill in october, only read calendar-2026.csv', 'what day is the fire drill in october, see calendar-2026.csv'],
  'ch08:2': ['Add to the skill: max 50 words, and do not mention the door code', 'Add to the skill: at least 50 words and never the door code'],
  'ch09:1': ['The building-report skill should always list all three parts and say "no problems" if there is nothing wrong', 'Write all three parts always please'],
  'ch09:3': ['In learnings.md: water was missing in week 12, I added a rule, then I ran it again and it worked', 'In learnings.md: water was missing in week 12'],
  'ch13:1': ['Which repairs have been waiting more than 14 days? just list them', 'Which repairs have been waiting more than two weeks?'],
  'ch14:2': ['Use three subagents in parallel for Lake, Park and Station and give each its own file', 'Look at Lake, Park and Station and write it down'],
  'ch15:2': ['Create a hook that runs before each edit and blocks edits to the stamped folder', 'Create a hook that runs after each edit and blocks edits to the stamped folder'],
  'ch17:1': ['Every day at 18:00 read key-list.csv, find keys out for more than three days, put a note for each in notes', 'Every day at 18:00 read key-list.csv and put a note for each in notes'],
  'ch17:2': ['Only draft the letter to the locksmith, Jordan has to approve it', 'Send the letter to the locksmith'],
};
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
  for (const [si, own] of job.steps.entries()) {
    steps++;
    const [id, n] = own.from.split(':'), st = box.PRACTICE[id]?.steps[+n], at = `${ch} ${own.from}`;
    if (!st) { fails.push(`${at}: no such exercise`); continue; }
    // Nothing the player has not read about yet.
    ok(order.indexOf(id) >= 0 && order.indexOf(id) <= order.indexOf(job.after || job.lesson), `${at}: comes after the lesson that opens the station`);
    const { kind, at: place, shell, menu } = st, step = { kind, at: place, shell, menu, ...own }, check = (x) => box.Practice.check(step, x, step.shell);
    for (const f of kind === 'choice' ? ['say', 'ask', 'options'] : ['say', 'hint', 'answer', 'pieces', 'good', kind === 'prompt' ? 'needs' : 'accept']) ok(step[f], `${at}: no ${f}`);
    ok(step.options?.length === st.options?.length, `${at}: not as many options as the practice, which the rig counts on`);
    ok(step.needs?.length === st.needs?.length, `${at}: not as many needs as the practice, which the rig counts on`);
    for (const t of texts(step)) {
      const w = words(t); ok(!/\u2014/.test(t), `${at}: em dash in "${t.slice(0, 50)}"`); ok((t.match(/`/g) || []).length % 2 === 0, `${at}: odd backticks in "${t.slice(0, 50)}"`);
      const twin = taught.get(`=${w.join(' ')}`) || w.map((_, i) => taught.get(w.slice(i, i + RUN).join(' '))).find(Boolean);
      ok(!twin, `${at}: also in the practice of ${twin}: "${t.slice(0, 70)}"`);
    }
    if (kind === 'choice') step.options.forEach((o, i) => ok(!!check(i).ok === !!o.ok, `${at}: option ${i} is judged wrong`));
    else {
      ok(check(step.answer).ok, `${at}: its own answer fails`);
      if (kind === 'prompt') for (const x of [step.answer.toLowerCase(), step.answer.toUpperCase()]) ok(check(x).ok, `${at}: its answer fails in other letters`);
      for (const x of [...NONSENSE, step.hint]) ok(!check(x).ok, `${at}: "${x.slice(0, 40)}" passes`);
      ok(!check(step.pieces.join(' ')).ok, `${at}: tapping every piece passes`);
      if (kind === 'prompt') { const p = PHRASES[`${ch}:${si}`]; ok(p, `${at}: no phrases to try`); if (p) { ok(check(p[0]).ok, `${at}: refuses "${p[0]}" (${check(p[0]).say})`); ok(!check(p[1]).ok, `${at}: accepts "${p[1]}"`); } }
    }
    const say = [].concat(step.say).join(' ');
    ok(say.length < 420, `${at}: ${say.length} characters of text`);
  }
}
for (const f of fails) console.log(`FAIL  ${f}`);
console.log(`${Object.keys(JOBS).length} stations, ${steps} steps, ${fails.length} problems`);
process.exit(fails.length ? 1 : 0);
