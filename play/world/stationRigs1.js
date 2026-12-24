// stationRigs1.js: the hands-on stations of floor 1, as things that move.
//
// Each rig builds its parts with the kit (stationKit.js) and returns
//   enter[i](k)        optional: what stands there when step i begins
//   good[i](k)         what the room does with a right answer
//   bad(i, why)        what it does with a wrong one. why.miss: index of the first
//                      missing ingredient; why.avoid: something harmful was said;
//                      why.opt: the option chosen (index in the data);
//                      why.text: what was typed, in small letters
// After bad() the station puts everything back by itself (kit.restore).
// Local space: x to the right, y up, z toward the player; the counter is at 0.8.

import * as THREE from 'three';
import { C, LIT } from './stationKit.js';

const NAVY = '#1f3157', RED = '#b3301c', GREEN = '#23703a';
const paperStack = (b, n, w = 0.24, d = 0.3) => { for (let i = 0; i < n; i++) b.box(i % 2 ? 0xefe6cf : C.paper, (i * 37 % 5 - 2) * 0.003, 0.006 + i * 0.012, (i * 53 % 5 - 2) * 0.003, w, 0.01, d); };
export { paperStack };

// ── Chapter 3: Working with Files ───────────────────────────────────────────
// A wall of drawers. Four of them hold something with the old product name.
export function ch06(k) {
  k.frame({ title: 'The filing wall', counter: 0, back: C.oakD });
  const X = (c) => (c - 1.5) * 0.6, Y = (r) => 1.62 - r * 0.42;
  k.still((b) => { b.box(C.oakD, 0, 0.98, -0.12, 2.44, 1.74, 0.36); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) b.box(0x3a2415, X(c), Y(r), 0.062, 0.57, 0.39, 0.01); });
  const names = ['holidays', 'keys', 'parking', 'photos', 'price list', 'birthdays', 'website', 'menu', 'floor plan', 'old stamps', 'questions', 'recipes', 'lost socks', 'contract 2024', 'inbox', 'paper clips'];
  const D = names.map((name, i) => {
    const g = k.group(X(i % 4), Y(i >> 2), 0);
    k.part((b) => {
      b.box(C.oak, 0, 0, 0.085, 0.56, 0.385, 0.03); b.box(0xb07c48, 0, 0, 0.102, 0.5, 0.325, 0.006);
      b.box(0x5b3a20, 0, -0.1, -0.08, 0.5, 0.18, 0.3); for (let j = 0; j < 5; j++) b.box([C.cream, 0xd8b36a, C.paper, 0xa8c1d8][j % 4], -0.04 + j * 0.02, 0.02, -0.18 + j * 0.055, 0.38, 0.14, 0.008);
      b.add(new THREE.TorusGeometry(0.045, 0.009, 6, 14, Math.PI), C.gold, 0, -0.06, 0.11, { rz: Math.PI });
    }, 0, 0, 0, { on: g });
    k.card({ t: name, size: 0.62 }, 0.34, 0.1, 0, 0.075, 0.108, { on: g });
    return g;
  });
  const hit = [6, 4, 10, 13].map((i) => ({ d: D[i], tag: k.card({ t: 'HomeBox', bg: '#f3d9c4', fg: RED, edge: '#b3301c' }, 0.46, 0.17, 0, 0, 0, { on: D[i], s: 0 }), lock: i === 13 }));
  const contract = hit[3];
  const wax = k.part((b) => { b.add(new THREE.CylinderGeometry(0.055, 0.065, 0.02, 14), C.red, 0, 0, 0, { rx: Math.PI / 2 }); b.box(0xe2705c, 0, 0, 0.012, 0.05, 0.012, 0.004); b.box(0xe2705c, 0, 0, 0.012, 0.012, 0.05, 0.004); }, 0.2, -0.09, 0.125, { on: contract.d });
  const keep = k.card({ t: 'signed: leave as it is', bg: '#dff0e0', fg: GREEN, edge: '#3f9a5b', size: 0.4 }, 0.46, 0.12, 0, 0.42, 0.1, { on: contract.d, s: 0 });
  const scan = k.bar(0x8fd4ff, 2.42, 0.03, 0.03, 0, 1.86, 0.16, { s: 0, glow: 1 });
  const open = async (h) => { k.snd('slide'); await k.to(h.d, { z: 0.3 }, 0.32, { ease: 'back' }); k.snd('pop'); await k.to(h.tag, { s: 1, y: 0.27, z: 0.09 }, 0.28, { ease: 'back' }); };
  const newName = { t: 'Kedash Box', bg: '#d6e4fa', fg: NAVY, edge: '#3f72c4' };
  const sweep = async (d = 1) => { k.show(scan, 0.15); scan.scale.set(1, 1, 1); k.snd('go'); await k.to(scan, { y: 0.2 }, 0.8 * d); await k.to(scan, { y: 1.86 }, 0.7 * d); };
  k.say('Files: 16 drawers. Nobody knows which ones say HomeBox.');
  return {
    good: [
      async () => {
        k.say('Looking in every drawer ...'); await sweep(); k.hide(scan);
        for (let i = 0; i < 4; i++) { await open(hit[i]); k.say(`HomeBox is in ${i + 1} ${i ? 'drawers' : 'drawer'} ...`); }
        await k.shake(wax, 3, 0.3); k.light(k.ready, LIT.gold); k.say('4 drawers. One is a signed contract. Nothing changed.', 'good');
      },
      async () => {
        k.say('New name, three drawers ...');
        k.show(keep); k.snd('pop'); await k.wait(0.3);
        for (const h of hit.slice(0, 3)) { k.snd('pick'); await k.flip(h.tag, newName, 0.45); }
        k.say('3 drawers renamed. The contract was left alone.', 'good'); await k.shake(contract.tag, 2, 0.05);
      },
      async () => {
        k.say('Looking through every drawer again ...'); await sweep(1.1);
        k.to(scan, { y: 0.46 }, 0.5); await k.wait(0.5); await k.shake(contract.tag, 3, 0.09); k.hide(scan);
        for (const h of hit) { h.tag.scale.x && k.to(h.tag, { y: -0.055, z: 0.118, s: 0.74 }, 0.4); if (h.lock) k.to(keep, { s: 0 }, 0.2); k.to(h.d, { z: 0 }, 0.45, { ease: 'back' }); k.snd('slide'); await k.wait(0.18); }
        k.to(wax, { x: 0.22, y: 0.1 }, 0.3); await k.wait(0.5);
        k.light(k.ready, LIT.green); k.burst(0, 1.2, 0.3); k.say('HomeBox: 1 left, the signed contract. On purpose.', 'good');
      },
    ],
    async bad(i, why) {
      if (i === 0) {
        if (why.avoid || why.miss === 2) {
          k.say('Already started renaming!', 'bad');
          for (const h of hit) { await open(h); k.snd('pick'); k.flip(h.tag, newName, 0.25); if (h.lock) { k.snd('bad'); k.to(wax, { y: -0.75, z: 0.45, rz: 2 }, 0.6, { ease: 'drop' }); k.light(k.ready, LIT.red); } }
          k.say('Renamed all 4. Also the signed contract. Oh.', 'bad'); await k.wait(0.6);
        } else if (why.miss === 1) { await open(hit[0]); k.say('Found one. So I stopped.', 'bad'); await k.wait(0.7); }
        else { k.say('Looking for ... what, exactly?', 'bad'); await k.each([7, 8, 5, 15, 12, 9, 14], async (n) => { k.snd('slide'); await k.to(D[n], { z: 0.22 }, 0.2); await k.shake(D[n], 1, 0.03); }, 0.13); }
      } else if (i === 1) {
        if (why.avoid || why.miss === 2) {
          for (const h of hit) { k.snd('pick'); await k.flip(h.tag, newName, 0.3); }
          k.snd('bad'); k.light(k.ready, LIT.red); await k.to(wax, { y: -0.45, z: 0.5, rz: 2.4 }, 0.6, { ease: 'drop' }); k.say('4 drawers renamed. The seal fell off the contract.', 'bad');
        } else if (why.miss === 1) { for (const h of hit.slice(0, 3)) await k.flip(h.tag, { t: '(new name)', bg: '#fff', fg: '#777', edge: '#999' }, 0.3); k.say('Renamed to "(new name)". You did not say which.', 'bad'); }
        else { for (const n of [5, 9, 12]) { k.snd('slide'); await k.to(D[n], { z: 0.25 }, 0.22); } k.say('Which name should go? I opened the socks.', 'bad'); }
      } else if (why.avoid) { k.say('Thank you! Happy to help. (Nobody looked.)', 'bad'); await k.shake(k.screen, 2, 0.02); await k.wait(0.5); }
      else if (why.miss === 2) { k.say('From memory: all done, I think.', 'bad'); await k.wait(0.8); }
      else { await sweep(0.7); k.say('I looked. What was I looking for?', 'bad'); }
    },
  };
}

