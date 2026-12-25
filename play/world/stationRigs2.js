// stationRigs2.js: the hands-on stations of floors 2 and 3, first half.
// How a rig works is written at the top of stationRigs1.js.

import * as THREE from 'three';
import { C, LIT } from './stationKit.js';
import { paperStack } from './stationRigs1.js';

const NAVY = '#1f3157', RED = '#b3301c', GREEN = '#23703a';
const OK = { bg: '#dff0e0', edge: '#3f9a5b', fg: GREEN }, BAD = { bg: '#f8d3c9', edge: '#c8452f', fg: RED };

// A cable from a fixed point to wherever aim() sends its plug.
export function cable(k, x0, y0, z, col, x, y) {
  const g = k.group(x0, y0, z), len = (a, b) => Math.hypot(a - x0, b - y0), ang = (a, b) => Math.atan2(b - y0, a - x0);
  k.bar(col, 1, 0.022, 0.022, 0.5, 0, 0, { on: g, glow: 0.3 });
  const plug = k.part((b) => { b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.09, 12), col, 0, 0, 0.03, { rx: Math.PI / 2 }); b.add(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 12), C.gold, 0, 0, 0, { rx: Math.PI / 2 }); }, x, y, z);
  g.rotation.z = ang(x, y); g.scale.x = len(x, y);
  return { aim: (a, b, d = 0.45) => Promise.all([k.to(g, { rz: ang(a, b), sx: len(a, b) }, d), k.to(plug, { x: a, y: b }, d)]) };
}

// ── Chapter 5: Slash Commands ───────────────────────────────────────────────
// A telephone switchboard: every command is a socket, and something answers.
export function ch11(k) {
  k.frame({ title: 'The switchboard', back: 0x3b2a4a });
  const jack = {}, J = [['/clear', -1.0, 1.66], ['/compact', -0.55, 1.66], ['/exit', -0.1, 1.66], ['/usage', -1.0, 1.36], ['/resume', -0.55, 1.36], ['/rewind', -0.1, 1.36]];
  k.still((b) => { b.box(C.oakD, -0.55, 1.5, k.z, 1.42, 0.68, 0.03); for (const [, x, y] of J) { b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 16), C.gold, x, y, k.z + 0.025, { rx: Math.PI / 2 }); b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 16), 0x111111, x, y, k.z + 0.025, { rx: Math.PI / 2 }); } b.box(C.oakD, 0.8, 1.5, k.z, 0.86, 0.68, 0.03); b.box(C.steel, -0.55, 0.86, -0.12, 0.5, 0.12, 0.3); });
  for (const [t, x, y] of J) { jack[t] = { x, y, l: k.lamp(x + 0.1, y, k.z + 0.03, 0.02) }; k.card({ t, bg: '#241a2e', fg: '#f6e3b4', font: 'mono', size: 0.7 }, 0.36, 0.085, x, y - 0.11, k.z + 0.02); }
  const wire = cable(k, -0.55, 0.92, k.z + 0.07, C.red, -0.3, 1.02);
  const plug = async (t) => { k.snd('pick'); const j = jack[t]; if (!j) { await wire.aim(-0.3, 1.18); await wire.aim(-0.3, 1.02); return; } await wire.aim(j.x, j.y); k.light(j.l, LIT.gold); };
  // The dial, the talk as a pile of paper, the box of older talks
  k.card({ t: '', bg: '#f7f1e0' }, 0.74, 0.5, 0.8, 1.5, k.z + 0.02);
  const face = k.group(0.8, 1.35, k.z + 0.05), needle = k.group(0, 0, 0, { on: face, rz: Math.PI });
  k.part((b) => { for (let i = 0; i <= 10; i++) { const a = Math.PI - i / 10 * Math.PI; b.box(i > 7 ? C.red : C.grey, Math.cos(a) * 0.27, Math.sin(a) * 0.27, 0, 0.05, 0.014, 0.006, { rz: a }); } }, 0, 0, 0, { on: face });
  k.part((b) => { b.box(C.red, 0.11, 0, 0.012, 0.24, 0.016, 0.01); b.ball(C.ink, 0, 0, 0.012, 0.03); }, 0, 0, 0, { on: needle });
  const pct = k.card({ t: 'used of your plan', bg: '#241a2e', fg: '#f6e3b4', size: 0.6 }, 0.74, 0.13, 0.8, 1.23, k.z + 0.03);
  const pile = k.group(0.32, 0.8, 0.05); k.part((b) => paperStack(b, 34), 0, 0, 0, { on: pile });
  const top = k.card({ t: 'training days talk', size: 0.34, bg: '#e8dcc0' }, 0.3, 0.13, 0.32, 0.94, 0.215);
  const keep = k.card({ t: 'dates: kept', size: 0.42, ...OK }, 0.32, 0.13, 0.32, 1.02, 0.2, { s: 0 });
  const box = k.group(0.88, 0.8, 0.02);
  k.part((b) => { b.box(C.plum, 0, 0.12, 0.15, 0.6, 0.22, 0.02); b.box(C.plum, 0, 0.12, -0.13, 0.6, 0.22, 0.02); for (const s of [-1, 1]) b.box(C.plum, s * 0.3, 0.12, 0.01, 0.02, 0.22, 0.28); }, 0, 0, 0, { on: box });
  k.card({ t: 'earlier talks', bg: '#e9dff0', size: 0.55 }, 0.4, 0.1, 0, 0.12, 0.165, { on: box });
  const old = ['welcome text', 'Visitor rules', 'Training days'].map((t, i) => k.card({ t, size: 0.22, align: 'center' }, 0.24, 0.2, -0.17 + i * 0.17, 0.13, -0.05 + i * 0.04, { on: box }));
  k.say('This talk is so long that I mix things up ...');
  const gone = async () => { await Promise.all([k.to(pile, { sy: 0, sx: 0, sz: 0 }, 0.5, { ease: 'in' }), k.hide(top)]); k.snd('bad'); };
  return {
    enter: [null, async () => { k.say('Smaller now. Sarah asks: is there enough left for today?'); }, async () => { k.say('Diana is on the phone: "The visitor rules, please!"'); }],
    good: [
      async () => { await plug('/compact'); k.say('Pressing the talk together ...'); k.snd('slide'); await Promise.all([k.to(pile, { sy: 0.2 }, 0.9), k.to(top, { y: 0.87, s: 0.8 }, 0.9)]); k.snd('pop'); await k.to(keep, { s: 1, y: 1.02 }, 0.3, { ease: 'back' }); k.light(k.ready, LIT.gold); k.say('Short again. I still know every date until June.', 'good'); },
      async () => { k.light(jack['/compact'].l, 0); await plug('/usage'); k.snd('slide'); await k.to(needle, { rz: Math.PI * 0.63 }, 0.9, { ease: 'back' }); k.write(pct, '37 % used, this session'); k.say('37 % used this session. Enough for the autumn.', 'good'); },
      async () => { k.light(jack['/usage'].l, 0); await plug('/resume'); k.say('Your earlier conversations ...'); k.snd('slide'); await k.to(box, { z: 0.14 }, 0.4); for (const o of old) { k.by(o, { y: 0.05 }, 0.15); await k.wait(0.1); } k.snd('pick'); await k.to(old[1], { y: 0.42, z: 0.06, s: 1.5 }, 0.5, { ease: 'back' }); k.write(old[1], { ...OK }); k.light(k.ready, LIT.green); k.burst(0.9, 1.3, 0.3); k.say('Visitor rules, from Tuesday. Here we are.', 'good'); },
    ],
    async bad(i, why) {
      const cmd = (why.text.match(/^\/\w+/) || [''])[0];
      if (i === 1) { const less = why.opt === 1; await plug(less ? '/compact' : '/rewind'); await k.to(pile, { sy: less ? 0.1 : 0.15 }, 0.5); await k.shake(needle, 2, 0.04); k.say(less ? 'Even shorter. And the needle has not moved.' : 'One step back. And the needle has not moved.', 'bad'); k.snd('bad'); await k.wait(0.5); return; }
      await plug(cmd);
      if (cmd === '/clear') { await gone(); k.say(i ? 'A blank page. The visitor rules are not on it.' : 'All clear! Dates? Which dates?', 'bad'); }
      else if (cmd === '/exit') { k.say('Goodbye!', 'bad'); await k.wait(0.5); k.write(k.screen, { t: '', lines: [['(line closed)', '#5a6684']] }); await k.shake(pile, 2, 0.05); }
      else if (cmd === '/rewind') { k.snd('slide'); await k.to(pile, { sy: 0.1 }, 0.5); k.say('One step back in THIS talk. Not in Tuesday\'s.', 'bad'); }
      else if (cmd === '/compact') { await k.to(pile, { sy: 0.1 }, 0.5); k.say('Shorter still. But those are not the visitor rules.', 'bad'); }
      else if (cmd === '/resume') { await k.to(box, { z: 0.14 }, 0.4); k.say('Another talk? You wanted to stay in this one.', 'bad'); }
      else if (cmd === '/usage') { await k.to(needle, { rz: Math.PI * 0.63 }, 0.6); k.say('That is how much you have used.', 'bad'); }
      else { k.say('No socket has that name.', 'bad'); await k.shake(pile, 2, 0.04); }
    },
  };
}

