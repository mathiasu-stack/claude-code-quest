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
    case 'check':
      // Claude looked at the player's folder and answered check number `value`.
      return !!_checkAnswer(submission, value)?.yes;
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

// "CHECK 2: YES. reason" → { yes, reason }. Tolerates bold, dashes and dots.
// If Claude answered a check twice, one NO is enough to fail it.
function _checkAnswer(text, n) {
  // After YES or NO only the separator goes: the reason may start with a name
  // such as `.mcp.json` or .claude/settings.json, and must keep its first characters.
  const gap = '(?:[ \\t,:;)*_\\u2013\\u2014]|\\.(?![A-Za-z])|-+(?![\\w-]))*';
  const re = new RegExp('CHECK\\W*' + Number(n) + '\\b[^A-Za-z0-9\\n]*(YES|NO)\\b' + gap + '([^\\n]*)', 'gi');
  const all = [...String(text || '').matchAll(re)];
  if (!all.length) return null;
  const no = all.find(m => m[1].toUpperCase() === 'NO');
  return { yes: !no, reason: (no || all[0])[2].trim() };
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

  // A test with evidence is graded on what Claude said in the real run, never on
  // words typed around it. No valid run → there is nothing to grade.
  const evidence = criteria.find(c => c.type === 'evidence');
  const found = evidence ? findRun(trimmed, evidence.value, context) : null;
  const graded = found ? (found.run?.result || '') : trimmed;

  let totalWeight = 0;
  let earnedWeight = 0;

  let missingRequired = false;
  const criteriaResults = criteria.map(c => {
    const passed = c.type === 'evidence' ? !!found.run : checkCriterion(c.type, c.value, graded, context);
    // Every check is a must: a pass means Claude found all of it.
    const required = !!c.required || c.type === 'check';
    const note = c.type === 'check' ? _checkAnswer(graded, c.value)?.reason : '';
    totalWeight += c.weight;
    if (passed) earnedWeight += c.weight;
    if (required && !passed) missingRequired = true;
    return { description: c.description, improvement: c.improvement, passed, weight: c.weight, required, note };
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

window.Evaluator = { evaluate, evaluateMcq, checkArtifact, findRun };
