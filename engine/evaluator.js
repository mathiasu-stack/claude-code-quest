function checkCriterion(type, value, submission, context) {
  const lower = submission.toLowerCase();
  switch (type) {
    case 'keyword': {
      const keywords = Array.isArray(value) ? value : [value];
      return keywords.some(k => lower.includes(k.toLowerCase()));
    }
    case 'nonce': {
      // Compliance verification code: passes when the submission contains
      // the CURRENT per-test nonce (supplied by the caller via context),
      // case-insensitive. No stored nonce → cannot pass.
      const nonce = context?.nonce;
      return !!nonce && lower.includes(String(nonce).toLowerCase());
    }
    case 'part':
      // One file or reply that the run printed (`=== name ===` … `=== end ===`).
      return partOk(value, submission);
    case 'diff':
      // The game compares two printed files itself. value = { from, to, max }.
      return diffOk(value, submission);
    case 'regex': {
      try {
        return new RegExp(value, 'i').test(submission);
      } catch {
        return false;
      }
    }
    case 'length': {
      return submission.length >= Number(value);
    }
    case 'structure': {
      return checkStructure(value, submission);
    }
    case 'artifact': {
      // Capstone "Playbook" grading: the learner pastes a REAL Claude Code
      // artifact and we validate its SHAPE (frontmatter / parseable JSON /
      // invocation) — not keywords. Structural-only by design: it proves the
      // paste is a well-formed artifact of the right kind, not that a live
      // session produced it. value = { kind: 'skill'|'agent'|'command'|
      // 'claude-md'|'learnings'|'settings'|'hook'|'mcp'|'cron' }.
      return checkArtifact(value, submission, context);
    }
    default:
      return false;
  }
}

// Tolerant structural validation of a pasted Claude Code artifact. Verified
// against current Claude Code docs (v2.1.160+): SKILL.md/command need
// `---` frontmatter with a description; subagents need name+description;
// settings.json carries permissions(allow/ask/deny arrays) and/or a hooks
// object; .mcp.json has a top-level mcpServers object; headless = `claude -p`.
// Tolerant: find a `---` … `---` frontmatter block ANYWHERE in the paste (so a
// learner can wrap the file in explanation), not only at the very start.
function _frontmatterBody(s) {
  const m = s.match(/(?:^|\n)---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?([\s\S]*)$/);
  return m ? { fm: m[1], body: (m[2] || '').trim() } : null;
}
function _fmHasKey(fm, key) {
  return new RegExp('^\\s*' + key + '\\s*:\\s*\\S', 'mi').test(fm);
}
// Tolerant JSON extraction: whole-string parse, else a fenced ```json block,
// else the first balanced {…} object found in the paste.
function _extractJson(s) {
  try { return JSON.parse(s); } catch { /* try harder */ }
  const fence = s.match(/```(?:json)?\s*\r?\n([\s\S]*?)```/i);
  if (fence) { try { return JSON.parse(fence[1]); } catch { /* fall through */ } }
  const start = s.indexOf('{');
  if (start >= 0) {
    let depth = 0;
    for (let i = start; i < s.length; i++) {
      if (s[i] === '{') depth++;
      else if (s[i] === '}') { depth--; if (depth === 0) { try { return JSON.parse(s.slice(start, i + 1)); } catch { return null; } } }
    }
  }
  return null;
}
// Every balanced top-level {…} object in the paste that parses as JSON.
// String-aware, so braces inside JSON strings (e.g. a `result` containing
// code) don't break the scan. Lets a submission mix prose, a settings.json
// and a headless-run result.
function _allJsonObjects(s) {
  const out = [];
  for (let i = 0; i < s.length; i++) {
    if (s[i] !== '{') continue;
    let depth = 0, inStr = false, esc = false, end = -1;
    for (let k = i; k < s.length; k++) {
      const ch = s[k];
      if (inStr) {
        if (esc) esc = false;
        else if (ch === '\\') esc = true;
        else if (ch === '"') inStr = false;
        continue;
      }
      if (ch === '"') inStr = true;
      else if (ch === '{') depth++;
      else if (ch === '}') { depth--; if (depth === 0) { end = k; break; } }
    }
    // Never closed: usually output Claude Code folded ("… +99 lines"). The
    // real object may still follow, so keep looking.
    if (end < 0) continue;
    const raw = s.slice(i, end + 1);
    // Second try: text copied from a terminal can have line breaks inside strings.
    for (const text of [raw, raw.replace(/\r?\n[ \t]*/g, '')]) {
      try { out.push(JSON.parse(text)); i = end; break; } catch { /* not JSON; keep scanning inside */ }
    }
  }
  return out;
}