// ── Chapter 6: CLAUDE.md ────────────────────────────────────────────────────
// The memory wall: what hangs here, Claude reads every single time.
export function ch03(k) {
  k.frame({ title: 'The memory wall', back: 0x5a3a2a });
  k.still((b) => { b.box(0xb98d5c, -0.42, 1.38, k.z, 1.62, 0.92, 0.02); b.box(C.oakD, 0.88, 0.84, 0.05, 0.62, 0.07, 0.4); });
  k.card({ t: 'CLAUDE.md', bg: C.oakD, fg: '#f6e3b4', font: 'mono', size: 0.75 }, 0.5, 0.09, -0.42, 1.8, k.z + 0.03);
  const T = ['Texts for the training days', 'Never move a course date without asking', 'The coffee machine on floor 2 is the good one', 'public/ = for guests.   drafts/ = NOT finished'];
  const at = (i) => [-0.86 + (i % 2) * 0.5, 1.58 - (i >> 1) * 0.36];
  const notes = T.map((t, i) => k.card({ t, bg: ['#f7f1e0', '#fff3bf', '#fbd9e4', '#d6e4fa'][i], size: 0.2 }, 0.45, 0.31, ...at(i), k.z + 0.04, { rz: (i % 3 - 1) * 0.03 }));
  notes.forEach((n, i) => k.lamp(0, 0.13, 0.015, 0.015, i === 2 ? LIT.red : LIT.gold, { on: n }));
  // The event checklist: four pages in a long strip, and the small book it becomes
  const strip = k.group(0.17, 1.73, k.z + 0.05);
  const pages = [0, 1, 2, 3].map((i) => k.card({ t: i ? `page ${i + 1}` : 'EVENT CHECKLIST  page 1', bg: i % 2 ? '#efe6cf' : '#f7f1e0', size: 0.16, top: '#7a4a78' }, 0.36, 0.23, 0, -0.1 - i * 0.215, i * 0.004, { on: strip }));
  const book = k.group(0.88, 0.89, 0.06, { s: 0 });
  k.part((b) => { b.box(C.plum, 0, 0.18, 0, 0.3, 0.36, 0.07); b.box(C.paper, 0.012, 0.18, 0, 0.29, 0.33, 0.055); b.box(C.plum, -0.145, 0.18, 0, 0.02, 0.36, 0.08); }, 0, 0, 0, { on: book });
  k.card({ t: 'event- checklist .md', bg: '#7a4a78', fg: '#fff', size: 0.24 }, 0.25, 0.24, 0, 0.2, 0.04, { on: book });
  const cover = k.group(-0.14, 0, 0.045, { on: book }); k.part((b) => b.box(0x8d5a8a, 0.14, 0.18, 0, 0.29, 0.36, 0.012), 0, 0, 0, { on: cover, s: 0 });
  const pointer = k.card({ t: 'Planning an event? Read event-checklist.md', size: 0.2, ...OK }, 0.45, 0.31, 0.14, 1.58, k.z + 0.05, { s: 0 });
  // Stan's template folder, with rules that show up when it opens
  const tpl = k.group(-0.75, 0.8, 0.14, { s: 0 });
  k.card({ t: 'forms/', bg: '#d8a84a', fg: '#3b2608', size: 0.4 }, 0.5, 0.26, 0, 0.14, 0, { on: tpl });
  const rules = ['Big letters', 'One page', 'Room to sign'].map((t, i) => k.card({ t, size: 0.3, ...OK }, 0.3, 0.17, -0.18 + i * 0.18, 0.12, -0.03, { on: tpl, s: 0, rz: 0.12 - i * 0.12 }));
  const fall = async (n) => { await k.shake(n, 2, 0.12); k.snd('slide'); await k.to(n, { y: 0.86, z: 0.3, rx: -1.35, rz: 0.4 }, 0.6, { ease: 'drop' }); };
  k.say('I read this whole wall every time you say hello.');
  return {
    enter: [null, async () => { k.say('Four pages of event checklist. For every hello.'); }, async () => { k.show(tpl); k.say('Stan: "My rules are in there. Did you see them?"'); }],
    good: [
      async () => { await fall(notes[2]); await k.to(notes[2], { y: 0.3, z: 0.75, s: 0.0 }, 0.4, { ease: 'in' }); for (const n of [0, 1, 3]) await k.shake(notes[n], 1, 0.03); k.light(k.ready, LIT.gold); k.say('One line less to read. Nothing got worse.', 'good'); },
      async () => { k.snd('slide'); for (let i = 3; i > 0; i--) await k.to(pages[i], { y: -0.1 }, 0.22); await k.to(strip, { x: 0.88, y: 1.2, z: 0.2, s: 0.6 }, 0.5, { hop: 0.15 }); k.snd('pop'); k.show(book); await k.hide(strip, 0.3); await k.wait(0.2); k.snd('pick'); await k.show(pointer, 0.4); k.say('Four pages became one line and one book.', 'good'); },
      async () => { k.say('Opening forms/visitor-pass.md ...'); k.snd('slide'); await k.to(tpl, { rx: -0.25 }, 0.3); for (let i = 0; i < 3; i++) { k.snd('pop'); await k.to(rules[i], { s: 1, y: 0.4, x: -0.3 + i * 0.3 }, 0.3, { ease: 'back' }); } k.light(k.ready, LIT.green); k.burst(-0.7, 1.4, 0.3); k.say('Loaded: Stan\'s rules. Just when I need them.', 'good'); },
    ],
    async bad(i, why) {
      if (i === 0) { const n = notes[why.opt === 1 ? 1 : 3]; await fall(n); k.snd('bad'); k.write(notes[0], why.opt === 1 ? { t: 'First-aid course: now on SUNDAY!', ...BAD } : { t: 'Dear guest, here is half a text', ...BAD }); await k.shake(notes[0], 3, 0.06); k.say(why.opt === 1 ? 'I moved the course. Sunday looked so empty.' : 'I sent the guest a draft. Was that wrong?', 'bad'); return; }
      if (i === 1) {
        if (why.avoid) { for (const p of pages.slice().reverse()) { k.snd('slide'); await k.to(p, { y: -1.5, z: 0.5, rz: 1.5, s: 0.0 }, 0.3, { ease: 'in' }); } k.snd('bad'); k.say('Checklist gone. The guests are standing. Chairs?', 'bad'); }
        else if (why.miss === 2) { await k.to(strip, { x: 0.88, y: 1.2, z: 0.2, s: 0.5 }, 0.4); k.show(book); await k.hide(strip); await k.to(book, { y: 0.3, z: -0.05, s: 0.5 }, 0.5, { ease: 'in' }); k.snd('bad'); k.say('It is in a file. Which file? Nobody told me.', 'bad'); }
        else if (why.miss === 3) { await k.to(strip, { x: 0.88, y: 1.2, z: 0.2, s: 0.5 }, 0.4); await k.show(book); await k.hide(strip); cover.children[0].scale.setScalar(1); for (let n = 0; n < 3; n++) { k.snd('slide'); await k.to(cover, { ry: -2.2 }, 0.22); await k.to(cover, { ry: 0 }, 0.22); } k.say('Lunch order? Let me read the event checklist first.', 'bad'); }
        else { await k.shake(strip, 3, 0.05); await k.shake(notes[1], 2, 0.1); k.say(why.miss === 1 ? 'The checklist. Yes. It is long. And now?' : 'Move what? There is a lot on this wall.', 'bad'); }
        return;
      }
      if (why.opt === 1) { for (let n = 0; n < 3; n++) { k.snd('pick'); rules[n].scale.setScalar(1); await k.to(rules[n], { x: 0.15 + n * 0.17, y: 0.95 - n * 0.16, z: 0.06, s: 1.4 }, 0.35, { hop: 0.2 }); } k.snd('bad'); k.say('Now I read Stan\'s rules for every lunch order.', 'bad'); }
      else { for (let n = 0; n < 4; n++) { k.snd('pop'); await k.to(tpl, { y: 0.9 }, 0.1); await k.to(tpl, { y: 0.8 }, 0.1); } k.say('"The rules! The rules!" Yes, Stan. I have them.', 'bad'); }
    },
  };
}

