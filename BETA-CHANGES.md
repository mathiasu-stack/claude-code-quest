# Beta: what changed and why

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

