#!/usr/bin/env node
// world.mjs — world audit: opens the game in a real (headless) Chrome, builds
// every floor and measures the scene with world-probe.js: floating props,
// colliders larger than their furniture ("invisible walls"), furniture with
// no collider, NPCs standing in furniture, NPCs out of talking reach, and
// furniture passing through furniture. See README "World".
//
// Needs playwright-core (no browser download; it drives the installed
// Chrome). On the Windows PC it lives in D:\AI\tools\playwright; elsewhere set
// PLAYWRIGHT_CORE to its folder and CHROME to a Chrome/Chromium binary.
// Not part of run-all.sh: it needs a browser and takes a minute or two.
//
//   node scripts/audit/world.mjs                 # floors 1-5
//   node scripts/audit/world.mjs --floor 1       # one floor
//   node scripts/audit/world.mjs --json out.json # also write the raw findings
//
// Exit code = number of FAIL rows (clamped to 254). WARN/NOTE don't fail.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const floors = opt('--floor') ? [Number(opt('--floor'))] : [1, 2, 3, 4, 5];

const PW_DIR = process.env.PLAYWRIGHT_CORE || 'D:/AI/tools/playwright';
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
let chromium;
try { ({ chromium } = createRequire(path.join(PW_DIR, 'package.json'))('playwright-core')); }
catch { console.error(`playwright-core not found in ${PW_DIR} (set PLAYWRIGHT_CORE)`); process.exit(254); }

// --- tiny static server over the repo (same files the game serves) ----------
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}/`;

const browser = await chromium.launch({ executablePath: CHROME, headless: true,
  args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
let out, errors = [];
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('ccq_graphics', 'low'); sessionStorage.removeItem('ccq_play_pos'); } catch {} });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
  await page.goto(BASE + '?audit=world', { waitUntil: 'networkidle' });
  await page.evaluate(() => App.navigate('play'));
  await page.waitForFunction(() => !!window.__playApi?.worldState, null, { timeout: 120000 });
  await page.waitForTimeout(6000);
  await page.addScriptTag({ content: fs.readFileSync(path.join(ROOT, 'scripts/audit/world-probe.js'), 'utf8') });
  out = await page.evaluate((o) => window.__worldProbe(o), { floors, selftest: args.includes('--selftest') });
} finally {
  await browser.close(); server.close();
}

// --- report in the suite's row style ------------------------------------------
const C = { FAIL: '\x1b[31m', WARN: '\x1b[33m', NOTE: '\x1b[36m', ok: '\x1b[32m', end: '\x1b[0m' };
const NAMES = { 'W.1': 'floating props', 'W.2': 'colliders past their furniture', 'W.3': 'furniture without collider',
  'W.4': 'NPCs in furniture/colliders', 'W.5': 'NPCs in talking reach', 'W.6': 'furniture through furniture' };
let fails = 0;
for (const [f, F] of Object.entries(out.floors)) {
  console.log(`\nFloor ${f}: ${F.props} props, ${F.colliders} colliders, ${F.npcs} NPCs`);
  for (const id of Object.keys(NAMES)) {
    const rows = F.findings.filter((x) => x.id === id);
    if (!rows.length) { console.log(`  ${C.ok}[ok]${C.end}   ${id} ${NAMES[id]}`); continue; }
    for (const r of rows) {
      if (r.sev === 'FAIL') fails++;
      const where = r.collider ? `collider x ${r.collider[0]}..${r.collider[1]} z ${r.collider[2]}..${r.collider[3]}` : `at ${JSON.stringify(r.at)}`;
      console.log(`  ${C[r.sev]}[${r.sev}]${C.end} ${id} ${r.what ? r.what + ': ' : ''}${r.msg} (${where})`);
    }
  }
}
if (out.selftest) {
  const st = out.selftest, miss = Object.entries(st.found || {}).filter(([, v]) => !v).map(([k]) => k);
  console.log(`\nSelf-test (planted faults on floor ${floors[0]}; host ${st.host}, lifted ${st.lifted}): ${miss.length ? 'MISSED ' + miss.join(', ') : 'all three found'}`);
  if (miss.length || (st.planted || []).length < 3) fails++;
}
if (errors.length) console.log(`\nPage errors during the run (${errors.length}): ${errors.slice(0, 3).join(' | ')}`);
const json = opt('--json'); if (json) fs.writeFileSync(json, JSON.stringify(out, null, 1));
console.log(`\nWORLD: ${fails ? fails + ' failing' : 'no FAIL rows'}`);
process.exit(Math.min(fails, 254));
