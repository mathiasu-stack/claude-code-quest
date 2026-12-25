#!/usr/bin/env node
// build-voice-pack.mjs — collects every spoken line of the game and turns it
// into play/assets/voices/<sha256>.mp3, so copies without a voice service (the
// public NAS, the offline zip) get the same voices as the dev PC.
//
// The lines are not guessed from the data files: a headless Chrome plays the
// whole story in order through the game's own dialogue functions (once as Hero,
// once as Heroine) and voice.js hands over each {voice, text} instead of
// speaking it. Then build_voice_pack_qwen.py records the new and the changed ones with
// Qwen3-TTS (locked reference voices with moods), writes index.json (the game's list of what is recorded) and deletes files
// no line uses any more.
//
//   node scripts/tts/build-voice-pack.mjs            # collect + build
//   node scripts/tts/build-voice-pack.mjs --dry-run  # only say what it would record and delete
//   node scripts/tts/build-voice-pack.mjs --list out.json   # only collect
//   node scripts/tts/build-voice-pack.mjs --scenes   # only the story scenes; adds, deletes nothing
//   node scripts/tts/build-voice-pack.mjs --rebuild  # record everything again
//   node scripts/tts/build-voice-pack.mjs --engine kokoro   # the older engine: the whole pack, never a mix
//
// Run it after changing dialogue, names, the cast (play/audio/voiceCast.js), a voice
// (qwen_cast.json + qwen_voices.py), a pronunciation (pronunciation.json) or a mood
// (directions.json). It finds out by itself which lines that touches. See README.md here.
// Needs the Qwen3-TTS folder in D:\AI\tts\qwen3-tts and playwright-core (see scripts/audit/world.mjs).
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const scenesOnly = args.includes('--scenes');
const listOnly = args.includes('--list') ? args[args.indexOf('--list') + 1] : null;
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const KOKORO = args[args.indexOf('--engine') + 1] === 'kokoro' && args.includes('--engine');
const PY = process.env.TTS_PYTHON || (KOKORO ? 'D:/AI/tts/venv/Scripts/python.exe' : 'D:/AI/tts/qwen3-tts/venv/Scripts/python.exe');
const { chromium } = createRequire(path.join(process.env.PLAYWRIGHT_CORE || 'D:/AI/tools/playwright', 'package.json'))('playwright-core');

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ executablePath: CHROME, headless: true,
  args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });

