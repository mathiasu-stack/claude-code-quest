# Run-cycle playbook (the jog)

How a character in Claude Code Quest jogs, joint by joint and phase by phase, and how to check it.
The numbers come from published running biomechanics (sources at the end). The audit
`scripts/audit/gait.mjs` measures a character's run clip in the game's own character code and
checks every band below. Keep the two in step: a band changed here is changed in `BAND` there.

Owner rule (2026-12-17): "The running cycle is really not natural." Every element of the body is
checked at every phase; nothing ships on the numbers alone. Look at it from the side and the front
in the game too.

## 1. What a jog is

- **Speed** 2.5–3.5 m/s (9–12.6 km/h). The hero jogs at **3.0 m/s** (Shift, or the joystick near its
  rim); it walks at 1.8 m/s. A clip rigged for one speed and played at another slides its feet:
  `clipSpeeds.run` in the manifest must be the rigged speed, and the game plays the clip at
  `ground speed / clipSpeeds.run` (0.5–1.6x).
- **Stride** (one left + one right step): 0.66–0.78 s, 1.9–2.5 m. Fukuchi 2017: 2.5 m/s → 1.86 m at
  80.8 strides/min; 3.5 m/s → 2.46 m at 85.7. The hero: 22 frames at 30 fps = 0.733 s, 2.2 m.
- **Duty factor** (share of the stride each foot is on the ground): 0.27–0.40 for recreational
  runners (Patoz/Lussiana). So both feet are off the ground twice per stride (flight), 16–46 % of it.
  A walk never has flight; a sprint has very short contact.
- 16 phases per stride (animators key a run on 12–16 frames). Phase 0 = left foot contact; the right
  leg repeats the left half a stride later (phase 8).

## 2. Phase by phase (left leg; the right is the same shifted by 8)

| Phase | Event | Left leg | Right leg | Arms |
|---|---|---|---|---|
| 0 | L contact | thigh ~32° fwd of the trunk, knee 18°, heel first, toes up ~14°, ankle under or just ahead of the knee | early swing, knee folding | R arm forward (elbow most bent), L arm back |
| 1–2 | L loading | knee bends to its stance peak (~38°), foot flat, shin rolls forward, hips at their lowest | heel rising toward the buttock | arms passing the body |
| 3 | L mid-stance | thigh near vertical, ankle dorsiflexed (~20°), hips over the foot | knee folded most (~100°), thigh passing vertical, foot passes high (toes ≥ 5 cm clear) | |
| 4–5 | L push-off | heel lifts, foot rolls over the ball, knee opens to ~22°, hip extends to ~-7°, toe-off | thigh swings forward, knee opening | L arm forward, R arm back |
| 5–7 | flight | foot trails up behind, knee folds, toes come up early | thigh reaches its forward peak (~40°), knee opens to ~20°, thigh draws back a little | |
| 8 | R contact | (mirror of phase 0) | | |

## 3. The bands (what the audit checks)

Angles in degrees, flexion / forward positive. "Hip" = thigh relative to the trunk's down axis.

**G.1 timing and bounce**
- stride time 0.66–0.78 s; stance share 0.27–0.42 per foot; flight share 0.16–0.46
- hips vertical range 4–10 cm, lowest while a foot is down (mid-stance), highest in flight. A
  flight arc follows gravity: the rise is g·t²/8 above the toe-off/contact line (~2.6 cm at 0.15 s).

**G.2 legs** (Fukuchi 2017 peaks at 2.5–3.5 m/s: hip flexion 44–53, hip extension -4 to -8, knee 94–109)
- hip: peak flexion 35–60, peak extension -16 to -2, at contact 15–38
- knee: at contact 8–26 (never locked straight), stance peak 28–50 (~40 % of stance), swing peak
  80–125 at ~65–70 % of the stride, i.e. around the *other* leg's mid-stance (Novacheck 1998), never
  below 3

**G.3 feet**
- ankle: peak dorsiflexion 12–32 (mid-stance), peak plantarflexion -32 to -8 (toe-off), at contact
  -6 to +18 (heel strike, toes slightly up; ~68 % of recreational runners land on the rearfoot)
