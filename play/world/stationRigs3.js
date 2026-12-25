// stationRigs3.js: the hands-on stations of floors 3 (second half) and 4, and
// the capstone in the lobby. How a rig works: top of stationRigs1.js.

import * as THREE from 'three';
import { C, LIT } from './stationKit.js';
import { cable } from './stationRigs2.js';

const NAVY = '#1f3157', RED = '#b3301c', GREEN = '#23703a';
const OK = { bg: '#dff0e0', edge: '#3f9a5b', fg: GREEN }, BAD = { bg: '#f8d3c9', edge: '#c8452f', fg: RED };

// A small helper robot; its eyes are lamps.
function robot(k, col, x, y, z, s = 1, on) {
  const g = k.group(x, y, z, { s, on });
  k.part((b) => { b.box(col, 0, 0.13, 0, 0.2, 0.2, 0.14); b.box(C.cream, 0, 0.32, 0, 0.18, 0.14, 0.14); b.box(0x16213c, 0, 0.325, 0.071, 0.14, 0.07, 0.004); b.rod(C.steel, 0, 0.39, 0, 0, 0.45, 0, 0.007); b.ball(C.gold, 0, 0.46, 0, 0.017); for (const q of [-1, 1]) { b.rod(C.steel, q * 0.11, 0.2, 0, q * 0.15, 0.09, 0.05, 0.016); b.box(C.ink, q * 0.055, 0.015, 0.01, 0.07, 0.03, 0.1); } b.box(C.gold, 0, 0.13, 0.072, 0.08, 0.05, 0.004); }, 0, 0, 0, { on: g });
  g.userData.eyes = [-1, 1].map((q) => k.lamp(q * 0.036, 0.325, 0.072, 0.018, 0, { on: g }));
  return g;
}
const eyes = (k, r, col) => r.userData.eyes.forEach((e) => k.light(e, col));

// ── Chapter 11: Building Skills ─────────────────────────────────────────────
// A test bench: the skill on the left prints a report; the gap gets a rule.
export function ch09(k) {
  k.frame({ title: 'The test bench', back: 0x2f3f33 });
  k.still((b) => { b.box(C.steel, -0.8, 1.3, -0.12, 0.84, 0.92, 0.24); b.box(0x20262f, -0.8, 0.93, 0.005, 0.7, 0.08, 0.01); b.box(0x20262f, -0.8, 1.13, 0.005, 0.7, 0.17, 0.01); b.box(0x4a5162, 0.2, 0.83, 0.05, 0.95, 0.05, 0.44); for (let i = 0; i < 9; i++) b.rod(C.steel, -0.22 + i * 0.105, 0.862, -0.16, -0.22 + i * 0.105, 0.862, 0.26, 0.02, 0.02, 8); b.box(C.oakD, 0.98, 0.83, 0.05, 0.5, 0.05, 0.36); });
  k.card({ lines: [['building-report', '#7a4a78'], ['Report on lifts, heating, water.', '#333']], align: 'left', size: 0.2 }, 0.72, 0.42, -0.8, 1.48, 0.012);
  const slot = k.lamp(-0.42, 1.24, 0.02, 0.025);
  const rule = k.card({ t: 'Always name all three. No trouble? "All fine"', size: 0.36, ...OK }, 0.66, 0.15, -0.75, 0.9, 0.3, { rx: -0.8, s: 0 });
  const S = (n, ref, col, more = '') => ({ lines: [[`Week ${n}`, NAVY], ['Lifts: one is loud', '#333'], [`Heating: too warm, floor 3${more}`, '#333'], ...(ref == null ? [] : [[`Water: ${ref}`, col]])], align: 'left', size: 0.15 });
  const sheet = k.card(S(12, null), 0.5, 0.56, 0.2, 1.17, 0.12);
  const next = k.card(S(15, null), 0.5, 0.56, 0.62, 1.2, 0.0, { s: 0 });
  const gap = k.card({ t: 'Water ???', size: 0.5, ...BAD }, 0.4, 0.1, 0.2, 0.96, 0.135, { s: 0 });
  const log = k.group(0.98, 0.86, 0.05);
  k.part((b) => { b.box(C.blue, 0, 0.2, -0.02, 0.44, 0.4, 0.04); b.box(C.paper, 0, 0.2, 0.004, 0.41, 0.37, 0.02); }, 0, 0, 0, { on: log });
  const page = k.card({ t: 'learnings.md', size: 0.16 }, 0.4, 0.36, 0, 0.2, 0.016, { on: log });
  const run = async (n, ref, col) => { k.snd('go'); sheet.position.set(-0.6, 0.96, 0.02); sheet.scale.setScalar(0.3); k.write(sheet, { stamp: null, ...S(n, ref, col) }); await k.to(sheet, { x: 0.2, y: 1.17, z: 0.12, s: 1 }, 0.8); };
  k.say('Week 12 is ready. Nothing to say about water.');
  return {
    enter: [async () => { await k.show(gap); }, null, null, null],
    good: [
      async () => { k.light(slot, LIT.gold); await k.shake(gap, 2, 0.08); k.snd('slide'); await k.to(gap, { x: -0.8, y: 1.13, z: 0.03, s: 0.9 }, 0.6, { hop: 0.15 }); k.light(k.ready, LIT.gold); k.say('The gap is in the skill, not in the sheet.', 'good'); },
      async () => { await k.show(rule); k.snd('slide'); await k.to(rule, { x: -0.8, y: 1.13, z: 0.03, rx: 0 }, 0.6, { hop: 0.2 }); k.hide(gap, 0.1); k.snd('pick'); k.light(slot, LIT.green); k.say('Rule added. Every week gets it from now on.', 'good'); },
      async () => { k.say('/building-report 12'); await k.to(sheet, { x: -0.6, y: 0.96, z: 0.02, s: 0.2 }, 0.4); await run(12, 'all fine', GREEN); k.snd('pop'); await k.shake(sheet, 1, 0.04); k.say('Same week, and now nothing is missing.', 'good'); },
      async () => { k.snd('pick'); await k.to(log, { z: 0.16 }, 0.3); await k.flip(page, { lines: [['Problem: no word about water', RED], ['Fix: always name it', NAVY], ['Checked: week 12', GREEN]], align: 'left', size: 0.17 }, 0.5); await k.to(log, { z: 0.05 }, 0.3); k.light(k.ready, LIT.green); k.burst(0.98, 1.3, 0.2); k.say('Written down. Nobody will delete the rule now.', 'good'); },
    ],
    async bad(i, why) {
      const again = async (spec) => { k.snd('slide'); await k.to(sheet, { x: -0.1, z: 0.02 }, 0.3); next.position.set(-0.4, 0.96, 0.05); k.write(next, spec); await k.to(next, { x: 0.45, y: 1.2, z: 0.2, s: 1 }, 0.7); k.snd('bad'); await k.shake(next, 2, 0.05); };
      if (i === 0) {
        if (why.opt === 1) { await k.hide(gap); await k.flip(sheet, S(12, 'fine (by hand)', '#3f72c4')); await k.wait(0.3); await again(S(15, '???', RED)); k.say('Week 15: gone again. Diana is at the door.', 'bad'); }
        else { await k.hide(gap); for (let n = 0; n < 3; n++) { await k.to(sheet, { rz: 0.05 }, 0.12); await k.to(sheet, { rz: -0.05 }, 0.12); } k.write(sheet, { ...S(12, 'fine', NAVY), font: 'hand' }); await k.to(sheet, { rz: 0.05 }, 0.2); k.say('On foot, all floors. It is 19:40. For one line.', 'bad'); }
      } else if (i === 1) {
        if (why.avoid) { await run(12, null); await k.to(sheet, { sy: 0.55, y: 1.05 }, 0.5); k.snd('bad'); k.say('Shorter! And Diana asks again.', 'bad'); }
        else if (why.miss === 2) { await again(S(15, '', RED)); k.say('A heading with nothing under it. Is that good?', 'bad'); }
        else if (why.miss === 1) { await again(S(15, null)); k.say('Today yes, next week no. You did not say "always".', 'bad'); }
        else { await k.flip(sheet, S(12, 'fine', GREEN)); await again(S(15, null)); k.say('I repaired this one sheet. Not the skill.', 'bad'); }
      } else if (i === 2) {
        if (why.opt === 1) { await run(13, 'a tap drips', NAVY); k.say('The tap is there. It was there before, too.', 'bad'); }
        else { await k.shake(rule, 2, 0.04); k.say('"Is the rule good?" "Oh yes, very good!"', 'bad'); }
      } else if (why.avoid) { await k.flip(page, { t: 'It was Stan!', ...BAD, font: 'hand', size: 0.3 }); k.snd('bad'); k.say('Now I know who. I still do not know what.', 'bad'); }
      else if (why.miss === 0) { const p = next; p.position.set(0.5, 1.2, 0.2); k.write(p, { t: 'a loose note', size: 0.2 }); await k.show(p); await k.to(p, { y: 0.3, x: 0.8, z: 0.8, rz: 1.4, s: 0 }, 0.8, { ease: 'in' }); k.say('A loose note. By summer nobody has seen it.', 'bad'); }
      else { await k.flip(page, { lines: [[`Problem: ${why.got[1] ? 'no word on water' : '?'}`, why.got[1] ? NAVY : RED], [`Fix: ${why.got[2] ? 'always name it' : '?'}`, why.got[2] ? NAVY : RED], [`Checked: ${why.got[3] ? 'yes' : '?'}`, why.got[3] ? NAVY : RED]], align: 'left', size: 0.2 }); k.snd('bad'); k.say('In half a year somebody reads this and guesses.', 'bad'); }
    },
  };
}

