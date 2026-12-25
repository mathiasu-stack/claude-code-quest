# Beta: what changed and why

**Merged into `main` on 2026-12-25.** The text below was written while this was a separate trial copy.

This branch (`beta`, folder `claude-code-quest-beta`, served on port 8950) is a trial copy of the game. A harsh
critic reviews one aspect per cycle; the fixes that followed are listed here, newest cycle last. The main game
(branch `main`, port 8932) is not touched. Full reviews: `D:\AI\game\beta\cycle-NN\review.md`.

## Cycle 1: visual design and graphics (critic's score 4/10, 25 issues)
Review and issue list: `D:\AI\game\beta\cycle-01\`. Proof pictures: `cycle-01\fix\<crowd|camera|world|ui>\`.

- **People**: every shared-body colleague has an outfit, hair colour and height of their own (`play/characters/crowdLooks.js`);
  lesson colleagues stand at furniture, 2.5 m apart, instead of parade rows (`engine/layout.js`); walkers avoid
  each other; name tags only nearby and in sight, at a steady size.
- **Camera and staging**: over-the-shoulder dialogue camera (`play/ui/dialogueCamera.js`); staged ending with a
  gathered crowd, light cone, confetti and one line at a time (`play/ceremony/finale.js`); standing jump is a hop;
  first-time tips one at a time; sharper picture on phones (pixel ratio up to 2, stepping down when slow).
- **Rooms**: terrazzo lobby with a compass medallion, seating ring and directory; floors 2 to 4 each with their own
  palette, centrepiece, hanging room signs and floor colour lines; panelled library door; furnished secret room;
  painted city behind the windows; one gold serif wordmark; contact shadows on High graphics.
- **Interface**: one navy-and-gold skin (`ui/skin.css`) and one drawn icon set (`ui/icons.js`) across HUD, dialogue,
  menus, garden, lessons, tests and dashboard; new title screen with the painted cast; reworked dashboard.
- **Not done**: own models for Arno and Tania (need Tripo credits; they are tinted to match their portraits for
  now); Marcus's stance (his model fails the posture check); Linda's dark, orange texture; lobby east windows.
- **Decisions you can reverse**: floor palettes and centrepieces; the finale is clicked through line by line;
  sideways phones drop the painted portrait in dialogue; points breakdown removed from chapter cards.

## Cycle 2: fun, quests, rewards, pacing (critic's score 4/10, 25 issues)
Review and issue list: `D:\AI\game\beta\cycle-02\`. Proof: `cycle-02\fix\<rules|rewards|writing|roomplay>\`.

- **Something to do in every room**: 16 hands-on stations (chapters 1 to 15 and the capstone), three or four
  steps each, judged by the existing practice checker; the room reacts and remembers (`play/world/stations*.js`).
- **Honest test results**: a pasted answer is "self-reported": it unlocks the next chapter, pays 60 %, shows a
  dashed Playbook piece and is never called a real run; a verified run upgrades it. Waits after failed pastes.
  The quiz route also pays 60 %.
- **Exploits closed**: lobby computer and library book no longer hand out later lessons; lesson questions cannot be
  guessed for free; story scenes cannot be skipped by holding Enter.
- **Progression**: about one title every two chapters; promotions earned inside a lesson get their moment; story
  scenes and optional goals show on a second compass arrow.
- **Rewards**: a desk of your own in the lobby showing what you bought, 20 items worth 15,000 PP; Prompt Garden
  opens three jobs at once and pays 50 PP; case-file counter and reward for the nine documents; streak trophies
  replaced by ones for things the player chooses to do.
- **Chapter 16 is optional**: the final chapter opens after chapter 15; chapter 16 gives a ", Remote Ops" title
  suffix, a trophy and moonflowers.
- **Writing**: 75 teachers and assessors each have their own greeting, 16 hand-off variants, plain "Chapter n"
  headings; full list in `cycle-02\fix\writing\lines.md`. 159 new voice recordings.
- **Not done**: splitting the hands-on tests into check-ins with the assessor.

## Cycle 3: storyline and plot (25 issues, 16 plot holes)
Review, issue list and beat map: `D:\AI\game\beta\cycle-03\`. The whole story in play order:
`cycle-03\fix\lead\script.md`. Decisions: `cycle-03\fix\decisions.md`. Old and new lines: `cycle-03\fix\editor\changes.md`.

- **A staged scene at the end of every chapter**, with a named character, tied to what the chapter taught and shown
  on the compass. New opening. Maya and Ines meet on screen.
- **Choices are remembered and quoted back**; the final offer can be refused, with a full ending of its own, and a
  "no" can later become a "yes". After a "no", eleven people have their own lines.
- **The ending fits the game as it is**: 17 chapters, the capstone on the player's own computer, chapter 16
  optional, separate lines for quiz-only players.
- **Logic**: one consistent account of who the teachers are, six named predecessors planted as clues from chapter 1
  (four new readable documents), twists no longer announced early, the hero's replies answer what was said, Marcus
  has lines of his own throughout. The secret room's cards and screens match the story.
- **Voices**: pack rebuilt locally (891 files, 32 MB). Ten rarely heard lines have no recording.
- **Decisions you can reverse**: seven real staff, teachers are real contract trainers, walkers are actors; Maya
  sends the empty elevator down daily at half past three; the job offered is "the second chair" with the right to
  say no; the six letters are posted and the Program ends either way; the player uses their own login.
- **Not done**: reports placed in their lesson rooms with teacher reactions; new clothes for Maya (needs a model).
- **Not tested**: one unbroken playthrough from chapter 1 to the end; how the recordings sound.

## Cycle 4: performance (23 issues)
Review, numbers and fix reports: `D:\AI\game\beta\cycle-04\`. Measured on this PC with CPU throttling as a stand-in
for weaker machines; no real phone or laptop was used.

- **Characters**: every model has a light copy (8,000 to 12,000 triangles instead of 46,000 to 158,000) and a far
  copy; triangles per frame on High fell by about 80 %, draw calls from about 900 to about 195 per floor; only people
  within 7 m cast sun shadows; people on other floors are not animated.
- **Loading**: the title page paints in about 1 s on a slow phone connection (was 11 s) and no longer loads the 3D
  engine; the office is walkable in about 2.5 s on this PC (was 7.5 s); the server compresses files and answers
  "unchanged" for cached ones.
- **Hitches**: arriving on a floor no longer freezes (2 to 3 s before, under 0.1 s now); opening a conversation
  takes 5 to 20 ms (was about 0.4 s); floors unload 12 s after you leave them.
- **Automatic downgrade** now judges real frame times, tells the player once and offers Undo.
- **Not met**: shipped size went UP (about 121 MB, was 107); repeat visits still make hundreds of small requests;
  Low graphics is still about 1 to 1.6 million triangles per frame; a very slow graphics card recovers only a little.
- **Decisions you can reverse**: glass is clearer and less blurry; Low switches off small lamps; when even Low is
  too slow the picture is drawn at 0.7 resolution.
- **Please check once**: the room editor (it needs your passcode) after still objects were merged.

## Cycle 5: controls, phone, usability, accessibility (24 issues)
Review and fix reports: `D:\AI\game\beta\cycle-05\`. Touch emulation only; no real phone, screen reader or Safari.

- **Phone**: full-screen settings with large controls; tap targets at least 44 px; no text under 14 px; the camera
  can no longer get stuck pointing at the floor (limit, ease-back, Reset view, look-speed setting); text boxes stay
  above the keyboard; the top of the screen went from 31 % to 13 % of a portrait phone (one row, one objective card).
- **Desktop and everyone**: browser Back and reload work (each view has an address, open lessons and steps are
  restored); a full or blocked browser storage shows a banner and the game keeps running; keyboard focus returns to
  the game after closing a window; "Reduce motion" exists in the game and the dialogue camera obeys it; click to
  walk for mouse-only play; name tags are readable; reset has a backup and undo.
- **Decisions you can reverse**: waits after a failed test are 0, 30 s, 2 min, 5 min; phones show icons instead of
  the words Level, Floors and Dashboard; 11 m zoom-out limit.

## Cycle 6: does it teach, and is it true (28 issues, 168 facts checked)
Review, fact check and fix reports: `D:\AI\game\beta\cycle-06\`. No real `claude` run was made: the redesigned tests
were checked against hand-built sample outputs only. **Try two or three tests for real before any release.**

- **Facts**: 17 claims corrected against the official documentation (list with sources in `fix\lessons\changes.md`).
- **Git is optional everywhere**; copying the folder first is taught as the safety net.
- **All 17 tests redesigned**: the learner writes their own files, Claude prints them plus one use of them, and the
  game judges that text by rule. No more self-graded "CHECK: YES" lines. Each test shows one outcome sentence and a
  "Stuck?" panel. A skippable warm-up in chapter 1 gives a first real run before any exam.
- **Honest claims**: verified, pasted and quiz-only passes are counted separately on the dashboard, promotion card
  and ending card.
- **Practice**: 14 steps converted from multiple choice to writing; the ten weakest quiz questions rewritten.
- **Decisions you can reverse**: the top trophy is "All the Way Through" (was "VP of AI"); chapter 17 is "Plan and
  Try Your First Product"; every rule of a test must pass.
- **Not done**: "on your own computer" boxes in lessons; a step-by-step desktop install route; lesson order.

## Sound: music and voices (your request of 2026-12-24)
Reports: `D:\AI\game\beta\audio\music-options.md`, `voice-options.md`. Nobody has listened to any of it.

- **Music**: nine themes of 3.5 to 4 minutes (lobby, four floors, garden, secret room, story tension, finale), 34
  minutes written, no download. Calm mode walks through the whole piece; a floor resumes where it stopped.
  Previews: `audio\fix-music\wav\`. The piano samples are CC BY-SA 3.0: replace or switch off before selling.
- **Voices**: the local pack rebuilt (925 files, 31 MB): own voice and right gender for every named character,
  61-entry pronunciation list, even loudness, questions that rise, and the Windows offline copy now plays them.
  Listen: `audio\fix-voices\listen\index.html`. Ines still needs another engine to sound like a child.
- **Trials on this PC, for your ear**: Qwen3-TTS voices in `D:\AI\tts\qwen3-tts\out\` (voices drift between lines
  without a further 4.5 GB model) and ACE-Step music in `D:\AI\music\ace-step\out\` (six tracks; licence file
  missing on the publisher's page: recheck before shipping).


## Cycle 7 (last): the whole game in one run (critic's score 6/10, 50 issues, 0 blocking)
Review: `D:\AI\game\beta\cycle-07\review.md`, `ledger.md`, `playlog.md`. Fix proof: `cycle-07\fix\A` to `E`.
The game finished from start to two endings with no error, failed request or missing voice file.

- **Invisible colleagues**: a far colleague whose model was not loaded was rebuilt without a body every frame and
  blocked everyone after them. Fixed; whoever holds the objective or a scene gets a body first.
- **Stuck loading card, dead E key**: entering the office twice while it loaded caused both. One office at a time now.
- **Reset Progress** really starts a new player (phone call, first-day card). Sound, graphics, motion, keys and
  camera settings survive.
- **Stations**: all 16 have their own case; the audit fails if one copies a lesson. Capstone: "The key keeper".
- **Playbook board**: legend and count under the board; the end card uses the same count.
- **Cameras**: floor M arrival shows Maya; the camera returns behind the player after a talk; promotions stay inside
  the room; the ending shows the right speaker and hides bystanders.
- **Labels**: scene prompts clear when the scene ends; lift says "1 to 4, and M"; hints fire in their own room;
  "Optional chapter 16" everywhere; test page status, rounding of points (to 5), title painting, hero cards.
- **Wording**: 17 chapters on the whiteboard, plain-word capstone catalog, no "you built a finished product",
  goodbyes do not repeat within a floor. 78 lines re-recorded (not listened to).
- **Decisions you can reverse**: chapter 4 lesson 5 pays 65 (was 120); promotion camera swings instead of circling;
  player hidden in close-ups; the lift's blank button appears only after Marcus mentions it; chapter 17 has no
  board square (explained on the plate).
- **Not fixed**: Linda's orange skin texture; ragged hair edges on automatic Low and phones; Marcus's small room
  ends with a side-on camera; lesson window clips the "Level" chip at 1366; mirrored text sometimes behind the
  promotion banner.
- **Not checked by anyone**: chapter 16, the Prompt Garden, the third ending, a real phone, a real `claude` run of
  the tests, sound by ear, the downloaded game.

## After the cycles: Prompt Garden (your phone report of 2026-12-25)
Proof: `D:\AI\game\beta\cycle-08\garden\`. Tested in phone emulation only.

- A first-visit card says what the garden is, the three steps, what the bell does and the reward; "?" reopens it.
- The parts are named ("1. Task", "2. Leave alone", "3. Report") in all 17 jobs.
- On phones the panel is a bottom sheet (about 40 % of the height; a side sheet in landscape); the beds and Sprout
  stay in view, the joystick hides while it is open, and the result is shown with only a thin bar on screen.
- **Decisions you can reverse**: the open panel stops walking on touch ("Walk around" gives the joystick back).
- **Not fixed**: Sarah stands in front of the garden door during the chapter 1 test.

## After the cycles: voices and opening film (2026-12-25)
- **Voice pack re-recorded** with locked reference voices (Qwen3-TTS Base, Apache-2.0): 927 lines, adult Linda,
  moods on most lines, no cut-off endings. Old pack: `D:\AI\game\beta\audio\kokoro-pack-backup-2026-12-25\`.
  Nobody has listened to all of it; 9 lines may have a wrong word, 11 match their voice poorly.
- **Opening film** (45 s, skippable, "Watch the intro" on the title page): Gemini video for the night phone call
  (hero or heroine by the player's choice) and the tower, the game's own 3D for the office, Ines and the title.
  Maya's two phone lines are recorded. Maya, not Sarah, now made the hiring calls (six lines changed).
- **Before selling**: confirm Google's terms allow Gemini video in a paid game; `offline_server.ps1` needs
  `.mp4` in its type list; the piano sample licence (see Sound above).
- **"Go talk to X first" lines never use a fallback voice** (owner, 2026-12-25): 184 of them have a recording and
  play it; the other 3,563 variants stay silent instead of using the browser's robot voice. The text still shows.