// ── Chapter 1: Onboarding ───────────────────────────────────────────────────
// A sleeping desk machine that wakes up, opens your folder and answers Linda.
export function ch01(k) {
  k.frame({ title: 'The answer desk', back: 0x2b4a63 });
  k.still((b) => { b.box(C.oakD, 0.82, 0.84, 0.05, 0.6, 0.08, 0.46); b.box(C.steel, -0.85, 0.83, 0.02, 0.62, 0.05, 0.42); });
  // The machine: a round face with two shutters for eyelids.
  const head = k.group(0, 1.24, -0.02);
  k.part((b) => { b.box(C.cream, 0, 0, 0, 0.72, 0.56, 0.3); b.box(C.gold, 0, -0.3, 0, 0.5, 0.05, 0.24); b.box(0x16213c, 0, 0.05, 0.152, 0.6, 0.3, 0.01); b.rod(C.steel, 0, 0.28, 0, 0, 0.42, 0, 0.014); for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 16), C.gold, s * 0.38, 0, 0, { rz: Math.PI / 2 }); for (let i = 0; i < 5; i++) b.box(0x8d8470, -0.12 + i * 0.06, -0.19, 0.152, 0.03, 0.06, 0.01); b.box(C.oakD, 0, -0.38, 0, 0.3, 0.12, 0.2); }, 0, 0, 0, { on: head });
  const eyes = [-1, 1].map((s) => k.lamp(s * 0.14, 0.05, 0.13, 0.075, 0, { on: head }));
  const lids = [-1, 1].map((s) => k.part((b) => b.box(C.cream, 0, 0, 0, 0.2, 0.17, 0.03), s * 0.14, 0.05, 0.2, { on: head }));
  const bulb = k.lamp(0, 0.45, 0, 0.045, 0, { on: head });
  // Your folder, on the left: its cover opens.
  const notes = [0, 1, 2].map((i) => k.card({ t: ['handover', 'refunds', 'menu'][i], size: 0.3, edge: '#cbbf9c' }, 0.3, 0.36, -0.98 + i * 0.13, 1.04, -0.05 + i * 0.05, { rz: 0.06 - i * 0.05, rx: -0.12 }));
  const cover = k.part((b) => { b.box(0xd8a84a, 0, 0.21, 0, 0.6, 0.42, 0.025); b.box(0xb98832, -0.18, 0.44, 0, 0.2, 0.05, 0.025); }, -0.85, 0.85, 0.17);
  const lab = k.card({ t: 'kedash-support', bg: '#d8a84a', fg: '#3b2608', size: 0.7 }, 0.46, 0.1, 0, 0.24, 0.014, { on: cover });
  const slip = k.card({ lines: [['For Linda, by Friday:', NAVY], ['1  Refund list to Finance', '#333'], ['2  Call Mrs. Novak', '#333']], align: 'left', size: 0.2, top: '#c9a44c' }, 0.52, 0.42, 0, 0.98, 0.14, { s: 0 });
  const glass = k.part((b) => { b.add(new THREE.TorusGeometry(0.1, 0.016, 8, 24), C.gold, 0, 0, 0); b.rod(C.oakD, 0.07, -0.07, 0, 0.19, -0.19, 0, 0.018); }, 0.4, 1.0, 0.33, { s: 0 });
  const ticks = [0, 1].map((i) => k.card({ t: '✓', bg: '#dff0e0', fg: GREEN, size: 0.9 }, 0.075, 0.075, 1.09, 1.03 - i * 0.075, 0.2, { s: 0 }));
  const wake = async () => { k.snd('good'); for (const l of lids) k.to(l, { y: 0.2, sy: 0.12 }, 0.35, { ease: 'back' }); eyes.forEach((e) => k.light(e, LIT.blue)); k.light(bulb, LIT.gold); await k.to(head, { y: 1.3 }, 0.18); await k.to(head, { y: 1.24 }, 0.2); };
  const sleep = async () => { eyes.forEach((e) => k.light(e, 0)); k.light(bulb, 0); await Promise.all(lids.map((l) => k.to(l, { y: 0.05, sy: 1 }, 0.3))); };
  k.say('(asleep)');
  return {
    good: [
      async () => { k.say('claude ...'); await k.wait(0.4); await wake(); k.say('Awake. May I open the folder kedash-support?', 'good'); },
      async () => { k.snd('slide'); await k.to(cover, { rx: 1.35 }, 0.6); for (const n of notes) await k.by(n, { y: 0.07 }, 0.12); k.light(k.ready, LIT.gold); k.say('Folder open. Ask me something.', 'good'); },
      async () => {
        k.say('Reading handover.txt ...'); k.snd('pick'); await k.to(notes[0], { x: 0, y: 1.22, z: 0.36, rx: 0, rz: 0 }, 0.6, { hop: 0.12 });
        for (let i = 0; i < 2; i++) { await k.to(head, { rx: 0.1 }, 0.14); await k.to(head, { rx: 0 }, 0.14); }
        k.to(notes[0], { x: -0.98, y: 1.11, z: -0.05, rx: -0.12, rz: 0.06 }, 0.6, { hop: 0.12 });
        slip.scale.setScalar(0.5); k.snd('slide'); await k.to(slip, { s: 1, x: 0.82, y: 1.05, z: 0.13 }, 0.6, { hop: 0.1, ease: 'out' }); k.say('Two things are due by Friday.', 'good');
      },
      async () => {
        k.say('Compare it with the note itself.'); k.show(glass, 0.2); k.to(notes[0], { x: 0.22, y: 1.05, z: 0.2, rx: 0, rz: 0 }, 0.5, { hop: 0.1 }); await k.wait(0.5);
        for (let i = 0; i < 2; i++) { await k.to(glass, { x: 0.22, y: 1.1 - i * 0.07 }, 0.3); await k.to(glass, { x: 0.82, y: 1.05 - i * 0.075 }, 0.3); k.snd('pick'); await k.show(ticks[i], 0.2); }
        k.hide(glass); k.light(k.ready, LIT.green); k.burst(0.8, 1.2, 0.3); k.say('Both points are in the note. Off to Linda.', 'good');
      },
    ],
    async bad(i, why) {
      if (i === 0) {
        if (/friday|handover|linda/.test(why.text)) k.say('zzz ... (nobody is listening yet)', 'bad'); else k.say('zzz ... (that is not its name)', 'bad');
        await k.shake(head, 2, 0.03); await k.wait(0.4);
      } else if (i === 1) { k.say('No? Then good night.', 'bad'); k.snd('bad'); await sleep(); await k.to(head, { y: 1.17 }, 0.4); }
      else if (i === 2) {
        if (why.avoid) { k.say('Tidied up your notes. Was that all right?', 'bad'); await k.each(notes, (n, j) => k.to(n, { x: -0.6 + j * 0.55, y: 0.9, z: 0.3, rz: 1 - j * 0.9 }, 0.5, { hop: 0.3 }), 0.1); k.snd('bad'); }
        else if (why.miss === 1) { k.write(slip, { lines: [['Everything in the notes', NAVY], ['Coffee, keys, plants, refunds, parking, Novak, printer, lunch, badge, cake, coffee again, windows ...', '#555']] }); k.snd('slide'); await k.to(slip, { s: 1, x: 0.7, y: 1.08, z: 0.3 }, 0.5); await k.to(slip, { sy: 1.9, y: 1.25 }, 0.9); k.say('Here is everything. It is a lot.', 'bad'); }
        else { for (const x of [-0.2, 0.2, -0.2, 0]) await k.to(head, { ry: x * 2 }, 0.22); k.say('Which notes? I am looking around ...', 'bad'); }
      } else {
        k.snd('slide'); await k.to(slip, { x: 1.6, y: 1.5, rz: -0.4 }, 0.5, { ease: 'in' }); await k.wait(0.3); k.write(slip, { stamp: why.opt === 2 ? 'REALLY?' : 'WHO SAYS SO?' }); k.snd('bad'); await k.to(slip, { x: 0.82, y: 1.05, rz: 0.08 }, 0.5); k.say(why.opt === 2 ? 'Am I sure? Yes! (I always say yes.)' : 'Linda sent it back with a question.', 'bad');
      }
    },
  };
}