// ── Chapter 7: Business Brain ───────────────────────────────────────────────
// A loudspeaker that talks to the callers, and the book it should read first.
export function ch02(k) {
  k.frame({ title: 'The company voice', back: 0x22506a });
  const horn = k.group(-0.78, 1.0, 0.0);
  k.part((b) => { b.box(C.oak, 0, -0.04, 0, 0.56, 0.32, 0.36); b.box(C.gold, 0, -0.04, 0.185, 0.44, 0.03, 0.01); for (let i = 0; i < 3; i++) b.ball(C.gold, -0.14 + i * 0.14, -0.11, 0.19, 0.028); b.add(new THREE.CylinderGeometry(0.04, 0.05, 0.18, 14), C.gold, 0, 0.2, 0); b.add(new THREE.CylinderGeometry(0.26, 0.05, 0.34, 22, 1, true), C.gold, 0.12, 0.42, 0.07, { rz: -0.7, rx: 0.35 }); }, 0, 0, 0, { on: horn });
  const bubble = k.card({ t: 'Due to unforeseen circumstances, telephone availability was temporarily limited.', size: 0.2, bg: '#e2e4ea', fg: '#5a6072', edge: '#9aa3b0', edgeW: 0.02 }, 1.0, 0.44, 0.12, 1.56, k.z + 0.08);
  const book = k.group(-0.18, 0.8, 0.13);
  k.part((b) => { b.box(C.teal, 0, 0.17, 0, 0.32, 0.34, 0.06); b.box(C.paper, 0.012, 0.17, 0, 0.31, 0.31, 0.045); b.box(C.teal, -0.155, 0.17, 0, 0.02, 0.34, 0.07); }, 0, 0, 0, { on: book });
  const cover = k.card({ t: 'voice.md (empty)', bg: '#2f8f8a', fg: '#fff', size: 0.24 }, 0.29, 0.26, 0, 0.18, 0.035, { on: book });
  const line = k.card({ t: 'Plain words, exact times, and what happens next.', size: 0.23, ...OK }, 0.62, 0.24, 0.24, 1.21, 0.0, { s: 0 });
  k.still((b) => { b.box(C.oakD, 0.98, 0.83, 0.03, 0.56, 0.05, 0.42); });
  k.card({ t: 'Business Brain', bg: C.oakD, fg: '#f6e3b4', size: 0.62 }, 0.46, 0.1, 0.98, 1.36, k.z + 0.02);
  const page = k.card({ t: 'Our voice: one page', size: 0.24, ...OK }, 0.32, 0.34, 0.98, 1.03, 0.04, { s: 0 });
  const boxes = Array.from({ length: 14 }, (_, i) => k.part((b) => { b.box([0xb98d5c, 0xa67a4a, 0xc7a06e][i % 3], 0, 0, 0, 0.27, 0.2, 0.24); b.box(C.paper, 0, 0.0, 0.122, 0.13, 0.07, 0.004); }, 0.4 + (i % 5) * 0.17, 2.35, 0.1, { s: 0 }));
  const speak = async (spec) => { for (let i = 0; i < 2; i++) { k.snd('go'); await k.to(horn, { s: 1.07 }, 0.1); await k.to(horn, { s: 1 }, 0.1); } await k.to(bubble, { s: 0.2 }, 0.15); k.write(bubble, { strike: false, ...spec }); await k.to(bubble, { s: 1 }, 0.3, { ease: 'back' }); };
  k.say('My text for the callers. Do you like it?');
  return {
    good: [
      async () => { k.snd('pick'); k.show(line); k.write(bubble, { strike: true }); await k.wait(0.6); await k.to(line, { x: -0.18, y: 1.02, z: 0.15, s: 0.4 }, 0.5); k.hide(line, 0.15); k.write(cover, 'voice.md'); await k.shake(book, 2, 0.06); k.light(k.ready, LIT.gold); k.say('First rule in voice.md: words that people use.', 'good'); },
      async () => { k.say('Reading voice.md ...'); k.snd('slide'); await k.to(book, { x: -0.5, y: 0.96, z: 0.3 }, 0.4, { hop: 0.15 }); await k.shake(book, 2, 0.1); await k.to(book, { x: -0.18, y: 0.8, z: 0.13 }, 0.4, { hop: 0.15 }); await speak({ t: 'Our phones were silent from 12:05 to 12:50. They work again. We call you back today.', bg: '#dff0e0', fg: '#1d4a2b', edge: '#3f9a5b' }); k.say('Short and clear. That sounds like Kedash.', 'good'); },
      async () => { k.snd('slide'); k.show(page); await k.wait(0.5); await k.shake(page, 2, 0.05); k.light(k.ready, LIT.green); k.burst(0.98, 1.3, 0.2); k.say('One page that is right. We add what we miss.', 'good'); },
    ],
    async bad(i, why) {
      if (i === 0) { await speak(why.opt === 1 ? { t: 'Wow! Telephone availability was dynamically limited! Let us go!' } : { t: 'With all our love: telephone availability was temporarily limited.' }); k.snd('bad'); await k.shake(bubble, 2, 0.03); k.say('Same text, new decoration.', 'bad'); }
      else if (i === 1) {
        if (why.avoid) { await speak({ t: 'We regret it. Deeply. More deeply than words can say. Very, very deeply.', ...BAD }); k.say('So much regret. And what happened?', 'bad'); }
        else if (why.miss === 1) { await speak({ t: 'Our phones were silent. At some time. For some time.', ...BAD }); k.say('voice.md wants a "when". You gave me none.', 'bad'); }
        else if (why.miss === 2) { await speak({ t: 'Our phones were silent from 12:05 to 12:50. (Will anybody call me??)', ...BAD }); k.say('The callers ask if anybody will call them back.', 'bad'); }
        else { await k.shake(book, 1, 0.05); await speak({ t: 'Telephone availability was once more temporarily limited.', ...BAD }); k.say('voice.md? It is lying there. Nobody opened it.', 'bad'); }
        k.snd('bad');
      } else {
        await k.each(boxes, async (b, n) => { b.scale.setScalar(1); if (n % 3 === 0) k.snd('slide'); await k.to(b, { x: 0.36 + (n % 5) * 0.2, y: 0.92 + Math.floor(n / 5) * 0.205, z: 0.1 + (n % 2) * 0.05, rz: (n % 3 - 1) * 0.08 }, 0.5, { ease: 'drop' }); }, 0.09);
        k.snd('bad'); k.write(bubble, { t: why.opt === 2 ? 'Our reader Mr. Lind lives at number ...' : 'Dear friends! Hey you! Most esteemed reader!', ...BAD }); k.say(why.opt === 2 ? 'I know private things now. I might say them.' : 'Hundreds of newsletters. Which voice is mine?', 'bad');
      }
    },
  };
}

