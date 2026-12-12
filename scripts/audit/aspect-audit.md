# Aspect audit: brief

One brief for two runners:

- the monthly cloud routine "CCQ monthly aspect audit", which audits every
  aspect listed in `scripts/audit/monthly-focus.txt`;
- the local agent `ccq-aspect-auditor` (`.claude/agents/`), which audits the
  aspect you name in a session ("audit the reward system").

Edit this file to change what an audit looks at. Edit `monthly-focus.txt` to
change which aspects the next monthly run covers.

## Ground rules

1. Read `CLAUDE.md` first. It is the project's rulebook (script load order,
   evidence grading, `facts.js`, the security model, the graphics tier).
2. **Report, don't fix.** Never edit game code, data or assets. The only file
   you write is the report. The owner decides what gets fixed.
3. Every finding names a file and line (`path:line`), says what a player would
   actually see or suffer, and rates it:
   - **High**: breaks progress, loses a save, blocks a chapter, teaches
     something false, or exposes the server.
   - **Medium**: visibly wrong, confusing or unfair, but there is a way round it.
   - **Low**: polish, inconsistency or tidy-up.
4. Say how sure you are. "Confirmed" means you ran it or traced the code path
   end to end. "Suspected" means you read it but could not run it. Never present
   a guess as confirmed.
5. No 3D rendering is possible in the cloud and the NAS has too little memory
   for it. For anything visual, reason from the code and say plainly that it
   needs a look on a real screen.
6. Owner decisions are settled; don't reopen them: the room editor is tailnet-only,
   a practical pass needs real `claude -p` JSON or a SKILL.md, the audience is
   anyone, the 3D office is the product, there are no new chapters (8 lessons per
   room at most), and videos are YouTube links only where a relevant one exists.
   Do report anything that contradicts them.
7. Always run `bash scripts/audit/run-all.sh` and include its last line.

## Aspects

Each aspect lists where to look and what to check. If you're given an aspect
that isn't listed, work out its files from `CLAUDE.md` and `git ls-files`,
then say in the report which files you treated as in scope.

### lessons
Files: `data/facts.js`, `data/curriculum*.js`, `ui/lesson.js`, `play/lessons/overlay.js`.
- Is every concrete Claude Code claim (command, flag, setting, path, default,
  price) still true? Check it against https://code.claude.com/docs (`llms.txt`
  lists the pages and each is at `/docs/en/<page>.md`). The curriculum routine
  on the 1st does a full re-read, so sample here and look for what it misses:
  teaching order, a jump in difficulty, a concept used before it's taught.
- "Chapter N" references use the DISPLAY position in CURRICULUM, not the id.
- Do the knowledge checks test the lesson's point, or a trivia detail?
- Are `lastVerified` / `verifiedAgainstVersion` current on every lesson?

### assessments
Files: `engine/evaluator.js`, `ui/test.js`, every `practicalTest` and
`theoreticalTest` in `data/curriculum*.js`, `scripts/audit/evaluator.cjs`.
- Can a keyword salad pass? Can an honest, correct answer fail? Write 2–3
  realistic answers per sampled test and score them with the real evaluator
  in Node.
- Does each `evidence.prompt` work in the folder state a player would have at
  that point of the course?
- Is every criterion that is effectively always-true (passes on any text) reported?
- Does the MCQ pool have duplicates, ambiguous items or outdated answers?

### reward system
Files: `engine/scoring.js`, `engine/progress.js`, `engine/achievements.js`,
`ui/shop.js`, `ui/dashboard.js`, `play/ceremony/`, `app.js`.
- Is XP/PP awarded exactly once per lesson and per test, including after
  reloads, retries and an admin skip?
- Do the levels and thresholds give a sensible curve across the 17 chapters?
  Compute the total XP available and where each level falls.
- Can a player reach an unearnable state: an unaffordable shop item that's
  needed, an achievement that can never fire, or a chapter locked forever?
- Do the ceremonies and title transitions fire once, at the right moment?
- Does old `ccq_progress` in localStorage still load (migration code)?

### graphics
Files: `play/play.js`, `play/lighting/`, `play/materials/`, `play/postfx/`,
`play/world/`, `play/characters/`, `play/decorations/`, `data/rooms.js`.
- Do performance traps exist: lights or `castShadow` changing at runtime
  (Three.js recompiles every material), a material or geometry created per
  frame, textures never disposed, or expensive work not gated on
  `isLowGraphics()`?
- Does any `play/` import carry a `?v=` query? (audit `layout::4.5`)
- Are GLB sizes in `assets/` reasonable for a phone over mobile data?
- Do art direction (palettes, materials, lighting presets per zone) and
  floors that look inconsistent with each other show up in the code?
- Run `node scripts/audit/spatial.cjs` and `node scripts/audit/layout.cjs`.

### story and NPCs
Files: `data/story_*.js`, `play/story/`, NPC rosters in `play/play.js`,
`data/npc_overrides.js`, `play/characters/npcCasting.js`.
- Is there a dead end in the story flags, a scene that can't trigger, or lines
  that reference a chapter or person out of order?
- Does each NPC's handoff line point to the right next person?
- Is the tone consistent with the Kedash Corp setting?

### ui and accessibility
Files: `index.html`, `style.css`, `ui/`, `play/ui/`, `app.js`.
- Text contrast (WCAG AA), font sizes on a phone, touch targets ≥ 44 px.
- Can everything be done with audio off? With a keyboard only in the 2D views?
- Any light text on a light background or dark on dark (the lesson window is
  always light)?

### audio
Files: `play/audio/`, `/tts` handling in `save_server.py`.
- Volume balance, music restarting on zone change, voices falling back when
  `/tts` answers 503, and the public 20k-char/day budget.

### server and security
Files: `save_server.py`, `offline_server.ps1`, launchers, `.gitignore`.
- Does the static allowlist still match what the game loads? Is anything
  secret or internal reachable? Is `/save` really unreachable from Funnel
  traffic? Can `/errlog` or `/tts` be abused?
- Is a secret committed anywhere (`git log -p` on suspicious files)?

### offline package
Files: `scripts/build-offline-package.sh`, `.gitattributes`, launchers.
- Would a fresh zip start on Windows without Python and on macOS? Is a game
  file untracked, and so missing from the zip?

## Report

Write `docs/audits/YYYY-MM-<aspect-slug>.md` (one per aspect):

```
# <Aspect> audit, <Month YYYY>

**In one line:** <the state of this aspect and the most important thing to do>

## Findings
| # | Severity | Confirmed? | Where | What the player sees | Suggested fix |

## Checked and fine
<short list, so the next audit knows what was covered>

## Couldn't check
<anything that needs a real device, a real player or access you didn't have>

## Compared with last month
<if docs/audits/ has an earlier report for this aspect: what was fixed, what is still open>
```

Keep it to findings someone can act on. No generic advice.
