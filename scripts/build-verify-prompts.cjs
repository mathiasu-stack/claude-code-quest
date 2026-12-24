#!/usr/bin/env node
// build-verify-prompts.cjs: writes data/verify_prompts.json from the hands-on
// tests in data/curriculum*.js and the warm-up in ui/test.js. Run it after every
// change to a test's command, slots or rules; scripts/audit/evaluator.cjs (5.6)
// fails while the two differ.
//
// The local servers (save_server.py, offline_server.ps1) read the file: the
// prompt and flags to run, the slots that vary per code, and the pattern rules
// a run must meet before they sign a receipt. Rules only the page can judge
// (`diff`, `kind`, `less`) are left out here.

const fs = require('fs');
const path = require('path');
const { REPO, loadCurriculum } = require('./audit/lib/extract.cjs');

const SERVER_KEYS = ['part', 're', 'not', 'min', 'minChars', 'maxWords', 'maxLines'];

function serverTest(test) {
  const m = String(test.evidence?.prompt).match(/^claude -p "([^"]+)"((?: --?[\w-]+(?: \w+)?)*) --output-format json$/);
  if (!m) throw new Error(`${test.id}: the command is not claude -p "…" --output-format json`);
  const rules = test.criteria.filter(c => c.type === 'part').map(c => Object.fromEntries(SERVER_KEYS.filter(k => c.value[k] !== undefined)
    .map(k => [k, k === 're' || k === 'not' ? [].concat(c.value[k]) : c.value[k]])));
  return { prompt: m[1], flags: m[2].trim() ? m[2].trim().split(' ') : [], rules, ...(test.slots ? { slots: test.slots } : {}),
    ...(test.evidence.minSubagents ? { minSubagents: test.evidence.minSubagents } : {}) };
}

function build() {
  const w = { addEventListener() {} };
  new Function('window', fs.readFileSync(path.join(REPO, 'ui/test.js'), 'utf8'))(w);
  const all = [w.TestView.WARM_UP, ...loadCurriculum().map(c => c.practicalTest).filter(Boolean)];
  return JSON.stringify({
    about: 'Made by scripts/build-verify-prompts.cjs from data/curriculum*.js. Do not edit by hand. Fixed prompts for POST /verify-run (save_server.py, offline_server.ps1): the browser only sends a test id and a code, never a prompt.',
    tests: Object.fromEntries(all.map(t => [t.id, serverTest(t)])),
  }, null, 2) + '\n';
}

module.exports = { build, FILE: path.join(REPO, 'data/verify_prompts.json') };
if (require.main === module) { fs.writeFileSync(module.exports.FILE, build()); console.log('wrote data/verify_prompts.json'); }
