# Claude Code Quest

> **READ THIS FIRST**: At the start of every session, read `./RESUME.md` in the
> repo root. It carries forward state that this file deliberately doesn't —
> recent commits, current architecture decisions, in-flight work, conventions
> the user has confirmed, and likely next asks. This file is the stable project
> doc; `RESUME.md` is the rolling handoff. If you make non-trivial changes
> during the session, update `RESUME.md` before ending so the next session
> picks up cleanly.

A gamified Claude Code training app built as a vanilla JS SPA with a "Kedash Corp" corporate theme.

## Skills and agents (`.claude/`)

Skills load their know-how only when the task needs it; agents run heavy or mechanical work outside the
main conversation and return a short report.

| Skill | Use it when |
|---|---|
| `character-creation` | making, re-rigging, fixing or casting a 3D character (factory, rigger, CCQ export, manifest, posture audit, verdicts) |
| `world-building` | making props, building or rearranging rooms, the room editor, asset budgets |
| `story-writing` | story, quests, NPC dialogue, ambient lines, prop texts, scenes |
| `release` | before any commit, push or deploy (ask first, audit, explicit staging, NAS pull) |
| `advisory-panel` | "run it past the panel": five specialists + lead, three options |

| Agent | Use it for |
|---|---|
| `character-qa` | posture audit (or factory/re-rig on request) of one character → PASS/FAIL, failing rows, likely cause |
| `asset-audit` | `scripts/audit/run-all.sh` → findings by severity |
| `story-continuity` | read-only check of new story copy against the bible and the data files |
| `world-audit` | the 3D world in headless Chrome (`scripts/audit/world.mjs`): floating props, invisible walls, NPCs in furniture or out of reach |
| `ccq-aspect-auditor` | monthly "audit <aspect>" report into `docs/audits/` |
| `ccq-*` (5 specialists, `ccq-panel-lead`) | the advisory panel (orchestrated by its skill) |

## Running locally

No build step. Serve the project root over HTTP:

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

Opening `index.html` directly as a `file://` URL also works in most browsers.

## Stack

- Vanilla JS (ES6+), HTML5, CSS3 — zero dependencies, no framework
- Browser `localStorage` for persistence (key: `ccq_progress`)
- No backend, no build tool, no package.json

## File structure

```
index.html          Entry point — loads scripts in order (see below)
style.css           All styles, corporate Navy/Gold theme
app.js              Router, sidebar, welcome modal, top-level state
engine/
  progress.js       localStorage CRUD, XP, unlock logic
  evaluator.js      Evaluates test submissions (keyword/regex/length/structure)
  scoring.js        10-level XP system
data/
  curriculum.js     Chapters 1–8 (must load first)
  curriculum2.js    Chapters 10–16 (pushes onto window.CURRICULUM)
ui/
  dashboard.js      Chapter grid view
  lesson.js         Individual lesson view
  test.js           Practical test view
```

## Script load order (critical)

`index.html` loads scripts in this exact sequence:

1. `engine/layout.js` → `engine/progress.js` → `engine/evaluator.js` → `engine/scoring.js` → `engine/portraits.js`
2. `data/facts.js` → `data/curriculum.js` → `data/curriculum2.js` → `data/curriculum3.js`
3. `ui/dashboard.js` → `ui/lesson.js` → `ui/test.js`
4. `app.js`

Loading speed (2026-12-24): only `engine/storage.js`, `ui/icons.js` and `ui/landing.js` run right away (they
draw the title page); every other script has `defer`, same order, `<script src="…" defer>`. `play/play.js` has
no tag: `App.loadPlay()` imports it on "Play in 3D", or in idle time after the page has loaded. So
`window.Play`, `PlayAudio` and `PlayHints` may be missing on 2D pages: check before use. In
`play.js` `start()` / `buildWorld()` run in slices (`await rest()` / `breathe()`) and check `left()` after each;
anything that can wait gets a `loadQueue.js` priority above `START`. A mesh added after the start goes through
`warmShaders()` first, or its shader build stops the game for a quarter of a second. Pictures and props have
lighter shipped copies (`textures/*.webp`, `*_lite.glb`) beside the originals.

Each file exposes its API on `window` (e.g. `window.Progress`, `window.CURRICULUM`). Do not reorder or introduce ES module imports without converting the whole app.