// ── Chapter 8: Memory Layers ────────────────────────────────────────────────
// Four pigeonholes for knowledge, and ten colleagues who see it, or do not.
export function ch04(k) {
  k.frame({ title: 'The pigeonholes', back: 0x33475c });
  const H = [['Skill', 'a recipe'], ['CLAUDE.md', 'shared by all ten'], ['Business Brain', 'about the company'], ['CLAUDE.local.md', 'only for me']], X = (i) => -0.93 + i * 0.62;
  k.still((b) => { b.box(C.oakD, 0, 1.44, -0.16, 2.5, 0.72, 0.22); for (let i = 0; i < 4; i++) b.box(0x1c1209, X(i), 1.37, -0.045, 0.56, 0.5, 0.01); for (let i = 0; i < 5; i++) b.box(C.oak, -1.24 + i * 0.62, 1.44, -0.03, 0.03, 0.72, 0.06); b.box(C.oak, 0, 1.09, -0.03, 2.5, 0.03, 0.08); });
  H.forEach(([a, c], i) => k.card({ lines: [[a, '#f6e3b4'], [c, '#d8c8a8']], bg: C.oakD, size: 0.36 }, 0.54, 0.15, X(i), 1.71, -0.04));
  const lamps = H.map((_, i) => k.lamp(X(i) + 0.22, 1.56, -0.02, 0.022));
  const N = [['Somebody new starts: 9 things', '#d6e4fa'], ['No discounts before 31 August', '#fff3bf'], ['Urgent? To Priya', '#fbd9e4']];
  const notes = N.map(([t, bg], i) => k.card({ t, bg, size: 0.24, edge: '#b9ad8c' }, 0.4, 0.26, -0.9 + i * 0.46, 0.92, 0.26, { rx: -0.25 }));
  // Ten colleagues, as small wooden figures
  const folk = Array.from({ length: 10 }, (_, i) => k.part((b) => { const c = [C.blue, C.red, C.green, C.gold, C.plum, C.teal][i % 6]; b.lathe(c, [[0.045, 0], [0.045, 0.02], [0.028, 0.06], [0.022, 0.11], [0, 0.115]]); b.ball(0xe3b98d, 0, 0.135, 0, 0.03); }, 0.5 + (i % 5) * 0.14, 0.8, i > 4 ? 0.06 : 0.22));
  const dots = folk.map((f) => k.lamp(0, 0.21, 0, 0.016, 0, { on: f }));
  const put = async (n, h, spec) => { k.snd('slide'); await k.to(notes[n], { x: X(h), y: 1.33 + (n % 2) * 0.05, z: 0.02, rx: 0, rz: 0.04 }, 0.6, { hop: 0.12 }); if (spec) k.write(notes[n], spec); };
  const know = (list, col) => k.each(list, async (i) => { k.light(dots[i], col); await k.by(folk[i], { y: 0.05 }, 0.09); await k.by(folk[i], { y: -0.05 }, 0.09); }, 0.05);
  const all = folk.map((_, i) => i);
  k.say('Three notes, four holes. Who has to know what?');
  return {
    good: [
      async () => { await put(0, 0); k.snd('pick'); k.light(lamps[0], LIT.green); k.light(k.ready, LIT.gold); k.say('A recipe for first days. It stays shut until then.', 'good'); },
      async () => { await put(1, 1); k.snd('pick'); k.light(lamps[1], LIT.green); await know(all, LIT.gold); k.say('All ten know it. In September it comes down.', 'good'); },
      async () => { await k.flip(notes[2], { t: 'Until 20 Sept.: urgent to Priya', ...OK }); await put(2, 3); k.snd('pick'); k.light(lamps[3], LIT.green); all.forEach((i) => k.light(dots[i], 0)); await know([0], LIT.green); k.light(k.ready, LIT.green); k.burst(X(3), 1.5, 0.2); k.say('Noted, just for you, until 20 September.', 'good'); },
    ],
    async bad(i, why) {
      if (i < 2) {
        const h = i === 0 ? (why.opt === 1 ? 1 : 2) : (why.opt === 1 ? 3 : 0); await put(i, h); k.light(lamps[h], LIT.red); k.snd('bad');
        if (i === 0) { if (h === 1) await know(all, LIT.red); k.say(h === 1 ? 'A birthday card. And all ten read the 9 things.' : 'Is "nine things to do" a fact about us?', 'bad'); }
        else { if (h === 3) await know([0], LIT.gold); k.say(h === 3 ? 'You know it. Nine others give ten percent off.' : 'A recipe for not doing something? Nobody opens it.', 'bad'); }
        return;
      }
      if (why.avoid) { await put(2, 1); k.light(lamps[1], LIT.red); await know(all, LIT.red); k.snd('bad'); k.say('Now all ten send everything to Priya.', 'bad'); }
      else if (why.miss === 1) { await put(2, 3, { t: 'Until 20 Sept.: urgent to ... ?', ...BAD }); k.say('It is urgent! And who gets it?', 'bad'); }
      else if (why.miss === 2) { await put(2, 3, { t: 'Urgent? To Priya. For ever.', ...BAD }); k.snd('bad'); k.say('It is Christmas. Priya still gets everything.', 'bad'); }
      else { await k.to(notes[2], { y: 1.25, z: 0.3 }, 0.3); await k.wait(0.3); await k.to(notes[2], { y: 0.3, z: 0.8, rz: 1.5, s: 0 }, 0.7, { ease: 'in' }); k.snd('bad'); k.say('Good to know! (Tomorrow: what desk?)', 'bad'); }
    },
  };
}