// ── Chapter 12: Model Selection ─────────────────────────────────────────────
// Four desks, four sizes, four prices. Names and prices come from data/facts.js.
export function ch10(k) {
  const F = window.FACTS, M = ['haiku', 'sonnet', 'opus', 'fable'], X = [-1.12, -0.37, 0.38, 1.13];
  const cash = (n) => (n % 1 ? n.toFixed(2) : n);
  k.frame({ title: 'The model desks', back: 0x2a3550, w: 3.2 });
  k.still((b) => { M.forEach((m, i) => { b.box(C.oakD, X[i], 0.83, 0.0, 0.66, 0.05, 0.42); b.box([C.teal, C.blue, C.plum, C.ink][i], X[i], 1.72 - 0.005, k.z, 0.68, 0.14, 0.02); }); b.box(C.gold, 0, 0.815, 0.27, 3.0, 0.012, 0.03); });
  const bots = M.map((m, i) => robot(k, [C.teal, C.blue, C.plum, C.ink][i], X[i] - 0.13, 0.855, -0.05, [0.72, 0.95, 1.2, 1.45][i]));
  M.forEach((m, i) => { k.card({ t: F[m].name, bg: ['#2f8f8a', '#3f72c4', '#7a4a78', '#16213c'][i], fg: '#fff', size: 0.7 }, 0.62, 0.12, X[i], 1.715, k.z + 0.02); k.card({ t: `$${cash(F[m].priceIn)} in, $${cash(F[m].priceOut)} out`, bg: '#f3e6c0', size: 0.6 }, 0.62, 0.085, X[i], 1.6, k.z + 0.02); });
  // Coins: as many as the model costs
  M.forEach((m, i) => k.still((b) => { const n = Math.max(1, Math.round(F[m].priceIn * 3)); for (let j = 0; j < n; j++) b.add(new THREE.CylinderGeometry(0.045, 0.045, 0.011, 14), j % 2 ? 0xc08d2c : C.gold, X[i] + 0.24, 0.862 + j * 0.0125, 0.12, {}); }));
  const pick = k.part((b) => { b.add(new THREE.ConeGeometry(0.05, 0.09, 4), C.red, 0, 0, 0, { rx: -Math.PI / 2 }); }, X[1], 0.83, 0.33, { s: 0 });
  const jobs = [['4 insurance offers', '#f3d9c4'], ['200 photo names', '#d6e4fa'], ['Monday invitation', '#dff0e0']].map(([t, bg], i) => k.card({ t, bg, size: 0.3, edge: '#b9ad8c' }, 0.3, 0.22, [-0.75, 0.0, 0.8][i], 0.93, 0.29, { rx: -0.2 }));
  const marks = Array.from({ length: 5 }, (_, i) => k.card({ t: '!', bg: '#c8452f', fg: '#fff', size: 0.85 }, 0.075, 0.075, 0, 1.15, 0.24, { s: 0 }));
  const labels = Array.from({ length: 10 }, (_, i) => k.part((b) => { b.box(C.paper, 0, 0, 0, 0.13, 0.05, 0.006); b.box(C.grey, 0, 0.004, 0.004, 0.09, 0.008, 0.002); b.box(C.grey, -0.01, -0.01, 0.004, 0.07, 0.008, 0.002); }, X[0] + 0.12, 1.0, 0.12, { s: 0 }));
  const give = async (j, m) => { k.snd('slide'); await k.to(jobs[j], { x: X[m] + 0.07, y: 1.0, z: 0.2, rx: 0 }, 0.5, { hop: 0.2 }); eyes(k, bots[m], LIT.blue); };
  const choose = async (m) => { k.snd('pick'); await k.to(pick, { x: X[m], s: 1 }, 0.5); bots.forEach((b, i) => eyes(k, b, i === m ? LIT.blue : 0)); };
  const think = async (m, n = 3) => { for (let i = 0; i < n; i++) { await k.to(bots[m], { rz: 0.07 }, 0.12); await k.to(bots[m], { rz: -0.07 }, 0.12); } await k.to(bots[m], { rz: 0 }, 0.08); };
  const mark = (n, m, from = 0) => k.each(marks.slice(from, n), async (c, i) => { c.position.set(X[m] - 0.05 + i * 0.09, 1.17, 0.21); k.snd('pop'); await k.show(c, 0.2); }, 0.22);
  k.say('Three jobs. Four of us. Who does what?');
  return {
    enter: [null, async () => { bots.forEach((b) => eyes(k, b, 0)); await choose(1); await give(0, 1); k.say(`${F.sonnet.name}: "They pay for everything." You: "No, they do not."`); await mark(2, 1); }, null, async () => { k.say('Last job: 40 stickers for the shelves.'); }],
    good: [
      async () => { await give(0, 2); await think(2); k.light(k.ready, LIT.gold); k.say(`Many pages, connected: a job for ${F.opus.name}.`, 'good'); },
      async () => { eyes(k, bots[1], LIT.red); k.snd('go'); await k.to(jobs[0], { y: 1.2, z: 0.28 }, 0.4); k.each(marks, (c) => k.hide(c), 0.05); eyes(k, bots[1], 0); k.say('Stopped. This job needs a bigger desk.', 'good'); },
      async () => { await choose(2); await give(0, 2); await think(2); await mark(5, 2); k.say(`${F.opus.name}: five gaps found.`, 'good'); },
      async () => { await choose(0); k.each(labels, async (l, i) => { l.scale.setScalar(1); if (i % 3 === 0) k.snd('slide'); await k.to(l, { x: X[0] - 0.22 + (i % 5) * 0.14, y: i < 5 ? 0.89 : 0.95, z: 0.28 - (i < 5 ? 0 : 0.03), rx: -0.4 }, 0.35, { hop: 0.12 }); }, 0.09); await think(0, 4); k.light(k.ready, LIT.green); k.burst(X[0], 1.4, 0.2); k.say(`${F.haiku.name}: 40 stickers, done, for almost nothing.`, 'good'); },
    ],
    async bad(i, why) {
      const run = async (m, text) => { await choose(m); await think(m, 2); k.say(text, 'bad'); };
      if (i === 0) { await give(why.opt === 1 ? 1 : 2, 2); await think(2, 1); k.snd('bad'); k.say(why.opt === 1 ? 'A big mind, renaming holiday photos. 200 times.' : 'Monday, ten o\'clock, room 4. I am bored and expensive.', 'bad'); }
      else if (i === 1) { await think(1); if (why.opt === 1) { k.say('"Anything else?" "No." (There were three more.)', 'bad'); await mark(5, 1, 2); } else k.say('I AM careful. I still do not see it.', 'bad'); k.snd('bad'); }
      else if (i === 2) {
        if (/haiku/.test(why.text)) { await choose(0); await give(0, 0); await think(0, 2); k.say('Down, not up. It is much too big for me!', 'bad'); }
        else if (/fable/.test(why.text)) { await choose(3); await give(0, 3); k.say('Two sizes up. You asked for one.', 'bad'); }
        else if (/sonnet/.test(why.text)) await run(1, 'That is me. I missed it twice.');
        else { await think(1, 1); k.say('No name, no change. I am still here.', 'bad'); }
        k.snd('bad');
      } else { const m = why.opt === 1 ? 2 : 3; await run(m, m === 2 ? 'Forty stickers. And tomorrow I am still switched on.' : 'The finest stickers in the world. And the bill.'); k.snd('bad'); }
    },
  };
}