const _UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Is this object the result of a real `claude -p … --output-format json` run for
// THIS attempt? Returns null when it is, else a short reason (shown to the
// player in words by ui/test.js). Shape verified against Claude Code v2.1.355.
// A determined person can still write such an object by hand, so a pasted run is
// only ever "self-reported"; verified runs (POST /verify-run) are the real proof.
// context.trusted: the game made this run itself, so its numbers need no check.
function _runProblem(o, spec, context) {
  if (typeof o.result !== 'string' || o.is_error !== false) return 'error-run';
  const real = _UUID_RE.test(String(o.session_id || '')) && o.duration_ms > 0 && o.num_turns >= 1
    && typeof o.total_cost_usd === 'number' && o.usage?.output_tokens > 0
    && o.modelUsage && typeof o.modelUsage === 'object' && Object.keys(o.modelUsage).length > 0;
  if (!real) return 'incomplete';
  if (!context?.trusted && !_numbersFit(o)) return 'numbers';
  const nonce = context?.nonce;
  if (!nonce || !o.result.toLowerCase().includes(String(nonce).toLowerCase())) {
    return /KDQ-[0-9A-Z]{4}/i.test(o.result) ? 'old-code' : 'no-code';
  }
  // One run answers one test: usedSessions = { session_id: testId } of earlier passes.
  if (context?.usedSessions?.[o.session_id]) return 'reused';
  if (spec.modelIncludes && !Object.keys(o.modelUsage).some(m => m.toLowerCase().includes(String(spec.modelIncludes).toLowerCase()))) return 'wrong-model';
  if (spec.minSubagents && !(o.subagent_stats?.spawned >= spec.minSubagents)) return 'few-subagents';
  return null;
}

// Do the numbers in a pasted run belong together? Wide margins on purpose: an
// honest run must never fail here, whatever the model, plan or language.
function _numbersFit(o) {
  const u = o.usage, n = (x) => (typeof x === 'number' && x > 0 ? x : 0);
  // Claude Code always sends its own long instructions along (cached or not).
  if (n(u.input_tokens) + n(u.cache_creation_input_tokens) + n(u.cache_read_input_tokens) < 1000) return false;
  // Nobody writes 8 letters per token, or a thousand tokens per second.
  if (u.output_tokens < o.result.length / 8 || o.duration_ms < u.output_tokens) return false;
  const models = Object.values(o.modelUsage);
  if (!models.every(m => m && typeof m === 'object')) return false;
  if (models.reduce((s, m) => s + n(m.outputTokens), 0) < o.result.length / 8) return false;
  if (models.every(m => typeof m.costUSD === 'number')) {
    const sum = models.reduce((s, m) => s + m.costUSD, 0);
    if (Math.abs(sum - o.total_cost_usd) > 0.01 + 0.2 * Math.max(sum, o.total_cost_usd)) return false;
  }
  return !(o.subagent_stats?.spawned > 0 && o.num_turns < 2);   // starting one takes a turn
}

// Finds the run in a paste → { run } or { problem } (the most helpful reason).
function findRun(submission, spec = {}, context = {}) {
  const s = String(submission || '');
  const runs = _allJsonObjects(s).filter(o => o && typeof o === 'object' && o.type === 'result');
  const problems = [];
  for (const o of runs) {
    const problem = _runProblem(o, spec, context);
    if (!problem) return { run: o };
    problems.push(problem);
  }
  if (problems.length) return { problem: problems[problems.length - 1] };
  if (/\+\d+ lines|"type"\s*:\s*"result"|"session_id"/.test(s)) return { problem: 'cut-short' };
  return { problem: s.trim() ? 'no-run' : 'empty' };
}

// ── What the run printed, judged by the game ─────────────────────────────
// The run copies the learner's files (and what Claude made with them) between
// `=== name ===` and `=== end ===`. The rules below read those parts. Claude is
// never asked whether its own work is good (teaching review, beta cycle 6).
// save_server.py (_part, _rule_ok) and offline_server.ps1 (Get-Part, Test-Rule)
// hold the same three functions for the receipt; scripts/audit/evaluator.cjs compares.

