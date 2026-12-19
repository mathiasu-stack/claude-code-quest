# Audit suite

Static checks against the codebase. Catches data-consistency and spatial
bugs without rendering the game.

## Run

```bash
bash scripts/audit/run-all.sh        # all audits
node scripts/audit/data-consistency.cjs   # data audits only
node scripts/audit/spatial.cjs            # spatial audits only
```

Exit code = number of `FAIL` rows across all scripts (clamped to 254).
`NOTE` rows are non-blocking — they flag known limitations of static
analysis.

## What gets audited

### Data consistency (`data-consistency.cjs`)

Loads `data/curriculum.js` + `curriculum2.js` into a sandbox `window`,
extracts the hand-built NPC roster from `play/play.js`, and simulates
`generateChapterNPCs()` for the procedural NPCs (skipping the chapter
ids in `HAND_BUILT_CHAPTER_IDS`).

- `1.1` NPC `role` ≠ any string in `RANKS` (player ranks).
- `1.2` NPC `chapterId` exists in curriculum.
- `1.3` Lesson NPC `lessonId` exists inside its chapter.
- `1.4` Test NPC `testId` matches `chapter.practicalTest.id`.
- `1.5` Every chapter has ≥1 lesson NPC + a test NPC.
- `1.6` No duplicate `lessonId` across hand-built + auto-gen NPCs.
- `2.1` Unique chapter ids.
- `2.2` Globally-unique lesson ids.
- `2.4` Every chapter has a `practicalTest`.
- `2.8` Test criterion `type` ∈ `{keyword, regex, length, structure}`.
- `2.9` Regex criteria compile under `new RegExp(value, 'i')`.
- `2.12` Knowledge-check `correctIndex` in range.

### Spatial (`spatial.cjs`)

Regex-extracts literal `position.set(x, y, z)` calls, NPC `pos:` arrays,
and `addColliderAABB(...)` calls from the listed source files.

- `1.8` NPCs within 0.5 m on the same floor.
- `3.1` Wall-mounted fixtures (posters, windows) overlap on the same
        wall plane (x or z ≈ ±10.83).
- `3.10` Adjacent collider AABBs on the same wall-plane with a 5–50 cm
         gap between them (the "visible slit" range; > 50 cm =
         intentional doorway).
- `3.12` Floating objects — `position.set(x, y, z)` with `y ≥ 0.4`
         that isn't near a wall plane, ceiling, or known surface
         height. **Restricted to decoration + world scripts** —
         play.js builder bodies have relative positions that look
         floating without context.
- `3.9` Outer-boundary integrity — every clampMove edge that needs a
        collider has one. Interior walls aren't audited (would need a
        scene-simulation pass).

### Layout (`layout.cjs`)

Runs `engine/layout.js` (the same placement code the game uses) plus
`data/npc_overrides.js`, so it checks where NPCs actually stand in game.

- `4.1` Every relocated upper-floor NPC is inside the walkable floor (reachable).
- `4.2` No two relocated NPCs within 0.6 m on the same floor.
- `4.3` No NPC inside a desk / table / couch / bookshelf footprint (`data/rooms.js`).
- `4.4` Every chapter fits its room (`Layout.LESSON_CAPACITY`, currently 8).
- `4.5` No ES module imported under two different URLs (a `?v=` mismatch
        forks module state).

### Evaluator strength (`evaluator.cjs`)

- `5.1` Every practical test declares an `evidence` block.
- `5.2` A keyword-salad submission fails every practical test.
- `5.3` Salad plus well-formed evidence passes every test (still passable).

### Facts freshness (`data-consistency.cjs`)

- `2.13` `data/facts.js` was verified within the last 35 days, and every id
         in its `usedBy` list exists. Fails monthly until someone re-verifies.

### Browser smoke (`browser-smoke.sh`, not in run-all)

Needs docker and the Playwright image. Loads the dashboard, two lessons, the
ch10 test view and the 3D view on floors 1 and 4 against a running server;
fails on page errors, failed requests or missing UI. Run it after touching
play.js or any module under `play/`.

## What's NOT audited

- **Visual rendering bugs** — texture missing, GLB doesn't fit its
  slot, depth-buffer fighting. Needs a rendered frame.
- **Interior wall walk-through** — only floor-1 outer-boundary
  colliders are checked. A full simulation of the build code +
  collider registry comparison would be needed.
- **Animation correctness** — clip names, retargeting, blend weights.
- **Save-data migration** — needs real save files.
- **Performance budgets** — separate Tier 3 audit, not implemented.

See the original audit plan in this conversation for the full list of
proposals and what was deferred.

## Extending