// ── Chapter 9: Token Efficiency ─────────────────────────────────────────────
// Claude's desk as a glass column: everything on it is read again each time.
export function ch07(k) {
  k.frame({ title: 'The token meter', back: 0x24404a });
  const GX = -0.85, LAY = [['System 33k', 0x6f86c9, 0.07], ['Skills 3.5k', 0xd9a441, 0.02], ['Messages 244k', 0xc8452f, 0.68]];
  k.still((b) => { b.box(C.gold, GX, 0.82, 0.02, 0.4, 0.04, 0.3); b.box(C.gold, GX, 1.86, 0.02, 0.36, 0.03, 0.26); for (const s of [-1, 1]) for (const t of [-1, 1]) b.rod(C.gold, GX + s * 0.16, 0.82, 0.02 + t * 0.11, GX + s * 0.16, 1.86, 0.02 + t * 0.11, 0.008, 0.008, 6); for (let i = 0; i <= 10; i++) b.box(C.paper, GX + 0.18, 0.86 + i * 0.097, 0.13, i % 5 ? 0.03 : 0.06, 0.006, 0.006); });
  const col = k.group(GX, 0.845, 0.02); let y = 0;
  const lay = LAY.map(([, c, h], i) => { const g = k.group(0, y, 0, { on: col }); k.bar(c, 0.27, h, 0.18, 0, h / 2, 0, { on: g, glow: 0.35 }); y += h + 0.004; return g; });
  const fog = k.part((b) => b.box(0x8a96a0, 0, 0.5, 0, 0.33, 0.98, 0.235), GX, 0.85, 0.02);
  const tags = LAY.map(([t], i) => k.card({ t, bg: ['#d8def2', '#f8e7c2', '#f6d2ca'][i], size: 0.55 }, 0.42, 0.11, GX + 0.42, [0.9, 1.0, 1.32][i], 0.14, { s: 0 }));
  // 46 files on the desk, the box they came from, and the one file that matters
  const F = Array.from({ length: 46 }, (_, i) => k.part((b) => { b.box([0xd8b36a, 0xc9a45c, 0xe2c27e][i % 3], 0, 0, 0, 0.24, 0.014, 0.3); b.box(C.paper, 0, 0.001, 0.02, 0.21, 0.014, 0.28); }, 0.16 + (i % 2) * 0.3, 0.81 + Math.floor(i / 2) * 0.017, 0.05, { ry: ((i * 7) % 5 - 2) * 0.03 }));
  k.part((b) => { b.box(0x8a6a44, 0, 0.2, 0, 0.6, 0.4, 0.36); b.box(0x6d5233, 0, 0.41, 0, 0.62, 0.03, 0.38); }, 0.9, 0.8, 0.0); k.card({ t: 'meetings', size: 0.6 }, 0.34, 0.11, 0.9, 1.02, 0.185);
  const one = k.card({ t: 'calendar- 2026.csv', size: 0.3, bg: '#d6e4fa', edge: '#3f72c4' }, 0.36, 0.26, 0.9, 1.5, k.z + 0.04);
  const ans = k.card({ t: 'Fire drill: 14 October', size: 0.5, ...OK }, 0.6, 0.26, 0.3, 1.32, 0.1, { s: 0 });
  const back = () => k.each(F.slice().reverse(), (f, i) => { if (i % 9 === 0) k.snd('slide'); return k.to(f, { x: 0.9, y: 1.24, z: 0, s: 0 }, 0.4, { hop: 0.25 }); }, 0.018);
  const out = () => k.each(F, (f, i) => { f.position.set(0.9, 1.24, 0); if (i % 9 === 0) k.snd('slide'); return k.to(f, { x: 0.16 + (i % 2) * 0.3, y: 0.81 + Math.floor(i / 2) * 0.017, z: 0.05, s: 1 }, 0.4, { hop: 0.25 }); }, 0.018);
  k.say('Hm ... one moment ... still thinking ...');
  return {
    enter: [null, null, async () => { k.say('Fresh start. The desk is empty.'); await Promise.all([back(), k.to(lay[2], { sy: 0.01 }, 0.8), k.hide(tags[2])]); }],
    good: [
      async () => { k.snd('go'); await k.to(fog, { sy: 0, y: 1.84 }, 0.9); await k.each(tags, (t) => { k.snd('pop'); return k.show(t); }, 0.2); k.light(k.ready, LIT.gold); k.say('78 % full. That is all on my desk.', 'good'); },
      async () => { await k.each(F, async (f, i) => { await k.by(f, { y: 0.09 + i * 0.004 }, 0.14); await k.by(f, { y: -0.09 - i * 0.004 }, 0.2); }, 0.008); await k.flip(tags[2], { t: '46 meetings in here', ...BAD }); k.say('I go through all 46 again for every hello.', 'good'); },
      async () => { k.say('Opening one file ...'); k.snd('slide'); await k.to(one, { x: 0.3, y: 1.0, z: 0.16 }, 0.6, { hop: 0.1 }); await k.to(lay[2], { sy: 0.06 }, 0.4); k.snd('pop'); await k.show(ans, 0.4); k.light(k.ready, LIT.green); k.burst(0.3, 1.4, 0.2); k.say('14 October, 10:00. Desk almost empty.', 'good'); },
    ],
    async bad(i, why) {
      if (i === 0) { if (/clear|exit/.test(why.text)) { await back(); k.snd('bad'); k.say('Everything gone. And why was it slow? Hm.', 'bad'); } else { await k.shake(fog, 2, 0.02); k.say('Still foggy. Commands begin with a slash.', 'bad'); } }
      else if (i === 1) { if (why.opt === 1) { k.snd('pop'); await k.to(tags[1], { s: 1.5 }, 0.2); await k.to(tags[1], { s: 1 }, 0.3); await k.shake(tags[2], 3, 0.08); k.say('The thin yellow line? That is not much.', 'bad'); } else { for (let n = 0; n < 3; n++) { k.say(`Reading everything again${'.'.repeat(n * 3 + 1)}`, 'bad'); await k.shake(lay[2], 1, 0.03); await k.wait(0.35); } } }
      else if (why.avoid || why.miss === 2) { await k.to(one, { x: 0.8, y: 1.55 }, 0.3); await Promise.all([out(), k.to(lay[2], { sy: 1 }, 1)]); k.snd('bad'); k.say(why.avoid ? 'All 46 are back on the desk. As you wished.' : '14 October. I read all the meetings too, to be sure.', 'bad'); }
      else if (why.miss === 1) { await k.each(F.slice(0, 16), (f, n) => { f.position.set(0.9, 1.24, 0); return k.to(f, { x: -0.1 + (n % 8) * 0.1, y: 0.83, z: 0.28, s: 1, ry: n }, 0.4, { hop: 0.3 }); }, 0.04); k.say('It must be in here somewhere ...', 'bad'); }
      else { await k.to(one, { x: 0.3, y: 1.0, z: 0.16 }, 0.4); k.say('Nice file. What about it?', 'bad'); }
    },
  };
}

