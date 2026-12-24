---
name: character-creation
description: Make, re-rig, fix or install a rigged 3D character for Claude Code Quest — from a description ("make a new character, a janitor"), a concept picture, a painted portrait (Gemini views, Tripo Studio, Mixamo), or an existing game GLB — through rigging, CCQ export, manifest.json, the posture audit and the owner's verdict. Use for any new NPC model, re-rig, outfit/layered character, posture or animation fix (idle pose, walk arms, fusing, skirts), or casting a model onto an NPC.
---

# Character creation (description → rigged, audited character in the game)

The tools live on the Windows PC (RTX 4090), not in this repo. This skill is a map; the
details live in these files. **Read them, don't work from memory, and keep them and this skill
up to date when something changes:**

| What | Where |
|---|---|
| The route in use: portrait → own model, step by step | `portrait-route.md` in this skill's folder |
| Pipeline, every script and option, licences | `D:\AI\tools\CHARACTER-PIPELINE.md` |
| What worked / failed, per character; factory statistics | `D:\AI\characters\_factory\LESSONS.md` (read **before** tuning anything) |
| Posture audit rules and the "fix one character" steps | `scripts/audit/README.md` → "Posture" |
| Manifest fields as the loader reads them | `play/characters/gltfCharacter.js` (search the field name) |
| Who wears which model | `play/characters/npcCasting.js` |