The shared `lib/extract.cjs` exposes loaders/extractors that any new
audit can reuse:
- `loadCurriculum()` → the merged CURRICULUM array
- `loadNpcsHandBuilt()` / `generateAutoNpcs(curriculum)` → NPC roster
- `extractPlacements(files)` → literal positions + nearest geometry size
- `extractPosters()` → reception poster literals
- `extractReceptionWindows()` → window positions array

## Aspect audits (monthly, report only)

`aspect-audit.md` is the brief for auditing one aspect of the game (lessons,
assessments, reward system, graphics, story, UI, audio, server, offline
package). The cloud routine "CCQ monthly aspect audit" runs on the 15th and
audits every aspect listed in `monthly-focus.txt`, opening a PR with one
report per aspect in `docs/audits/`. Locally, ask for the
`ccq-aspect-auditor` agent ("audit the graphics").

### Posture (`posture.mjs`)

Loads each rigged character through the game's own
`play/characters/gltfCharacter.js`, skins the mesh on the CPU and measures
how it stands and moves (needs `npm`-free Node only; ~1 s per character).

- `P.1` standing: arm hang 6–24° from vertical, elbow bend 8–35°, a gap
  between elbow and torso, hands beside the thighs, left/right symmetry,
  shoulders level, head over hips, feet on the floor and apart.
- `P.2` fingers: finger bones present and a relaxed standing hand, never straight fingers
  (reference `D:\AI\characters\_reference\relaxed_hand.jpeg`). Idle: knuckle 15–50°, middle joint
  25–55°, tip joint 8–35°, 60–125° per finger, little finger folded at least as much as the index, and
  the visible curl of the skinned mesh (back of the hand → fingertip vertices) 35–90°. Every frame of
  every other clip: visible curl ≥ 30°; only clips named grab/reach/pick/point may straighten the fingers.
  The visible curl is what matters: Linda v3's bones were bent 50–85° but the mesh showed 26°, which
  read as straight fingers in the game.
- `P.3` walk: arms swing opposite the legs, sensible swing size and elbow
  bend, upright, feet reach the floor.
- `P.4` no fusing: in every sampled frame of every clip (idle, walk, run,
  ...) no arm/hand vertex inside the torso, head or legs and no lower leg
  inside the other (fails on any vertex > 15 mm deep or > 3 vertices > 8 mm).

Only characters with `"postureAudit": true` in the manifest are enforced
(FAIL rows); the rest are listed in one NOTE row until they are fixed.

**Fixing a character, one at a time** (tools in `D:\AI\tools`, see
`D:\AI\tools\CHARACTER-PIPELINE.md`):

1. Back up its GLBs, then decode the game file and pull out the bind-pose
   mesh: `node D:\AI\tools\gltf\decompress.mjs <id>.glb plain.glb`, then
   `blender -b --factory-startup -P blender_extract_bind_mesh.py -- plain.glb bind.glb`.
2. Re-rig with fingers (and the options its body needs):
   `blender -b --factory-startup -P blender_autorig.py -- bind.glb rigged --name X --height <m> --walk-speed 0.9 --walk-frames 36 [--skirt <hem m>] [--head-pitch <deg>]`,
   export with `blender_ccq_export.py`, copy the three GLBs in. Manifest:
   drop `stanceFactor`/`armTuckRad` (made for the old rigs), add `"ownArmMotion": true`.
3. `node scripts/audit/posture.mjs --tune <id>` searches the standing arm
   pose and the walk arm spread; put the printed `idlePose` /
   `walkArmSpread` in the manifest entry (a number, or `{ "walk": a, "run": b }` when the two clips need different
   room; keep it small: it swings the whole arm outward and reads as "arms too wide").
4. `node scripts/audit/posture.mjs --id <id>` until every row is ok, then
   look at it in the game (front + side, standing, walking, running): the
   numbers can't see a face looking at the floor (`--head-pitch`) or a
   texture problem.
5. Add `"postureAudit": true` so the audit guards it from then on.


**Fusing is tested two ways** in every sampled frame: (1) arm and lower-leg vertices sinking more than 8 mm
behind the body surface (fail if any is deeper than 15 mm or more than 3 are deeper than 8 mm); (2) triangle
crossings — surfaces of two parts actually passing through each other (arm vs body, shin vs skirt bones, shin vs
the other shin; fail above 4 crossing triangle pairs). The second also works on thin open cloth such as skirts.