// ── Chapter 13: MCP Integrations ────────────────────────────────────────────
// A plug board: cables from Claude to the programs the company already uses.
export function ch13(k) {
  k.frame({ title: 'The plug board', back: 0x24404a });
  k.still((b) => {
    b.box(C.oakD, -0.05, 1.42, k.z, 0.66, 0.72, 0.02); b.box(C.steel, 0.82, 1.42, -0.16, 0.86, 0.72, 0.14); b.box(0x2a3146, -0.05, 1.42, k.z + 0.015, 0.6, 0.66, 0.01);
    for (const x of [-0.44, 0.34]) b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 14), C.gold, x, 1.42, k.z + 0.04, { rx: Math.PI / 2 });
  });
  const bot = robot(k, C.navy, -0.92, 0.8, 0.0, 1.55); eyes(k, bot, LIT.blue);
  // Left: the car calendar. Right: the repair list.
  k.card({ t: 'Car calendar', bg: '#2a3146', fg: '#f6e3b4', size: 0.65 }, 0.5, 0.09, -0.05, 1.7, k.z + 0.03);
  const rooms = [1, 2, 3, 4, 5, 6].map((n) => k.card({ t: `Car ${n}`, bg: '#c9ced8', size: 0.42 }, 0.17, 0.2, -0.24 + ((n - 1) % 3) * 0.19, n < 4 ? 1.53 : 1.3, k.z + 0.03));
  k.card({ t: 'Repair list', bg: '#2a3146', fg: '#f6e3b4', size: 0.65 }, 0.5, 0.09, 0.82, 1.7, -0.085);
  const T = [['No. 21', 5], ['No. 22', 1], ['No. 23', 2], ['No. 24', 1], ['No. 25', 4], ['No. 26', 2]].map(([t, d], i) => k.card({ lines: [[t, NAVY], [`${d} ${d > 1 ? 'weeks' : 'week'}`, d > 2 ? RED : '#667']], size: 0.3 }, 0.24, 0.23, 0.56 + (i % 3) * 0.26, i < 3 ? 1.52 : 1.26, -0.08));
  const lamps = [k.lamp(-0.32, 1.7, k.z + 0.04, 0.022, LIT.red), k.lamp(0.5, 1.7, -0.08, 0.022, LIT.red)];
  const w1 = cable(k, -0.78, 1.0, 0.13, C.gold, -0.62, 0.86), w2 = cable(k, -0.78, 1.0, 0.16, C.red, -0.48, 0.86);
  const copy = k.card({ t: 'cars.txt: car 2 free', size: 0.24 }, 0.34, 0.26, -0.3, 0.95, 0.26, { s: 0 });
  const ask = k.card({ t: 'Cancel repair 21?', size: 0.34, bg: '#fff3bf', edge: '#d9a441' }, 0.46, 0.22, 0.1, 0.95, 0.27, { s: 0 });
  const draft = k.card({ lines: [['Note, repair 21', GREEN], ['The lamp is still dark ...', '#333']], size: 0.19, ...OK }, 0.36, 0.28, 0.62, 0.96, 0.24, { s: 0 });
  const busy = (n, on) => k.write(rooms[n - 1], on ? { t: `Car ${n}`, bg: '#f0b9ab', fg: RED } : { t: `Car ${n} free`, bg: '#bfe6c8', fg: GREEN });
  k.say('Cars? I see your folder. I see no cars.');
  return {
    enter: [null, async () => { k.say('Next: the repairs. That list changes every day.'); }, async () => { k.say('A note for repair 21 ... may I use "Cancel Repair"?'); await k.show(ask); }],
    good: [
      async () => { k.snd('slide'); await w1.aim(-0.44, 1.42, 0.7); k.snd('pick'); k.light(lamps[0], LIT.green); for (let n = 1; n <= 6; n++) { busy(n, n !== 2 && n !== 5); await k.wait(0.09); } k.light(k.ready, LIT.gold); await k.shake(rooms[1], 2, 0.06); k.say('Connected. Friday: car 2 and car 5 are free.', 'good'); },
      async () => { k.snd('slide'); await w2.aim(0.34, 1.42, 0.7); k.snd('pick'); k.light(lamps[1], LIT.green); for (const n of [0, 4]) { k.snd('pop'); await k.to(T[n], { z: 0.06, s: 1.25 }, 0.3, { ease: 'back' }); k.write(T[n], { bg: '#ffe9a8' }); } k.say('Two wait for more than 2 weeks. I only looked.', 'good'); },
      async () => { k.snd('go'); await k.flip(ask, { t: 'No. Do not cancel it.', ...OK }); await k.to(ask, { y: 0.4, z: 0.6, s: 0 }, 0.5, { ease: 'in' }); k.snd('slide'); await k.to(draft, { s: 1 }, 0.4, { ease: 'back' }); k.light(k.ready, LIT.green); k.burst(0.7, 1.3, 0.2); k.say('Repair 21 is still on the list. Here is the note.', 'good'); },
    ],
    async bad(i, why) {
      const shut = async (list) => { for (const n of list) { k.snd('slide'); k.write(T[n], { stamp: 'CANCELLED' }); await k.to(T[n], { rz: 0.14 }, 0.16); } k.snd('bad'); };
      if (i === 0) {
        if (why.opt === 1) { await k.show(copy); await k.wait(0.4); rooms.forEach((_, n) => busy(n + 1, n !== 3)); await k.wait(0.3); k.write(copy, { stamp: 'OLD' }); k.snd('bad'); k.say('Car 2 is free! (It was, five minutes ago.)', 'bad'); }
        else { for (let n = 0; n < 3; n++) await k.shake(bot, 1, 0.08); eyes(k, bot, LIT.red); k.snd('bad'); k.say('Car 9! There is no car 9? Then car 7!', 'bad'); }
      } else if (i === 1) {
        await w2.aim(0.34, 1.42, 0.5);
        if (why.avoid || why.miss === 2) { await shut([0, 4, 1]); k.say('Found them, looked at them, cancelled them. Diana?', 'bad'); }
        else if (why.miss === 1) { await k.each(T, (t) => k.to(t, { z: 0.08, s: 1.2 }, 0.25), 0.08); k.say('Here are all of them. Good luck.', 'bad'); }
        else { await k.shake(rooms[1], 2, 0.1); k.say('Two weeks? No car is away that long.', 'bad'); }
      } else { await shut(why.opt === 1 ? [0, 1, 2, 3, 4, 5] : [0]); await k.show(draft); await k.to(draft, { y: 0.4, z: 0.6, rz: 1, s: 0 }, 0.6, { ease: 'in' }); k.say(why.opt === 1 ? 'I cancelled the others too. You said: do not ask.' : 'Repair 21 cancelled. The lamp stays dark.', 'bad'); }
    },
  };
}