- `engine/layout.js` (`window.Layout`) is the ONE chapter→floor→room→NPC-slot mapping, used by play.js, progress.js and the audits. Rooms hold 8 lesson NPCs (`LESSON_CAPACITY`); audit `layout::4.4` fails beyond that.
- `engine/portraits.js` (`window.Portraits`) is the one table of who has which painted dialogue portrait (`play/assets/portraits/<id>.webp`), shared by the 3D dialogue box and the 2D test pages. After adding or removing a picture run `node scripts/portraits/build-index.mjs` (audit `data::2.18`).
- `data/facts.js` (`window.FACTS`) holds model names/ids/prices/defaults/cache TTLs. Lessons interpolate it (`${FACTS.opus.name}`; each curriculum file declares `var FACTS = window.FACTS;`). **Re-verify it monthly** — audit `data::2.13` fails 35 days after `verifiedOn`.
- **ES module imports under `play/` carry no `?v=` query.** Both servers send `Cache-Control: no-cache`, so browsers revalidate anyway; a query string is only ever a way to fork module state. Audit `layout::4.5` enforces this.

## Adding a chapter

1. Define a chapter object following the schema in `data/curriculum.js` (see ch01 as the canonical example)
2. Append it to `window.CURRICULUM.push(...)` in `data/curriculum2.js` (or a new `curriculum3.js` if needed — add a script tag to `index.html`)
3. Each chapter needs: `id`, `title`, `subtitle`, `icon`, `xpReward`, `lessons[]`, `practicalTest`
4. Each lesson needs: `id`, `title`, `xpReward`, `videos[]` (`{ title, channel, url, start? }` YouTube links — optional `start` in seconds deep-links into a longer video — or empty, nothing renders), `lastVerified`, `verifiedAgainstVersion`, `content` (HTML string)
5. Each `practicalTest` needs: scenario fields, `criteria[]`, `evidence`, `minLength`, `passThreshold`, `xpReward`. Rooms hold at most 8 lessons per chapter (audit `layout::4.4`)

## Evaluation criteria types

A practical ("Hands-on") test is graded only on what a real run printed. The player makes something in
their practice folder and runs the command from `practicalTest.evidence.prompt`
(`claude -p "…" --output-format json`). The run prints the player's files and what Claude made with
them, each between a line `=== name ===` and a line `=== end ===`, and `engine/evaluator.js` judges
those parts. Claude is never asked whether the work is good.

| type | value | passes when |
|------|-------|-------------|
| `evidence` | the test's `evidence` block | the paste holds a complete, successful run result with this attempt's code in it, believable numbers and a session not used for another test. `ui/test.js` adds this one itself: do not write it in `criteria[]` |
| `part` | `{ part, re?, not?, min?, minChars?, maxWords?, maxLines?, less?, kind? }` | the printed part `part` is there (`'*'` = everything Claude said) and meets every rule given: each `re` matches (at least `min` times), no `not` matches, the lengths fit, `less: [a, b]` = the number after word a is lower than the one after b, `kind` = an artifact kind (`checkArtifact`) |
| `diff` | `{ from, to, max }` | between those two printed files 1 to `max` lines went out and 1 to `max` came in |

- **Every `part`, `diff` and `evidence` is a must**: one miss fails the test whatever the score. All tests
  use only these, so a pass is always 100 % and a failed try shows "4 of 5 checks right", no score.
  (`keyword`, `regex`, `length`, `structure`, `nonce` and `artifact` still work in the evaluator, but no test uses them.)
- `evidence` = `{ accept: ['headless-run'], prompt, modelIncludes?, minSubagents? }`. `{nonce}` in the prompt is
  the attempt's code (`progress.testNonces[testId]`): made when the test opens, replaced after a failed run,
  cleared on a pass.
- `slots: { name: [value per version] }` changes details per attempt: the code picks the version, and
  `{name}` is filled in everywhere in the test (`Evaluator.fillTest`). A failed try keeps its version, unless
  the test has `freshOnFail`.
- **Pasted = "self-reported"** and pays 60 % of the points (rounded to 5 PP), like the Quiz. A run made by the
  local server (`POST /verify-run`) = "checked by the game" and pays all; it can upgrade an earlier pass.