// ── Chapter 2: Effective Prompting ──────────────────────────────────────────
// Four slots for the parts of a message, and the letter that changes with them.
export function ch05(k) {
  k.frame({ title: 'The message press', back: 0x4a3b2a });
  const slotX = (i) => -0.99 + i * 0.36, names = ['WHERE', 'WHAT', 'WHY', 'LIMIT'];
  k.still((b) => { b.box(C.oakD, -0.45, 1.5, k.z, 1.5, 0.34, 0.03); for (let i = 0; i < 4; i++) b.box(0x2c1a0d, slotX(i), 1.5, k.z + 0.018, 0.32, 0.26, 0.01); b.box(C.oakD, 0.82, 1.3, k.z, 0.78, 0.92, 0.03); b.box(C.gold, 0.82, 1.775, k.z + 0.02, 0.78, 0.02, 0.02); });
  const tiles = names.map((t, i) => k.card({ t, bg: '#d9a441', fg: '#2b1c08', edge: '#8a5f1c', size: 0.4 }, 0.3, 0.22, slotX(i), 0.9, 0.2, { rx: -1.2 }));
  const bulbs = names.map((_, i) => k.lamp(slotX(i), 1.71, k.z + 0.04, 0.026));
  // Two trays, for the first step
  const env = [['reminder letter', '#d6e4fa'], ['summer party', '#fbd9e4']].map(([t, bg], i) => k.card({ t, bg, edge: '#8a93a8', size: 0.3 }, 0.36, 0.22, -0.74 + i * 0.1, 1.1 + i * 0.05, 0.05 + i * 0.03, { rz: i ? -0.12 : 0.08 }));
  // The letter: four lines that can change places
  const LY = [1.62, 1.44, 1.26, 1.08], line = (t, y, o = {}) => k.card({ t, align: 'left', size: 0.42, pad: 0.04, ...o }, 0.72, 0.16, 0.82, y, k.z + 0.03);
  const L = [line('Dear customer,', LY[0]), line('We always enjoy working with you.', LY[1]), line('380 euros were due on May 2.', LY[2], { fg: RED, bold: true }), line('Late payments may cost interest.', LY[3], { bg: '#ece4cd' })];
  const lock = k.part((b) => { b.box(C.gold, 0, 0, 0, 0.09, 0.075, 0.03); b.add(new THREE.TorusGeometry(0.03, 0.009, 6, 14, Math.PI), C.steel, 0, 0.037, 0); }, 1.13, LY[3], k.z + 0.06, { s: 0 });
  const slotIn = async (i) => { k.snd('pick'); await k.to(tiles[i], { y: 1.5, z: k.z + 0.03, rx: 0 }, 0.35, { hop: 0.1, ease: 'out' }); k.light(bulbs[i], LIT.gold); };
  const have = async (why) => { for (let i = 0; i < 4; i++) if (why.got[i]) await slotIn(i); if (why.miss != null && why.miss < 4) { k.light(bulbs[why.miss], LIT.red); k.snd('bad'); } };
  k.say('Two wishes from Tania, on one note.');
  return {
    enter: [null,
      async () => { await Promise.all(env.map((e) => k.hide(e))); },
      async () => {   // a new page: the contact page
        tiles.forEach((t, i) => { k.light(bulbs[i], 0); k.to(t, { y: 0.9, z: 0.2, rx: -1.2 }, 0.3); }); k.hide(lock);
        k.write(tiles[2], '('); k.write(tiles[2], { t: 'NEW TIME' }); k.write(tiles[1], { t: 'PAGE' }); k.write(tiles[0], { t: 'WHERE' });
        [['contact.html', { bg: '#1f3157', fg: '#fff' }], ['Open 9:00 to 17:00', { fg: RED }], ['Phone: 555-0100', { bg: '#ece4cd', fg: NAVY }], ['Kedash Support', { fg: NAVY, bg: '#f7f1e0' }]].forEach(([t, o], i) => { const o2 = [L[0], L[2], L[1], L[3]][i]; k.write(o2, { t, bold: true, ...o }); k.to(o2, { y: LY[i] }, 0.3); });
        k.hide(tiles[1]); k.say('A new page is on the board: the opening hours.');
      }],
    good: [
      async () => { k.say('Two jobs. One after the other.'); k.snd('slide'); await Promise.all([k.to(env[0], { x: -1.0, y: 1.02, rz: 0 }, 0.5), k.to(env[1], { x: -0.42, y: 1.02, rz: 0 }, 0.5)]); await k.shake(env[0], 2, 0.05); k.say('First the reminder. The party waits.', 'good'); await k.to(env[1], { y: 0.92, s: 0.6 }, 0.3); },
      async () => {
        for (let i = 0; i < 4; i++) await slotIn(i);
        k.show(lock); k.say('Moving two lines, guarding one ...'); k.snd('slide');
        k.to(L[2], { y: LY[1], z: k.z + 0.09 }, 0.6); await k.to(L[1], { y: LY[2] }, 0.6); k.to(L[2], { z: k.z + 0.03 }, 0.2); k.write(L[2], { bg: '#ffe9a8' });
        await k.shake(lock, 2, 0.2); k.light(k.ready, LIT.gold); k.say('Amount first. The legal line is word for word.', 'good');
      },
      async () => {
        for (const i of [0, 2, 3]) await slotIn(i);
        k.to(lock, { s: 1, y: LY[2] }, 0.3); k.snd('pick'); await k.flip(L[2], { t: 'Open 9:00 to 18:00', bg: '#dff0e0', fg: GREEN }, 0.5); await k.shake(lock, 2, 0.2);
        k.light(k.ready, LIT.green); k.burst(0.8, 1.4, 0.2); k.say('One line changed. The phone number did not.', 'good');
      },
    ],
    async bad(i, why) {
      if (i === 0) { k.snd('slide'); await Promise.all(env.map((e, j) => k.to(e, { x: 0.1, y: 1.12, z: 0.2 + j * 0.02, rz: j ? 2.8 : -2.9 }, 0.7))); k.write(env[1], { t: 'Dear customer, please bring cake by May 2', bg: '#fbd9e4', size: 0.26 }); k.to(env[1], { rz: 0.06, s: 1.6 }, 0.4); k.snd('bad'); k.say('One letter with both. The customers bring cake.', 'bad'); await k.wait(0.6); return; }
      const page = i === 1;
      if (why.avoid) {
        if (page) { k.snd('bad'); await k.flip(L[3], { t: 'And see you at the party!', bg: '#fbd9e4' }, 0.4); k.say('Party news in a payment reminder. Oh dear.', 'bad'); }
        else { for (const [j, l] of L.entries()) k.flip(l, { bg: ['#fbd9e4', '#ffe9a8', '#cfeee9', '#e4d8f7'][j], font: 'hand' }, 0.4); await k.wait(0.5); k.snd('bad'); k.say('Much nicer! And the hours are still wrong.', 'bad'); }
        return;
      }
      const got = page ? why.got : [why.got[0], false, why.got[1], why.got[2]], miss = page ? why.miss : [0, 2, 3][why.miss];
      await have({ got, miss });
      if (miss === 0) { k.say('Which page? I took the lunch menu.', 'bad'); for (const l of L) k.by(l, { rz: 0.06 }, 0.2); await k.flip(L[0], { t: 'Lunch menu, Monday' }, 0.4); }
      else if (miss === 3) { const v = page ? L[3] : L[1]; k.snd('bad'); await k.flip(v, page ? { t: 'Pay when you like :)', fg: RED } : { t: 'Phone: 555-0199 (?)', fg: RED }, 0.4); await k.shake(v, 3, 0.05); k.say(page ? 'I rewrote the legal line too. Nobody said no.' : 'I also "tidied" the phone number.', 'bad'); }
      else if (page && miss === 2) { k.to(L[2], { y: LY[1] }, 0.4); await k.to(L[1], { y: LY[2] }, 0.4); k.say('Moved. But why? I had to guess about the rest.', 'bad'); }
      else { await k.shake(L[2], 3, 0.06); k.say(page ? 'Something about the reminder. But what?' : 'It is wrong, you say. What is right?', 'bad'); }
    },
  };
}