// ── Chapter 14: Subagents ───────────────────────────────────────────────────
// Three small helpers at three desks, and one trip that needs them all.
export function ch14(k) {
  k.frame({ title: 'The helper team', back: 0x3a3050 });
  const X = [-0.82, 0, 0.82], L = ['Lake', 'Park', 'Station'], HI = ['Lake: 90 euros, 20 beds', 'Park: 70 euros, 34 beds', 'Station: 55 euros, 18 beds'], COL = [C.blue, C.gold, C.green];
  k.still((b) => { for (const x of X) { b.box(C.oakD, x, 0.9, -0.05, 0.62, 0.05, 0.36); for (const s of [-1, 1]) b.box(C.oakD, x + s * 0.27, 0.84, -0.05, 0.05, 0.1, 0.3); } });
  const signs = X.map((x, i) => k.card({ t: L[i], bg: ['#3f72c4', '#a8762a', '#3f9a5b'][i], fg: '#fff', size: 0.6 }, 0.5, 0.11, x, 1.79, k.z + 0.01));
  const bots = X.map((x, i) => robot(k, COL[i], x - 0.12, 0.925, -0.08, 1.05));
  const letter = k.card({ t: 'company trip', size: 0.28, edge: '#b9ad8c' }, 0.34, 0.25, 0, 0.95, 0.28, { rx: -0.25 });
  const out = X.map((x) => k.card({ t: '', size: 0.2 }, 0.3, 0.32, x + 0.16, 1.1, 0.06, { s: 0 }));
  const bars = X.map((x, i) => k.bar([0x6fb4ff, 0xffc14d, 0x58e07f][i], 0.5, 0.022, 0.012, x, 1.7, k.z + 0.03, { s: 0 }));
  const list = k.card({ lines: [['Badge runs out:', NAVY], ['Arno, Suki, Theo', '#333']], size: 0.24, bg: '#fff3bf' }, 0.36, 0.24, -0.82, 1.1, 0.1, { s: 0 });
  const work = async (i, d = 0.9) => { eyes(k, bots[i], LIT.blue); bars[i].scale.set(0.001, 1, 1); const p = k.to(bars[i], { sx: 1 }, d); for (let n = 0; n < Math.round(d / 0.3); n++) { await k.to(bots[i], { y: 0.955 }, 0.13); await k.to(bots[i], { y: 0.925 }, 0.13); } await p; };
  const paper = async (i, spec) => { k.write(out[i], spec); k.snd('pop'); await k.show(out[i], 0.3); };
  const zero = async () => { await Promise.all([...out, ...bars, list].map((o) => k.hide(o, 0.2))); bots.forEach((b) => eyes(k, b, 0)); };
  const clean = async (heads) => { await zero(); signs.forEach((s, i) => k.write(s, heads[i])); };
  k.say('One trip, three hotels. How shall we work?');
  return {
    enter: [null, async () => { await clean(['Search', 'Write', '(free)']); k.hide(letter); k.say('Whose badge runs out? Then write to them.'); }, async () => { await clean(L); k.show(letter); k.say('Now for real. Your order, please.'); }],
    good: [
      async () => { k.snd('go'); await Promise.all(bots.map((_, i) => work(i, 0.9))); bots.forEach((b) => eyes(k, b, LIT.green)); k.light(k.ready, LIT.gold); k.say('All three at once. Nobody waits for anybody.', 'good'); },
      async () => { await work(0, 0.9); await k.show(list); k.snd('slide'); await k.to(list, { x: 0.16, y: 1.12, z: 0.14 }, 0.6, { hop: 0.15 }); await work(1, 0.9); await k.to(list, { y: 0.96, z: 0.26, s: 0.7 }, 0.2); await paper(1, { t: 'Dear Arno, your badge ...', ...OK }); k.say('First the names, then the letters.', 'good'); },
      async () => { k.snd('go'); await Promise.all(bots.map((_, i) => work(i, 1.3))); for (let i = 0; i < 3; i++) await paper(i, { lines: [[`${['lake', 'park', 'station'][i]}.txt`, NAVY], [HI[i], GREEN]], ...OK }); bots.forEach((b) => eyes(k, b, LIT.green)); k.light(k.ready, LIT.green); k.burst(0, 1.5, 0.3); k.say('Three helpers, three files. Now you read them.', 'good'); },
    ],
    async bad(i, why) {
      if (i === 0) { for (let n = 0; n < 3; n++) { await work(n, 0.9); if (n < 2) { k.say(`${L[n]} done. ${2 - n} still waiting ...`, 'bad'); } } k.say('Done! It took three times as long.', 'bad'); }
      else if (i === 1) { await Promise.all([work(0, 1.4), (async () => { await work(1, 0.6); await paper(1, { t: 'Dear ???, your badge ???', ...BAD }); k.snd('bad'); })()]); await k.show(list); k.say('The notes are out. The names came later.', 'bad'); }
      else if (why.avoid || why.miss === 2) { await Promise.all(bots.map((_, n) => work(n, 0.9))); const p = out[1]; k.write(p, { t: HI[0], size: 0.24 }); await k.show(p); for (let n = 1; n < 3; n++) { k.snd('slide'); await k.flip(p, { t: HI[n], ...(n === 2 ? BAD : {}) }, 0.35); } bots.forEach((b) => eyes(k, b, LIT.red)); k.snd('bad'); k.say('One sheet, written over twice. Only Station is left.', 'bad'); }
      else if (why.miss === 1) { await work(0, 1); eyes(k, bots[1], 0); k.say('One of us works. The others were not called.', 'bad'); }
      else { bots.forEach((b) => eyes(k, b, LIT.gold)); await k.each(bots, (b) => k.shake(b, 2, 0.08), 0.1); k.say('Which hotels? We are three, that is a hint.', 'bad'); }
    },
  };
}