// ── Chapter 10: Custom Skills ───────────────────────────────────────────────
// A recipe machine: folder in, visit number in, letter out.
export function ch08(k) {
  k.frame({ title: 'The recipe machine', back: 0x4a2f3c });
  k.still((b) => {
    b.box(C.cream, -0.02, 1.3, -0.1, 1.0, 0.86, 0.3); b.box(C.gold, -0.02, 0.86, -0.06, 1.06, 0.05, 0.36); b.box(0x2a2030, -0.02, 1.4, 0.052, 0.86, 0.58, 0.01); b.box(0x2a2030, -0.02, 1.0, 0.052, 0.86, 0.09, 0.01); b.rod(C.steel, 0.52, 1.02, 0.0, 0.7, 0.95, 0.0, 0.05); b.box(C.oakD, 0.92, 0.83, 0.06, 0.56, 0.05, 0.36);
    b.box(0x2d3448, -0.92, 1.36, k.z, 0.62, 0.62, 0.02);
  });
  k.card({ t: '.claude / skills', bg: '#2d3448', fg: '#f6e3b4', font: 'mono', size: 0.6 }, 0.58, 0.1, -0.92, 1.61, k.z + 0.02);
  const recipe = k.card({ lines: [['visit-letter', '#7a4a78'], ['Look up visit 318', '#22304f'], ['and write to the visitor.', '#22304f']], align: 'left', size: 0.2 }, 0.8, 0.52, -0.02, 1.4, 0.065);
  const R = (gap, col, rules = 0) => ({ lines: [['visit-letter', '#7a4a78'], [`Look up visit ${gap}`, col], ['and write to the visitor.', '#22304f'], ...(rules ? [['- No more than 50 words.', GREEN], ['- Never give the door code.', GREEN]] : [])] });
  const folder = k.group(-0.92, 0.8, 0.17);
  k.part((b) => { b.box(0xd8a84a, 0, 0.14, 0, 0.44, 0.28, 0.03); b.box(0xb98832, -0.12, 0.3, 0, 0.16, 0.05, 0.03); }, 0, 0, 0, { on: folder });
  k.card({ t: 'visit-letter', bg: '#d8a84a', fg: '#3b2608', size: 0.6 }, 0.4, 0.09, 0, 0.2, 0.02, { on: folder });
  const md = k.card({ t: 'SKILL.md', size: 0.5 }, 0.26, 0.11, 0, 0.08, 0.022, { on: folder });
  const eye = k.lamp(0.38, 1.66, 0.06, 0.03, LIT.red);
  const tile = k.card({ t: '318', bg: '#d9a441', fg: '#2b1c08', edge: '#8a5f1c', size: 0.6 }, 0.26, 0.12, 0.24, 1.42, 0.09, { s: 0 });
  const plates = ['50 words, no more', 'no door code'].map((t, i) => k.card({ t, size: 0.42, ...OK }, 0.44, 0.14, 0.32 + i * 0.5, 0.9, 0.3, { rx: -0.9, s: 0 }));
  const letter = k.card({ t: '', size: 0.15, align: 'left' }, 0.46, 0.56, 0.92, 1.16, 0.08, { s: 0 });
  const extra = Array.from({ length: 9 }, (_, i) => k.part((b) => { b.box(C.paper, 0, 0, 0, 0.26, 0.34, 0.006); for (let j = 0; j < 5; j++) b.box(0xb5ad98, 0, 0.1 - j * 0.045, 0.005, 0.18, 0.012, 0.002); }, 0.8, 1.0, 0.1, { s: 0 }));
  const print = async (spec) => { k.snd('go'); letter.position.set(0.72, 1.0, 0.02); await k.to(letter, { s: 0.3 }, 0.05); k.write(letter, spec); await k.to(letter, { s: 1, x: 0.92, y: 1.15, z: 0.08 }, 0.6, { ease: 'back' }); };
  k.say('No recipe yet. Where is it?');
  return {
    enter: [null, async () => { k.say('Ready. I can write to visitor 318. Only to 318.'); }, async () => { for (const p of plates) k.show(p); k.say('Next visitor, please. How long may I write?'); }, async () => { k.say('Ms. Okoro, visit 407, Monday at ten.'); }],
    good: [
      async () => { k.snd('slide'); await k.to(folder, { x: -0.92, y: 1.2, z: 0.0 }, 0.6, { hop: 0.1 }); k.snd('pick'); k.light(eye, LIT.green); k.light(k.ready, LIT.gold); await k.shake(folder, 1, 0.03); k.say('Found: /visit-letter', 'good'); },
      async () => { tile.scale.setScalar(1); k.write(recipe, R('$ARGUMENTS', '#b06a10')); k.snd('pop'); await k.to(tile, { y: 0.88, x: -0.35, z: 0.3, rz: 0.3 }, 0.7, { hop: 0.3 }); await k.hide(tile); k.say('A gap instead of a number. Any visit fits.', 'good'); },
      async () => { for (const [i, p] of plates.entries()) { k.snd('slide'); await k.to(p, { x: -0.02, y: 1.24 - i * 0.1, z: 0.12, rx: 0 }, 0.5, { hop: 0.2 }); k.snd('pick'); await k.hide(p, 0.15); } k.write(recipe, R('$ARGUMENTS', '#b06a10', 1)); k.say('Two rules in the recipe. I keep to them.', 'good'); },
      async () => { k.write(tile, '407'); tile.position.set(-0.4, 0.95, 0.3); tile.rotation.z = 0; await k.show(tile); k.snd('slide'); await k.to(tile, { x: 0.24, y: 1.0, z: 0.08, s: 0.8 }, 0.6, { hop: 0.15 }); await print({ lines: [['Dear Ms. Okoro,', NAVY], ['We expect you on Monday at ten (visit 407). Just ring at the front desk, somebody will meet you there.', '#333'], ['See you soon', '#333']], ...OK }); k.light(k.ready, LIT.green); k.burst(0.92, 1.4, 0.2); k.say('Short, polite, no code. Next!', 'good'); },
    ],
    async bad(i, why) {
      if (i === 0) {
        if (why.opt === 1) { await k.to(md, { x: 0, y: 0.75, z: 0 }, 0.5, { hop: 0.1 }); k.snd('bad'); await k.to(md, { x: 0.1, y: 0.05, z: 0.12, rz: 0.5 }, 0.5, { ease: 'drop' }); k.say('A loose page. I only open folders.', 'bad'); }
        else { await k.to(folder, { x: 0.92, y: 0.86, z: 0.1 }, 0.6, { hop: 0.3 }); k.snd('bad'); await k.shake(folder, 2, 0.05); k.say('Not on my shelf. I did not see it.', 'bad'); }
      } else if (i === 1) {
        k.write(recipe, R(why.opt === 1 ? 'every visit' : '318', RED));
        await k.each(extra, (e, n) => { e.scale.setScalar(1); if (n % 2 === 0) k.snd('slide'); return k.to(e, why.opt === 1 ? { x: 0.3 + (n % 5) * 0.2, y: 0.95 + (n % 3) * 0.1, z: 0.32, rz: (n % 5 - 2) * 0.25 } : { x: -1.1 + n * 0.09, y: 1.0, z: 0.1 + n * 0.024 }, 0.4, { hop: 0.3 }); }, 0.1);
        k.snd('bad'); k.say(why.opt === 1 ? 'Letters to all! "See you!" "But I was there in May?"' : 'Recipe 319, recipe 320, recipe 321 ...', 'bad');
      } else if (i === 2) {
        if (why.miss === 2 && !why.avoid) { for (const p of plates) await k.to(p, { x: -0.02, y: 1.2, z: 0.2, rx: 0 }, 0.3); await k.each(plates, (p) => k.to(p, { y: 0.86, z: 0.34, rx: -1.3, rz: 0.4 }, 0.5, { ease: 'drop' }), 0.1); k.say('I kept to it today. Tomorrow I will not know it.', 'bad'); }
        else if (why.miss === 0 && !why.avoid) { await print({ lines: [['Dear visitor,', NAVY], ['The code of the front door is 4-7-1-...', RED]], ...BAD }); k.say('Now they can come in at night, too. Handy, no?', 'bad'); }
        else { await print({ lines: [['Dear visitor,', NAVY], ['Where shall I begin? Our house has a door, and behind the door there is a hall, and in the hall there is a plant ...', '#555']], ...BAD }); await k.to(letter, { sy: 2.1, y: 1.4, z: 0.2 }, 0.8); k.say(why.avoid ? 'From 50 up. I made it 500.' : 'How long is "short"? I wrote a small novel.', 'bad'); }
        k.snd('bad');
      } else {
        const wrong = /\b318\b/.test(why.text), arg = /arguments/.test(why.text), some = /visit-letter/.test(why.text);
        if (some) await print(wrong ? { lines: [['Dear visitor 318,', RED], ['we expect you again.', '#333']], ...BAD } : { lines: [['Dear visit number', NAVY], [arg ? '$ARGUMENTS,' : '(nothing),', RED], ['who are you?', '#333']], ...BAD });
        else await k.shake(recipe, 2, 0.03);
        k.snd('bad'); k.say(wrong ? 'The last visitor got a second letter.' : some ? 'The gap is still empty.' : 'Which recipe? Call it by its name.', 'bad');
      }
    },
  };
}
