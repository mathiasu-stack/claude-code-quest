# Resume prompt — Claude Code Quest (next session)

Paste this whole block into the new Claude Code session to pick up.

---

I'm resuming work on **Claude Code Quest** at `/volume1/projects/claude-code-quest`. This is a vanilla JS Three.js 3D office game with a corporate "Kedash Corp" training/welcome theme. No build step, no npm — served via Synology Web Station/Nginx at `http://ds925-urlacher:8888` (Tailscale) or `http://192.168.70.9:8888` (local). Deploy by running `nas-deploy "commit message"` from the NAS — that stages, commits, and pushes to GitHub in one shot.

Read `CLAUDE.md` first (it has full stack + deploy details). Key context the previous session built up that you should treat as live state:

## BETA MERGED INTO MAIN (2026-12-25)

Owner asked for the merge. `main` was fast-forwarded to `beta`; the old main is the local tag `main-before-beta-2026-12-25`.
What changed and why: `BETA-CHANGES.md`. Full audit before the merge: only the 213 accepted hero/heroine findings.
`save_server.py` changed too, so every running server (PC port 8932, the NAS) needs a restart after it gets this code.
Still to do: NAS `git pull` and restart, offline zip rebuild, `.mp4` in `offline_server.ps1`, a room-editor check, a real phone and Safari.

## OPENING FILM (2026-12-25)

45 seconds between "Begin training" and the first day, once per save; again from the title page ("Watch the intro").
`play/cinematic/intro.js` (clock, paintings, captions, sound), `play/cinematic/stage.js` (shots in the real office), music `THEMES.film`.
Owner decided: Maya is the voice on the phone, Ines appears, 45 s.