// ── Chapter 4: Plan Mode ────────────────────────────────────────────────────
// Three pinned steps on a string, and the 24 invoices they are about.
export function ch12(k) {
  k.frame({ title: 'The plan board', back: 0x3f4d3c, w: 2.8 });
  const px = (i) => -0.9 + i * 0.9;
  k.still((b) => { b.box(0xb98d5c, 0, 1.44, k.z, 2.66, 0.72, 0.02); });
  const plan = ['1. Make a folder for January', '2. Move all 24 invoices into it', '3. Update the list'];
  const cards = plan.map((t, i) => k.card({ t, size: 0.22, edge: '#cbbf9c' }, 0.62, 0.4, px(i), 1.42, k.z + 0.04, { rz: (i - 1) * -0.025 }));
  const pins = plan.map((_, i) => k.lamp(px(i), 1.6, k.z + 0.06, 0.026, LIT.gold));
  const strings = [0, 1].map((i) => k.bar(C.red, 0.9, 0.012, 0.012, px(i) + 0.45, 1.6, k.z + 0.07, { glow: 0.25 }));
  // The invoices on the counter: 5 of them unpaid (red edge)
  const unpaid = [6, 10, 14, 15, 21], home = (i) => [-1.12 + (i % 12) * 0.105, 0.9, 0.2 - (i >= 12 ? 0.2 : 0)];
  const inv = Array.from({ length: 24 }, (_, i) => { const u = unpaid.includes(i), [x, y, z] = home(i); return k.part((b) => { b.box(u ? 0xf2c1b6 : C.paper, 0, 0, 0, 0.085, 0.16, 0.006); b.box(u ? C.red : C.green, 0, 0.055, 0.004, 0.06, 0.018, 0.002); for (let j = 0; j < 3; j++) b.box(0xb5ad98, 0, 0.02 - j * 0.028, 0.004, 0.055, 0.008, 0.002); }, x, y, z, { rx: -0.25 }); });
  const boxP = [0.86, 0.8, 0.05];
  k.part((b) => { b.box(0x7b8a63, 0, 0.12, -0.17, 0.6, 0.24, 0.02); b.box(0x7b8a63, 0, 0.1, 0.17, 0.6, 0.2, 0.02); for (const s of [-1, 1]) b.box(0x7b8a63, s * 0.3, 0.11, 0, 0.02, 0.22, 0.34); b.box(0x55613f, 0, 0.01, 0, 0.6, 0.02, 0.34); }, ...boxP);
  k.card({ t: 'archive / january', size: 0.6, bg: '#dfe5cf' }, 0.44, 0.09, boxP[0], 0.9, 0.235);
  const bin = k.part((b) => { b.lathe(C.steel, [[0.09, 0], [0.12, 0.24], [0.125, 0.24], [0.1, 0.0]]); }, 0.36, 0.8, 0.12, { s: 0 });
  const ticks = plan.map((_, i) => k.card({ t: '✓', bg: '#dff0e0', fg: GREEN, size: 0.9 }, 0.11, 0.11, px(i) + 0.25, 1.28, k.z + 0.07, { s: 0 }));
  const file = (i, n) => k.to(inv[i], { x: boxP[0] - 0.24 + (n % 12) * 0.043, y: 0.95, z: n % 2 ? 0.1 : -0.02, rx: -0.1 }, 0.4, { hop: 0.35 });
  const paid = inv.map((_, i) => i).filter((i) => !unpaid.includes(i));
  k.say('Plan ready. 24 invoices are waiting. Nothing has moved.');
  return {
    good: [
      async () => { k.snd('bad'); k.write(cards[1], { bg: '#f8d3c9', edge: '#c8452f' }); k.light(pins[1], LIT.red); strings.forEach((s) => k.tint(s, 0x8a2a1a)); await k.to(cards[1], { rz: 0.32, y: 1.36 }, 0.4, { ease: 'back' }); for (const i of unpaid) { k.snd('pop'); await k.by(inv[i], { y: 0.09 }, 0.12); } k.say('Step 2 says all 24. These 5 are not paid yet.', 'good'); },
      async () => { k.say('Changing step 2 ...'); await k.to(cards[1], { rz: 0, y: 1.42 }, 0.35); k.snd('pick'); await k.flip(cards[1], { t: '2. Move the 19 paid ones. 5 unpaid stay', bg: '#dff0e0', edge: '#3f9a5b' }, 0.5); k.light(pins[1], LIT.gold); strings.forEach((s) => k.tint(s, C.red)); k.light(k.ready, LIT.gold); k.say('New plan: 19 move, 5 stay. Still nothing has moved.', 'good'); },
      async () => { k.say('Plan approved. Working ...'); k.show(ticks[0], 0.2); k.snd('pick'); await k.each(paid, (i, n) => { if (n % 3 === 0) k.snd('slide'); return file(i, n); }, 0.07); k.show(ticks[1], 0.2); k.snd('pick'); await k.each(unpaid, (i, n) => k.to(inv[i], { x: -1.0 + n * 0.14, y: 0.9, z: 0.2 }, 0.4), 0.05); k.show(ticks[2], 0.2); pins.forEach((p) => k.light(p, LIT.green)); strings.forEach((s) => k.tint(s, C.green)); k.light(k.ready, LIT.green); k.burst(0.8, 1.2, 0.2); k.say('Done as planned: 19 in the archive, 5 still here.', 'good'); },
    ],
    async bad(i, why) {
      const tangle = async () => { k.snd('slide'); await Promise.all([k.to(strings[0], { rz: 0.5, y: 1.42 }, 0.4), k.to(strings[1], { rz: -0.6, y: 1.4 }, 0.4)]); };
      if (i === 0) { const c = cards[why.opt === 2 ? 2 : 0]; await k.shake(c, 3, 0.08); await k.to(c, { y: 0.98, z: 0.3, rz: 0.2 }, 0.4, { ease: 'drop' }); k.snd('bad'); await tangle(); k.say(why.opt === 2 ? 'Without the list, nobody knows where they went.' : 'Without the folder there is no place to put them.', 'bad'); return; }
      if (i === 1) {
        if (why.avoid) { await k.show(bin); for (const u of unpaid) { k.snd('slide'); await k.to(inv[u], { x: 0.36, y: 0.95, z: 0.12, s: 0.7 }, 0.3, { hop: 0.3 }); } k.snd('bad'); k.light(k.ready, LIT.red); k.say('5 unpaid invoices deleted. That was 5 customers.', 'bad'); }
        else if (why.miss === 2) { const c = [0, 6, 3, 14, 9, 21, 17]; for (const [n, x] of c.entries()) k.by(inv[x], { y: 0.12, ry: n % 2 ? 0.7 : -0.7 }, 0.25); await k.wait(0.4); await tangle(); k.snd('bad'); k.say('Paid? Unpaid? They all look alike to me.', 'bad'); }
        else { await k.each(inv, (_, n) => file(n, n), 0.03); k.snd('bad'); k.say('All 24 again. Also the 5 that should stay.', 'bad'); }
        return;
      }
      await k.each(cards, (c, n) => k.to(c, { rz: 0.5 - n * 0.4, y: 1.4 - n * 0.05 }, 0.3), 0.08); await tangle(); k.snd('bad'); k.say('Change what? The plan was right.', 'bad');
    },
  };
}
