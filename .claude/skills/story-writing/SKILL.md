---
name: story-writing
description: Write or change Claude Code Quest's story, quests, NPC dialogue, ambient lines, inspectable prop texts or scripted scenes (the "Kedash Protocol" narrative layer). Use for "write dialogue for Marcus", "add a scene when the player passes chapter 9", "new NPC lines", "what does Ines say here", or any change to story copy.
---

# Story writing

## Where the story lives
| What | Where |
|---|---|
| **Story bible**: premise, themes, tone rules (§1.4), the Educational Integrity Rule (§1.5), spoiler ladder (§1.6), main cast (§2), chapter beat sheet (§3), twist and finale scripts (§4–5), ambient lines and clues (§6) | `design/story/kedash_protocol_scenario.md` — the **master copy** |
| Which systems carry which copy, work breakdown, asset asks | `design/story/kedash_protocol_production_plan.md`, `design/story/phase4a_handoff.md` |
| NPC dialogue overrides by story tier (`introByTier`, `nextHintByTier`, `postPassOnceByTier`, hero replies/thoughts) | `data/story_lines.js` (header = field spec) |
| Scripted scenes (beats, choices, staging actions) | `data/story_scenes.js`, run by `play/story/sceneRunner.js` |
| Ambient staff lines, six per act (the six-line loop is canon) | `data/story_ambient.js` |
| Inspectable prop texts by tier | `data/story_docs.js`, shown by `play/story/docViewer.js` |
| Story tier / flags | `play/story/storyState.js` |
| Base NPC roster (name, role, intro, nextHint) | `NPCS` in `play/play.js` |
| Hands-on stations: their case (`play/world/stationJobs.js`) and what the room shows of it (`stationRigs*.js`): change both. Same skill as the practice named in `from`, never its sentences | checked by `node scripts/audit/stations.mjs` |
| Lessons and tests (teaching content, not story) | `data/curriculum*.js` — see `CLAUDE.md` |

## How to add to it
1. Read the bible's §1 (tone, integrity rule, spoiler ladder) and the cast entry of every character who speaks.
2. **Don't invent lore.** New facts about the world, a character's past, the conspiracy, what a twist
   means, or who knows what: ask the owner, or offer two or three options to choose from. Writing lines
   inside facts the bible already states is fine.
3. New copy goes into the scenario doc first, then into the data file *verbatim* (the data files say
   "copy is verbatim from … §x.y"; keep that true).
4. The story never changes mechanics: no lesson, test criterion, XP value or unlock gate changes
   (Educational Integrity Rule; "Chapter N" means play order — see the bible's §0 table for ids).
5. Run the **story-continuity** agent on the new text: it lists contradictions with the bible, the
   data files and the cast, and spoilers ahead of the tier.
6. Record the new lines: `node scripts/tts/build-voice-pack.mjs --dry-run`, then without it. A changed letter is a
   new recording; without one the browser's voice reads that line. A new speaker needs a row in
   `play/audio/voiceCast.js` (never rely on the 3D model's name) and in `scripts/tts/qwen_cast.json`, then
   `qwen_voices.py <voice>`; a new name or term a row in `scripts/tts/pronunciation.json` (`qwen`); a line with a
   mood one in `scripts/tts/directions.json` (keyed on how the line starts: change it with the text). The engine is
   Qwen3-TTS with locked voices; free the graphics card first. Details: `scripts/tts/README.md`.
7. Check in the game at the right story tier, then commit through the **release** skill.

The opening film: captions and timing in `play/cinematic/intro.js`, office shots in `play/cinematic/stage.js`, its two
spoken lines in `openingCall` (`data/story_scenes.js`), master copy in the scenario's "Opening film". It must not show
Maya's face or floor M, or say who Ines is. The caller is Maya: only `mayaScene` says so, before it write "that phone call". Never hide a light in a shot: every shader is compiled again (5 s).

There is no audit for story data: the continuity check and reading it in the game are the only checks.