// ── Chapter 15: Hooks & Permissions ─────────────────────────────────────────
// Three doors to three folders: never, ask first, and a guard who never sleeps.
export function ch15(k) {
  k.frame({ title: 'The guarded gate', back: 0x443326, counter: 0 });
  const X = [-0.82, 0, 0.82], N = ['medical', 'prices', 'stamped'], file = [];
  k.still((b) => { b.box(C.oakD, 0, 0.98, -0.2, 2.44, 1.7, 0.16); for (const x of X) { b.box(0x120b06, x, 0.82, -0.115, 0.62, 1.2, 0.01); for (const s of [-1, 1]) b.box(C.gold, x + s * 0.33, 0.82, -0.1, 0.04, 1.24, 0.05); b.box(C.gold, x, 1.44, -0.1, 0.7, 0.04, 0.05); } b.box(C.oak, 0, 0.16, 0.02, 2.44, 0.1, 0.4); });
  N.forEach((t, i) => { k.card({ t: `${t}/`, bg: C.oakD, fg: '#f6e3b4', font: 'mono', size: 0.6 }, 0.6, 0.14, X[i], 1.56, -0.1); file[i] = k.card({ t: ['sick notes', 'price: 49 euros', 'certificate, stamped'][i], size: 0.24, bg: ['#f3d9c4', '#f7f1e0', '#dfe5f4'][i], edge: '#b9ad8c' }, 0.36, 0.42, X[i], 0.62, -0.06); });
  const bar = X.map((x) => k.group(x - 0.33, 1.0, 0.0, { rz: 1.45, s: 0 })); const stripe = [C.red, C.gold, C.red];
  bar.forEach((g, i) => k.part((b) => { for (let n = 0; n < 6; n++) b.box(n % 2 ? C.paper : stripe[i], 0.06 + n * 0.11, 0, 0, 0.11, 0.075, 0.03); b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 14), C.steel, 0, 0, 0, { rx: Math.PI / 2 }); }, 0, 0, 0, { on: g }));
  const tag = X.map((x, i) => k.card({ t: ['deny: never', 'ask: every time', 'hook: blocked'][i], size: 0.55, ...[BAD, { bg: '#fff3bf', edge: '#d9a441', fg: '#6b4a08' }, BAD][i] }, 0.5, 0.13, x, 1.2, 0.02, { s: 0 }));
  const lamp = X.map((x) => k.lamp(x + 0.26, 1.35, -0.06, 0.028));
  const guard = robot(k, C.navy, 1.12, 0.21, 0.22, 0.01); k.part((b) => { b.box(C.navy, 0, 0.42, 0, 0.2, 0.05, 0.16); b.box(C.gold, 0, 0.4, 0.07, 0.2, 0.02, 0.05); }, 0, 0, 0, { on: guard });
  const claude = k.lamp(0, 0.34, 0.27, 0.075, LIT.blue);
  const rules = k.card({ lines: [['/permissions', '#7a4a78'], ['Deny: read medical', RED], ['Ask: edit prices', '#6b4a08']], size: 0.18, edge: '#8a93a8' }, 0.86, 0.5, 0, 0.95, 0.2, { s: 0 });
  const drop = async (i) => { bar[i].scale.setScalar(1); k.snd('slide'); await k.to(bar[i], { rz: 0 }, 0.4, { ease: 'drop' }); };
  const tryIt = async (i, inside) => { await k.to(claude, { x: X[i], y: 0.7, z: 0.24 }, 0.4); await k.to(claude, inside ? { z: -0.02 } : { z: 0.09 }, 0.18); if (!inside) { k.snd('bad'); await k.to(claude, { z: 0.27 }, 0.15); } };
  const home = () => k.to(claude, { x: 0, y: 0.34, z: 0.27 }, 0.4);
  const take = async (i, spec) => { k.write(file[i], spec); await k.to(file[i], { z: 0.2, y: 0.72, s: 1.25 }, 0.35, { ease: 'back' }); };
  k.say('Three folders, no rules. I can go everywhere.');
  return {
    enter: [null, null, async () => { k.say('The door "stamped" has only a sentence in CLAUDE.md.'); }, null],
    good: [
      async () => { k.show(tag[0]); await drop(0); k.light(lamp[0], LIT.red); k.light(k.ready, LIT.gold); await tryIt(0, false); await home(); k.say('Medical: closed. The answer is always no.', 'good'); },
      async () => { k.show(tag[1]); await drop(1); k.light(lamp[1], LIT.gold); await tryIt(1, false); k.snd('pop'); await k.shake(tag[1], 2, 0.06); await home(); k.say('Prices: I ring before every change.', 'good'); },
      async () => { k.snd('go'); guard.scale.setScalar(1.35); guard.position.x = 1.5; await k.to(guard, { x: 0.95 }, 0.6); eyes(k, guard, LIT.red); k.show(tag[2]); k.light(lamp[2], LIT.red); await tryIt(2, false); await k.to(guard, { ry: -0.4 }, 0.2); await k.to(guard, { ry: 0 }, 0.2); await home(); k.say('The hook looks before every change. Blocked!', 'good'); },
      async () => { k.snd('slide'); rules.position.y = 0.7; await k.to(rules, { s: 1, y: 0.95 }, 0.5, { ease: 'back' }); await k.wait(0.7); await k.to(rules, { x: 0, y: 0.52, z: 0.1, s: 0.72 }, 0.4); k.light(k.ready, LIT.green); k.burst(0, 1.4, 0.3); k.say('All rules on one page. Diana is happy.', 'good'); },
    ],
    async bad(i, why) {
      if (i === 0) {
        if (why.opt === 1) { k.write(tag[0], { t: 'ask', bg: '#fff3bf', edge: '#d9a441', fg: '#6b4a08' }); k.show(tag[0]); await drop(0); await k.wait(0.2); await k.to(bar[0], { rz: 1.45 }, 0.3); await tryIt(0, true); await take(0, { t: 'Stan: his back ...', ...BAD }); k.snd('bad'); k.say('You waved me through. So, Stan\'s back ...', 'bad'); }
        else { for (const n of [0, 1, 2]) { await drop(n); k.light(lamp[n], LIT.red); } await tryIt(1, false); k.say('No reading at all? Then I cannot work.', 'bad'); }
      } else if (i === 1) {
        if (why.opt === 1) { await tryIt(1, true); await take(1, { t: 'price: 4.90 euros', ...BAD }); k.snd('bad'); k.say('New price: 4.90. You did not want to look, did you?', 'bad'); }
        else { k.write(tag[1], { t: 'deny: never', ...BAD }); k.show(tag[1]); await drop(1); await tryIt(1, false); k.say('I see a wrong price. I may not correct it.', 'bad'); }
      } else if (i === 2) {
        const change = async () => { await tryIt(2, true); await take(2, { t: 'certificate, changed!', ...BAD }); k.snd('bad'); };
        if (why.avoid || why.miss === 1) { await change(); guard.scale.setScalar(1.35); guard.position.x = 1.5; await k.to(guard, { x: 0.95 }, 0.5); k.say('The guard is here! ... Oh. Too late.', 'bad'); }
        else if (why.miss === 2) { guard.scale.setScalar(1.35); await k.to(guard, { x: -0.1, z: 0.3 }, 0.6); await change(); k.say('A guard for which door? I took the middle one.', 'bad'); }
        else if (why.miss === 3) { guard.scale.setScalar(1.35); await k.to(guard, { x: 1.12 }, 0.4); await change(); k.say('The guard watched and wrote it all down.', 'bad'); }
        else { await change(); k.say('"Please do not." I read it. Then I forgot it.', 'bad'); }
      } else { await k.shake(claude, 2, 0.1); k.snd('bad'); k.say(/config/.test(why.text) ? 'Settings: colours, language ... no rules here.' : 'That is not the name. Look at the settings block.', 'bad'); }
    },
  };
}