- foot lands 8–38 cm ahead of the hips, shin within -4…16° of vertical at contact (no overstriding:
  the foot lands under the knee, not far ahead of it)
- the planted foot moves back at exactly the ground speed (no sliding); in push-off it rolls about the
  ball of the foot, which stays on the floor
- swinging toe ≥ 5 cm off the floor through mid-swing; ankle rises 14–45 cm
- step width 2–15 cm between the two feet's contact points, never crossing over

**G.4 pelvis, trunk, head**
- trunk leans forward 2–13° (whole body lean from the ankles, not a bend at the waist), varying
  ≤ 7°; head steady: pitch within -12…+10°, varying ≤ 8°, eyes level
- pelvis rotates ±3–14° (the hip of the forward leg forward); the shoulder line counter-rotates
  (correlation < -0.3), ±2–16°; pelvic drop on the swing side ≤ ±10°

**G.5 arms** (coaching and Yegian & Tucker 2019: running bends the elbow; swing from the shoulder)
- shoulder: forward peak 8–40°, backward peak -55 to -15°, range 30–80°; arm 3–28° out from the side
- elbow: mean 68–102 (~90), range 15–55 (trained runners ~39 ± 13), most bent 85–125 at the front of
  the swing, most open 50–95 at the back: the elbow bends more as the arm comes forward