- The local servers read `data/verify_prompts.json` (prompt, flags, slots, the `part` rules they can check).
  **After changing a test's command, slots or criteria run `node scripts/build-verify-prompts.cjs`**, and keep
  the good and bad answers in `scripts/audit/fixtures/test-runs.cjs` in step. Audit `evaluator::5.x` checks both.

## Progression model

- Chapter 1 unlocked by default
- Passing a chapter's practical test unlocks the next chapter
- XP is awarded once per lesson and once per passed test (idempotent)
- Levels: New Hire (0) → Director (14,000 PP), 10 levels. The tenth, VP of AI, is awarded by the ending
  (scene `finale` seen), never by points alone. Older saves keep the level they had (`progress.levelFloor`)
- The Playbook board counts only real pasted files (`Progress.hasPlaybookPiece`), not chapter passes

## Known issues

- `curriculum2.js` was missing from `index.html` script tags (fixed)
- `isActive(view)` in `app.js` was a stub; sidebar active state was non-functional (fixed)
- Lesson `videos` are `{ title, channel, url }` YouTube links (no embeds), checked via oEmbed when added; lessons without a relevant, current video show nothing (owner decision 2026-11-25). Re-check them in the monthly facts pass.

## Deployment

This project is hosted on a Synology NAS at /volume1/projects/claude-code-quest, 
served by `save_server.py` (single-process Python HTTP server, replaces 
Web Station) at http://192.168.70.9:8888 (local), 
http://ds925-urlacher:8888 (Tailscale).

When running on the NAS (Remote Control sessions), deploy by committing 
and pushing directly. NEVER use `git add .` or `git add -A` — the assets 
folder holds ~280 MB of deliberately untracked GLBs (space-named raw 
uploads, Blender/, Hijabi_*.glb); bulk-adding them would exceed GitHub's 
100 MB file limit and break the push. Stage explicitly:

    git add -u                      # modified tracked files only
    git add path/to/new_file.js     # new files by name
    git commit -m "your message"
    git push

When running on WSL, use ./deploy.sh which handles the WSL → GitHub → NAS sync.

Whichever side commits, always run `git pull` on the other side before 
starting new work to avoid merge conflicts.

## Server security model (public via Tailscale Funnel)

The game is public on the internet through Funnel
(`https://ds925-urlacher.tailc5f77d.ts.net` → `127.0.0.1:8888` →
`save_server.py`; DSM's nginx is not in the path). `save_server.py` is the
whole security boundary:

- **Static serving is an allowlist** (`SERVE_TOP_FILES` / `SERVE_TOP_DIRS`),
  checked on the decoded, normalized filesystem path, never on the raw URL.
  A new top-level file or folder the game needs must be added there, or it
  will 404. Dotfiles, space-named raw GLBs, `_originals/`, `Blender/` and
  directory listings are never served. `docs/`, notes, scripts, logs and
  secrets are not reachable.
- **Public vs private requests** (`_is_public`): Funnel traffic (forwarding
  headers, `Tailscale-Funnel-Request`, a `*.ts.net` Host, or a non-private
  IP) can't use `/save` (it returns 404) and gets `/tts` only for cached lines
  plus a 20k-char/day budget. **Use the room editor from
  `http://ds925-urlacher:8888` or the LAN URL, never the ts.net URL.**
- **The admin passcode is not in source.** It's in gitignored
  `admin_config.json` (`{"admin_passcode": "..."}`) or env `CCQ_ADMIN_PASS`.
  `app.js` holds only its SHA-256. If it's unset, `/save` is disabled (that's
  the state of every offline copy). Rotating it means updating both.
- `/errlog` stores no client IPs.
- Text and GLB files are gzipped (cached in memory), every file has an ETag and answers 304, and Range works.
  The browser re-checks each file on every visit (`no-cache`), which costs a round trip but no bytes.

## Remote access

The game is reachable from any Tailscale-connected device at:

- `http://ds925-urlacher:8888` (MagicDNS, recommended)
- `http://100.101.225.85:8888` (direct IP, works without MagicDNS)

Works over mobile data, Wi-Fi, anywhere — as long as Tailscale is 
active on the accessing device.

Local-only access (when on home Wi-Fi, no Tailscale needed): 
`http://192.168.70.9:8888`.

