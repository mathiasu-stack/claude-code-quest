---
name: world-building
description: Make environment and prop assets for Claude Code Quest and place them in rooms — new furniture or decoration GLBs, procedural builders, walls/signs/posters, room layouts in data/rooms.js, the in-game room editor, asset size and texture budgets. Use for "add a vending machine to the lobby", "build a new room", "move the desks", "make a prop", or any change to what stands in the 3D office.
---

# World building (props, rooms, placement)

A map to the existing code and docs; update those, not this skill.

| What | Where |
|---|---|
| Room data (every wall, prop, builder, sign, poster per room) | `data/rooms.js` (`window.ROOMS`, written by the editor) |
| Entry types (`decoration`, `builder`, `wall`, `floor_plate`, `wall_sign`, `poster`, `clutter`, `ceo_portrait`) | header of `play/world/roomsLoader.js` |
| GLB props: id → file, loading, procedural fallback | `play/decorations/decorationAssets.js` (`FILES`) |
| Procedural props and compound rooms | `play/decorations/*.js`, `play/world/*.js`, interactive objects `play/world/objectTypes/` |
| Draggable parts of compound builders | `play/world/compoundChildren.js` → `data/compound_overrides.js` |
| NPC position/facing overrides | `data/npc_overrides.js` |
| Room editor | `play/editor/roomsEditor.js` (header explains it) |
| Chapter → floor → room → NPC slot | `engine/layout.js` (8 lesson NPCs per room, audit `layout::4.4`) |
| Story duties of props (inspect texts, staged moments) | `data/story_docs.js`, `design/story/` — see the **story-writing** skill |

## Commercial-safe rules (the owner will sell this game)
Same as for characters: no FLUX dev ControlNet (`-Pose`), no `image_to_3d.py --engine pixal3d` (MoGe-2), no
Hunyuan3D, no FLUX Kontext dev, no SMPL/SMPL-X/VPoser, no assets from sites without a licence that allows
commercial use (CC0 / owner-paid is fine; note the source), no real brands or logos on props.
The full list and current licences: `D:\AI\tools\CHARACTER-PIPELINE.md`.

## Making a GLB prop
- The current props are Meshy-generated, kept raw in `play/assets/decorations/_originals/` (gitignored) and
  optimised in place by `scripts/optimize-decorations.sh` (meshopt, simplify 0.5, textures 1024 px). That
  script needs the `gltf-transform` CLI, which is not installed on the Windows PC: ask before installing it.
- Local route (this PC): a concept picture (FLUX.1 schnell `generate-image.ps1`, or the owner's Gemini) →
  `image_to_3d.py <picture> --faces <n>` (TRELLIS.2) → check scale/orientation in Blender → optimise.
- Too heavy (over about 15,000 triangles)? `node D:/AI/tools/gltf/prop_lite.mjs in.glb out_lite.glb <triangles>`
  makes a lighter copy; compare the two pictures before switching `FILES`. Wall and floor pictures ship as
  WebP plus a `-512.webp` for low graphics.
- Budget, from what ships today: 24 props total 8.8 MB, typically 300–500 KB each, the largest (desk) 1.3 MB;
  textures at most 1024 px. Anything bigger needs a reason. Expensive effects are gated on `isLowGraphics()`
  (`play/lighting/quality.js`), never on `isMobile()`.
- Files: lowercase snake_case `play/assets/decorations/<id>.glb`, the same `<id>` in `FILES`. No spaces in
  file names (save_server.py never serves space-named GLBs). A new top-level folder must be added to
  `save_server.py`'s allowlist or it will 404.

## Placing things
- **Room editor**: admin only. Open the game from `http://ds925-urlacher:8888` or the LAN URL, **never the
  ts.net (Funnel) URL** — public traffic gets 404 on `/save`. Admin button + passcode → "Edit Rooms" → drag,
  rotate, size → "💾 Save Permanently" (writes `data/rooms.js` etc. through `/save`) or "Export Layout"
  (clipboard/download, paste into `data/rooms.js`). Compound builders' inner parts persist via
  `compound_overrides.js`.
- **By hand**: add an entry to the room's `objects` in `data/rooms.js` (positions in metres, `rotY` radians,
  `wallH` = 3.8).

## Checks
- `PATH="/c/Program Files/nodejs:$PATH" bash scripts/audit/run-all.sh` — or the **asset-audit** agent for a
  summary. The spatial audit (`scripts/audit/README.md` → "Spatial") reads literal positions in the decoration
  and world scripts: crowded NPCs, overlapping wall fixtures, wall slits, floating objects, missing boundary
  colliders. It does not see `data/rooms.js` layouts.
- After moving furniture or editing rooms, colliders, builders or NPC slots: the **world-audit** agent
  (`scripts/audit/world.mjs --floor N --selftest`, about a minute per floor in headless Chrome). It measures the
  built scene: floating props, colliders wider than their furniture, NPCs inside furniture or out of reach.
- Look at it in the game, desktop and low graphics.
- Cameras (`play/ui/dialogueCamera.js`, `promotionCamera` and `followCamera` in `play/play.js`): after moving
  furniture near people, look at a conversation, a promotion beside a wall and the ending, with Reduce motion too.
  Every stand-in in the ending (`fin-*`) needs a row in `play/characters/npcCasting.js`, or a stranger speaks.
- Commit only through the **release** skill.