// The heading of a part, in lower case; '' for `=== ===`; null for any other line.
function _partHead(line) {
  const m = /^[\s>*`#]*={3,}[ \t]*(.*?)[ \t]*={3,}[\s*`]*$/.exec(line);
  return m ? m[1].replace(/[`*]/g, '').trim().toLowerCase() : null;
}

// The text of one part, or null. '*' is everything Claude said.
function partText(text, name) {
  const lines = String(text || '').replace(/\r\n?/g, '\n').split('\n');
  const want = String(name).toLowerCase();
  if (want === '*') return lines.join('\n');
  const at = lines.findIndex(l => { const h = _partHead(l); return !!h && (h === want || h.endsWith('/' + want)); });
  if (at < 0) return null;
  const out = [];
  for (const l of lines.slice(at + 1)) {
    if (_partHead(l)) break;
    if (!/^\s*```[\w-]*\s*$/.test(l)) out.push(l);
  }
  const body = out.join('\n').trim();
  return /^\W*missing\W*$/i.test(body) ? null : body;
}

// value = { part, re?, not?, min?, minChars?, maxWords?, maxLines?, less?, kind? }
//   re, not   a pattern or a list: every `re` must be there, no `not` may be
//   min       how often each `re` must be there (default 1)
//   less      ['after', 'before']: the first number after one word is lower than after the other
//   kind      an artifact kind (checkArtifact), e.g. 'settings'
function partOk(v, text) {
  const s = partText(text, v.part);
  if (!s) return false;
  const hits = (re) => { try { return [...s.matchAll(new RegExp(re, 'gim'))].length; } catch { return -1; } };
  const list = (x) => (x === undefined ? [] : [].concat(x));
  if (list(v.re).some(re => hits(re) < (v.min || 1)) || list(v.not).some(re => hits(re) !== 0)) return false;
  if (v.minChars && s.length < Number(v.minChars)) return false;
  if (v.maxWords && s.split(/\s+/).length > Number(v.maxWords)) return false;
  if (v.maxLines && s.split('\n').length > Number(v.maxLines)) return false;
  if (v.kind && !checkArtifact({ kind: v.kind }, s)) return false;
  if (v.less) {
    const [a, b] = v.less.map(word => {
      const m = new RegExp(word + '[\\s\\S]{0,300}?(\\d[\\d.,]*)\\s*([km]?)\\s*(?:/|of\\b|tokens)', 'i').exec(s);
      if (!m) return NaN;
      const unit = { k: 1e3, m: 1e6 }[m[2].toLowerCase()];
      return unit ? parseFloat(m[1].replace(',', '.')) * unit : Number(m[1].replace(/[.,]/g, ''));
    });
    if (!(a < b)) return false;
  }
  return true;
}

// Between 1 and `max` lines went out, and between 1 and `max` came in.
function diffOk(v, text) {
  const [a, b] = [v.from, v.to].map(n => partText(text, n));
  if (!a || !b) return false;
  const lines = (s) => s.split('\n').map(l => l.trim()).filter(Boolean);
  const gone = (from, to) => { const left = lines(to); return lines(from).filter(l => { const i = left.indexOf(l); if (i >= 0) left.splice(i, 1); return i < 0; }).length; };
  const out = gone(a, b), into = gone(b, a);
  return out >= 1 && into >= 1 && out <= v.max && into <= v.max;
}

// ── Different details in every attempt ───────────────────────────────────
// test.slots = { name: [one value per version] }. The attempt's code picks the
// version, so the page, the local server and the grader agree without asking.
function variantOf(code, count) {
  return count > 1 ? [...String(code || '')].reduce((n, c) => n + c.charCodeAt(0), 0) % count : 0;
}
const variantCount = (test) => Math.max(1, ...Object.values(test?.slots || {}).map(v => v.length));

// A copy of the test with every {slot} filled in for this code. {nonce} stays.
function fillTest(test, code) {
  const v = variantOf(code, variantCount(test));
  const fill = (x) => typeof x === 'string'
    ? x.replace(/\{([a-zA-Z]\w*)\}/g, (all, k) => (test.slots?.[k] ? test.slots[k][v] : all))
    : Array.isArray(x) ? x.map(fill)
    : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, y]) => [k, k === 'slots' ? y : fill(y)])) : x;
  return fill(test);
}

