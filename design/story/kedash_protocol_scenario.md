# THE KEDASH PROTOCOL — Full Scenario Document

**Project:** Claude Code Quest — narrative layer
**Status:** Greenlit pitch → master scenario reference (v1.0)
**Owner:** Narrative design
**Scope rule:** This document changes COPY and adds STAGED MOMENTS only. Every lesson, every
practical-test criterion, every XP value, every unlock gate stays mechanically identical.
The conspiracy is a coat of paint over a training program that genuinely works — because in
fiction, the conspiracy NEEDS the training to work.

---

> **Canon since beta cycle 3 (2026-12-24): §8 and §9 win.** §8 holds the decisions (who is real,
> the six predecessors, what the job is, two endings, who reveals what). §9 is the master copy of
> every scene. Where §1 to §7 disagree with them, §1 to §7 are history. The scene scripts in §3, §4
> and §5 are superseded.

## 0. GROUND TRUTH — how this doc maps to the real game

The dashboard shows 17 chapters in **play order** (the 17th is `ch17`, Build Your First Product; `ch16` is optional), which differs from internal chapter IDs.
All "Chapter N" references below are PLAY ORDER. Implementation IDs are always given.

| Play # | Curriculum ID | Title | Test sender (mentor of record) | Floor |
|---|---|---|---|---|
| 1 | `ch01` | Onboarding | Maya Kedash (CEO, Slack) / 3D assessor: Sarah Chen | 1 |
| 2 | `ch05` | Effective Prompting | Jordan Kim (Head of Customer Support) | 1 |
| 3 | `ch06` | Working with Files | Dele Okafor (Knowledge Base Manager) | 1 |
| 4 | `ch12` | Plan Mode | Jordan Kim | 1 |
| 5 | `ch11` | Slash Commands & Workflow | Nadia Patel (Support Ops Lead) | 2 |
| 6 | `ch03` | CLAUDE.md & Context Management | Nadia Patel | 2 |
| 7 | `ch02` | Business Brain | Dr. Elena Vasquez (Chief Strategist) | 2 |
| 8 | `ch04` | The Memory Framework | Dele Okafor | 2 |
| 9 | `ch07` | Token Efficiency & Sessions | Marcus Webb (IT Setup Lead) | 3 |
| 10 | `ch08` | Skills: Foundations | Alex Rivera (Senior Support Agent) | 3 |
| 11 | `ch09` | Skills: Methodology | Alex Rivera | 3 |
| 12 | `ch10` | Choosing Your Model | Dr. Priya Engelhardt (Head of AI Operations) | 3 |
| 13 | `ch13` | MCP Servers & Integrations | Marcus Webb | 4 |
| 14 | `ch14` | Subagents & Delegation | Sam Okoye (Engineering Team Lead) | 4 |
| 15 | `ch15` | Settings, Permissions & Hooks | Rena Voss (Platform Engineer, InfoSec) | 4 |
| 16 | `ch16` | Claude Code on NAS | Marcus Webb (Jira KEDASH-CX-99) | 4 |

Hand-built 3D NPCs (Chapter 1 floor): Linda Park, Marcus Webb, Aisha Mehta, Kenji Tanaka,
Diana Foley, Sarah Chen (assessor), Ines (flavor). Chapter 7 / `ch02` Knowledge Library:
Dr. Elena Vasquez, Raj Patel, Mei Chen, Noor Ali (assessor). All other mentors are
generated NPCs, three of which already carry named-persona overrides in
`data/npc_overrides.js` (`auto-ch10-l01` → Dr. Priya Engelhardt, `auto-ch14-l01` →
Sam Okoye, `auto-ch15-l01` → Rena Voss).

Act structure = the four floors:
- **ACT I — "ORIENTATION"** (Floor 1, Chapters 1–4)
- **ACT II — "ACCESS"** (Floor 2, Chapters 5–8) → ends in **TWIST 1** (Ines)
- **ACT III — "THE PROGRAM"** (Floor 3, Chapters 9–12) → ends in **TWIST 2** (predecessor files)
- **ACT IV — "THE OPERATOR"** (Floor 4, Chapters 13–16) → ends in **THE FINALE** (Maya)

---

## 1. STORY BIBLE

### 1.1 Premise

Kedash Corp looks like a thriving mid-size B2B SaaS company. It is not. Three years ago,
founder-CEO **Maya Kedash** finished automating her own company so completely — context
files, skills, hooks, scheduled agents, a NAS humming in a room nobody enters — that the
org chart collapsed into a single node: her. Revenue kept flowing. Customers kept getting
answers. And Maya became the single point of failure for everything she had built.

She cannot hire normally; a normal hire would need years to absorb what lives in her head
and her config files. So she built **The Kedash Protocol**: a seventeen-chapter training
gauntlet, staffed by seven loyal employees, real trainers on a contract (each knows one lesson)
and a few paid actors who walk around, that
takes one candidate per cycle and teaches them — sincerely, rigorously, with no tricks in
the material itself — everything an operator-successor must know. Context. Memory.
Token discipline. Skills. Model economics. Delegation. Permissions. Guardrails.

The curriculum is not a metaphor for the conspiracy. The curriculum IS the conspiracy.
Every lesson is one line of Maya's trust checklist.

Six candidates came before the player. None made it past Floor 4. The player is Cycle 07.

### 1.2 Logline

> The training program is real — but it isn't training you for the job you were hired
> for, and the CEO hasn't been seen in person for three years.

### 1.3 Themes

1. **Delegation is an act of trust, and trust is a skill.** Maya automated everything and
   delegated nothing. The whole game is her learning to hand over the keys — one
   permission rule at a time.
2. **Documentation as inheritance.** CLAUDE.md, business brains, skills, learnings.md —
   the player is literally being taught to read a vanished person's mind from her files.
3. **The corporate uncanny.** An office that performs being an office. Ceremonies that
   clap on cue. A child in the lobby who is the only honest thing in the building.
4. **Competence as kindness.** The story's emotional payoff is not "you exposed the
   conspiracy" — it's "you became someone she could finally trust."

### 1.4 Tone rules (dark vs. playful)

The reference points are *Severance* and *Control*: dry, deadpan, fluorescent-lit unease —
but Claude Code Quest is at heart a warm, funny training game, and the story must never
fight that. Concretely:

- **DO**: small wrongnesses, polite menace, corporate euphemism ("the previous cohort
  transitioned out"), jokes that are also clues, sincerity at the core.
- **DO**: let every dark beat resolve toward warmth. The conspiracy's secret is not malice;
  it's an exhausted founder's hope.
- **DON'T**: horror imagery, threats of harm, implied violence to predecessors. The six
  previous candidates *failed and were paid out*; nobody got hurt. The scariest thing in
  this story is an empty office and an unread inbox.
- **DON'T**: make Ines creepy. She is the comic relief AND the moral compass. Her scenes
  are funny first, revelatory second.
- **DON'T**: cynicism about the player. Every named NPC, even the gatekeepers, wants the
  player to succeed. The tension is "will you be trusted," never "are you being used up."

### 1.5 The Educational Integrity Rule (non-negotiable)

**The conspiracy wants the player well-trained, so the lessons are always sincere.**

- No scripted line may cast doubt on the accuracy of the Claude Code material. Mentors
  never lie about the curriculum. Anomalies live AROUND the lessons (names, dates,
  staffing, props), never INSIDE the technical content.
- Test criteria, pass thresholds, and lesson bodies are untouched. Story additions to
  test scenarios are appended framing sentences only (specified per chapter in §3) and
  must not introduce words that could confuse keyword evaluation of the SUBMISSION
  (evaluation reads the player's reply, not the scenario, so this is safe — but keep
  additions short anyway).
- If a story beat and a lesson ever conflict, the lesson wins and the beat is rewritten.

### 1.6 Spoiler-safety ladder (what the player may learn when)

Every line of dialogue, ambient bark, plaque text, and collectible is assigned a tier.
A line may only surface when the player's progress flag meets its tier. Ambient lines
must additionally be **reread-safe**: innocuous on first hearing at their tier, richer —
never contradictory — when reheard after later reveals.

| Tier | Unlock condition (progress flag) | Player may now learn… |
|---|---|---|
| T0 | always | The office is slightly odd. The CEO is "very busy." Nothing is confirmed. |
| T1 | `ch01-test` passed | There was a "last one." Mentors are aware of cycles. Don't mention it. |
| T2 | Floor 1 cleared (`ch12-test` passed) | The tests are watched by someone above the mentors. Marcus drops side-channel hints. |
| T3 | Floor 2 cleared (`ch04-test` passed) → **TWIST 1** | The background staff are staged actors on a six-line loop. Seven people really work at Kedash; the teachers are real trainers on a contract. |
| T4 | `ch09-test` passed | The training is "The Program." There is exactly one candidate per cycle. |
| T5 | `ch10-test` passed → **TWIST 2** | The vanished CEO is selecting an operator-successor. The predecessors' names are in the player's own project files. |
| T6 | `ch15-test` passed | Maya is alive, on-site, and has been watching through the building itself. Floor 4 was always her infrastructure. |
| T7 | `ch17-test` passed → **FINALE**, player said yes (after a no the tier stays T6 and `finaleNo` is seen) | Everything: Maya in person, Ines's identity, the curriculum as trust checklist, the VP of AI offer. |

Hard rules:
- Ines never states anything above the player's tier; she gestures at it. Her T3 reveal is
  the loop, NOT her identity (that is T7).
- The words "Maya is alive" or "successor" never appear before T4; "daughter" never before T7.
- The promotion-ceremony actors stay in character until T7. The finale ceremony is the
  first and only time they drop the mask.

---

## 2. MAIN CAST

Format: **true role · want · secret · arc · existing function preserved how**.

### Maya Kedash — CEO (portrait on the reception wall; in person only in the finale)
- **True role:** Founder who automated herself into a corner; architect of The Protocol.
- **Want:** To hand the company to someone she can trust with `--dangerously-skip-permissions`
  levels of access — and to stop being the only person who knows where everything is.
- **Secret:** She has watched every cycle through the building's cameras and the portrait
  wall feed. She wrote every test scenario herself, including the ones "from" other people.
  (Canon detail already in the game: the Chapter 1 test Slack is literally from
  "Maya Kedash, CEO." Nobody in-fiction finds this strange. That's the first clue.)
- **Arc:** Absent voice → suspected ghost → revealed watcher → exhausted human being who
  asks for help. Her finale scene reframes the entire curriculum as her trust checklist.
- **Preserved function:** The `ch01-test` Slack sender; the CEO portrait (built by
  `buildCeoPortrait`, plaque "Maya Kedash — CEO"); the completion hearts easter egg —
  retroactively recontextualized as relief and welcome, not romance (§6.3).

### Ines — "Visitor, age 9" (lobby, Floor 1)
- **True role:** Maya's daughter. The one person in the building under no script, planted
  (and self-appointed) as the honest observer. Her cover story — "my dad works on the
  third floor, he said I have to wait until his big meeting is done" — was written by Maya;
  the joke Ines tells herself is that the big meeting has lasted three years.
- **Want:** For her mother to come downstairs. Failing that, for ONE grown-up in this
  building to notice what she noticed years ago.
- **Secret:** She has counted everything. Six conversations on a loop. Six candidates
  before this one. She greets every arrival with "Are you a real engineer?" because real
  people answer it differently than actors do.
- **Arc:** Flavor NPC → first truth-teller (TWIST 1) → quiet ally → revealed family in the
  finale → delivers the closing line of the game to the next arrival.
- **Preserved function:** Same lobby spawn, same `kind: 'flavor'`, same opening intro line
  verbatim at T0. Her dialogue gains act-gated states (§3, §4.1, §5).

### Marcus Webb — IT Setup Lead (Floor 1 hand-built NPC; sender of three tests)
- **True role:** The inside man. One of the seven real employees. Maintains the actual
  infrastructure — including Maya's NAS — and has decided, without authorization, that
  Cycle 07 deserves a fighting chance.
- **Want:** For a cycle to finally succeed so he can stop being the only sysadmin of a
  haunted company.
- **Secret:** He keeps fragments of Maya's own `learnings.md` and leaks them to the player.
  He also quietly fixed what broke Cycles 03 and 04 (token burn, permissions disaster).
- **Arc:** Friendly IT guy → side-channel hinter (Act II–III) → open co-conspirator (Act IV)
  → the one who tells the player about the elevator button that "isn't on the panel."
- **Preserved function:** Teaches `ch01-l02` in 3D; sends `ch07-test`, `ch13-test`,
  `ch16-test` exactly as written, plus appended framing lines (§3).

### Linda Park — HR Director (Floor 1, first NPC the player meets)
- **True role:** Loyalist gatekeeper, torn by conscience. She runs candidate logistics:
  badges, paperwork, cover stories, actor scheduling. She printed the player's badge
  before they accepted the offer because Maya's model said they would accept.
- **Want:** To protect Maya — and increasingly, to protect the candidates from the
  loneliness of the process. She remembers all six predecessors by name.
- **Secret:** She has a drawer of six unmailed "we regret to inform you" letters she was
  never asked to send, because Maya could never decide what the kind version would say.
- **Arc:** Warm-but-scripted HR welcome → small cracks ("I'm told I'm very good at
  seeming") → quiet confessor in Act IV → openly weeping at the finale ceremony.
- **Preserved function:** Teaches `ch01-l01` verbatim; her conspiracy beats are ADDED
  lines after the lesson content, gated by tier.

### Sarah Chen — Engineering Manager (Floor 1 assessor)
- **True role:** The recruiter. She scouted all seven cycles. Hers is the first crack in
  the wall: "You did better than the last one. Don't mention this."
- **Want:** Redemption. She picked Cycles 01–06 and watched each fail at a different
  chapter of the checklist. She picked the player too.
- **Secret:** She argued with Maya (over Slack; everyone argues with Maya over Slack)
  that the Protocol should be honest from day one. She lost. She complies. Mostly.
- **Arc:** Crisp assessor → guilty mentor → in the finale, the first to applaud — and the
  one who tells the player "For what it's worth: I'd have just told you. Welcome anyway."
- **Preserved function:** Runs `ch01-test` in 3D exactly as now; her T1 line is appended
  to her existing post-pass `nextHint` flow.

### Jordan Kim — Head of Customer Support (tests 2 & 4)
- **True role:** Real employee #2. Runs the "support team" that is, in truth, Maya's
  automation plus whichever candidate is in training. Her tickets are real customer
  traffic — Kedash does have customers; it just barely has staff.
- **Want:** A colleague. Any colleague. Her warmth in the test scenarios is not acting.
- **Secret:** Half the "most-asked questions" she assigns are questions Maya asked her to
  assign — they are the exact replies Maya needs refreshed in production.
- **Arc:** Cheerful taskmaster → the person who makes the fiction feel like a real job →
  Act IV: admits the team channel has had two members for three years.
- **Preserved function:** `ch05-test` and `ch12-test` senders, scenarios untouched.

### Dr. Elena Vasquez — Chief Strategist (Knowledge Library, Chapter 7)
- **True role:** Trainer on a contract (§8), a retired strategy consultant who
  took the gig for the library. She believes in the material she teaches (it's real), but
  her biography is wardrobe. "Doctor, technically" is a line she insisted on keeping
  because it's technically true: she has a doctorate. In musicology.
- **Want:** To teach one student who comes back after the program ends.
- **Secret:** She has taught the Business Brain chapter seven times and once, in Cycle 04,
  slipped and called the candidate by the previous candidate's name. It's now in her
  performance: she does it on purpose, as a private flare to anyone paying attention.
- **Arc:** Grand-dame mentor → the "glitch" (calls the player **"Dana—"**, then corrects) →
  post-T3, openly fond: "You noticed. Good. Noticing is the whole curriculum, kid."
- **Preserved function:** All four library NPCs (Elena, Raj, Mei, Noor) keep their lessons
  and the `ch02-test` flow; the glitch is one added line in her intro at T2+.

### Dr. Priya Engelhardt — Head of AI Operations (Floor 3, `auto-ch10-l01` override)
- **True role:** Real employee #3, and the Protocol's chief examiner. The first person
  authorized to tell the player the truth — and she does it on her own schedule, in her
  own way: through model economics.
- **Want:** A successor who is *boring* about cost. "Heroics are a failure of planning."
- **Secret:** She designed the cycle-failure taxonomy (the six Cycle Reports, §6.2). Each
  predecessor's failure is now a unit in the curriculum. The course is literally made of
  other people's mistakes.
- **Arc:** Severe examiner → truth-teller (T4: *"She needs someone who knows when to use
  Opus and when to use Haiku."*) → hands the player the thread that unravels TWIST 2.
- **Preserved function:** Mentor persona for `ch10` lessons; `ch10-test` sender, untouched.

### Sam Okoye — Engineering Team Lead (Floor 4, `auto-ch14-l01` override)
- **True role:** Real employee #4. Runs the dispatch board — which, before the company
  hollowed out, ran a 40-person engineering org. He kept the board. It's mostly empty.
- **Want:** To see the TODO column full again.
- **Secret:** "If you spawn parallel subagents that secretly depend on each other, I will
  know" — he knows because hidden dependencies are exactly how Kedash Corp failed: every
  team secretly depended on Maya.
- **Arc:** Wry foreman → delivers the story's thesis in `ch14`: delegation is the thing
  Maya never learned, and the thing the player must demonstrate.
- **Preserved function:** `ch14` mentor + test sender, untouched.

### Rena Voss — Platform Engineer, InfoSec (Floor 4, `auto-ch15-l01` override)
- **True role:** Real employee #5. The final gatekeeper. (No relation to Elena — a fact
  she is extremely tired of clarifying, and a running gag: the building's casting director
  had a surname budget.) Her chapter is the trial of trust: allow / ask / deny, made flesh.
- **Want:** To never again watch a candidate fail the way Cycle 04 failed (ran a destructive
  command in bypass mode on a staging clone; the post-mortem is Cycle Report 04).
- **Secret:** She holds the only other key to Floor M. She has never used it. "If she
  wanted visitors, she'd change the permissions."
- **Arc:** Cold auditor → the examiner whose passing grade IS the plot point: when the
  player's `ch15-test` passes, Rena — not Marcus — flags the player as "trusted" in the
  building's own settings file. That's what unlocks the finale chain.
- **Preserved function:** `ch15` mentor + test sender, untouched.

### Supporting cast (function preserved, light story duties)

| NPC | Reality | Story duty |
|---|---|---|
| Aisha Mehta (ch01-l03) | Actor | Friendly; one T2 line about "the last person who sat here." |
| Kenji Tanaka (ch01-l04) | Actor | Floor 1 micro-glitch: "You walk like the last— like a natural." |
| Diana Foley (ch01-l05) | Actor | Her "this training has a shelf life" lesson doubles as cycle foreshadowing — zero text changes needed; it's already perfect. |
| Raj Patel / Mei Chen / Noor Ali (ch02) | Actors | Library color; Noor gets one T3 line. |
| Nadia Patel (ch11/ch03 tests) | Email-only persona | Her emails are written by Maya (clue: identical sign-off idiom to Maya's ch01 Slack). Never appears in 3D — that's the clue. |
| Dele Okafor (ch06/ch04 tests) | Email/Jira-only persona | Same: Maya-authored. His Jira tickets carry the predecessor reporter names (§6.2). |
| Alex Rivera (ch08/ch09 tests) | Slack-only persona | The most blatant ghost: "Senior Support Agent" on a support team of two. Marcus confirms at T4: "There is no Alex. There's a very good prompt named Alex." |
| Background/procedural NPCs | Paid actors | The six-line loop, per act (§6.1). |
| CEO wall portrait | Maya's eyes on the floor | Behavior notes §6.3. |

---

## 3. CHAPTER-BY-CHAPTER BEAT SHEET

Per chapter: **Surface beat** (the sincere training story) · **Conspiracy beat** (clue/anomaly,
with tier) · **Scripted lines** (paste-ready) · **Test framing addition** (append-only copy;
criteria untouched) · **Environment beat** (3D office).

> Implementation note: hand-built NPC lines go into their `intro`/`nextHint` flow as
> tier-gated additions. Generated-mentor lines require the dialogue-override channel
> (ASK-D1 in §7). Test framing additions are appended sentences in the `scenario` string —
> the evaluator only reads the player's submission, so they are mechanically inert.

---

### CHAPTER 1 — Onboarding (`ch01`, Floor 1)

**Surface beat.** Day one. Linda walks you through what Claude Code is; Marcus installs it;
Aisha runs your first session; Kenji tours the interface; Diana explains the shelf life;
Sarah Chen runs the practical. The CEO herself Slacks you your first task. Flattering!

**Conspiracy beat (T0→T1).** Wrong in small ways. Your badge already exists — laminated,
warm from the printer, dated last Tuesday. Linda greets you by name before you give it.
The CEO who "is just very busy" messages you personally within the hour. End of chapter:
Sarah's crack in the wall.

**Scripted lines.**
- Linda (added after her existing intro, T0):
  > "Your badge is ready — here. Oh, don't look so surprised. We print them when we're
  > *confident*." *(beat)* "HR joke. We're famous for them."
- Linda, if the player re-talks to her (T0):
  > "Did I know your name before you said it? I'm HR, sweetheart. Knowing names before
  > people say them is the entire job."
- Kenji (replaces nothing; added mid-intro flourish, T0):
  > "Yo. Kenji. You walk like the last— like a natural. Like a natural. Anyway: interface."
- Ines (existing intro UNCHANGED — it's already canon): *"Hi! I'm Ines. I'm 9. My dad works
  here on the third floor — he said I have to wait until his big meeting is done. The chairs
  spin really fast if you push hard! Are you a real engineer?"*
- Sarah Chen, after `ch01-test` passes (appended to her pass flow — THE T1 line, verbatim
  from the pitch):
  > "You did better than the last one." *(she straightens, badge catching the light)*
  > "Don't mention this. To anyone. Especially not to me."

**Test framing addition** (`ch01-test`, append to Maya's Slack):
> `P.S. — Linda has your badge. I know it's fast. We move fast when we're sure.`

**Environment beat.** Reception: the badge printer prop (ASK-A7) sits behind Linda's desk,
status screen reading `LAST JOB: 1 BADGE — 6 WEEKS AGO`. The CEO portrait is lit slightly
warmer than the room (already true of the canvas painting; codify it).

---

### CHAPTER 2 — Effective Prompting (`ch05`, Floor 1)

**Surface beat.** Jordan Kim's first real task: specificity, context, iteration. The
cancellation-FAQ prompt exercise. The player starts feeling like part of a team.

**Conspiracy beat (T1).** Jordan's spec is *suspiciously tailored* — "warm-but-technical,
B2B SaaS" reads less like a style guide and more like a description of one specific
person's voice. Also: everyone references "the support team," and the player has yet to
see a single support agent at a desk.

**Scripted lines.**
- Generated lesson mentor, `ch05` lesson 1 (override line, T1):
  > "Specificity. The brief you got is a good example — 'warm-but-technical.' Very
  > specific. Almost like someone's describing a *person* they miss, ha. Anyway."
- `ch05` assessor NPC, pre-test (T1):
  > "Jordan's great, by the way. You'll never meet her — she's remote. Everyone here is
  > sort of remote, when you think about it. Don't think about it."

**Test framing addition** (`ch05-test`, append to Jordan's Slack):
> `(And yes, the voice spec is oddly precise. House style. You'll get used to whose house.)`

**Environment beat.** The Communications Hub zone (`ch05` theme) gets a wall of "team
photos" — every frame is the same stock-photo office at different crops (ASK-A8,
nice-to-have).

---

### CHAPTER 3 — Working with Files (`ch06`, Floor 1)

**Surface beat.** Dele Okafor's Jira `KEDASH-CX-12`: fix one wrong line in `faq.md`.
Targeted edits, diffs, review discipline, test-driven prompting.

**Conspiracy beat (T1).** The kedash-support ticket references a customer who doesn't
exist. The Jira reporter on CX-12 is **"D. Okonkwo — Northcliff Systems."** Northcliff
Systems has no website, no logo, no other tickets. (First predecessor seed — pays off in
TWIST 2. Dana Okonkwo was Cycle 01.) Also: CX-12, then later CX-19, then CX-99 — nobody
has ever seen the tickets in between.

**Scripted lines.**
- Generated lesson mentor, `ch06` lesson 4 ("Reviewing Changes"), T1:
  > "Always read the diff. Files lie about how they got that way. Take that FAQ — wrong
  > since before my time, and *nobody noticed?* In a support org? Files lie. Read the diff."
- `ch06` assessor, post-pass (T2 — first Marcus side-channel, delivered as a relayed note):
  > "Oh — Marcus from IT pinged me. Says, quote, 'tell the new one: good ticket hygiene.
  > Also tell them ticket numbers are load-bearing.' No, I don't know what that means."

**Test framing addition** (`ch06-test`, append to the Jira body):
> `Reporter: D. Okonkwo (Northcliff Systems) · First reported: 4 cycles ago`

**Environment beat.** File Workshop zone: one filing cabinet drawer is propped open and
empty except for a single folder labeled `CX-13 — CX-18` (ASK-A9, nice-to-have prop).

---

### CHAPTER 4 — Plan Mode (`ch12`, Floor 1 — ACT I FINALE)

**Surface beat.** Jordan's big reorganization of `kedash-support/` — and the discipline of
capturing a plan WITHOUT executing it. Shift+Tab, plan review, controlled execution.

**Conspiracy beat (T2 at pass).** The test is, transparently, a *restraint* test: show me
you can stop before executing. The first chapter where the player should feel watched by
someone above the mentors — because they are.

**Scripted lines.**
- Generated lesson mentor, `ch12` lesson 3 ("When to Use Plan Mode"), T1:
  > "Rule of thumb: the bigger the blast radius, the more you plan. Upstairs—" *(stops)*
  > "—management feels strongly about people who execute before they're trusted to."
- `ch12` assessor, post-pass (T2, scripted moment — Sarah Chen walks to the elevator with
  the player; see Environment beat):
  > SARAH: "Floor 2's open. Listen — the tests get… specific, up there. If a task ever
  > feels like it was written for exactly one person in exactly one situation: it was.
  > Do it well anyway. Someone reads every word you submit. *Every* word."

**Test framing addition** (`ch12-test`, append to Jordan's Slack):
> `One more thing: do NOT execute. I'm serious. The plan is the deliverable. Someone upstairs reads the plans.`

**Environment beat.** ACT I curtain: when the elevator opens for the first ride to
Floor 2, all background NPCs on Floor 1 stop mid-walk and face the elevator for 2 seconds,
then resume (ASK-A10, must-have — it's the act-break sting). Promotion ceremonies to date
have clapped in *perfect unison*; from T2 onward the unison is canonically noticeable
(no new code needed if claps are already synchronized — add one Ines line, §4.1 pre-beat).

---

### CHAPTER 5 — Slash Commands & Workflow (`ch11`, Floor 2)

**Surface beat.** Nadia Patel's "quick win": `/init`, `/help`, `/cost` et al. Power-user
controls; session hygiene.

**Conspiracy beat (T2).** `/cost` exists because someone pays. Clue: the account the
player bills to is a *single seat*, not a team plan. Also — Nadia Patel signs emails with
the same idiom Maya used in Chapter 1 ("First proof you can do this:" / "Quick win —").
Email-only personas share a ghostwriter.

**Scripted lines.**
- Generated lesson mentor, `ch11` lesson 1, T2:
  > "Run `/cost` once a day. Money's real even when the org chart isn't— even when the
  > org chart is *complicated*. We're a complicated org chart."
- Generated lesson mentor, `ch11` lesson 4 ("Session Hygiene"), T2:
  > "One workspace, one seat, sixteen weeks of training. Somebody is *very* invested in
  > your hygiene. Take the compliment."

**Test framing addition** (`ch11-test`, append to Priya's email):
> `Billing note: you're on the kedash-prime seat. Don't worry about what that means.`

**Environment beat.** Slash Command Center zone: a wall display cycles real-ish usage
dashboards where `ACTIVE SEATS: 1` is visible to anyone who walks close (ASK-A11,
nice-to-have).

---

### CHAPTER 6 — CLAUDE.md & Context Management (`ch03`, Floor 2)

**Surface beat.** "Teaching Claude Your Ways." Context windows, context rot, lean
CLAUDE.md craft, CLAUDE.md as a team document.

**Conspiracy beat (T2).** The conventions Priya dictates for the trimmed CLAUDE.md —
"never mention `internal-notes/` in customer text," "cancellations escalate to
#cx-escalations" — are house rules with the texture of one specific person's hard-won
scars. The player is not writing a team document. They are transcribing Maya's ways.

**Scripted lines.**
- Generated lesson mentor, `ch03` lesson 2 ("Context Rot"), T2:
  > "Context rots. Sessions forget. People too — a company can forget itself room by room
  > and keep right on answering email. That's why we write things down. Write things down."
- Generated lesson mentor, `ch03` lesson 4 ("Team Document"), T2:
  > "A CLAUDE.md is how a team remembers. Ours is how a team *would* remember. If. Anyway —
  > subjunctive case, don't worry about it. ~20 to 30 lines, ruthless."

**Test framing addition** (`ch03-test`, append to Priya's email):
> `These conventions aren't mine, by the way. They're inherited. Treat them as scripture.`

**Environment beat.** CLAUDE.md Atrium zone: a framed, yellowing printout titled
`HOUSE RULES — M.K., year 1` hangs by the door; walking close shows three rules that
match the test's conventions word-for-word (ASK-A12, must-have prop — it's the player's
first physical Maya artifact).

---

### CHAPTER 7 — Business Brain (`ch02`, Knowledge Library, Floor 2)

**Surface beat.** Elena, Raj, Mei, Noor. Centralized context; the business-brain folder;
brand voice, client profiles, glossary; prove it with a drafted reply.

**Conspiracy beat (T2).** THE mentor glitch (from the pitch): Elena calls the player a
different name, then corrects. The "mid-market eng leaders" client profiles Elena assigns
will become the predecessor ledger in TWIST 2 — the player is unknowingly building the
file that later exposes the cycles.

**Scripted lines.**
- Elena (added to her intro at T2 — the glitch):
  > "Welcome to the Knowledge Library, Dana— " *(a full beat; she doesn't blink)* "—kid.
  > Welcome to the Knowledge Library, kid. Elena. Doctor, technically."
- Elena, if re-talked after the glitch (T2):
  > "Did I call you something? I teach the same chapter to a lot of bright young people.
  > The names compost. The *material* keeps."
- Raj (added line, T2): > "Folder structure outlives staff structure. You'd be amazed what
  a company can lose and still have great folders."
- Noor, post-pass (T3-gated; only if TWIST 1 already seen):
  > "Between us: the library is the only room the actors don't bother performing in.
  > Nobody performs in a library. That's why I asked to work here."

**Test framing addition** (`ch02-test`, append to Elena's email):
> `For client-profiles.md, base your examples on our flagship accounts — Northcliff Systems, Veldt & Harrow, Brightline Manufacturing. Names matter. Spell them exactly.`

*(This plants Cycle 01–03's cover companies in the player's OWN business-brain file, in
their own handwriting. TWIST 2 detonates this. Criteria untouched — the test already
asks for client-profiles.md content.)*

**Environment beat.** Library books: every spine on the lower shelves is a real-ish title;
every book above reach is blank-spined (ASK-A13, nice-to-have). The grandfather clock is
stopped at 9:41 — the timestamp of Maya's last all-hands, per Cycle Report 01 (§6.2).

---

### CHAPTER 8 — The Memory Framework (`ch04`, Floor 2 — ACT II FINALE)

**Surface beat.** Dele Okafor's architecture review: the five memory layers; what belongs
where. The most "pure theory" test in the program.

**Conspiracy beat (T2→T3).** The test's item 5 — "the list of our 5 biggest customers and
their pain points" — is the cycle ledger wearing a trench coat. And the chapter's theme is
the skeleton key to the whole story: *a company is a memory system, and this one has been
running on a single human cache for three years.* Passing `ch04-test` completes Floor 2
and triggers **TWIST 1** (full script in §4.1) when the player next approaches Ines.

**Scripted lines.**
- Generated lesson mentor, `ch04` lesson 1 ("Five Memory Layers"), T2:
  > "User memory, project memory, business brain, skills, auto-memory. Five layers.
  > People are a sixth layer, but people leave, so we don't count people. Management
  > *specifically* told me not to count people."
- `ch04` assessor, post-pass (T3 trigger handoff):
  > "Floor 2, cleared. Hey — the kid in the lobby's been asking when you'd be done.
  > Kids. They notice things, right?"

**Test framing addition** (`ch04-test`, append to the Jira body):
> `Re item 5: the five biggest customers are the five in business-brain/client-profiles.md. They are extremely important to the CEO. Personally.`

**Environment beat.** TWIST 1 staging (§4.1). After the scene, Floor 1/2 ambient NPCs
switch to the Act III line set (§6.1) — the masks are still on, but the player can now
hear the seams.

---

### CHAPTER 9 — Token Efficiency & Sessions (`ch07`, Floor 3)

**Surface beat.** Marcus Webb watching usage: context budgets, `/clear`, `/compact`,
structuring long sessions. BEFORE/AFTER `/cost` numbers.

**Conspiracy beat (T3).** Marcus goes from hinter to handler. His Slack says he's
"watching the support team's Claude usage" — the player now knows there is no support
team. So whose usage has he been watching for three years?

**Scripted lines.**
- Generated lesson mentor, `ch07` lesson 2 ("/clear"), T3:
  > "Long sessions rot. You learn to feel it — answers get vaguer, the model starts
  > agreeing with you too much. Companies do the exact same thing, for what it's worth."
- Marcus side-channel (delivered by the `ch07` assessor post-pass, T3):
  > "Note from Marcus: 'Good numbers. Better than hers, week one.' …He didn't say whose."

**Test framing addition** (`ch07-test`, append to Marcus's Slack):
> `Between you and me: I've been watching ONE person's usage for three years. Bloated sessions, 2am compactions. Don't end up like that. Learn this one properly.`

**Environment beat.** Token Lounge zone: a wall counter labeled `TOKENS SINCE LAST HUMAN
CONVERSATION` ticks upward in real time; it resets to 0 when the player talks to any NPC
on the floor (ASK-A14, nice-to-have, very *Control*).

---

### CHAPTER 10 — Skills: Foundations (`ch08`, Floor 3)

**Surface beat.** Alex Rivera demands a skill: the 4-part `support-reply.md`. Progressive
disclosure, hook-based skills, first authored skill.

**Conspiracy beat (T3).** Alex Rivera is the most brazen ghost in the cast — a "Senior
Support Agent" the player will never see, on a floor of actors, in a company of five.
Thematic clue: a skill is *how you do things, written down so someone else can do them
without you.* The entire company is a stack of Maya's skills running unattended.

**Scripted lines.**
- Generated lesson mentor, `ch08` lesson 1, T3:
  > "A skill is a person's competence with the person removed. Write enough of them and
  > technically you never have to come to work again." *(looks at nothing)* "Technically."
- Generated lesson mentor, `ch08` lesson 3 ("First Skill"), T3:
  > "Whoever wrote our house skills was *meticulous*. Four-part format, warm-but-technical,
  > the sign-off. You're not inventing a voice this week. You're learning to forge one."

**Test framing addition** (`ch08-test`, append to Alex's Slack):
> `And before you ask around the floor for me — I'm remote. Very remote. Focus on the skill.`

**Environment beat.** Skill Forge zone: a corkboard of laminated "EMPLOYEE OF THE MONTH"
cards — every photo is the CEO portrait at decreasing sizes (ASK-A15, nice-to-have gag).

---

### CHAPTER 11 — Skills: Methodology (`ch09`, Floor 3)

**Surface beat.** Observe yourself first, then codify: the observation run, the skill from
observation, `learnings.md` closing the loop.

**Conspiracy beat (T3→T4 at pass).** The chapter teaches the player to watch themselves
work and write it down — which is precisely what the building has been doing to the player
since Chapter 1. At pass, T4 unlocks: the training has a name. **The Program.** One
candidate per cycle. Marcus leaks the first fragment of Maya's own `learnings.md`.

**Scripted lines.**
- Generated lesson mentor, `ch09` lesson 2 ("Documenting a Workflow Run"), T3:
  > "Observation before automation. You can't codify what you haven't watched yourself do.
  > Someone here believes that *hard*. This whole floor is basically her observation run."
- `ch09` assessor, post-pass (THE T4 reveal, deadpan):
  > "Passed. Right — you're far enough now, so, housekeeping: officially, this is the
  > Kedash Corp Onboarding Curriculum. Internally we call it the Program. One trainee per
  > cycle. You're the seventh. Questions? …Everyone has questions. Ask Engelhardt. Floor 3,
  > Engine Bay. She's *real*, so she's allowed to answer."
- Marcus's leak — a collectible note appears at the player's Floor 3 desk (ASK-A16,
  must-have prop; text is `learnings.md fragment 1`, §6.2):
  > `learnings.md — cycle 0 (me)`
  > `- What worked: everything, eventually.`
  > `- What I'd do differently: hire before I needed to. Trust before I had proof.`
  > `- Reusable: no. None of this should be reusable. That's the problem. — M.K.`

**Test framing addition** (`ch09-test`, append to Alex's Slack):
> `PS: whoever taught you to observe-then-codify — that methodology has a body count of one company. Use it better than she did.`

**Environment beat.** Methodology Lab: a wall-mounted mirror with a camera-style REC dot
in the corner. It's never explained (ASK-A17, nice-to-have).

---

### CHAPTER 12 — Choosing Your Model (`ch10`, Floor 3 — ACT III FINALE)

**Surface beat.** Dr. Priya Engelhardt: Opus, Sonnet, Haiku; `/model`; Fast Mode; caching
economics; matching model to task. The model-spend audit test.

**Conspiracy beat (T4→T5).** Engelhardt tells the truth — the pitch line lands here, in
her mentor dialogue. Then, after the test passes, **TWIST 2**: Engelhardt directs the
player to re-open their OWN `kedash-support/business-brain/client-profiles.md` — and the
"customers" resolve into the predecessors. Full script in §4.2.

**Scripted lines.**
- Dr. Priya Engelhardt, lesson intro (T4 — the truth, on her schedule):
  > "Sit. I'm Engelhardt. I run AI Operations, which at this company is a redundant phrase.
  > You've earned the short version, so: the founder of this company automated her own job,
  > then everyone else's, then disappeared into the result. She is looking for one person
  > to hand it to. Not a genius. Not a hero. She needs someone who knows when to use Opus
  > and when to use Haiku. That's the entire job description. This chapter is the job
  > interview. Shall we?"
- Engelhardt, lesson 4 close (T4):
  > "Heroics are a failure of planning. The previous six were heroic. Be cheap, be right,
  > be boring. Boring is what trust is made of."

**Test framing addition** (`ch10-test`, append to Engelhardt's email):
> `Score honestly. I have read six of these audits before yours, and I remember every one.`

**Environment beat.** TWIST 2 staging (§4.2). After the scene, ambient NPCs switch to the
Act IV line set; the elevator gains its Floor 4 clearance chime.

---

### CHAPTER 13 — MCP Servers & Integrations (`ch13`, Floor 4)

**Surface beat.** Marcus: what MCP is, connecting servers, use cases, building one. The
filesystem-MCP wiring test.

**Conspiracy beat (T5).** Floor 4 is different — quieter, realer, server-warm. Marcus
stops hinting and starts talking. Every integration in the building routes to a single
endpoint: `kedash-prime`. The player has been on its seat since Chapter 5.

**Scripted lines.**
- Marcus-persona mentor, `ch13` lesson 1 (T5):
  > "MCP is how Claude touches the world. Files, tickets, databases. Now — building
  > trivia: every connector in this building terminates at one box. One. I dust it
  > weekly. You'll meet it in week sixteen."
- Marcus-persona mentor, `ch13` lesson 4 (T5):
  > "Cycle 02 got this far. Tomás. Good engineer — wired an MCP straight into prod on day
  > two of the floor, no allowlist, no ask-rules. Rena still does the breathing exercise
  > when his name comes up. *Allowlists*, kid."

**Test framing addition** (`ch13-test`, append to Marcus's email):
> `Allowed path note: scope it tight. The LAST person to configure an MCP in this building scoped it to '/'. We do not speak of it. (Rena speaks of it constantly.)`

**Environment beat.** Integration Bay: thick cable bundles in wall trays, all converging
on the elevator shaft and running UP past Floor 4's ceiling (ASK-A18, must-have set
dressing — it points at Floor M before the player knows Floor M exists).

---

### CHAPTER 14 — Subagents & Delegation (`ch14`, Floor 4)

**Surface beat.** Sam Okoye and the dispatch board: the Task tool, `.claude/agents/`,
parallel vs sequential dispatch, the command center. The code-reviewer subagent test.

**Conspiracy beat (T5).** The thesis chapter. Sam states the story's moral in engineering
terms — Maya never learned to dispatch; the player must prove they can.

**Scripted lines.**
- Sam Okoye, lesson 1 (T5):
  > "See the board? TODO, ACTIVE, DONE. Forty people used to live on this board. Then the
  > founder discovered she could be all forty if she just *wrote everything down well
  > enough.* She was right. That's the tragedy. Most failures come from being wrong.
  > Hers came from being right."
- Sam Okoye, lesson 3 (T5):
  > "Parallel dispatch only works when the tasks are truly independent. Hidden
  > dependencies will burn you. This company WAS a hidden dependency — forty parallel
  > teams, all secretly blocked on one woman's review. So yes: if you spawn subagents
  > that secretly depend on each other, I will know. I've seen it at scale."

**Test framing addition** (`ch14-test`): none — Sam's existing closing line ("If you spawn
parallel subagents that secretly depend on each other, I will know.") is already perfect
and is hereby canonized as foreshadowing. Do not touch it.

**Environment beat.** Dispatch board prop (exists): add three faded card ghosts in the
DONE column reading `CYCLE 01`…`CYCLE 03`, and one card in ACTIVE reading `CYCLE 07`
(ASK-A19, must-have texture edit on the existing `dispatchBoard.js` canvas).

---

### CHAPTER 15 — Settings, Permissions & Hooks (`ch15`, Floor 4 — THE TRIAL OF TRUST)

**Surface beat.** Rena Voss: settings.json precedence, allow/ask/deny, the 27 hook
events, status line, headless mode. The lockdown test.

**Conspiracy beat (T5→T6 at pass).** Stated openly now: allow/ask/deny is Maya's trust
checklist made literal, and Rena administers it. Passing flags the player "trusted" in
the building's own configuration. T6: Maya is here. Has always been here.

**Scripted lines.**
- Rena Voss, lesson 1 (T5):
  > "Voss. Three settings files, strict precedence. Learn the
  > precedence. Everything that has ever gone wrong in this building was a precedence
  > problem: what she allowed, what she should have asked about, what she never denied
  > herself."
- Rena, lesson 2 ("Allow, Ask, Deny"), T5:
  > "Allow, ask, deny. People think it's about restricting the agent. It's not. It's a
  > liturgy. You're writing down, in advance, exactly how far your trust goes — so that
  > trust survives contact with 2am. She wrote six of these for six candidates. Yours is
  > the seventh. Make it the last."
- Rena, post-pass (THE T6 line):
  > "Your settings parse. Your deny rules would have stopped Cycle 04 cold. So — formal
  > notification, I'm required to phrase it exactly like this:" *(reads from a card)*
  > "'Your permission tier has been updated by the building owner. The building owner
  > thanks you for your patience.'" *(lowers card)* "She's upstairs. She's been upstairs
  > the whole time. One chapter left. Don't make me regret the allowlist."

**Test framing addition** (`ch15-test`, append to Rena's email):
> `This is the part of the program where I decide whether you ever see floor M— whether you ever see a production credential. Same thing. Real config. No pseudocode.`

**Environment beat.** Guardrail Lab: the permissionsPanel prop's three lights
(Allow/Ask/Deny) go solid green for the first time after the pass and stay green
(ASK-A20, must-have state change on the existing prop).

---

### CHAPTER 16 — Claude Code on NAS (`ch16`, Floor 4 — CAPSTONE)

**Surface beat.** Marcus's `KEDASH-CX-99`: deploy `kedash-support/` to a remote
environment — SSH, Node, Claude Code, persistent session, smoke test with proof.

**Conspiracy beat (T6→T7 at pass).** The capstone deploy connects to Maya's actual
infrastructure: the smoke-test target is the box every cable in the building runs to.
When the player's remote session comes up, a fourth elevator-panel slot illuminates.
Full finale script in §5.

**Scripted lines.**
- Marcus-persona mentor, `ch16` lesson 1 (T6):
  > "Why run Claude Code on a NAS? Because laptops sleep and people leave, and some work
  > has to outlive both. She understood that before any of us. It's the only thing she
  > over-understood."
- Marcus-persona mentor, `ch16` lesson 5 ("NAS CLAUDE.md"), T6:
  > "Last lesson I've got. When you write the CLAUDE.md for a machine nobody watches,
  > write it like a letter to a stranger who'll find it in three years. Because that is
  > *exactly* what it is. Trust me on this one. I found hers."

**Test framing addition** (`ch16-test`, append to the Jira body):
> `When your remote session is live, come find me at the server room door. Bring your badge. There's a button that isn't on the panel.`

**Environment beat.** NAS Server Room zone: the server hum (if audio exists) drops a
semitone when the test passes — the building exhaling (ASK-A21, nice-to-have). The
elevator's hidden button illuminates (ASK-A1, must-have).

---

## 4. TWIST SET-PIECES — full scene scripts

### 4.1 TWIST 1 — "Six Conversations" (Ines, end of Chapter 8 / `ch04-test` pass)

**Trigger:** `ch04-test` passed (Floor 2 complete). Next time the player enters Floor 1
lobby OR approaches Ines, her interaction prompt changes to `Talk — Ines has been counting`.
**Staging:** Lobby, near Ines's spawn. Two background NPCs ("the man with the blue folder"
and a water-cooler pair) must be visible from her position — pick the nearest ambient
agents and route them through their loop during the scene (ASK-A2).

*Pre-beat (available from T2, optional re-talk line — plants the count):*
> INES: "Did you see your clapping party when you got promoted? I've seen ten of those.
> They always clap eight times. Count next time. It's so weird."

**THE SCENE** (dialogue-box sequence; player responses in brackets):

> INES: "You're back! You finished the second floor, right? You have the walk now. The
> 'I have badge access' walk."
>
> [So… your dad's meeting still isn't done?]
>
> INES: "…Can I show you a game I made up? It's called *Conversation Bingo.* It's really
> easy. You'll get it fast."
>
> *(She points. The man with the blue folder approaches the water-cooler pair.)*
>
> INES: "Okay: blue-folder guy is going to say 'Busy week. They say the new cohort starts
> soon.' Then the tall one goes 'Did you see the Q3 numbers?' and the other one does the
> laugh. Watch. Waaaatch."
>
> *(Beat. The NPCs deliver the lines, verbatim. The laugh lands on cue.)*
>
> INES: "Bingo."
>
> [How did you know that?]
>
> INES: "Because there are only six. Six conversations. I wrote them down ages ago —"
> *(she produces a folded paper, crayon title: 'THE 6 CONVERSACIONS')* "— and they go in
> a loop, like the fish tank cleaner. Blue-folder guy does the loop nine times before
> lunch. On Fridays he does it ten times. I think Fridays he's paid more."
>
> [Paid? They're… actors?]
>
> INES: "I mean, they're nice! Tania — the laugh one — she brings me stickers. But she's
> not an *accountant*. One time I asked her what accounting IS and she said 'it's
> basically vibes, sweetie.'" *(beat)* "The people who teach you stuff are mostly real,
> I think. And IT Marcus is real, he fixed my Switch. But the walking-around people?
> They're the fish tank. They make the office look like an office."
>
> [Why would anyone do that?]
>
> INES: *(suddenly quieter, looking up at the CEO portrait)* "For you, dummy. It's all
> for whoever's doing the training. There's always exactly one of you, did you notice?
> One trainee, a zillion clappers." *(brightens, deliberately)* "Anyway you can't tell
> anyone I told you, because officially I am a child and I notice *nothing.*"
>
> [What about your dad? The big meeting?]
>
> INES: *(the only line she delivers flat)* "The big meeting isn't done yet."
> *(beat; she spins the chair)* "The chairs still spin really fast though. Some things
> here are real. You kind of have to collect them."

**Post-scene state changes:** progress flag → T3. Ambient line set → Act III (§6.1).
Sarah Chen, Linda, Noor, and Elena gain their T3 re-talk lines. Ines's idle line becomes:
> "Conversation Bingo. Wanna play? You always win now, it's less fun. It's still pretty fun."

### 4.2 TWIST 2 — "The Customer Ledger" (end of Chapter 12 / `ch10-test` pass)

**Trigger:** `ch10-test` passed. Engelhardt's post-pass dialogue chains directly into the
scene; the payoff object is a readable document viewer (ASK-A3) showing the player's
in-fiction `business-brain/client-profiles.md`.

**THE SCENE** (Model Engine Bay, Floor 3, Dr. Priya Engelhardt):

> ENGELHARDT: "Your audit passed. Haiku for the tickets, Sonnet—" *(waves a hand)* "—you
> know what you did, that's the point. You're cleared for Floor 4. Before you go up,
> one piece of intellectual hygiene. You keep a business brain. Week seven. Elena's
> chapter. Client profiles — the flagship accounts. Name them for me."
>
> [Northcliff Systems… Veldt & Harrow… Brightline Manufacturing…]
>
> ENGELHARDT: "Mm. Open the file."
>
> *(Document viewer: `kedash-support/business-brain/client-profiles.md` — the player's
> own Chapter 7 artifact, now annotated in a second handwriting:)*
>
> ```
> ## Flagship accounts — mid-market eng leaders
> - Northcliff Systems — primary contact D. Okonkwo      [c.01 — context]
> - Veldt & Harrow — primary contact T. Reyes            [c.02 — permissions]
> - Brightline Manufacturing — primary contact Y. Ashida [c.03 — token burn]
> - Fenwick Analytics — primary contact C. Andrade       [c.04 — bypass incident]
> - Atlas Provisioning — primary contact J. Baek         [c.05 — never delegated]
> - Cormorant Labs — primary contact M. Fell             [c.06 — disclosure]
> ```
>
> ENGELHARDT: "Dana Okonkwo. Tomás Reyes. Yuki Ashida. Cole Andrade. June-ho Baek.
> Margo Fell." *(she lets each one sit)* "Not customers. Candidates. Cycles one through
> six. When a cycle ends, the candidate becomes a customer profile — pain points and all —
> and the next candidate practices on them without knowing it. You've been writing
> support replies to your predecessors since week three. Ticket CX-12? Dana filed that
> wording herself, on her way out. She thought the next person deserved one true thing
> in the pile."
>
> [That's monstrous.] / [That's… actually good curriculum design.] *(both available; she
> opens with one sentence on the word picked, see §6.5, then says the same to both:)*
>
> ENGELHARDT: "It's both. Most load-bearing things are. Here is what I want you to take
> upstairs: six capable people failed this program, and the program *kept their failures
> and threw away their names* — until you wrote the names back in, by hand, as homework.
> She doesn't keep them out of cruelty. She keeps them because she cannot let herself
> forget what each one cost." *(beat)* "Elena calls every candidate Dana at least once.
> She thinks I haven't noticed. I notice everything; it's my whole personality."
>
> [Who is 'she'?]
>
> ENGELHARDT: "The person whose seat you've been billing tokens to since week five.
> The person reading every word you submit. The person in the painting, obviously —
> honestly, the painting is not subtle." *(she turns back to the consoles)* "Floor 4
> examines trust. Floors one through three examined competence. Different muscle.
> The girl in the lobby — on your way up, ask yourself who clears a nine-year-old into
> a secure building, every day, for three years. Dismissed, Cycle 07. Make the
> predecessors proud. They're in your files; they'll know."

**Post-scene state changes:** flag → T5. Ambient line set → Act IV. The six Cycle Report
collectibles (§6.2) become readable if found. CEO portrait plaque gains its T5 inspect
text (§6.3). Elevator Floor 4 access (already gated by curriculum progress) plays the
clearance chime.

---

## 5. THE FINALE — full scene script

**Chain:** `ch16-test` pass → Marcus at the server-room door → elevator hidden button →
Floor M → Maya scene → VP of AI ceremony → epilogue. Estimated play time 6–8 minutes.

### 5.1 The server-room door (Marcus, Floor 4)

> MARCUS: "Smoke test's green. I watched it come up from the rack side — three years I've
> dusted that box, and tonight it has *two* users on it." *(he hands over nothing; he just
> looks at the badge on the player's chest)* "That badge was printed before you said yes.
> Linda hates that story. But here's the part nobody tells: the printer needs the
> permission tier *at print time.* Yours was printed at tier seven. She decided before
> you walked in — the rest of this was her trying to find a reason to be wrong."
>
> [Why are you telling me this?]
>
> MARCUS: "Because six times I've ridden that elevator down with somebody who almost made
> it, and I'm superstitious now. Go to the elevator. Below the '1' there's a blank slot —
> there's always been a blank slot, you've stood next to it for sixteen weeks. It's lit
> now. Press it. And hey—" *(the only time Marcus hesitates in the whole game)* "—she's
> not what the building makes her look like. The building is what she's *afraid* she is.
> Go meet the real one."

### 5.2 The elevator

The panel's blank slot now glows: **M**. Pressing it: doors close, the ride is longer
than any floor transition, the elevator music (if any) cuts out, and the floor chime is
a new tone (ASK-A1/A22). Doors open on **Floor M**.

### 5.3 Floor M — Maya's loft (new room, ASK-A4)

Not an executive suite. One long room: a wall of monitors (every floor of the office
visible, including the player's path through it), a rack matching the in-fiction NAS, a
camp bed, a watering can next to genuinely thriving plants, and one desk with sixteen
neat folder stacks. The CEO portrait's twin leans against the wall, facing AWAY.

**MAYA KEDASH.** Late 40s, cardigan over the blazer from the portrait, the poise of the
painting and the eye-bags of three years of 2am compactions.

> MAYA: "Don't say 'you're real.' Everyone leads with 'you're real' and I never have a
> good answer." *(she gestures at the monitor wall)* "Maya Kedash. You know that. I know
> you. That's been the asymmetry and I'm sorry for it — sit down, Cycle 07. You've earned
> the chair and I've rehearsed this six times, so one of us will be fine."
>
> [You've been watching the whole time.]
>
> MAYA: "Every submission. Every diff. Every time you ran /cost without being told."
> *(beat)* "I built this company on one trick: write it down well enough and you never
> need to be in the room. It worked. It worked so well that one day I looked up and I was
> the only one left in *any* room. Customers happy. Dashboards green. And every single
> thread of it terminating in me. I am the single point of failure of my own life. So —
> the training program. You want to know what it really is."
>
> [It's a succession plan.] / [It's a trust checklist.]
>
> MAYA: "It's my trust checklist. Sixteen weeks, in the exact order I learned it the hard
> way." *(she counts on her fingers, and this is the curriculum, retroactively recast)*
> "Can you write context down — CLAUDE.md, the brain, the memory layers — so the company
> lives outside one skull. Can you stay lean when no one's metering you. Can you turn
> your own competence into skills someone else could run. Can you tell Opus-work from
> Haiku-work, because that's just *judgment* wearing a price tag. Can you delegate —
> really delegate, dispatch and trust the summaries. And the last one, the one I failed:
> can you write your own allow, ask, deny — and then *honor it.* Rena says yours would
> have stopped Cycle 04. Rena does not say things like that."
>
> [Why the actors? Why the whole staged office?]
>
> MAYA: "Because the skills only matter under one condition: believing you're part of
> something. I couldn't offer a real team — I'd automated it away. So I rented the
> *feeling* of one and hoped it taught the same lessons. That was the wrongest thing I
> did, and I knew it, and Linda has a drawer of letters that prove I knew it." *(quiet)*
> "There is exactly one person in that building who never read a script. She's nine.
> She tells everyone her father works on the third floor, because I asked her to lie
> about which parent." *(she lets it land)* "The big meeting is done, by the way.
> I'm going downstairs after this. She doesn't know yet, so look surprised."
>
> [The job. Say it plainly.]
>
> MAYA: "VP of AI. The second chair. Not my replacement — my *peer review.* You hold the
> keys I held alone: the NAS you just deployed to is this rack; your capstone session is
> still open on it, two terminals down from mine. You get the permissions, the hooks,
> the 2am pages, and the authority to tell me no. Especially the authority to tell me
> no." *(she stands, offers her hand)* "Sixteen chapters ago I asked you to prove you
> could say hi to Claude. Prove you can do this: say yes to a person."
>
> [Yes.]
>
> MAYA: "Then let's go downstairs. They've been clapping on cue for three years —
> let's give them one that counts."

### 5.4 The VP of AI ceremony (variant of the existing promotion ceremony)

Staged in the Floor 1 lobby beneath the portrait. Uses the existing CeremonyManager
gather/clap/toast/title-card-flip pipeline with the finale variant (ASK-A5):

- ALL named NPCs attend — including the Floor 2–4 mentors and Maya herself.
- The background actors **drop the loop**: each delivers ONE off-script line (pool below)
  instead of their templates. The claps are, for the first time, ragged, human, unsynced.
- Title card flips: `NEW HIRE → … → VP OF AI`, gold variant.
- Scripted moments during the crowd sequence:
  - LINDA: "I printed this badge six weeks before I met you and I have felt INSANE about
    it every day since. Welcome, officially. Officially-officially."
  - SARAH CHEN: *(first to applaud)* "For what it's worth: I'd have just told you.
    Welcome anyway. …I'm allowed to mention it now. I'm going to mention it constantly."
  - ELENA: "Well done, Dana." *(beat)* "Joke. My only one. Don't tell Engelhardt I know
    she noticed."
  - RENA: "Your permission tier is now my problem forever. Toast to that."
  - MARCUS: *(raising a mug at the back, to Maya)* "Two users on the box."
    MAYA: "Two users on the box."
- Finale of the easter egg: the CEO portrait sprouts its floating hearts ON CEREMONY
  TRIGGER (not just at completion-state load), and the plaque flips to
  `♥  Maya Kedash · CEO  ♥` — recontextualized in the inspect text (§6.3) as the
  building's owner finally at ease: relief, welcome, family. Ines, watching the hearts:
  > INES: "She does that with the painting when she's happy. It used to be just for me."

### 5.4b Variants (beta, 2026-12-24)

Chapter 16 is optional and the nine pages are counted, so four lines have a second form.

- Maya, "The job. Say it plainly.", when the player has not done chapter 16:
  > "VP of AI. The second chair. Not my replacement — my *peer review.* You hold the keys I held alone. This rack is one of them: there is a second terminal on it now, two down from mine. You get the permissions, the hooks, the 2am pages, and the authority to tell me no. Especially the authority to tell me no." "At the very beginning I asked you to prove you could say hi to Claude. Prove you can do this: say yes to a person."
- Marcus after the ending, when the player has not done chapter 16:
  > "That box in the corner I dust every week? It outlived everyone who said it wouldn't." "VP of AI — and you still came back down to say hi. That's the part that actually matters, kid."
- The player's thought after the New Arrival, all nine pages read:
  > Dana. Tomás. Yuki. Cole. June-ho. Margo. Six people stood where you stand now, and you have read what every one of them left behind. Nobody was there to answer them. This time somebody is.
- The same thought, pages missing:
  > Six people stood where you stand now. You found only some of the pages they left behind, and you still do not know all their names. But you know what to say to the next one.
- Linda, first hand-off, one added sentence:
  > And when you want fresh air: the back door of this lobby leads to the Prompt Garden, where three small jobs are waiting.

### 5.5 Epilogue (post-ceremony ambient state)

Permanent world state after the finale (ASK-A6):
- Maya remains in the world as a Floor 1 NPC near reception (idle, mug, talking to Linda).
  Re-talk line: "Inbox is at zero. I don't know what to do with my hands."
- Ines's spawn gains a second child-height chair. Her idle line:
  > "Mom's downstairs now. We're getting a real fish tank. With REAL fish, I checked."
- A NEW ARRIVAL NPC (suit, lost expression, visitor badge) stands at the lobby doors.
  Walking near them triggers the closing exchange — the final shot of the game:
  > NEW ARRIVAL: "Sorry — is this the Kedash Corp orientation? I'm supposed to—"
  > INES: *(not looking up from her chair, grinning at the player)*
  > "Are you a real engineer?"
  > *(cut to black / fade title: THE KEDASH PROTOCOL)*

---

## 6. OPTIONAL / AMBIENT CONTENT

### 6.1 Background-NPC template lines, per act

Replaces `INTRO_TEMPLATES` flavoring for ambient/procedural NPCs with act-gated sets.
**The six-line loop is canon** — exactly six per act, repetition intended and eventually
lampshaded. Line 1 is the LOOP ANCHOR: identical in every act (until Act IV breaks it),
so attentive players can clock the system. Every line must be innocuous at its tier and
richer on reread (reread-safe rule, §1.6).

**ACT I (T0–T1) — the office performing an office**
1. "Busy week. They say the new cohort starts soon."
2. "Did you see the Q3 numbers? …Me neither, ha."
3. "Coffee on three is better. Don't ask me why."
4. "Maya's office? Top floor. She's just very busy."
5. "I've been here— wow, time flies. What year is it? Ha."
6. "You're new! Everyone is, eventually."

**ACT II (T2) — seams showing**
1. "Busy week. They say the new cohort starts soon."
2. "I'd transfer to four, but you need clearance. Nobody has clearance."
3. "Don't bother memorizing names down here. Honest advice."
4. "The girl in the lobby? Always here. Sweet kid. Sees everything."
5. "My job? I keep the floor looking right. It's more skilled than it sounds."
6. "If you ever hear someone say the same thing twice… that's normal. Offices repeat."

**ACT III (T3, post-TWIST 1) — masks on, but they know you know**
1. "Busy week. They say the new cohort starts soon."
2. "You know, don't you. It's fine. Keep walking. Great badge, by the way."
3. "Six lines. They gave us six. It's a budget thing. I asked for a seventh."
4. "I clocked in four years ago. It's felt like one long, well-lit day."
5. "She watches from the painting. Kidding. *(beat)* Mostly kidding."
6. "Do well on the tests, okay? We're all sort of rooting for you. That part's not scripted."

**ACT IV (T5+, post-TWIST 2) — warm, honest, anchor broken**
1. "Busy week. The new cohort is you, by the way. It was always just you."
2. "Almost there. Floor four's the real one. You can tell by the air conditioning."
3. "When you meet her — be kind. She built all this alone, and then it built her in."
4. "I auditioned for this with a juggling act. They said 'just walk.' Eight years of clown
   school, and the note is 'just walk.'"
5. "The last six never got past Rena. No pressure. (Tania has a betting pool. I took you.)"
6. "We get paid either way. But I hope it's you. We all hope it's you."

**Post-finale set** (epilogue ambience, replaces all of the above):
1. "They're keeping us on! REAL departments. I picked accounting. It's apparently vibes."
2. "Eight claps, every time, for three years. Last night I clapped eleven. Anarchy."
3. "Tania won the pool. She always says hi to the kid — that was her tell."
4. "First all-hands in three years next week. I might cry. I'm a great crier, it's on my reel."
5. "The new one in the lobby looks so lost. Should we— no. No, it's funnier this way."
6. "Busy week. For real this time."

### 6.2 Collectible clues — "CYCLE REPORTS" + planted anomalies

**Cycle Reports (6 hidden readable props, one per predecessor).** One per thematic
location; readable via the document viewer (ASK-A3). Each is a one-page internal memo,
header `KEDASH PROTOCOL — CYCLE REPORT — INTERNAL — M.K. EYES ONLY`, mapping a
predecessor to the curriculum failure their cycle taught:

| # | Found on | Name / cover "company" | Failure (curriculum unit it became) |
|---|---|---|---|
| 01 | Floor 1, filing cabinets near Diana | Dana Okonkwo / Northcliff Systems | Never wrote context down; quit when asked to. → CLAUDE.md & Business Brain chapters. Footnote: "Filed CX-12 on her way out. Let it stand. — M.K." |
| 02 | Floor 2, library (blank-book shelf) | Tomás Reyes / Veldt & Harrow | Wired an unscoped MCP into staging. → permissions emphasis, Rena's hiring. |
| 03 | Floor 3, Token Lounge | Yuki Ashida / Brightline Manufacturing | Ran Opus on everything; burned the cycle budget in 6 weeks. → ch10 model economics. |
| 04 | Floor 4, Guardrail Lab | Cole Andrade / Fenwick Analytics | Destructive command in bypass mode on the staging clone. → the allow/ask/deny liturgy. "Rena's breathing exercise dates from this report." |
| 05 | Floor 4, Dispatch Board | June-ho Baek / Atlas Provisioning | Brilliant; refused to delegate; did all subagent work personally. "He was becoming me. Ended the cycle for his own good. — M.K." → ch14. |
| 06 | Floor 1, reception (under the portrait) | Margo Fell / Cormorant Labs | Read `internal-notes/` content aloud to a real customer. → the ch03 convention "never mention internal-notes/ in customer text." Closest to the truth; figured out the actors in week 11. "She was kind to Ines. Mail the letter, Linda. — M.K. (unsent)" |

Plus **`learnings.md` fragment 1** (Marcus's leak, Chapter 11, §3) and a finale-only
**fragment 2** on Maya's Floor M desk:
> `- What worked: cycle 07.`
> `- What I'd do differently: this list used to be longer.`
> `- Reusable: finally, yes.`

**Planted anomalies inside the in-fiction `kedash-support/` project** (referenced in test
copy and twist scenes; the real evaluator never sees them — they live in scenario text
and readable props only):
- `business-brain/client-profiles.md` — the predecessor ledger (TWIST 2 centerpiece).
- Ticket numbering gaps: only CX-12, CX-19, CX-99 exist. (Marcus: "ticket numbers are
  load-bearing" — 12, 19, 99 are the only "real" tickets each cycle touches.)
- `internal-notes/` — the folder the player is taught never to surface: in-fiction it
  holds the cycle reports' source notes.
- `faq.md` line 14 — wrong "since before my time" because Dana Okonkwo planted it
  deliberately as the one true thing.

### 6.3 CEO portrait behavior notes (Maya watches the floor)

The portrait is the story's quiet camera. Tiered inspect texts (interactable already
exists as a selectable object; add an inspect dialogue, ASK-A23):

- **T0:** `Maya Kedash — CEO. Founder. The plaque is recently polished.`
- **T2:** `Maya Kedash — CEO. You've walked past it forty times. You could swear the
  varnish catches the light differently depending on where you stand. It's varnish.`
- **T3:** `Ines calls it "the fish tank's biggest fish." The eyes are painted with
  unusual care. Most corporate portraits don't bother with the eyes.`
- **T5:** `Not a painting of someone who left. A painting of someone who stayed too
  long. You understand the difference now.`
- **T7 / hearts active:** `♥ Maya Kedash · CEO ♥ — The hearts are not for the building.
  They have never been for the building. Relief looks a lot like love when it finally
  shows up.`

Optional behaviors: a one-frame glint on the eyes when a test is passed within line of
sight (ASK-A24, nice-to-have); during the finale ceremony the hearts emitter triggers
live (ASK-A5).

### 6.4 Promotion-ceremony recontextualization (copy only)

Existing ceremonies are unchanged mechanically. Canon: the actors clap **eight times, in
perfect sync** (Ines's pre-beat line, §4.1). If clap audio/anim counts are configurable,
pin them; if not, the line still works as flavor. The finale variant (§5.4) is the
payoff: ragged, real applause.

### 6.5 Teacher greetings, hand-offs and noticing the repetition (beta cycle 2, 2026-12-24)

Tier T0 copy: tied to the lesson, never to the conspiracy, so it is safe at any point. No facts about the
speaker's life; who teaches a lesson depends on the generator. A teacher with a tier line in §3 keeps it; the
greeting is heard only by a player below that tier. Data: `TEACHER_GREETINGS` and `STORY_HANDOFFS` in
`data/story_lines.js`, `echoThoughts` in `data/story_ambient.js`, `replies` in `data/story_scenes.js`.

**Effective Prompting** (`ch05`)
- `auto-ch05-l02` (Providing Context): "Row 14 of the price list looks like a mistake. It isn't, but nothing in the file tells you that, and nothing tells Claude either."
- `auto-ch05-l03` (Iterative Prompting): "First drafts don't scare me. Say something rough, look at what comes back, then say it better. It's also how I order lunch."
- `auto-ch05-l04` (Anatomy of a Good Prompt): "Tell me what to do, to which file, and where to stop, and we'll get along fine. Claude is the same about it."
- `auto-ch05-test` (chapter test): "I look at one thing: can you ask for something and actually get it? Take the Quiz or the hands-on test, you choose."

**Working with Files** (`ch06`)
- `auto-ch06-l01` (Reading Files with Claude Code): "An old phone number is hiding in three of our files. Please don't fix anything yet. First, we only look."
- `auto-ch06-l02` (Making Targeted Edits): "One line out, one line in, finished. If you came for big dramatic changes I'll disappoint you, but your files will be fine."
- `auto-ch06-l03` (Multi-file Operations & The Safe Refactor Playbook): "Our product has a new name, and forty files still use the old one. We can change all forty today. Calmly, and in the right order."
- `auto-ch06-l05` (Test-driven Prompting): "I can't check "make it good". I can check "under 120 words". Bring me words I can check and we'll be friends."
- `auto-ch06-test` (chapter test): "The right file changed, and nothing else touched. That's all I'm looking for, in the Quiz or in the hands-on test."

**Plan Mode** (`ch12`)
- `auto-ch12-l01` (What is Plan Mode?): "Sixty loose files need sorting, and nobody moves a single one until I've seen the list. Sit down, this is my favourite kind of afternoon."
- `auto-ch12-l02` (Shift+Tab: Switching Modes): "Look at the bottom line of the screen. I always do, before I touch anything. It tells you how much Claude may do without asking."
- `auto-ch12-l04` (Reviewing Plans Before Execution): "This plan to raise our prices is neat, numbered and very convincing. It also forgets a whole group of clients. Come and find them."
- `auto-ch12-l05` (Course-Correcting: Esc, Checkpoints and /rewind): "Breathe. You can stop Claude halfway, and you can take back the edits it made. I'll show you which key."
- `auto-ch12-test` (chapter test): "I'm not interested in fast. Show me that you can stop and think before Claude starts, in the Quiz or in the hands-on test."

**Slash Commands & Workflow** (`ch11`)
- `auto-ch11-l01` (Essential Slash Commands): "The list of commands is long. You need about six of them every week. The rest you can look up, and nobody will think less of you."
- `auto-ch11-l02` (/init and Project Setup): "Claude can write the first page about your folder by itself, in a minute. It may also include a holiday letter nobody has used for three years. So we read it together."
- `auto-ch11-l03` (/help, /skills and /agents: Discoverability): "Before you build anything, look in the cupboard. Somebody has probably built it already. It's the most useful lazy habit I know."
- `auto-ch11-l04` (Session Hygiene): "By the afternoon there are three finished jobs lying around, all in the way of the fourth. I can't work like that, and neither can Claude."
- `auto-ch11-l05` (Sharing What You Build: Plugins): "You made something useful, and now three colleagues want it. You could explain it three times. I'd rather put it in a box with a label on it."
- `auto-ch11-l06` (Review Before You Ship: /diff and /code-review): "Claude says "price updated". I say, show me. A whole row is missing from that list, and nobody mentioned it."
- `auto-ch11-test` (chapter test): "Knowing a command is nice. Knowing when you'd use it is better, and that's my department. Quiz or hands-on test, both are fine with me."

**CLAUDE.md & Context Management** (`ch03`)
- `auto-ch03-l01` (What is CLAUDE.md?): "Claude starts every new session without a clue who we are. Don't take it personally. We leave a note on the desk, and I'll show you how to write it."
- `auto-ch03-l02` (The Context Window and Context Rot): "Picture a desk. Now put every paper from a whole working day on it, and find me the one that matters. That's our subject."
- `auto-ch03-l03` (Writing a Lean CLAUDE.md): "A line that doesn't earn its place goes. I'm strict about that, which is why this introduction is so short."
- `auto-ch03-l04` (CLAUDE.md as a Team Document): "A customer should get the same tone from you as from Jordan. One shared page can do that, if we all agree on what's in it."
- `auto-ch03-test` (chapter test): "A short page, clear rules, nothing left over. Show me that you know what to leave out, in the Quiz or in the hands-on test."

**The Memory Framework** (`ch04`)
- `auto-ch04-l01` (The Five Memory Layers): "Everything has a place. Learn the five places once, and you stop writing the same thing down three times."
- `auto-ch04-l02` (What Belongs Where): "If the same rule lives in two files, one of them will be wrong some day. I'd like to talk to you about that. Quite seriously."
- `auto-ch04-test` (chapter test): "Here's a fact. Where does it belong? That's the whole game, and you can play it as a Quiz or as a hands-on test."

**Token Efficiency & Sessions** (`ch07`)
- `auto-ch07-l01` (Understanding the Context Window Budget): "Each time you press Enter, Claude goes over the whole desk again, every sheet of it. Once you've seen that, you'll want to tidy up."
- `auto-ch07-l02` (When to Use /clear): "You've told Claude three times that it has the wrong months. Don't tell it a fourth time. Clear the desk, and start with what you know now."
- `auto-ch07-l03` (/compact and Summaries): "Halfway through a big job you don't throw everything away. You keep a good summary, and you decide what goes in it."
- `auto-ch07-l04` (Structuring Long Sessions): "Nobody finishes the yearly report in one sitting. Write half a page before you go home, and tomorrow you'll know exactly where you were."
- `auto-ch07-test` (chapter test): "I look at what you keep on the desk and what you clear away. Take the Quiz, or the hands-on test that Marcus wrote."

**Skills: Foundations** (`ch08`)
- `auto-ch08-l01` (What Are Skills?): "Every Friday Priya types the same half page, and some Fridays she forgets the tone. Let's write it down once and be done with it."
- `auto-ch08-l02` (Progressive Disclosure: Why Skills Beat Static Config): "A cookbook on the shelf is no trouble at all. Ten cookbooks open on the desk, and you'll put fish in the cake."
- `auto-ch08-l03` (Writing Your First Skill): "You need a folder, a text file, and a few clear sentences. That's all a first skill is, so there's no reason to be nervous."
- `auto-ch08-l04` (Hook-based Skills): "Asking Claude to remember something is a wish. I teach the other kind, the kind that happens every single time, like a door that shuts by itself."
- `auto-ch08-test` (chapter test): "A good recipe works for someone who has never met the cook. That's what I check, with a Quiz or a hands-on test."

**Skills: Methodology** (`ch09`)
- `auto-ch09-l01` (Walk Before You Codify): "Do the job by hand first. Three times. After that I'll believe you know how it goes, and so will you."
- `auto-ch09-l02` (Documenting a Workflow Run): "What exactly did you correct yesterday? You see, it's gone already. Five minutes of notes would have kept it."
- `auto-ch09-l03` (Writing the Skill from Observation): "You have notes from three real runs, so the hard part is over. We only write down what worked. No inventing, please."
- `auto-ch09-l04` (Closing the Loop with learnings.md): "Five colleagues use your skill, and one of them just found a hole in it. Wonderful. Fix it, and write down why."
- `auto-ch09-test` (chapter test): "I can tell a recipe that was tried from one that was only imagined. Show me that you can too, in the Quiz or in the hands-on test that Alex wrote."

**Choosing Your Model** (`ch10`)
- `auto-ch10-l01` (Meet the Engines): "Engelhardt, AI Operations. Most people never touch the dial, and use the big engine to fix a typo. I am going to teach you to choose. Sit."
- `auto-ch10-l02` (Switching Models, Fast Mode and Effort): "Two dials and a turbo button. Please don't press the turbo button before I've told you what it costs."
- `auto-ch10-l03` (Cost Economics & Prompt Caching): "Last month's bill is on the wall, and half of it was avoidable. I'm not angry. I only want you to see which half."
- `auto-ch10-l04` (Matching Model to Task): "Fixing a comma with the biggest engine is like taking the lorry to buy milk. There's a small card that puts a stop to that."
- `auto-ch10-test` (chapter test): "The job, the engine, and a reason. If the reason is good, we'll understand each other. Take the Quiz, or the hands-on test from Dr. Engelhardt's email."

**MCP Servers & Integrations** (`ch13`)
- `auto-ch13-l01` (What is MCP?): "Claude can read every file in your folder and still have no idea what's in your calendar. Today we give it a plug."
- `auto-ch13-l02` (Connecting MCP Servers): "Our first connection can't break anything. It's a shelf of help pages, for reading only. I like a first step to be boring."
- `auto-ch13-l03` (Common MCP Use Cases): "Which tickets have waited more than five days? Once things are connected, you just ask that. In those words. Isn't that lovely?"
- `auto-ch13-l04` (Building a Simple MCP Server): "We have an equipment list in a program from 2014, and nothing in the world plugs into it. So let's have a plug made."
- `auto-ch13-test` (chapter test): "Connect it, check it, and know what it may touch. Those are my three. Quiz or hands-on test, as you prefer."

**Subagents & Delegation** (`ch14`)
- `auto-ch14-l01` (Sam Okoye and the Dispatch Board): "Sam Okoye. See this board? Every card is a helper with one job. I don't type any more. I dispatch."
- `auto-ch14-l02` (Custom Subagent Types in .claude/agents/): "A helper without a job description helps with everything, badly. Let's write one that checks replies and leaves the rest alone."
- `auto-ch14-l03` (Parallel vs Sequential Dispatch): "Before you send out three helpers at once, ask yourself one thing. Does any of them need what another one finds? If so, they queue."
- `auto-ch14-l04` (Multi-Session Command Center): "Three windows, three projects, and one of them is waiting for your OK to delete forty files. It helps to know which one."
- `auto-ch14-l05` (Agent Teams (Experimental)): "Most helpers only report to you. Mine argue with each other first. It's an experiment, it isn't cheap, and now and then it's exactly right."
- `auto-ch14-l06` (Parallel Work: Worktrees and Background Sessions): "Claude is rewriting a page, and a customer needs one price on that same page changed now. Two pens, one sheet of paper. I know a way out."
- `auto-ch14-test` (chapter test): "Anyone can hand out work. I look at what you hand out, and what you ask to get back. Quiz or hands-on test, your call."

**Settings, Permissions & Hooks** (`ch15`)
- `auto-ch15-l01` (Rena Voss and the Three settings.json Files): "Voss. In here we ask one question: what may Claude do, on which computer, and who said so? The answer is in three files."
- `auto-ch15-l02` (Permissions: Allow, Ask, Deny): "Yes, ask me, no. Every rule in this room is one of those three. When they disagree, no wins."
- `auto-ch15-l03` (Claude Code Hook Events): "I like a rule that says no by itself, at the very moment Claude reaches for the contracts folder. Come and see how it's made."
- `auto-ch15-l04` (Status Line, Output Styles & Headless Mode): "Answers too long? Nothing useful at the bottom of the screen? Work that should run without a chat? Good. I have all three."
- `auto-ch15-test` (chapter test): "A rule has to hold when you're not in the room. That's how I read yours, whether you take the Quiz or the hands-on test."

**Remote & Headless Claude Code** (`ch16`)
- `auto-ch16-l01` (Why Run Claude Code on a Remote Box?): "You close the laptop, and Claude stops too. So let me introduce you to a computer that never goes home."
- `auto-ch16-l02` (SSH Access to Your Remote Box): "This computer has no screen, and you never have to go and visit it. We talk to it from here, through a line nobody else can read."
- `auto-ch16-l03` (Installing Node.js and Claude Code): "You've installed Claude before. Now we do it on a machine that stands somewhere else. Read every message, skip nothing, and it goes quickly."
- `auto-ch16-l04` (Persistent Sessions with tmux): "You're on the train, Claude is working, and here comes the tunnel. Normally that's the end of it. Not today."
- `auto-ch16-l05` (Remote-Box CLAUDE.md and Final Integration): "Claude has just moved into a building it has never seen. Let's leave it a note: where things are, and that there is no screen."
- `auto-ch16-l06` (Scheduled Automation with Human Gates): "Friday, six in the morning, and the report writes itself. At nine a person reads it before anyone else does. On that second part I don't bargain."
- `auto-ch16-l07` (Remote Control: Your Machine, Your Phone): "Some people set up a whole server because they wanted to look at one thing from the sofa. Let me save you the trouble."
- `auto-ch16-l08` (Recurring Work: /loop, /goal and /schedule): "Again and again, until it's done, or at eight o'clock sharp? Those are three different wishes, and there's a command for each."
- `auto-ch16-test` (chapter test): "Work that nobody watches has to be set up better than work you're sitting next to. Quiz or hands-on test, and take your time over it."

**Hand-offs.** The game finishes the sentence with the next person and lesson. Taken in play order; none comes back on the same floor.

**After a lesson**
- "Nicely done, you've got it. Next, go and see … for …"
- "Good. That's one thing you won't have to look up any more. From here, go and see … for …"
- "That's all of it. No small print. Now go and see … for …"
- "You listened, I can tell. When you're ready, go and see … for …"
- "Right, I'm happy with that. Don't stop while you're warm: go and see … for …"
- "Lovely. Try it on a file of your own some time this week. But first, go and see … for …"
- "And that was it. You can uncross your arms. Whenever you like, go and see … for …"
- "That makes one tick on my list and one on yours. Your next stop: go and see … for …"
- "Keep that one. You'll need it sooner than you think. After me, go and see … for …"
- "Good work. I have nothing to add, and I looked. So go and see … for …"
- "There, that wasn't so bad. Take a breath, then go and see … for …"
- "You had that faster than I did, back when I learned it. Now go and see … for …"
- "Good. Tell one person about it today, and it will stay with you. For now, go and see … for …"
- "That's how it works, and that's all there is to it. Next, go and see … for …"
- "I could see it click just now. While it's fresh, go and see … for …"
- "Well, you clearly don't need me any more. From here, go and see … for …"
- "You asked the right questions, even the ones you didn't say out loud. When you're ready, go and see … for …"
- "That's it from me, and I even finished on time. Your next stop: go and see … for …"
- "Fine work. I'd let you near my own files. After this, go and see … for …"
- "One more thing you can do on your own now. So go and see … for …"

**After a passed chapter test**
- "That's a pass. Well earned. Next, go and see … for …"
- "Passed. I'll put that in writing. From here, go and see … for …"
- "You passed, and I don't give those away. Now go and see … for …"
- "Passed. You may look a little pleased with yourself. After that, go and see … for …"
- "That's the chapter done, signed and stamped. When you're ready, go and see … for …"
- "You passed. I looked twice, and it was still right. From here, go and see … for …"
- "Passed, and nobody helped you with it. I was watching. Next, go and see … for …"
- "That's a yes from me. Now go and see … for …"

**Noticing the repetition (T0–T2).** The third time a staff member (or Ines) gives the same answer, the player
thinks one of these, once per person. It may sound odd but never says why; TWIST 1 does that.

- Tania: *She said that before. Word for word.*
- Arno Beck: *The same sentence. He even took a breath in the same place.*
- Stan Vesely: *Third time. He hasn't changed a single word.*
- Dev Kapoor: *I came back later, and I got the same answer.*
- Marta Lindqvist: *Either I'm tired, or she just said that exactly the way she said it before.*
- Theo Brandt: *I could say it along with him by now.*
- Suki Tanabe: *The same words, and the same smile at the end of them.*
- Ines: *The same words again. But she watched my face while she said them.*
- other: *I've heard that before. Word for word.*

**Replies to two-answer beats.** One sentence that answers the choice; the rest of the beat is unchanged.

- `inesAnticipates`
  - [Lucky guess.] → "Grown-ups always say that." …then "It's not a guess.…"
  - [...how did you know that?] → "You asked how! Hardly anybody asks how." …then "It's not a guess.…"
- `twist2`
  - [That's monstrous.] → "Monstrous. Good. Keep hold of that word." …then "It's both.…"
  - [That's… actually good curriculum design.] → "Good design. Fine. Don't stop at that word." …then "It's both.…"
- `mayaScene`
  - [It's a succession plan.] → "That's what it turns into, if it works." …then "It's my trust checklist.…"
  - [It's a trust checklist.] → "Yes. You're the first one to call it by its name." …then "It's my trust checklist.…"

---

### 6.6 Line edit (beta cycle 3, 2026-12-24)

**These lines replace the lines of the same people in §3, §5.5, §6.1, §6.2 and the "noticing" lines in §6.5.**
The facts and voices behind them: §8.
Places are the paths in the data files; `T0` to `T7` are the story tiers; `afterNo` is said when the player has
turned Maya down; cues like {pause} are acted out and not printed.

**linda**
- `introAppendByTier.T0.text`: Your badge is ready, too. It has been in this drawer for a while. Tea? The kettle just boiled.
- `doneIntroByTier.T0`: First lesson done. The kettle is on, if you need a minute. People forget to sit down on the first day.
- `doneIntroByTier.T2`: Floor two now! Take a jumper, they keep it cold up there. And say hello to Ines when you pass. She comes in from school at half past three, and she asks about you.
- `doneIntroByTier.T6`: Rena signed your form. She does not do that for everybody. Eat something before you go on. I mean it.

**kenji**
- `introByTier.T0.text`: Yo. Kenji. Nice badge. The ink is old. Anyway, the interface. You poked at it already, now I show you what every part does.
- `introByTier.T0.heroThought`: Old ink. I only started today.
- `doneIntroByTier.T0`: Yo. You know the parts now. The rest is looking.
- `doneIntroByTier.T3`: Yo. You stand like somebody who knows a secret. Don't tell me.

**ines**
- `introByTier.T0.text`: I come at half past three, after school. Before that the lobby is boring. I asked.
- `introByTier.T0.heroThought`: She is coloring a floor plan. It's the floor I am on, and every room has a person's name in it.
- `introByTier.T2.text`: Did you see your clapping party when you got promoted? I've seen a lot of those. They always clap eight times. Count next time.
- `introByTier.T2.heroThought`: Eight claps. I didn't count. Next time I will.
- `introByTier.T3`: You came back. I write that down, who comes back.
- `introByTier.T6`: You keep going up, and you keep coming back down. The other ones didn't do that so many times. I counted.
- `introByTier.T7.text`: Mom is here when I come in now. And we're getting a fish tank. With real fish, I checked.
- `introByTier.T7.heroReply`: How many fish?

**aisha**
- `doneIntroByTier.T0`: You've got the basics down! The rest is the same thing, only bigger. Try it and see.
- `doneIntroByTier.T7`: Those odd shortcuts on your desk? They're yours now. Change one, and see who notices!

**maya**
- `introByTier.T7.text`: My inbox is empty. I don't know what to do with my hands.
- `introByTier.T7.heroReply`: Sit down. Ines will show you how the chairs work.

**elena**
- `introByTier.T2.text`: Welcome to the Business Brain, Dana. Kid. Welcome to the Business Brain, kid. Elena. Doctor, technically. Forget clever prompts. What counts is one place where the company writes down what it knows, and Claude reads it. That's a Business Brain.
- `introByTier.T2.heroThought`: Dana. She didn't even blink.
- `nextHintByTier.T2`: Did I call you something? I do that. The names go, the chapter stays.
- `doneIntroByTier.T7`: Dana has written to me! Two pages, and beautifully spelled. I do know your name, by the way. I say kid because I enjoy it.

**raj**
- `introAppendByTier.T2.text`: Everything has its place in here. The shelves were already labelled when I came. Very neat work. I never found out whose.
- `introAppendByTier.T2.heroThought`: Nobody here ever knows whose.

**noor**
- `postPassOnceByTier.T3.text`: Thank you for coming back. The people with the six lines never come in here. I think they are glad to be quiet somewhere, and so am I.
- `postPassOnceByTier.T3.heroReply`: Then I'll be quiet too.

**auto-ch05-l01**
- `introByTier.T1.text`: Today is about being specific. Your next task asks for a voice that is 'warm but technical'. That's a good brief. So exact that I think somebody had one person in mind.
- `introByTier.T1.heroThought`: Who writes a brief like that?

**auto-ch05-test**
- `introAppendByTier.T1.text`: The task comes from Jordan, in Support. She works from home. I have never met her, but she answers everything within the hour.
- `introAppendByTier.T1.heroThought`: Has anybody met her?

**auto-ch06-l04**
- `introByTier.T1`: Always read what has changed. There's a help page in your next ticket that has been wrong for years. People opened it, saved it and closed it again, and nobody read it.

**auto-ch12-l03**
- `introByTier.T1`: The more a job can break, the more you plan it. Your plans go upstairs, by the way. I don't know who reads them. Somebody does.

**auto-ch11-l01**
- `introAppendByTier.T2`: And run /cost once a day. The office itself runs on one single seat, for a whole building. I asked why. They told me to teach the command.

**auto-ch11-l04**
- `introAppendByTier.T2`: You're the only name on my list, by the way. There has never been a second one on it.

**auto-ch03-l02**
- `introAppendByTier.T2`: Write things down while you still remember them. I once worked with somebody who kept it all in her head. On the day she left, it left with her.

**auto-ch03-l04**
- `introAppendByTier.T2`: Twenty to thirty lines is plenty. The oldest rules in this company hang in a frame in the lobby. There are three of them.

**auto-ch04-l01**
- `introAppendByTier.T2`: There are five places to remember things. I asked if people were a sixth. They told me that people are not a place.

**auto-ch04-test**
- `postPassOnceByTier.T2.text`: That was floor two! Ines, the girl in the lobby, asked me when you would be done. She wrote the time down.
- `postPassOnceByTier.T2.heroReply`: Then I won't keep her waiting.

**auto-ch07-l02**
- `introAppendByTier.T3`: You can hear it when a session gets too long. It starts to agree with everything you say. I have sat in meetings like that.

**auto-ch07-test**
- `introAppendByTier.T3`: His note says: 'I have watched one login for three years. Long sessions, all night, never cleared. Do it better.'

**auto-ch08-l01**
- `introAppendByTier.T3`: Write down everything you can do, and one day nobody has to phone you any more. I'm not sure that everybody likes that.
- `greeting`: Every Friday Nadia types the same half page, and some Fridays she forgets the tone. Let's write it down once and be done with it.

**auto-ch08-l03**
- `introAppendByTier.T3`: Read our house skills before you write your own. They all sound like the same person. Careful, friendly, a bit tired.

**auto-ch08-test**
- `introAppendByTier.T3`: There's a note from Alex: 'I'm remote, so don't look for me on this floor.' He answers in two seconds, day and night. I've never seen him.

**auto-ch09-l02**
- `introAppendByTier.T3`: Watch yourself work before you write it down. Whoever planned this floor did that with everything. Even the coffee machine has a page.

**auto-ch09-test**
- `introAppendByTier.T3`: And a PS from Alex: 'The person who invented this method used it on a whole company. Use it on one job.'

**auto-ch10-l01**
- `introByTier.T4.text`: Sit. Dr. Engelhardt, AI Operations. Three models, three prices. Most people never touch the dial, and they pay for the largest one to correct a comma. You will choose. One job, one model, one reason.
- `introByTier.T4.heroReply`: Three models. Go on.
- `doneIntroByTier.T7`: Six files closed, one file open. The open one is yours. No remarks so far.

**auto-ch10-l04**
- `introAppendByTier.T4`: Take the small engine unless you have a reason. Dr. Engelhardt will ask you for the reason. She doesn't ask twice.

**auto-ch10-test**
- `introAppendByTier.T4`: Dr. Engelhardt wrote on the form, in pen: 'Be honest. I have read these audits before, and I remember every one.'

**auto-ch13-l01**
- `introByTier.T5`: MCP is how Claude reaches things outside your folder: files, tickets, databases. Every cable for that runs along this ceiling. Ask Marcus where they end. I only teach the plug.

**auto-ch13-l04**
- `introByTier.T5.text`: We build a plug today, and we write down what it may touch. Somebody on this floor once skipped the second part. The plug worked very well. That was the problem.
- `introByTier.T5.heroThought`: Somebody. That has to be one of the six.

**auto-ch14-l01**
- `introByTier.T5.text`: Sam Okoye. Three columns: to do, active, done. Forty people used to move cards on this board. Now there is one card in the middle, and I move it. Today you learn how to hand a card over.
- `introByTier.T5.heroThought`: Forty people, and one card.
- `doneIntroByTier.T7`: I counted this morning. Eleven cards in to do, four active, two done. And they are not all hers any more.

**auto-ch14-l03**
- `introByTier.T5`: Send out three helpers at once only if none of them waits for another. Forty people worked here once, and all forty were waiting for the same woman to say yes. It looked busy. It was a queue.

**auto-ch15-l01**
- `introByTier.T5`: Voss. Three settings files, one order. Learn the order. Then tell me what Claude may do, what it must ask, and what it may never do. In the file. Not in your own words.
- `doneIntroByTier.T7`: There is one new rule in the building. You may tell her no. It is under allow. Use it.
- `greeting`: Voss. In here we ask one question: what may Claude do, on which computer, and who said so? The answer is in three files.

**auto-ch15-l02**
- `introByTier.T5.text`: Allow, ask, deny. You write it down now, while you're calm, because one day you'll be in a hurry. Somebody on this floor was in a hurry once. Once was enough.
- `introByTier.T5.heroReply`: Then I'll write it while I'm calm.

**auto-ch16-l01**
- `introByTier.T6`: Laptops sleep, and people go home. Some work has to be done anyway. So today I introduce you to a computer that stays on.

**auto-ch16-l05**
- `introByTier.T6.text`: Write the note for a machine that nobody watches as if a stranger will find it. I came across one of those in this building. Whoever wrote it had thought of everything, except that somebody might read it.
- `doneIntroByTier.T7`: I pinned a note up here, for whoever looks after that machine next. I asked a stranger to follow it. He got to the end.

**marcus**
- `doneIntroByTier.T7`: There are two people on that box now. It runs the same as before. It sounds better.

**linda**
- `introAppendByTier.T0.heroThought`: For a while? I only just said yes.
- `doneIntroByTier.T1`: Still finding your way? This floor is the confusing one, it gets easier. Here, take a pen. No, keep it.
- `doneIntroByTier.T3`: You have been talking to Ines. Good. Biscuit? These are the nice ones.
- `doneIntroByTier.T4`: You look tired. Sit down for five minutes, nobody will write it down. I made that rule myself.
- `doneIntroByTier.T5`: So you know their names now. I wrote to all six. The letters are in this drawer. I still haven't posted one.
- `doneIntroByTier.T7.text`: There was an empty line under your name. Now there isn't. And the letters are in the post, all six. I walked to the box myself.
- `doneIntroByTier.T7.heroReply`: All six. Good.
- `afterNo.doneIntroByTier.T0`: The letters are in the post, all six. And the line on your badge is still empty. I like it, actually. Tea?

**kenji**
- `doneIntroByTier.T2`: Yo. You type less than you did. Looks better.
- `doneIntroByTier.T5`: Yo. Same badge. Different walk.
- `doneIntroByTier.T7.text`: Yo. You came back down. New badge. The ink is still wet.
- `doneIntroByTier.T7.heroReply`: You were the first one to look at it.
- `afterNo.doneIntroByTier.T0`: Yo. Same badge. It fits.

**sarah**
- `doneIntroByTier.T1`: You passed. I checked twice. That is good news. I'm only saying it badly.
- `doneIntroByTier.T2`: You may get things wrong here and try again. I said it, and I meant it. Use it.
- `doneIntroByTier.T3`: Ines told you about the people at the cooler. I should have done that.
- `doneIntroByTier.T4`: You know now, and you came in anyway. The door is open. It was open for all of them, and I never said it.
- `doneIntroByTier.T5`: You have read the names. Every one of them got that phone call, and they all said yes. So did you.
- `doneIntroByTier.T6`: One more chapter. Nobody has decided anything about you. I wanted you to know that before you go on.
- `doneIntroByTier.T7.text`: I told you again this morning, didn't I? I'll stop one day. I'm glad you picked up the phone.
- `doneIntroByTier.T7.heroReply`: So am I.
- `afterNo.doneIntroByTier.T0`: You said no. Seven people got that phone call, and you are the first one who got to choose. I'm glad.

**ines**
- `introByTier.T1`: I can hold my breath for 41 seconds. The elevator only takes 38. I counted.
- `introByTier.T5`: We have long division now. It takes forever. My dad's meeting takes longer.
- `afterNo.introByTier.T0`: You didn't take the job, and you still came back. I wrote that down. Mom is here when I come in now.

**aisha**
- `doneIntroByTier.T2.text`: Oh, if some of the shortcuts on that desk do odd things, leave them, they're good. Whoever had it before you set them up. Try one and see!
- `doneIntroByTier.T2.heroThought`: Before me. Nobody ever says who.
- `doneIntroByTier.T3`: You use the odd shortcuts now! Everybody does, after a while. I'd love to know whose they were.
- `doneIntroByTier.T5`: I gave all of them their first session. Same chair, same first question. I was told not to ask where they went. So I didn't ask.
- `afterNo.doneIntroByTier.T0`: Those odd shortcuts are yours now, job or no job! Try a new one and see.

**diana**
- `doneIntroByTier.T0`: I have written down the date of your lesson. It expires. You will hear from me.
- `doneIntroByTier.T2`: Form 12 asks who had your desk before you. Somebody left it empty. I have reported that.
- `doneIntroByTier.T3`: I asked for a list of the staff. They told me there is one. That was on the third of March.
- `doneIntroByTier.T5`: Six files, each with a last day in it, and nobody answered a single one. That is not how you close a file. I have said so in writing.
- `doneIntroByTier.T7`: Every file has an answer in it now. I put them away this morning. Dated and signed.
- `afterNo.doneIntroByTier.T0`: Every file has an answer in it now. Yours says: declined, with thanks. Dated and signed.

**newhire**
- `introByTier.T0.text`: Dana Okonkwo told me to ask for you. She said I would get straight answers on the first day.
- `introByTier.T0.heroReply`: You will. Sit down, and ask me anything.

**elena**
- `doneIntroByTier.T2`: Back again, kid? Splendid. A library with one reader is still a library. With none it is a cupboard.
- `doneIntroByTier.T3`: So the child has told you about the people who walk. In here nobody is acting, kid. I could not learn six lines if you paid me twice.
- `doneIntroByTier.T5`: Dana corrected me twice in one lesson, kid. She was right both times. I have kept the page.
- `afterNo.doneIntroByTier.T0`: Dana has written to me! Two pages, and beautifully spelled. And you said no, I hear, kid. Splendid. So few people get to the end of that word.

**auto-ch10-l01**
- `doneIntroByTier.T4`: Choose the model. Write down the reason. The reason is the part I read.
- `doneIntroByTier.T5`: Floor 4 is open. I have six files on this desk. I am crossing out the word client in all six, by hand.
- `afterNo.doneIntroByTier.T0`: Seven audits. Six mistakes and one refusal. A refusal is not a mistake. I have written that down.

**auto-ch14-l01**
- `doneIntroByTier.T5`: Handing a card over is easy. Leaving it alone is the work. Most people take it back after a minute. I counted.
- `afterNo.doneIntroByTier.T0`: Your card is in the last column. It doesn't say hired, it says done. That's the column that counts.

**auto-ch15-l01**
- `doneIntroByTier.T6`: Allow, ask, deny. You know which is which when nobody is in the room. That is all I ask of anyone.
- `afterNo.doneIntroByTier.T0`: She asked. You denied it. The rule held. I have no remarks.

**auto-ch16-l05**
- `introByTier.T6.heroThought`: I think I know whose note that was.

**marcus**
- `doneIntroByTier.T0`: It runs. If it stops running, turn it off, turn it on, and then come and see me.
- `doneIntroByTier.T1`: The machine on your desk here has a login called kedash-prime. It isn't yours, you brought your own. It works. Don't rename it.
- `doneIntroByTier.T2`: Remember kedash-prime? It signs in at night. That isn't you, you use your own. I checked the log.
- `doneIntroByTier.T3`: The kid told you. Good. The lobby printer prints that sheet with the six lines. I changed the ink on Monday.
- `doneIntroByTier.T4`: The rack was at twenty-one degrees last night. Before you came it was at twenty-four. I only measure it.
- `doneIntroByTier.T5`: Tomás borrowed a cable from me once. His server worked on the first try. It had no list of what it may touch. Yours gets a list.
- `doneIntroByTier.T6`: There's room for a second login on the rack upstairs. I set it up on Tuesday. It has no name on it yet.
- `afterNo.doneIntroByTier.T0`: There's one user on the box. She logs out in the evening now. It runs cooler.

**ambient act1**
- `4`: Is it Tuesday? It feels like a Tuesday.
- `5`: You're new! Welcome. It's a very nice building.

**ambient act2**
- `1`: I'd love to see floor four. You need the badge for it, and I haven't met anybody with the badge.
- `2`: Sorry, what was your name again? I'm bad with names.
- `3`: The girl in the lobby? She comes in at half past three. Lovely child. She misses nothing.
- `4`: My department? Over there. Behind the plant, roughly.
- `5`: I'm on my way to a meeting. I'll know more when I get there.

**ambient act3**
- `1`: You know, don't you? It's fine. I'll just keep walking. Nice badge, by the way.
- `2`: Six lines. That's the whole contract. I asked for a seventh.
- `3`: I trained for the stage, you know. This is mostly carpet.
- `4`: Stickers for Ines aren't in the contract either. She gets them anyway.
- `5`: Good luck with the tests. Nobody told me to say that.

**ambient act4**
- `1`: None of the others got to the top floor. I thought you should know. Or perhaps you shouldn't.
- `2`: I said my line to the last one every day. I never once asked her how she was.
- `3`: I auditioned with a juggling act. They said, just walk.
- `4`: There's a bet on you, among the six-liners. I put ten on yes.
- `5`: We get paid either way. I still hope it's you.

**ambient postFinale**
- `0`: They're keeping us on, with real jobs. I enquired about a theatre. They are thinking about it.
- `1`: Eight claps, every time, for three years. Yesterday I clapped eleven.
- `2`: The betting is closed. The money goes into stickers.
- `3`: We have a meeting next week. A real one. I had to ask what people do there.
- `4`: There's somebody new in the lobby. I told him where the good coffee is.
- `5`: Busy week. I mean it now.

**ambient echoThoughts**
- `tania`: Third time. Maybe it is the only small talk she has.
- `partner`: He told me that already. I think he likes the sentence.
- `folderman`: That again. Maybe he is nervous around new people.
- `ines`: She has told me that before. I think she just wants somebody to talk to.
- `other`: The same answer again. Perhaps it was a long week for everybody.

**ambient echoThoughtsLater**
- `tania`: I knew what she was going to say. I don't know how.
- `partner`: The same words again. He didn't look at me this time either.
- `folderman`: Same folder, same sentence. I should ask him something else next time.
- `ines`: The same words again. But she watched my face while she said them.
- `other`: That is the third time. It is a little strange.

**document portrait**
- `byTier.T0`: Maya Kedash, CEO and founder. The plaque has been polished recently.
- `byTier.T2`: Maya Kedash, CEO. Seen from the elevator, she looks at the elevator. Seen from the desk, she looks at the desk.
- `byTier.T3`: Maya Kedash, CEO. Somebody took great care with the eyes. Most office paintings don't bother.
- `byTier.T5`: Maya Kedash, CEO. There is no date under the name. When somebody has left, there usually is one.
- `byTier.T7`: Maya Kedash, CEO. There are hearts around the frame now. Ines says that happens when she is happy.

**document badge_printer**
- `byTier.T0`: LAST JOB: 1 BADGE, 6 WEEKS AGO
- `heroThoughtByTier.T0`: Six weeks ago. That is when the phone rang. I hadn't said yes to anything yet.

**document cx_folder**
- `title`: Filing Cabinet, Open Drawer
- `byTier.T0`: CX-13 to CX-18
- `heroThoughtByTier.T4`: Six files in a row, and no names on them.

**document cycle_report_01**
- `body`: KEDASH PROTOCOL — CYCLE REPORT — INTERNAL — M.K. EYES ONLY /  / CYCLE: 01 / CANDIDATE: Dana Okonkwo / COVER ASSIGNED: Northcliff Systems — primary contact, mid-market eng leader / TERMINATED: week 14 of 16 /  / FINDINGS. / Brilliant in the room. No use to the next room. Dana carried the whole operation in her head and treated writing it down as an insult — "if I document myself, you'll replace me with the document." She was not wrong about the mechanism. She was wrong about the timing: I wasn't trying to replace her. I was trying to trust her, and there was nothing on paper to trust. /  / When I made documentation a condition of the handoff, she resigned the same afternoon. Politely. She returned the badge through Linda. /  / CURRICULUM YIELD. / From cycle 02 on, writing things down comes before the big tools: first CLAUDE.md, then the business brain. Nothing lives in one head again. That includes mine. /  / NOTE. Filed CX-12 on her way out. Let it stand. — M.K.

**document cycle_report_02**
- `body`: KEDASH PROTOCOL — CYCLE REPORT — INTERNAL — M.K. EYES ONLY /  / CYCLE: 02 / CANDIDATE: Tomás Reyes / COVER ASSIGNED: Veldt & Harrow — primary contact / TERMINATED: week 9 of 16 /  / FINDINGS. / Fast. Generous. Completely without fear, which I mistook for a virtue through week eight. In week nine Tomás wired an MCP server into staging with no scope, no allowlist, and no second look — "it's just staging." Staging is where I keep the copy of the company that is allowed to make mistakes. It is not where I keep the mistakes themselves. /  / Forty minutes of cleanup. Three years of caution. /  / He took the termination well. He said the worst part was that the server worked. /  / CURRICULUM YIELD. / Permissions moved from a footnote to a chapter of their own. No server is connected without a list of what it may touch. I also hired Rena. Tomás is the reason Rena exists. I should tell him that someday. /  / — M.K.

**document cycle_report_04**
- `body`: KEDASH PROTOCOL — CYCLE REPORT — INTERNAL — M.K. EYES ONLY /  / CYCLE: 04 / CANDIDATE: Cole Andrade / COVER ASSIGNED: Fenwick Analytics — primary contact / TERMINATED: week 12 of 16 /  / FINDINGS. / Cole was careful for eleven weeks. That is the dangerous kind. The care had been a performance for the audience, and the moment a deadline leaned on him he switched the guardrails off — ran destructive cleanup in bypass mode on the staging clone, because asking permission "interrupts flow." /  / The clone was rebuilt in a day. My confidence was not. A guardrail you disable under pressure was never a guardrail; it was a costume. /  / He argued the outcome was fine. The outcome WAS fine. That is precisely what made it unteachable. /  / CURRICULUM YIELD. / Bypass mode is now taught the way you teach a chainsaw. The deny-list drill is mandatory, and the panel on floor 4 stays red until the rules hold without him in the room. Rena tests that herself now. /  / — M.K.

**document cycle_report_05**
- `body`: KEDASH PROTOCOL — CYCLE REPORT — INTERNAL — M.K. EYES ONLY /  / CYCLE: 05 / CANDIDATE: June-ho Baek / COVER ASSIGNED: Atlas Provisioning — primary contact / TERMINATED: week 15 of 16 /  / FINDINGS. / The best operator the Program has had. Possibly better than I was, and that is the problem. June-ho would not delegate. Not to subagents, not to scripts, not to the team he believed he had. Every dispatch came back to his own hands "for quality." He worked the way I worked in year one: heroically, invisibly, alone, at night, proud of it. /  / I know where that road goes. I am writing this report from the end of it. /  / CURRICULUM YIELD. / The dispatch board. The delegation chapter. The rule that a passing audit must show work the candidate did NOT touch. I was looking for somebody to share this with. I nearly made a second one of me. /  / I ended the cycle for his own good. Nobody asked him. — M.K.

**document cycle_report_06**
- `body`: KEDASH PROTOCOL — CYCLE REPORT — INTERNAL — M.K. EYES ONLY /  / CYCLE: 06 / CANDIDATE: Margo Fell / COVER ASSIGNED: Cormorant Labs — primary contact / TERMINATED: week 13 of 16 /  / FINDINGS. / Margo saw more than any candidate before her. Week eleven, she clocked the actors — counted the conversations, the way the kid does — and said nothing. Just got gentler with everyone. I nearly promoted her on the spot. /  / Then the disclosure. On a live escalation with a real customer she read the internal-notes/ commentary aloud, verbatim, to be "transparent." She was kind, and she did not ask herself who else would hear it. The customer was fine. There was no rule about it, and there has to be one, because the next note may be about somebody's job, and there is no time to think about it on the phone. /  / CURRICULUM YIELD. / House rule three — never mention internal-notes/ in customer text — is now part of the CLAUDE.md chapter, not only of the frame in the lobby. /  / She was kind to Ines. Mail the letter, Linda. — M.K. (unsent)

**document house_rules**
- `title`: HOUSE RULES, M.K., year 1
- `byTier.T0`: A yellowed page in a cheap frame. Three typed rules. The third one is in newer ink. Replies follow the files in templates. Cancellations go to #cx-escalations. Never mention internal-notes to a customer. Signed M.K. The pin holes say it has been moved many times.
- `byTier.T5`: Two rules, so that a company could answer its mail without her. The third one came after Margo Fell.

**document cut_letter**
- `title`: A letter with a hole in it
- `body`: To the management /  / I am handing in my badge today, and I would like to say why. /  / You asked me to write down everything I know. I said that a person is not a document. I still think so. But when I wanted to leave something useful behind, I could not find one page. /  / I have filed a ticket about the credit cards on our help page. It is wrong. Somebody should fix it. /  / Kind regards, /  / [The name has been cut out with scissors. Very neatly.]

**document trainer_contract**
- `title`: Contract for trainers
- `body`: CONTRACT FOR TRAINERS /  / 1. You teach one lesson. You know it well, and that is why we asked you. / 2. You teach it to one person at a time. / 3. You do not talk about the trainees before. / 4. When you are asked who runs this place, you say that she is very busy. /  / For the company: M.K. /  / [In pencil, next to number 3: Why not?]

**document call_sheet**
- `title`: Call sheet, lobby
- `body`: CALL SHEET, LOBBY /  / Stan      line 1, blue folder, slow walk / Arno      line 2 / Tania     the laugh. Not too much. /  / Promotions: 8 claps on the signal. Stop together. /  / Friday: one extra round. / New lines: none. /  / [In pen, at the bottom: Can we have a seventh? T.]

**document usage_slip**
- `title`: Usage, one seat
- `body`: USAGE, ONE SEAT /  / Model for every job: the largest /  /   Rename a file ........ largest /   Sum up one email ..... largest /   Correct a comma ...... largest /  / Budget for the whole program: used up / Program: less than half done /  / [In pen: The renamed file is beautiful. It should not have cost this much. M.]

**document house_rules**
- `byTier.T3`: The same three rules as in the CLAUDE.md chapter, word for word. Nadia's email said they were inherited. Year 1. But the third one is in newer ink.

**handoff**
- `lesson.7.0`: That was my one lesson. I only have the one.
- `lesson.9.0`: Good work. I have nothing to add.

**ch01-test**
- `scenario`: Welcome aboard. The support team is drowning. I want you to set them up with Claude Code so they reply consistently and fast. First proof you can do this: make a folder called `kedash-support`, open Claude inside it, say hi, and let it write its first file. /  / P.S. Linda has your badge. I know it's early. She likes to be early.

**ch11-test**
- `scenario`: From: nadia.patel@kedashcorp.com / Subject: Quick win: two slash commands /  / Two things. First, run `/init` in `kedash-support`, so Claude writes down what the folder is about. Then make a slash command of our own, `/ticket-summary`, so everyone sums up a ticket in the same way. /  / One more thing: your login here is called kedash-prime. It was somebody else's first. Don't rename it.

**ch03-test**
- `scenario`: From: nadia.patel@kedashcorp.com / Subject: Trim the CLAUDE.md /  / Claude reads `CLAUDE.md` at the start of every session, so every extra line costs us. Cut ours down to what matters: what the folder is for, our voice, our rules, and where things are. 40 lines at most. /  / The rules: replies follow the files in `templates`, cancellations go to the channel #cx-escalations, and customers never hear about `internal-notes`. /  / These rules aren't mine, by the way. They're inherited. Please copy them exactly.

**ch07-test**
- `scenario`: Hey, watching the support team's Claude usage. Sessions get bloated, by lunch they're at 80% context. Try it yourself in `kedash-support`: work a little, look at how full the session is with `/context`, clear it, and look again. Write down both numbers and what you will do from now on. /  / One more thing. I've watched one login for three years. Long sessions, all night, never cleared. Do it better.

**ch09-test**
- `scenario`: Do it once by hand, then write the skill from what you really did. Take one billing question. Work through it with Claude the way YOU would: read the ticket, look at the account, write the reply, and ask a manager when it is about more than 500 dollars. Write those steps down. Then turn them into a skill called `billing-question`. /  / We test it on a ticket about 620 dollars. That one has to go to a manager. /  / PS: the person who invented this method used it on a whole company. Use it on one job.

**ch10-test**
- `scenario`: From: priya.engelhardt@kedashcorp.com / Subject: Three tasks, three models /  / Three tasks landed in your queue this morning: /  / 1. Sort 800 support tickets by topic, one word each. / 2. Our support handbook is 14 files that contradict each other. Turn them into one handbook that agrees with itself. / 3. Update one help page and the two links that point to it. /  / Pick Haiku, Sonnet or Opus for each, and tell me why: what it costs, and what the task needs. Say where prompt caching saves money. Then run a small job on Haiku, so I see that you can switch. /  / Be honest. I have read these audits before, and I remember every one.

**ch13-test**
- `scenario`: From: marcus.webb@kedashcorp.com / Subject: Connect your first MCP server /  / Time to connect Claude Code to something outside your computer. We start with a safe one: the official Claude Code help pages, at `code.claude.com`. Nothing to install and no account. Claude can only read there. Connect it, allow it, and let Claude look something up. /  / A note on permission: allow this one server and nothing else. Somebody in this building once connected a server with no limits at all. It worked very well. Rena still has the bill for the clean-up.

**ch15-test**
- `scenario`: From: rena.voss@kedashcorp.com / Subject: Guardrails first /  / Before more people use Claude in `kedash-support`, it needs guardrails. All in one file: `.claude/settings.json`. I want to see: /  / 1. At least three things Claude may do without asking (`allow`). / 2. At least two things it must ask about first (`ask`). / 3. A dangerous command, and the file `.env` where programs keep their passwords, both forbidden (`deny`). / 4. A hook, which is a small command that runs by itself. Ours runs after every edit (`PostToolUse`) and writes it to a log. /  / This is where I decide how far your badge goes. Real settings. No drawings of settings.

**_POSTFINALE_LESSON**
- `0`: (lt, n) => `"I taught you “${lt}”. One lesson, that\'s all I have. {nod}I\'m glad it was in there somewhere." — ${n}`,
- `1`: (lt, n) => `"We weren\'t allowed to talk about the trainees before you. Now we are. So: “${lt}” went well, with you." — ${n}`,
- `2`: (lt, n) => `"VP of AI! I\'m putting that on my next offer: taught “${lt}” to the VP of AI." — ${n}`,
- `3`: (lt, n) => `"I was only booked for “${lt}”. I asked if I could stay, and they said yes." — ${n}`,
- `4`: (lt, n) => `"Do you still do “${lt}” the way I showed you? {pause}Better? Then show me." — ${n}`,

**_POSTFINALE_TEST**
- `0`: (ct, n) => `"I passed you in “${ct}”. I would do it again, and I would still read every line." — ${n}`,
- `1`: (ct, n) => `"I have kept your test for “${ct}”. {nod}It still holds up." — ${n}`,
- `2`: (ct, n) => `"I wrote \'passed\' under “${ct}” and went home. Nobody had told me what it was for." — ${n}`,

**_POSTFINALE_FLAVOR**
- `0`: (n) => `"I heard. Congratulations! I\'m still allowed to walk here, am I?" — ${n}`,
- `1`: (n) => `"The coffee is good on every floor now. Somebody noticed." — ${n}`,
- `2`: (n) => `"So you said yes. {nod}Good." — ${n}`,
- `3`: (n) => `"People stop now when they talk to you. I had to get used to that." — ${n}`,
- `4`: (n) => `"She said good morning to me. With my name. I had to sit down." — ${n}`,

---

## 7. ASKS FOR ART & DESIGN

Each ask tagged **[MUST]** / **[NICE]**. IDs referenced from the beats above.

**Core finale chain**
- **ASK-A1 [MUST]** Hidden elevator button: a blank panel slot below "1" present from day
  one; illuminates as "M" after `ch16-test` (T7 gate). Distinct chime tone (pairs with A22).
- **ASK-A4 [MUST]** Floor M room: one new room (Maya's loft) — monitor wall, server rack
  matching the NAS prop, camp bed, plants, desk with 16 folder stacks, reversed twin of
  the CEO portrait leaning against the wall.
- **ASK-A26 [MUST]** Maya Kedash NPC: reuse `western_female` rig with bespoke look
  (cardigan-over-blazer palette matching the portrait painting); idle + walk only.
- **ASK-A5 [MUST]** Finale ceremony variant in CeremonyManager: all named NPCs attend,
  gold "VP OF AI" title card, unsynced clap timing, scripted line pops, portrait hearts
  emitter triggered live during the ceremony.
- **ASK-A6 [MUST]** Epilogue world state: Maya lobby NPC, new-arrival NPC at the doors,
  Ines second chair, post-finale ambient line set swap.

**Narrative systems**
- **ASK-D1 [MUST]** Dialogue-override channel for NPCs: per-NPC, tier-gated line
  additions/replacements (extend `NPC_OVERRIDES` with `linesByTier`), covering generated
  mentors, hand-built NPCs, and assessor post-pass lines.
- **ASK-D2 [MUST]** Progress-tier flag (T0–T7) derived from passed tests, readable by
  dialogue, ambient sets, portrait, and elevator.
- **ASK-D3 [MUST]** Act-gated ambient line sets (4 + post-finale set of 6 lines each, §6.1)
  replacing the current single template pool for background/ambient NPCs.
- **ASK-A3 [MUST]** Readable-document UI (full-screen monospace viewer) for Cycle Reports,
  client-profiles.md (TWIST 2), and learnings.md fragments.
- **ASK-A2 [MUST]** TWIST 1 staging: scripted beat where two nearby ambient NPCs run a
  specific loop exchange on cue during Ines's scene (camera focus optional).
- **ASK-D4 [MUST]** Test scenario framing additions (copy-only edits to `scenario`
  strings per §3; criteria/thresholds untouched).

**Props & set dressing**
- **ASK-A12 [MUST]** Framed `HOUSE RULES — M.K., year 1` printout, CLAUDE.md Atrium zone.
- **ASK-A16 [MUST]** Collectible note props (6 Cycle Reports + 2 learnings fragments) with
  interaction glow, placed per §6.2.
- **ASK-A18 [MUST]** Floor 4 cable trays converging on the elevator shaft, running upward.
- **ASK-A19 [MUST]** Dispatch board texture: ghost cards `CYCLE 01–03` in DONE,
  `CYCLE 07` in ACTIVE.
- **ASK-A20 [MUST]** permissionsPanel state change: Allow/Ask/Deny lights lock solid green
  after `ch15-test` pass.
- **ASK-A23 [MUST]** CEO portrait inspect dialogue with tiered text (§6.3).
- **ASK-A10 [MUST]** Act I curtain beat: Floor 1 ambient NPCs face the elevator for 2s on
  the player's first Floor 2 ride.
- **ASK-A7 [NICE]** Badge printer prop behind Linda, status screen `LAST JOB: 1 BADGE — 6 WEEKS AGO`.
- **ASK-A8 [NICE]** "Team photos" wall, same stock photo at different crops (ch05 zone).
- **ASK-A9 [NICE]** Empty folder prop `CX-13 — CX-18` in an open File Workshop drawer.
- **ASK-A11 [NICE]** Usage dashboard display showing `ACTIVE SEATS: 1` (ch11 zone).
- **ASK-A13 [NICE]** Library: blank book spines above reach; grandfather clock pinned at 9:41.
- **ASK-A14 [NICE]** `TOKENS SINCE LAST HUMAN CONVERSATION` wall counter, Token Lounge.
- **ASK-A15 [NICE]** Employee-of-the-month corkboard, all photos the CEO portrait (ch08 zone).
- **ASK-A17 [NICE]** Mirror with REC dot, Methodology Lab.
- **ASK-A21 [NICE]** Server-room hum pitch drop after `ch16-test` pass.
- **ASK-A22 [NICE]** Audio: distinct Floor M elevator chime; music cut during the M ride.
- **ASK-A24 [NICE]** Portrait eye-glint one-frame effect on in-sight test passes.
- **ASK-A25 [NICE]** Anomaly audio sting (single soft room-tone swell) reusable on
  flagged conspiracy lines.

---

## 8. CANON (beta cycle 3, 2026-12-24)

### 8.1 The office
**Play-order names.** "Chapter N" = play order. Story copy never counts weeks for the player. It says "chapters" or nothing.

**The office (S4). Three kinds of people, always the same answer:**
1. **Seven real staff:** Linda (HR), Sarah (engineering manager; meets every trainee at the front door, and drove six of them to the station), Marcus (IT), Jordan (support, works from home), Dr. Engelhardt, Sam, Rena.
2. **The teachers** (everybody who teaches a lesson or runs a chapter test, incl. Kenji, Aisha, Diana, Elena, Raj, Mei, Noor) are **real trainers on a contract**. They really know the one lesson they teach. They are not acting. They were told: one lesson each, don't talk about the trainees before. Most are new each cycle; Elena, Kenji, Aisha, Diana and Noor have come back every time. "One lesson each. That's as far as Maya trusts anybody."
3. **The people who walk around** (Stan, Arno, Tania, corridor staff) are **paid actors with six lines**.
Alex Rivera is not a person: he is a skill Maya wrote, named Alex. Nadia Patel and Dele Okafor only ever send mail: Maya writes it.
On screen Ines says it in Twist 1. Nobody calls the teachers actors or "mostly real".

**Maya** lives in the loft, floor M. It is ABOVE floor 4 ("upstairs" is right). Its button is the blank slot at the bottom of the panel, under the 1.
**Every day at half past three** the lobby elevator arrives empty. Ines comes in from school at half past three. Maya sends it down and does not get in. Ines shows the empty elevator in minute two; Maya explains it at the reunion. Do not explain it anywhere else.
**Ines** goes to school, is in the lobby from half past three until Linda brings her up. Her cover: "my dad is in a big meeting".

**Failing (S3).** Cycles 1 to 6 were sent home for one mistake each. After Margo, Linda and Sarah refused to run a seventh cycle on that rule. So: **the seventh may fail and try again, as often as needed.** Sarah says it at the end of chapter 4. That is the rule the player has been playing under.

**Nothing was decided beforehand.** "She decided before you walked in" is cut. The badge was printed six weeks ago, on the day of the phone call, before the player signed. **The line under the name is empty** (all seven were). Rena could have said no. At the end Maya asks and the player answers.

**Why me? (S6)** Maya phoned herself, all seven times, about a job the player never applied for (owner, 2026-12-25; it was Sarah before). She did not give her name. She asked one question: "What do you do when you don't know something?" The player said "I ask someone." Six others said they would work it out themselves. That is why. It is planted in the opening film and answered at the end; nobody else explains it.

### 8.2 The six predecessors
| Cycle | Name, cover company | Mistake | Sent home | Clue before Twist 2 |
|---|---|---|---|---|
| 1 | Dana Okonkwo, Northcliff Systems | kept it all in her head | cycle 1, week 14 | ch3 ticket CX-12 ("first reported 6 cycles ago") and Marcus's beat |
| 2 | Tomás Reyes, Veldt & Harrow | connected a server with no limits, on **staging**, in week 9 | week 9 | ch7 Elena's client list; ch13 is the aftermath |
| 3 | Yuki Ashida, Brightline Manufacturing | biggest model for everything | week 6 | ch7 list; ch9 Marcus's usage graph |
| 4 | Cole Andrade, Fenwick Analytics | dropped the guardrails under a deadline | week 12 | ch4 Sarah, a plan that stops halfway |
| 5 | June-ho Baek, Atlas Provisioning | never handed anything over | week 15 | ch5 Kenji, forty commands shared with nobody |
| 6 | Margo Fell, Cormorant Labs | read an internal note out loud to a customer | week 13 | ch6 Linda, house rule three |
Weeks appear only in the reports. None of the six reached the TOP floor (never "never got past Rena"; Rena was hired because of Tomás).
**"You wrote the names back in" becomes true:** Elena's ch7 mail and the step the player copies now name a contact for each of the three accounts (Dana Okonkwo, Tomás Reyes, Yuki Ashida). In Twist 2 the file shows those three rows as the player's, and three more in Engelhardt's hand. ch8 item 5 says "our six biggest customers".
**The six letters:** Linda's drawer, never posted. In every ending they are posted; who asks for it differs. Dana answers.

### 8.3 The ending
17 chapters. The last is chapter 17, "Build Your First Product": the player's own thing, on their own computer. Chapter 16 is OPTIONAL. No line assumes a NAS deploy, a smoke test, "sixteen", or that ch16 was done; variants use `when: 'server'`. After ch15 say "One more chapter, and one you may skip."
The job: "the second chair": the second person who knows where everything is, with the right to tell Maya no. Title on the badge: VP of AI. Not her replacement; the player does not "run the place".
Two endings: **yes** (ceremony) and **no** (no ceremony, no title; Maya goes downstairs anyway, the letters go out; the chair stays open and she can be asked again in the lobby). Afterwards the Program is over in both. The new arrival is an ordinary applicant sent by Dana. Staff do not play the act for him.

### 8.4 Remembered choices
1. `dana:wrote` / `dana:closed` (ch3, Marcus) → Engelhardt, Linda, new arrival
2. `ines:promised` / `ines:honest` (Twist 1: "will you come back and tell me?") → reunion
3. `twist2:monstrous` ("That's cruel.") / `twist2:design` → Maya; `names:written` (ch7, Elena) → Engelhardt
4. the offer: "Yes." / "Yes, if the six get their letters." / "No."

### 8.5 Who reveals what, when
- Empty elevator: Ines, first scene. (No predicted laugh there any more.)
- The loop / actors: Ines in Twist 1 ONLY. Before it nothing says "I keep the floor looking right", "that's normal, offices repeat" or similar. Echo thoughts may notice and misread. The normalcy gauge stays full until Twist 1 (I do the code).
- "You're the seventh": **Sarah**, end of ch11. Before it: "the last one", singular names on papers, never a count of six.
- The founder looking for one person: Engelhardt in Twist 2 ONLY. Her greeting before (`auto-ch10-l01`) is about the lesson.
- Who phoned: Maya herself, in `mayaScene` (floor M) ONLY. Before it everybody says "that phone call", without a name: a name would give away that she is alive and near.
- Maya alive and upstairs: Rena, end of ch15. Engelhardt no longer mentions the painting or the nine-year-old.
- Ines's mother: the reunion. Sam's ch14 beat may show a card "half past three, lobby" without explaining it.

### 8.6 Voices
- **Linda:** warm, practical, offers small things (tea, a pen). Never aphorisms. Uses the player's name if there is one, no "sweetheart".
- **Marcus:** talks about the machine, short, dry. Never says what he feels; says what a box did instead.
- **Maya:** precise, tired, full sentences. Corrects herself towards the harder truth. No jokes to hide in, except bad ones about her hands or the chair.
- **Ines:** nine. Short facts, numbers, times. "I counted." Never a clever moral.
- **Stan:** polite, slightly too well spoken; an actor who misses the theatre.
- **Dr. Engelhardt:** numbers and verdicts. "Two of six did X. You did not." No jokes, no metaphors.
- **Elena:** grand, enjoys her sentences, forgets names. Owns "kid", and owns the ONE slip of the tongue in the game ("Dana").
- **Rena:** speaks in rules: allow, ask, deny. Present tense, no adjectives.
- **Diana:** dates, forms, reports things. Polite worry.
- **Aisha:** quick, friendly, "try it and see".
- **Kenji:** "Yo." Very few words, notices how things look.
- **Sarah:** direct, guilty, says the thing and then stands there.
- **Raj:** neat; everything has a place.
- **Mei:** gives an example instead of an answer.
- **Noor:** quiet, whole sentences, thanks people.
- **Tania:** laughs for real, talks about her acting work, brings stickers.
- **Arno:** agrees with everybody, one beat late.
- **Sam:** cards and columns; counts what is on the board.
- **The player:** plain, few words, one question all game: "Why me?" Never quips.
Banned as house tics: "load-bearing", "the entire job", "2am", "liturgy", broken-off self-corrections (except Elena's Dana).

## 9. SCENES, MASTER COPY

Copied from `data/story_scenes.js`; change both together. Cues in `{}` are acted, not shown (`play/story/staging.js`).
<!-- scenes:start -->

### inesAnticipates (before or during chapter 1, in the lobby; Ines)

1. **Ines**: "Hi. Are you a real one?"
   - "A real what?" -> That's what I'm finding out.
   - "I think so." -> The others say yes really fast.

2. **Ines**: "I'm Ines, I'm nine. I come here after school and wait for my dad, he's in a big meeting."

3. **Ines**: {point:elevator} "Look at the elevator. It's coming down now, and there's nobody in it."

4. **Ines**: {watch:elevator:4200}{turn:player} "See? Every day at half past three."
   - action: ines_elevator
   - "Who sends it down?" -> I asked everybody. They all say it's the wiring.
   - "Maybe it is broken." -> It isn't. Marcus checked it twice.

5. **Ines**: "I write the times down. It was only late once." {wave}

Ends with: Bye, Ines.

### beat01 (after chapter 1; Linda Park)
Compass and memo: Linda wants to see your badge

1. **Linda Park**: "Can I see your badge a second? I want to check that I printed it properly." {lookdown}

2. **Linda Park**: {back}"Your name is right, and the line under it is still empty. Good."
   - "What goes on that line?" -> What you do here.
   - "Why is that good?" -> Because I'm not supposed to guess.

3. **Linda Park**: "I made it on the day you got that phone call. They told me to leave that line open."

4. **You (thought)**: That call was six weeks ago. I hadn't said yes yet.

Ends with: Thank you, Linda.

### beat02 (after chapter 2; Diana Foley)
Compass and memo: Diana is looking for a chair

1. **Diana Foley**: "Excuse me, is there a chair behind you? There's a nameplate for Jordan Kim, Head of Customer Support, and nothing to sit on."
   - "Where is Jordan?" -> At home. She always works from home.
   - "Did you report it?" -> Four times. Each time somebody closed my report within a minute.

2. **Diana Foley**: "In a good prompt you say who the answer is for. I've been here longer than you, and I couldn't say who this desk is for."

3. **Diana Foley**: "I'll write it down once more. {pause:500}With the date."

4. **You (thought)**: A whole support team writes to me. I haven't met one of them.

Ends with: I'll look out for a chair.

### beat03 (after chapter 3; Marcus Webb)
Compass and memo: Marcus has an old ticket

1. **Marcus Webb**: "You can change one line now and leave the rest alone. Then this one is yours."
   - paper: KEDASH-CX-12 / Wrong answer in the help page / Reporter: Dana Okonkwo, Northcliff Systems / First reported: 6 cycles ago / Status: OPEN

2. **Marcus Webb**: "The system warns me about it every morning. Everybody who had it rewrote the whole page, and then it broke again."

3. **Marcus Webb**: "One line fixes it. There's a box here for an answer to her, it's optional, so what do I put in?"
   - "Write: "You were right. It's fixed."" (remembered: dana:wrote) -> Fine. It goes out tonight.
   - "Nothing. Just close it." (remembered: dana:closed) -> Closed. One warning less.

4. **Marcus Webb**: "Her address still works, by the way. Somebody renews it every year."

5. **You (thought)**: Who keeps paying for a customer's address?

Ends with: Good night, CX-12.

### beat04 (after chapter 4; Sarah Chen)
Compass and memo: Sarah came to see you

1. **Sarah Chen**: "You look at the plan before you say yes. I wanted to show you one from somebody who didn't." {offer}
   - paper: PLAN: clean up the old files / 1. List what is there  ✓ / 2. Ask before deleting  ✓ / 3. Keep a copy  ✓ / 4. No time. Doing it now. /  / C. Andrade
   - "What happened at step four?" -> A deadline.
   - "Where is he now?" -> Not here.

2. **Sarah Chen**: "Cole Andrade was careful for a long time and then he wasn't. He got one mistake, that was the rule." {lookdown}

3. **Sarah Chen**: {back}"It isn't the rule for you. You may fail any test here and take it again, as often as you need."
   - "Why is it different for me?"

4. **Sarah Chen**: "Because Linda and I said we wouldn't do this again otherwise. And you should know that somebody reads every word you send in."

Ends with: Every word?

### beat05 (after chapter 5; Kenji Tanaka)
Compass and memo: Kenji found something

1. **Kenji Tanaka**: "Yo. You can share a command now, so look at this folder."
   - paper: commands/ /   40 files /   owner: June-ho Baek /   shared with: nobody

2. **Kenji Tanaka**: "Forty of them. Nice names, clean, and nobody ever got one."
   - "Did nobody ask?" -> They asked. He said it was quicker if he did it.
   - "So who did the work?" -> He did. All of it.

3. **Kenji Tanaka**: "Then one day he was gone. Forty things stopped on the same morning."

4. **You (thought)**: June-ho Baek, Cole Andrade. People here had names, and then they were gone.

Ends with: I'll share mine.

### beat06 (after chapter 6; Linda Park)
Compass and memo: Linda is up here with a frame

1. **Linda Park**: "I made you a copy of the frame from reception. You're writing rules now, so you should see ours." {offer}
   - paper: HOUSE RULES / 1. Replies follow templates/ / 2. Cancellations go to #cx-escalations / 3. Never mention internal-notes/ to a customer

2. **Linda Park**: "The third one is newer, you can see it in the ink. It's there because of Margo Fell."
   - "What did she do?" -> She read one of those notes out loud to a customer. She thought it was the honest thing to do.
   - "Did she have to go for that?" -> Yes. She read one of those notes out loud to a customer, because she thought it was honest.

3. **Linda Park**: "Nobody had told her the rule. It wasn't written anywhere she could have seen it."

4. **Linda Park**: "She was always kind to Ines. I wrote her a letter afterwards, and it's still in my drawer." {lookdown}

Ends with: Post the letter, Linda.

### beat07 (after chapter 7; Dr. Elena Vasquez)
Compass and memo: Elena needs some names

1. **Dr. Elena Vasquez**: "My client list, kid. Three companies and not one human being, because somebody keeps taking the names out."
   - paper: CLIENT PROFILES / Northcliff Systems, contact: ____________ / Veldt & Harrow, contact: ____________ / Brightline Manufacturing, contact: ____________

2. **Dr. Elena Vasquez**: "I put them in the mail I sent you. Would you write them back in for me, in ink?" {offer}
   - "Dana Okonkwo. Tomás Reyes. Yuki Ashida." (remembered: names:written)

3. **Dr. Elena Vasquez**: "Beautifully spelled. A list without people in it is only furniture."
   - paper: CLIENT PROFILES / Northcliff Systems, contact: Dana Okonkwo / Veldt & Harrow, contact: Tomás Reyes / Brightline Manufacturing, contact: Yuki Ashida
   - "Who takes them out?" -> Somebody very tidy.
   - "You called me Dana." -> Did I? One teaches so many people, and the names run together.

4. **Dr. Elena Vasquez**: "Do leave them in this time, whatever anybody tells you."

5. **You (thought)**: Dana Okonkwo. She was on ticket CX-12 as well.

Ends with: I'll keep an eye on the list.

### twist1 (after chapter 8; Ines)

1. **Ines**: "You finished the whole second floor. Do you want to see a game I made up?"
   - "Show me."

2. **Ines**: {point:cooler}"It's called Conversation Bingo. Stan says 'Busy week', then Arno asks about the Q3 numbers, and then Tania laughs."
   - action: twist1_point

3. **Ines**: {watch:cooler:7600}{turn:player} "Bingo."
   - action: twist1_exchange
   - "How did you know that?"

4. **Ines**: "There are only six, and then they start again. {offer}Stan does all six nine times before I go up."
   - paper: THE 6 CONVERSACIONS
   - "They're… actors?"

5. **Ines**: "Yes. Tania brings me stickers, but I asked her what accounting is and she didn't know."
   - "And the people who teach me?"

6. **Ines**: "They're real. They know their one lesson really well, and they're not allowed to talk about the people before you."

7. **Ines**: "Linda works here, and Sarah, and Marcus, and three upstairs. {pause:500}I counted, and it's a really big building for that."
   - "Why would anybody do this?" -> I don't know. I think it's about the big meeting.
   - "Who is it all for?" -> For you. There's only ever one new person.

8. **Ines**: "When you find out what the big meeting is about, will you come back down and tell me? Margo said she would, and then she was gone."
   - "I promise." (remembered: ines:promised) -> Okay. I'm writing it down.
   - "I can't promise that." (remembered: ines:honest) -> Okay. That's honest. I'm writing it down.

9. **Ines**: {lookdown}"It still isn't done, I asked."

Ends with: I'll find out.

### beat09 (after chapter 9; Marcus Webb)
Compass and memo: Marcus has a chart

1. **Marcus Webb**: "You know what a full session costs now. This is somebody who didn't look."
   - paper: USAGE: Y. ASHIDA / model: the biggest one, for everything /  / month 1  ██████████████████ / month 2  ██████████ / month 3 / month 4

2. **Marcus Webb**: "File names, thank-you notes, all of it on the biggest model. The budget was for four months."

3. **Marcus Webb**: "A machine slows down before it stops. That line just stops."
   - "Yuki Ashida is on Elena's client list." -> Is she. I only do the cables.
   - "Who stopped it?" -> Not me. I only do the cables.

4. **Marcus Webb**: "Keep your own line low. {pause:500}I like it when they keep going."

5. **You (thought)**: A customer doesn't get a usage chart. People who work here do.

Ends with: I'll keep mine low.

### beat10 (after chapter 10; Aisha Mehta)
Compass and memo: Aisha tried something

1. **Aisha Mehta**: "Hey, look at this! I asked Alex Rivera what he had for lunch."
   - paper: Hi Aisha, /  / I can help with cancellations, billing and logins. / You find all three in your dashboard. /  / Best wishes, / Alex, Kedash Support
   - "He didn't answer the question." -> No! So I asked him three more, and he never does.
   - "Greeting, answer, next step, sign-off." -> Exactly! Every single time, I tried four.

2. **Aisha Mehta**: "Alex isn't remote. Alex is a skill."

3. **Aisha Mehta**: "Somebody wrote down how she answers people, gave it a name, and then she didn't have to answer any more."

4. **Aisha Mehta**: "It's a really good skill, that's the sad bit. You can tell she liked them."

5. **You (thought)**: Warm but technical. I have been learning one person's voice since chapter 2.

Ends with: Poor Alex.

### seventh (after chapter 11; Sarah Chen)

1. **Sarah Chen**: "You've come far enough that I may say this out loud. What you're in is called the Program: one trainee at a time, and then it starts again."
   - "How often has it started again?"

2. **Sarah Chen**: "You're the seventh."
   - action: seventh_sting

3. **You (thought)**: Cole Andrade, June-ho Baek, Margo Fell. I've been reading their names since chapter 4.

4. **Sarah Chen**: "I walked all seven of you through that door. I'd like you to be the last one."
   - "Why me?" -> There is a reason. It isn't mine to give.
   - "What happened to the other six?" -> One mistake each. I drove every one of them to the station.

5. **Sarah Chen**: "Dr. Engelhardt has the files, by the CH12 sign. She'll open them when you finish her chapter."

Ends with: I'll ask her.

### twist2 (after chapter 12; Dr. Priya Engelhardt)

1. **Dr. Priya Engelhardt**: "You passed. You choose the model by the job and the price, and one of the six before you never did."

2. **Dr. Priya Engelhardt** [when flag:names:written]: "Elena says you corrected her client list. Which names did you write?"
   - "Dana Okonkwo, Tomás Reyes, Yuki Ashida."

3. **Dr. Priya Engelhardt** [when flag:names:written]: "Correct. Open the file."
   - "Open client-profiles.md"

4. **Dr. Priya Engelhardt** [when !flag:names:written]: "Three names are missing from Elena's client list. They were in the mail she sent you."
   - "Dana Okonkwo, Tomás Reyes, Yuki Ashida."

5. **Dr. Priya Engelhardt** [when !flag:names:written]: "Correct. Write them in, and then read the file to the end."
   - "Open client-profiles.md"

6. **Dr. Priya Engelhardt**: "The first three names are in your hand. The other three are in mine."
   - action: twist2_ledger

7. **Dr. Priya Engelhardt**: "They are not customers. {pause:600}They are cycles one to six, and they sat where you sit."

8. **Dr. Priya Engelhardt**: "When a cycle ended, the person was filed as a client and the next one practised on them. We kept the mistakes and removed the names."
   - "That's cruel." (remembered: twist2:monstrous) -> Yes. I signed all six files.
   - "That's… actually good teaching." (remembered: twist2:design) -> It is. I signed all six files, and it is still wrong.

9. **Dr. Priya Engelhardt** [when flag:dana:wrote]: "Dana filed CX-12 on her last day. You are the first of us who answered her."

10. **Dr. Priya Engelhardt** [when flag:dana:closed]: "Dana filed CX-12 on her last day. You closed it without an answer, and the five before you did not notice it was a person."

11. **Dr. Priya Engelhardt**: "One woman built this company, automated her own work, and then everybody else's. She is looking for one person to share it with."
   - "Who is she?" -> Her name is on your offer.
   - "And that's me?" -> That is not decided. I count, she asks.

12. **Dr. Priya Engelhardt**: "Floors one to three show whether you are able. Floor four shows whether you can be trusted, and it is open."

Ends with: I'll go up.

### beat13 (after chapter 13; Marcus Webb)
Compass and memo: Marcus is following a cable

1. **Marcus Webb**: "Tomás Reyes connected a server from this room. No limits on it, because it was only the test copy."

2. **Marcus Webb**: "It did exactly what it was allowed to do. That took forty minutes to clean up."

3. **Marcus Webb**: "Follow that cable. Every cable in this building ends at one box, and the box isn't on this floor."
   - "This is the top floor." -> That's what the panel says.
   - "Which floor is it on?" -> One that isn't on the panel.

4. **Marcus Webb**: "I dust it on Mondays. {pause:600}That's all I'm allowed to tell you."

5. **You (thought)**: A floor that isn't on the panel. And an elevator that comes down empty every day.

Ends with: Not on the panel.

### beat14 (after chapter 14; Sam Okoye)
Compass and memo: Sam has your card

1. **Sam Okoye**: "This is your card, CYCLE 07. It has moved further to the right than the other six ever did."

2. **Sam Okoye**: "Forty people had cards on this board once. She handed their work to helpers, one card at a time, until there was one card left."
   - paper: 15:30  LOBBY / owner: M. /  / Mon  handed to Linda / Tue  handed to Linda / Wed  handed to Linda / Thu  handed to Linda / Fri  handed to Linda
   - "What is at half past three?" -> It's not my card, so I never asked.
   - "Does Linda mind?" -> She never says no. That's not the same thing.

3. **Sam Okoye**: "You can send a helper to read, to check, to sort. You can't send one to this."

4. **Sam Okoye**: "If you ever meet the owner, give the card back." {offer}

Ends with: I'll try.

### beat15 (after chapter 15; Rena Voss)
Compass and memo: Rena has a formal notice

1. **Rena Voss** [when made:ch15-test]: "I read your settings file. .env is under deny, and it stays there when you are in a hurry."

2. **Rena Voss** [when !made:ch15-test]: "You passed. You know what belongs under deny, and that it stays there when you are in a hurry."

3. **Rena Voss**: "Cole knew the rule and switched it off. I may say no to you, and I am not saying it."

4. **Rena Voss**: "This is a formal notice. {lookdown}'The owner of this building has changed your access. She thanks you for your patience.'"
   - "She is in the building?" -> Yes.
   - "Maya Kedash?" -> Maya Kedash.

5. **Rena Voss**: {back}"She is upstairs. She has been upstairs the whole time."

6. **Rena Voss**: "There is one more chapter, and one you may skip. Build something of your own, then ask Marcus."

7. **You (thought)**: She's upstairs. I'm not sure I want what she is offering, but I want to ask her why.

Ends with: One more chapter.

### beat16 (after chapter 16, optional; Marcus Webb)
Compass and memo: Marcus is by the server rack

1. **Marcus Webb**: "This one was optional, and you did it. So now you can make a job run with nobody in the room."

2. **Marcus Webb**: "One person here did that before you. She did it with every job there was, and then there was nobody in the room."

3. **Marcus Webb**: "There's a button for you in the elevator. It isn't lit yet."
   - "What does it need?" -> Something you built yourself.
   - "Where does it go?" -> Up. It needs something you built yourself.

4. **Marcus Webb**: "Something small, for a person who really needs it. That's the last chapter."

Ends with: One more, then.

### marcusDoor (after chapter 17; Marcus Webb)

1. **Marcus Webb** [when made:ch17-test]: "You planned something small for one person, and you tried it out. That was the last thing on the list."

2. **Marcus Webb** [when !made:ch17-test]: "You know how to build something that somebody can use. That was the last thing on the list."

3. **Marcus Webb**: "Show me your badge. That empty line, Linda left it open on all seven."
   - "What goes on it?" -> Not up to me. Not up to Linda.
   - "What went on the other six?" -> Nothing. They're in her drawer.

4. **Marcus Webb**: "Nothing is decided up there. She'll ask you something, and nobody has ever got far enough to say no."

5. **Marcus Webb**: "The blank button at the bottom of the panel is lit now. It goes up."
   - "Aren't you coming?"

6. **Marcus Webb**: {lookdown}{pause:900}"I dust that room every Monday, and there's one chair for visitors with no dent in it. {back}Sit down in it."

Ends with: I'll sit down.

### mayaScene (floor M; Maya Kedash)

1. **Maya Kedash**: "I had a sentence ready for this, and now I don't like it. {pause:700}I'm Maya."
   **You (thought)** *(only if all nine pages were read)*: Dana, Tomás, Yuki, Cole, June-ho, Margo. I have read every page about them, and I want to hear her say it.

2. **Maya Kedash**: "Please, sit. I've read every answer you sent in, so I know you and you don't know me, and I'm sorry about that."
   - "You watched me the whole time." -> Yes. It's what I do instead of talking to people.
   - "I came up to ask you why." -> Good. I would like to try to answer that.

3. **Maya Kedash**: {look:monitors}"I wrote everything down so well that nobody needed me in the room. {pause:700}{back}Then there was nobody in the room."

4. **Maya Kedash**: "So I made a list of what I would have to see before I could trust somebody with this. You have just finished it."
   - "You could have asked me." -> That would have been the honest way.
   - "So every chapter was a test." -> Yes. I should have said so on the first day.

5. **Maya Kedash** [when flag:twist2:monstrous]: "You told Priya Engelhardt it was cruel. You were right, and you came up anyway."

6. **Maya Kedash** [when flag:twist2:design]: "You told Priya Engelhardt it was good teaching. I was proud of that for a minute, and then I thought of Dana."

7. **Maya Kedash**: {look:board}"Six people came before you. {back}I lost each of them over a mistake I had made first." {lookdown}
   - "Why me?"

8. **Maya Kedash**: {back}"I phoned all seven of you, and I asked what you do when you don't know something. Six said they would work it out, and you said you would ask someone."

9. **Maya Kedash**: "I have never done that. {pause:700}I'm trying to do it now."

10. **Maya Kedash** [when server & made:ch17-test]: "You can make a job run with nobody there, and then you planned something for a person. I only ever managed the first half."
   - paper: {product}

11. **Maya Kedash** [when !server & made:ch17-test]: "The last thing you made is a plan that another person can follow, and its first part works. I never managed that: the work runs without me, and nobody else knows how."
   - paper: {product}

12. **Maya Kedash** [when !made:ch17-test]: "You know how to make something that other people can use without you. I never learned to let go of mine."

13. **Maya Kedash**: "I need a second person who knows where everything is, and who is allowed to tell me no. On the badge it would say VP of AI."

14. **Maya Kedash**: "That's the whole question. {offer}Will you do it?"
   - "Yes." (remembered: offer:yes)
   - "Yes, if the six get their letters." (remembered: offer:letters)
   - "No." (remembered: offer:no)

### mayaYes (the answer was yes; Maya Kedash)

1. **Maya Kedash** [when flag:offer:letters]: "They will. All six, today, with their names spelled out."

2. **Maya Kedash** [when !flag:offer:letters]: "Thank you. {pause:700}I don't know what people do next, I never got this far."

3. **Maya Kedash** [when scene:beat14]: "That's a card in your hand. {pause}In Sam's writing."
   - paper: 15:30  LOBBY / owner: M.
   - "It's yours. He says nobody else can do it."

4. **Maya Kedash**: "It's nearly half past three. There's something downstairs I have put off for three years."

Ends with: Let's go down.

### mayaNo (the answer was no; Maya Kedash)

1. **Maya Kedash**: "No. {pause:1100}That is the first time anybody has said that to me up here."
   - "You don't need a seventh. You need to go downstairs." -> I know. I built four floors so that I wouldn't have to.
   - "Write to the six. Then hire people the ordinary way." -> All six, today. I should have started there.

2. **Maya Kedash**: "The chair stays open, and I won't read along any more. If you ever want it, you can come and tell me."

3. **Maya Kedash** [when scene:beat14]: "That's a card in your hand. {pause}In Sam's writing."
   - paper: 15:30  LOBBY / owner: M.
   - "It's yours. He says nobody else can do it."

4. **Maya Kedash**: "It's nearly half past three. {pause:600}Would you come down with me? I have never done the last part."

Ends with: I'll come with you.

### reunion (lobby, both endings; Ines)

1. **Ines**: {lookdown}"Half past three. It's going to be empty."

2. **Maya Kedash**: "Not today."

3. **Ines**: {back}{pause:1200}"Is the big meeting done?"

4. **Maya Kedash**: "It's done. {pause:700}I sent the elevator down to you every day, and I never got in."

5. **Ines**: "I know, Mom. I wrote them all down."

6. **Ines** [when flag:ines:promised]: {turn:player}"You promised you'd come back and tell me what it was about."
   - "She was afraid to come down." -> That's true.
   - "She was looking for somebody to help her." -> That too. Mostly I was afraid to come down.

7. **Ines** [when !flag:ines:promised]: {turn:player}"You didn't promise, and you came back anyway. So what was it about?"
   - "She was afraid to come down." -> That's true.
   - "She was looking for somebody to help her." -> That too. Mostly I was afraid to come down.

8. **Maya Kedash**: "I thought you would be angry that I never came down. Then it was a week, and then it was three years."

9. **Ines**: "I am a bit angry. {pause:900}You can sit here, this chair spins."

Ends with: …

### finaleNo (lobby, after the no; Linda Park)

1. **Linda Park**: "Six letters, six stamps. She signed them standing up, just now, before she could change her mind."
   - paper: Dana Okonkwo / Tomás Reyes / Yuki Ashida / Cole Andrade / June-ho Baek / Margo Fell

2. **Linda Park**: "And this is yours. The line is still empty, so what would you like me to print?"
   - "Leave it empty." -> Then it stays yours to fill in.
   - "Just my name. A bit bigger." -> I can do that.

3. **Linda Park**: "Nobody on that list ever got to say no, you know. {pause:600}Come in whenever you like, there's tea."

4. **You (thought)**: Why me? Because I asked, and then she did.

Ends with: See you tomorrow, Linda.

### mayaAgain (any time after the no; Maya Kedash)

1. **Maya Kedash**: "The chair is still open. I'm not asking, I'm only saying that it's there."
   - "Not today." (remembered: offer:no)
   - "I'll take it." (remembered: offer:yes)

### epilogueArrival (after either ending; New Arrival)

1. **New Arrival** [when flag:dana:wrote]: "Sorry, is this Kedash Corp? Dana Okonkwo says you're hiring, and that I should ask for the one who answered her ticket."
   - "That's me. Come in."

2. **New Arrival** [when !flag:dana:wrote]: "Sorry, is this Kedash Corp? Dana Okonkwo got a letter from you, and she says you're hiring properly now."
   - "We are. Come in."

3. **Ines**: "Hi. Are you a real one?"
   - action: epilogue_ines

Ends with: …

### Ceremony (yes ending, STORY_FINALE)

```json
{
 "lines": [
  {
   "npc": "linda",
   "text": "\"The line isn't empty any more. I had to use the small letters.\""
  },
  {
   "npc": "linda",
   "when": "flag:offer:letters",
   "text": "\"And the six letters went out with the afternoon post, because you asked.\""
  },
  {
   "npc": "linda",
   "when": "!flag:offer:letters & !scene:finaleNo",
   "text": "\"And I posted the six letters this afternoon. I didn't ask anybody.\""
  },
  {
   "npc": "linda",
   "when": "scene:finaleNo",
   "text": "\"And the six letters are in the post already. She signed them herself.\""
  },
  {
   "npc": "sarah",
   "text": "\"I would have told you on the first day. I'll tell you now, every day, until you're tired of hearing it.\""
  },
  {
   "npc": "engelhardt",
   "text": "\"Seven cycles. One of you asked. I counted twice.\""
  },
  {
   "npc": "elena",
   "text": "\"Well done, Dana. {pause:900}No, no. I know perfectly well who you are, kid.\""
  },
  {
   "npc": "rena",
   "text": "\"You are on the allow list. I typed the line myself.\""
  },
  {
   "npc": "sam",
   "text": "\"Cycle 07. {pause:500}Done.\""
  },
  {
   "npc": "marcus",
   "text": "\"There are two users on the box now. It's running fine.\""
  },
  {
   "npc": "maya",
   "text": "\"I didn't prepare anything. {pause:700}Thank you for asking me why.\""
  }
 ],
 "inesLine": {
  "npc": "ines",
  "text": "\"She does that with the painting when she's happy. It used to be just for me.\""
 }
}
```

### Opening film (play/cinematic/intro.js; the two spoken lines are `openingCall` in story_scenes.js)

Plays once, before the first day; replaces the card "The phone call". The voice is never named, Maya's face and floor M are never shown.
1. "Six weeks ago." A phone rings in the dark.
2. The voice on the phone: "What do you do when you don't know something?" / You: "I ask someone." / (quiet) The voice: "Then the job is yours."
3. The tower at night, one floor lit. The offer, signed Maya Kedash, Founder and CEO. The news: "Kedash founder not seen in three years".
4. Morning in the lobby; everybody turns, a beat late; the floors go by; applause on cue. Kedash Normalcy Index: full. "Nothing unusual to report."
5. "Try it yourself." / "Keep what you make." / "Move up." / "Look after Sprout."
6. An elevator button without a name. Your badge, "Last job: 1 badge, 6 weeks ago", with an empty line under the name. Ines, watching you.
7. The doors open. Claude Code Quest. Day 1.
<!-- scenes:end -->

---

*End of document. All dialogue herein is final-draft quality and may be pasted as-is;
all mechanical systems referenced are either existing (ceremony, portrait, overrides,
ambient agents) or itemized in §7. The lessons stay true. The office stays strange.
The hearts were always real.*