let lines = [], errors = [];
try {
  const page = await (await browser.newContext()).newPage();
  await page.addInitScript(() => { try { localStorage.setItem('ccq_graphics', 'high'); } catch {} });
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
  await page.goto(`http://127.0.0.1:${server.address().port}/?audit=world`, { waitUntil: 'networkidle' });
  await page.evaluate(() => App.navigate('play'));
  await page.waitForFunction(() => !!window.__playApi?.worldState, null, { timeout: 120000 });
  await page.waitForTimeout(8000);
  lines = await page.evaluate(async (scenesOnly) => {
    const { speakLine } = await import('/play/audio/voice.js');
    const T = window.__playApi.worldState().talk;
    // The game remembers who waits with a scene for 250 ms, and this plays the whole
    // story in less than a second: "But first: Sarah came to see you." was collected
    // with an old name, and the true line had no recording. So the clock runs fast here.
    const clock = performance.now;
    let time = performance.now();
    performance.now = () => (time += 300);
    const out = new Map();
    window.__voiceTap = (l) => { const k = l.voice + '\n' + l.text; if (!out.has(k)) out.set(k, l); };
    const dlg = () => document.querySelector('[data-typewriter]')?.closest('.dlg-card')?.parentElement;
    // Talk to someone: a pending story scene is closed and marked seen by hand
    // (finishing it for real starts the elevator ride).
    const talk = (npc) => {
      for (let guard = 0; guard < 6; guard++) {
        const sceneId = T.pendingSceneFor(npc);
        T.openDialogue(npc);
        if (!T.isSceneActive()) { T.showHeroBeat(); T.closeDialogue(); return; }
        // Its lines were all collected by playAll below, in every version: only close it.
        dlg().querySelector('.dlg-close').click();
        window.Story.markSceneSeen(sceneId);
        if (sceneId === 'mayaScene') window.Story.markSceneSeen('finale');
      }
    };
    // Every scene in every version: beats with `when` come in groups of alternatives,
    // take the first of each group, then the second ..., then none; once per answer.
    const playAll = (start, count, take) => {
      start();
      for (let i = 1; i < count; i++) { const c = dlg().querySelectorAll('.dlg-choice'); c[Math.min(take, c.length - 1)].click(); }
      dlg()?.querySelector('.dlg-close')?.click();
    };
    for (const who of ['hero', 'heroine']) for (const def of Object.values(window.STORY_SCENES)) {
      window.App.progress = { ...window.Progress.load(), playerName: 'Test', playerCharacter: who };
      for (let k = 0; k < 5; k++) for (let take = 0; take < 3; take++) {
        let g = 0;
        const beats = def.beats.filter((b) => { if (!b.when) { g = 0; return true; } return g++ === k; })
          .map((b) => ({ ...b, action: null, first: null, paper: null, flags: null }));
        playAll(() => T.runBeats({ ...def, beats }), beats.length, take);
      }
    }
    const F = window.STORY_FINALE, said = [...F.lines, F.inesLine].map((l) => ({ ...l, action: null }));
    for (const l of said) playAll(() => T.runFinaleLines([l]), 1, 0);
    if (scenesOnly) return [...out.values()];
    const P = window.Progress;
    // The optional chapter changes what some people say, so: with and without it.
    const side = window.CURRICULUM.find((c) => c.sideQuest);
    for (const [who, withSide] of [['hero', true], ['heroine', true], ['hero', false], ['heroine', false]]) {
      localStorage.removeItem('ccq_story');
      P.reset?.(); window.Story.reset?.();
      window.App.progress = { ...P.load(), playerName: 'Test', playerCharacter: who };
      const npcs = T.npcs();
      const flavor = npcs.filter((n) => n.kind === 'flavor');
      const byStep = (r) => npcs.find((n) => r.kind === 'lesson' ? n.lessonId === r.lessonId : n.testId === r.testId);
      const met = [];
      let lastTier = -1;
      const newTier = () => {
        const t = window.Story.getTier();
        if (t === lastTier) return;
        lastTier = t;
        for (const n of flavor) {
          if (n.id === 'newhire' && t < 7) continue;
          if (n.id === 'maya' && t < 6) continue;
          // a floor is rebuilt later than the tier changes: this act's line
          // three times before the twist: the player notices the repetition
          for (let i = 0; i < (t < 3 ? 3 : 1); i++) talk(typeof n.ambientSlot === 'number' ? { ...n, intro: T.ambientLineForSlot(n.ambientSlot) } : n);
        }
        for (const n of met) { talk(n); talk(n); }
        for (const id of Object.keys(window.STORY_DOCS || {})) { T.openInspectCard(id); T.closeDialogue(); }
      };
      for (let step = 0; step < 200; step++) {
        newTier();
        let ref = T.getObjectiveRef();
        if (!ref) break;
        if (side && withSide && window.CURRICULUM.find((c) => c.id === ref.chapterId)?.capstone) {
          const l = side.lessons.find((x) => !P.isLessonComplete(window.App.progress, x.id));
          if (l) ref = { kind: 'lesson', chapterId: side.id, lessonId: l.id };
          else if (!P.isTestCleared(window.App.progress, side.practicalTest.id)) ref = { kind: 'test', chapterId: side.id, testId: side.practicalTest.id };
        }
        const npc = byStep(ref);
        if (npc) { talk(npc); talk(npc); }
        for (const n of npcs) if (n.chapterId === ref.chapterId && n !== npc && !met.includes(n)) talk(n);
        const p = window.App.progress;
        window.App.progress = ref.kind === 'lesson' ? P.markLessonComplete(p, ref.lessonId, 0)
          : { ...P.recordTestResult(p, ref.testId, { passed: true, score: 100 }, 0) };
        const ci = window.CURRICULUM.findIndex((c) => c.id === ref.chapterId);
        if (ref.kind === 'test' && window.CURRICULUM[ci + 1]) window.App.progress = P.unlockChapter(window.App.progress, window.CURRICULUM[ci + 1].id);
        if (npc) {
          met.push(npc);
          T.setFloorNumber(T.floorForChapterId(ref.chapterId) || 1);
          T.openHandoffDialogue(npc); T.closeDialogue();   // with "Ines has been asking for you"
          talk(npc); talk(npc);                            // once-only line, then the usual one
          for (const id of ['ines', 'auto-ch10-l01']) { const s = npcs.find((n) => n.id === id); if (T.pendingSceneFor(s) && ref.kind === 'test') talk(s); }
          T.openHandoffDialogue(npc); T.closeDialogue();   // and when Ines was seen already
        }
      }
      for (const id of ['marcus', 'maya', 'newhire']) { const n = npcs.find((x) => x.id === id); if (n) talk(n); }
      newTier();
      for (const id of ['newhire', 'maya', 'ines']) { const n = npcs.find((x) => x.id === id); if (n) talk(n); }
    }
    // After the ending in which the player said no (`afterNo` in data/story_lines.js).
    window.Story.reset?.();
    for (const id of Object.keys(window.STORY_SCENES)) if (id !== 'mayaAgain') window.Story.markSceneSeen(id);
    for (const n of T.npcs()) { talk(n); talk(n); }
    T.setFloorNumber(1);
    // Said outside a conversation: after the Plan Mode exercise at the whiteboard.
    for (const gender of ['male', 'female']) speakLine('Now the plan is right. The contracts stay where they are.', { id: 'player', gender });
    // Lines the story replaces by the time a player normally gets there; a save opened by
    // the admin code or an old one can still show them.
    for (const n of T.npcs()) if (n.id.startsWith('auto-')) speakLine(n.intro, { id: n.id });
    for (const [id, l] of Object.entries(window.STORY_LINES)) for (const t of Object.values(l.nextHintByTier || {})) if (t) speakLine(t.text || t, { id });
    performance.now = clock;
    return [...out.values()];
  }, scenesOnly);
} finally { await browser.close(); server.close(); }

const chars = lines.reduce((n, l) => n + l.text.length, 0);
console.log(`${lines.length} lines, ${chars} characters, ${new Set(lines.map((l) => l.voice)).size} voices`);
if (errors.length) console.log(`page errors: ${errors.slice(0, 5).join(' | ')}`);
if (lines.length < (scenesOnly ? 100 : 300)) { console.error('too few lines, not touching the pack'); process.exit(1); }
const list = listOnly || path.join(os.tmpdir(), 'ccq-voice-lines.json');
fs.writeFileSync(list, JSON.stringify(lines, null, 1));
if (listOnly) process.exit(0);
const r = spawnSync(PY, ['-I', path.join(ROOT, 'scripts/tts', KOKORO ? 'build_voice_pack.py' : 'build_voice_pack_qwen.py'), list, path.join(ROOT, 'play/assets/voices'),
  ...args.filter((a) => a === '--rebuild' || a === '--dry-run'), ...(scenesOnly ? ['--keep'] : [])], { stdio: 'inherit' });
process.exit(r.status ?? 1);