function checkArtifact(spec, submission, context = {}) {
  const kind = (spec && spec.kind) || 'claude-md';
  const s = String(submission || '').trim();
  if (s.length < 15) return false;
  switch (kind) {
    case 'headless-run':
      return !!findRun(s, spec || {}, context).run;
    case 'skill':
    case 'command': {
      const fb = _frontmatterBody(s);
      return !!fb && (_fmHasKey(fb.fm, 'description') || _fmHasKey(fb.fm, 'name')) && fb.body.length > 10;
    }
    case 'agent': {
      const fb = _frontmatterBody(s);
      return !!fb && _fmHasKey(fb.fm, 'name') && _fmHasKey(fb.fm, 'description') && fb.body.length > 10;
    }
    case 'settings': {
      const j = _extractJson(s);
      if (!j || typeof j !== 'object') return false;
      const permsOk = j.permissions && ['allow', 'ask', 'deny'].some(k => Array.isArray(j.permissions[k]));
      const hooksOk = j.hooks && typeof j.hooks === 'object' && Object.keys(j.hooks).length > 0;
      return !!(permsOk || hooksOk);
    }
    case 'hook': {
      const j = _extractJson(s);
      return !!(j && j.hooks && typeof j.hooks === 'object' && Object.keys(j.hooks).length > 0);
    }
    case 'mcp': {
      const j = _extractJson(s);
      return !!(j && j.mcpServers && typeof j.mcpServers === 'object' && Object.keys(j.mcpServers).length > 0);
    }
    case 'cron':
      // a `claude -p/--print` headless invocation OR a 5–6 field cron line.
      return /\bclaude\s+(-p|--print)\b/.test(s) || /(^|\n)\s*([0-9*/,\-]+\s+){4,5}\S/.test(s);
    case 'learnings':
      // a markdown doc with at least a header or a list, plus real content.
      return (/^#{1,6}\s/m.test(s) || /^\s*[-*]\s/m.test(s)) && s.length > 30;
    case 'product': {
      // Capstone (ch17 + Product Lab) composite: the learner pastes a real
      // multi-part "build kit", not one artifact. We count DISTINCT real
      // shapes present and require at least three, plus a non-trivial length.
      // Structural-only by design (proves it's an assembled kit of the right
      // shapes, not that the product runs). Reuses every shape detector above.
      if (s.length < 150) return false;
      const j = _extractJson(s);
      const jsonConfig = !!(j && typeof j === 'object' && (
        (j.permissions && ['allow', 'ask', 'deny'].some(k => Array.isArray(j.permissions[k]))) ||
        (j.hooks && typeof j.hooks === 'object' && Object.keys(j.hooks).length > 0) ||
        (j.mcpServers && typeof j.mcpServers === 'object' && Object.keys(j.mcpServers).length > 0)
      ));
      const shapes = [
        !!_frontmatterBody(s),                                   // a skill/subagent/command
        jsonConfig,                                              // settings/hooks/mcp JSON
        /\bclaude\s+(-p|--print)\b/.test(s) || /(^|\n)\s*([0-9*/,\-]+\s+){4,5}\S/.test(s), // schedule
        /^#{1,6}\s/m.test(s) || /^\s*[-*]\s/m.test(s),           // a markdown doc / README / learnings
        /^\s*\d+[.)]/m.test(s),                                  // a numbered orchestration/build plan
      ];
      return shapes.filter(Boolean).length >= 3;
    }
    case 'claude-md':
    default:
      // CLAUDE.md piece: markdown structure (header / list / a key: convention
      // line) so it's a real doc fragment, not one loose sentence.
      // A chapter that asks for a named section (`# My Playbook`, `## Models`…)
      // needs that heading: the answer's own `## Setup` / `## Prompt` markers
      // used to earn the Playbook points (playtest, 2026-12-22).
      if (spec && spec.heading) {
        const h = String(spec.heading).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return new RegExp('^\\s*#{1,6}\\s+.*' + h, 'im').test(s);
      }
      if (spec && spec.list) return /^#{1,6}\s/m.test(s) && /^\s*[-*]\s/m.test(s);
      return /^#{1,6}\s/m.test(s) || /^\s*[-*]\s/m.test(s) || /^\s*[\w .'-]+:\s*\S/m.test(s) || s.length > 60;
  }
}

