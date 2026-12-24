# Portrait route: painted portrait → own 3D model in the game

The route that produced Stan v5, Maya, Elena, Diana, Rena, Priya Engelhardt, Aisha, Kenji, Sarah, Raj, Mei and
Noor (2026-12-22 to 2026-12-24). About 1 to 1.5 hours and 70 Tripo credits per character; one Tripo generation
has been enough every time. Exact script options are in the newest character's `D:\AI\characters\<name>\NOTES.md`;
this file is the order of work and the traps.

## Before starting
- Design: `scripts/portraits/cast.json` entry (`prompt_identity`, `outfit`) and the approved picture
  `play/assets/portraits/<id>.webp`. The portrait shows only the top half: decide trousers and shoes that fit the
  role, no logos.
- Work folder `D:\AI\characters\<name>\` with `NOTES.md`, `backup\` (the character's old GLBs if any, plus the
  shared files as they were), `concepts\`, `tripo\`, `mixamo\`, `rigged\`, `check\`, `downloads\`.
- **Scripts: copy them from the closest finished character's folder** (same sex, similar clothes or accessories),
  then rename ids and paths. Closest precedents: open shirt or jacket → Aisha, Kenji, Mei; glasses → Raj;
  jewellery → Sarah; head covering or long cardigan → Noor; skirt or blazer → Elena, Diana, Rena, Priya.
  Do not carry over one-off patch scripts from `old\`.
- Read `D:\AI\characters\_factory\LESSONS.md` from "stan v5" onwards.

## Steps
1. **Gemini views** (owner's account in Chrome; signed out → "Continue with Google"). From the portrait: full-body
   T-pose, palms down, plain white background, same painted style; front, left side and back (right = left
   mirrored, unless the character is asymmetric, like a side braid: then ask for both sides). Empty hands.
   **Draw the character WITHOUT thin accessories** (glasses, earrings, pendant, chain, headphones, ear cuff): Tripo
   turns them into lumps and smears, and clean eyes and ears come out only if they were never in the picture.
   `declutter.py` removes loose hair tips → `concepts\*_v2.png`. Check the views agree with each other and with
   the portrait, and that the body is not heavier than the portrait suggests.
2. **Tripo Studio** (Pro, H3.5, multi-view image to 3D): 70 credits a generation; note the balance before and
   after. Download the GLB → `tripo\<id>_raw.glb`. Never click buy, upgrade or subscribe.
3. **Mixamo**: upload (`to_mixamo.sh`), Standard Skeleton (65 bones), symmetry on. Put the wrist markers on bare
   wrist, not on a cuff (a 33-bone rig came back otherwise). Download FBX, In Place, with skin, 30 fps:
   - walk: search "walking", card "Walking", description "Walking With A Swagger", 31 frames;
   - run: search "running", card "Running", description "Running With Intention", 21 frames.
   The same two clips serve men and women (measured: identical); only the body and arm spread differ.
   Mixamo holds ONE character per account session: check the preview shows the right character before each
   download.
4. **Rig and reduce**: `build_rig.sh` (fingers curled by `curl_fingers.py`) → `thin*.py` / `trim.py` where
   needed → `prep_fix.py` (about 46,000 faces, ankles 17 cm apart).
5. **Re-bake, always**: `rebake.py` gives the reduced mesh a NEW texture layout and bakes the colours from the
   full-detail Tripo model, then `geom.py`. Reducing the mesh while keeping the old layout stretches the texture:
   that was the cause of Maya's eyebrow mark and of ragged collars. Paint repairs do not cure it.
6. **Labels, paint, fit** (`go.sh l` or the folder's equivalent): `labels.py` (which surface is skin, hair, each
   garment) → `paint.py` (one skin tone across face, jaw and neck; clean hairline, ears, collar and garment
   edges; fill unbaked magenta or pink texels) → `uvfix.py`:
   - take in open shirts, jackets, cardigans and wide sleeves by 1 to 3 cm (up to 14 % on sleeves) so the arms can
     hang close without fusing;
   - build accessories as small clean geometry bound to a bone: glasses, studs, ear cuff → Head; pendant, chain,
     glasses on a chain → the chest weights of the garment under them; headphones round the neck → Spine2.
     **Glasses must be fitted to the face**: rims sized to the eye sockets, just under the brows, about 14 mm in
     front of the eyes, tilted and curved with the face, a bridge and nose pads, arms along the temple and over
     the top of each ear. Check them from both 3/4 views, both sides and from above; from the front a floating
     pair looks fine.
7. **Install**: `build.sh install` runs `shade_tex.py` (per-surface brightness: trousers about x0.68, hair about
   x1.22, deep skin about x0.80; pull saturated colours back to the portrait), exports at 1024, compresses and
   copies `<id>.glb`, `<id>_walk.glb`, `<id>_run.glb` into `play/assets/characters/`. Target under 1 MB.
   Then make the light copy: `bash D:/AI/tools/gltf/character_lod_all.sh <game>/play/assets/characters <id>` writes
   `<id>_lod.glb` (about 8,000 triangles for normal distance, 3,400 for far away; the game downloads this one first and
   the original only for a close look on High, `play/characters/lod.js`). Run it again after every change to `<id>.glb`,
   commit it with the model, and look at the character at 1.6, 5 and 15 m on Low graphics. Small separate pieces
   (glasses, chain, studs) are kept whole by the script; check they are there.
   Magnify the far face 4x: a dark patch over a cheek means too few corners there (the far body is coloured per corner). The
   script gives the face about 1,250 of the 3,400 triangles; if a rig hangs the face on another bone than head or neck, it misses it.
8. **Manifest**: `set_manifest.py '<idlePose json>' '<walkArmSpread json>' [walk m/s] [run m/s]` with the values
   from `posture.mjs --tune <id>`: `ownArmMotion: true`, `extraAnimations`, `clipSpeeds`, `"lod": "<id>_lod.glb"`. Leave `gaitAudit` off
   (raw Mixamo clips fail 15 to 24 gait rows; the owner accepted that). Aim for an arm hang near 16°; 24° passes
   the audit but looks like holding the arms out.
9. **Casting**: `npcCasting.js` → own model, the generic body as `fallbackAssetId`. In `play/play.js` remove any
   `rig:` on the NPC's own line (it overrides the casting; found on Rena's and Priya's `STORY_MENTORS` lines) and,
   if the character stands in the finale ceremony, add the model to the Floor M preload. For a background
   character placed near a story NPC, keep at least 2.6 m between them or the talk key picks the wrong one.
10. **Notes**: `NOTES.md` in the work folder (steps, values, what is left weak, how to undo), a dated section in
    LESSONS.md, a short section in the game's `RESUME.md`.

## Checks
- `posture.mjs --id <id>`: every row must pass. `gait.mjs` and `proportions.mjs --ref <generic>.glb`: report
  only. `smoke.cjs`, `layout.cjs`, `spatial.cjs`, `data-consistency.cjs`: exit 0.
- **Look in the game** (headless Chrome: playwright-core in `D:/AI/tools/playwright`, `--use-angle=d3d11`,
  `?audit=world`; `shots.mjs high|low`, `generic.mjs`): body front, 3/4, side, back; walking front and side;
  face front and both 3/4; neck all round; both ears; hair or head covering from both sides and back; each
  accessory from the side; hands; the dialogue box with the portrait; low graphics; one other wearer of the
  generic body to confirm it is unchanged. For a head covering also turn and nod the head.
- **Contact sheet** `check\sheet.png` (`sheet.py`): portrait, design views, Tripo model, then those game views.
  The lead session looks at the sheet itself before anything is shown or committed.
- **What decides a fix round**: anything visible at dialogue distance (floating glasses, wide arms, a mark on the
  face, a ragged collar seen from the front, wrong skin tone). Chips and facets that need an extreme close-up are
  listed as weak points and left. Fix rounds use no Tripo credits; two rounds have always been enough.
- Still unchecked on every character so far: running watched by eye, a real phone, the offline zip.

## Several characters at once (owner, 2026-12-24: "let's create the characters in parallel")
Four agents built Sarah, Raj, Mei and Noor together without a clash. Rules given to each:
- own browser tabs only; a new Gemini chat each; uploads named `<id>_...`; never touch another character's item;
- Mixamo is the bottleneck (one character per session): wait until the other's walk and run are downloaded
  before replacing it, and verify preview and file before use;
- move only your own files out of `Downloads`;
- shared files (`manifest.json`, `npcCasting.js`, `RESUME.md`, LESSONS.md): re-read, one small edit to your own
  lines, verify the JSON parses and the others' entries are intact; never restore them whole from `backup\`;
- temp files inside the own work folder; never kill a process you did not start;
- the Tripo balance is shared: cap each character (150) and expect the balance to drop by more than your spend.
Characters finishing at the same time share the manifest and casting files, so they go into one commit unless
hunks are staged separately.

## Commit
Full audit (`scripts/audit/run-all.sh`, expected 213 findings, all hero*/heroine* rows), `git add -u` plus the
three GLBs by name, commit, push (owner, 2026-12-23: commit and push each finished character step without
asking). Remind the owner: NAS `git pull`, then the offline zip.