- each arm swings with the opposite leg (correlation with that leg's hip angle > 0.6), its forward
  peak just before that leg's contact

**G.6 hands**
- between 10 cm below and 40 cm above the hip joints (from the hip at the back to the lower chest at
  the front), never past the body's midline (≤ 3 cm), at most 32 cm ahead of the shoulder joint
- thumb up, palms facing in, wrist straight (see G.8 for the fingers)

**G.7 symmetry**: the right side repeats the left half a stride later within 6°.

**G.8 fingers** (owner, 2026-12-17: "walking should have fingers a bit closed and more straight when running")
- never straight in any clip (the posture audit's P.2: every finger folded at least 30°) and never a fist
- **walking**: gently folded, a little more closed than standing: the relaxed curl x 1.15
  (`--walk-fist 1.15`), fingertips clear of the palm, hand by the thigh
- **jogging**: more open and relaxed than walking: knuckles x 0.8, middle joints x 0.75, tips x 0.65, thumb
  x 0.8 (`--jog-fist 0.8,0.75,0.65 --jog-thumb 0.8`); the posture audit's 30° floor is the limit of "more straight", fingers loosely curved, thumb on top
- measured as the knuckle + middle-joint bend per finger, mean over both hands and the clip: jog
  25–65°, and at least 10° more open than the walk (the hero: walk 84°, jog 59°). The upper limit is
  an estimate; what holds the rule is the 10° difference and the posture audit's 30° floor per finger
- a clenched fist read as tense, and scaling the relaxed curl up made a claw from the side (the
  middle joints bend most); both were tried on the hero and rejected

**G.9 palms and finger spread** (owner, 2026-12-17: "the palms should be facing each other in most cases …
one palm is facing up the other is facing down … the fingers are too spread apart"), checked in the idle, the
walk and the jog:
- palms face each other: the palm's normal within 60° of pointing at the other hand (a hanging hand turns a
  little back toward the thigh; a runner's hand faces in, thumb on top), never palm up or palm down (within
  ±35° of level), and both hands the same way (mean within 15° of each other)
- fingers lie together: index vs little finger, knuckle to last joint in the palm plane, fanning apart ≤ 22°
  (closing in toward each other is fine: relaxed fingers touch)
- the thumb rests along the index: ≤ 25° between them (the hero's meshes hold it 25–38° out)
- how the rig does it: the hand roll (`--run-hand-twist -20`, `--walk-hand-twist`) is the same sign on both
  sides (a roll about the left-right axis keeps its sign when mirrored; flipping it per side turned one palm
  up and the other down); fingers close toward the middle (`--finger-fan 7,0,-5,-9`); the thumb comes in
  along the index (`--thumb-in 22 --thumb-curl 22,26,18`), and the jog curls it lightly (`--jog-thumb 0.7`:
  more crossed the palm, less made a cup-holding C)

**G.10 the walk's bounce** (owner, 2026-12-17: "it looks like he loses 10cm of height whenever his foot touches
the floor"): the hips rise and fall 2–6 cm per step (people at 1.2–1.6 m/s: ~3–6 cm). The hero's v3 walk had 16 cm:
1.8 m/s needed 84 cm steps from 76 cm legs, so the hips sank to let the straight landing leg reach the floor 40 cm
ahead. Fixes in the rig: 1.4 m/s (`--walk-speed 1.4 --walk-frames 26`), the planted foot's path 8 cm further back
(`--walk-back 0.08`: less reach in front, more push-off behind), heel rise from mid-stance (`--walk-roll 20,50`),
and the hips never above standing height. Short-legged characters need shorter steps, not deeper knees.

The posture audit (`posture.mjs`, P.1–P.4) still applies on top: no limb inside the body in any frame,
fingers folded at least 30° in every clip, feet on the floor while walking.

## 4. How the hero's jog is made

`D:\AI\tools\blender_autorig.py --jog 1` (function `jog()`): the legs are built from the bands, not
from a generic sine gait.
- Stance: the planted foot moves back at the ground speed; the knee follows 18 → 38 → 22° and
  that sets the hip height (lowest at mid-stance). Heel strike toes-up 14°, flat at 15–55 % of the
  stance, then the foot rolls about the ball to 36° at toe-off.
- Flight: hips on a ballistic arc between toe-off and the next contact.
- Swing: thigh and knee angle curves (knee peak 105° at 66 %, thigh peak 38° at 82 %), the foot's
  endpoint error blended out so it leaves and lands exactly where the stance puts it, never through
  the floor.
- Body: pelvis rotation ±8°, drop ±4°, sway 1.2 cm; shoulders counter-rotate; trunk lean 9° at the
  spine (≈5° measured over the whole trunk); head counters the lean and the rotation.
- Arms: forward 16°, back 38° (relative, plus the extra trunk lean of a body built leaning back), elbow 80 ± 11; fingers open and relaxed (G.8).
- Flags: `--run-speed 3.0 --run-frames 22 --run-stance 0.30 --jog-reach 0.26 --jog-knee-mid 38
  --jog-toeoff 36 --jog-knee-swing 105 --jog-thigh-max 38 --jog-lean 9 --jog-arm-fwd 16
  --jog-arm-back 38 --jog-elbow 80 --jog-elbow-var 11` (the defaults). `--jog-debug 1` prints the hip
  height and foot targets per frame.

## 5. Perfecting it (the loop)

1. `node scripts/audit/gait.mjs --id <id>`: the 16-phase table and every check. `--json [--all]`
   dumps the raw numbers.
2. Fix the cause, not the band: a FAIL is a body part doing something people don't. Typical causes
   seen on the hero:
   - hips lowest in flight / 14 cm bounce → stance sweep too long for the leg (lower the duty factor
     or the speed), or a smooth curve instead of a ballistic arc in flight
   - foot scraping the floor in mid-swing → the thigh swings forward before the knee has folded;
     the knee peak belongs around the other leg's mid-stance
   - toes sinking at push-off → roll the foot about the ball, not a fixed lift
   - elbow opening as the arm comes forward, arms out of phase with the legs → swing each arm with
     the opposite leg, bend the elbow with the forward swing
   - knee never straighter than 33°, thigh 54° forward at contact → crouched, overstriding run
   - one outfit fails where another passes with the same flags → check the rest skeleton first
     (`play/assets/characters/*.glb` node translations: thigh and shin lengths, hip height). On the hero's
     outfits the rigger found the crotch where the trousers close between the legs, lower on looser
     trousers: hip joint 1–3 cm low, thigh 1–3 cm short, so the jog's stance leg ran out of reach (hips
     3 cm range, toes 1–4 cm over the floor). Fix: `--crotch 0.438` (the hero's own crotch, fraction of
     H) on every outfit, so one body has one skeleton. The ball of the foot sits at 72 % of the shoe.
     The knee and ankle were worse: the rigger puts them on the torso's front-back line, and on outfits
     generated leaning that line ran 5–15 cm IN FRONT of the real knee and ankle (the hero's own joints sit
     4–7 cm behind): the legs bent in the wrong place and the heel could not rise at push-off (foot bone
     7 cm long instead of 21). Fix: `--leg-offset 0.0702,0.0418,0.0709` (the hero's own offsets from the
     middle of its leg, printed as LEGOFF when the hero is rigged) and `--ankle-heel -0.0081` (ankle from
     the back of the shoe: trouser hems widen the leg's slice at ankle height). Longer shoes (the blazer's
     33 cm) need a little more knee fold in the swing: `--jog-knee-swing 110`.
   - trunk leaning 16–24° on some outfits while the audit said 8° → measure from the hip joints, not the
     root bone (on a body generated leaning the root sits on the torso line, 13 cm off the hips); the
     rigger's rest-lean compensation now uses the hip joints too. G.1/G.3/G.4/G.10 all measure there.
   - do NOT move the leg joints into the leg's cross-section (`--leg-line 1`, tried 2026-12-17): it passed
     every gait check and broke the body: bow legs, a gap at the crotch, the seat bulging, ankles 47 %
     thinner. And no slimming flags: they took 10 cm off the chest, waist and hips. Run
     `proportions.mjs` against the source after ANY rig change, and look at the standing pose.
3. `node scripts/audit/posture.mjs --tune <id>` after any arm change (per-clip `walkArmSpread`), then
   `--id <id>` must PASS.
4. Look at it in the game, side and front, at the real speed. Then show the owner.
5. New finding → update this playbook and `gait.mjs` together, with the source.

## 6. Baseline: the hero's run before the playbook (v3, 4.4 m/s)

24 checks failed: stance 0.25 and flight 0.50 (bounding), hips bobbing 14 cm and lowest at contact,
thigh 54° forward and the foot 39 cm ahead at contact (overstriding), knee never below 33°
(crouched), toes pointed 64° down after push-off, elbows opening on the forward swing, arms 90° out
of phase with the legs, hands never behind the hips. After the playbook (3.0 m/s jog): all G checks
pass.

## Sources

- Fukuchi, Fukuchi & Duarte 2017, *A public dataset of running biomechanics and the effects of running
  speed on lower extremity kinematics and kinetics*, PeerJ 5:e3298 (Table 4: stride, cadence, peak
  joint angles at 2.5/3.5/4.5 m/s; foot-strike shares). https://pmc.ncbi.nlm.nih.gov/articles/PMC5426356/
- Novacheck 1998, *The biomechanics of running*, Gait & Posture 7:77–95 (phase timing; swing knee
  peak at ~65–70 % of the cycle).
- Yegian & Tucker 2019, *Straight arm walking, bent arm running: gait-specific elbow angles*, J Exp
  Biol 222. https://hsrc.himmelfarb.gwu.edu/smhs_psych_facpubs/1801
- Patoz et al. / Lussiana et al., duty factor in recreational runners (DF ≈ 0.27–0.40 at 12 km/h).
  https://pmc.ncbi.nlm.nih.gov/articles/PMC6915645
- Elbow range of motion in trained runners 38.8 ± 12.6° (2024).
  https://pmc.ncbi.nlm.nih.gov/articles/PMC11656458
- Coaching: elbow ~90° on the flat, swing from the shoulder, hands from the hip to the ribs, not
  crossing the midline. https://run.outsideonline.com/training/getting-started/the-basics-of-arm-form-for-runners/
- Koo et al. 2025, *Active arm swing during running improves rotational stability of the upper body*
  (thorax-pelvis counter-rotation). https://pmc.ncbi.nlm.nih.gov/articles/PMC11929735/
- Muybridge, *Animal Locomotion* plates 66–71 "Running" (public domain), for looking at.
  https://www.nga.gov/collection/art-object-page.166568.html