function checkStructure(name, submission) {
  switch (name) {
    case 'numbered-steps':
      return /^\s*\d+[.)]/m.test(submission);
    case 'question-mark':
      return submission.includes('?');
    case 'code-block':
      return submission.includes('`') || submission.includes('```');
    default:
      return false;
  }
}

function evaluate(submission, criteria, minLength, passThreshold, context = {}) {
  const trimmed = submission.trim();

  if (trimmed.length < minLength) {
    return {
      passed: false,
      score: 0,
      tooShort: true,
      criteriaResults: criteria.map(c => ({
        description: c.description,
        improvement: c.improvement,
        passed: false,
        weight: c.weight,
      })),
    };
  }

  // A test with evidence is graded on what the real run printed, never on
  // words typed around it. No valid run → there is nothing to grade.
  const evidence = criteria.find(c => c.type === 'evidence');
  const found = evidence ? findRun(trimmed, evidence.value, context) : null;
  const graded = found ? (found.run?.result || '') : trimmed;

  let totalWeight = 0;
  let earnedWeight = 0;

  let missingRequired = false;
  const criteriaResults = criteria.map(c => {
    const passed = c.type === 'evidence' ? !!found.run : checkCriterion(c.type, c.value, graded, context);
    // Every rule is a must: a pass means the whole piece of work is there.
    const required = !!c.required || c.type === 'part' || c.type === 'diff';
    // The part was not in the output at all: say so, that is another problem than a wrong one.
    const names = c.type === 'part' ? [c.value.part] : c.type === 'diff' ? [c.value.from, c.value.to] : [];
    const absent = found?.run ? names.filter(n => partText(graded, n) === null) : [];
    totalWeight += c.weight;
    if (passed) earnedWeight += c.weight;
    if (required && !passed) missingRequired = true;
    return { description: c.description, improvement: c.improvement, passed, weight: c.weight, required, absent };
  });

  const score = totalWeight === 0 ? 100 : Math.round((earnedWeight / totalWeight) * 100);
  // A `required` criterion gates the pass regardless of score.
  const passed = score >= passThreshold && !missingRequired;

  return { passed, score, tooShort: false, missingRequired, criteriaResults, run: found?.run || null, problem: found?.problem || null };
}

// ── MCQ evaluation (theoretical test track) ─────────────────────────────
// Drawn-test inputs: caller passes the SAME `drawnQuestions` array that was
// used to render the form, plus `attempt` — a per-question array of the
// ORIGINAL option indexes the player selected (single-answer: length 1,
// multi: 0..n). Display-order shuffling happens in ui/test.js; this stays
// position-neutral so a question can be regraded later without re-shuffling.
//
// A question counts as "fully correct" only when the selected set EXACTLY
// matches correctIndexes (no extras, no misses). Partial credit is not
// awarded — the pool is short and the threshold (80%) already permits one
// miss out of six. Score = (questionsCorrect / questionsAsked) * 100, then
// passed = score >= (test.passThreshold ?? 80).
function evaluateMcq(attempt, theoreticalTest, drawnQuestions) {
  const questions = Array.isArray(drawnQuestions) ? drawnQuestions : [];
  const responses = Array.isArray(attempt) ? attempt : [];
  const threshold = Number(theoreticalTest?.passThreshold ?? 80);

  let correctCount = 0;
  const perQuestion = questions.map((q, i) => {
    const expected = Array.isArray(q.correctIndexes) ? q.correctIndexes.slice().sort((a, b) => a - b) : [];
    const raw = responses[i];
    const got = Array.isArray(raw) ? raw.slice().sort((a, b) => a - b) : [];
    const correct = expected.length === got.length && expected.every((v, k) => v === got[k]);
    if (correct) correctCount++;
    return {
      questionId: q.id,
      prompt: q.prompt,
      type: q.type,
      correct,
      selected: got,
      expected,
      explanation: q.explanation || '',
    };
  });

  const total = questions.length;
  const score = total === 0 ? 0 : Math.round((correctCount / total) * 100);
  const passed = total > 0 && score >= threshold;
  return { passed, score, correctCount, total, perQuestion };
}

window.Evaluator = { evaluate, evaluateMcq, checkArtifact, findRun, partText, variantOf, variantCount, fillTest };