**Armpit allowance** (`"armpitAllowance": 0.8` in a manifest entry; 0–0.85): the upper arm may touch the torso within
that fraction of its own length from the shoulder joint (the hero: hits sat at 60–77 % of the upper arm, the armpit
and the side of the chest, 2–3.5 cm deep). For a broad source body whose chest overlaps the lowered arm: the owner
chose (2026-12-18, hero) to keep the real body width rather than slim it, since even a 22° arm spread did not clear
it. Nothing else is exempt: the forearm and hand into the torso, anything into the head or thighs, and the bottom of
the upper arm still fail. Don't use it to hide a bad idle pose.

### Proportions (`proportions.mjs`, not in run-all: needs a reference model)

Compares a character's body thickness part by part (pelvis, waist, chest, neck, head, thigh, knee, calf, ankle,
foot, upper arm, forearm, wrist, hand) with a reference GLB, measured across each bone on the standing pose through
the game's loader (so meshopt files and different rigs compare like for like). Run it after any rig change:

    node scripts/audit/proportions.mjs --id hero --ref <older or source .glb> [--file <new .glb>] [--tol 8]

Why: on 2026-12-17 every posture and gait check passed while the hero had lost 10 cm of hip width to slimming
flags and his ankles had thinned by half from a joint change ("he does not even look human anymore").

### Run cycle (`gait.mjs`)

G.10 checks the walk too: the hips' up-down range (1–3 cm: the owner wants the head nearly level).

Plays a character's run clip through `gltfCharacter.js` and measures every joint at 16 phases of one
stride (hips, knees, ankles, feet, pelvis, trunk, head, shoulders, elbows, hands), checked against the
bands in `docs/run-cycle-playbook.md` (published running biomechanics). Rows G.1 timing and bounce, G.2
legs, G.3 feet, G.4 pelvis/trunk/head, G.5 arms, G.6 hands, G.7 left/right symmetry, G.8 fingers (open
while jogging, at least 10° more open than walking, never straight). G.9 checks palms (facing each other, never up
or down, both hands alike), fingers together, no gap between two neighbouring fingers, and the thumb along the
index, in the idle, walk and run. A clip rigged at 4 m/s or more is a run and gets running bands (Fukuchi 2017 at
4.5 m/s; loose fists, hands up to the chest) instead of the jog's.

    node scripts/audit/gait.mjs --id hero          # 16-phase table + every check
    node scripts/audit/gait.mjs --id hero --json   # raw numbers (--all: every sample)
    node scripts/audit/gait.mjs --id hero --ref docs/motion-refs/hero-run-gemini.json   # + frame-by-frame vs a drawn reference

`--ref` prints the clip next to a drawn reference (thigh and upper arm from vertical, knee and elbow, trunk, head
drop) at each reference frame, and the mean difference per joint. Reference files: `docs/motion-refs/`.

In run-all it checks the manifest entries marked `"gaitAudit": true`. The playbook says how to fix each
kind of failure; change a band only together with the playbook and its source.

## World (`world.mjs`, not in run-all)

Opens the game in headless Chrome with `?audit=world` (play.js then exposes `__playApi.worldState()`),
builds floors 1–5 and runs `world-probe.js` inside the page over the real scene: builders, rooms.js
entries, GLB props and colliders alike. About a minute per floor; needs `playwright-core`
(`D:\AI\tools\playwright`, or `PLAYWRIGHT_CORE`) and Chrome (`CHROME`). Exit code = FAIL rows.
The `world-audit` agent runs it and sorts the rows into real / by design / blind spot.

| Check | FAIL when | Notes |
|---|---|---|
| W.1 floating | a prop's underside is > 10 cm above what is under it (WARN 3–10 cm) | skips flat decals, anything > 1.2 m up, and props touching a wall or a ≥ 2 m mesh (wall- or ceiling-hung) |
| W.2 invisible wall | a collider holds no visible geometry, or reaches > 0.5 m past it (WARN > 0.25 m) | "player stops X m from it" adds the 0.30 m player radius |
| W.3 no collider | NOTE: furniture ≥ 0.7 m tall and ≥ 0.6 m² that is mostly collider-free | low furniture is collider-free by design ("chest-height+") |
| W.4 NPC clip | an NPC's placed spot is inside a collider; WARN when its body overlaps furniture or it wandered into a collider | seated NPCs overlap their chair on purpose |
| W.5 reach | an NPC can't be reached within talking range (2.4 m) from the floor's spawn, by a flood fill at player size | spawn: (0, 5) on floor 1, (10, −7.6) elsewhere |
| W.6 overlap | NOTE: two pieces of furniture share > 25% of the smaller box | boxes, not meshes: a chair at a desk is fine |

`--selftest` plants three faults on the first floor measured (a collider 1 m wider than a real prop, a
collider in empty floor, a prop lifted 20 cm) and fails the run if any goes unreported.
Blind spots: glass with opacity < 0.05 is invisible to it; it does not test doors, stairs or the camera.
