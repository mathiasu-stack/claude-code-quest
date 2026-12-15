# Reward system audit, December 2026

**In one line:** XP is not awarded exactly once. Failing a retake of a test you already passed un-passes it, and passing it again pays the full PP again, so the MCQ track can be farmed without limit. That same un-pass shuts 3D doors and resets story tiers. The fix is a single line in `recordTestResult`: never overwrite `passed: true`. Do that first.

Scope: `engine/scoring.js`, `engine/progress.js`, `engine/achievements.js`, `ui/shop.js`, `ui/dashboard.js`, `play/ceremony/`, `app.js`. I also followed every caller of the award functions into `ui/lesson.js`, `ui/test.js`, `play/play.js`, `play/story/storyState.js` and `play/editor/roomsEditor.js`.

Method: I loaded the real `engine/*.js` and `data/curriculum*.js` into a Node `vm` with a stubbed `localStorage` and drove `Progress.*` directly. "Confirmed" means I ran it that way, or traced the full code path. No browser or GPU was used.

## Findings

| # | Severity | Confirmed? | Where | What the player sees | Suggested fix |
|---|----------|------------|-------|----------------------|---------------|
| 1 | **High** | Confirmed (ran it) | `engine/progress.js:171` (`passed: result.passed`), with `engine/progress.js:163` | The submit button is always shown, even after a pass (`ui/test.js:437`, `ui/test.js:545`). If the player resubmits and fails, `testResults[id].passed` is overwritten to `false`. They pass again and `alreadyPassed` is false, so the full `xpReward` is paid a second time. In Node, ch01 practical went pass → fail → pass and gave **600 PP instead of 300**. Five MCQ pass/fail cycles on `ch01-test-mcq` gave **1,500 PP** (Senior Associate) from one chapter. The MCQ has no nonce, so this loop is free and has no limit. Levels and spendable shop PP can be farmed. | Make a pass sticky: `passed: alreadyPassed \|\| result.passed`. Keep the best score and still count `attempts`. |
| 2 | **High** | Confirmed (code traced end to end) | Same root cause as #1. It shows up at `play/play.js:697` (`isTestDone`), `play/play.js:764` (door colliders), `play/play.js:6239` (door swing) and `play/story/storyState.js:55` (story tier) | Without any farming, an honest player who reopens a passed practical and submits a bad paste loses the pass. Without a passed MCQ, `isChapterTestPassed` also turns false. The chapter's ✓ disappears from the dashboard and sidebar. The 3D zone door they already walked through **swings shut and gets its collider back**. `Story.getTier()` drops, and tier-gated documents and audio regress. The `graduated` check also fails. Getting it back needs a fresh `claude -p` run with a new KDQ code. | Fixed by #1. Optionally hide or relabel the submit button as "Practise again (no PP)" once a track is passed. |
| 3 | **High** | Confirmed (code traced) | `play/play.js:697`, `play/play.js:764`, `play/play.js:3381`, `play/play.js:6239` (doors) and `play/play.js:2438` (ch01 → Knowledge Library door); `play/story/storyState.js:55`–`61` (tier) | The doors and the story check **only the practical id** (`${ch}-test`). The 2D unlock, badge floor and dashboard accept either track (`engine/progress.js` `isChapterTestPassed`). The phone banner tells players the MCQ "awards the same PP and unlocks the chapter" (`ui/test.js:426`). A player who clears ch01 by MCQ gets the PP and the 2D unlock, but the gated door to the Knowledge Library stays closed and solid. The Kedash Protocol story never leaves tier 0. `isZone2Open()` at `play/play.js:708`–`712` already uses either track, so the code contradicts itself. The MCQ-for-a-full-pass question is open with the owner (RESUME "Open / next" #1). Whatever the decision, the two halves should agree. | Route `isTestDone` door and tier checks through `Progress.isChapterTestPassed(progress, ch)`, or remove the MCQ's claim to unlock, per the owner's call. |
| 4 | **Medium** | Confirmed (code + table below) | `play/ceremony/ceremonyManager.js:104`–`107` | The promotion title is `TIER_TITLES[min(chapterIdNumber, 9)]`. It uses the chapter **id**, not the display position, which breaks the CLAUDE.md "Chapter N means DISPLAY order" rule. In play order the titles go: 1 Junior Hire, 2 Staff Engineer, 3 Principal, **4 VP of AI**, 5 VP of AI, 6 Engineer (a demotion), 7 Associate, 8 Senior Engineer, 9 Distinguished, 10 Director, 11–17 VP of AI. "Milestone" pacing fires on the 2nd and 12th chapters (`ch05`, `ch10`). The extra-long "capstone" treatment goes to `ch16`, the optional side quest, not `ch17`. The accessory unveil for that tier plays on the same number. These titles are also a second ladder beside the sidebar's PP level (`app.js:322` says there must be only one). | Use display index + 1, or better, show `Scoring.getLevel(totalXP).label` and play the unveil only when the level actually changes. Key capstone/milestone on display position or a chapter flag. Needs a check on a real screen afterwards. |
| 5 | **Medium** | Confirmed (computed) | `engine/scoring.js:10`–`11` against curriculum `xpReward`s | On a single track (lessons + practical + chapter bonus + knowledge checks), **VP of AI (13,000) is reached after display chapter 12 of 17** (ch10, 13,050 PP). The last five chapters, about 9,000 PP or 40% of the course, give no level-up. A player who also takes the MCQ track hits VP of AI after **chapter 10** (14,220). See the curve below. The "VP of AI" achievement for passing everything then arrives long after the level of the same name. | Rescale `LEVELS` to the real total (about 20k on the main path). For example, put VP of AI at roughly the ch17 pass, around 19.5k, and spread the rest evenly. |
| 6 | **Medium** | Confirmed (code traced) | `ui/test.js:667` (`CURRICULUM[chIdx + 1]`), with `data/curriculum2.js:1848` (`sideQuest: true` on ch16) | Passing ch15 unlocks only ch16. **ch17, the real capstone, unlocks in the 2D dashboard and sidebar only when the optional ch16 side quest is passed.** A 2D player who skips the side quest, as the dashboard invites them to, finds ch17 locked forever. The 3D world doesn't gate on `unlockedChapters`, so 3D players aren't affected. The badge-floor code skips side quests (`engine/progress.js:316`), but this unlock path doesn't. | When unlocking, skip side-quest chapters: unlock the next main-path chapter as well as the side quest. |
| 7 | **Medium** | Confirmed (code traced) | `engine/progress.js:68` (reset), with `play/ceremony/ceremonyManager.js:31` | "Reset progress" says it wipes everything (`app.js:491`), but `ccq_promotion_fired` survives. After a reset, every chapter celebrated before **never plays its promotion ceremony again**. The flag is consumed, then `firedSet.has(id)` returns early. | Also remove `ccq_promotion_fired` in `resetProgress`. Sweeping every `ccq_` key except audio/graphics preferences would be more robust. |
| 8 | **Medium** | Confirmed (ran `loadProgress`; save path traced) | `engine/progress.js:51`, with `app.js:23`, `app.js:15` | The comment says a save from a newer schema is left alone "without clobbering the stored save". But `App.init` → `boot` → `touchActivity` calls `Progress.save()` on the defaults straight away. A stale cached `progress.js` would therefore **overwrite a newer save with an empty one**. This is latent: `SCHEMA_VERSION` is 1 and no v2 exists, so no one is hit today. It becomes a save-loss bug the day v2 ships. | Make the newer-version case read-only: set a flag that turns `saveProgress` into a no-op for that session, or reload once. |
| 9 | Low | Confirmed | `engine/achievements.js:4`, `:6`, `:11` | "Probation Cleared", "Perfectionist" and "VP of AI" all say "practical assessment", but they fire on MCQ passes too. A 100% MCQ gives Perfectionist. "VP of AI" (`:55`) needs every chapter **including the ch16 side quest**, so a main-path finisher never gets it. | Reword to "assessment" and exclude `sideQuest` chapters at `:55`, or say the side quest is needed. |
| 10 | Low | Confirmed | `app.js:23` → `engine/achievements.js:64` | Opening the app counts as a day of activity (`touchActivity` on boot), so streak achievements reward visits, not learning. | Call `recordActivity` only from lesson, test and knowledge-check completion. |
| 11 | Low | Confirmed | `ui/dashboard.js:9` | The progress-bar denominator counts only lessons, practical and chapter bonus on the main path. MCQ, knowledge-check, Plan-Mode and Product Lab PP all count in the numerator. The bar reaches 100% early and is clamped (`Math.min(100, …)`). With #1 it fills from farming. | Compute the percentage from passed main-path chapters and lessons, not from PP. |
| 12 | Low | Confirmed (ran it) | `engine/progress.js:42`–`54` (`loadProgress` shallow merge) | A save with `null` in an array field (for example `completedLessons: null` from a hand-edited backup) loads without error, then throws `Cannot read properties of null (reading 'includes')` on the first lesson. | Coerce array and object fields to their defaults when the stored value is the wrong type. |
| 13 | Low | Confirmed | `engine/progress.js:384` (`importAllData`) | "Replace current progress with this backup?" writes only the keys in the backup. Keys it lacks stay from the current run, such as `ccq_promotion_fired` and `ccq_story` from an older-format backup, so the two get mixed. | Clear `ccq_` progress, story and ceremony keys before writing the backup's keys. |
| 14 | Low | Confirmed | `ui/test.js:857`–`863` | `ccq_promotion_for` is one sessionStorage slot. Passing two chapters in the 2D views before entering the 3D office overwrites the first, so that chapter's ceremony is skipped for good. | Store a queue (array) of pending promotions. |
| 15 | Low | Confirmed | `ui/lesson.js:182` | Each time a lesson finishes a chapter it writes a fake `…-test_unlock_signal` row (`passed:false`) into `testResults` and adds to its `attempts`. Nothing reads it today, but it pollutes the save and backups. | Remove it, or keep the signal outside `testResults`. |

### Level curve, single practical track (with knowledge checks), display order

| Pos | Chapter | Cumulative PP | Level |
|----:|---------|--------------:|-------|
| 1 | ch01 | 775 | Junior Associate |
| 2 | ch05 | 1,540 | Senior Associate |
| 3 | ch06 | 2,430 | Senior Associate |
| 4 | ch12 | 3,450 | Consultant |
| 5 | ch11 | 4,605 | Senior Consultant |
| 7 | ch02 | 6,640 | Manager |
| 9 | ch07 | 8,845 | Senior Manager |
| 10 | ch08 | 10,130 | Director |
| 12 | ch10 | 13,050 | **VP of AI** |
| 17 | ch17 | 22,025 | VP of AI (no change for five chapters) |

Totals available: lessons 7,080; practical 8,600; MCQ 8,000; chapter bonus 6,300; knowledge checks 45 (only 9 lessons have one); Plan-Mode 25; Product Lab 75 per first build. Associate (800) is skipped on the way up. Shop catalogue total is 1,950 PP, so everything is affordable by about chapter 3.

## Checked and fine

- `markLessonComplete` is idempotent by lesson id, so reloads and re-marks pay nothing.
- The chapter bonus is keyed on `${ch.id}_chapter_bonus`. It is always written as `passed:true`, so it never pays twice, even across both tracks.
- The knowledge-check +5 is paid only on a correct first attempt (`ui/lesson.js` `handleCheckAnswer`).
- The Plan-Mode +25 is gated on the `ch04-planmode` flag (`play/play.js:2493`).
- Product Lab builds are idempotent by template id (`recordProductBuilt`).
- The admin skips (`app.js` `unlockEverything`, `play/editor/roomsEditor.js:183`, `?finaledry=1`) go through the same idempotent functions. They don't double-pay XP a player already earned.
- The shop: `purchaseItem` has a double-buy guard and an affordability guard. `totalXP` never goes down, so levels never regress on a purchase. No shop item is required for progress.
- The badge floor only ever rises (`Math.max`), skips side quests and uses display order. It is not affected by the #1/#2 regression.
- A v0 save (no `schemaVersion`, no `ownedItems`/`badgeFloor`/`productsBuilt`) loads and stamps v1. Spendable PP and chapter-pass state are kept.
- Ceremonies are guarded against repeats by `ccq_promotion_fired`. The ch17 flag is consumed so the finale (FIN-06) owns the VP moment (`play/play.js:5436`).
- `first-try` is keyed per test id and won't refire after a regression. Streak achievements fire only when the streak increases.
- `bash scripts/audit/run-all.sh`: **AUDIT: all clean.**

## Couldn't check

- How the ceremony looks (spotlight, accessory unveil, title sprite) and whether the wrong-tier accessory (#4) clashes with the outfit from `getOutfit()`. This needs a real screen.
- Whether a real player in the 3D overlay actually comes back to a passed test and resubmits (#2). The button is there, so the path exists, but I couldn't watch anyone play.
- Audio cues (level-up against PP ping) firing at the right moment.

## Compared with last month

This is the first reward-system report, so there is nothing to compare. RESUME.md's open item #1 (the MCQ track grants a full chapter pass on its own) is still open and awaiting an owner decision. Finding #3 is the concrete inconsistency that follows from it.