- The office loads behind the paintings; the second half waits for it. Seen flag `ccq_film_seen` (Reset clears it).
- Shots 1-3 are Gemini clips (owner's account): `play/assets/film/call_hero|call_heroine|tower.mp4`, `_portrait.mp4` for upright phones, each with a
  still that takes over when the clip is late, refused, frozen, or motion is reduced. Cut from `D:\AI\game\beta\cinematic\gemini\` by
  `build-clips.sh` beside it (calls from `call2_*.mp4`; `screen-off.py` darkens the phone at the ear, its lit screen faced the camera). `lobby_glide.mp4` is not used: strangers, a grown-up Ines, somebody appearing from nowhere.
- `floor2-4.webp` are pictures taken in the game (live floors would mean loading three floors at the start); `garden.webp` is the
  spare for the live garden shot.
- Canon changed: Maya made all seven phone calls herself (scenario 8.1, 8.5). She says so on floor M; before that nobody names the caller.

## NOOR 3D MODEL (2026-12-24)

Noor Ali has her own model (Gemini design, Tripo, Mixamo), uncommitted, waiting for the owner's verdict. Work folder and settings:
`D:\AI\characters\noor\` (`NOTES.md`, `build.sh`, `check\sheet.png`).

- New: `play/assets/characters/noor.glb`, `noor_walk.glb`, `noor_run.glb`. Manifest: new entry `noor`.
- `npcCasting.js`: `noor` uses it (fallback `hijab_female`, now worn only by the generic colleagues).
- Reading glasses on a gold chain are real geometry, bound to the same bones as the blouse behind them.
- Posture passes; gait fails 24 rows (raw Mixamo clips; Aisha and Kenji have 19), so no audit flags in her entry.
- Revert: point the `noor` casting line back at `hijab_female` (fallback `sasian_female`), remove her manifest entry and the three files.

## RAJ 3D MODEL (2026-12-24)

Raj Patel has his own model (Gemini design, Tripo, Mixamo), uncommitted, waiting for the owner's verdict. Work folder and settings:
`D:\AI\characters\raj\` (`NOTES.md`, `build.sh`, `check\sheet.png`).

- New: `play/assets/characters/raj.glb`, `raj_walk.glb`, `raj_run.glb`. Manifest: new entry `raj`.
- `npcCasting.js`: `raj` uses it (fallback `sasian_male`, now worn only by the generic colleagues).
- The round gold glasses are real geometry on the head bone, without lenses.
- Posture passes; gait fails 15 rows (raw Mixamo clips, like Kenji's 19), so no audit flags in his entry.
- Revert: point the `raj` casting line back at `sasian_male` (fallback `western_male`), remove his manifest entry and the three files.

## MEI 3D MODEL (2026-12-24)

Mei Chen has her own model (Gemini design, Tripo, Mixamo), uncommitted, waiting for the owner's verdict. Work folder and settings:
`D:\AI\characters\mei\` (`NOTES.md`, `build.sh`, `check\sheet.png`).

- New: `play/assets/characters/mei.glb`, `mei_walk.glb`, `mei_run.glb`. Manifest: new entry `mei`.
- `npcCasting.js`: `mei` uses it (fallback `easian_female`, now worn only by the generic colleagues).
- The silver ear cuff on her left ear is real geometry on the head bone.
- Posture passes; gait fails 19 rows (raw Mixamo clips, like Kenji's 19), so no audit flags in her entry.
- Revert: point the `mei` casting line back at `easian_female` (fallback `western_female`), remove her manifest entry and the three files.

## SARAH 3D MODEL (2026-12-24)

Sarah Chen has her own model (Gemini design, Tripo, Mixamo), uncommitted, waiting for the owner's verdict. Work folder and settings:
`D:\AI\characters\sarah\` (`NOTES.md`, `build.sh`, `check\sheet.png`).

- New: `play/assets/characters/sarah.glb`, `sarah_walk.glb`, `sarah_run.glb`. Manifest: new entry `sarah`.
- `npcCasting.js`: `sarah` uses it (fallback `african_female`, now worn only by the generic colleagues).
- Posture passes; gait fails 17 rows (raw Mixamo clips, like Kenji's 19), so no audit flags in her entry.
- Revert: point the `sarah` casting line back at `african_female` (fallback `western_female`), remove her manifest entry and the three files.

## KENJI 3D MODEL (2026-12-24)

Kenji Tanaka has his own model (Gemini design, Tripo, Mixamo), uncommitted, waiting for the owner's verdict. Work folder and settings:
`D:\AI\characters\kenji\` (`NOTES.md`, `build.sh`, `check\sheet.png`).

- New: `play/assets/characters/kenji.glb`, `kenji_walk.glb`, `kenji_run.glb`. Manifest: new entry `kenji`.
- `npcCasting.js`: `kenji` uses it (fallback `easian_male`, now worn only by the generic colleagues).
- Walk and run are the hero's and Stan's Mixamo clips (exact cards in `NOTES.md`, for Raj).
- Posture passes; gait fails 19 rows (raw Mixamo clips, like Aisha's 19), so no audit flags in his entry.
- Revert: point the `kenji` casting line back at `easian_male` (fallback `western_male`), remove his manifest entry and the three files.

## AISHA 3D MODEL (2026-12-24)

Aisha Mehta has her own model (Gemini design, Tripo, Mixamo), uncommitted, waiting for the owner's verdict. Work folder and settings:
`D:\AI\characters\aisha\` (`NOTES.md`, `build.sh`, `check\sheet.png`).

- New: `play/assets/characters/aisha.glb`, `aisha_walk.glb`, `aisha_run.glb`. Manifest: new entry `aisha`.
- `npcCasting.js`: `aisha` uses it (fallback `sasian_female`, now worn only by the generic colleagues).
- The headphones round her neck are real geometry on the upper spine bone.
- Posture passes; gait fails 19 rows (raw Mixamo clips, like Priya's 22), so no audit flags in her entry.
- Revert: point the `aisha` casting line back at `sasian_female`, remove her manifest entry and the three files.

## PRIYA ENGELHARDT 3D MODEL (2026-12-24)

Dr. Priya Engelhardt has her own model (Gemini design, Tripo, Mixamo), uncommitted, waiting for the owner's verdict. Work folder and settings:
`D:\AI\characters\priya_engelhardt\` (`NOTES.md`, `build.sh`, `check\sheet.png`).

- New: `play/assets/characters/priya_engelhardt.glb`, `priya_engelhardt_walk.glb`, `priya_engelhardt_run.glb`. Manifest: new entry `priya_engelhardt`.
- `npcCasting.js`: `auto-ch10-l01` uses it (fallback `western_female`, now worn only by the generic colleagues).
- `play/play.js`: no `rig` on her `STORY_MENTORS` line (it would override the casting).
- The glasses (thin silver frame, no lenses) and ear studs are real geometry on the Head bone.
- Posture passes; gait fails 22 rows (raw Mixamo clips; Rena 16, Diana 17, Stan 29), so no audit flags in her entry.
- Revert: put `rig: 'western_female'` back on her `STORY_MENTORS` line, remove the `auto-ch10-l01` casting line, her manifest entry and the three files.

## RENA 3D MODEL (2026-12-23)

Rena Vasquez has her own model (Gemini design, Tripo, Mixamo), uncommitted, waiting for the owner's verdict. Work folder and settings:
`D:\AI\characters\rena\` (`NOTES.md`, `build.sh`, `check\sheet.png`).

- New: `play/assets/characters/rena.glb`, `rena_walk.glb`, `rena_run.glb`. Manifest: new entry `rena`.
- `npcCasting.js`: `auto-ch15-l01` and `fin-rena` use it (fallback `western_female`, still worn by Priya Engelhardt and the generic colleagues).
- `play/play.js`: no `rig` on her `STORY_MENTORS` line (it would override the casting); Floor M preloads `rena` instead of `western_female`.
- Posture passes; gait fails 16 rows (raw Mixamo clips, like Diana, Elena and Maya), so no audit flags in her entry.
- Fix round done (clean neck/lining edge, lanyard behind the collar, ears and studs, hairline): only `rena.glb` changed. Before/after:
  `D:\AI\characters\rena\check\sheet_fix.png`; undo of that round: the GLBs in `D:\AI\characters\rena\backup\fix1\game\`.
- Revert: put `rig: 'western_female'` back on her `STORY_MENTORS` line and `'western_female'` in the Floor M line, remove the
  `auto-ch15-l01` casting line, point `fin-rena` to `western_female` (fallback `easian_female`), remove her manifest entry and the three files.

## DIANA 3D MODEL (2026-12-23)

Diana Foley has her own model (Gemini design, Tripo, Mixamo), uncommitted, waiting for the owner's verdict. Work folder and settings:
`D:\AI\characters\diana\` (`NOTES.md`, `build.sh`, `check\sheet.png`).

- New: `play/assets/characters/diana.glb`, `diana_walk.glb`, `diana_run.glb`. Manifest: new entry `diana`.
- `npcCasting.js`: `diana` uses it (fallback `western_female`, now worn by Rena, Priya Engelhardt and the generic colleagues).
- Posture passes; gait fails 17 rows (raw Mixamo clips; Elena and Maya 16), so no audit flags in her entry.
- Revert: point her casting line back to `western_female` (fallback `easian_female`), remove her manifest entry and the three files.

## ELENA 3D MODEL (2026-12-23)

Elena has her own model (Gemini design, Tripo, Mixamo), uncommitted, waiting for the owner's verdict. Work folder and settings:
`D:\AI\characters\elena\` (`NOTES.md`, `build.sh`, `check\sheet.png`).

- New: `play/assets/characters/elena.glb`, `elena_walk.glb`, `elena_run.glb`. Manifest: new entry `elena`.
- `npcCasting.js`: `elena` and `fin-elena` use it (fallback `western_female`, which Diana and fin-rena still wear).
- `play/play.js`: Floor M also preloads `elena` for the ceremony.
- Fix round after the owner's first look: arms closer, feet together, hair loops gone, clean collar line, even skin, gold drop earrings, scarf pattern
  all round. Texture re-baked from the full-detail model. Before/after: `check\sheet_fix.png`; undo only this round: end of `NOTES.md`.
- Posture passes; gait fails 16 rows (raw Mixamo clips, Maya 16, Stan 29), so no audit flags in her entry.
- Revert: point the two casting lines back to `western_female` (fallback `easian_female`), take `'elena'` out of that preload line,
  remove her manifest entry and the three files. Never restore whole files from `backup\`.

## MAYA 3D MODEL (2026-12-23)

Maya has her own model (Gemini design, Tripo, Mixamo), waiting for the owner's verdict. Work folder and settings:
`D:\AI\characters\maya\` (`NOTES.md`, `build.sh`, `check\sheet.png`).

- New: `play/assets/characters/maya.glb`, `maya_walk.glb`, `maya_run.glb`. Manifest: only her entry (`textureOverride` gone).
- `play/ui/portraitStudio.js`: the CEO wall painting aims at the face from the crown (the new rig's head bone sits lower).
- `play/play.js` `_spawnFinaleCast`: finale figures get their standing pose at once (all three stood in a T-pose). Comments here and in `npcCasting.js`.
- Fix round after the owner's first look: texture re-baked from the full-detail model (eyebrow mark gone, sharper face), painted hair
  strands, trouser crease, white pearl. After the finale she stands 2.6 m from Linda (`play.js` `spawnNPC`, pos [-4.7, -6.4]; closer, the talk key picks Linda). Before/after: `check\sheet_fix.png`.
- Posture passes; gait fails 16 rows (raw Mixamo clips, Stan fails 29), so no audit flags in her entry.
- Revert: put her old entry back from `D:\AI\characters\maya\backup\manifest.json` (only her entry, never the whole file;
  `maya_skin.jpg` is still in the folder) and the camera lines in `portraitStudio.js`. Keep the finale fix.

## CRITIC FIXES (2026-12-22/23) — answer to "Employee of the Cycle" (D:\AI\game\review\article.md, ledger.md)

Agent reports, scripts and screenshots: `D:\AI\game\review\fix\<agent>\`. Asset backups: `fix\loading\backup\`.

- **Tests** (ui/test.js, engine/evaluator.js): every hands-on test is graded only on the `result` of a real
  `claude -p ... --output-format json` run that repeats the attempt's code; new criterion type `check` (Claude
  answers CHECK n YES/NO about the practice folder `~/kedash-support`). Brief, command, hint and criteria ask
  for the same thing; an honest run scores 100 on all 17 (played with real sessions in PowerShell 5.1).
  Commands have no `&&`. Briefs say "the CLAUDE.md in this folder, leave my personal one alone".
- **Quiz**: blank submit refused, no answer key after a fail, wait 30 s / 2 min / 5 min, new draw each attempt.
  Questions rewritten: audits `data::2.15-2.17` fail when the correct option is the longest (or one position)
  in more than 35 %.
- **Verified runs**: `/verify-run` + `/verify-receipt` in save_server.py AND offline_server.ps1, only when the
  server is bound to loopback (launchers). Prompts/flags only from `data/verify_prompts.json`; HMAC receipts,
  key in `~/.claude-code-quest/verify.key`. Passes are "verified" or "self-reported"
  (`Progress.testProof/chapterProof/isVerified`, `Scoring.getTitleProof`). A hands-on pass adds the Playbook
  piece by itself.
- **Two tabs** merge progress (`storage` event + merge before save). Admin helpers need the passcode;
  `App.navigate` refuses locked chapters (test scripts must seed the save first).
- **Practice terminal**: `ui/practice.js` + `data/practice1-4.js` (one per floor, keyed by lesson id), all 75
  lessons, optional, 5 PP once. Guide: `docs/practice-authoring.md`. Audit: `scripts/audit/practice.cjs`
  (in run-all.sh).
- **Lessons** rewritten for non-developers, facts checked 2026-12-22 against the docs and CLI 2.1.355
  (`fix\lessons\fact-check.md`); house method labelled "the Kedash method".
- **2D shell**: "Before you start" card + "About and requirements" (unofficial, what you need), keyboard and
  screen-reader support, contrast fixed, reduced motion (`App.reducedMotion()`, `ccq_motion`).
- **3D**: spawn faces Linda; E/Enter talk, Q/R turn, left-drag look, rebinding (`play/ui/controls.js`,
  `ccq_controls`); Escape closes panels; stage directions staged (`play/story/staging.js`), not printed;
  procedural celebration cue; HUD (`play/ui/hud.js`); reload returns to the same spot.
- **Prompt Garden** (front door): `play/world/garden*.js`, assets `play/assets/garden/`. 17 jobs, one per
  chapter (data in `gardenRounds.js`); Sprout does the built instruction literally. Progress in
  `progress.knowledgeChecks['garden-<chapter>']`, 50 PP once. First visit: an explanation card (`ccq_garden.how`,
  back with "?"). Touch: the open panel holds the player and the camera shows the beds (`_hold`, `_overview`);
  × gives the joystick back. Each row has a `tag` (name of that part, 12 letters at most).
- **Loading**: `play/loadQueue.js`. Lobby playable after 11-17 MB (was ~50). Only the current look, the first
  colleague and nearby people block; the rest streams; next unlocked floor prefetches when idle. 22 asset files
  recompressed. `ESSENTIAL_IDS` note below is out of date.
- **After changing dialogue**: rebuild the voice pack (done 2026-12-23 for the 271 changed lines).
- **Names and points**: "Quiz" and "Hands-on test", together "the chapter test"; proof words "self-reported" /
  "checked by the game". A chapter pays its test reward once (first test passed; reward + chapter bonus shown
  as one number, ch1 = 500); practice 5 PP once per lesson; garden job 10 PP once.
- **Lesson props** (`play/world/lessonRegistry.js`): `useAt` + `useRadius` = where the player stands to use
  one, `solid: [w, d]` = its collider. Props on floors 2-4 were invisible before this pass.
- **Not done / not tested**: the "Run it for me and verify" button in a browser by a player; real phone, screen
  reader, Mac; ch15 Windows deny-rule hint (`PowerShell(rm -rf *)` protects little); lesson knowledge checks
  still allow unlimited retries; ~170 requests to the lobby (needs bundling). A real old output with the new
  code swapped in still passes as "self-reported" (inherent). Proposed text for CLAUDE.md (verified-run
  security, `check` criterion): `D:\AI\game\review\fix\tests\claude-md-proposal.txt`, not applied.

## DIALOGUE PORTRAITS (2026-12-23)

- A large painted portrait of the speaker stands beside the dialogue card (on the card's top edge on an upright phone).
  Pictures: `play/assets/portraits/<file>.webp` (transparent, 768 px high, max 200 KB), listed with their size in `index.json`
  there. **Only portraits in that list are shown**; everybody else keeps the small rendered face.
- **Who has which picture**: `engine/portraits.js` (`window.Portraits`), one table for the 3D game and the 2D pages.
  1. A named person: `CAST` (NPC ids, including the `fin-*` stand-ins and the mentors `auto-ch10-l01`, `-ch14-l01`, `-ch15-l01`).
  2. Any other colleague: `pool_<model>`, the model of the body on screen (`portraitFileFor` in play.js).
  3. The player: the name of the current look (`currentPlayerRig()`, lookLadder.js).
  A speaker known only by name (relayed lines, scenes) goes through `portraitFileByName`.
- Drawing: `play/ui/bustPortraits.js` + "Painted bust portraits" in style.css. The place is reserved from the size in
  index.json, so the text does not move when the picture arrives; a picture that fails to load gives way to the small face.
- 2D: `data-person="<Full Name>"` + `Portraits.fillFaces(root)` turns an emoji into the face (test briefs, memo after a pass).
- Loading: index.json when the lobby is playable, a picture when its owner speaks, then the floor's people one by one when
  all models are in (`preloadPortraits`).
- **Add one**: `scripts/portraits/cutout.py <picture.png> <file>` (character notes in `scripts/portraits/cast.json`), then
  `node scripts/portraits/build-index.mjs`. Audit `data::2.18` fails when the index is out of date.
- **Not done**: Jordan Kim, Alex Rivera, Priya Patel and Sam Okafor (test briefs) have no 3D character and keep the emoji.

## WORLD SURFACES + HIGH-GRAPHICS OUTPUT (2026-12-22)

- **High graphics fixed for the whole game**: `postfx/composer.js` now applies tone mapping and sRGB (it never did), and
  the sky reflection map is at `scene.environmentIntensity = 0.1`. High matches low plus shadows and bloom. **Judge
  colours in the real game, never with a second renderer.**
- **`play/world/surfaces.js`** dresses floors 2-4 and the west wing of floor 1 (library, File Workshop, Plan War Room).
  One line per room in `ROOM_SURFACES`: floor, accent paint, wall panels, what hangs on the walls, and `zones`.
  No lights or shadow casters; boxes merged per material; texture coordinates in metres.
- **Zones** (owner: "avoid large empty areas"): rugs, planters, low partitions, glass screens and columns, listed per
  room as [kind, u, v, ...]; the comment above the table has the coordinates and spacing rules. Colliders come from the
  same list (`surfaceColliders`, used by registerStaticColliders). Columns fade when they hide the player
  (`fadeColumns`). Space is left for the new furniture on the rugs.
- **Textures**: `play/assets/textures/*.jpg` (11 files, FLUX.1 schnell) from `scripts/textures/make_tileable.py`.
- Library: herringbone floor, pale coffered ceiling (`libraryCeilingMaterials`). Floor signs name the floor only.
- Floor M a little brighter (existing lights only). The reception keeps its floor and desk; its walls are panelled
  by `dressLobby()` (owner approved).
- `loadFloor` and `start` wait for textures; a second call for the same floor joins the first.

## WORLD FURNITURE (2026-12-22)

- Floors 2-4, File Workshop, IT room and Plan War Room use the walnut kit (`kit_*`), one landmark each (`lm_*`) in ch04, 07, 08,
  10, 12, 14, 15, 16; two reading tables in the library; cream sofas in the lobby. All plain entries in data/rooms.js.
- Entry: `{ type: 'decoration', id: 'kit_sofa', pos, rotY }`, no size needed. Builders: `shelving` (with books, `seed`), `plinth`.
- **Loading**: only `kit_sofa` is in ESSENTIAL_IDS. Other models are placed when they arrive (`whenDecoration`, `latePlaced`);
  loadFloor waits up to 8 s for its room's models. Colliders come from the model (`kitCollider`, `kitParts` for the gate).
- Kit pieces share their materials: never tint one instance. Kit lamps have no light; the two west-room table lamps do (keep them).
- **Placement rules**: 1.5 m from every NPC (1.4 m for the chapter desks), 0.9 m either side of the line elevator -> first
  colleague. The north rugs and screens in surfaces.js moved off those lines (`zonesNorthWest`, `zonesElevator`).
- The world audit now sees floating props in panelled rooms (their merged wall finish hid them) and ignores contact shadows.
- The laptop model carried a real brand's logo: painted out at load (`REPAINT`).

## ELEVATOR, GARDEN DOOR, FOOTSTEPS (2026-12-22)

- **Elevator**: closed walnut car with bronze posts and a sill (`buildElevatorCar` in surfaces.js, `world/elevator.js`);
  the street tree that stood inside the shaft moved to z -10.7 (`world/depth.js`). No doors yet.
- **Garden door** fills its gap (`buildGardenDoor`); the old `door` line in data/rooms.js is gone.
- **Footsteps** follow the floor under the feet: `footSurfaceAt(x, z, floor, chapterIds)` in surfaces.js ->
  carpet / wood / stone / raised / grass in `audio/procedural.js`. The metal sound is unused. Steps sit ~15 dB under
  voices; `FOOT_MIN_GAP_MS = 180`. `surfaceForZone` (zoneConfig.js) is removed.

## OWNER DECISIONS AFTER THE PLAYTHROUGH (2026-12-22, committed 2026-12-22)

- **ch17 has a Quiz** (`ch17-test-mcq`, 14 questions): phone players can finish the game.
- **Levels** need more points (engine/scoring.js); "VP of AI" is awarded only by the ending (scene `finale` seen).
  Older saves keep their level (`progress.levelFloor`, set once when `levelCurve` is missing). A failed retry of a
  passed test no longer takes the pass back.
- **Playbook board** lights only for a real pasted file: `Progress.hasPlaybookPiece/recordPlaybookPiece`, noted in
  ui/test.js after a hands-on answer. After a Quiz pass, pasting just the file in Hands-on adds the piece.
- **Voice pack**: `play/assets/voices/<sha256(voice\ntext)>.mp3` (925 lines, tracked in git) + `index.json`. Since 2026-12-25 the
  game fetches them itself as static files (`play/audio/voice.js`), so they also play in the Windows copy without
  Python; /tts is asked only for a line that is not listed (204 = "can't", the browser speaks it). **After changing
  dialogue, names or voices run** `node scripts/tts/build-voice-pack.mjs` (`--dry-run` first): it plays the whole
  story headless and records what changed. Who has which voice: `play/audio/voiceCast.js`. What it sounds like:
  `VOICE_MAP` in `scripts/tts/kokoro_server.py`. Names and terms: `pronunciation.json`. Moods: `directions.json`.
  The service on 8941 runs the copy in the main folder and is not used by the build.
- **Scene voices**: scene beats now use their speaker's voice (`setSpeaker` / `voiceProfileByName` in play.js); all
  scenes used one default voice before. Ines = af_jessica moved away from the adult voices inside Kokoro (~240 Hz,
  no pitch trick); a real child voice needs another engine.
- **Azure cost check**: the whole game is 87,393 spoken characters. Free tier 500,000 a month; paid $15 per million.
- **Stan redone from scratch** (Gemini 3-view sheet with the hero's sheet as style reference -> Tripo H3.5 -> Mixamo
  Walking/Running; D:\AI\characters\stan\v5, notes in LESSONS.md "stan v5"). Upright; holds the blue folder in his hand
  (`FOLDER_IN_HAND`); lobby loop 1.3 m/s with `clipSpeeds`, now used by routine NPCs too (liveAgents `setGroundSpeed`).
  Posture: only the finger-curl rows fail (accepted category). Tripo credits left: 2500.

## CHAPTER 4-17 PLAYTEST FIXES (2026-12-22, committed 2026-12-22)

Played display chapters 4-17, the finale and the epilogue as Hero on a test save (chapters 1-3 marked done).
Hands-on with real `claude -p` runs, except ch13/ch14/ch16 (Quiz). No console errors on the final code.

- **ch17 is taught at the Product Lab bench** (lobby): `CAPSTONE_ID`, `capstoneBench()`, `stepLabel`. It had no
  teacher and could only be opened from the 2D dashboard. After it the compass leads through the remaining story
  (`storyObjective()`: Ines / Engelhardt if skipped, Marcus, Maya on floor M).
- **`clearInteractables()` runs at the top of buildWorld**: it used to run after the lobby was built and left the
  Playbook board and the Product Lab dead.
- **Talk/E prompt**: ignores objects on other floors and locked notes (they blocked the ch09 assessor); the current
  teacher, a pending scene and the current bench win over neighbours (`isGoal`, `hasScene`).
- **Cast**: `STORY_MENTORS` puts Dr. Priya Engelhardt, Sam Okoye and Rena Vasquez at ch10/ch14/ch15 lesson 1;
  `personFor()` gives every generated colleague a unique identity (92 people, 82 needed; adding lessons may need more).
- **Look**: hero/heroine rigs get no box props (halo, collar, dark tint); `officeFloorColor()` and non-metallic
  floors; wall signs keep their proportions and a readable colour; elevator arrival 5 m clear of the shaft.
- **Text**: Business Brain lines no longer say "library" (the chapter is on floor 2); `firstName()` skips "Dr.";
  assessors mention waiting story scenes; ch16 brief accepts the native installer; ch17 is sent by Maya Kedash.

## CHAPTER 1-3 PLAYTEST FIXES (2026-12-22, committed 2026-12-22)

Played ch01, ch05, ch06 (display chapters 1-3) as Hero, fixed, replayed as Heroine with real `claude -p`
runs and the Quiz track (2,475 PP, no console errors). Repeating problems were fixed for every chapter.

- **Quiz passes now count everywhere**: gates, story tiers and NPCs asked `isTestPassed('chNN-test')`, which
  is the hands-on test only, so a Quiz pass left the library locked. Use `Progress.isTestCleared(p, id)`
  (either track) in world/story code; `isTestPassed` only for that exact test.
- **Results window** no longer closes itself 2.6 s after a pass. Playbook points need the named heading
  (`heading`/`list` in ui/test.js CAPSTONE, checked in evaluator.js `claude-md`).
- **Portraits**: canvas textures (name tags) counted as "not loaded", so every dialogue showed an emoji.
- **Ceremony**: the dance threw every frame for GLB players (now hops with the jump clip); tiers/milestones use
  curriculum position, not the id number; text names the real new level; softer spotlight.
- **Content**: all 75 lessons have a knowledge check; 11 `evidence.prompt`s now run the scenario's own task
  (ch05/ch06 run the player's saved `prompt.md`). `/model` text matches the docs (saved as default).
- **Text**: speech quotes are stripped from STORY_LINES/STORY_SCENES at load (authors keep writing them);
  generated colleagues no longer share a first name with the hand-built cast; hand-offs name the next room.
- **World**: Marcus's routine is inside the IT room; Lars stands beside the carpet; signs over the two unsigned
  west-wing doorways; `settleStaticObjects` works again (raycaster.camera); sun `normalBias` 0.04 (floor
  stripes); couch and bookshelf textures repainted at load (`REPAINT`); shelves count as camera walls
  (`shelfOccluder`); the library counter has a collider.
- **Voice**: cleanForSpeech keeps apostrophes (it read "You ve got"); the player has their own voice.

## KOKORO NPC VOICES (2026-12-22, committed 2026-12-22)

Voices sounded robotic / wrong-accented (Linda Indian) because `/tts` had no Azure key → 503 → random
browser voices. Owner chose **Kokoro-82M** (Apache-2.0, local) instead of Azure.
- **Dev PC service**: `D:\AI\tts\` (venv: torch cu128 + kokoro 0.9.4; model in `hf-cache\`; README has
  licences — espeak-ng fallback is GPL, never ship it). Start: `powershell -File D:\AI\tts\start-kokoro.ps1`
  (also in `D:\AI\tools\start-ai-services.ps1`) → `scripts/tts/kokoro_server.py` on 127.0.0.1:8941,
  `POST /synth {voice,text}` → 24 kHz WAV, ~0.1 s per line on the 4090.
- **save_server.py** (still zero-dependency): no Azure key + `local_tts_url` (gitignored `tts_config.json`
  `{"local_tts_url": "http://127.0.0.1:8941"}`, or env `CCQ_LOCAL_TTS_URL`) → cache misses go to that
  backend. Cache key/validation/public budget unchanged; cache stores `.mp3` (Azure) or `.wav` (local),
  either serves the key. Backend down → 503 → browser voices as before. Config is re-read per request,
  but a running server must be restarted once to load the new code.
- **Casting**: the client still sends Azure names; `VOICE_MAP` in kokoro_server.py maps each to a Kokoro
  voice (+speed). voice.js buckets now hold 3–4 names each (en-NG/en-HK borrow KE/ZA/TZ and SG/PH names)
  and `AZ_CAST` pins Linda → Ava (af_heart), Maya → Michelle (af_kore), Marcus → Andrew (am_michael);
  `fin-*` stand-ins use the original's voice; Ines → Ana (af_sky). **A name added to voice.js must be
  added to VOICE_MAP** (unknown name → 502 → browser voice for that line).
- Old Azure cache (50 mp3, June) moved to `D:\AI\tts\backup\tts-cache-azure-2026-06\` so voices don't mix.
- **NAS follow-up (not done)**: the public NAS has no GPU. Options: (a) pre-fill `tts-cache/` on the PC
  (walk every dialogue line × its voice name through `/tts`) and copy the .wav files to the NAS — but
  save_server answers 503 before the cache when no backend is configured, so it also needs "serve cache
  even when unconfigured"; and WAV is ~50 KB/s (500 MB cache cap ≈ 2.8 h of speech); (b) kokoro-onnx +
  onnxruntime on the NAS CPU (int8 model ~90 MB; 3.8 GB RAM and a slow CPU, so expect seconds per line —
  pre-fill would still be needed); (c) point the NAS's `local_tts_url` at the PC over Tailscale (only
  works while the PC is on, and the service would have to listen on the tailnet IP, not 127.0.0.1).

## CHAPTER 1 PLAYTEST FIXES (2026-12-21, committed 1dafafe)

The owner asked for a chapter 1 playthrough, then "fix them all, and fix for all chapters at once when
it repeats". 24 findings; fixed and re-played on a fresh save (port 8940, real `claude -p` evidence,
pass → 770 PP, title + badge "Junior Associate"). Audit: only the accepted hero/heroine posture+gait FAILs.

- **Levels**: the sidebar/HUD badge now follows the PP level (`refreshTierBadge()` in app.js). The
  promotion card/toast use `Scoring.getLevelLabel()` (ceremonyManager `currentLevelTitle()`); a pass that
  doesn't change the level says "✅ CHAPTER CLEARED" instead of "PROMOTION".
- **Quick Study** (quiz-ace) only for a first-try correct answer (progress.js `firstTry`, lesson.js).
- **Markup**: backticks in knowledge checks/MCQs render as `<code>` (`window.kcInline`); NPC dialogue
  `*word*` → italics, `(beat)` → grey stage direction (`parseDialogueMarkup`); TTS drops the asterisks.
- **Camera**: door lintels count as camera walls (`isCameraWall`); the wall ray aims at the ceiling-capped
  height; a wall may pull the camera to 0.6 m (`CAM_WALL_MIN`; zoom minimum stays 2.5). Only the FORWARD
  part of the input steers the camera now (A/D strafe instead of spinning the view); help line mentions Q/E.
- **Lobby**: the gold cove strips (a line across every view) are no longer built; couch.glb preloads (the
  sofas were the brown procedural boxes); pillows are muted squashed spheres; the floor_tile GLB's
  roughness map is dropped (white glare spots).
- **Labels**: name tags sit at the Head bone (`nameTagHeight`, nameTags.js); zone-door signs and the CEO
  plaque are flat depth-tested planes (`makeLabelPlane`), not floating sprites. Talk prompt ranks flavor
  NPCs 1.5 m further away, so the lesson NPC wins.
- **UI**: lesson overlay max 900 px and centred; landing card more opaque; gear/audio/badge no longer
  overlap; welcome modal shows "type your first name" / "pick Hero or Heroine" hints; hero/heroine
  portraits are Blender renders of the in-game models.
- **Copy**: ch01 hints name real places (Marcus in the IT room via the west door, Aisha by the east sofas,
  Kenji west sofa, Diana east windows); Sarah now sends the player down the red carpet to the Knowledge
  Library door (it was "the door behind me" = the lawn exit); the generic assessor line no longer promises
  a door behind them. curriculum ch01: l01 list, l02/l03 answer fixes, l05 stamp uses `FACTS.cliVersion`,
  brief explains the Playbook.
- **Not changed**: Ines's "orange arms" (every rig shares the white emissive map; close up she looks right);
  Stan Vesely walks hunched (posture not enforced for him; a re-rig is one-character-at-a-time work for the
  owner to green-light); a dark shape behind "← Dashboard" did not reproduce.

## IT-ROOM LAG, NPC HAND-OFF, ASSESSMENT UI (2026-12-03, DEPLOYED)
- **IT-room freeze:** zone changes added/removed lights, and any change in light
  or shadow-caster COUNT recompiles every shader. `LightingManager` now uses a
  fixed accent pool on floor 1 (`accentPoolForZone`). Never add/hide a light or
  flip castShadow on a zone change. `roomZoneBoxes()` had also mistaken the IT
  ceiling for the File Workshop's footprint.
- **"Where next" comes from the NPC:** closing the lesson/test window calls
  `queueNpcHandoff()` (play.js), after any promotion ceremony. The old
  "next stop" modal and the in-window banner (in 3D) are gone.
- **Practical test = one card + answer box** (`buildBrief` / `buildHelp` in
  ui/test.js). Lesson-window pages are always light; only the frame is dark.
- **All 75 lessons verified:** the other 58 were re-read in full against the docs on
  2026-12-03 (v2.1.335). "Chapter N" in lesson text means DISPLAY order
  (CURRICULUM position), not the chapter id. The monthly routine re-reads all lessons.
- **Full 3D browser tests overload this NAS** (3.8 GB RAM). Cap the container
  (`--memory 1400m --memory-swap 1400m`), use low graphics and block `*.glb`.
  `browser-smoke.sh` does none of this yet; don't run it on the NAS as is.

## REVIEW + IMPLEMENTATION (2026-11-25, DEPLOYED) — read docs/review-2026-11.md §7–§8
Owner asked for a critical review, made 7 decisions, then said "proceed with
everything". Done and pushed (commits bb3d422 → 943c444):
- **Security (R0):** save_server.py serves an ALLOWLIST checked on the
  normalized path (the old prefix blocklist leaked tts_config.json, .git,
  logs and the passcode through the public Funnel URL). Funnel traffic is
  detected by `_is_public()` (forwarding headers / ts.net Host / non-private
  IP): /save is 404 for it, /tts is cache-only plus a 20k-char/day budget.
  Admin passcode ROTATED → gitignored `admin_config.json` (owner has it);
  app.js holds only the hash. Use the room editor via ds925-urlacher:8888 or
  the LAN URL, never the ts.net URL. Azure key returns 401 (dead) — the owner
  must issue a new one to re-enable neural voices.
- **engine/layout.js** = the single chapter→floor→room→NPC-slot mapping (play.js,
  progress.js, audits). 8 lesson NPCs per room. ch16-l07 was unreachable; fixed.
- **data/facts.js** = model names/prices/defaults/TTLs; lessons interpolate it.
  MONTHLY re-verify (owner decision); audit data::2.13 fails after 35 days.
  Current facts: Opus 5.5 default ($4/$20), Sonnet 5.5 ($2/$10), Haiku 5.5
  (from $0.10/$0.50, 1M), Fable 5.2 ($8/$40); effort default medium; cache
  TTL 1h on subscriptions, 5m otherwise. CLI v2.1.332.
- Content pass ④ fixed every row of the review's §4 (hooks exit 2, statusline
  stdin JSON, plan-mode script → acceptEdits, SKILL.md path, McpServer,
  resume, /output-style, /agents, /code-review). 4 new lessons: ch11-l06,
  ch12-l05, ch14-l06, ch16-l08 (75 lessons; ch16 is at room capacity 8).
- **Evidence gate:** every practicalTest has `evidence`; ui/test.js makes it a
  REQUIRED criterion (real `claude -p --output-format json` result repeating
  the attempt's KDQ code, or a SKILL.md). Keyword salad fails all 17 tests
  (audit evaluator::5.2).
- Videos are `{title, channel, url}` link cards (20 of 75 lessons); no placeholder.
- play.js split started: furniture builders → play/world/furniture.js.
- NO `?v=` on ES module imports anywhere under play/ (audit layout::4.5).
- `scripts/audit/browser-smoke.sh` (Playwright via `sudo docker`) — clean.
  Known pre-existing console noise: Raycaster sprite warning, "FACE MISSING".

**Open / next:**
1. MCQ track still grants a full chapter pass on its own — conflicts with
   decision 2; needs an owner call.
2. Remaining play.js seams (layout math → roster → dialogue → floors → loop),
   one per session, browser-smoke after each.
3. New Azure key (owner), then re-enable TTS.
4. Monthly re-check is AUTOMATED: cloud routine "CCQ monthly curriculum audit"
   (trig_01FozZkE723c1bjVcDZgkBZJ, 1st of month 05:00 UTC, Opus 5.5) opens a PR
   from a claude/monthly-audit-YYYY-MM branch. Review and merge it; then pull on the NAS.

## CURRICULUM AUDIT ③ (2026-11-24, FINDINGS ONLY — nothing edited yet)
Owner asked for a critical, step-back audit. Verified against live docs
(code.claude.com/docs commands/hooks/statusline/model-config/permissions/costs,
platform.claude.com models overview) on CLI v2.1.331. Headlines:
- **Model generation stale again**: current = Opus 5.5 ($4/$20), Sonnet 5.5
  ($2/$10), Haiku 5.5 (from $0.10/$0.50, **1M ctx**), Fable 5.2 ($8/$40).
  **Claude Code default is Opus 5.5 on every plan** (lessons say Sonnet).
  Default effort is `medium` on the 5.5 models (lessons say `high`). `best` =
  same as `opus`. Cache reads 5% on Opus/Sonnet 5.5. "Ultra" plan exists.
- **Pass ② reversals**: `/output-style [style]` and `/reload-skills` ARE in the
  current commands table (ch15-l04 says "There is no /output-style command").
  `/plan` is real — the open question is closed, leave it. `/agents` no longer
  opens a picker (v2.1.197+). `/review` is an alias of the `/code-review` skill.
- **Wrong from the start**: hook exit 1 does NOT block (only exit 2) — ch15-l03;
  statusLine gets JSON on stdin, not env vars — ch15-l04; ch16-l06 script runs
  `--permission-mode plan` but must write a file; ch08 test asks for
  `.claude/skills/support-reply.md` (invalid path); ch13-l04 MCP SDK snippet
  calls `.tool()` on low-level `Server`; ch03-l02 says 1M only on Max/Team;
  ch01-l03 uses /compact for cross-session handoff (resume is taught nowhere).
- Cache TTL taught as a hard 5 min; /usage now shows a per-request TTL (1h seen).
- Biggest gaps: --continue//resume, Esc/course-correct, verification, /diff +
  /code-review + GitHub app/Actions, worktrees, background agents//tasks, /goal,
  /loop + /schedule, workflows, managed settings, /import, /powerup.
- Structural recommendation: volatile facts into one data file; restructure
  around delegate→verify→ship; move safety/permissions to week 1; one audience.

## GRAPHICS QUALITY TIER (2026-08-30, DEPLOYED) — for constrained work laptops
Owner: "the game is very slow on my company's laptops due to constrained GPU
resources, can we make the offline version less graphics intensive?"

**Root cause: the reduced tier already existed, but every switch hung off
`isMobile()`.** A locked-down work laptop reads as a *desktop* by that test, so
it got DPR up to 2 (4× the fragments), MSAA, a full-res bloom chain, soft
shadows, IBL reflections, every accent point light and the dust motes.

**Deliberately NOT forked per-build.** The offline zip is a `git archive` of the
same tree (verified byte-identical), so a build-time difference would be drift.
One codebase, one setting, works hosted and offline.

### `play/lighting/quality.js` (NEW)
`isMobile()` keeps meaning "touch device" (input/layout); new `isLowGraphics()`
means "should we spend GPU". Mode in localStorage `ccq_graphics`:
`auto` (default) | `high` | `low`. Three ways it resolves:
1. **Up-front probe** (`probeHardware()`, called BEFORE `setupRenderer()`
   because `antialias` is fixed at construction): a 1×1 throwaway WebGL context
   reads `WEBGL_debug_renderer_info`. **Software renderers** (SwiftShader,
   Microsoft Basic Render Driver, llvmpipe) → low immediately; that's a
   no-GPU-driver corporate machine and no tuning saves it. Also ≤2 cores, and
   no-WebGL-at-all. Probe context is released via `WEBGL_lose_context`.
   Deliberately narrow — it never upgrades, and an ordinary Intel iGPU is left
   to the sampler rather than pre-judged.
2. **Frame sampler** (`noteFrameTime()` in the render loop): 6s warm-up (shader
   compiles/GLB decodes would condemn a good machine), then ≥60% of a 120-frame
   window over 40ms → downgrade. Fires ONCE, never reverses (flapping is worse
   than either tier). Distinct from the existing `_reportFrameSpike` telemetry.
3. **Manual**, via ⚙ → Graphics (Auto/High/Low). An explicit choice clears the
   sampler verdict in BOTH directions.

### What low mode turns off
`renderer` antialias + `shadowMap.enabled` (52 castShadow sites) + shadow type;
**pixel ratio → 1** (the single biggest lever); **the whole PostFx composer**
(`postfx = null`, loop already falls through to `renderer.render`); **the IBL
env probe** (per-fragment env lookup in every MeshStandardMaterial); lamp
PointLights (the code comment already called these "the single biggest
per-fragment cost on weak GPUs"); dust motes; skyline 34→22; LiveAgents
ambient cap 4→2; atrium/elevator/nameTags reduced paths.

`applyLiveDowngrade()` applies only what's safe mid-session — pixel ratio,
composer teardown, and shadows-off *with a material `needsUpdate` traverse*
(without it, materials keep sampling a map nothing updates). Light counts and
scene density are baked at build time, so the toast tells the player the rest
lands next time they enter.

**Finale safety**: `LightingManager`'s `mobile` flag only halves shadow-map
sizes and drops `castShadow` on accents — it does NOT remove accent lights, so
Floor-M's warm key light on Maya still pools and the reveal still reads.

### GOTCHA that nearly shipped broken
`quality.js` was **untracked**, so `git archive` left it out of the zip — the
offline `play.js` would have 404'd on its import and Play mode would not have
loaded AT ALL. The build script's untracked-file warning (added 2026-08-25)
caught it; I had piped it past `tail`. **Read the build output, not its tail.**
Zip is now **242 files**.

Also load-bearing: both importers use a bare path with **no `?v=`**
(`./lighting/quality.js` from play.js, `../lighting/quality.js` from
settings.js) so they resolve to ONE module instance — `_autoLow` is module
state and would fork under mismatched query strings (same trap as AudioManager).

### VERIFIED / NOT VERIFIED
Verified: quality module logic under simulated browsers (defaults, forced
modes, sampler fires exactly once, manual High beats the sampler, fast frames
never trigger); probe against 7 hardware signatures incl. SwiftShader / MS
Basic Render Driver / llvmpipe / 2-core / normal iGPU / RTX / no-WebGL; all 98
JS files parse; audit clean; offline zip serves the whole module graph 200.
**NOT verified: actual FPS on real hardware** — there is no browser automation
in this environment (Claude-in-Chrome is not connected here). The owner needs
to confirm the gain on the actual laptops.

## CURRICULUM ACCURACY PASS ② (2026-08-26, DEPLOYED) — model generation sweep
Owner asked for an audit of whether the lessons are still true against current
Claude Code. Full findings published as an artifact:
https://claude.ai/code/artifact/52ede671-194d-4bb4-af37-cde073ce9178
Verified against LIVE docs (commands, cli-reference, memory, hooks,
model-config, skills pages) + the bundled claude-api skill — NOT from model
memory (training cutoff is Jan 2026; it is now Aug 2026).

### FIXED + DEPLOYED (audit steps ① and ②)
The headline: the curriculum taught **one full model generation behind**, and
ch10's quiz **graded correct answers as wrong**.
- **Model IDs swept globally**: `claude-opus-4-8`→`claude-opus-5` (×8),
  `claude-sonnet-4-6`→`claude-sonnet-5` (×7) across curriculum.js +
  curriculum2.js.
- **ch10 rewritten** (l01/l02/l03 + q01–q06): "Claude 4 family"→Claude 5
  family; Opus 5 / Sonnet 5 / Haiku 4.5 tiers with correct context sizes;
  Fable 5 repositioned (not default, `/model fable`, credit-consent prompt);
  picker mockup gained a Fable row; **full alias list added** (`fable`,
  `best`, `opusplan`, `default` — `opusplan` explicitly tied to ch12 plan
  mode); a callout that **aliases resolve per provider** (Bedrock/GCloud may
  still be Sonnet 4.5).
- **1M context de-levered**: was taught as an opt-in tier you switch on via
  `claude-opus-4-8[1m]`. Now native on Opus 5 + Sonnet 5; the `[1m]` aliases
  only matter behind an LLM gateway. Haiku 4.5 stays 200k. Section retitled
  "the lever that retired" and the lesson's "three levers" intro reworded to
  stay coherent.
- **COST RATIOS were wrong and the audit missed them** (found while editing):
  lessons taught Opus ≈15× Haiku / Sonnet ≈3×. Real today: Opus 5 $5/$25,
  Sonnet 5 $2/$10, Haiku 4.5 $1/$5 → **5× and 2×**. Fixed in ch10-l03,
  ch07-l01 prose, ch10-q06, ch07-q06. ch10-q06 already listed the right
  ratio as option 0 — only the answer key pointed at the old one. Added a
  callout that the narrowed gap **changes the advice** (retry cost can now
  beat reflexively picking the cheap tier).
- **ch07 context-window lesson + q01** rewritten (premise was "what does Opus
  4.7+ support").
- **NEW `.callout` CSS** in style.css (`.lesson-content .callout`, gold rail)
  — there was NO callout convention before; the class had zero styling and
  would have rendered as a bare div.
- `lastVerified`/`verifiedAgainstVersion` bumped to `2026-08-26` / `v2.1.246`
  on ONLY the 4 lessons re-read end-to-end (ch07-l01, ch10-l01/l02/l03).
  Lessons that merely had a model string swept keep their old date on
  purpose — the string is right, the lesson wasn't re-verified.
- Validated: `node -e` walk of all 17 chapters / **177 quiz items** — every
  `correctIndexes` in range, no single-answer item with 2+ keys. Audit
  `run-all.sh` all clean.

### PASS ③ (2026-08-26, DEPLOYED) — audit steps ③–⑥ folded into EXISTING chapters
Owner said "continue, don't stop unless something genuinely needs my call."
Rather than the artifact's step ⑥ ("new chapters, product decision"), every
remaining item was folded into the chapter that already owns the subject —
no new chapters, so no product decision was needed. Landed:
- **Auto mode (③)** — ch12-l02 now teaches the real Shift+Tab cycle (from
  `auto` the first press goes DOWN to `default`) + the 4 status-line strings,
  and flags that **auto is the built-in starting mode on Pro/Max/Team**.
  ch15-l02 replaced "Sandbox mode" with all **six** modes incl. `dontAsk`,
  plus a section on what the classifier actually does (prompt-injection guard,
  not a blanket yes; `ask`/`deny` still cut through), `disableAutoMode`, and
  the `--enable-auto-mode` deprecation (v2.1.111). ch12 also gained the
  `useAutoModeDuringPlan` behaviour. ch15-l03 gained `PermissionDenied` +
  `InstructionsLoaded` and the 5 handler types (command/http/mcp_tool/prompt/agent).
- **Effort (④)** — ch10-l02 retitled "Switching Models, Fast Mode and Effort",
  new section: 5 levels, `high` is default, persistence rules, `ultracode`,
  and the key teaching point that **Opus at low/medium effort is a different
  option from Sonnet at high** — reach for effort before downgrading tier.
- **⑤** — `.claude/rules/` + path-scoped `paths:` frontmatter added to
  ch03-l03 (the "lean CLAUDE.md" lesson, its natural home). **Auto-memory was
  ALREADY covered** in ch04 as Layer 5 with the right path + 5 quiz items —
  the audit's "0 mentions" was a FALSE NEGATIVE (curriculum hyphenates it
  "Auto-memory"; the grep searched "auto memory").
- **⑥ folded in, not deferred**: `/context`, `/usage` (+ `/cost` is now just
  an alias), `/rewind` and `/config` added to ch11-l01's table; checkpoints
  section in ch12-l02 (incl. the limits: bash-command and subagent edits are
  NOT tracked); NEW `ch14-l05` "Agent Teams (Experimental)" — flagged
  experimental + off by default (`CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`),
  subagents-vs-teams table, the adversarial-debate use case; NEW `ch16-l07`
  "Remote Control" — `claude --remote-control` / `remote-control` / `/rc`,
  plus `--cloud` and `/teleport`, framed so the chapter's SSH+tmux box is
  still valid but no longer the only route; NEW `ch11-l05` "Sharing What You
  Build: Plugins" — layout, the `.claude-plugin/` nesting trap, namespacing,
  `--plugin-dir`, marketplaces.
- **TWO MORE REMOVED COMMANDS FOUND** (not in the original audit):
  `/output-style` was deprecated v2.1.73 and **removed v2.1.91** (feature
  lives on via `/config` + `outputStyle`; ch15-l04 + ch11-l01 fixed, ch15-q10
  rewritten — built-ins are now Default/Proactive/Concise/Explanatory/Learning);
  `/reload-skills` does not exist → `/reload-plugins` (skills hot-reload live).
- 5 new quiz items (ch10 ×2 effort, ch12 ×1 starting mode, ch15 ×2 auto/dontAsk).

### ⚠️ REGRESSION CAUGHT BY THE AUDIT — read before adding lessons
Adding lessons pushed ch16 to **7** lessons, but the auto-NPC placer in
`play.js` had only **6** slots (`slots[i % slots.length]`), so lesson 7
wrapped onto lesson 1's coordinates → `spatial::1.8` NPC overlap FAIL.
Fixed by adding an overflow row at `cZ - 8` (north end — the zone runs
cZ-11..cZ+11 and the test NPC sits at cZ+8.5, so a south row would crowd it).
**The audit mirrors this logic in `scripts/audit/lib/extract.cjs` and its
slots array had to be updated identically** — the two must stay in sync.
Ceiling is now 8 lessons per auto-built chapter.

### VALIDATION THIS PASS
17 chapters / **71 lessons** / **182 quiz items**: every `correctIndexes` in
range, no single-answer item with 2 keys, no lesson missing `lastVerified`.
Wrote a tag-balance checker over every lesson's HTML (caught a stray `</p>`
in the new plugins lesson). Also caught two invented CSS classes — `.callout`
(added to style.css in pass ②) and `.ts-table` (didn't exist; switched to the
plain `<table>` the other 5 curriculum tables use, which IS styled).
13 lessons now carry `lastVerified: 2026-08-26 / v2.1.246`.

### STILL NOT DONE (genuinely needs owner input)
- **ch16's premise**: lessons 2–5 teach SSH + Node + tmux as *the* remote
  story. l07 now names the built-in alternatives, but a full re-frame of the
  chapter is a product call, not a correction.
- `/plan` is listed once in ch11 as a built-in and appears NOWHERE in the
  docs (plan mode = Shift+Tab or `--permission-mode plan`). Still deliberately
  unfixed pending confirmation — the `/skills` precedent (real, but missing
  from the published commands table) says absence there is not proof.
- 28 lessons still sit at `lastVerified: 2026-04-22`; this pass verified the
  surfaces the audit flagged, not the whole curriculum.

### AUDIT STEPS ③–⑥ — original notes (now DONE, kept for context)
- ③ **auto mode** — `--permission-mode auto` + `dontAsk` are missing from the
  taught permission set (ch12/ch15); brings `PermissionDenied` hook,
  `/auto-mode-setup`, `autoMode.environment`. `--enable-auto-mode` is
  DEPRECATED (v2.1.111).
- ④ **effort levels** — 0 mentions anywhere. `low`→`max` via `--effort`,
  `/status`, skill + subagent frontmatter. ch10 teaches half the dial without it.
- ⑤ **auto memory + `.claude/rules/`** — 0 mentions; belong in ch04 ("The
  Memory Framework") and ch03. `InstructionsLoaded` hook is the documented
  way to debug "why isn't Claude following CLAUDE.md" (ch03's subject).
- ⑥ **New chapters, not edits** (product decision / advisory panel): background
  agents (`--bg`, `claude agents`), agent teams + `SendMessage`, plugins,
  Remote Control / `--cloud` / `/teleport`, checkpoints `/rewind`,
  `/context` + `/usage` (ch07 teaches `/cost`, now just an alias for `/usage`).
- ch15 covers 15 of **31** hook events.

### METHOD NOTE FOR THE NEXT AUDIT
The published commands table is **not exhaustive** — `/skills` is real but
absent from it. An absence there is a reason to check the topic page, not
proof of removal. `/init`, `/skills`, subagent `tools:` comma-string, the
commands→skills merge, hook config shape, and `/fast` were all re-verified
CORRECT and must not be "fixed". `/plan` is listed once in the curriculum as
a built-in and appears NOWHERE in the docs (plan mode = Shift+Tab or
`--permission-mode plan`) — likely wrong, deliberately left unfixed pending
confirmation.

## OFFLINE DOWNLOAD (2026-08-25, NOT YET COMMITTED) — double-click-to-play zip
Owner asked to make the game downloadable/playable offline, specifically
"download a file, double-click it to play" (unzip-first is fine). Landed:
- `scripts/build-offline-package.sh` — archives the game into
  `downloads/claude-code-quest-offline.zip` (gitignored, regenerate on
  demand — not auto-rebuilt by anything, see below). `.gitattributes`
  (new) marks `CLAUDE.md`/`RESUME.md`/`NIGHT_RUN_NOTES*`/`CURRICULUM.md`/
  `design/`/`save.php`/`scripts/`/`test-poses.html` `export-ignore` so
  none of that dev-only stuff ends up in what a player unzips.
- Two root-level double-click launchers: `Play Offline (Mac & Linux).command`
  (chmod +x — had to force it via `git update-index --chmod=+x`, since
  `core.fileMode=false` on this NAS meant a plain `git add` silently
  recorded mode 644 and Finder wouldn't have been able to run it) and
  `Play Offline (Windows).bat`. Both start `save_server.py` on a **fixed**
  port 8899 (fixed on purpose — progress is `localStorage`, scoped to
  origin+port, so a random free-port picker would silently orphan a
  returning player's save) and auto-open the default browser.
  `HOW TO PLAY OFFLINE.txt` explains this to the player.
- Sidebar gets a new "Download for offline play" link (`app.js`, next to
  Export/Import progress) → `/downloads/claude-code-quest-offline.zip`;
  `style.css` got `a.reset-btn { display:block; ... }` since that button
  row was all `<button>` before and the anchor needed the same look.
- Why not a PWA/service-worker install instead: `save_server.py` serves
  plain HTTP (no TLS anywhere in the stack), and service workers require
  a secure context (HTTPS or `localhost`) — an installable-PWA offline
  mode would need a real infra change (Tailscale HTTPS cert or a reverse
  proxy) first. Punted; ask owner if that's wanted later.
- Why not plain `file://` (zip → double-click `index.html` directly, no
  server): Chrome blocks `fetch()` across `file://` origins by default,
  which breaks GLTFLoader for the 3D Play mode's character models. The
  server-launcher approach sidesteps that entirely and reuses
  `save_server.py` as-is (TTS gracefully 503s → client falls back to
  Web Speech, exactly like the live site when Azure isn't configured).

### BUG FOUND + FIXED THIS SESSION: build script archived the wrong tree
Owner tried the real download and the launchers weren't in the unzipped
folder. Root cause: `build-offline-package.sh` originally ran
`git archive ... HEAD` — but none of this work was committed, so `HEAD`
was still the prior commit (`fa433d2`). Worse than just missing
launchers: `HEAD` also predates `.gitattributes`, so the export-ignore
rules weren't active either — that first real build may have *also*
shipped internal dev docs (RESUME.md, scripts/, etc.) it shouldn't have.
Fix: the script now runs `git stash create` first — snapshots staged +
working-tree changes to tracked files into a throwaway commit object
(touches neither HEAD, the index, nor the stash list), archives that
tree, and only falls back to `HEAD` when nothing's pending. Means the
zip always reflects what's actually on disk, committed or not — true
both pre-commit (right now) and after (once someone does commit, a
clean tree makes `stash create` a no-op and `HEAD` is correct again).
Re-verified after the fix: rebuilt zip has 281 files, launchers present
with the executable bit intact (`0o755`), zero dev-doc leakage
confirmed by scanning `namelist()` for RESUME/CLAUDE.md/NIGHT_RUN/
CURRICULUM.md/design//save.php/scripts//test-poses — none found. Did a
full extract-and-serve smoke test twice (once before the fix showing
the bug, once after confirming the fix): unzip to `/tmp`, run
`save_server.py 8899` from the extracted copy, curl `/`, `/app.js`,
`/play/play.js`, and a GLB (`/play/assets/characters/hero.glb`) — all
200 both times, since the serving path itself was never broken, only
which files got archived.

### WINDOWS LAUNCH FAILURE FIXED (2026-08-25, later same day)
Owner downloaded the zip on Windows, double-clicked the `.bat`, and got
Firefox "Unable to connect" on `localhost:8899` — browser opened, server
never came up, console window gone before it could say why. Verified the
zip itself was fine (281 files, `save_server.py` + both launchers
present, no dev-doc leakage), so the fault was entirely launcher-side.
The launchers were unfalsifiable by design: any failure closed the
window instantly. Rewrote both to fail LOUDLY and pre-empt the three
plausible causes (couldn't reproduce on the NAS, so all three are fixed
rather than one diagnosed):
1. **Ran from inside the zip** — Windows Explorer's zip viewer runs a
   double-clicked `.bat` by copying that ONE file to a temp folder, so
   `save_server.py` isn't beside it. Both launchers now check for
   `save_server.py` first and say "extract the zip first" + print the
   folder they're in. `HOW TO PLAY OFFLINE.txt` leads with UNZIP FIRST.
2. **Microsoft Store python.exe stub** — `where python` resolves the
   WindowsApps alias, passes the old check, then opens the Store instead
   of running Python. Detection now RUNS each candidate
   (`py -3` → `python` → `python3`, first that executes `-c "import sys"`
   wins) rather than just locating it.
3. **Browser beat the server** — old `.bat` opened the browser after a
   flat `timeout /t 2`. Both launchers now poll the port until it accepts
   a connection (PowerShell `TcpClient` on Windows, a python socket probe
   on Mac/Linux) and only then open the browser.
Plus: every failure path ends in `pause` / `read -p` so the window stays
open with the reason; a **port-in-use pre-check** refuses to start a
second server (previously the duplicate bind-failed while the FIRST
instance kept answering, so the new window claimed success — a real race
caught in testing, fixed by checking before starting, not after).

**`save_server.py` gained an optional 2nd argv `host`** (default
`0.0.0.0`, so the NAS is unchanged and needs no restart); both launchers
pass `127.0.0.1`, making the offline copy genuinely local-only and
dodging the Windows Defender Firewall prompt that binding `0.0.0.0`
raises. Bind failures now print the OSError and `sys.exit(1)` instead of
a traceback.

Verified on the NAS from a freshly-extracted zip: clean launch serves
`/`, `/app.js`, `/play/play.js` and a GLB (all 200); LAN IP refuses
(local-only confirmed); second launch prints the "already running"
refusal and starts no process; running the launcher away from the game
files prints the unzip message. `.command` keeps mode 0755 through the
zip. **Still unverified: the real Windows double-click** — that's the
open question this fix exists to answer.

### LAUNCHER RENAME + SPLIT LAYOUT (2026-08-26, DEPLOYED)
Owner unzipped the real download and asked for two things: rename the
launchers to "Claude Code Quest (Windows)" / "Claude Code Quest (Mac)",
and lift them out of the pile of game files (screenshot showed the
wanted end state). Both done.
- `git mv` to `Claude Code Quest (Windows).bat` / `Claude Code Quest
  (Mac).command` (note: "(Mac)", not "(Mac & Linux)" — owner's wording;
  the readme still tells Linux users to use it).
- **Zip layout now differs from the repo layout**: launchers + `HOW TO
  PLAY OFFLINE.txt` at top level, all 238 game files under
  `claude-code-quest/`. `git archive` can't split a tree, so
  `build-offline-package.sh` now emits a **tar** and repacks it in Python
  into that shape. Both launchers `cd` into the subfolder first and fail
  loudly if it's missing. No wrapper folder inside the zip on purpose —
  Explorer/Archive Utility already create one from the archive name.
- The repack is also what preserves the `.command` exec bit (0775 in the
  zip; Finder needs it) — `git archive`'s own zip writer was doing that
  before, so this had to be carried over deliberately.
- **File count went 282 → 241 and that is NOT a loss**: git archive's zip
  included 41 directory entries, the repack writes only regular files.
  Verified equal to the tar's regular-file count.
- Verified from a freshly-extracted zip: top level shows exactly the 2
  launchers + readme + `claude-code-quest/`; the Mac launcher serves `/`,
  `/app.js`, `/play/play.js`, a GLB (all 200); the PowerShell fallback
  serves the same from the subfolder (docker container); and a launcher
  moved away from the game folder prints the "needs to sit next to" error
  instead of failing silently.

### ROOT CAUSE FOUND: no Python on Windows → built a no-install fallback
The hardened launcher did its job: owner re-ran it and got "needs Python 3,
which isn't installed". That's the real answer — and a PRODUCT problem, not
a one-machine one: most Windows boxes have no Python, so "go install a
programming language first" would stop most players of a training product
meant for other people. Owner chose to **build the Python-free path first**,
so the next download test is a true cold-start player experience.

**NEW: `offline_server.ps1`** — a read-only static server in PowerShell,
which every Windows has built in. Binds 127.0.0.1 via a plain
`TcpListener` (no admin, no HttpListener URL reservation, no firewall
prompt). Serves the full game: correct MIME types incl. `.glb` →
`model/gltf-binary`, single-Range support for audio seeking, path-traversal
guard, and `_BLOCKED_PREFIXES` mirrored from save_server.py. **Concurrency
is load-bearing** — browsers preconnect without sending a request, so a
single-threaded accept loop would stall the whole page behind one idle
socket; it uses a 12-slot runspace pool. `/save` + `/tts` are NOT
reimplemented and answer 503, which the client already treats as offline
(narration falls back to browser voices, exactly as on the live site
without Azure). Room editor is unavailable in this mode — acceptable, it's
admin-only.

`Play Offline (Windows).bat` now prefers `save_server.py` (full features)
and falls back to the PowerShell server automatically, telling the player
which it used. Only if BOTH are missing does it bail.

**TESTED FOR REAL, not eyeballed** — no PowerShell on the NAS, so the
`mcr.microsoft.com/powershell` container was used via `sudo docker` (docker
needs sudo here). 19/19 checks pass from a freshly-extracted zip: boot,
index/js/css/nested paths, GLB byte-exact + MIME, `Range` → 206, query
strings, 403 on blocked paths + traversal, 404, POST → 503, 8 parallel
1.3 MB GLB loads all 200 in ~1.0 s, server alive afterwards. The test also
parses the embedded handler here-string separately (ParseFile can't see
inside a string literal). **Caveat: verified on PowerShell 7.4/Linux, not
Windows PowerShell 5.1** — every API used exists in 5.1, and paths were
made separator-agnostic, but the real Windows double-click is still the
open question. Group-Policy `AllSigned` would block the .ps1 (GPO beats
`-ExecutionPolicy Bypass`); unlikely on a home machine and it fails loudly.

**Build-script guard (this bug class, third time).** `git archive` sees only
TRACKED files, so the new untracked `offline_server.ps1` was silently absent
from the zip — the .bat would have hit `:noserver` with no clue why.
`build-offline-package.sh` now warns loudly about untracked non-dev files
before archiving (verified by planting a probe file). Zip is now **282
files**. `offline_server.ps1` is `git add`-ed (staged, not committed).

### PARKED FOR OWNER
- **Not committed/pushed yet** — deliberately, per the "only commit when
  asked" rule. `git status` still shows these as staged-but-uncommitted:
  `.gitattributes`, `.gitignore` (added `downloads/`), `HOW TO PLAY
  OFFLINE.txt`, both `Play Offline (...)` launchers,
  `scripts/build-offline-package.sh`, `offline_server.ps1`, plus unstaged
  edits to `app.js`, `style.css`, `save_server.py`, `CLAUDE.md`, `RESUME.md`. Ask before
  committing/pushing/`nas-deploy` — and rebuild the zip
  (`bash scripts/build-offline-package.sh`) once more right after
  committing, since a fresh commit changes what `HEAD` resolves to (the
  `stash create` fallback makes this safe either way, but re-running
  costs nothing and removes any doubt).
- `downloads/claude-code-quest-offline.zip` is rebuilt on-disk right now
  (post-fix, verified good) so the live sidebar link is serving the
  correct 281-file build today. Nothing regenerates it automatically —
  re-run the build script after future changes to shipped files, or wire
  it into `nas-deploy`.
- Owner was about to test the real double-click flow (Finder/Explorer,
  not curl) when this bug surfaced — that test hasn't happened yet with
  the corrected zip. Still the #1 gap: does `Play Offline (Mac &
  Linux).command` actually run on a real double-click (Gatekeeper may
  warn on an unsigned script from a freshly-unzipped download — expected,
  but see what it says), does the Windows `.bat` open a browser cleanly,
  does 3D Play mode actually load character models offline, and does
  progress persist across closing/reopening the browser via the launcher.

## CRITIC-REVIEW REMEDIATION (2026-07-02, DEPLOYED) — 16-point fix wave
Owner asked for a critic-style review, then had a 3-planner + 3-implementer team
fix every finding. All `?v=20260702a`. What shipped (by critic point):
1. Cold open fixed — landing renders first; name asked via `_ensureName` on first
   exit (app.js). 2. All 11 hidden `lesson-todo-shot` markers replaced with
   authored `.term-shot` terminal mockups (curriculum.js ×8, curriculum2.js ×3;
   greppable `data-shot="<lessonId>"` for future real screenshots). 3. Reset =
   type-RESET modal + Export/Import progress (Progress.exportAllData/importAllData,
   all `ccq_*` keys). 4. Admin button REMOVED — 5 clicks on sidebar brand logo in
   2s → promptAdmin(); passcode checked via vendored sync sha256 (plaintext purged
   from app.js; server-side PASS in save_server.py unchanged = owner decision).
   5. ONE ladder: getCurrentTierLabel → Scoring level labels ("Level:"); the old
   Intern→Director array deleted (3D ceremony TIER_TITLES kept as diegetic).
   6. Terminal seam staged (`.terminal-seam` strip in practical tests), copy
   buttons on all <pre> (Lesson.injectCopyButtons, execCommand fallback for
   plain-http), mobile banner → offers MCQ track (`ccq_mobile_practical_note`).
   7. Scores now "Structural score: N% (pass threshold M%)" + honesty line.
   8. Story punctures 2D: post-pass `.story-memo` cards in ui/test.js (flag format
   `postpass:<npcId>:<TN>` EXACTLY matches play.js — one-shot shared both ways;
   storyApi() prefers window.Story, else format-exact ccq_story fallback) +
   dashboard `.story-banner` at tier≥1. 9. "You're the seventh" promoted to
   STORY_SCENES.seventh set-piece (5 beats, sting via seventh_sting action;
   trigger in pendingSceneFor: tier≥4 + !seen + !legacy postpass flag; old
   postPassOnceByTier under auto-ch09-test DELETED). 10. "(Beta)" dropped.
   11. GLB "280MB" premise was STALE — live payload already optimized (~41MB
   tracked, gltf-transform, commit 25a2744); the raw ~290MB are untracked local
   sources only. 12. Zone presets authored: 4=F2 cool daylight, 8=F3 warm focus,
   12=F4 clinical teal, 16=Floor M intimate warm-dim (`FLOOR_M_ZONE=16` in
   currentZoneIndex); BLOOM CLAMP REMOVED from composer.js — all preset bloom
   numbers are now LITERAL (old ×0.6/≥0.9 folded in; zone-presets.js is the single
   source of truth). 13. `scripts/audit/smoke.cjs` (node --check all 97 JS incl.
   ESM-retry, index.html script-src existence, manifest available:true files) in
   run-all.sh — the VERIFICATION GAP class can't ship silently anymore; plus
   `?finaledry=1` (admin-gated ACCESS, ORGANIC-shaped state: varied scores 70–95,
   recorded fails, live nonce, real story flags, T6, ch17 passed, finale unseen)
   for realistic finale regression tests. 14. escHtml/escapeHtml/escHtmlShop now
   escape single quotes. 15. XP bar = "% of core curriculum" (side quests out of
   the denominator). 16. 3D-load failure → Retry/Reload card.

### PARKED FOR OWNER (from this wave)
- Playtest: run `?finaledry=1` (unlock admin first — 5-click logo, passcode) on a
  phone and play the finale end-to-end; also pass ch09 on a T4 save → the new
  "seventh" set-piece should play once, with sting.
- Eyeball floors 2/3/4/M lighting (cool/warm/teal/dim) — tune zone-presets.js
  plain numbers if off (bloom values literal now).
- Review 4 new connective copy strings in STORY_SCENES.seventh (promptLabel,
  endLabel, 2 choice labels) — rest is the approved copy verbatim.
- Decide untracked raw-GLB disk cleanup (~290MB: space-named uploads, Blender/,
  Hijabi_*.glb; `_originals/` 634MB is the re-optimization source — keep for now).
- Server-side passcode rotation (save_server.py PASS + save.php) if wanted.
- The REAL playtest (5 humans, phone, non-admin save) — still the #1 strategic
  item for "a training product for others".

## ADVISORY PANEL + ① ACCURACY THIN-SLICE (2026-06-25, DEPLOYED) — owner decision
Ran the standing `/advisory-panel` on "what could we do better?" Five specialists
clashed; the lead surfaced the real fork: **what is CCQ for?** Owner's answer:
**a real training product for others.** That makes factual correctness mandatory.
Panel-recommended sequence: thin-slice ① (fix verified copy errors) → ③ (playtest)
→ hold ② (narrative routing) until data exists.

DONE + DEPLOYED this session (`data/curriculum2.js?v=20260625a`), all verified
against current CC docs before editing (used claude-code-guide agent + live docs):
- **Hooks (ch15-l03)**: killed the nonexistent `$CLAUDE_FILE_PATHS` env-var example
  (it was a silent no-op) — now reads JSON on stdin (`jq -r '.tool_input.file_path'
  | xargs -r npx prettier --write`) and prose names the real stdin fields.
- **Subagents (ch14-l02)**: `tools: [Read, Grep, Bash]` (YAML array, WRONG) →
  `tools: Read, Grep, Bash` (comma-separated string) + a bullet teaching the format.
- **MCP (ch13-l01 + ch13-q06 quiz)**: removed the false "`claude mcp add <name>`
  pulls from the registry" claim; now shows real `--transport http <name> <url>` /
  `<name> -- <command>` forms. Quiz question rewritten (premise was false).
- **ch08-l03**: added `---`/`name`/`description` frontmatter to the skill example —
  it previously CONTRADICTED ch08-test + the artifact grader (copying the lesson's
  own canonical example would FAIL the test).
- Bumped `lastVerified`→2026-06-25... (set to 2026-06-24 in code) on only the 4
  re-verified lessons. Left `/fast` and `claude mcp add postgres -- npx` alone
  (both verified CORRECT — did NOT "fix" them).

### NEXT (panel backlog, NOT started — bigger than copy fixes, need owner sign-off)
- **① judgment gap (highest-leverage LEARNING fix)**: no chapter makes the learner
  CHOOSE skill vs command vs subagent vs hook — every test pre-decides the answer.
  Fix = add ONE decision-fork lesson before ch17 (reuse `evaluateMcq`, zero new
  grader code) + make ch17's `product` grader template-AWARE (check the `pieces`
  array each template in `data/productTemplates.js` already declares, not just
  "≥3 distinct shapes"). See `engine/evaluator.js` checkArtifact `case 'product'`.
- **nonce gap**: the one anti-gaming mechanic (`engine/evaluator.js`) is MISSING on
  ch13/ch14 (passThreshold 85). Extend it to the high-stakes hands-on practicals.
- **③ THE STRATEGIC HEADLINE for "a training product for others"**: ZERO playtests
  ever run; admin chapter-skip (`roomsEditor.js skipToChapter`) MASKS real-save
  bugs (writes idealized save, clears ccq_story, admin-only — a state no real
  first-session player has). QA lead: get 5 humans on a phone, non-admin save,
  first session + finale, think-aloud — worth more than the next 10 features.
  Lightest start = N=1 (owner, phone, fresh save, finale end-to-end). Also: make
  `scripts/audit/run-all.sh` cover the risky surface (at minimum `node --check`
  every JS file so the twice-occurring VERIFICATION GAP can't silently ship).
- Panel full output (3 options: ① truth / ② feeling / ③ reality + tradeoff axis)
  is in this session's transcript if a deeper re-read is wanted.

## CAPSTONE "YOUR OWN PLAYBOOK" (2026-06-20, COMPLETE) — approved plan
A standing advisory panel (`.claude/agents/ccq-*` + `/advisory-panel` skill, on
disk, gitignored → NAS-local) ran and the owner approved **Option C**: the player
builds a portable real `.claude/` "Playbook" (CLAUDE.md + skills + commands +
subagent + permissions/hooks) across all 16 chapters; each practical test
produces a REAL artifact, graded **structurally** (owner chose structural-only,
not proof-of-session). Plan file: `~/.claude/plans/graceful-growing-milner.md`.

DONE + LIVE (`evaluator.js?v=20260620a`, `ui/test.js?v=20260620a`,
`play.js?v=20260620a`, `style.css?v=20260620a`):
- **`artifact` grader** — `engine/evaluator.js` new `case 'artifact'` +
  `checkArtifact({kind}, submission)`. TOLERANT structural checks per kind (finds
  the artifact embedded in a longer answer): skill/agent/command/claude-md/
  learnings → frontmatter (anywhere) + body, or md structure; settings/hook/mcp →
  JSON extraction (whole / fenced ```json / first balanced {…}) + required key
  (permissions allow|ask|deny / hooks / mcpServers); cron → `claude -p`/cron line.
  Verified vs current CC docs (v2.1.160+). Unit-tested 23/23 + spot-checked.
- **Capstone threading = VIEW LAYER, not 16 curriculum rewrites.** Instead of
  editing the fragile 16 curriculum blocks, `ui/test.js` carries a `CAPSTONE`
  map (chapterId → {kind, piece, file}), `capstoneCriteria(chId)` returns the
  `{type:'artifact', value:{kind}, weight:3}` criterion, renderPractical injects
  a `.task-capstone` banner ("this adds <piece> — paste <file>"), and
  handleTestSubmit does `test.criteria.concat(capstoneCriteria(ch.id))`. So every
  practical test now ALSO requires a real well-formed artifact, with zero edits
  to curriculum.js/curriculum2.js. `.task-capstone` styled in style.css.
  artifact `kind` per chapter: ch01-04 claude-md, ch05 command, ch06-07 claude-md,
  ch08 skill, ch09 learnings, ch10 claude-md, ch11 command, ch12 claude-md,
  ch13 mcp, ch14 agent, ch15 settings, ch16 cron (matches `PLAYBOOK_PIECES`).
- **Playbook Board** — `play/world/objectTypes/playbookBoard.js`, builder
  `playbook_board`, reception west wall (`data/rooms.js` `[-10.8,0,-6] rotY π/2`).
  4×4 slots; each lights gold ONLY from verified `isTestDone('chN-test')` (honest,
  never self-report). Grid realigned (board 2.0h, ROWS [2.28,1.84,1.40,0.96],
  slot 0.54×0.34). E → `openPlaybookInventory` doc. `onComplete` fires ONCE when
  all 16 lit → one-shot toast "📦 Your Playbook is complete…" (flag
  `playbookComplete`) — the "it's alive / hand-off-able" beat, kept as a toast
  rather than a full scene since `mayaScene` + the inventory doc already carry it.
- **Reception 'K' sculpture fix** — `play/decorations/receptionCenterpiece.js`:
  the two arms now converge at the MIDDLE of the stem and fan outward to the
  right (upper `(0.11,0.35) rotZ -π/4`, lower `(0.11,-0.35) rotZ +π/4`). Was
  reading as a "D" because the arms met on the right and closed a bowl.

## CHAPTER 17 "BUILD YOUR FIRST PRODUCT" + PRODUCT LAB (2026-06-20, DONE + LIVE) — approved plan
The ch17 capstone: the player points the whole Playbook at one real everyday
product and ships its **build kit**. Picks 1 of **18 templates** (🟢/🟡/🔴) to
pass ch17; then a **Product Lab** (reception bench) unlocks the moment ch17
passes, where the other 17 are optional builds awarding **+75 PP each**
(idempotent). Plan: `~/.claude/plans/graceful-growing-milner.md`. Owner decisions:
all 18 at launch; Lab unlocks on ch17 pass; bonus PP yes; **ch17 is the new
climax** (finale re-gated ch16→ch17); structural-only **composite** grading.

Build, all DONE + LIVE:
- **`data/productTemplates.js`** — `window.PRODUCT_TEMPLATES` (18 entries:
  id/name/complexity/form/audience/blurb/pieces/kit). Shared by the ch17 test
  picker AND the Lab. Loaded in index.html after curriculum2.
- **Composite `product` grader** — `engine/evaluator.js` `checkArtifact` `case
  'product'`: counts DISTINCT shapes (frontmatter / JSON config / schedule /
  md doc / numbered steps), requires **≥3** + len>150. Template-agnostic.
  Unit + e2e tested (real kit 100, prose 0, 1-shape 40<70).
- **ch17 chapter** — `data/curriculum3.js` (NEW, pushed onto CURRICULUM):
  `capstone:true`, 3 lessons + `ch17-test` (passThreshold 70, xp 600), NO
  theoreticalTest (test view handles that). CAPSTONE map in ui/test.js gets
  `ch17:{kind:'product',…}`. **Template picker** (`buildTemplatePicker`) renders
  the 18 as radios when `ch.id==='ch17'`; grading stays the generic composite.
- **Product Lab overlay** — `play/ui/productLab.js` (`openProductLab`): rich
  overlay (model planModeExercise), 18 cards by complexity, trophies from
  `Progress.isProductBuilt`, Build→textarea→`Evaluator.evaluate(composite)`→
  `onBuilt(id)`, "N/18 shipped". CSS `.product-lab-*` + `.ptpl-*` in style.css.
- **Product Lab bench** — `play/world/objectTypes/productLabBench.js` (desk +
  holo-emitter). Registered `product_lab` in play.js; placed `data/rooms.js`
  reception `[-9.6,0,-2.2] rotY π/2` (beside Playbook Board). E opens the Lab
  when `isTestDone('ch17-test')`, else a locked-hint toast; one-shot unlock
  toast (flag `productLabOpen`). onBuilt: `recordProductBuilt(p,id,75)`+save+
  `window.App.progress=p`+refreshSidebar.
- **Progress** — `engine/progress.js`: `productsBuilt:[]` in DEFAULT_PROGRESS
  (load-merge tolerant), `recordProductBuilt`(idempotent +PP)/`isProductBuilt`
  exported. Badge-floor loop already bounded to 16 positions → ch17 (pos 16)
  auto-excluded (no edit needed).
- **Finale re-gated ch16→ch17** — `play.js` marcusDoor gate, the M-button
  unlock (`mUnlocked`), promotionFor `'ch16'→'ch17'`; `storyState.js` deriveTier
  T7. The server-rack hum (play.js ~6763) stays ch16 (zone ambiance). ch17
  unlocks only after ch16 passes, so the side quest is still required.
- **No-zone integration**: ch17 has no 3D zone. Exempted `ch.capstone` from the
  4 auto-NPC spawn/lookup loops in play.js (was `HAND_BUILT_CHAPTER_IDS.has`),
  from audit 1.5 (`data-consistency.cjs`), and added `curriculum3.js` to the
  audit's `extract.cjs loadCurriculum`. Audit now reports **17 chapters, all
  clean**. ch17 is taken from the 2D dashboard (renders in the MAIN grid since
  it's `capstone` not `sideQuest`); the bench delivers builds 2–18.
- Caches: `.js`/`.css` are `no-cache` (no `?v=` bumps needed); added the two new
  `data/*.js` script tags (`?v=20260620a`).
- **Honest caveats kept in copy**: build the blueprint + wiring kit, adapt the
  channel; WhatsApp is an optional stretch (Telegram/email/file are defaults);
  structural-only is gameable (composite raises the bar, not provenance).

## REALISTIC FOOTSTEP SFX (2026-06-20, DONE + LIVE)
Footsteps were 100% synthesized (`play/audio/procedural.js` `playFootstep` —
sine thump + bandpass-noise swish), which read as fake. Swapped in REAL recorded
samples with the synth kept as fallback:
- **Samples**: `play/assets/audio/sfx/footsteps/{carpet,wood,tile,metal}/0-4.mp3`
  (5 variants/surface, mono MP3, ~80 KB total, COMMITTED like the instrument
  soundfont). Source: OpenGameArt "Footsteps on different surfaces" by
  congusbongus, **CC-BY 3.0** (from freesound recordings by swuing, ceberation,
  Eelke). Pack had no carpet → carpet set is the concrete/"boots" samples
  low-passed ~560 Hz to a soft muffled tread. Full attribution in that folder's
  `CREDITS.md`. All 4 surfaces are live in `zoneConfig.js` (carpet = reception/
  fallback, the first floor walked).
- **Engine**: `AudioManager` gained `loadBuffer(url)` (cached fetch+decode,
  shared in-flight, negative-cache) + `playBuffer(channel, buf, {gain,rate})`
  (voice-pool integrated). `playFootstep(surface)` lazy-loads that surface's 5
  buffers on first need, then plays a random variant with per-step gain + ±8%
  playbackRate jitter (no machine-gun); falls back to the synth until decoded /
  if a file is missing / offline. Per-surface gain `FOOT_GAIN` (carpet softer).
- **Credit (CC-BY visible req)**: small `.aud-credits` line added to the audio
  settings popover (`play/audio/settings.js` + `.aud-credits` in style.css).
- No `?v=` bumps needed — `save_server.py` serves `.js`/`.css` `no-cache`
  (revalidate), which "replaces the manual ?v= cache-bust discipline".
- If the user says steps still sound off: tune `FOOT_GAIN` / the carpet lowpass,
  or pull more variants from `/tmp/fs_pack` (or a fresh pack download).

## VISUAL UPGRADE ROADMAP (2026-06-16 session, IN PROGRESS)

A 4-discipline art team (Environment Artist, Level Designer, Hard-Surface
Modeler, Technical Artist — run as parallel subagents) proposed a phased
"semi-realistic" upgrade. User greenlit the whole plan and said "push Phase 4
as far as we can". Goal: at least semi-realistic. The agents discovered the
engine is further along than RESUME claimed: **post-FX is already live**
(`play/postfx/composer.js` — EffectComposer+Bloom+vignette/grain, per-zone via
`play/lighting/zone-presets.js`), a **marble material lib exists**
(`play/materials/modernLibrary.js`, with `envMapIntensity:1.0` that was wired
to a non-existent envMap), meshopt decoder is wired, dust-motes exist, and
`renderer.useLegacyLights = true` (load-bearing — env/PBR work must respect it).

Dependency chain (do in order): **Phase0 gltfpack → Phase1 IBL → {Phase2 PBR
maps, tiering} → Phase3 bevels-before-materials → Phase4 spatial}**. Guardrails:
mobile budget (≤~150 draws/floor, no SSAO, no added PointLights on mobile,
procedural maps ≤256px on mobile until gltfpack frees memory); `useLegacyLights`
means one ambient rebalance when IBL lands; instance only NON-editable clutter
(merged/instanced meshes lose the editor's `_roomId` tagging); **the finale is a
fragile scripted chain — any reception/Floor-M spatial change needs the full
playtest path (admin skip → ch16 → Marcus → elevator → Maya → ceremony)**.

### Increment 1 — COMMITTED + LIVE (`703316c`, cache-bust `play/play.js?v=20260616a`)
- **See-through office windows (floors 2/3/4)** — `buildFloorOffice` in play.js
  now builds CURTAIN WALLS (new `addCurtainWall(axis,fixed)`): solid sill
  (0→0.4) + header (2.4→3.8) band, slim mullions, and 5 transparent glass
  openings/wall on N/S/W (`officeGlassMaterial()`, shared, `envMapIntensity 1`).
  East stays solid. New `buildOfficeSkyline(floorIdx)` adds a distant procedural
  building ring + hazy ground (tagged `userData.floor` for single-floor culling)
  so windows look onto a city. **Removed all 45 opaque `id:'window'` decorations
  from data/rooms.js.** Collision unchanged (±17.5 clamp), so openings are safe.
  NOTE: floor-1 reception windows were ALREADY see-through (`buildReceptionWindows`
  in depth.js, procedural frame + transparent glass) — left as-is; user should
  confirm they read fine.
- **Phase 1 IBL — DONE** — new `play/lighting/envProbe.js` `buildSkyEnvTexture
  (renderer)`: PMREMGenerator over a procedural equirect sky gradient → returned
  texture assigned to `scene.environment` in `start()` (after timeOfDay init),
  disposed in `stop()` (`_envTexture`). Baked ONCE at moderate brightness — NO
  light rebalance (avoids fighting the 3 hemi-intensity writers: manager
  _applyImmediate, manager tick, timeOfDay tick). **Tuning knob:** if too
  hot/cold, pass `{top,horizon,ground}` hex (or dim them) to `buildSkyEnvTexture`
  in play.js. **Deferred (TA #9):** env regen on zone/time-of-day change — v1
  bakes one daytime sky; reflections don't track sunset yet.
- **Ines child voice** (earlier same session, finally deployed here): Azure
  `en-US-AnaNeural` cloud TTS + raised pitch/rate local fallback; `child` flag in
  `voiceProfileFor`.

### Increment 2 — Audit harness FIXED + green (`bf81dbd`)
The audit was dead (pre-existing): `scripts/audit/lib/extract.cjs` parsed
`NAME_FIRST`/`NAME_LAST` string arrays that play.js had replaced with
`PEOPLE_POOL` (objects). Rewrote the mirror to parse `PEOPLE_POOL` +
`ROLES_LESSON` and match current seeds (lesson `chapterIdx*11+i*7`, test
`chapterIdx*11+99`, test pos `cZ+8.5`). Added `nonce` to data-consistency's
`EVALUATOR_TYPES`. `bash scripts/audit/run-all.sh` → "AUDIT: all clean." again.

### Increment 3 — Phase 4 safe win: office ceiling + baseboard (`3627691`, `?v=20260616b`)
`buildFloorOffice` (play.js): blank white ceiling → procedural suspended
acoustic-tile grid (`ceilingTileTexture()`, 0.6 m tiles) + a 4×4 grid of
emissive recessed light panels (flat quads, catch the post-fx bloom) + a dark
baseboard band along all 4 walls. All overhead/wall-hug — no collision/NPC/
finale coupling. Deterministic, mobile-cheap (shared geo/mat).

### Increment 4 — Phase 4 cove lighting + Phase 2 color grade (`929f152`, `?v=20260616c`)
- Office cove lighting (`buildFloorOffice`): recessed soffit lip + warm emissive
  strip near each wall top, uplighting the ceiling edge. Overhead/wall-hug.
- Color grade: extended the post ShaderPass (`play/postfx/composer.js`
  `VignetteGrainShader`) with `uContrast`/`uSaturation`/`uTemperature` (gentle
  defaults 1.05/1.06/+0.012). Per-zone tunable via `postfx.contrast/saturation/
  temperature` in `zone-presets.js`; set 1/1/0 to disable. `applyPreset` reads
  them if present, else keeps the global defaults.

### Increment 5 — Phase 2 roughness maps + Phase 3 bevels (`c7b0b6a`, `?v=20260616d`)
- Wall material + office floor plates gained low-frequency `roughnessMap`s
  (`_wallRoughTex`, NoColorSpace, roughness set to 1.0 and modulated) so big
  surfaces catch the IBL with buffed/matte variation, not one flat sheen.
- Vendored `three@0.169 RoundedBoxGeometry` (play/vendor/addons/geometries/) +
  new `bevelBox(w,h,d,r?)` drop-in (1 seg = small rounded chamfer; same dims →
  colliders/proportions unchanged). Applied to procedural furniture FALLBACKS
  (chair/desk/couch/cabinet/table) + the always-procedural `buildLibraryCounter`.
  Caveat: furniture mostly renders as GLBs at runtime, so bevels mainly show
  during the two-phase load / when GLBs are absent — lower ROI than hoped.

### Increment 6 — emissive blowout fix + finale-coupled framing (`dda17c7`, `2d20667`, `?v=20260616f`)
- Tamed the office cove/recessed-panel emissive (user screenshots showed wall
  blowout under bloom): cove 1.2→0.45, panels 0.9→0.4.
- CEO portrait gallery niche built INTO the portrait group (editor-selectable,
  moves with it): flanking stone pilasters + header + low plinth + a
  widened/stronger warm light. Additive — no spawn/script/collider changes.
- Floor M: warm key light pooling on Maya's standing spot ([4.0,-7.6]) as the
  elevator-exit reveal terminus.
- DEFERRED (needs a finale playtest to tune): finale cast semicircle staging —
  positions/`face` are script-safe to change but risky to get right blind.

### Increment 7 — Scene-wide bloom blowout FIX (`b6e599f`, `?v=20260616g`)
User screenshots (reception + exterior, floor 1) showed a white wash hiding the
VP-of-AI finale. It was NOT the office cove/panels (wrong first guess in incr 6).
Real cause = bright surfaces blooming into a white sheet, introduced after the
"looking great" state:
- Wall/floor `roughnessMap`s (incr 5) → glossy patches reflecting the bright sky
  via IBL. REVERTED: walls flat roughness 0.92, office floors matte (min 0.35);
  envMapIntensity lowered (walls 0.5, floors 0.4).
- CEO-portrait niche stone was reflective + sat in the wash corner → made matte
  (roughness 0.85 / envMapIntensity 0.3); warm light 0.75→0.55.
- **Bloom safety clamp** in `composer.applyPreset`: `strength ×0.6`,
  `threshold = max(preset, 0.9)`. If the scene now looks under-glowy, raise/relax
  these — single chokepoint.
LESSON: the IBL reflections only look good on TRULY low-roughness hero surfaces
(marble/glass/metal). Do NOT lower roughness on big diffuse surfaces (walls/
floors) — they bloom out. Keep their envMapIntensity low.

### Increment 8 — finale lobby camera fix (`43c89f0`, `?v=20260616h`)
Finale rode player to floor 1, default spawn = east elevator (x=10) facing west
into reception's SHORT (1–1.8m) window-wall segments, which camera occlusion
(only catches walls ≥2.5m) can't see → chase cam backed through → showed wall.
Fix: one-shot `_spawnOverride` consumed by `spawnPlayerOnFloor`; finale sets it
to lobby vantage (1, 2.5) facing north (cast+portrait), camera lands inside.
Under the ride fade (no teleport). Normal rides unchanged.
KNOWN (pre-existing, low-pri): any NON-finale elevator ride DOWN to reception
hits the same east-wall camera issue. Broader fix = lower the cameraWalls `tall`
threshold (~1.6) or clamp camera to floor interior — deferred (furniture-occlude
risk). The "Locked — internal" files are STORY collectibles (Cycle Reports +
learnings fragments), tier-gated (mostly unlockTier 5); optional lore.

### Increment 9 — Post-finale (T7) dialogue for every character (`61672e8`, `?v=20260616i`)
After finale (tier T7), revisiting any character plays a NEW arc-aware line.
- play.js `postFinaleLineFor(npc)` + done-intro hook (`tier >= 7` branch in
  openDialogue, after the doneIntroByTier check): topical fallback naming the
  NPC's lesson/chapter, varied by id-hash across 5 lesson + 3 test templates.
  Covers ALL ~80 lesson/test NPCs automatically (all are `done` at T7).
- Bespoke `doneIntroByTier: { T7 }` in story_lines.js for the named cast: linda,
  kenji, aisha, sarah, elena, auto-ch10-l01 (Engelhardt), auto-ch14-l01 (Okoye),
  auto-ch15-l01 (Vasquez), auto-ch16-l05 (capstone), + new `marcus` entry.
  ines/maya/newhire already had T7 introByTier (flavor → intro slot, not done).
- NOT covered (by design): pure background/ambient flavor NPCs (folderman/tania/
  ambient workers) keep their stock intros — not "characters we interacted with".

### Increment 10 — generic flavor T7 lines + violin harmony (`d16d433`, `?v=20260616j`)
- Post-finale flavor NPCs: `genericFlavorPostFinaleLine` + hook in openDialogue's
  intro path (`isFlavor && tier>=7`, skips bespoke-T7 ines/maya, resets carried
  sting/hero). Now EVERY talkable character has a post-finale line.
- Violin harmony (`play/audio/proceduralMusic.js`): new `playViolinNote` bowed
  voice (2 detuned saws + lowpass + vibrato, slow attack/sustain) scheduled in
  `scheduleBar` as a sustained counter-melody over the 4-chord piano —
  `VIOLIN_PHRASE` chord-tone contour, a register above the piano, quieter so it
  harmonises not doubles. All 4 zone tracks. Single-importer + no-cache.

### Increment 11 — REAL sampled piano + violin (`d557f1f`)
Replaced the oscillator voices (synthetic; the saw "violin" sounded like a
harmonica) with real recorded samples, pitch-shifted to nearest.
- Vendored multisamples under `play/assets/audio/instruments/`: 14 piano (A1..C6)
  + 8 violin (G3..C6) mp3s from gleitz/midi-js-soundfonts (MusyngKite, MIT),
  ~540KB. mp3 served day-cached.
- `proceduralMusic.js`: lazy module-wide `_bank` (fetch + decodeAudioData on
  first start), `playSampleNote` (nearest sample + playbackRate shift + gain
  env). `notePiano`/`noteViolin` route to samples when loaded ELSE the original
  oscillator voices (graceful fallback — never breaks on 404/offline). Synth
  plays until bank resolves (~a few sec), then upgrades to samples.
- Tuning knobs: `SAMPLE_GAIN = { piano: 1.1, violin: 1.3 }`. Module is no-cache.
- **FIXED near-silent samples (`ec67a31`)**: MusyngKite samples are recorded very
  quietly → at synth velocities they were almost inaudible (user: "extremely low,
  almost silent"). Now each decoded buffer is PEAK-NORMALISED at load
  (`_bufferNormGain`, ≤16x) and folded into the note gain, so output peak ≈
  velocity × SAMPLE_GAIN regardless of recording level — same loudness as the old
  synth. If still off, tune SAMPLE_GAIN.

### Increment 12 — hide locked collectibles + unlock hint (`34b6834`, `?v=20260617a`)
- Locked story collectibles (Cycle Reports / learnings fragments / client ledger)
  are now HIDDEN entirely (was "Locked — internal" prompt). `tickReadableNotes()`
  shows a note's group + glow only when `tier >= unlockTier && currentFloor ===
  note._floor`; called from `applyFloorVisibility` + the 1 Hz tier poll.
  `registerReadableNotes` stashes `_glow/_floor/_doc`; locked → '' prompt + no-op.
- On unlock: one-shot "overheard colleague" toast (`READABLE_HINTS`, NPC-quote
  style) names the doc + location, fired the first time the player is on its
  floor post-unlock; persisted per-doc Story flag (`notehint:<id>`); queued one
  at a time via `_hintToastActive`. New `.play-toast-hint` CSS.
  DESIGN NOTE: hint fires ON the doc's floor (contextual / findable) rather than
  at the exact unlock moment — switchable if the user prefers at-unlock.

### Increment 13 — 5 original Canon-inspired soundtracks (`24bef46`, `?v=20260617b`)
A 5-composer team (parallel subagents) wrote 5 original pieces rooted in
Pachelbel's Canon in D. Engine (`proceduralMusic.js`) now supports COMPOSED
melodies (note events over an 8-bar phrase, `cfg.melody`) + a true CANON: the
violin replays the same melody delayed `cfg.canonDelayBars` bars, wrapping
across the loop. Piano keeps ground-bass + continuo arpeggio. Old algorithmic
path kept as fallback (specs without `melody`). `PIANO_TRACKS` = 5 new specs:
atrium (D maj warm), vault (Bm pensive), ascent (A maj forward), anomaly (Dm
uncanny), resolution (D maj homecoming). Old mood-names kept as ALIASES →
new tracks, so `zoneConfig.ZONE_PROC` is unchanged. `play.js procTrackFor(idx)`
plays 'resolution' in the lobby (zone 0) post-finale (most reliably heard on a
post-finale reload in reception). NOT verified by ear — melodies are
chord-tone-consonant by construction; tune `SAMPLE_GAIN`/velocities if needed.

### Increment 14 — fix office-floor music restart + lag (`7608861`, `?v=20260617c`)
Office floors (2–4) are one open 36×36 room, but the lighting/sky/music
zone-change handler used `zoneIndexAt(player.z)` which fell through to floor-1's
22 m z-bands → flipped zone 0↔1 at z=11 mid-floor → re-applied preset + sky +
RESTARTED the procedural music (atrium↔vault, both Canon so "same music") + lag.
Plan War Room straddles z=11. New `currentZoneIndex()`: floor 1 + Floor M keep
the z-band/room lookup; office floors return ONE stable zone `(floor-1)*4`
(matches wall theme). Used by the zone-change handler + initial start. Result:
no mid-floor zone change → no preset churn, no music restart, no lag; each office
floor now has one coherent mood (F2 atrium / F3 vault / F4 anomaly).
NOTE: office-floor lighting now uses the floor's base-zone preset (was flipping
0/1) — a visible-but-correct change; verify the floors look right.

### NEXT / OPEN
- **Verify:** the 5 tracks sound good (atrium=reception, vault=library/study,
  ascent=workshop floors, anomaly=atrium/labs/server, resolution=lobby
  post-finale). Canon = violin echoing the piano melody ~2 bars later.
- **Verify:** locked clipboards/files are now invisible (no "locked" prompt);
  reaching the unlock tier + being on the floor pops a colleague hint toast, then
  the note appears (glowing) to read.
- **Verify:** music now sounds like real piano + violin (a few sec after it
  starts, once samples load); balance ok? (tune SAMPLE_GAIN). Finale reveal
  frames the lobby; post-finale every NPC has a fresh line.
- If under-glowy anywhere, relax the bloom clamp in composer.js.
  Floor M reveal (on a Floor-M visit); run the finale to check the ceremony +
  to tune the deferred cast staging together.
- **IBL CONFIRMED GOOD** → Phase 2 done (roughness maps + color grade). Optional
  remainder: desktop 512px texture tiering (minor); normal maps (deferred —
  bump already present; colorSpace care needed).
- **Most safe/deterministic blind wins are now harvested** (windows, IBL,
  ceiling/cove/baseboard, grade, roughness, bevels). Remaining work needs the
  user:
  - **Per-zone cinematic lighting mood** (zone-presets.js) — high impact, but
    subjective: best tuned WITH the user (warm reception / cool offices / amber
    library / cold lab / intimate Floor M; also fixes dark-library debt).
  - **FINALE-COUPLED Phase 4** (needs user to run finale playtest after): spine
    corridor + NPC waypoint repath (liveAgents), CEO-portrait niche + ceremony
    staging, Floor M reveal composition.
- **Phase 0 gltfpack still BLOCKED** (no gltfpack/npm on NAS). curl works on the
  box (used it to vendor RoundedBoxGeometry), so a gltfpack static binary COULD
  be fetched if the user wants the ~150MB rig-compression win.
- All tuning knobs: envProbe gradient (`buildSkyEnvTexture` opts), grade
  uniforms (`composer.js` defaults or per-zone `zone-presets.js`), cove/panel
  `emissiveIntensity` (play.js).
- **Phase 0 gltfpack BLOCKED**: gltfpack not on the NAS and project is npm-free.
  Needs a tooling decision (install gltfpack binary, or compress off-box). NOT
  required for other phases — just the biggest perf win.
- **Phase 4 remaining**, in rough safety order:
  - SAFE/blind-ok (deterministic geometry): vertical scale + ceiling-height
    raise (watch camera ceilCap clamp), structural columns (mind collision vs
    desks), elevator/atrium vertical landmark, floor-identity signage.
  - VISUAL/needs user eyes: per-zone cinematic lighting mood (zone-presets.js;
    also fixes dark-library debt) — best tuned WITH the user since it's
    subjective and layered on the unverified IBL.
  - FINALE-COUPLED (needs the user to run the finale playtest after): spine
    corridor + NPC waypoint repath (liveAgents), CEO-portrait niche + ceremony
    staging in reception, Floor M reveal composition.
- Phases 2 (materials) and 3 (bevels/arch-kit/instancing) not yet started.

## LATEST — Audio, voices & wall textures (2026-06-15 session, COMMITTED + LIVE)

All shipped via `nas-deploy` and verified. Current entry cache-bust: **`play/play.js?v=20260615k`** in `index.html`. `voice.js` / `settings.js` / `AudioManager.js` / `zone-presets.js` are served **no-cache** by `save_server.py` (revalidate-on-reload), so edits to them load fresh WITHOUT a `?v=` bump — only the `play.js` entry tag is bumped by convention. **Do not** give the AudioManager.js singleton mismatched `?v=` across importers (forks module state).

- **Cloud neural TTS (Azure Speech) — the headline feature.** Character dialogue now plays genuinely human neural voices (the user explicitly wanted "Alexa/ChatGPT-level"). Architecture:
  - **Server**: `save_server.py` has a `POST /tts` endpoint — takes `{text, voice}`, validates the voice name against `^[a-z]{2}-[A-Z]{2}-[A-Za-z0-9]+Neural$`, XML-escapes text into SSML, calls Azure `…tts.speech.microsoft.com/cognitiveservices/v1` (mp3 24kHz), and **caches every unique (voice,text) line to `tts-cache/` on disk** (sha256 key) so each line is billed once. Returns 503 when unconfigured → client falls back to on-device voices (game still works with no key).
  - **Secret**: key+region read from env (`AZURE_SPEECH_KEY`/`AZURE_SPEECH_REGION`) or a **gitignored** `tts_config.json` at repo root: `{ "azure_speech_key": "...", "azure_speech_region": "westeurope" }`. **The user's key is region `westeurope`** (Azure keys are region-locked; `eastus` 401'd). `tts_config.json` + `tts-cache/` are in `.gitignore` and GET-blocked in `save_server.py` `_BLOCKED_PREFIXES`. NEVER commit them.
  - **Client**: `play/audio/voice.js` `speakLine()` tries cloud first (`speakCloud` → `fetch('/tts')` → play mp3 via `HTMLAudioElement`, volume = master×Voice-slider), falls back to `speakLocal()` (Web Speech) on any failure/503. `azureVoiceFor({gender,lang,id})` maps profile → Azure voice via `AZ_VOICES` (en-US / en-GB / en-IN / en-NG / en-HK buckets). A `_speakToken` guards against stale async responses; `cancelSpeech()` stops both the `<audio>` and `speechSynthesis`.
  - **Toggle**: audio settings panel (⚙) has **"✨ Natural voice (cloud)"** (`isCloudVoiceEnabled`/`setCloudVoiceEnabled`, localStorage `ccq_voice_cloud`, default ON) to disable cloud calls / cost.
  - **OPERATIONAL**: `save_server.py` is a detached process (PID parent=init, no auto-respawn). Editing it requires a **manual restart** to load new routes: `kill <pid>; setsid python3 /volume1/projects/claude-code-quest/save_server.py > /tmp/save_server.log 2>&1 < /dev/null &`. After a NAS reboot, relaunch it the same way. The `tts_config.json` is read per-request, so changing the key needs NO restart.
- **Voice gender/accent matching** (`voice.js` + `play.js voiceProfileFor`): `voiceProfileFor(npc)` derives `{gender, lang, id}` from the rig name (`_male`/`_female`/`hijab`) + named-character regex; `lang` now maps ethnicity → accent: sasian→en-IN, african→en-NG, easian→en-HK, arab/hijab→en-GB, else en-US. Threaded via `_currentVoiceProfile` → `startTypewriter` → `speakLine`. For the **local** fallback, `pickVoice` ranks voices by `qualityScore` (neural/network/Siri up, compact/eSpeak/Desktop down), expanded male/female name-hint lists (Edge/Azure "Natural" names), and only pitch-shifts decisively when no name-matched gendered voice exists (pitch-shift = the robotic culprit, so minimized).
- **Music dial real-bug fix** (earlier same session, committed): `AudioManager.setChannelVolume/setChannelMute/duckMusic` called `.gain.setTargetAtTime` on the GainNode (no such method → threw every call) instead of `.gain.gain` (the AudioParam). Channels are `channels[name] = { gain: GainNode }`, so the param is `channels[name].gain.gain`. Fixed; `duckMusic(factor)` added (lesson overlay ducks to 0.5).
- **Procedural wall textures** (`play/play.js`): replaced flat "Roblox" `MeshStandardMaterial({color})` walls with `makeWallMaterial(color, metal)` — one shared 256px near-white plaster CanvasTexture (mottle + grain) tinting through `material.color`, + matching bump map (`bumpScale 0.04`), roughness 0.92. Wired into the 3 play.js floor-room builders AND data-driven walls via `registerSharedHelpers({ wallMaterialFactory })` (roomsLoader's `_wallMaterialFactory` was declared-but-never-supplied until now). Textures generated once, reused (mobile-cheap).

## Architecture (already in place)

- **Data-driven scene layout**: `data/rooms.js` declares all room contents as `{ type: 'wall' | 'floor_plate' | 'decoration' | 'builder' | 'poster' | 'wall_sign' | 'ceo_portrait' | 'clutter', pos: [x, y, z], rotY?, ... }` entries. `play/world/roomsLoader.js` reads them, dispatches to registered builders, and tags every resulting `Object3D` with `_roomId / _roomEntryIndex / _yOffset` so the editor can map a clicked mesh back to its data entry. Compound builders (atrium, elevator, ceilings, exterior) live in the registry and add themselves to scene.
- **In-game room editor** at `play/editor/roomsEditor.js`: admin-gated behind passcode (rotated 2026-11-25; lives in gitignored admin_config.json) (stored in `sessionStorage.ccq_admin`), opens via toolbar. Features:
  - TransformControls gizmo + free-drag (mouse hold on object → slides along floor plane at current Y).
  - Hand-rolled side panel with X/Y/Z/rotY numeric fields + per-axis 🔒 lock checkboxes that disable that axis on the gizmo via `transformControls.showX/Y/Z`.
  - **➕ Add Item** library modal: categorized templates (Walls, Floors, Signs, Furniture, Decorations, Characters). Characters category is dynamically populated from `window.__playApi.getHandBuiltNpcs()`.
  - **Delete** (Del key or panel button): for room objects splices `room.objects[]` + re-indexes survivors; for NPCs calls `window.__playApi.removeNpcMesh(node)`.
  - Selection works on both room placements (discriminated union `{ kind: 'room', roomId, entryIndex }`) and NPCs (`{ kind: 'npc', npcDef, mesh }`). `findTaggedAncestor()` walks up parents looking for either `_roomId + _roomEntryIndex` or `_isNpc`.
  - Movement during edit: WASD / camera still work while editing — the editor only intercepts click selection and drags.
  - **Export Layout** button: regenerates the entire `data/rooms.js` content as a string for paste-back.
- **NPC tagging**: `spawnNPC()` in `play.js` tags each mesh with `npc / _isNpc / _npcId / _yOffset / floor` so the editor selection pipeline picks them up like rooms.
- **`window.__playApi = { spawnNpcFromDef, removeNpcMesh, getHandBuiltNpcs }`** is the editor↔play bridge for NPC ops.
- **Single-floor loading**: only one floor's geometry/NPCs are alive at a time; elevator triggers swap. Atrium is shared.
- **CEO portrait** (`buildCeoPortrait` in play.js): refactored to return its group instead of self-adding to scene, so it now flows through the loader and gets tagged. Editable like any room placement. Default position `[0, 2.0, -10.86]` lives in `data/rooms.js` reception entry.
- **Camera**: third-person orbit, middle-mouse drag (or two-finger swipe on mobile) to pan. Recently expanded vertical range to PITCH_MIN -1.20 (~-69°) / PITCH_MAX +1.45 (~+83°); camera Y clamped to `[floorY + 0.4, floorY + 14]` to prevent floor/ceiling clipping at extremes.

## File map (the parts you'll touch most often)

```
data/rooms.js                       Declarative scene layout (7 rooms)
play/play.js                        ~4100 lines — main game module, world build, NPCs, input, camera
play/world/roomsLoader.js           Data-driven scene assembly + dispatchEntry()
play/editor/roomsEditor.js          ~700+ lines — admin-gated editor
play/characters/gltfCharacter.js    GLB character loading + idle/walk/run clip blending
play/assets/characters/             linda.glb + linda_idle/walk/run.glb + manifest.json
scripts/audit/run-all.sh            Pre-deploy sanity checks — always green before nas-deploy
index.html                          Cache-bust query strings on every script tag (?v=YYYYMMDD<letter>)
```

## Deploy workflow

1. Edit files.
2. Bump the cache-bust suffix on touched scripts in `index.html` (e.g. `?v=20260527h` → `?v=20260527i`). The pattern is `YYYYMMDD<letter>` where the letter increments per same-day deploy.
3. `node --check` each modified JS file and run `bash scripts/audit/run-all.sh` — must end with `AUDIT: all clean.`
4. `nas-deploy "multi-line commit message describing why, not just what"` — stages, commits with Claude co-author, pushes.
5. Web Station serves immediately; user hard-reloads to pick up the cache-bust.

## Recently shipped (last few commits)

- `8fcb02e` — Kedash Protocol Phase 5 + art-pass fixes (props, audio stings, library rework). **Everything below marked "UNCOMMITTED" is now committed** — Phases 1–3 in `3b54729`, Phase 4 in `4c22fcb`, Phase 5 + fixes in `8fcb02e`.
- `4c22fcb` — Phase 4: finale chain + Maya bespoke skin via manifest textureOverride.
- `3b54729` — Phases 1–3: tier engine, scene runner, TWIST 1+2, doc viewer, collectibles, Floor M module, title card, admin chapter skip.
- `5b4b29f` — Camera vertical range expansion (pitch -69° to +83°, Y clamp).
- `4b89c82` — CEO portrait moved into standard loader path so the editor can select/drag it.

## Kedash Protocol — Phase 1 narrative layer (2026-06-10 session, UNCOMMITTED, do not deploy)

Story design lives in `design/story/kedash_protocol_scenario.md` (copy source) +
`kedash_protocol_production_plan.md` (WBS, risks). Phase 1 implemented:

- **`play/story/storyState.js`** (new ES module, `window.Story`): tier T0–T7
  derived from `Progress.isTestPassed` (`ch01→T1, ch12→T2, ch04+twist1→T3,
  ch09→T4, ch10+twist2→T5, ch15→T6, ch16+finale→T7`), never stored. Scene-seen /
  collectible / epilogue / one-shot flags persist in localStorage `ccq_story`.
  `engine/progress.js resetProgress()` also clears `ccq_story`. Twist scenes
  don't exist yet, so tier caps at T2 in Phase 1 (by design, spoiler-safe).
- **`data/story_lines.js`** (`window.STORY_LINES`): per-NPC tier-keyed dialogue
  overrides — `promptLabel / introByTier / introAppendByTier / nextHintByTier /
  postPassOnceByTier` (highest TN ≤ current tier wins). Resolved in
  `openDialogue()` + the proximity prompt writer in play.js. Gate text
  (computeAheadGate) always beats story overrides. `postPassOnceByTier` shows
  once per `postpass:${npcId}:${tierKey}` flag; object form can relay another
  speaker (used for Sarah Chen via auto-ch12-test). Act I copy in place: Linda,
  Kenji, Sarah, ch05/ch06/ch12 mentors.
- **`data/story_docs.js`** (`window.STORY_DOCS`): tier-keyed inspect texts
  (CEO portrait ×5 tiers, badge printer). New `openInspectCard()` in play.js
  reuses the dialogue card read-only; Esc/E now also closes any open dialogue.
- **Props**: `buildCeoPortrait` gained a warm PointLight; new `badge_printer`
  room builder (data/rooms.js reception entry at `[-3.4, 0, -10.3]`). Both are
  registered via `registerStoryInspectables()` AFTER `clearInteractables()` in
  buildWorld (room builders run before the wipe — can't self-register).
  NOTE: the `{ type: 'ceo_portrait' }` entry was MISSING from data/rooms.js
  (likely dropped by an editor save) — restored at `[0, 2.0, -10.86]`.
- **SYS-07**: per-chapter story framing sentences appended to all
  `practicalTest.scenario` strings EXCEPT ch14. Criteria/XP untouched.
- **ch16 server relocated** to floor 4 NE corner (`lessonRegistry.js`:
  `{ floor: 4, position: [16.2, 0, 16.2], lookAt: -3π/4 }`); `serverRack.js`
  now honors `position[1]` (floor-base Y) + lifts its glow ring to match.
- Cache-bust `?v=20260610a`: index.html (progress.js, curriculum*.js, new
  story_lines/story_docs tags after the dynamic `?t=` block, play/play.js) +
  play.js imports of storyState/lessonRegistry/serverRack. Do NOT version the
  `interactables.js` imports — split specifiers would fork its module state.
- R-9 status: `data/npc_overrides.js` currently holds only linda/ines — the
  three mentor personas (Engelhardt/Okoye/Vasquez) are NOT present there
  (they're listed in the curriculum-overhaul notes below but the file was
  since rewritten by editor exports). Left untouched (editor-owned).

### Kedash Protocol — Phase 2 (same 2026-06-10 session, UNCOMMITTED, do not deploy)

Scene runner + ambient NPC system + TWIST 1 + Act II copy. Cache-bust round
is `?v=20260610b` (play.js tag in index.html, sceneRunner/liveAgents/nameTags
imports, new story_scenes/story_ambient tags, story_lines/story_docs bumps).

- **`play/story/sceneRunner.js`** (new, SYS-03): `initSceneRunner(ctx)` gets
  `{getDialogueEl, startTypewriter, skipTypewriter, playUi, setInputLocked}`
  injected from play.js; `runScene(def, {pitch, onComplete, onAbort})` plays
  linear beats in the dlg-card chrome. `choices` render buttons (any click →
  same next beat), `action` is a string resolved via `registerSceneActions()`.
  E/Enter = skip-typewriter-then-advance (multi-choice beats need a click);
  Esc/× aborts WITHOUT marking seen — scene re-offers. `onComplete` fires only
  past the final beat; play.js marks `Story.markSceneSeen` there. No camera
  moves, no branching (risk R-2).
- **`data/story_scenes.js`** (new): `window.STORY_SCENES.twist1` — the full
  §4.1 "Six Conversations" script, 8 beats, verbatim, with `promptLabel`
  "Talk — Ines has been counting" + actions `twist1_point` / `twist1_exchange`.
- **TWIST1-01 wiring** (play.js): `pendingSceneFor(npc)` (ines + ch04-test
  passed + !sceneSeen('twist1')) intercepts at the top of `openDialogue` and
  in the proximity prompt writer. Actions (registered in `start()`): point →
  Ines faces the cooler + `liveAgents.sendTo('folderman', [-8.2,-3.0], …, 75s)`;
  exchange → three `showSpeechBubble` timeouts (3.8/6.4/8.6 s) on folderman/
  partner/tania. All actor lookups guarded — scene plays dialogue-only if
  staging actors are missing. Keydown scene branch sits BEFORE the generic
  dialogue-close branch in `setupInput`.
- **SYS-04 / COPY-05**: new `data/story_ambient.js` (`window.STORY_AMBIENT`)
  with the five verbatim §6.1 six-line sets + `setForTier(tier)`. play.js
  `ambientLineForSlot(slot)`: slot 0 = loop anchor (line 1), others cycle
  lines 2-6. liveAgents ambient workers are now E-to-talk flavor NPCs: they
  get `userData.npc` (neutral identities), a name tag (`makeNameTag` opt),
  and register INTO `npcMeshes` — their GLTF tick moved to play.js's NPC loop
  (liveAgents no longer ticks them; double-tick = double-speed anim). Slots
  3+ for library ambients; lines resolve at spawn (refresh on reload only).
- **TWIST1-02**: three roster NPCs (zone 1, kind flavor, ambientSlots 0/2/1):
  `folderman` (Stan Vesely, procedural blue folder via `folderProp` flag in
  spawnNPC, slow lobby ROUTINE in liveAgents), `tania` + `partner` (Arno Beck)
  holding the reception water cooler at [-9.5,-2.8]. `liveAgents.sendTo(id,
  to, face, holdSec)` override: go → hold → walk back to waypoint 0 → resume
  loop (no position snap).
- **CURTAIN-01** (play.js): first F1→F2 `requestFloorChange` only
  (`Story.sceneSeen('curtain1')`, marked up-front), `curtainUntil = now+2s`;
  update() lerps visible floor-1 npcMeshes to face the elevator (11,-7.6)
  and pauses `liveAgents.update` while active. Pure timeout — no stuck state.
- **PROP-01**: `buildHouseRulesFrame` (play.js) — framed yellowed canvas
  "HOUSE RULES — M.K., year 1" with the three ch03-test conventions verbatim;
  `house_rules` room builder + rooms.js reception entry at `[5.2, 0, -10.8]`
  (back wall, east of the portrait, near the ch03 kiosk at [3,0,-8.5]);
  STORY_DOCS `house_rules` (T0/T2/T5) + registerStoryInspectables entry.
  `houseRulesGroup` reset in stop().
- **COPY-02** (story_lines.js): Act II verbatim — auto-ch11-l01/l04,
  auto-ch03-l02/l04, auto-ch04-l01 (introAppend T2); elena glitch intro +
  "names compost" nextHint (T2); raj append (T2); noor postPassOnce (T3);
  ines introByTier T2 (clap count) / T3 (post-scene Bingo idle);
  auto-ch04-test postPassOnce keyed **T2 deliberately** (at pass time the
  tier is still 2 — twist1 unseen — so a T3 key would never fire at the
  handoff moment).
- **`play/ui/nameTags.js`**: new export `showSpeechBubble(mesh, text, opts)` —
  self-disposing overhead text sprite (hold 3 s, fade 1 s); flagged
  `_isSpeechBubble` and skipped by `_findTagOnGroup` so it can't hijack the
  name-tag fade.
- **VERIFICATION GAP**: the Bash safety classifier was down for the whole
  Phase 2 write — `node --check` and `scripts/audit/run-all.sh` could NOT be
  run on the touched files (story_scenes/story_ambient/story_lines/story_docs/
  rooms.js + sceneRunner/nameTags/liveAgents/play.js). Code was visually
  reviewed only. FIRST THING next session: run those checks before anything
  else, then playtest TWIST 1 (pass ch04-test → talk to Ines) + the F1→F2
  curtain beat + the house-rules frame.

### Kedash Protocol — Phase 3 (same 2026-06-10 session, UNCOMMITTED, do not deploy)

Doc viewer + collectibles + Act III copy + TWIST 2 + props. Cache-bust round
is `?v=20260610d` (style.css / play.js / story_lines / story_docs /
story_scenes tags in index.html; play.js imports of procedural, dispatchBoard,
permissionsPanel, plus new readableNote + docViewer imports; story_ambient
stays `?v=20260610b`).

- **`play/story/docViewer.js`** (new, SYS-05): full-screen monospace memo
  reader, `initDocViewer({playUi, setInputLocked, isSceneActive})` injected
  from play.js; `openDocument({title, body, onClose})`. Esc/E/click-outside
  closes; a capture-phase keydown listener swallows ALL keys while open (so E
  can't advance a scene underneath); on close, input unlocks ONLY if no scene
  is active (the scene owns the lock). CSS `.doc-viewer*` appended to
  style.css, z-index 80 (above dlg-card).
- **`play/world/objectTypes/readableNote.js`** (new, SYS-06): paper / folder /
  framed variants with canvas label textures. Registered as rooms-builder kind
  `readable_note` in play.js; 8 placements in data/rooms.js (CR-01 + CR-06 in
  reception, CR-02 library, CR-03 + learnings-frag-1 + client-profiles on
  floor 3, CR-04 + CR-05 on floor 4 per §6.2). `registerReadableNotes()` runs
  after `registerStoryInspectables()` in buildWorld AND after each lazy
  `loadFloor` build (`_noteRegistered` dedupe); glow rings lifted to
  `floorBaseY(floor)+0.02` + tagged with floor; `currentFloor` guards stop
  cross-floor XZ prompt leaks. Locked notes (tier < `unlockTier`) prompt
  "Locked — internal" and play 'cancel'. Read → openDocument +
  `Story.markCollectibleRead(id)`.
- **`data/story_docs.js`** (COPY-06): 6 authored Cycle Reports (M.K.'s voice,
  unlockTier 5), `learnings_fragment_1` (T4, verbatim),
  `learnings_fragment_2` (T7 — written now, placed on Floor M in Phase 4, NOT
  placed yet), `client_profiles` ledger (T5, verbatim §4.2).
- **`data/story_scenes.js`** (TWIST2-01): `twist2` — Engelhardt's "Customer
  Ledger" scene, 5 beats verbatim §4.2, `action: 'twist2_ledger'` opens the
  client-profiles doc mid-scene (1.1 s delay after "Mm. Open the file.").
  Trigger in `pendingSceneFor`: npc `auto-ch10-l01` + ch10-test passed +
  !sceneSeen('twist2').
- **`data/story_lines.js`** (COPY-03): Act III verbatim — ch07/ch08/ch09/ch10
  lesson + test NPC lines. `auto-ch09-test` postPassOnce keyed **T4
  deliberately** (tier flips instantly at ch09 pass — no scene gate);
  test-email "framing additions" from the scenario delivered as NPC intro
  relays instead of editing test bodies (Educational Integrity Rule).
- **Clearance chime** (`playClearanceChime` in procedural.js, E5→B5 bell):
  fires once on first Floor-4 `requestFloorChange` at tier ≥ 5
  (`Story.getFlag('floor4_chime')` one-shot).
- **PROP-02** dispatchBoard.js: 3 ghost "CYCLE 01/02/03" cards (opacity 0.16)
  behind the DONE column + bright emissive "CYCLE 07" card pinned over ACTIVE
  (pulses with the hover group).
- **PROP-03** permissionsPanel.js: new `locked` param — all three lights
  steady green (emissive 1.0, idle cycling off) when ch15-test is passed;
  play.js passes the flag at build time in the LESSON_DELIVERY spawn loop.
- **Deviations**: learnings fragment 1 is visible-but-locked below T4 (not
  hidden — build-time visibility would fight `applyFloorVisibility`); CR-02
  placed in the physical floor-1 library (scenario says "Floor 2" but the
  library room is on floor 1 in this build).
- **VERIFICATION GAP**: Bash classifier was down again — `node --check` was
  NOT run on: docViewer.js, readableNote.js, procedural.js, dispatchBoard.js,
  permissionsPanel.js, play.js, story_lines.js, story_docs.js,
  story_scenes.js, rooms.js. Visually reviewed only. FIRST THING next
  session: run those checks + `scripts/audit/run-all.sh`, then playtest:
  (1) TWIST 2 at Engelhardt after ch10-test — ledger opens mid-scene, closing
  it does NOT unlock input, scene finishes, Esc-abort re-offers;
  (2) locked vs unlocked note prompts across tiers + glow rings on floors 3/4;
  (3) clearance chime on first T5+ Floor-4 elevator ride (once);
  (4) dispatch-board ghosts + CYCLE 07 card; (5) permissions panel steady
  green after ch15-test; (6) doc viewer standalone open/close re-locks
  nothing weird in normal play.

## Character roster overhaul — 10 ethnicity rigs (2026-06-03 session, UNCOMMITTED)

Replaced the formerly procedural-shape NPCs with 10 new ethnicity character
models the user dropped into `play/assets/characters/` (original uploads have
spaces in the names, e.g. `Western male.glb` — still present but now unused).
Each was auto-rigged through **Meshy** (`meshy_rig`, 5 credits each = 50 total,
walk + run animations included). Task IDs recorded in
`play/assets/characters/_rig_tasks.json`.

- **Downloaded** (via signed URLs from `meshy_download_model`, curl'd to disk):
  for each of the 10 assets — `<asset>.glb` (rigged character, skin),
  `<asset>_walk.glb` + `<asset>_run.glb` (armature-only animation clips, ~60 KB
  each). Asset ids: `western_male/female`, `african_male/female`,
  `easian_male/female`, `sasian_male/female`, `hijab_female`, `arab_male`.
- **Validated**: every rig has 1 skin, 24 plain-name Meshy bones (Hips,
  LeftShoulder, Head, neck, …) — identical convention to linda/marcus, so the
  existing stance/tuck/retarget logic in `gltfCharacter.js` already handles
  them. Walk clip = `Armature|walking_man|baselayer`, run = `…running…`
  (matched by `CLIP_MATCH` substrings 'walk'/'run').
- **manifest.json**: 10 new `available:true` entries, each with
  `stanceFactor:0.65`, `extraAnimations:[walk,run]`, and a new
  `statureVary:true` flag.
- **npcCasting.js**: recast aisha→sasian_female, kenji→easian_male,
  diana→western_female, sarah→african_female, elena→western_female (reuse),
  raj→sasian_male, mei→easian_female, noor→hijab_female. `player/linda/marcus/
  ines` kept on their existing rigs. `AUTO_POOL` is now all 10 ethnicity models.
- **Reuse distinction** (user OK'd reusing a model if visibly distinguished):
  `gltfCharacter.js` applies a deterministic per-NPC stature multiplier
  (0.95–1.06×, hashed from `look._id`) gated on the manifest `statureVary`
  flag — so diana vs elena (both western_female) and same-model AUTO_POOL NPCs
  read as different builds. The 4 established uniques have no `statureVary`, so
  their authored proportions are untouched.
- **warmCache** (`play.js _preloadGltfAssets`): all 10 preloaded up front
  (~150 MB) so both named + AUTO_POOL NPCs get the sync GLTF build instead of
  falling back to procedural.
- **Cache-bust**: `gltfCharacter.js` + `npcCasting.js` imports bumped to
  `?v=20260603a`; `play/play.js` in `index.html` → `?v=20260603a`. manifest is
  auto-busted (`?v=Date.now()` in assetLoader).

Status: live on Web Station (:8888) for testing; **not yet committed/pushed**.
Not visually verified in-browser by me — user should hard-reload and check the
NPCs render + walk. Open question: whether to delete the unused space-named
original uploads (~140 MB) — left in place for now.

### T-pose fix + objective compass/beacon (same 2026-06-03 session, UNCOMMITTED)

- **T-pose bug** ("characters outside don't seem to be rigged"): root cause was
  `play/world/liveAgents.js` ambient agents — they're added straight to the
  scene (NOT into `npcMeshes`), so play.js's NPC loop never ticked their
  AnimationMixer, leaving them frozen at bind-pose (T-pose). Fix: in
  `liveAgents.update()` ambient loop, drive `gltfChar.setMotion('walk'/'idle')`
  by frame-to-frame position delta and call `gltfChar.update(dt)` — mirrors
  play.js lines ~4096-4108. Named-routine NPCs (marcus/aisha/linda) are already
  in `npcMeshes` so they're ticked there — deliberately NOT ticked again in
  liveAgents to avoid double-speed mixers. New rigs ship only walk+run (no idle
  clip); the ARM_CHAIN override in `gltfCharacter.js update()` pulls arms to the
  walk-first-frame pose during idle, so ticked-but-idle NPCs look natural (arms
  down), not T-pose.
- **Objective compass + ground beacon** (new feature): persistent HUD arrow
  (top-center) that points compass-style toward the NPC/device giving the next
  incomplete lesson — or the chapter's final test once all its lessons are done
  — plus a vibrant pulsing gold ring + glow disc + light beam on the ground
  under that target. Implementation all in `play/play.js`: `getObjectiveRef()`
  (first incomplete lesson across CURRICULUM in order, else the chapter test),
  `resolveObjectiveTarget()` (scans `npcMeshes` by `npc.lessonId`/`npc.testId`,
  then `interactObjects` by `_interactableChapterId` for device-delivered
  lessons), `_ensureObjectiveRing()` (builds the beacon, additive blending),
  and `updateObjective(dt)` (called at end of `update()`; rotates the DOM arrow
  via `camBearing - targetBearing`, repositions the beacon to track wandering
  NPCs). Cross-floor target → arrow steers to the elevator call button with an
  "↑/↓ Floor N" label. `_objRing` is reset to null in `stop()` so it rebuilds in
  a fresh scene on re-entry. DOM `#play-compass` added in `app.js`; styles
  `.play-compass*` in `style.css`.
- **Cache-bust this round**: `index.html` → `style.css?v=20260603b`,
  `play/play.js?v=20260603b`, `app.js?v=20260603b`; liveAgents import in
  play.js → `./world/liveAgents.js?v=20260603b`. (gltfCharacter/npcCasting stay
  at `?v=20260603a` — unchanged this round.)

## Curriculum overhaul (2026-05-30 session)

A full audit + rewrite of all 16 chapters against the current Claude Code feature set (Opus 4.8, /model, /agents, /fast, 1M context, prompt caching 5-min TTL, hooks 27 events, output styles, headless mode, settings.json precedence, @filename import, auto-memory). Net result: 16 chapters, 65 lessons, ~13,810 XP.

**Three chapters fully rewritten** (IDs preserved so the floor mapping doesn't move):
- `ch10` "Recursive Skill Refinement" → "Choosing Your Model" (Opus/Sonnet/Haiku + /model + Fast Mode + 1M context + prompt-caching economics + match-tier-to-task heuristic). Mentor NPC: **Dr. Priya Engelhardt** (AI Operations).
- `ch14` "Multi-Goal Command Center" → "Subagents & Delegation" (the Task/Agent tool, custom `.claude/agents/` subagents, parallel vs sequential dispatch, multi-session Command Center). Mentor: **Sam Okoye** (Engineering).
- `ch15` "Advanced Patterns & Scaling" → "Settings, Permissions & Hooks" (settings.json precedence across 3 paths, permission allow/ask/deny, 27 hook events, status line + output styles + headless `claude -p`). Mentor: **Rena Vasquez** (Platform / InfoSec).

**Content folded into surviving chapters** (old material wasn't lost, just relocated):
- Old ch10 "Recursive Refinement" → new `ch09-l04` "Closing the Loop with learnings.md".
- Old ch15 "Multi-file Refactors" → folded into `ch06-l03` as "The Safe Refactor Playbook".
- Old ch15 "Test-driven Prompting" → new `ch06-l05`.
- Old ch15 "Scheduled Automation" → new `ch16-l06`.

**Existing chapters lightly updated**:
- `ch01-l05` version stamp refreshed to v2.1.130.
- `ch03-l01` added the `@filename` import syntax for CLAUDE.md.
- `ch04-l01` bumped from "Four Memory Layers" → "Five Memory Layers" adding the auto-memory system as Layer 5; `ch04-l02` decision rule extended.
- `ch07-l01` added the prompt-caching section (5-min TTL, 10% input rate) + model cost asymmetry note.
- `ch11-l01` slash command table refreshed: added /model, /fast, /agents, /output-style; removed /rewind; clarified Plan-Mode entry via Shift+Tab.
- `ch11-l03` rewritten as "/help, /skills and /agents — Discoverability".
- `ch12-l01` permission modes corrected to default / acceptEdits / plan / bypassPermissions; `ch12-l02` removed defunct `/plan` command, points at Shift+Tab cycle.

**Game-side changes for the new chapters**:
- `play/play.js` `spawnNPC()` extended: `NPC_OVERRIDES[id]` now optionally accepts `name / role / portrait` (in addition to pos/face/scale) so a chapter's lesson-1 NPC can adopt a named mentor persona.
- `data/npc_overrides.js` ships three new mentor overrides: `auto-ch10-l01` → Dr. Priya Engelhardt, `auto-ch14-l01` → Sam Okoye, `auto-ch15-l01` → Rena Vasquez.
- `ZONE_THEMES_BY_ID` in `play.js`: ch10 retitled to "Model Engine Bay", ch14 to "Subagent Dispatch Floor", ch15 to "Guardrail Lab".
- `index.html` cache-bust bumped: `data/curriculum*.js` → `?v=20260530b`, `play/play.js` → `?v=20260530b`.

**Bespoke 3D interactables for the new chapters** (2026-05-30 follow-up):
- `play/world/objectTypes/modelConsole.js` — three glowing engine pillars (Haiku/Sonnet/Opus, sized to tier) on a brushed-metal plinth with a wake-up status screen.
- `play/world/objectTypes/dispatchBoard.js` — wall-mounted board with three columns (TODO/ACTIVE/DONE), pulsing cards, and a green status-LED heartbeat.
- `play/world/objectTypes/permissionsPanel.js` — security panel on a stand with stylised lock icon and three Allow/Ask/Deny indicator lights that breathe on idle and lock-on when hovered.
- Wired in `play.js`'s `buildersByKind` dispatch + new `LESSON_DELIVERY` entries: `ch10` (floor 3, NE quadrant), `ch14` (floor 4, NW quadrant), `ch15` (floor 4, SW quadrant). `lookAt` is now supported on `LESSON_DELIVERY` entries so the object's facing is data-driven.
- Spawn loop now adds `floorBaseY(loc.floor)` to position Y so floor-2+ interactable entries can keep using floor-relative Y in the data.
- The glow ring (parented to scene rather than the interactable group) is now tagged with `floor` so it hides on other floors instead of leaking through.
- Cache-bust: `play/play.js → ?v=20260530c`.

## In-flight (uncommitted, 2026-05-27 session)

- **Interactable objects (phone / computer / book / whiteboard / server / display) are now selectable in the editor.** `registerInteractable()` tags the mesh + glow ring with `_isInteractable / _isInteractableGlow`; the editor recognises both, walks ring-clicks back to the owner mesh, and hides all glow rings during edit mode. Drag/translate writes back into `LESSON_DELIVERY[chapterId].objectLocation.position` (session-only — Export Layout doesn't yet serialise LESSON_DELIVERY). Files touched: `play/world/interactables.js`, `play/editor/roomsEditor.js`, `play/play.js`, `index.html` cache-bust.
- **Mobile pinch-to-zoom**. Two-finger pinch on the canvas now scales `cameraDist` between `CAM_DIST_MIN` (2.5) and `CAM_DIST_MAX` (18). Implemented in the existing `cameraTouches` pipeline in `play.js`: when ≥2 touches are tracked, we enter pinch mode, snapshot initial finger-distance + cameraDist, and on each move multiply cameraDist by the inverse ratio (spread → zoom in, pinch → zoom out). Yaw/pitch deltas are suppressed during pinch so the camera doesn't spin from the fingers' arcing motion.
- **NPC edits now exportable.** New `data/npc_overrides.js` (loaded after `data/rooms.js`) holds `window.NPC_OVERRIDES = { [npcId]: { pos: [x,z], face } }`. `spawnNPC()` applies the override AFTER the floor-relocation overrides so it always wins. Editor: dragging an NPC mirrors into `window.NPC_OVERRIDES`; Export Layout now downloads `npc_overrides.js` alongside `rooms.js` and the alert spells out the full workflow (replace both files → bump `?v=YYYYMMDDx` in `index.html` → hard-reload). Generated chapter NPCs are covered too (their ids `auto-${lessonId}` / `auto-${chapterId}-test` are stable).
- **Interactable (LESSON_DELIVERY) edits now exportable too.** Mirror pattern: `data/lesson_delivery_overrides.js` exposes `window.LESSON_DELIVERY_OVERRIDES = { [chapterId]: { position: [x, y, z] } }`. Applied in `play.js`'s interactable spawn loop — when an override exists, the builder is called with the override `position` instead of `loc.position`. Editor mirrors edits into the map; Export Layout now downloads up to three files (`rooms.js`, `npc_overrides.js`, `lesson_delivery_overrides.js`) and renumbers the workflow steps based on what was changed.
- **Compound-builder children are now editable too.** New `play/world/compoundChildren.js` exposes `placeCompoundChild(scene, mesh, ownerId, childId, opts?)` — applies any matching `window.COMPOUND_OVERRIDES[ownerId][childId]` (pos + rotY), tags `mesh.userData` with `_isCompoundChild / _compoundOwner / _compoundChildId`, then `scene.add()`s. Every `scene.add()` call in `decorate_reception` (28), `decorate_library` (13), `reception_centerpiece` (1), `atrium` (11), and `elevator` (4) now routes through this helper with a stable string id (descriptive name for solo items, `prefix_${index}` inside loops). New `data/compound_overrides.js` holds the override map. Editor recognises `_isCompoundChild` in `findTaggedAncestor` / `tagKind` / `lookupEntry` / `syncDataEntryFromSelection` / `refreshPanel`; Export Layout serialises `compound_overrides.js` when any compound child has been moved. **Caveat:** ids are positional-by-convention — adding/removing items in the source files shifts the indexed ones (e.g. `ceiling_lamp_2` becomes `ceiling_lamp_1` if you remove the first lamp), orphaning existing overrides. Descriptive ids (`stapler`, `clock`, `chandelier`) are stable.
- **Fly mode in edit mode.** Inside `playerUpdate` (the per-frame movement block in `play.js`), the gravity + ground-snap branch is wrapped in `if (isRoomEditorActive())` → Space ascends, C descends at 5 m/s; Y is clamped to `[floorY − 0.2, floorY + 12]`; `velocityY` is held at 0 and `grounded` at false so the regular jump physics resume cleanly on exit. Use this to fly up and select ceiling items (chandelier, lamps, atrium walls).
- **Editor selection now requires double-tap.** Single tap is a no-op unless the tap lands on the currently-selected object (in which case it starts free-drag). Double-tap (within 400 ms + 30 px) commits selection; double-tap on empty space deselects. Avoids picking up random objects whenever the player taps to look around. Implemented in `_onCanvasPointerDown` in `roomsEditor.js`.
- **Camera-look suppressed while editor is dragging.** New export `isEditorDragging()` from `roomsEditor.js` is true while `_dragMode` (free-drag) OR `_transformControls.dragging` (gizmo). `cameraTouchMoveListener` and `mouseMoveListener` in `play.js` check it and skip yaw/pitch updates (and pinch zoom) while it's true; stored finger positions still update so deltas don't snap when the drag ends.
- **Ctrl/Cmd+C / Ctrl/Cmd+V in the editor.** Copies + pastes the currently-selected room item or NPC. Pastes land ~1 m offset on XZ so the duplicate doesn't z-fight; pasted item is auto-selected. NPC paste assigns a fresh id (`<orig>-copy<base36ts>`) so the duplicate doesn't share `NPC_OVERRIDES` with the source. Clipboard is in-memory only (cleared on exit edit mode). Interactables + compound children show a "can't copy" alert because they're baked into source files.
- **Collider AABBs now re-derived from `window.ROOMS` after every edit.** Old hardcoded furniture entries in `registerStaticColliders()` (Marcus desk, Aisha desk, Diana cabinets, couches, library bookshelves, reading tables, F2-4 office desks) were removed and replaced with a `aabbForRoomEntry()` pass over `window.ROOMS`. Walls + grandfather clock + library cart stay hardcoded (compound builder children, not in rooms data). New `rebuildColliders()` is exposed via `window.__playApi`; editor calls it after every drag-sync, resize-rebuild, Add Item, Paste, and Delete. Footprint per builder fn lives in `BUILDER_FOOTPRINTS` (desk/table/couch/filing_cabinet/bookshelf/water_cooler); per decoration id in `DECORATION_BLOCKERS`. rotY ±π/2 swaps axes via cos/sin projection.
- **Per-item collision toggle.** Rooms entries can carry `collide: true|false` to force collide-on or collide-off (overriding the type-default lookup above). Editor panel shows a "collide" checkbox for builder + decoration entries with a "(default: on/off)" / "(override)" suffix; toggling back to the default state drops the field to keep exports clean. Serialised by `stringifyEntry`. `_defaultBlocksByEntry()` in `roomsEditor.js` mirrors the play.js default lists — keep them in sync.
- **"💾 Save Permanently" now has three save paths (tried in order).** (1) `POST ./save.php` — the new PHP endpoint at the project root that writes allow-listed files to `data/`, authenticated by the admin passcode (gitignored admin_config.json since 2026-11-25) (stashed into `sessionStorage.ccq_admin_pass` by `app.js`'s admin-unlock prompt). Works in every browser, over plain HTTP, including the Synology Web Station deployment. (2) `window.showDirectoryPicker()` (File System Access API) for HTTPS/localhost Chrome/Edge — requires a secure context, so it's bypassed on the `http://192.168.70.10:8888` LAN URL even in Chrome. (3) Download-and-replace via `exportLayout()` — universal fallback. `save.php` hard-restricts writes: only POST, only allow-listed filenames (`rooms.js` + the three `*_overrides.js`), 1 MB ceiling per file, passcode-gated via `hash_equals`, basename'd to defend against path traversal.
- **Cache-bust step removed from the export workflow.** `index.html` now loads `data/*.js` via a small inline `document.write` loop using `?t=${Date.now()}` so every page load fetches fresh copies. Costs ~10 KB re-fetch per load; saves a manual cache-bump every export. Workflow is now: save (FSA writes directly, or download + manual replace) → reload.
- **Delete works for every selection kind.** Compound children + interactables now write `hidden: true` into their respective override map (`COMPOUND_OVERRIDES[owner][child].hidden`, `LESSON_DELIVERY_OVERRIDES[chapter].hidden`); `placeCompoundChild()` skips hidden children at build time, and the interactable spawn loop skips hidden chapter entries. Mesh is removed from the scene immediately so the editor reflects the change without a reload. Re-toggling the `hidden` flag (by manually editing the override file) brings the item back; future enhancement could add an "Unhide" panel.
- **Universal scale row in the editor panel.** Three inputs (sx/sy/sz) for every selection; persists into the matching override slot (`entry.scale` for rooms, `NPC_OVERRIDES[id].scale`, `LESSON_DELIVERY_OVERRIDES[chapter].scale`, `COMPOUND_OVERRIDES[owner][child].scale`). All four override serializers + `stringifyEntry` now emit `scale: [sx, sy, sz]`. Toggling back to `[1,1,1]` drops the field for clean exports. Applied at build time via `mesh.scale.set(...)` in: `spawnNPC` (NPC), interactable loop (LESSON_DELIVERY), `placeCompoundChild()` (compound child), `loadRoom()` in `roomsLoader.js` (room entries).

## Known unfinished / potential next asks

- **Compound-builder children (e.g. ceiling lamps from `decorate_reception`, atrium chandelier, signage built inside `buildAtrium`) are still NOT selectable.** They're added via internal `scene.add()` from compound functions, with no `_roomId / _roomEntryIndex` tagging. The user surfaced this as "I can't select the floating items" — likely the reception ceiling lamps. Options: (a) refactor `decorate_reception` to emit explicit data entries instead of one compound builder, (b) tag compound children with a back-ref to the compound entry + add a "compound child" selection mode that warns edits won't export, or (c) leave as-is and document. No decision yet.
- **Interactable position edits aren't yet exported.** Editing a phone's position mutates `LESSON_DELIVERY[chapterId].objectLocation.position` in-memory, but `exportLayout()` only serialises `window.ROOMS`. Next step: add a sibling export for LESSON_DELIVERY (or a combined "Export full scene" that writes both).
- The library catalog in `roomsEditor.js` doesn't list "CEO Portrait" as a Decoration template — so a deleted portrait can only come back via Export → paste → reload. If the user wants it spawnable from the library, add a `{ kind: 'ceo_portrait', label: 'CEO Portrait', ... }` entry to `LIBRARY_CATALOG` in `roomsEditor.js` that emits a `{ type: 'ceo_portrait', pos: [...] }` data entry.
- No room-creation UI yet (the editor only edits existing rooms). Adding a "New Room" flow would require: prompt for `id / name / floor`, push onto `window.ROOMS`, then loader needs to be re-run for that room.
- Touch path for the editor's free-drag is untested (the gizmo works; the click-and-hold free-drag pipeline may not have a touchstart equivalent — verify before claiming mobile editing works).
- The audit suite is regex-based (no AST parser), so it can miss subtle issues — treat green audit as necessary but not sufficient.

## Conventions the user has confirmed

- Keep the audit suite dependency-free.
- Don't add backwards-compat shims for removed code — delete it.
- Don't narrate; tight summaries only. End-of-turn = one or two sentences.
- Comments only when WHY is non-obvious. No reference to past commits / "added for X flow" in code comments — that belongs in commit messages.
- For UI/feature work, the user verifies in-browser themselves on `ds925-urlacher:8888`. You don't have access to that browser; report changes + cache-bust value so the user can hard-reload.
- The user prefers compound deploys: ship a feature + its docs + its cache-bust in one `nas-deploy` rather than a chain of micro-commits.

## Kedash Protocol — Phase 4 handoff (finale, uncommitted 2026-06-10)

Phase 4 (FIN-01…FIN-08, COPY-04, PROP-05, R-6) is implemented and uncommitted. Cache-bust generation: `?v=20260610e` (play.js, story_lines.js, story_scenes.js, style.css in index.html; same value on play.js's imports of floorM/titleCard/ceremonyManager/npcReactions/npcCasting).

**Trigger chain** (all flags in `ccq_story` via `Story.markSceneSeen`):
ch16-test passed → talking to Marcus plays `marcusDoor` (2 beats) → elevator's blank slot below F1 (present from day one, class `elev-floor-blank`) lights as gold `M` (`elev-floor-m`) → `requestFloorChange(5)` (1600 ms ride) → `loadFloor(5)` builds `play/world/floorM.js` `buildFloorM()` (loft; colliders re-pushed by `registerStaticColliders` via `floorMState`; `learnings_fragment_2` readable at `fragmentSpot`) → Maya NPC there (roster id `maya`, rig `maya` manifest entry → `western_female.glb`; bespoke `maya.glb` later = edit ONLY the manifest `file` field) → `mayaScene` (6 beats, §5.3 verbatim) → onComplete chains `_startFinaleChain()`: ride to F1, +2800 ms, spawn temp cast (`fin-elena`/`fin-rena`/`fin-maya`), `ceremony.startFinale()` (gold VP-of-AI flip, desynced claps ×9, `window.STORY_FINALE` bubble timeline, `setPortraitCelebration(true)` = live hearts + ♥-plaque) → onDone marks `finale` (tier T7) + `applyEpilogueState()` (Maya idles at reception, `newhire` NPC spawns, second child chair by Ines) → talking to the new arrival plays `epilogueArrival` → fade + `showTitleCard('THE KEDASH PROTOCOL')`.

**R-6**: in `start()`'s promotion block, `promotionFor === 'ch16' && !Story.sceneSeen('finale')` consumes `ccq_promotion_for` WITHOUT calling `maybeStartFromFlag()` — the scripted finale is the only VP-of-AI ceremony; other chapters unaffected.

**Other notables**: `floorForNpcDef()` routes Maya (M ↔ F1 post-finale) and respects explicit `def.floor`; `spawnNPCsForFloor` skips `epilogueOnly` defs pre-finale; `stop()` now also resets `loadedFloors`/`currentFloor` (latent re-entry bug fix); PROP-05 cable trays = `buildCableTrays()` in floorM.js, registered as rooms builder `cable_trays`, data entry appended to `office_floor4` in data/rooms.js; COPY-04 Act IV lines live in data/story_lines.js (Act IV block + ines T6/T7, new `aisha`/`maya` entries); finale/epilogue copy in data/story_scenes.js (`marcusDoor`/`mayaScene`/`epilogueArrival` + `window.STORY_FINALE`). All touched JS passes `node --check`; manifest.json parses.

**Fastest playtest path**: admin chapter-skip dropdown in the play-mode toolbar → complete ch16 → talk to Marcus (lobby IT bench) → elevator → M → Maya → ride down auto-plays ceremony → talk to New Arrival at the lobby doors.

## Kedash Protocol — Phase 5 + art pass (committed `8fcb02e`, 2026-06-10)

Phase 5 (final polish: PROP-07..13, AUDIO-01..04) shipped, plus a full art/scale
audit and a library rework driven by user mobile-playtest screenshots.
Current cache-bust generation: **`?v=20260610k`** on play.js in index.html.

**Phase 5 new modules** (all in `play/world/objectTypes/`): `wallDocument.js`
(team photos wall + EOTM corkboard), `seatsDashboard.js`, `tokenCounter.js`
(module-level count + `resetTokenCounter()` on floor-3 entry), `recMirror.js`.
Wired via `registerRoomBuilder` entries in play.js + data/rooms.js placements
(library team_photos; floor2 seats_dashboard; floor3 token_counter /
eotm_corkboard / rec_mirror). Audio (`play/audio/procedural.js`):
`playAnomalySting()` (fired by `sting: true` story lines — ines/aisha/elena T2),
`playFloorMChime()` (elevator → Floor M, music stops), `updateServerHum()`
(floor-4 NE proximity, lowered post-ch16). Portrait eye glint on promotion;
ceremony claps pinned to exactly 8 (`CLAP_COUNT` in npcReactions.js).

**Art-pass fixes** (root causes worth remembering):
- `makeDecoration()` uniform-scales by the MOST RESTRICTIVE axis of
  width/height/depth vs the GLB's natural bbox. The bookshelf GLB is
  ~0.63×2.0×0.85 m, so the old `depth: 0.45` target shrank shelves to ~1.06 m
  (waist height) — and the blank-spine anomaly rows (library.js, hardcoded at
  y=2.6) floated in mid-air. Fix: height-only scale `{ height: 2.6 }`.
  **Check natural GLB proportions before adding size targets** (GLBs are
  meshopt-quantized; parse accessor min/max × node scale).
- Library lesson NPCs were landing exactly on the 18-bookshelf grid
  (`floor1WestWingPositionForNPC`: library uses xOff ±3 = aisles, other
  west-wing rooms ±6). Elena now at [-18.8, -14.9] behind the new counter.
- Library checkout counter is now a bespoke procedural builder
  (`buildLibraryCounter` in play.js, rooms builder kind `library_counter`,
  at [-18.8, 0, -13.8]) — replaced the cloned reception_desk, which also sat
  inside the door swing (door leaf is 3.5 m, hinged x=-23.75, sweeps
  z -11..-14.5 into the library when open).
- liveAgents ambient workers had stale spawn/waypoints at the library's OLD
  pre-move location; now in the library's south reading band (z -16.5..-14.5).
- Double `loadRoom(library)` removed; FLOOR N + chapter signs grounded to the
  36 m office envelope (signs at ±13); Floor M portrait lean +0.12 / cable
  runs at -17.6.

**Known cosmetic debt (user hasn't asked yet)**: the library is dark — only
two lamps in the north lounge; shelf grid + south band have no light source.
Offered to add aisle lamps; no answer yet.

## NPC clothing-color variants (2026-06-11 session, IN PROGRESS / partially blocked)

Goal: per-NPC shirt recolors (mustard/purple/charcoal/teal/burgundy) on the 10
shared ethnicity rigs so reused models stop looking like clones.

- **Code wiring DONE** (`play/characters/gltfCharacter.js`): below the stature
  hash, a salted hash of `look._id` (+ `':shirt'`, `fin-` prefix stripped so
  ceremony stand-ins match their originals, `player` skipped) picks
  `hash % (textureVariants.length + 1)` — outcome 0 keeps the original baked
  atlas; otherwise the variant jpg is applied through the same cloned-material
  path as maya's `textureOverride` (which still wins when present).
  Cache-bust: gltfCharacter import in play.js + play.js tag in index.html →
  `?v=20260611b`. Harmless until the manifest gains `textureVariants`.
- **Generation BLOCKED**: the Bash safety classifier was down for the whole
  session — python could not be executed even once. The complete pipeline
  lives in `scripts/gen_clothing_variants.py` (extract baked atlas from each
  GLB, hue-select shirt pixels, luminance-preserving recolor, write
  `<rig>_v1..v4.jpg` q85, verify skin invariance, then auto-patch
  manifest.json `textureVariants`). Run:
  1. `python3 scripts/gen_clothing_variants.py inspect` — check each rig's
     detected shirt band; add per-rig `RIG_SHIRT` selector overrides for any
     rig whose auto-detect grabs the wrong band (white shirts need
     `{'white': True}`).
  2. `python3 scripts/gen_clothing_variants.py generate` — writes jpgs,
     verifies (skin-region diff must be jpg-noise only), and wires
     manifest.json automatically when ALL rigs verify.
  3. Hard-reload; NPCs on shared rigs get stable per-id shirt colors.
- `node --check` could NOT be run on gltfCharacter.js / play.js (classifier
  down) — visually reviewed only. Run it + `scripts/audit/run-all.sh` first
  thing next session. manifest.json was NOT modified yet (by design — refs to
  not-yet-existing jpgs would blank-texture every NPC on the live site).

## Character loading perf + stale-fallback fix (2026-06-12 session, UNCOMMITTED)

User reported (1) characters load too slowly and (2) blocky procedural NPCs
persist after assets finish loading. Audit + fix:

- **Audit finding (do NOT lose this)**: the 10 ethnicity rigs
  (`western_male.glb` etc.) are NOT compressed to project standard. The
  standard (hero/ines/linda/marcus/Idle) is gltfpack-style: meshopt +
  KHR_mesh_quantization + WebP textures → 0.3–1.5 MB each. The ethnicity
  rigs are raw Meshy exports: float32 positions, NO meshopt, NO
  quantization, one ~6.3–8 MB embedded PNG atlas each → 14.6–17.9 MB
  per rig, 184 MB total warm payload. Recompression with gltfpack
  (`gltfpack -i in.glb -o out.glb -cc -tc` or `-tj` WebP/jpeg textures)
  projected ~2–3 MB per rig (~25–35 MB total). NOT done (out of scope).
- **Root cause of stale fallback**: warmCache fired all 15 GLBs in
  parallel; on mobile/Tailscale the per-asset 60s timeout fired, cached
  a permanent null (late download was discarded), and `makeCharacter`'s
  sync `getResolved()` miss → procedural body forever (no upgrade pass).
- **assetLoader.js (`?v=20260612b`)**: `get()` now keeps the underlying
  load alive past the 60s timeout and adopts late arrivals
  (`_adoptLate` → resolved cache + `onAssetResolved(id)` hook); one
  retry on load error (`_loadWithRetry`); `warmCache(ids, onProgress,
  {concurrency})` is a worker-pool (no more 15 parallel 16 MB streams)
  and fires `onAssetResolved` per id; `_mergeOnce` guards duplicate
  extraAnimations merges across play sessions (loader is a singleton).
- **play.js (`?v=20260612b` in index.html)**: `_preloadGltfAssets` is
  two-phase — phase 1 blocks on hero/ines/linda/marcus (~5 MB, overlay),
  phase 2 streams maya + 10 ethnicity rigs (~165 MB) in the background
  at concurrency 3, NOT awaited. New `upgradeProceduralNpcs()` (below
  spawnNPC): on every `onAssetResolved`, respawns procedural spawnNPC
  products (roster / auto chapter / fin- stand-ins) via spawnNPC
  preserving live position/rotation/visibility, then
  `liveAgents.upgradeAmbients()` + `liveAgents.reindex()`. stop()
  detaches the loader hook.
- **liveAgents.js (`?v=20260612b`)**: new `reindex()` (refresh
  `named[id]` mesh refs after respawn) + `upgradeAmbients()` (in-place
  body swap for ambient agents using their stored `userData.look`).
- Expected UX now: loading overlay clears in seconds; background NPCs
  appear procedural briefly and pop to GLTF per rig as downloads land.
- Recommendations not implemented: recompress the 10 rigs with gltfpack
  (biggest win, ~85% smaller); player-mesh upgrade pass (player is
  phase-1 hero so only matters if hero itself times out); deleting the
  unused space-named original uploads (~140 MB on disk, never fetched).

## How to start

Begin by running `git log -10 --oneline` and `git status` to confirm the working tree matches what's described here, then wait for the user's next ask. If the working tree has changes you don't recognize, **don't discard them** — surface them to the user.

## 2026-12-16 — soundtrack pass ("the music gives headaches") — UNCOMMITTED until the owner says yes
- ccq-music-composer agent diagnosed it (dense arpeggio, lead at F#5–A5, violin canon clashing, unresolved
  'anomaly' track on 4 zones, 46 Hz throb in the T4+ ambience, dry sound). Options 1+2 done:
  - proceduralMusic.js: 32-bar form (melody / none / melody / bass-only breath), quarter-note left hand,
    lead an octave lower, one held cello note per bar (chord root, D3–B3) instead of the violin canon; cello samples = FluidR3_GM, CC BY 3.0, credited in ⚙; violin samples removed, generated room reverb,
    3.8 kHz high cut, softer synth violin fallback. `createPianoPlayer(ctx, dest, spec, { mode })`.
  - Music mode in ⚙: Calm (default; ~30 s of music then ~90 s of silence) / Full / Off — prefs.musicMode.
    Music default volume 0.22 → 0.15 (new players only).
  - zoneConfig: 'andante' (unresolved) only in zone 15 now; ambience beat pair removed (beat: 0).
- Open: the MusyngKite samples are CC BY-SA 3.0, not MIT — decide before selling (option 3 in the report).
- Linda v4 (relaxed hands) is committed (c6b06b2) and live on the NAS.

## 2026-12-17 (later) — hero v3: owner review fixes — DONE, posture PASS x4, UNCOMMITTED (awaiting owner OK)
Owner saw (in game): hoodie/weekend "beheaded" from behind, a "stain" at the weekend crotch, Original walk arms too
wide, the outfits' animations "very unnatural", and "walking with bent arms and spread fingers is very unnatural".
- Neck: `blender_head_swap.py` neck plug (skin-coloured capped cones + nape piece, `--plug`, `--nape`);
  `D:\AI\characters\hero\swap_all.sh` (weekend `--nape 0.02`). Checked from behind in game, all four.
- "Stain": the round spawn-point floor light seen between the legs. Not a model defect; nothing changed.
- Gait (research: walking keeps the arms nearly straight, bent arms are for running): the player now WALKS at
  1.8 m/s (play.js PLAYER_WALK_SPEED) and JOGS at 4.4 with Shift or the joystick near its rim (playerRunning());
  help line says "Shift to jog". Before: always the bent-arm jog at 4.4, sprint 8.8. Walk clip 1.8 m/s / 28 frames,
  arms nearly straight (`--walk-arm 20 --walk-elbow 8 --walk-elbow-fwd 14 --walk-arm-down 82`), feet 4 cm from
  the line (`--walk-foot-x 0.04`). Jog: palms in, loose fists, elbows 75-86 deg (`--run-hand-twist -50 --run-fist
  1.45 --run-elbow 75 --run-elbow-var 0.15`), feet `--run-foot-x 0.06`.
- Rigger fixes: `--toe-roll 0.23` (toes sank 37 mm at toe-off), soles skinned to the foot only (weekend boots
  were 50 % shin -> 32 mm sink at heel strike; now 0), more slimming (build_all.sh SLIM_*).
- Manifest: clipSpeeds walk 1.8; walkArmSpread may now be `{walk, run}` (gltfCharacter + posture --tune pick each);
  hero {6,2}, hoodie {10,4}, blazer {4,6}, weekend {8,2} (was 22/15/22/15 = "arms too wide"). New idlePoses.
- Checked in Chrome: walk + jog side films, front, back of the neck, all four outfits.

## 2026-12-17 — player hero v2 + 3 outfits — DONE, posture audit PASS, UNCOMMITTED (awaiting owner OK)
- Rigger (`D:\AI\tools\blender_autorig.py`): one-shot `Jump` clip (`--jump-arm-down`), `--run-arm`, a run rigged
  for any speed (`--run-speed --run-frames --run-stance --run-straight`), and slimming for bulky clothes
  (`--slim-sides --slim-arm --slim-thigh`). ccq export writes `<id>_jump.glb`. Docs: CHARACTER-PIPELINE.md
  ("head swap" section), LESSONS.md ("hero"), character-creation SKILL.md.
- Outfits: Gemini concepts -> TRELLIS -> `blender_head_swap.py` (the hero's own head on each body) -> rig -> export.
  `D:\AI\characters\hero\build_all.sh [run-arm] [only-id]` rebuilds all four with the final flags.
- Installed: hero, hero_hoodie, hero_blazer, hero_weekend (+_walk/_run/_jump). hero_idle.glb removed (git rm
  --cached; file in hero\backup). The 15 new GLBs are untracked: git add them by name.
- Manifest: idlePose, walkArmSpread (22/15/22/15), clipSpeeds {walk 1.6, run 4.4}, postureAudit true for all four.
- Game: customization.js HERO_OUTFITS + "Your outfit" picker (👤); play.js loads the pick on demand, keeps x/y/z.
  Speed matching: gltfCharacter `clipSpeeds` + setGroundSpeed (rate 0.5-1.6x); the player plays the clip nearest
  its speed -> normal 4.4 m/s = the jog at 1x (feet planted), sprint 8.8 = jog at 1.6x (slight slide). Rigs
  without clipSpeeds behave as before. Checked in Chrome (save_server.py locally; python -m http.server caches
  modules — use save_server.py for testing).

## 2026-12-17 (evening) — hero v4: natural jog + run-cycle playbook — DONE, audits PASS x4, UNCOMMITTED (awaiting owner OK)
Owner: "the running cycle is really not natural" → check every joint at every phase, make a playbook and an audit,
fix the hero. Then: "walking should have fingers a bit close and more straight when running".
- NEW `docs/run-cycle-playbook.md` (export-ignore): what a jog is, 16-phase table, every band with its source
  (Fukuchi 2017, Novacheck 1998, Yegian & Tucker 2019, duty-factor papers), how the jog is rigged, the fix loop.
- NEW `scripts/audit/gait.mjs` (in run-all): plays the run clip through gltfCharacter, 64 samples per stride,
  rows G.1 timing … G.8 fingers; checks manifest entries with `"gaitAudit": true` (the four hero outfits).
- Rigger (`D:\AI\tools\blender_autorig.py`, outside the repo): `--jog 1` builds the run joint by joint (3.0 m/s,
  22 frames, duty 0.30, ballistic flight, roll over the ball, Novacheck swing timing, arms with the opposite leg);
  open jog fingers `--jog-fist 0.8,0.75,0.65`, slightly closed walk fingers `--walk-fist 1.15`.
  Ball of the foot at 72 % of the shoe. (The "leg joints on the leg's centre line" fix from that evening is OFF:
  see 2026-12-18.)
- Game: `PLAYER_RUN_SPEED` 4.4 → 3.0 (an easy jog; matches the clip). Manifest: clipSpeeds.run 3.0, new idle poses,
  hero walkArmSpread 6, blazer {4,2}, gaitAudit true. Hoodie built with wider steps (baggy joggers rubbed).
- Before baseline: 24 gait failures (bounding, overstriding, crouched, pointed toes, arms out of phase).
- Then (owner): "palms should be facing each other … fingers too spread apart". gait.mjs G.9 checks palms, finger
  spread and thumb in idle/walk/jog. Rig: hand-roll sign bug fixed (one palm up, one down), --run-hand-twist -20,
  --finger-fan 7,0,-5,-9, --thumb-in 22, thumb curl 22/26/18, --jog-thumb 0.7.

## 2026-12-18 — hero v4 fixes after the owner's in-game check — UNCOMMITTED (awaiting owner OK)
Owner: "he does not even look human anymore", "loses 10cm of height whenever his foot touches the floor", "you made
him super skinny, even his ankles are like needles".
- Slimming flags removed (they took 10 cm / 33 % off chest, waist, hips) and the leg-line rig change turned off (it
  bowed the legs, opened the crotch, thinned the ankles). Body now within 4 % of the source. NEW
  `scripts/audit/proportions.mjs` compares any GLB's body thickness with a reference (not in run-all).
- Walk 1.8 → 1.4 m/s (`PLAYER_WALK_SPEED`, clipSpeeds.walk), heel rise from mid-stance, `--walk-back 0.08`, hips
  capped: bounce 16.5 → ~4.5 cm. gait.mjs G.10 checks it.
- Owner chose to keep the real body width and accept the arm/torso overlap at the armpit and chest side:
  posture.mjs `"armpitAllowance": 0.8` (upper arm into torso only, top 80 % of the upper arm).
- Outfits share the hero's skeleton: `--crotch 0.438 --leg-offset 0.0702,0.0418,0.0709 --ankle-heel -0.0081`
  (their knees/ankles had been 5-15 cm in front of the real ones); blazer `--jog-knee-swing 110` (long shoes). Rest
  lean and gait.mjs hips/trunk measured from the hip joints (the hoodie had jogged 24° hunched). All four gait PASS.
- Linda and the other NPCs were rigged with the old rigger: re-rig one at a time only when the owner asks.

- save_server.py: .glb/.gltf now `no-cache` (revalidate) instead of a day's cache: the owner kept seeing yesterday's hero after rebuilds, and NAS players would see old models with the new manifest for up to a day after a deploy.
- Later 2026-12-18 (owner: head level while walking, no gap between middle and ring finger, "actually run",
  new run from their Gemini frames): walk `--walk-hip-cap -0.022` (blazer -0.032, weekend -0.030) → 2.3-3.0 cm;
  gait.mjs G.10 band now 1-3 cm. Fingers: rigger fits each finger bone to the modelled finger (`--finger-align`,
  default on; the meshes hold the fingers splayed and even-spaced bones sat in the gaps) and cancels the splay;
  gait.mjs G.9 checks neighbouring-finger gaps. Run: `--run-ref D:/AI/characters/_reference/run_cycle_gemini/frames.json`
  (= docs/motion-refs/hero-run-gemini.json, angles read off the 13 Gemini frames) at 4.5 m/s, 18 frames, duty 0.27,
  loose fists; `PLAYER_RUN_SPEED` 4.5, clipSpeeds.run 4.5, "Shift to run". gait.mjs: running bands for clips ≥ 4 m/s
  and `--ref` (frame-by-frame vs the drawing: thigh 5°, arm 7°, elbow 4-7°). The 3.0 m/s jog is saved in
  D:/AI/characters/hero/jog_saved (GLBs + flags). Owner: if the Gemini-frames route works, add it to the playbook.
- 2026-12-19: save_server.py listen backlog 5 → 128 (+ daemon threads). On Windows a full backlog refuses connections, so
  phones on `tailscale serve` (https://desktop-jupsg3q.tailc5f77d.ts.net:8932/ → 127.0.0.1:8932) got 502s on play.js.

## 2026-12-19 — rig-service comparison (Mixamo, Meshy free) — TEST ONLY, UNCOMMITTED
Owner: "try a service that specializes in rigging and animating, like Meshy … experiment all options".
- Meshy API refuses task creation on the free plan (`plan_upgrade_required`); the meshy.ai WEBSITE still rigs for
  free, but free uploads must be CC BY 4.0 (owner accepted that for this test: "worst case I can create a new hero").
- Done in Chrome (Claude in Chrome lives in Chrome "Profile 1"): Mixamo auto-rig (markers by hand, 65-bone skeleton
  with fingers) + Walking/Running In Place; Meshy free rig (1.75 m) + its Walking/Running.
- Files: `D:\AI\characters\hero\rig_services\` — `prep_service_rig.py` (FBX → .blend for blender_ccq_export: strips
  mixamorig:, cm→m, drops Meshy's object-level keys, measures clip speed from the planted foot), `compare_sheet.py`
  (side-view sheet), `compare_walk_run.png`.
- In game as outfits "Test: Mixamo" / "Test: Meshy free" (manifest `hero_mixamo` / `hero_meshy`, customization.js).
  REMOVE both (manifest, customization.js, the 6 GLBs) after the verdict; Meshy-free output must never ship.
- Audits: current hero PASS; Mixamo posture 12 FAIL / gait 33 FAIL; Meshy posture 19 / gait 57 FAIL (part of
  Meshy's gait failures look like the audit misreading its bone axes: pelvis "180°").
- AccuRig: owner to install and run (desktop app); not done.
- VERDICT 2026-12-19: owner prefers Mixamo. Meshy test removed from the game (manifest, customization.js, 3 GLBs);
  the Meshy CC-BY files stay only in D:\AI\characters\hero\rig_services\meshy_free\ and must never ship.
  "Test: Mixamo" outfit stays until Mixamo motion is made release-ready (fingers straight, idle = T-pose rest,
  forearm into torso in walk, hips bob 0.076 m).

## 2026-12-19 — Mixamo motion on OUR hero skeleton (owner: "try option 1, be ready to revert") — UNCOMMITTED
- REVERT: `D:\AI\characters\hero\backup_before_mixamo_1250\` holds all 20 hero*.glb + manifest.json from before.
  Copy them back into play/assets/characters/ (and restore the four hero entries' clipSpeeds/idlePose/walkArmSpread).
- Tool: `D:\AI\characters\hero\rig_services\retarget\retarget_mixamo.py` (blender -b <our rigged .blend> -P … --
  <mixamo prepped .blend> <out.blend> bob=0.4). Per bone, world-space rotation delta from Mixamo's rest onto ours;
  hips travel x0.92 (hip-joint height ratio); ankles follow Mixamo's ankle path (stride scaled, height kept) with
  2-bone leg IK (our thigh is shorter, shin longer: plain FK made the run float 5 cm); walk hips flattened toward the
  lowest point (bob 0.4 -> 2.8 cm); mesh sole kept above the floor (our foot is ~4 cm longer than Mixamo's: toes went
  8 cm under at push-off); our fingers/twist bones kept from the old clips. Then blender_ccq_export as usual.
- Installed: hero, hero_hoodie, hero_blazer, hero_weekend _walk/_run GLBs; clipSpeeds walk 1.51 / run 4.04 (all four).
- Hero: idlePose forearm/hand x 0.09/0.07 and walkArmSpread {walk:10, run:12} (posture --tune): posture PASS.
  The game's idle arm pose is averaged from the WALK clip, so a new walk changes the idle (Mixamo palms turn back ->
  hands into thighs until re-tuned). Outfits: tuning in progress.
- Gait audit: 18 FAIL on hero, mostly Mixamo's style (shoulder rotation 29°, trunk lean 14°, L/R asymmetry of
  mocap, palms back in the walk, fists in the run). Before/after sheet: rig_services/retarget/before_after.png.
- Meshy test removed (verdict: Mixamo); "Test: Mixamo" outfit (hero_mixamo) still listed: remove before release.
- SAME DAY, REVERTED: owner prefers the untouched Mixamo test motion over the retarget onto our skeleton ("I prefer
  the motion from mixamo test, let's use that instead"). All four outfits' walk/run GLBs + manifest entries restored
  from the backup. Next: hero on Mixamo's own rig needs a jump clip (the game shows bind = T-pose for a missing
  one-shot) and each outfit needs its own Mixamo auto-rig upload. Waiting for the owner's go-ahead.

## 2026-12-19 (later) — hero + 3 outfits now on MIXAMO's own rigs and clips — UNCOMMITTED
- Owner approved uploading hoodie/blazer/weekend to Mixamo and downloading the clips. Each outfit was auto-rigged
  by Mixamo (markers by hand, zoom checks sent); clips = Mixamo "Walking" (31 fr), "Running" (21 fr, the one
  without Style/Speed sliders), "Jump" (29 fr), all In Place, FBX with skin, 30 fps.
- Files: rig_services/outfits/<o>/{walk,run,jump}.fbx, hero_mixamo_{walk,run,jump}.fbx; build per id:
  prep_service_rig.py (now takes an optional 4th arg = jump FBX) -> fix_jump.py (airborne frames only, stretched to
  the game's 0.72 s air time, hips held at standing height, pose reset to rest before saving) -> blender_ccq_export.
  Outputs in rig_services/final/ccq, installed into play/assets/characters (hero*.glb, 16 files).
- Finger bones Mixamo found: hero 5 fingers (65 bones), blazer/weekend thumb+index+middle (49), hoodie index only (33).
- Manifest: clipSpeeds hero 1.70/4.43, hoodie 1.70/4.39, blazer 1.65/4.33, weekend 1.66/4.31; walkArmSpread
  hero 2/0, hoodie 12/10, blazer 4/2, weekend 8/8; new idlePose for hoodie and weekend (posture --tune).
- Posture audit: hero clean except fingers (straight, Mixamo's); outfits: elbow touches the jacket standing,
  shins brush for one run frame (frame 3), weekend arm hang 26° (want ≤ 24). Fingers straight on all (owner liked
  the Mixamo test as is).
- hero.glb is 7.5 MB (uploaded the 158k-tri bind mesh); outfits ~2.8 MB. Option: redo the hero from hero_tpose_lo.fbx.
- "Test: Mixamo" outfit (hero_mixamo) is now redundant: remove before release.
- Grab helper: rig_services/grab.sh only moves .fbx downloaded in the last 3 min (Downloads holds the owner's own
  older Walking.fbx etc. — never move those).
- Owner 2026-12-19: removed "Test: Mixamo" (manifest entry, customization.js line, 3 GLBs); keep the 7.5 MB hero.
- Jump fix (owner: "when the hero jumps he is in T pose"): Mixamo's Jump raises the arms to horizontal and above
  at landing, and the game holds the clip's last frame until touch-down. fix_jump.py now keeps each upper arm
  >= 50 deg below horizontal (swung straight toward down). All four rebuilt; jump fusing clean.
  Front-view check: rig_services/final/jump_front.png (compare_sheet.py: SHEET_CLIPS=jump SHEET_FRONT=1).


## 2026-12-19 (evening) — phone run+jump fix; heroine concepts — UNCOMMITTED
- Phone: jumping while holding the joystick did nothing (mobile browsers send no `click` while another finger is
  down). play.js: jump button now fires on `touchstart` (preventDefault, click kept for mouse); the joystick follows
  only its own finger (touch identifier) instead of `e.touches[0]`. Tested with two CDP touch points (scratchpad
  touchjump.mjs): run at the rim + tap jump -> 1.1 m jump, keeps running.
- Heroine (female player character, owner request): Gemini concepts from hero_front.png in one chat ("Female
  Character Generation"), saved to D:\AI\characters\heroine\concepts\heroine_{base,hoodie,blazer,weekend}.jpeg
  (+ sheet.jpg). Ponytail above the shoulders on purpose (no loose hair on shoulders/arms for rigging).
  Awaiting owner OK on the concepts. Plan: TRELLIS (image_to_3d.py --faces 60000 --texture 2048) -> head swap of the
  base heroine's head onto the outfits -> Mixamo rigs + Walking/Running/Jump (same clips as the hero) ->
  prep_service_rig.py / fix_jump.py / CCQ export as heroine, heroine_hoodie, heroine_blazer, heroine_weekend ->
  manifest + a character choice in customization.js.
- Owner: v1 "too similar to the male character" -> v2 in a NEW Gemini chat ("3D Character Generation"), hero picture
  as style reference only: copper-red high bun, green eyes, freckles, heart-shaped face. Outfits: base (rust knit
  top, black high-waisted jeans, white sneakers, tan crossbody bag), smart (blush-pink blazer, camisole, charcoal
  knee-length pencil skirt, nude block heels), casual (cropped lilac cardigan, mom jeans, glasses), weekend (black
  biker jacket, Breton top, leggings, tan ankle boots). Files: D:\AI\characters\heroine\concepts_v2\ (+ sheet.jpg);
  v1 kept in concepts\. Chrome stopped Gemini downloads after the first (multiple-downloads block): saving via
  Gemini's Copy + PowerShell Clipboard.GetImage() works. Awaiting owner OK + Mixamo upload approval.
- OWNER DECISION (2026-12-19): no outfit picker. The player chooses Hero or Heroine ONCE when starting the game
  (never changeable), and the look follows the level, forward only (no going back): 5 looks, one per 2 levels.
  Ladder (D:\AI\characters\heroine\ladder.jpg):
  Lv1-2 very casual: hero_hoodie | heroine casual (lilac cardigan, mom jeans, glasses)
  Lv3-4 casual:      hero_weekend | heroine weekend (biker jacket, Breton, leggings)
  Lv5-6 smart casual: hero (polo+backpack) | heroine base (rust knit, black jeans, crossbody bag)
  Lv7-8 business casual: hero_blazer | heroine smart (pink blazer, pencil skirt)
  Lv9-10 very smart: NEW hero exec (charcoal 3-piece, burgundy tie; D:\AI\characters\hero\concepts\outfit_exec.png)
                     | NEW heroine exec (navy trouser suit; concepts_v2\heroine_exec.png)
  To build: hero exec + 5 heroine models (TRELLIS -> head swap -> Mixamo -> CCQ). Mixamo upload not yet approved.
  Gemini: free tier refused a 5th image in one chat ("no tool calls remaining") -> new chat with the base picture.

## 2026-12-19 (night) — forward jump, backward walk/run/jump — WEEKEND ONLY so far, UNCOMMITTED
Owner: the jump in use was a backward running jump; use Mixamo "Jump" (Forward Running Jump) normally and the old
one only when jumping while going backward; walking backward "moonwalks" -> backward walk clip, or turn around.
- Mixamo clips (In Place, 30 fps, with skin): "Walking Backwards" (Male Walk Backwards, 46 fr, 0.51 m/s),
  "Running Backward" (Backwards Running, 20 fr, 2.89 m/s), "Jump" (Forward Running Jump, 31 fr). Female versions
  exist (Female Walk Backwards, Female Run Backward, Female Forward Running Jump) for the heroine.
- prep_service_rig.py: extra clips `WalkBack=… RunBack=… JumpBack=…`; fix_jump.py `-- <action>` and the jump = the
  longest airborne stretch (a running jump's strides fly too). blender_ccq_export.py writes _walkback/_runback/
  _jumpback.glb when present (backups *.bak-backclips).
- Weekend rebuilt: prep (walk run jump_fwd JumpBack=jump.fbx WalkBack= RunBack=) -> fix_jump Jump, fix_jump JumpBack
  -> export. Installed + manifest (clipSpeeds walk_back/run_back, 3 more extraAnimations). Old files in
  rig_services/final/bak_before_back.
- Game: gltfCharacter walk_back/run_back/jump_back (forward semantics skip names containing "back");
  play.js backs up at 0.8 / 2.9 m/s facing away from the movement, jump_back only when the jump started while
  backing up (userData.jumpBack); rigs without backward clips turn around on S (camera follow paused).
  Tested (scratchpad backtest.mjs): S walk_back@1.57, S+Space jump_back, S+Shift run_back, W+Space / idle jump.
- TODO after owner OK on the weekend clips: hero, hoodie, blazer (Mixamo: upload each rigged walk.fbx, download the
  3 clips), then the 6 new models (hero exec suit + 5 heroine looks; owner approved the uploads).
- 2026-12-19: backward clips done for ALL FOUR looks (hero, hoodie, blazer, weekend): Mixamo accepted the already
  rigged walk.fbx re-uploaded (no markers). rig_services/build_back.sh <id> <clipdir> rebuilds one look.
  In-game test for all four: S walk_back, S+Space jump_back, S+Shift run_back, W+Space / idle jump.
- gait.mjs: no crash on rigs missing finger bones (hoodie has index only) -> the palm check is skipped there.
- RELEASE (owner 2026-12-19, option 1): committed with the audit RED on purpose: 62 findings, all on the four Mixamo
  player rigs: straight fingers (Mixamo's, breaks the relaxed-hands rule), gait bands (Mixamo's walk/run vs our
  biomechanics bands), elbow-jacket gap (hoodie, weekend), weekend arm hang 26°, one-frame fusing in runs and in the
  blazer's walk_back/run_back. Accepted known issues; the checks stay on so they remain visible.

## 2026-12-19 (night) — 6 level looks STOPPED: no TRELLIS for characters (owner rule)
- Owner: "only use Gemini for characters design, not TRELLIS which gives horrible characters" (TRELLIS ok for furniture).
- Stopped mid-way. Made but NOT to ship: TRELLIS meshes of the hero exec suit + 5 heroine looks
  (D:\AI\characters\heroine\models\*, D:\AI\characters\hero\outfit_exec\), a plane head swap tool
  (D:\AI\characters\heroine\tools\plane_swap.py), Mixamo rigs of hero_exec (built: rig_services/final/ccq/hero_exec*)
  and heroine_base (run.fbx only). Nothing installed in the game, nothing committed.
- Open question for the owner: how a Gemini concept becomes the 3D model without TRELLIS.
- ANSWERED 2026-12-20: Gemini concept -> **Tripo Studio** (online, Pro monthly, owner's choice: "Tripo is the best
  one"). Local options tried and parked: TripoSG (shape only) + MV-Adapter painting (faces blurry, glasses beige).

## 2026-12-21 — Heroine (casual) in the game + Hero/Heroine choice + look follows the level
- **Owner decisions in force:** no outfit picker; the player picks Hero or Heroine ONCE (welcome window, saved as
  `progress.playerCharacter`, older saves are asked once); the look follows the level, forward only, 5 looks
  (levels 1-2, 3-4, 5-6, 7-8, 9-10). `play/characters/lookLadder.js` holds the ladder:
  hero = hero_hoodie, hero_weekend, hero, hero_blazer, hero_exec; heroine = heroine_casual, heroine_weekend,
  heroine_base, heroine_smart, heroine_exec. A look not installed falls back to the nearest earlier one (then later).
  Installed today: the 4 hero looks + heroine_casual -> hero levels 9-10 wear the blazer, the heroine wears casual
  at every level until her other looks exist. Level-up (`PlayAudio.levelUp`) calls `Play.refreshPlayerRig()`,
  which swaps the rig in place when the look changed. The 👤 button/panel is no longer mounted
  (customization.js stays for playerLook's face presets). Portraits for the choice cards:
  play/assets/characters/portraits/{hero,heroine}.jpg (renders of hero_hoodie and heroine_casual).
- **Heroine casual pipeline:** Gemini turnaround (front / side facing LEFT / back) -> Tripo Studio H3.5 multi-view
  (cube icon; Left slot = the picture facing left, Right = its mirror, else a 2nd face grows on the back of the
  head) -> GLB 4K (D:\AI\characters\heroine\tripo\casual_raw2.glb, 5 M faces) -> decimate_keep_tex.py 60k faces /
  2048 tex -> to_mixamo_fbx.py (1.65 m) -> Mixamo auto-rig (markers by hand) -> clips: Walking, Running (21 fr,
  no sliders), Jump = Forward Running Jump **female** version, Backward Running Jump (jump_back), **Female Walk
  Backwards** (1.24 m/s) and **Female Run Backward** (2.99 m/s) -> `build_back.sh heroine_casual_f
  outfits/heroine_casual/female` -> **finger keys stripped** (D:\AI\characters\heroine\tools\strip_fingers.py; Mixamo's finger bones
  crumpled Tripo's joined fingers during the walk; now the hand keeps its modelled shape) -> CCQ export -> installed
  as heroine_casual*.glb. The male-clip build (heroine_casual) and the with-fingers blend are kept in rig_services/final.
- **Audits (heroine_casual):** posture 25 FAIL, gait 40 FAIL, all in the accepted Mixamo categories: straight /
  slightly fanned fingers (Tripo's open hand), gait bands, arm hang 26.1° (weekend has 26°), elbow gap, and fusing in
  jump / jump_back (hand into shin up to 38 mm for a frame or two). In-game test (headless): look per level for both
  characters, level-up swap, walk/run/jump forward and backward, welcome choice saved.
- Next: the other 4 heroine looks via Tripo, one at a time (owner confirms each); hero exec (Gemini design + Tripo).

## 2026-12-21 (later) — Heroine: all five looks installed
- **heroine_weekend, heroine_base, heroine_smart, heroine_exec** added the same way as casual (owner: "Have you
  created her with all outfits yet? If not proceed now"). The look now changes at every level band for her:
  casual (1-2), weekend (3-4), base (5-6), smart (7-8), exec (9-10). The hero still lacks hero_exec (levels 9-10 wear the blazer).
- **Repeatable steps** (per look `<l>`): upload pictures `D:\AI\characters\hero\rig_services\heroine\v3\views\tp_<l>_{front,side,left,back}.jpg`
  (Tripo slots Front / Left=side / Right=left (mirror) / Back) -> export GLB 4K as `heroine_<l>_tripo` ->
  copy to `D:\AI\characters\heroine\tripo\<l>_raw.glb` -> `bash D:\AI\characters\heroine\tools\tripo_to_mixamo.sh <l>`
  (writes `<l>_chk_*.png` and `rig_services\upload_new\heroine_<l>.fbx`) -> Mixamo upload, markers, the 6 clips into
  `rig_services\outfits\heroine_<l>\{walk,run,jump,jump_fwd,walk_back,run_back}.fbx` (Mixamo searches:
  "walking" card 1 of row 2; "running" card 1 of row 2, 21-22 fr, no sliders; "walk backwards" card 1 = Female Walk
  Backwards; "run backward" card 2 = Female Run Backward; "jump" card 1 = Backward Running Jump (-> jump.fbx = jump_back)
  and "Female Forward Running Jump" (-> jump_fwd.fbx); tick In Place each time) ->
  `bash rig_services\heroine_build.sh <l>` (build, strip finger keys, CCQ export, install 7 GLBs) -> manifest entry
  (scratchpad add_look.py pattern: copy of heroine_casual's entry, clipSpeeds from the build's PREP lines) ->
  `posture.mjs --tune heroine_<l>` -> idlePose / walkArmSpread into that entry.
- **Checks:** shape renders of each Tripo model (one face, bun at the back, slim), Mixamo previews clean, walk/run
  side + front sheets and walk hand close-ups (hands whole, no crumpling), headless in-game test: XP 0/1500/4000/8000/13000
  -> casual/weekend/base/smart/exec, level-up swap casual -> weekend, all six motions per look. Posture/gait audit
  rows FAIL in the same accepted Mixamo categories as heroine_casual (see the full-audit numbers in the commit message).
- Tripo credits after the four generations: 2710. Next: hero exec (Gemini design + Tripo + Mixamo).

## 2026-12-21 (evening) — Hero exec look (Gemini + Tripo + Mixamo); the level ladder is complete
- Gemini (new chat "Character Turnaround Sheet"): uploaded D:\AI\characters\hero\concepts\outfit_exec.png (copy in
  rig_services\upload_new\hero_exec_concept.png) with the 3-view prompt; Gemini first drew an A-pose, then a T-pose
  whose side view had the arm hanging down. Asked again: "fix only the middle side view ... arm raised horizontally,
  pointing toward the viewer". That sheet is rig_services\hero_exec_views\hero_exec_sheet.jpeg -> split_sheet.py ->
  tp_exec_{front,side,left,back}.jpg.
- Tripo H3.5 (same settings) -> heroine\tripo\hero_exec_raw.glb -> 60k -> to_mixamo_fbx.py **--height 1.71** (the hero
  is 2.75/2.65 of the heroine in the game files) -> Mixamo. Male clips as for the other hero looks: Walking, Running,
  "Forward Running Jump" (jump_fwd), "Backward Running Jump" (jump), **Male Walk Backwards** (46 fr; its In Place box
  sits lower, at y 465) and **Backwards Running** (20 fr) -> rig_services\outfits\hero_exec_tripo -> build_back.sh
  hero_exec, finger keys stripped, CCQ export. The old TRELLIS hero_exec build is in final\old_trellis_hero_exec.
- Manifest entry after hero_weekend. In-game test: hero XP 0 hoodie, 8000 blazer, 10000 and 13000 exec, level-up
  blazer -> exec, six motions. Tripo credits: 2640.
- **Redone the same day (owner: "the render from gemini has changed the hero's body proportions").** The first suit was
  drawn from the concept picture, so Gemini made a shorter, narrower man with a bigger head and another face. Fix that
  worked: render the IN-GAME hero (hero_blazer.glb) front/side/back on white (scratchpad turn3.py, crop to the figures),
  give that render to Gemini with "Edit this image ... change ONLY his clothes ... keep the same pose, body size and
  proportions, head, face, skin, hair, positions and scale" -> rig_services\hero_exec_v2\sheet_v2.jpeg -> Tripo
  (heroine\tripo\hero_exec2_raw.glb) -> 1.71 m -> Mixamo -> outfits\hero_exec2_tripo -> build as above. proportions.mjs
  vs hero_blazer: head/neck/arms within 8 %, only the trousers slimmer (tailored suit). **Use this "edit a render of the
  game model" route for any new look of an existing character.** First Tripo suit kept in final\old_tripo_exec_v1.
  clipSpeeds walk 1.55, run 4.05, walk_back 0.48, run_back 2.69. Tripo credits now 2570. Audit 213 findings, all
  posture/gait rows in the accepted categories (hero_exec posture 19, gait 31).

## 2026-12-25 — nine-theme soundtrack (beta, UNCOMMITTED; nobody has listened to it yet)
- `play/audio/themes.js` = the score as text (9 pieces, 216-240 s each, own key/tempo/chords/tunes) + `composeBar()`, pure, runs in
  Node. `proceduralMusic.js` = synth voices + one-theme player. `musicDirector.js` = place, turns, saved position
  (localStorage `ccq_music_pos`), Calm/Full/Off, cross-fades. `zoneConfig.musicRotation` = place → themes.
- `musicPlaceNow()` in play.js is polled at 1 Hz in update(); update() stands still during a conversation, so the ending calls
  `audio.musicPlace('finale')` itself. Voice lines duck the music (`AudioManager.duckForVoice`, called in voice.js).
- `USE_SAMPLED_PIANO` in proceduralMusic.js: false drops the CC BY-SA piano (synth electric piano plays its notes). Owner to decide.
- Checks and WAV previews: `D:\AI\game\beta\audio\fix-music\` (score.mjs, game.mjs, finale.mjs, wav\).