// ── Capstone: the key keeper ──────────────────────────────────────────────
// Four beats in a row; a ball runs through them. At the end stands a person.
export function ch17(k) {
  k.frame({ title: 'The key keeper', back: 0x1f3157, w: 3.0 });
  const X = [-1.14, -0.57, 0, 0.57], N = ['START', 'LOOK', 'THINK', 'DO'], COL = [C.gold, C.blue, C.plum, C.green], HEX = ['#d9a441', '#3f72c4', '#7a4a78', '#3f9a5b'];
  const what = [['18:00', 'every evening'], ['key-list', 'where facts are'], ['3 days out', 'what is late'], ['notes', 'for Jordan']];
  k.still((b) => { for (const s of [-1, 1]) b.box(C.steel, -0.2, 0.86, 0.17 + s * 0.05, 2.2, 0.02, 0.012); for (let i = 0; i < 8; i++) b.box(C.steel, -1.2 + i * 0.28, 0.83, 0.17, 0.02, 0.05, 0.12); b.box(C.oakD, 1.17, 0.83, 0.12, 0.5, 0.05, 0.38); });
  const mod = X.map((x, i) => { const g = k.group(x, 0.8, 0, { s: i === 2 ? 0 : 1 }); k.part((b) => { for (const s of [-1, 1]) b.box(COL[i], s * 0.21, 0.24, 0.0, 0.06, 0.48, 0.34); b.box(COL[i], 0, 0.5, 0, 0.5, 0.1, 0.36); b.box(COL[i], 0, 0.32, -0.16, 0.42, 0.5, 0.02); b.ball(C.gold, 0, 0.57, 0, 0.03); }, 0, 0, 0, { on: g }); k.card({ t: N[i], bg: HEX[i], fg: '#fff', size: 0.8 }, 0.44, 0.09, 0, 0.5, 0.185, { on: g }); return g; });
  const hole = k.card({ t: '?', bg: '#1f3157', fg: '#ff9d8a', edge: '#ff9d8a', size: 0.5 }, 0.46, 0.5, 0, 1.08, -0.1);
  const plan = X.map((x, i) => k.card({ lines: [[what[i][0], NAVY], [what[i][1], '#667']], size: 0.3 }, 0.5, 0.2, x, 1.55, k.z + 0.03, { s: 0 }));
  const lamps = X.map((x) => k.lamp(x, 1.7, k.z + 0.04, 0.024));
  const ball = k.lamp(-1.38, 0.905, 0.17, 0.045, LIT.gold);
  // Jordan, as a wooden figure behind a tray
  const jordan = k.part((b) => { b.lathe(C.teal, [[0.085, 0], [0.085, 0.03], [0.055, 0.12], [0.04, 0.24], [0, 0.25]]); b.ball(0xe3b98d, 0, 0.3, 0, 0.062); b.ball(0x5a3420, 0, 0.325, -0.018, 0.062); }, 1.17, 0.855, -0.02);
  k.card({ t: 'Jordan', bg: C.oakD, fg: '#f6e3b4', size: 0.75 }, 0.3, 0.08, 1.17, 0.83, 0.32);
  const mail = [0, 1, 2, 3, 4].map((i) => k.card({ t: 'Note', size: 0.28, edge: '#8a93a8' }, 0.24, 0.17, 0.57, 0.95, 0.2, { s: 0 }));
  const warn = k.card({ lines: [['today.txt', NAVY], ['Key 12: out for 5 days', '#333'], ['Your hidden key: found', RED]], size: 0.19, ...OK }, 0.5, 0.36, 1.17, 1.44, k.z + 0.04, { s: 0 });
  const roll = async (to, d = 0.35) => { for (let i = 0; i < 4; i++) { if (to <= i - 1) return; k.snd('go'); await k.to(ball, { x: Math.min(X[i], 9) }, d, { ease: 'io' }); if (i < to) { k.light(lamps[i], LIT.green); await k.wait(0.1); } else { k.light(lamps[i], LIT.red); return; } } };
  const back = () => k.to(ball, { x: -1.38, y: 0.905, z: 0.17, s: 0.045 }, 0.4);
  const send = async (n, spec, fly) => { k.write(mail[n], spec); mail[n].position.set(0.6, 0.98, 0.2); k.snd('slide'); await k.to(mail[n], fly ? { x: 1.7, y: 1.7 + n * 0.12, z: 0.7, s: 1.1, rz: -0.4 } : { x: 1.06 + (n % 3) * 0.11, y: 0.95 + (n % 2) * 0.03, z: 0.24 - n * 0.012, s: 1 }, 0.5, { hop: 0.12 }); };
  k.say('Three beats are built. The ball needs four.');
  return {
    enter: [null, null, async () => { await k.hide(mail[0]); k.write(plan[3], { lines: [['letter, new lock', NAVY], ['key gone a month', '#667']] }); k.say('Key 7: gone for a month. Shall I order a new lock?'); }, async () => { k.say('This evening at 18:00 I run alone. And now?'); lamps.forEach((l) => k.light(l, 0)); }],
    good: [
      async () => { k.snd('pop'); for (const i of [0, 1, 3]) await k.show(plan[i], 0.2); await k.to(ball, { x: -0.3 }, 0.6); await k.shake(hole, 3, 0.08); k.write(hole, { t: 'THINK ?' }); await back(); k.light(k.ready, LIT.gold); k.say('Between looking and doing: nobody decides.', 'good'); },
      async () => { k.hide(hole, 0.15); k.snd('pick'); mod[2].position.y = 1.2; mod[2].scale.setScalar(1); await k.to(mod[2], { y: 0.8 }, 0.45, { ease: 'drop' }); await k.show(plan[2]); await roll(4); await send(0, { t: 'note: key 12', ...OK }); await back(); k.say('Four beats. One note on Jordan\'s tray.', 'good'); },
      async () => { await send(1, { t: 'draft: new lock?', ...OK }); await k.to(jordan, { rx: 0.25 }, 0.25); await k.to(jordan, { rx: 0 }, 0.25); k.snd('pop'); k.write(mail[1], { stamp: 'READ', stampFg: '#23703a' }); k.say('I only prepare it. Jordan has the last word.', 'good'); },
      async () => { k.say('Last week\'s keys, and the one you hid ...'); await roll(4, 0.45); k.snd('pop'); await k.show(warn, 0.4); await k.by(jordan, { y: 0.07 }, 0.14); await k.by(jordan, { y: -0.07 }, 0.14); await back(); k.light(k.ready, LIT.green); k.burst(1.1, 1.5, 0.3); k.say('Found the late key, and your hidden one. Ready.', 'good'); },
    ],
    async bad(i, why) {
      if (i === 0) { const m = why.opt === 1 ? 0 : 1; await k.shake(mod[m], 2, 0.05); k.light(lamps[m], LIT.green); await k.to(ball, { x: 0 }, 0.6); await k.to(ball, { y: 0.4, z: 0.42 }, 0.35, { ease: 'in' }); k.snd('bad'); k.say(m ? 'LOOK is there. The ball fell in later.' : 'START is there. The ball fell in later.', 'bad'); }
      else if (i === 1) {
        k.hide(hole, 0.1); mod[2].scale.setScalar(1); await k.shake(mod[2], 1, 0.04);
        if (why.avoid) { await roll(4, 0.25); for (let n = 0; n < 5; n++) await send(n, { t: 'KEYS! NOW!', ...BAD }, true); k.snd('bad'); k.say('All sent! Also to those who have no key. Jordan?', 'bad'); }
        else if (why.miss === 0) { k.light(lamps[0], LIT.red); await k.shake(ball, 2, 0.1); k.say('I am waiting. When do I start?', 'bad'); }
        else if (why.miss === 1) { await roll(1); k.say('Looking ... where? Which file?', 'bad'); }
        else if (why.miss === 2) { await roll(2); await k.each([0, 1, 2, 3, 4], (n) => send(n, { t: 'Note?', ...BAD }), 0.12); k.say('Who is late? To be safe: everybody.', 'bad'); }
        else { await roll(3); k.say('I know who. And now? Where does it go?', 'bad'); }
        k.snd('bad');
      } else if (i === 2) {
        if (why.avoid || why.miss === 1 || why.miss === 0) { await send(1, { t: 'NEW LOCK, please!', ...BAD }, true); k.snd('bad'); await k.shake(jordan, 3, 0.15); k.say('Sent: 300 euros. The key was in a coat, by the way.', 'bad'); }
        else { for (let n = 1; n < 5; n++) await send(n, { t: 'draft', bg: '#fff3bf' }); k.say('Drafts, drafts, drafts. Who reads them?', 'bad'); }
      } else { if (why.opt === 1) { await roll(4, 0.3); k.write(warn, { lines: [['today.txt', NAVY], ['(empty)', RED]], ...BAD }); await k.show(warn); k.snd('bad'); k.say('Empty. No late keys, or am I broken?', 'bad'); } else { await k.shake(ball, 2, 0.1); k.say('Am I ready? Of course! I always am.', 'bad'); } }
    },
  };
}