## Commercial-safe rules (the owner will sell this game)
**Characters: Gemini design only, never TRELLIS** (owner 2026-12-19: "horrible characters"; TRELLIS is ok for furniture).
**Gemini picture -> 3D = Tripo Studio** (Pro, owner 2026-12-20), then Mixamo: the portrait route, `portrait-route.md` beside this file.
Never use for a game asset, even "just to try":
- `generate-image.ps1 -Pose` (FLUX.1 dev ControlNet, non-commercial). For poses use `-InitImage <mannequin> -Denoise ...`.
- `image_to_3d.py --engine pixal3d` (MoGe-2, CC-BY-NC-SA).
- Hunyuan3D (Tencent community licence, territory limits), FLUX.1 Kontext dev (non-commercial).
- SMPL, SMPL-X, SMPL-H, VPoser or any model/pose prior derived from them (non-commercial research licences).
- Community MakeHuman/MPFB assets without their own licence check (the bundled system assets are CC0).
- Brand marks on textures (logos, makers' marks): paint them out.
In use: FLUX.1 schnell (Apache-2.0), TRELLIS.2 (MIT), Blender scripts, MPFB2 + CC0 assets, and Gemini
pictures from the owner's own account (the owner's choice; the cast's style comes from those). Licences
change: re-check them before a release (CHARACTER-PIPELINE lists them).

## Routes
0. **A cast member with a painted portrait gets an own model (the route in use, 12 characters so far)**: read
   `portrait-route.md` in this folder. Gemini T-pose views from the portrait → Tripo Studio → Mixamo rig, walk
   and run → reduce, re-bake, paint, accessories as geometry → manifest, casting, checks, contact sheet.
1. **New character from a description**: the factory (`create_character.py create <name> "<description>"`,
   ~10 min, run it in the background). For the CCQ look, LESSONS "stan v4" is the route that matched the
   cast: Gemini concept (T-pose, palms down, white background) → `image_to_3d.py` → `blender_autorig.py` →
   `blender_ccq_export.py --material meshy`.
2. **Re-rig an existing game character**: `scripts/audit/README.md` → "Fixing a character, one at a time".
3. **One character, several outfits (the player hero)**: one rig per outfit, the base character's head put on each
   outfit body with `blender_head_swap.py` (CHARACTER-PIPELINE "head swap"; `D:\AI\characters\hero\build_all.sh`).
4. **Layered character with swappable outfits**: CHARACTER-PIPELINE "Layered characters" (`layered_make.sh`,
   then `layered_repaint.sh` with Gemini pictures for the painted look).

Rigger v3 options (`blender_autorig.py`): `--height --walk-speed --walk-frames --fingers --head-pitch --skirt
--skirt-follow --skirt-gap --run-arm --run-speed --run-frames --run-stance --run-straight --slim-sides --slim-arm
--slim-thigh` — meaning and good values in CHARACTER-PIPELINE ("Rigger v3", "head swap") and LESSONS ("linda v3",
"hero"). Bulky jackets fail the fusing check until slimmed; a fast run needs `--run-straight`; feet need
`--walk-foot-x/--run-foot-x` (else bow-legged) and the run `--run-hand-twist -50 --run-fist 1.45`.
**A walk keeps the arms nearly straight** (owner, 2026-12-17: bent arms and spread fingers while walking look
unnatural; gait research agrees, bent arms are for running): `--walk-arm 20 --walk-elbow 8 --walk-elbow-fwd 14
--walk-arm-down 82`; the jog bends them (`--run-elbow 75 --run-elbow-var 0.15`). `--toe-roll` stops the toes
sinking at toe-off. The hero's full command is `D:\AI\characters\hero\build_all.sh`.
**Running = the run-cycle playbook** (`docs/run-cycle-playbook.md`, owner 2026-12-17: the old run "is really
not natural"): rig the run with `--jog 1` (a jog built joint by joint from published biomechanics) and check it
with `node scripts/audit/gait.mjs --id <id>` (every joint at 16 phases); mark `"gaitAudit": true` once it passes.
The game wants the CCQ export (`blender_ccq_export.py <out> <id> [--tex 1024] [--hand-twist] [--material meshy]`):
`<id>.glb` + `<id>_walk.glb` + `<id>_run.glb`. Match `--walk-speed` to the NPC's walking speed in the game.

## Into the game
- `play/assets/characters/manifest.json` entry: `id`, `file`, `available: true`, `tags`, `scale`, `yOffset`,
  `extraAnimations: ["<id>_walk.glb", "<id>_run.glb"]` (own clips; without them the shared pack is used),
  `ownArmMotion: true` for factory rigs (drop the old `stanceFactor` / `armTuckRad`), `idlePose` and
  `walkArmSpread` from `posture.mjs --tune <id>`, and `postureAudit: true` once it passes. `clipSpeeds: {walk, run}` (m/s the
  clips were rigged for) makes the game play them at the character's real ground speed (the player uses it). Layered characters:
  `outfits`, `defaultOutfit`, `ownAnimations`.
- Cast it in `npcCasting.js` (keep a `fallbackAssetId`). Try without casting: `?cast=<npcId>:<assetId>`.

## Checks before calling it done
0. **Proportions and the standing pose first** (owner, 2026-12-17: all audits passed while the hero "does not even
   look human anymore"): `node scripts/audit/proportions.mjs --id <id> --ref <previous or source .glb>` (every part
   within 8 %), and render him standing front and side next to the previous version before anything else. No
   slimming flags on the player hero; give the arms room with the idle pose / arm spread instead.
1. Posture audit (Git Bash on this PC needs Node on PATH):
   `PATH="/c/Program Files/nodejs:$PATH" node scripts/audit/posture.mjs --id <id>` — every row `ok`
   (P.1 standing, P.2 fingers, P.3 walk, P.4 no fusing). Prefer the **character-qa** agent: it runs this
   outside the main conversation and returns only the failing rows.
2. Look at it — the numbers can't see a face looking down, texture seams, a sock through a hem, arms the game
   spreads too wide or bow legs:
   the factory's `contact_sheet.png` / the layered `check/sheet.png`, then in the game, front and side,
   standing, walking, running. Show the owner the sheet.
3. Record the verdict: `create_character.py feedback <name> good|bad --issues ... --note ...` (also the
   owner's own verdict when given) and add a dated note to LESSONS.md "Review notes" for anything learned.

## Hands (owner rule, 2026-12-16)
Fingers are never straight while standing, walking, running, typing or waving: they rest gently folded
like a relaxed standing hand (reference `D:\AI\characters\_reference\relaxed_hand.jpeg`): the middle
joint bends most, the fold grows toward the little finger, fingertips clear of the palm, thumb relaxed in
front of the index. Only a grab/reach clip (name containing grab, reach, pick or point) may straighten them.
Walking vs jogging (owner, 2026-12-17): walking fingers a bit more closed (`--walk-fist 1.15`), jogging fingers
more open and relaxed, never a fist (`--jog-fist 0.8,0.75,0.65`); `gait.mjs` row G.8 checks it.
Palms face each other (never one up, one down), fingers lie together, the thumb rests along the index (owner,
2026-12-17): `gait.mjs` row G.9, rig flags in the run-cycle playbook.
The rigger bakes this curl into every clip (`FINGER_CURL` in `blender_autorig.py`: index 24/36/16°,
little 33/45/22°); the posture audit's P.2 rows check it on the skinned mesh in every clip. A deeper
curl can push fingertips into the thigh: re-run `posture.mjs --tune <id>` after any finger change.

## Rules
- **The lead session judges each character itself** from the contact sheet, orders fix rounds, and always sends
  the owner the sheet (owner, 2026-12-23: "trust your instinct without asking me for the characters creation").
  Several characters may be built in parallel (owner, 2026-12-24); rules in `portrait-route.md`.
- Back up a character's GLBs before replacing them.
- Commit and push each finished character step after the full audit, without asking (owner, 2026-12-23); anything
  else goes through the **release** skill.
- **Keep this skill current** (owner, 2026-12-24): when a run teaches something that would change how the next
  character is made (a new trap, a better setting, a changed owner rule), write it into `portrait-route.md` or
  this file in the same piece of work, not only into a character's NOTES.