## Deploying from the NAS

When working in a Claude Code session on the NAS itself (not WSL),
use `nas-deploy "commit message"` to commit and push to GitHub.

This is different from `./deploy.sh` (which only exists on WSL and
won't work here). `nas-deploy` is a system-wide command available
from anywhere on the NAS — it stages, commits, and pushes.

Web Station serves files directly from this folder, so the live game
at http://ds925-urlacher:8888 reflects edits immediately — no separate
deploy step is needed for visibility, only for syncing to GitHub.

## Graphics quality tier

`play/lighting/quality.js` owns the render-cost decisions. `isMobile()` means
"touch device" (input, layout); `isLowGraphics()` means "should we spend GPU" —
they are different questions and only agree on phones. Mode lives in
localStorage `ccq_graphics` (`auto` | `high` | `low`), exposed under ⚙ →
Graphics, and `auto` downgrades either from an up-front WebGL probe (software
renderers, ≤2 cores) or from a frame sampler in the render loop.

When adding anything expensive to the 3D scene, gate it on `isLowGraphics()`,
not `isMobile()`. Both importers must keep importing it **without** a `?v=`
query — the module holds the sampler verdict in module state and forks under
mismatched URLs.

## Offline / downloadable play

The sidebar's "Download for offline play" link serves a zip built by
`scripts/build-offline-package.sh`, which runs `git archive` over
tracked files (so the gitignored GLB originals never end up in it).
`.gitattributes` marks internal docs/tooling (`CLAUDE.md`, `RESUME.md`,
`scripts/`, `design/`, …) `export-ignore` so they're excluded from what
players unzip, even though they stay tracked in git.

The zip includes two double-click launchers, tracked at the repo root as
`Claude Code Quest (Windows).bat` and `Claude Code Quest (Mac).command`,
that start the game on a fixed local port (8899) and open the browser to
it.

**The zip's layout is not the repo's.** `git archive` can't split one
tree across two destinations, so the build emits a tar and repacks it:
the launchers and `HOW TO PLAY OFFLINE.txt` land at the top level and
everything else goes under `claude-code-quest/`, so what a player is
meant to click isn't buried among 240 game files. The launchers `cd`
into that subfolder. There's deliberately no wrapper folder inside the
zip — Explorer's "Extract All" and macOS Archive Utility each create one
named after the archive, so adding our own would nest it twice. The
repack is also what carries the `.command`'s executable bit through
(Finder won't run it otherwise). No build step, no new dependencies: it's the same zero-dependency
server the NAS itself runs, just started by the player instead of by
`nas-deploy`.

**Windows has no Python**, so `Play Offline (Windows).bat` falls back to
`offline_server.ps1` — a read-only static server in PowerShell (built into
every Windows) that binds 127.0.0.1 via a plain `TcpListener`: no admin, no
HttpListener URL reservation, no firewall prompt. It serves the whole game
(incl. `.glb` MIME + Range requests, and the recorded voices, which are static files) but does NOT reimplement
`/save` (503; the room editor is admin-only) or `/tts` (204: a line without
a recording is read by the browser's own voice). The `.bat` prefers `save_server.py` whenever Python exists.
Both launchers pass `127.0.0.1` as `save_server.py`'s optional 2nd argv
`host` (default `0.0.0.0`, so the NAS is unaffected).

There's no PowerShell on the NAS to test that fallback with — use the
`mcr.microsoft.com/powershell` container via `sudo docker` (docker needs
sudo here). Note it's PowerShell 7 on Linux, not Windows PowerShell 5.1.

Progress is `localStorage`, scoped to that port, so the launcher (not a
random `python3 -m http.server`) is what keeps a returning player's save
reachable.

**Rebuild after any change to shipped game files**: the zip is
generated, not tracked (`downloads/` is gitignored) — re-run
`bash scripts/build-offline-package.sh` and it's live immediately
(same "Web Station serves from disk" model as everything else).
Nothing currently rebuilds it automatically; if it drifts noticeably
from what's live, that's expected until someone wires it into
`nas-deploy`. `git archive` only sees TRACKED files, so a new game file
that nobody `git add`-ed is silently absent from the zip — the build
script warns about untracked non-dev files for exactly this reason.
