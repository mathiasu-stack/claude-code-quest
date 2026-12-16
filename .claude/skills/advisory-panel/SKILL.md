---
name: advisory-panel
description: Run the standing CCQ advisory panel (5 specialists + lead) over a question or pasted work-in-progress, returning three genuinely distinct, fully-explored options. Use when the user says "run it past the panel", "advisory panel", "ask the panel", "pressure-test this", or pastes CCQ work for a panel review.
---

# Advisory Panel — orchestration

A standing panel that pressure-tests Claude Code Quest with FRICTION → CHOICE: the specialists must genuinely disagree, and the result is **three distinct strategic options**, not one answer. Subagents can't dispatch subagents, so the **main session orchestrates**.

## Roster (project agents in `.claude/agents/`)
- `ccq-instructional-designer` — builds-vs-covers, prerequisite order, observable outcomes
- `ccq-claude-code-practitioner` — technical accuracy/authenticity (loud about thin/synthetic confidence)
- `ccq-narrative-designer` — engagement, Maya Kedash spine, will-they-keep-playing
- `ccq-technical-artist` — visual coherence, procedural↔Meshy seam, pipeline debt
- `ccq-qa-playtest-lead` — the real user not in the room; testability gap; "needs real playtesting"
- `ccq-panel-lead` — runs Challenge + Three Options over the five reads

## Flow
1. **Scope.** Default = all five specialists. If the user named a subset, use only those (lead still runs).
2. **PHASE 1 — DELIBERATE.** Dispatch the chosen specialists **in parallel** (one message, multiple Agent calls). Give each: the user's exact question/WIP + concrete CCQ context (point them at real files/chapters/NPCs to inspect; they have Read/Grep). Tell each to answer ONLY in its lane, push back, and flag low confidence.
3. **Self-check the reads.** If the specialists came back **basically agreeing**, they failed the brief — re-dispatch the agreeable ones with: "You converged too easily; you share one model's training. Find where you genuinely disagree with the others and with the premise; sharpen until you clash." Repeat until there's real friction.
4. **PHASE 2 + 3 — CHALLENGE + THREE OPTIONS.** Invoke `ccq-panel-lead` with the question + all specialist perspectives pasted in. It produces the Challenge section and three options with real per-option panel reactions.
5. **Self-check the options.** If two of the three options are **the same idea with cosmetic differences**, the lead failed — send it back: "Options X and Y are not distinct strategic forks; rework so the three optimize for genuinely different things and accept different sacrifices." Repeat until they truly diverge.
6. **Relay** the lead's full output (Phase 2 + the three fully-developed options + tradeoff axis + recommendation + the values-call for the owner). Relay faithfully — do not flatten the friction or pre-pick for the user.

## Rules
- **Do NOT execute anything.** The panel returns decisions/options. Anything that becomes Claude Code work is a SEPARATE plan-mode task to approve later.
- Keep every agent strictly in-lane and CCQ-specific; cut generic advice.
- Preserve disagreement — surface conflicts, don't average them.
