import * as THREE from 'three';
import { LightingManager } from './lighting/manager.js';
import { isMobile } from './lighting/mobile.js';
import {
  isLowGraphics, wantsAntialias, effectivePixelRatio, noteFrame, noteLoadHitch, holdSampler, shadowsFrozen, isAutoDowngraded, setGraphicsMode, resetSampler, probeHardware,
} from './lighting/quality.js';
import { PostFxPipeline } from './postfx/composer.js';
import { letSleep } from './world/stillMatrices.js';
import { Batcher } from './world/batch.js';
import { DustMotes } from './lighting/dust-motes.js';
import { buildSkyEnvTexture, disposeEnv } from './lighting/envProbe.js';
import { audio } from './audio/AudioManager.js';
import {
  playFootstep, playJumpGrunt, playLandThud,
  playUi, playDialogueBlip, blipPitchForNpc,
  playAchievementChime, playLevelUpFanfare, playPpPing,
  playKcCorrectTone, playKcIncorrectTone, playCrowdCheer,
  playClearanceChime, playAnomalySting, playFloorMChime, updateServerHum,
  playElevatorRide,
} from './audio/procedural.js';
import { mountAudioSettings, unmountAudioSettings } from './audio/settings.js';
import { startAmbience, stopAmbience, tickAmbience, applyStoryTierAudio } from './audio/ambience.js';
import { speakLine, stopVoice, setVoiceEnabled, isVoiceEnabled } from './audio/voice.js';
import { attachFace, updateFace, setExpression } from './characters/face.js';
import { attachCartoonFace, updateCartoonFace, setCartoonExpression } from './characters/cartoonFace.js';
import { attachFlatFace, updateFlatFace, setFlatExpression, talkPulse } from './characters/flatFace.js';
import { getFaceConfig, FACE_CONFIGS } from './characters/faceConfigs.js';
import { getLookForNpc } from './characters/npcLooks.js';
import { buildPlayerLook } from './characters/playerLook.js';
import { applyIdle } from './characters/idleAnimations.js';
import { unmountCustomization } from './characters/customization.js';
import { playerRigId, playerCharacter, LOOK_LADDER } from './characters/lookLadder.js';
import { getAssetLoader } from './characters/assetLoader.js';
import { makeGltfCharacter } from './characters/gltfCharacter.js';
import { tickCharacters, manageShadows } from './characters/lod.js';
import { resolveAssetForCharacter, CAST_OVERRIDES } from './characters/npcCasting.js';
import { createLoadingOverlay } from './characters/loadingOverlay.js';
import { PRIO, busy as modelsLoading, trackItem } from './loadQueue.js';
import { decorateReception } from './decorations/reception.js';
import { decorateLibrary, decorateLibraryAnomalies } from './decorations/library.js';
import { buildReceptionCenterpiece } from './decorations/receptionCenterpiece.js';
import { buildPosterTexture } from './decorations/shared.js';
import { preloadDecorations, lobbyFiles, makeDecoration, hasDecoration, whenDecoration, decorationFootprint, kitCollider, kitParts } from './decorations/decorationAssets.js';
import {
  bevelBox, buildChair, contactShadowTexture, addContactShadow, buildDesk, buildMonitor, buildPlant,
  buildWaterCooler, buildCouch, buildFilingCabinet, buildBookshelf, buildLibraryCounter, buildTable, buildLamp, buildShelving,
} from './world/furniture.js';
import { loadRoom, roomModels, registerRoomBuilder, registerSharedHelpers } from './world/roomsLoader.js';
import { mountToolbar as mountEditorToolbar, enterEditMode as enterRoomEdit,
         exitEditMode as exitRoomEdit, isEditorActive as isRoomEditorActive,
         isEditorDragging as isRoomEditorDragging,
         exportLayout as exportRoomLayout,
         savePermanently as savePermanentlyEdits } from './editor/roomsEditor.js';
import { SkyDome, getSkyPresetForZone } from './world/sky.js';
import { buildReceptionCeiling, buildLibraryCeiling, floorPatternTexture } from './world/ceilings.js';
import { ContactShadows } from './world/contactShadows.js';
import { officeCity } from './world/cityView.js';
import { buildDoubleDoor, DOOR_PAINT } from './world/door.js';
import { buildLobbyFloor, lobbyColliders } from './world/lobby.js';
import { buildOpsCentre, buildTowerModel, buildBoardTable, buildArrival, dressBoardroom, ARRIVAL_WALL } from './world/landmarks.js';
import { SIGN_FONT, plaqueSign, setRoomTitles, resetSigns, fadeSigns, entranceSigns, floorMarks, roomWallSign, doorSign, buildDirectory, signageColliders } from './world/signage.js';
import { officeSurfaces, preloadSurfaces, surfaceFiles, dressWestRoom, dressPartitions, surfaceColliders, fadeColumns, dressLobby, buildPlinth, footSurfaceAt } from './world/surfaces.js';
import { buildAtrium } from './world/atrium.js';
import { buildElevator } from './world/elevator.js';
import { buildFloorM, buildCableTrays } from './world/floorM.js';
import { showTitleCard } from './ui/titleCard.js';
import { CeremonyManager } from './ceremony/ceremonyManager.js';
import {
  registerInteractable, clearInteractables,
  updateInteractables, listInteractables,
} from './world/interactables.js';
import { buildComputer } from './world/objectTypes/computer.js';
import { buildBook } from './world/objectTypes/book.js';
import { buildWhiteboardObject } from './world/objectTypes/whiteboard.js';
import { buildServerRack } from './world/objectTypes/serverRack.js';
import { buildDemoScreenObject } from './world/objectTypes/demoScreen.js';
import { buildPhone } from './world/objectTypes/phone.js';
import { buildModelConsole } from './world/objectTypes/modelConsole.js';
import { buildDispatchBoard } from './world/objectTypes/dispatchBoard.js';
import { buildPlaybookBoard, PLAYBOOK_PIECES } from './world/objectTypes/playbookBoard.js';
import { buildProductLabBench } from './world/objectTypes/productLabBench.js';
import { openProductLab, isProductLabOpen } from './ui/productLab.js';
import { buildPermissionsPanel } from './world/objectTypes/permissionsPanel.js';
import { buildReadableNote } from './world/objectTypes/readableNote.js';
import { buildTeamPhotosWall, buildEotmCorkboard } from './world/objectTypes/wallDocument.js';
import { buildSeatsDashboard } from './world/objectTypes/seatsDashboard.js';
import { buildTokenCounter, resetTokenCounter } from './world/objectTypes/tokenCounter.js';
import { buildRecMirror } from './world/objectTypes/recMirror.js';
import { LESSON_DELIVERY } from './world/lessonRegistry.js';
import { mountLessonOverlay, unmountLessonOverlay, restoreLessonOverlay, closeOrShrink } from './lessons/overlay.js';
import { buildReceptionWindows, buildLibraryArchedWindow, buildReceptionHallway } from './world/depth.js';
import { createGarden } from './world/garden.js';
import { buildPlayerDesk, DESK_FOOTPRINT } from './world/playerDesk.js';
import { PLAY_AREA, GARDEN } from './world/gardenLayout.js';
import { createStations } from './world/stations.js';
import { Wayfinder, clearSight } from './world/wayfinding.js';
import { TimeOfDay } from './world/timeOfDay.js';
import { LiveAgents, AMBIENT_IDENTITIES } from './world/liveAgents.js';
import { NameTagSystem, showSpeechBubble, nameTagHeight } from './ui/nameTags.js';
import { openPlanModeExercise, isPlanModeOpen } from './ui/planModeExercise.js';
import { portraitSoon } from './ui/portraitStudio.js';
import { applyBust, clearBust } from './ui/bustPortraits.js';
import { setCrowdRoster, tintPortrait } from './characters/crowdLooks.js';
import { createDialogueCamera } from './ui/dialogueCamera.js';
import Story from './story/storyState.js';
import {
  initSceneRunner, registerSceneActions, runScene,
  isSceneActive, advanceScene, chooseScene, abortScene,
} from './story/sceneRunner.js';
import { initDocViewer, openDocument, isDocumentOpen } from './story/docViewer.js';
import { createStage } from './story/staging.js';
import { reducedMotion } from './ui/motion.js';
import { currentFilm } from './cinematic/intro.js';
import { FilmStage } from './cinematic/stage.js';
import {
  held, isKey, keyToken, inputMode, trackInput, typingIn, promptWords, helpWords, keyLabel, onControlsChange, closeControls, isControlsOpen,
} from './ui/controls.js';
import { lookSpeed, lookInverted } from './ui/lookPrefs.js';
import { topLayer, mountTopLayer, unmountTopLayer, focusWorld, tickTopLayer } from './ui/topLayer.js';
import { createWalkTo } from './ui/walkTo.js';
import { mountHints, unmountHints, showHint } from './ui/hints.js';
import { mountHud, unmountHud, announceSpeech, announceGuide, tagKeepOut, hudInfo, showHudInfoOnce, isHudInfoOpen, setHudBusy, hudInfoMoved } from './ui/hud.js';

// ─── Tier outfits (player) ────────────────────────────────────────────────────
const OUTFITS = [
  { shirt: 0xb0bec5, pants: 0x37474f, label: 'Intern' },
  { shirt: 0x90caf9, pants: 0x37474f, label: 'Junior Hire' },
  { shirt: 0x81d4fa, pants: 0x263238, label: 'Associate' },
  { shirt: 0xa5d6a7, pants: 0x263238, label: 'Engineer' },
  { shirt: 0xffe082, pants: 0x263238, label: 'Senior' },
  { shirt: 0xff8a65, pants: 0x1a237e, label: 'Lead' },
  { shirt: 0xce93d8, pants: 0x1a237e, label: 'Principal' },
  { shirt: 0xffd54f, pants: 0x4a148c, label: 'Director' },
];

// ─── NPC roster ──────────────────────────────────────────────────────────────
// Each NPC teaches exactly ONE lesson (or runs the practical test).
const NPCS = [
  // ── Zone 1: Onboarding office (chapter 1) ────
  {
    id: 'linda',  zone: 1, pos: [0, -7], face: 0,
    name: 'Linda Park', role: 'HR Director', portrait: '👩‍💼',
    chapterId: 'ch01', lessonId: 'ch01-l01', kind: 'lesson',
    look: { skin: 0xfdd9b5, hair: 0x4a2c0f, hairStyle: 'bun', shirt: 0xd05a7e, pants: 0x263238, glasses: false, prop: 'clipboard', face: 'round', expression: 'kind', accent: 0xb71c1c, gesture: 'wave' },
    intro: "Welcome to Kedash Corp! I'm Linda from HR. Before you can start work, let's cover the basics — what Claude Code actually IS. This won't take long.",
    nextHint: "Done with me? Marcus is in the IT room, through the door on the west side of the lobby. He'll get you set up. And when you want fresh air: the back door of this lobby leads to the Prompt Garden, where three small jobs are waiting.",
  },
  {
    id: 'marcus', zone: 1, pos: [-15, -8], face: 0,
    name: 'Marcus Webb', role: 'IT Setup Lead', portrait: '👨‍🔧',
    chapterId: 'ch01', lessonId: 'ch01-l02', kind: 'lesson',
    look: { skin: 0x8d5524, hair: 0x1a1a1a, hairStyle: 'short', shirt: 0x6b8090, pants: 0x263238, glasses: true, prop: 'tablet', beard: true, face: 'sharp', expression: 'focused', accent: 0x1565c0, gesture: 'glasses' },
    intro: "Hey there, new hire. Marcus, IT. Let's get the actual software on your machine — installation and setup. Pull up a chair.",
    nextHint: "All set up? Aisha is back in the lobby, by the sofas on the east side. She'll show you your first session.",
  },
  {
    id: 'aisha', zone: 1, pos: [6, -3], face: -Math.PI / 2,
    name: 'Aisha Mehta', role: 'Senior Engineer', portrait: '👩‍💻',
    chapterId: 'ch01', lessonId: 'ch01-l03', kind: 'lesson',
    look: { skin: 0xc68642, hair: 0x1a1a1a, hairStyle: 'long', shirt: 0xa6d4ff, pants: 0x37474f, glasses: false, prop: 'mug', face: 'round', expression: 'happy', accent: 0xff7043, gesture: 'typing' },
    intro: "Hi! I'm Aisha. Forget the manual — let me walk you through your first real Claude session. We'll just open it up and try things.",
    nextHint: "Now find Kenji on the west side of the lobby, by the sofa — he'll explain the interface in detail.",
  },
  {
    id: 'kenji',  zone: 1, pos: [-6, 3], face: Math.PI / 2,
    name: 'Kenji Tanaka', role: 'UX & Interface Lead', portrait: '🧑‍🎨',
    chapterId: 'ch01', lessonId: 'ch01-l04', kind: 'lesson',
    look: { skin: 0xf1c27d, hair: 0x2e1f0e, hairStyle: 'short', shirt: 0xb9e2bb, pants: 0x263238, glasses: true, prop: 'tablet', face: 'dot', expression: 'smug', accent: 0x6a1b9a, gesture: 'gesture' },
    intro: "Yo. Kenji. Now that you've poked at it, let me actually walk you through the interface so you know what every part does.",
    nextHint: "Almost there. Diana, over by the east windows, has one more important thing — about how this training stays valid.",
  },
  {
    id: 'diana',  zone: 1, pos: [6, 3], face: -Math.PI / 2,
    name: 'Diana Foley', role: 'Compliance Officer', portrait: '👩‍⚖️',
    chapterId: 'ch01', lessonId: 'ch01-l05', kind: 'lesson',
    look: { skin: 0xfdd9b5, hair: 0xb87333, hairStyle: 'short', shirt: 0xfff0a3, pants: 0x4a148c, glasses: true, prop: 'clipboard', face: 'sharp', expression: 'stern', accent: 0x4a148c, gesture: 'clipboard' },
    intro: "I'm Diana, Compliance. One quick thing before you graduate this floor: this training has a shelf life. Let me explain why.",
    nextHint: "Now go and see Sarah Chen by the back door. She runs the chapter test.",
  },
  {
    id: 'ines',   zone: 1, pos: [2, -4], face: 0, kind: 'flavor',
    name: 'Ines', role: 'Visitor, age 9', portrait: '👧',
    look: { skin: 0xfdd9b5, hair: 0x4a2c0f, hairStyle: 'braid', shirt: 0xf5f5f0, pants: 0x111111, glasses: false, prop: null, face: 'round', expression: 'happy' },
    intro: "Hi! I'm Ines. I'm 9. My dad works here on the third floor — he said I have to wait until his big meeting is done. The chairs spin really fast if you push hard! Are you a real engineer?",
    nextHint: "",
  },

  // ── Kedash Protocol lobby actors (TWIST1-02) ────
  // Guaranteed carriers of the six-line ambient set (data/story_ambient.js,
  // intro resolved at spawn via ambientSlot) AND the staging cast for the
  // TWIST 1 scene. Folderman walks a slow lobby loop (liveAgents ROUTINES);
  // Tania + partner hold the reception water cooler at [-9.5, -2.8].
  {
    id: 'folderman', zone: 1, pos: [7, -1], face: Math.PI, kind: 'flavor',
    name: 'Stan Vesely', role: 'Kedash Staff', portrait: '🧑‍💼',
    ambientSlot: 0, folderProp: true,
    look: { skin: 0xfdd9b5, hair: 0x2c1810, hairStyle: 'side-part', shirt: 0x90a4ae, pants: 0x37474f, glasses: false, prop: null, face: 'round', expression: 'neutral' },
    intro: "Busy week. They say the new cohort starts soon.",
    nextHint: "",
  },
  {
    id: 'tania', zone: 1, pos: [-8.6, -2.1], face: -2.2, kind: 'flavor',
    name: 'Tania', role: 'Kedash Staff', portrait: '👩‍🦰',
    ambientSlot: 2,
    look: { skin: 0xf1c27d, hair: 0xb87333, hairStyle: 'ponytail', shirt: 0xffcc80, pants: 0x37474f, glasses: false, prop: 'mug', face: 'round', expression: 'happy' },
    intro: "Coffee on three is better. Don't ask me why.",
    nextHint: "",
  },
  {
    id: 'partner', zone: 1, pos: [-8.8, -3.8], face: -0.6, kind: 'flavor',
    name: 'Arno Beck', role: 'Kedash Staff', portrait: '👨‍💼',
    ambientSlot: 1,
    look: { skin: 0x8d5524, hair: 0x1a1a1a, hairStyle: 'short', shirt: 0x80cbc4, pants: 0x263238, glasses: true, prop: null, face: 'sharp', expression: 'neutral' },
    intro: "Did you see the Q3 numbers? …Me neither, ha.",
    nextHint: "",
  },

  // ── Kedash Protocol finale cast (FIN-03 / FIN-07) ────
  // Maya lives on Floor M until the finale ceremony has been seen, then
  // permanently near reception (floorForNpcDef resolves this). Rig is
  // her own maya.glb (2026-12-23).
  {
    id: 'maya', zone: 1, pos: [4.0, -7.6], face: Math.PI / 2, kind: 'flavor',
    name: 'Maya Kedash', role: 'CEO', portrait: '👩‍💼',
    look: { skin: 0xfdd9b5, hair: 0x3a2a1a, hairStyle: 'bun', shirt: 0x8d6e63, pants: 0x263238, glasses: false, prop: 'mug', face: 'sharp', expression: 'kind', accent: 0xc9a44c },
    intro: "Downstairs. They're waiting — I'm right behind you.",
    nextHint: "",
  },
  // The §5.5 NEW ARRIVAL at the lobby doors — epilogue only
  // (spawnNPCsForFloor skips this def until the finale is seen).
  {
    id: 'newhire', zone: 1, pos: [9.2, 3.5], face: Math.PI, kind: 'flavor',
    epilogueOnly: true,
    name: 'New Arrival', role: 'Visitor', portrait: '🧑‍💼',
    look: { skin: 0xc68642, hair: 0x1a1a1a, hairStyle: 'short', shirt: 0x37474f, pants: 0x263238, glasses: false, prop: null, face: 'round', expression: 'neutral' },
    intro: "Sorry — is this the Kedash Corp orientation? I'm supposed to—",
    nextHint: "",
  },

  {
    id: 'sarah',  zone: 1, pos: [0, 8.5], face: Math.PI,
    name: 'Sarah Chen', role: 'Engineering Manager', portrait: '👩‍💼',
    chapterId: 'ch01', testId: 'ch01-test', kind: 'test',
    look: { skin: 0xf1c27d, hair: 0x1a1a1a, hairStyle: 'short', shirt: 0x2c3a8f, pants: 0x263238, glasses: false, prop: 'badge', face: 'sharp', expression: 'focused', accent: 0xc9a44c, gesture: 'foottap' },
    intro: "Alright, last hurdle for this chapter. I'm Sarah, the engineering manager. Take the Quiz, or do the hands-on test: make a practice folder and have Claude write its first file in it. Pass either one and the Knowledge Library door opens.",
    nextHint: "Nice work. The Knowledge Library is open: take the west door and follow the red carpet past the IT room to the green door.",
  },

  // ── Zone 2: Knowledge Library (chapter 2) — coords in library at z=12..32 ──
  {
    id: 'elena',  zone: 2, pos: [-5, 18], face: Math.PI / 2,
    name: 'Dr. Elena Vasquez', role: 'Chief Strategist', portrait: '👩‍🏫',
    chapterId: 'ch02', lessonId: 'ch02-l01', kind: 'lesson',
    look: { skin: 0xfdd9b5, hair: 0xc0c0c0, hairStyle: 'long', shirt: 0xdba9e0, pants: 0x1a237e, glasses: true, prop: 'book', face: 'sharp', expression: 'smug', accent: 0x6a1b9a, gesture: 'reading' },
    intro: "Welcome to the Business Brain, kid. Elena. Doctor, technically. Forget clever prompts. What counts is one place where the company writes down what it knows, and Claude reads it. That's a Business Brain.",
    nextHint: "Raj is right beside me. He'll show you how to actually structure one.",
  },
  {
    id: 'raj',    zone: 2, pos: [5, 18], face: -Math.PI / 2,
    name: 'Raj Patel', role: 'Information Architect', portrait: '🧑‍💼',
    chapterId: 'ch02', lessonId: 'ch02-l02', kind: 'lesson',
    look: { skin: 0xc68642, hair: 0x2b1d0e, hairStyle: 'short', shirt: 0xa3def9, pants: 0x263238, glasses: true, prop: 'book', face: 'round', expression: 'kind', accent: 0x37474f, gesture: 'reading' },
    intro: "Knowing what a Business Brain is doesn't help if you can't lay one out. I'm Raj — let me show you how to structure the folder.",
    nextHint: "Next is Mei, beside me. She'll walk through how it actually plays out day-to-day.",
  },
  {
    id: 'mei',    zone: 2, pos: [0, 24], face: Math.PI,
    name: 'Mei Chen', role: 'Practitioner', portrait: '👩‍💻',
    chapterId: 'ch02', lessonId: 'ch02-l03', kind: 'lesson',
    look: { skin: 0xf1c27d, hair: 0x1a1a1a, hairStyle: 'bun', shirt: 0xffa388, pants: 0x263238, glasses: false, prop: 'mug', face: 'round', expression: 'happy', accent: 0xff5722, gesture: 'typing' },
    intro: "Theory's nice. Let me show you what a real Business Brain looks like in practice on a live project.",
    nextHint: "Last stop: Noor, behind the desk, runs the chapter test.",
  },
  {
    id: 'noor',   zone: 2, pos: [-5, 30], face: Math.PI,
    name: 'Noor Ali', role: 'Senior Librarian', portrait: '👩‍🏫',
    chapterId: 'ch02', testId: 'ch02-test', kind: 'test',
    look: { skin: 0x8d5524, hair: 0x1a1a1a, hairStyle: 'long', shirt: 0xb9e2bb, pants: 0x4a148c, glasses: true, prop: 'clipboard', face: 'sharp', expression: 'kind', accent: 0xc9a44c, gesture: 'clipboard' },
    intro: "Hi. I'm Noor. I run the chapter test here. When you feel sure about the Business Brain, take the Quiz or the hands-on test. The choice is yours.",
    nextHint: "Excellent. That's the Business Brain, done properly.",
  },
];

// ─── Floor / chapter layout ─────────────────────────────────────────────────
// 16 chapters split across 4 floors (4 chapters per floor). Floor 1 holds
// chapters 1-4 in the existing hand-built atrium + library + procedural
// zones at y=0. Floors 2-4 are compact office rooms built at higher Y;
// the elevator shaft passes through all four. Only ONE floor is visible
// at a time — non-current floors get hidden via userData.floor tagging.
// Chapter → floor mapping lives in engine/layout.js (window.Layout), shared
// with engine/progress.js and the audit suite so they can't drift apart.
const FLOORS_TOTAL = window.Layout.FLOORS_TOTAL;
// Floor M (FIN-01/02) — Maya's hidden loft above F4. Story-gated, never
// part of badge/curriculum math: chapter→floor mapping still caps at
// FLOORS_TOTAL; only the Y/clamp helpers know about index 5.
const FLOOR_M_INDEX = 5;
const CHAPTERS_PER_FLOOR = window.Layout.CHAPTERS_PER_FLOOR;
const FLOOR_HEIGHT_Y = 4.5;          // matches elevator.js FLOOR_HEIGHT
function floorBaseY(n) {
  return (Math.max(1, Math.min(FLOOR_M_INDEX, n)) - 1) * FLOOR_HEIGHT_Y;
}
const indexForChapterId = (chId) => window.Layout.indexForChapterId(chId);
const floorForChapterIdx = (idx) => window.Layout.floorForChapterIdx(idx);
const floorForChapterId = (chId) => window.Layout.floorForChapterId(chId);
let currentFloor = 1;
// Mirror currentFloor onto window so the in-game editor's "Add Item"
// spawn picker can pick the right room without needing a play.js
// import. Kept in sync with currentFloor changes below.
try { if (typeof window !== 'undefined') window.__playCurrentFloor = currentFloor; } catch {}

// ─── Zone layout ─────────────────────────────────────────────────────────────
// Each zone is 22m wide and 22m deep. Zones extend along +Z.
// Floor 1's zones occupy z=-11..77 (ch01-04 only). Chapters 5+ are
// rendered on floors 2-4 in compact office rooms (see buildFloorOffice).
const ZONE_COUNT = 16;
// Floor M's lighting zone — deliberately past the 0..15 chapter zones so it
// gets its own identity preset (zone-presets.js FLOORM_PRESET) instead of
// inheriting reception's. Out-of-range consumers all fall back safely:
// getSkyPresetForZone(16) → RECEPTION sky, music → musicPlaceNow()
// (music is stopped on Floor M anyway), ambienceBedForZone(16) → 'office'.
const FLOOR_M_ZONE = 16;
const ZONE_BOUNDS = Array.from({ length: ZONE_COUNT }, (_, i) => ({
  startZ: i * 22 - 11,
  endZ: (i + 1) * 22 - 11,
  centerZ: i * 22,
  chapterId: (window.CURRICULUM || [])[i]?.id || `ch${String(i + 1).padStart(2, '0')}`,
}));

// Room-aware zone lookup. Floor-1 rooms in data/rooms.js carry a
// `zoneIdx` plus a footprint (floor_plate entry, a library_floor
// builder entry, or a template `center`). Those AABBs win over the
// legacy Z-band scan so rooms laid out along the X axis (the west
// wing: library / Files / Plan Mode at x≈-22) resolve to their own
// lighting zone instead of falling through to whatever Z-band they
// happen to overlap. Precomputed once on first call — cheap per frame.
let _roomZoneBoxes = null;
function roomZoneBoxes() {
  if (_roomZoneBoxes) return _roomZoneBoxes;
  _roomZoneBoxes = [];
  for (const room of (window.ROOMS || [])) {
    if (room.floor !== 1 || typeof room.zoneIdx !== 'number') continue;
    let cx = null, cz = null, w = 22, d = 22;
    // An explicit room center wins. Only a plate at ground level can stand in
    // for it: the IT room's ceiling is a floor_plate too, and taking it as the
    // File Workshop's footprint shrank that zone to the IT room.
    const plate = (room.objects || []).find((o) => o.type === 'floor_plate' && o.pos?.[1] < 1);
    if (Array.isArray(room.center)) {
      cx = room.center[0]; cz = room.center[2];
    } else if (plate) {
      cx = plate.pos[0]; cz = plate.pos[2];
      w = plate.size?.w ?? 22; d = plate.size?.d ?? 22;
    }
    if (cx === null || cz === null) continue;
    _roomZoneBoxes.push({
      idx: room.zoneIdx,
      minX: cx - w / 2 - 0.01, maxX: cx + w / 2 + 0.01,
      minZ: cz - d / 2 - 0.01, maxZ: cz + d / 2 + 0.01,
    });
  }
  return _roomZoneBoxes;
}

function zoneIndexAt(z, x) {
  // Callers historically pass only z — default x to the player's
  // current x so the room check works everywhere without touching
  // every call site.
  if (x === undefined && player) x = player.position.x;
  if (x !== undefined && currentFloor === 1) {
    for (const b of roomZoneBoxes()) {
      if (x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ) return b.idx;
    }
  }
  for (let i = 0; i < ZONE_BOUNDS.length; i++) {
    if (z >= ZONE_BOUNDS[i].startZ - 0.01 && z <= ZONE_BOUNDS[i].endZ + 0.01) {
      // Z-bands 1-3 no longer host interior rooms — the library and
      // west wing moved onto the X axis and are claimed by the room
      // AABBs above. Anything still landing in these bands is the
      // outdoor space south of reception: keep it on the bright
      // reception zone instead of resurrecting old interior moods.
      return (i >= 1 && i <= 3) ? 0 : i;
    }
  }
  return -1;
}
// Effective zone for the lighting/sky/music/ambience zone-change handler.
// Floor 1 uses the room-aware z-band lookup. The office floors (2–4) are a
// SINGLE open 36×36 room, so they get ONE stable zone — the floor's base
// chapter (matching the wall theme) — instead of falling through to floor-1's
// z-bands, which flipped zone 0↔1 at z=11 mid-floor and needlessly restarted
// the music + re-applied presets (the "music stops/resumes + lag" when crossing
// a room like the Plan War Room). Floor M routes to its own zone (FLOOR_M_ZONE
// = 16) so it gets a dedicated lighting preset; music stays off there.
function currentZoneIndex() {
  if (!player) return 0;
  // Floor M gets its own identity zone (16, past the chapter zones) instead
  // of the raw z-band lookup, which resolved it to reception's zone 0.
  if (currentFloor === FLOOR_M_INDEX) return FLOOR_M_ZONE;
  if (currentFloor === 1) {
    const z = zoneIndexAt(player.position.z);
    return z >= 0 ? z : 0;
  }
  return Math.min(ZONE_COUNT - 1, (currentFloor - 1) * CHAPTERS_PER_FLOOR);
}
// Zone N is "open" when the test of the chapter at CURRICULUM[N-1]
// is passed. Uses the CURRICULUM array position so the unlock chain
// matches the dashboard order after reshuffles.
function isZoneIdxOpen(idx) {
  if (idx <= 0) return true;
  const ch = (window.CURRICULUM || [])[idx - 1];
  if (!ch) return false;
  const testId = ch.practicalTest?.id || `${ch.id}-test`;
  return isTestDone(testId);
}

// Themes indexed by CURRICULUM array position (new chapter order).
// Position 0 (Onboarding) is hand-built so its theme is null. Each
// chapter's themed name stays attached to its CONTENT, not to a fixed
// zone — e.g. the "Memory Vault" theme follows ch04 wherever ch04
// lands in the order.
const ZONE_THEMES_BY_ID = {
  ch03: { floor: 0xa1887f, wall: 0xefebe9, accent: '#5d4037', title: 'CLAUDE.md Atrium',           metal: 0.05 },
  ch04: { floor: 0x90caf9, wall: 0xe3f2fd, accent: '#1565c0', title: 'Memory Vault',                metal: 0.10 },
  ch05: { floor: 0xa5d6a7, wall: 0xe8f5e9, accent: '#2e7d32', title: 'Communications Hub',          metal: 0.10 },
  ch06: { floor: 0xffcc80, wall: 0xfff3e0, accent: '#ef6c00', title: 'File Workshop',               metal: 0.15 },
  ch07: { floor: 0xce93d8, wall: 0xf3e5f5, accent: '#6a1b9a', title: 'Token Lounge',                metal: 0.20 },
  ch08: { floor: 0xff8a65, wall: 0xffccbc, accent: '#bf360c', title: 'Skill Forge',                 metal: 0.25 },
  ch09: { floor: 0x80cbc4, wall: 0xe0f2f1, accent: '#00695c', title: 'Methodology Lab',             metal: 0.30 },
  ch10: { floor: 0xffd54f, wall: 0xfff9c4, accent: '#f57c00', title: 'Model Engine Bay',            metal: 0.35 },
  ch11: { floor: 0x9fa8da, wall: 0xeceff1, accent: '#283593', title: 'Slash Command Center',       metal: 0.40 },
  ch12: { floor: 0xb39ddb, wall: 0xede7f6, accent: '#311b92', title: 'Plan War Room',               metal: 0.45 },
  ch13: { floor: 0x4dd0e1, wall: 0xe0f7fa, accent: '#006064', title: 'Integration Bay',             metal: 0.50 },
  ch14: { floor: 0xff7043, wall: 0xfbe9e7, accent: '#d84315', title: 'Subagent Dispatch Floor',     metal: 0.55 },
  ch15: { floor: 0xb2dfdb, wall: 0xfff8e1, accent: '#00897b', title: 'Guardrail Lab',               metal: 0.60 },
  ch16: { floor: 0xffd700, wall: 0xfffde7, accent: '#ff6f00', title: 'NAS Server Room',  metal: 0.75 },
};
// The theme floors are soft pastels, but the tone mapping pushes any tint on a
// 36 m plane into electric blue or orange. Keep a hint of the theme over a
// neutral carpet grey.
function officeFloorColor(theme) {
  return new THREE.Color(theme.floor).lerp(new THREE.Color(0xcfcac2), 0.72);
}
const ZONE_THEMES = (window.CURRICULUM || []).map(c => ZONE_THEMES_BY_ID[c.id] || null);

// ─── NPC generator (chapters 3-16) ───────────────────────────────────────────
// Culturally-coherent (first, last, rig) triples. Picking the trio as a
// UNIT (one hash, one pick) replaces the previous independent picks of
// name vs rig, which produced nonsense like a south-asian-female rig
// named "Karim" (Arab male). Last names are aligned to the region too
// so a Karim is Karim Hassan, never Karim Tanaka. The rig field is
// propagated onto npc.look._gltfAsset so npcCasting's id-hash skips.
const PEOPLE_POOL = [
  // Arab male
  { first: 'Karim',  last: 'Hassan',    rig: 'arab_male' },
  { first: 'Bilal',  last: 'Khan',      rig: 'arab_male' },
  { first: 'Omar',   last: 'Mahmoud',   rig: 'arab_male' },
  { first: 'Farid',  last: 'Al-Rashid', rig: 'arab_male' },
  { first: 'Hassan', last: 'Saleh',     rig: 'arab_male' },
  // Hijabi (Arab/Muslim female)
  { first: 'Yara',   last: 'Hassan',    rig: 'hijab_female' },
  { first: 'Samira', last: 'Khan',      rig: 'hijab_female' },
  { first: 'Huda',   last: 'Mahmoud',   rig: 'hijab_female' },
  { first: 'Layla',  last: 'Al-Rashid', rig: 'hijab_female' },
  // South Asian male
  { first: 'Rohan',  last: 'Bhatt',     rig: 'sasian_male' },
  { first: 'Nikhil', last: 'Singh',     rig: 'sasian_male' },
  { first: 'Vikram', last: 'Reddy',     rig: 'sasian_male' },
  { first: 'Arjun',  last: 'Rao',       rig: 'sasian_male' },
  // South Asian female
  { first: 'Kavya',  last: 'Bhatt',     rig: 'sasian_female' },
  { first: 'Uma',    last: 'Singh',     rig: 'sasian_female' },
  { first: 'Anjali', last: 'Reddy',     rig: 'sasian_female' },
  { first: 'Diya',   last: 'Rao',       rig: 'sasian_female' },
  // East Asian male
  { first: 'Jin',     last: 'Zhao',     rig: 'easian_male' },
  { first: 'Hiroshi', last: 'Mori',   rig: 'easian_male' },
  { first: 'Daichi',  last: 'Nakamura', rig: 'easian_male' },
  { first: 'Wei',     last: 'Wong',     rig: 'easian_male' },
  { first: 'Liang',   last: 'Liu',      rig: 'easian_male' },
  // East Asian female
  { first: 'Aiko',  last: 'Nakamura', rig: 'easian_female' },
  { first: 'Xiu',   last: 'Liu',      rig: 'easian_female' },
  { first: 'Emi',   last: 'Mori',   rig: 'easian_female' },
  { first: 'Lin',   last: 'Zhao',     rig: 'easian_female' },
  { first: 'Nari',  last: 'Choi',     rig: 'easian_female' },
  // African male
  { first: 'Kojo',  last: 'Mensah',   rig: 'african_male' },
  { first: 'Femi',  last: 'Adeyemi',  rig: 'african_male' },
  { first: 'Ade',   last: 'Balogun',    rig: 'african_male' },
  { first: 'Tunde', last: 'Asante',   rig: 'african_male' },
  { first: 'Kwame', last: 'Diallo',   rig: 'african_male' },
  // African female
  { first: 'Zara',    last: 'Mensah',  rig: 'african_female' },
  { first: 'Ayo',     last: 'Adeyemi', rig: 'african_female' },
  { first: 'Imani',   last: 'Balogun',   rig: 'african_female' },
  { first: 'Adaeze',  last: 'Asante',  rig: 'african_female' },
  { first: 'Aminata', last: 'Diallo',  rig: 'african_female' },
  // Western male
  { first: 'Ben',    last: 'Andersson', rig: 'western_male' },
  { first: 'Lars',   last: 'Olsen',     rig: 'western_male' },
  { first: 'Sven',   last: 'Schmidt',   rig: 'western_male' },
  { first: 'Hugo',   last: 'Volkov',    rig: 'western_male' },
  { first: 'Felix',  last: 'Dubois',    rig: 'western_male' },
  { first: 'Xander', last: 'Rossi',     rig: 'western_male' },
  { first: 'Vince',  last: 'Garcia',    rig: 'western_male' },
  // Western female
  { first: 'Chiara',  last: 'Rossi',     rig: 'western_female' },
  { first: 'Carmen',  last: 'Diaz',      rig: 'western_female' },
  { first: 'Greta',   last: 'Schmidt',   rig: 'western_female' },
  { first: 'Iris',    last: 'Andersson', rig: 'western_female' },
  { first: 'Anna',    last: 'Volkov',    rig: 'western_female' },
  { first: 'Camille', last: 'Dubois',    rig: 'western_female' },
  { first: 'Esme',    last: 'Lopez',     rig: 'western_female' },
  { first: 'Rita',    last: 'Olsen',     rig: 'western_female' },
  // Second half (2026-12-22): enough people that nobody appears twice. The
  // same Jin Chen used to be a practitioner, an assessor and a reviewer.
  { first: 'Tariq', last: 'Nasser', rig: 'arab_male' },
  { first: 'Samir', last: 'Haddad', rig: 'arab_male' },
  { first: 'Ziad', last: 'Khoury', rig: 'arab_male' },
  { first: 'Salma', last: 'Haddad', rig: 'hijab_female' },
  { first: 'Amira', last: 'Nasser', rig: 'hijab_female' },
  { first: 'Rania', last: 'Khoury', rig: 'hijab_female' },
  { first: 'Dalia', last: 'Saleh', rig: 'hijab_female' },
  { first: 'Rahul', last: 'Iyer', rig: 'sasian_male' },
  { first: 'Sanjay', last: 'Nair', rig: 'sasian_male' },
  { first: 'Kiran', last: 'Desai', rig: 'sasian_male' },
  { first: 'Aditya', last: 'Joshi', rig: 'sasian_male' },
  { first: 'Meera', last: 'Iyer', rig: 'sasian_female' },
  { first: 'Nisha', last: 'Nair', rig: 'sasian_female' },
  { first: 'Lakshmi', last: 'Desai', rig: 'sasian_female' },
  { first: 'Pooja', last: 'Joshi', rig: 'sasian_female' },
  { first: 'Minh', last: 'Tran', rig: 'easian_male' },
  { first: 'Haruto', last: 'Sato', rig: 'easian_male' },
  { first: 'Joon', last: 'Han', rig: 'easian_male' },
  { first: 'Bao', last: 'Lin', rig: 'easian_male' },
  { first: 'Hana', last: 'Sato', rig: 'easian_female' },
  { first: 'Linh', last: 'Tran', rig: 'easian_female' },
  { first: 'Soo-ah', last: 'Han', rig: 'easian_female' },
  { first: 'Jia', last: 'Lin', rig: 'easian_female' },
  { first: 'Kofi', last: 'Boateng', rig: 'african_male' },
  { first: 'Jabari', last: 'Otieno', rig: 'african_male' },
  { first: 'Emeka', last: 'Obi', rig: 'african_male' },
  { first: 'Sipho', last: 'Dlamini', rig: 'african_male' },
  { first: 'Nia', last: 'Boateng', rig: 'african_female' },
  { first: 'Wanjiru', last: 'Otieno', rig: 'african_female' },
  { first: 'Chioma', last: 'Obi', rig: 'african_female' },
  { first: 'Thandi', last: 'Dlamini', rig: 'african_female' },
  { first: 'Marek', last: 'Novak', rig: 'western_male' },
  { first: 'Oscar', last: 'Lindgren', rig: 'western_male' },
  { first: 'Pablo', last: 'Romero', rig: 'western_male' },
  { first: 'Luca', last: 'Conti', rig: 'western_male' },
  { first: 'Ingrid', last: 'Lindgren', rig: 'western_female' },
  { first: 'Petra', last: 'Novak', rig: 'western_female' },
  { first: 'Lucia', last: 'Romero', rig: 'western_female' },
  { first: 'Giulia', last: 'Conti', rig: 'western_female' },
  { first: 'Clara', last: 'Weber', rig: 'western_female' },
];
// Emoji shown on name tags and until the rendered face is ready. Picked by the
// rig's gender: a bearded colleague used to get a woman's emoji.
const portraitFor = (rig, seed) => pick(PORTRAITS.filter(p => p.startsWith(/female/.test(rig) ? '👩' : '👨')), seed);
const PORTRAITS = ['👩‍💼','👨‍💼','🧑‍💼','👩‍💻','👨‍💻','🧑‍💻','👩‍🔬','👨‍🔬','👩‍🏫','👨‍🏫','🧑‍🚀','👨‍🚀','👩‍🚀','🧑‍🎨','👨‍🔧','👩‍🔧','👨‍⚕️','👩‍⚕️','👨‍🍳','👩‍🍳'];
// Role pool for the procedurally-generated NPCs. Each string MUST NOT
// exactly match any player-rank label in the RANKS array above (Intern,
// Junior Hire, Associate, Engineer, Senior, Lead, Principal, Director)
// or the NPC ends up showing the player-tier badge text instead of its
// role — the Diana-as-Intern bug. Audit data::1.1 enforces this.
// 'Engineer' → 'Staff Engineer', 'Principal' → 'Principal Engineer'.
const ROLES_LESSON = ['Senior Engineer','Tech Lead','Architect','Specialist','Principal Engineer','Researcher','Trainer','Practitioner','Coach','Staff Engineer','Strategist','Operator','Maintainer','Designer','Reviewer'];
const SKIN_COLORS = [0xfdd9b5, 0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524];
const HAIR_COLORS = [0x000000, 0x1a1a1a, 0x3e2723, 0x5d4037, 0x8b6914, 0xb87333, 0xc0c0c0, 0xb87333, 0x4a2c0f];
const HAIR_STYLES = ['short','long','bun','short','long','short'];
const SHIRT_PALETTES = [
  0xc44a6e, 0x546e7a, 0x90caf9, 0xa5d6a7, 0xffe082, 0x81d4fa, 0xff8a65, 0xce93d8,
  0x4caf50, 0x00897b, 0x42a5f5, 0xab47bc, 0xec407a, 0xff7043, 0x66bb6a, 0x29b6f6,
];
const PROPS = ['clipboard','tablet','mug','book','badge','clipboard','tablet','book',null,'mug'];
const INTRO_TEMPLATES = [
  "Hey, {name} here. Quick lesson on “{title}” — pull up a chair.",
  "I'll walk you through “{title}”. Won't take long.",
  "“{title}” catches a lot of people out. Let me show you.",
  "Welcome over. My lesson is “{title}”. Ready?",
  "{name}, by the way. Your stop today is “{title}”. Let's dive in.",
  "Good, I cover “{title}”. The short version is: it actually matters more than people think.",
];
const TEST_INTROS = [
  "I run the chapter test for {chTitle}. Quiz or hands-on test, you choose. Confident? Let's go.",
  "One more step and {chTitle} is done: the chapter test. Answer six questions, or build one small thing with Claude.",
  "I look after the chapter test for {chTitle}. Pass the Quiz or the hands-on test, and the next chapter opens.",
];
// {next} = the next lesson colleague's first name. Hints name a person and
// the compass, never a prop: a prop named here ("the demo screens") has to
// exist next to that NPC in every room layout, and often didn't.
const NEXT_HINTS = [
  "Next, find {next} — the compass at the top of the screen points the way.",
  "{next} picks up where I left off. Follow the compass.",
  "Onward — {next} is next. The compass knows where.",
];

function pick(arr, seed) { return arr[(seed * 9301 + 49297) % arr.length]; }
function npcLook(seed) {
  return {
    skin: pick(SKIN_COLORS, seed),
    hair: pick(HAIR_COLORS, seed + 1),
    hairStyle: pick(HAIR_STYLES, seed + 2),
    shirt: pick(SHIRT_PALETTES, seed + 3),
    pants: 0x263238,
    glasses: seed % 3 === 0,
    beard: seed % 5 === 0,
    prop: pick(PROPS, seed + 4),
  };
}

// One colleague per lesson and per assessor, nobody twice, in play order. The
// step is coprime with the pool length and hops between rigs, so neighbours in
// a room look different. Slot = lesson index; the assessor is the last slot.
const PEOPLE_STEP = 29;
function personFor(chapterIdx, slot) {
  let n = slot;
  (window.CURRICULUM || []).slice(0, chapterIdx).forEach((c) => {
    if (!HAND_BUILT_CHAPTER_IDS.has(c.id)) n += c.lessons.length + 1;
  });
  return PEOPLE_POOL[(n * PEOPLE_STEP + 11) % PEOPLE_POOL.length];
}

// Mentors the lessons and story scenes call by name. Without this they were
// played by whoever the generator picked ("I'm Engelhardt", said Luca Conti).
// No `rig`: the model comes from npcCasting.js (Rena, Priya).
const STORY_MENTORS = {
  'ch10-l01': { first: 'Dr. Priya', last: 'Engelhardt', role: 'Head of AI Operations', portrait: '👩‍🔬' },
  'ch14-l01': { first: 'Sam', last: 'Okoye', rig: 'african_male', role: 'Engineering Team Lead', portrait: '👨‍💼' },
  'ch15-l01': { first: 'Rena', last: 'Voss', role: 'Platform Engineer, InfoSec', portrait: '👩‍🔧' },
};

function generateChapterNPCs(chapterIdx) {
  const ch = window.CURRICULUM?.[chapterIdx];
  if (!ch) return [];
  const cZ = chapterIdx * 22;
  const slots = [
    { x: -6, z: cZ - 4, face: Math.PI / 2 },
    { x:  6, z: cZ - 4, face: -Math.PI / 2 },
    { x: -6, z: cZ + 0, face: Math.PI / 2 },
    { x:  6, z: cZ + 0, face: -Math.PI / 2 },
    { x: -6, z: cZ + 4, face: Math.PI / 2 },
    { x:  6, z: cZ + 4, face: -Math.PI / 2 },
    // Overflow row for chapters with more than six lessons. Placed at the
    // north end (the zone runs cZ-11..cZ+11) rather than south, because the
    // test NPC sits at cZ+8.5 and a row at cZ+8 would crowd it.
    { x: -6, z: cZ - 8, face: Math.PI / 2 },
    { x:  6, z: cZ - 8, face: -Math.PI / 2 },
  ];
  const npcs = [];
  const people = ch.lessons.map((l, i) => STORY_MENTORS[l.id] || personFor(chapterIdx, i));
  ch.lessons.forEach((l, i) => {
    const slot = slots[i % slots.length];
    const seed = chapterIdx * 11 + i * 7;
    const person = people[i];
    const tmpl = pick(INTRO_TEMPLATES, seed + 2);
    npcs.push({
      id: `auto-${l.id}`,
      zone: chapterIdx + 1,
      pos: [slot.x, slot.z],
      face: slot.face,
      name: `${person.first} ${person.last}`,
      role: person.role || pick(ROLES_LESSON, seed + 3),
      portrait: person.portrait || portraitFor(person.rig, seed + 4),
      chapterId: ch.id,
      lessonId: l.id,
      kind: 'lesson',
      look: { ...npcLook(seed), _gltfAsset: person.rig },
      // Their own line (TEACHER_GREETINGS in data/story_lines.js); the template
      // only serves a lesson that nobody wrote one for yet.
      intro: storyLinesFor(`auto-${l.id}`)?.greeting || tmpl.replace('{name}', firstName(person.first)).replace('{title}', l.title),
      nextHint: i < ch.lessons.length - 1
        ? pick(NEXT_HINTS, seed + 5).replace('{next}', firstName(people[i + 1].first))
        : `Now find ${personFor(chapterIdx, ch.lessons.length).first}, who runs the chapter test for ${ch.title}. The compass points the way.`,
    });
  });
  // Test NPC at south end (near door to next zone)
  const seed = chapterIdx * 11 + 99;
  const person = personFor(chapterIdx, ch.lessons.length);
  npcs.push({
    id: `auto-${ch.id}-test`,
    zone: chapterIdx + 1,
    pos: [0, cZ + 8.5],
    face: Math.PI,
    name: `${person.first} ${person.last}`,
    role: 'Chapter Test Lead',
    portrait: portraitFor(person.rig, seed + 2),
    chapterId: ch.id,
    testId: ch.practicalTest.id,
    kind: 'test',
    look: { ...npcLook(seed), _gltfAsset: person.rig },
    intro: storyLinesFor(`auto-${ch.id}-test`)?.greeting || pick(TEST_INTROS, seed).replace('{chTitle}', ch.title),
    nextHint: chapterIdx < ZONE_COUNT - 1
      ? `You've passed this one. The compass points to your next chapter.`
      : `You've passed this one. The compass points to the final chapter.`,
  });
  return npcs;
}

// Who shares a room and a body: crowdLooks.js dresses them so that no two match.
setCrowdRoster(() => {
  const cast = [['tania', 'easian_female'], ['partner', 'western_male'], ['newhire', 'western_male']]
    .map(([id, rig]) => ({ id, rig, room: 'lobby' }));
  AMBIENT_IDENTITIES.forEach((p, i) => cast.push({ id: `ambient-${i}`, rig: p.rig, room: 'library' }));
  (window.CURRICULUM || []).forEach((ch, i) => {
    if (HAND_BUILT_CHAPTER_IDS.has(ch.id) || ch.capstone) return;
    for (const n of generateChapterNPCs(i)) if (n.look._gltfAsset) cast.push({ id: n.id, rig: n.look._gltfAsset, room: ch.id });
  });
  return cast;
});

// ─── Module state ────────────────────────────────────────────────────────────
let renderer, scene, camera, clock;
let lighting = null;
let postfx = null;
let dust = null;
let lastZoneIdx = -1;
let footstepAccum = 0; // distance accumulated since last footstep SFX
// Camera yaw uses the SAME rotation convention as player.rotation.y
// (atan2(mx, mz) — see movement code below): θ=π → looking -Z (north).
// This alignment is critical: the auto-follow lerp targets
// player.rotation.y, so they must use the same convention or the lerp
// pulls the camera to the wrong side.
let cameraYaw = Math.PI;
// Camera pitch in radians — 0 = ride-height baseline (matches the
// long-standing fixed-height behaviour), positive = looking down from
// above, negative = looking up from below. Driven by middle-mouse drag
// (see setupInput). Clamped to PITCH_MIN/PITCH_MAX so the camera can't
// flip over or sink through the floor.
let cameraPitch = 0;
// Pitch range is generous (~-70° to ~+83°) so the player can crane up
// at the atrium ceiling or look almost straight down. The camera Y is
// clamped below to keep it from punching through the floor at large
// effDist + extreme negative pitch, so we don't have to make the limits
// conservative here.
const PITCH_MIN = -1.20;    // ~-69° (camera looks up at player from below)
const PITCH_MAX =  1.45;    // ~+83° (camera looks down from nearly overhead)
// By touch the view stops at about 55 degrees down and 20 up, at any zoom: a
// swipe is easily longer than meant, and nobody wants a floor plan by accident.
const touchPitchMax = () => Math.acos(Math.min(1, 3 / (cameraDist * 1.743))) - 0.611;
const TOUCH_PITCH_MIN = -0.7, TOUCH_DIST_MAX = 11, CAM_DIST_HOME = 6.5;
let lastTouchLook = 0;    // when a finger last turned the view
let viewReset = null;     // "Reset view" under way: { t }
function resetCameraView() {
  if (!player) return;
  _yawGoal = { yaw: player.rotation.y, t: 0 };
  viewReset = { t: 0 };
  if (reducedMotion()) { cameraYaw = player.rotation.y; cameraPitch = 0; cameraDist = CAM_DIST_HOME; viewReset = _yawGoal = null; }
}
// Every frame: back to the usual height while a phone player walks, the reset
// itself, and the "Reset view" button, which shows only when there is something to reset.
function tickView(dt, walking) {
  const touch = inputMode() === 'touch';
  if (viewReset) {
    const k = 1 - Math.exp(-dt * 9);
    cameraPitch += -cameraPitch * k; cameraDist += (CAM_DIST_HOME - cameraDist) * k;
    if ((viewReset.t += dt) > 0.8 || cameraTouches.size) viewReset = null;
  } else if (touch) {
    if (walking && !cameraTouches.size && performance.now() - lastTouchLook > 800) cameraPitch += -cameraPitch * (1 - Math.exp(-dt * 0.9));
    cameraPitch = Math.max(TOUCH_PITCH_MIN, Math.min(touchPitchMax(), cameraPitch));
  }
  const b = document.getElementById('play-reset-view');
  if (b) {
    const off = touch && !viewReset && (cameraPitch > 0.3 || cameraPitch < -0.25 || cameraDist > 9 || cameraDist < 4);
    if (b.hidden === off) b.hidden = !off;
  }
}
// True while the user drags the view with the left or middle mouse button:
// suppresses the auto-follow yaw drift so the manual drag isn't fought by the
// player-heading-based lerp.
let mouseLook = false;
let joyFrom = () => false, joyMove = () => {}, joyEnd = () => {}, viewResetListener = null;   // set in setupInput
// Acts out the cues in the story copy while a conversation is open (staging.js).
let dlgCam = null;   // the camera during a conversation (ui/dialogueCamera.js)
let stage = null;
let unsubControls = null;
// Active touch IDs that are panning the camera. Used by the touch-swipe
// look path (mobile analog of middle-mouse drag). Auto-follow is
// suppressed whenever this is non-empty.
const cameraTouches = new Map();
// Third-person camera distance — adjustable with the mouse wheel.
let cameraDist = 6.5;
const CAM_DIST_MIN = 2.5;
const CAM_WALL_MIN = 0.6;   // closest a wall may push the camera
const CAM_DIST_MAX = 18.0;
// Smoothed camera distance after wall-occlusion clamping. Snaps IN
// instantly when a wall appears (so the camera never shows through it)
// and eases OUT when the wall clears.
let _camSmoothDist = 6.5;
let decoTickers = [];   // per-frame callbacks for animated decorations
let skyDome = null;
let receptionWindows = null;
let libraryWindow = null;
let receptionHallway = null;
let _envTexture = null;   // IBL environment map (scene.environment)
let timeOfDay = null;
let liveAgents = null;
// CURTAIN-01: while performance.now() < curtainUntil, visible floor-1
// NPCs turn to face the elevator (first F1→F2 ride only).
let curtainUntil = 0;
// One-shot spawn override consumed by spawnPlayerOnFloor — lets the finale
// land the player at a lobby vantage (facing the cast/portrait) instead of the
// default east-elevator exit, which faces the short window wall the camera
// occlusion can't catch (so the chase cam would otherwise show that wall).
let _spawnOverride = null;
let nameTags = null;
let occluderWalls = [];
// Wall meshes collected after build, used by the camera to clamp distance
// so the orbit doesn't punch through an exterior wall.
let cameraWalls = [];
// Per-frame cache of the floor-filtered cameraWalls list. Invalidated
// when cameraWalls itself changes (loadFloor → refreshCameraWalls) or
// when currentFloor changes. Avoids allocating a fresh Array.filter
// result every frame for the camera-occlusion raycast.
let _cameraWallsForCurrentFloor = null;
let _cameraWallsCacheFloor = -1;
let _cameraWallsCacheVersion = 0;
function _bumpCameraWallsVersion() {
  _cameraWallsCacheVersion++;
}
function _filteredCameraWalls() {
  if (_cameraWallsCacheFloor === currentFloor && _cameraWallsForCurrentFloor) {
    return _cameraWallsForCurrentFloor;
  }
  _cameraWallsForCurrentFloor = cameraWalls.filter(w =>
    !w.userData?.floor || w.userData.floor === currentFloor || w.userData.crossFloor
  );
  _cameraWallsCacheFloor = currentFloor;
  return _cameraWallsForCurrentFloor;
}
// The same without what is hidden just now (a fresh look each call, no new array).
const _wallsShown = [];
function visibleCameraWalls() {
  _wallsShown.length = 0;
  for (const w of _filteredCameraWalls()) if (w.visible) _wallsShown.push(w);
  return _wallsShown;
}
const _camRay = new THREE.Raycaster();
const _camRayDir = new THREE.Vector3();
const _camRayOrigin = new THREE.Vector3();
const _camCeilProbe = new THREE.Vector3();
let ceremony = null;
let garden = null;   // the Prompt Garden (world/garden.js)
let batcher = null;    // draws what stands still in a few big pieces (world/batch.js)
let stations = null;   // one hands-on station per chapter room (world/stations.js)
let playerDesk = null;   // the player's own desk in the lobby (world/playerDesk.js)
let player, npcMeshes = [];
let keys = {}, touchVec = { x: 0, y: 0 };
// Player speeds (m/s): a normal walk and a run, the speeds the hero's walk and run clips are rigged for.
// Backing up (S) is slower, as people are: Mixamo's backward walk covers 0.51 m/s and its backward run 2.9 m/s;
// the walk clip plays at 1.57x (within setGroundSpeed's 0.5-1.6x), so the feet stay planted (owner 2026-12-19:
// "the character is sort of moonwalking when going back").
const PLAYER_BACK_WALK_SPEED = 0.8, PLAYER_BACK_RUN_SPEED = 2.9;
const PLAYER_WALK_SPEED = 1.4, PLAYER_RUN_SPEED = 4.5;   // a run (owner 2026-12-18); the 3.0 m/s jog is saved in D:/AI/characters/hero/jog_saved
// Jog while Shift is held, or while the touch joystick is pushed near its rim.
function playerRunning() { return held(keys, 'run') || !!walker?.running || Math.hypot(touchVec.x, touchVec.y) > 0.8; }
// A small push on the joystick is a stroll, from half the walking speed up; keys always walk at full speed.
function strollFactor() {
  const m = Math.hypot(touchVec.x, touchVec.y);
  return m ? Math.min(1, 0.5 + Math.max(0, m - 0.15) / 0.45 * 0.5) : 1;
}
let _touchWalked = 0;   // metres walked by thumb before the tip about running
function tipRun(metres) {
  if (_touchWalked < 0 || inputMode() !== 'touch') return;
  if (playerRunning()) { _touchWalked = -1; try { localStorage.setItem('ccq_tip_run', '1'); } catch {} return; }
  _touchWalked += metres;
  if (_touchWalked < 3 || _hintToastActive || inputLocked || document.querySelector('.gd-panel:not([hidden])')) return;
  _touchWalked = -1;
  try { if (localStorage.getItem('ccq_tip_run')) return; localStorage.setItem('ccq_tip_run', '1'); } catch {}
  showHintToast('Push the circle to its edge to run.');
}
let jumpRequested = false;
// The airborne clip: the backward jump only when the jump began while backing up (player.userData.jumpBack).
// A hop on the spot has no clip: it is a pose on top of the idle one (updateHop).
function airMotion(gc) { return hop ? 'idle' : player.userData.jumpBack && gc.actions?.jump_back ? 'jump_back' : 'jump'; }
let danceUntil = 0;
let interactionTarget = null;
let interactObjects = []; // built interactable objects with per-frame update()
let raf = null;
let resizeListener, keyDownListener, keyUpListener, wheelListener;
let mouseDownListener, mouseMoveListener, mouseUpListener, blurListener;
let cameraTouchStartListener, cameraTouchMoveListener, cameraTouchEndListener;
let container, promptEl, dialogueEl;
let inputLocked = false;
let zoneDoors = []; // each: { mesh, label, gateChapter }

// 'Dr. Elena Vasquez' → 'Elena' (the prompt used to say "Talk to Dr.").
function firstName(name) { return String(name || '').replace(/^(Dr|Mr|Mrs|Ms|Prof)\.\s+/i, '').split(' ')[0]; }
function getProgress() { return window.App?.progress; }
// The player's rig: Hero or Heroine (chosen once at the start), in the look of
// their level (lookLadder.js). Only installed models count.
function currentPlayerRig() {
  // The film is about the first day: the first clothes, also when it is watched again later.
  const there = (id) => !!getAssetLoader().entryFor(id)?.available, first = LOOK_LADDER[playerCharacter(getProgress())][0];
  if (currentFilm()?.replay && there(first)) return first;
  return playerRigId(getProgress(), there);
}
function isLessonDone(id) { return id && window.Progress.isLessonComplete(getProgress(), id); }
function isTestDone(id) { return id && window.Progress.isTestCleared(getProgress(), id); }

function getCompletedChapterCount() {
  if (!window.Progress || !window.CURRICULUM || !window.App) return 0;
  return window.CURRICULUM.filter(ch =>
    window.Progress.isChapterTestPassed(getProgress(), ch)
  ).length;
}
function getOutfit() {
  return OUTFITS[Math.min(getCompletedChapterCount(), OUTFITS.length - 1)];
}
function isZone2Open() {
  // Either ch01 track unlocks zone 2 — practical and theoretical both count.
  const ch = (window.CURRICULUM || []).find(c => c.id === 'ch01');
  return ch ? !!window.Progress?.isChapterTestPassed?.(getProgress(), ch) : isTestDone('ch01-test');
}

// ─── Static AABB colliders (chest-height+ furniture) ────────────────────────
// Populated once after world build via addColliderAABB. clampMove pushes the
// player out if a move would land them inside any of these boxes.
// `wall`: as high as a person, so nobody is talked to through it (canSee).
const colliders = [];
let _collidersVersion = 0;
let groundShade = null;   // world/contactShadows.js
function addColliderAABB(minX, maxX, minZ, maxZ, floor = 1, wall = false) {
  colliders.push({ minX, maxX, minZ, maxZ, floor, wall });
}
const PLAYER_RADIUS = 0.30;
// A locked door is a wall as wide as its opening (registerDoor's DOOR_W).
const doorLocked = (d) => !isTestDone(`${d.gateChapter}-test`);
function doorBox(d) {
  return { minX: d.centerX - 1.75, maxX: d.centerX + 1.75, minZ: d.atZ - 0.15, maxZ: d.atZ + 0.15, floor: d.floor || 1, wall: true };
}
const lockedDoors = () => zoneDoors.filter(doorLocked).map(doorBox);

// No wall between the player and a spot on this floor.
function canSee(x, z) {
  return clearSight(colliders, currentFloor, player.position.x, player.position.z, x, z)
    && clearSight(lockedDoors(), currentFloor, player.position.x, player.position.z, x, z);
}
// The walking route behind the compass arrow (world/wayfinding.js).
const _wayWorld = {
  boxes: () => [...colliders, ...lockedDoors()],
  stamp: () => `${_collidersVersion}|${colliders.length}|${zoneDoors.filter(doorLocked).length}`,
  people: (floor) => npcMeshes.filter((m) => m !== player && (m.userData.floor || 1) === floor && !m.userData.rigPending)
    .map((m) => ({ x: m.position.x, z: m.position.z, id: m.uuid })),
};
const way = new Wayfinder(_wayWorld), way2 = new Wayfinder(_wayWorld);   // way2: the second compass

// (Staircase + mezzanine removed from the atrium — floor 1 is flat now.
// The gravity / clampMove paths below treat the ground as floorBaseY
// without any per-XZ ramp offset.)

function clampMove(oldX, oldZ, newX, newZ) {
  // Floor 1 has a 2×2 layout: the atrium + library occupy x∈[-10.5, 10.5]
  // while the new west-wing rooms (Files, Plan Mode) occupy x∈[-32.5, -10.5].
  // Floors 2-4 are now a 36×36 open floor centered at origin
  // (z∈[-17.5, 17.5], x∈[-17.5, 17.5]) — 2.7× larger than the old 22×22.
  if (currentFloor === 1) {
    // The building's outer walls, the elevator car (east) and the garden in
    // front of the lobby (south). The garden's hedges and all walls stop the
    // player through colliders; this is only the outer limit.
    newX = Math.max(-32.7, Math.min(13.2, newX));
    newZ = Math.max(-32.7, Math.min(32.5, newZ));
  } else {
    newX = Math.max(-17.5, Math.min(17.5, newX));
    newZ = Math.max(-17.5, Math.min(17.5, newZ));
  }

  // (Floor-1 zone-corridor gating was removed in the building
  // restructure. The legacy logic assumed z=+11 was the locked
  // entrance to the library zone, but the library moved into the
  // west wing — z=+11 is now just the building's exterior front
  // facade. Chapter gating lives on its own physical doors now
  // (e.g. the Files↔Library registerDoor at z=-11, x=-22).)

  // Static furniture AABBs — push out along the shortest axis.
  // Only consider colliders for the player's current floor.
  const R = PLAYER_RADIUS;
  // Build a transient list of door colliders for any door that's still
  // locked. Door visual swings shut but the door mesh has no AABB on
  // its own, so without this loop the player walks straight through a
  // visibly-closed door. Box dimensions match registerDoor's DOOR_W
  // (3.5m) at the door's z position (0.2m deep wall).
  for (const d of zoneDoors) {
    if ((d.floor || 1) !== currentFloor || !doorLocked(d)) continue;
    colliders.push({ ...doorBox(d), _transient: true });
  }
  for (const c of colliders) {
    if (c.floor !== currentFloor) continue;
    if (newX > c.minX - R && newX < c.maxX + R &&
        newZ > c.minZ - R && newZ < c.maxZ + R) {
      const dxLeft  = (newX) - (c.minX - R);
      const dxRight = (c.maxX + R) - (newX);
      const dzNear  = (newZ) - (c.minZ - R);
      const dzFar   = (c.maxZ + R) - (newZ);
      const minPen = Math.min(dxLeft, dxRight, dzNear, dzFar);
      if      (minPen === dxLeft)  newX = c.minX - R - 0.001;
      else if (minPen === dxRight) newX = c.maxX + R + 0.001;
      else if (minPen === dzNear)  newZ = c.minZ - R - 0.001;
      else                          newZ = c.maxZ + R + 0.001;
    }
  }
  // Drop the per-frame transient door colliders we pushed at the top
  // so the array doesn't grow each frame.
  while (colliders.length && colliders[colliders.length - 1]._transient) {
    colliders.pop();
  }

  // NPC repulsion — treat each as a small cylinder so the player can't
  // walk through them. Skip the player's own mesh and any NPC on
  // another floor.
  const NPC_R = 0.55;
  for (const npc of npcMeshes) {
    if (!npc || npc === player) continue;
    if ((npc.userData.floor || 1) !== currentFloor || npc.userData.rigPending) continue;
    const dx = newX - npc.position.x;
    const dz = newZ - npc.position.z;
    const distSq = dx * dx + dz * dz;
    if (distSq < NPC_R * NPC_R && distSq > 1e-6) {
      const d = Math.sqrt(distSq);
      newX = npc.position.x + (dx / d) * NPC_R;
      newZ = npc.position.z + (dz / d) * NPC_R;
    }
  }

  return { x: newX, z: newZ };
}

// ─── Character builder ───────────────────────────────────────────────────────
// GLTF assetLoader singleton — populated in start() if the opt-in flag
// is set and assets are available. Otherwise stays null and every
// makeCharacter() call falls through to the procedural path.
let gltfAssetLoader = null;

function makeCharacter(look) {
  // Try GLTF first when:
  //   1. the asset loader is ready and has resolved assets, AND
  //   2. either look._gltfAsset is explicitly set or look._id maps to
  //      an available asset via npcCasting.resolveAssetForCharacter.
  // If neither, fall through to the procedural builder.
  let pendingRig = null;   // its model is on the way: see awaitRig()
  if (gltfAssetLoader) {
    let assetId = look._gltfAsset;
    if (!assetId && look._id) {
      assetId = resolveAssetForCharacter(look._id, gltfAssetLoader);
    }
    if (assetId) {
      const gltfGroup = makeGltfCharacter(
        { ...look, _gltfAsset: assetId },
        gltfAssetLoader,
      );
      if (gltfGroup) return gltfGroup;
      if (gltfAssetLoader.isPending(assetId)) pendingRig = assetId;
    }
  }

  const g = new THREE.Group();
  if (pendingRig) g.userData.rigPending = pendingRig;
  // Skin material gets a tiny self-emissive tint so the head never reads
  // pure black under shadow — the face plane is DoubleSide so you can
  // see the face from any angle.
  const skinColor = look.skin || 0xfdd9b5;
  const skinMat = new THREE.MeshStandardMaterial({
    color: skinColor, emissive: skinColor, emissiveIntensity: 0.08, roughness: 0.85,
  });
  const shirtMat = new THREE.MeshStandardMaterial({ color: look.shirt });
  const pantsMat = new THREE.MeshStandardMaterial({ color: look.pants });
  const hairMat = new THREE.MeshStandardMaterial({ color: look.hair ?? 0x3e2723 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x222222 });

  // Torso (slight emissive so silhouettes don't disappear in shadow).
  shirtMat.emissive = new THREE.Color(look.shirt);
  shirtMat.emissiveIntensity = 0.08;
  shirtMat.roughness = 0.85;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.75, 0.32), shirtMat);
  torso.position.y = 1.05; torso.castShadow = true; g.add(torso);

  // Accent stripe / scarf across the upper chest — recognisable per NPC.
  if (look.accent) {
    const accentMat = new THREE.MeshStandardMaterial({
      color: look.accent, emissive: look.accent, emissiveIntensity: 0.2, roughness: 0.6,
    });
    const accent = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.12, 0.34), accentMat);
    accent.position.y = 1.32;
    g.add(accent);
  }

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.12, 12), skinMat);
  neck.position.y = 1.5; g.add(neck);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 14), skinMat);
  head.position.y = 1.66; head.castShadow = true; g.add(head);

  // Hair / glasses / beard are now ALL owned by the new cartoonFace
  // system (parented to head). The legacy makeCharacter add-ons here
  // were skipped to avoid double-rendering — see cartoonFace.js.

  // Pants block
  const pants = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.3), pantsMat);
  pants.position.y = 0.59; g.add(pants);

  // Legs
  const legGeom = new THREE.BoxGeometry(0.2, 0.55, 0.24);
  const leftLeg = new THREE.Mesh(legGeom, pantsMat);
  leftLeg.position.set(-0.13, 0.27, 0); leftLeg.castShadow = true; g.add(leftLeg);
  const rightLeg = new THREE.Mesh(legGeom, pantsMat);
  rightLeg.position.set(0.13, 0.27, 0); rightLeg.castShadow = true; g.add(rightLeg);

  // Shoes
  const shoeGeom = new THREE.BoxGeometry(0.22, 0.08, 0.34);
  const leftShoe = new THREE.Mesh(shoeGeom, shoeMat);
  leftShoe.position.set(-0.13, -0.04, 0.04); g.add(leftShoe);
  const rightShoe = new THREE.Mesh(shoeGeom, shoeMat);
  rightShoe.position.set(0.13, -0.04, 0.04); g.add(rightShoe);

  // Arms
  const armGeom = new THREE.BoxGeometry(0.16, 0.6, 0.22);
  const leftArm = new THREE.Mesh(armGeom, shirtMat);
  leftArm.position.set(-0.38, 1.1, 0); leftArm.castShadow = true; g.add(leftArm);
  const rightArm = new THREE.Mesh(armGeom, shirtMat);
  rightArm.position.set(0.38, 1.1, 0); rightArm.castShadow = true; g.add(rightArm);

  // Hands
  const handGeom = new THREE.SphereGeometry(0.09, 10, 8);
  const leftHand = new THREE.Mesh(handGeom, skinMat);
  leftHand.position.set(-0.38, 0.78, 0.03); g.add(leftHand);
  const rightHand = new THREE.Mesh(handGeom, skinMat);
  rightHand.position.set(0.38, 0.78, 0.03); g.add(rightHand);

  // Prop
  if (look.prop) {
    const prop = new THREE.Group();
    if (look.prop === 'clipboard') {
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.02),
        new THREE.MeshStandardMaterial({ color: 0xeeeeee }));
      const clip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 0.025),
        new THREE.MeshStandardMaterial({ color: 0x888888 }));
      clip.position.y = 0.13; board.add(clip);
      prop.add(board);
    } else if (look.prop === 'tablet') {
      const tab = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.02),
        new THREE.MeshStandardMaterial({ color: 0x111111 }));
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.16),
        new THREE.MeshBasicMaterial({ color: 0x4fc3f7 }));
      screen.position.z = 0.012; tab.add(screen);
      prop.add(tab);
    } else if (look.prop === 'mug') {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.12, 12),
        new THREE.MeshStandardMaterial({ color: 0xffffff }));
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 8, 12),
        new THREE.MeshStandardMaterial({ color: 0xffffff }));
      handle.rotation.y = Math.PI / 2;
      handle.position.x = 0.07;
      m.add(handle);
      prop.add(m);
    } else if (look.prop === 'book') {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.18),
        new THREE.MeshStandardMaterial({ color: 0x6d4c41 }));
      const pages = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.045, 0.165),
        new THREE.MeshStandardMaterial({ color: 0xfff8e1 }));
      pages.position.y = 0.001; b.add(pages);
      b.rotation.x = -Math.PI / 2;
      prop.add(b);
    } else if (look.prop === 'badge') {
      const lan = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.4, 0.02),
        new THREE.MeshStandardMaterial({ color: 0x1a237e }));
      const badge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.01),
        new THREE.MeshStandardMaterial({ color: 0xffffff }));
      lan.position.set(0, 1.3, 0.18);
      badge.position.set(0, 1.05, 0.18);
      g.add(lan); g.add(badge);
    }
    prop.position.set(0.42, 0.78, 0.18);
    g.add(prop);
  }

  g.userData.parts = { leftLeg, rightLeg, leftArm, rightArm, head, torso };
  // Stash look on the group so idle animations can read look.gesture etc.
  g.userData.look = look;
  // Procedural cartoon face on the head's front. Reads in any lighting.
  // Flat-face system (Maya portrait technique): a SINGLE canvas-painted
  // quad on the head's front. Replaces all previous 3D-primitive face
  // assemblies (sphere eyes / box brows / etc.) which produced "stuck-on"
  // uncanny results across 5 runs. This is the architectural pivot.
  //
  // The config for the canvas drawing comes from faceConfigs.js, keyed
  // by NPC id (look._id). The player passes its own _id = 'player' via
  // playerLook.js. Auto-generated NPCs get a deterministic random config.
  const faceCfg = look._faceConfig
    || getFaceConfig(look._id || 'unknown', 0);
  // Carry the explicit hair/skin from `look` if they were set there —
  // configs in faceConfigs.js are authoritative for facial features,
  // but the body's skin / hair color may have been overridden by the
  // NPC roster's look (e.g. via npcLooks.js).
  if (typeof look.skin === 'number') faceCfg.skin = look.skin;
  if (typeof look.hair === 'number') faceCfg.hair = look.hair;
  if (typeof look.hairStyle === 'string') faceCfg.hairStyle = look.hairStyle;
  g.userData.face = attachFlatFace(g, head, faceCfg);
  g.userData.faceKind = 'flat';
  g.userData.faceConfig = faceCfg;
  return g;
}

// ─── Sprite labels ───────────────────────────────────────────────────────────
function makeLabelTexture(text, fg = '#fff', bg = 'rgba(26,39,68,0.92)') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const ctx = c.getContext('2d');
  const r = 24, w = c.width, h = c.height;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(w - r, 0); ctx.quadraticCurveTo(w, 0, w, r);
  ctx.lineTo(w, h - r); ctx.quadraticCurveTo(w, h, w - r, h);
  ctx.lineTo(r, h); ctx.quadraticCurveTo(0, h, 0, h - r);
  ctx.lineTo(0, r); ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // Auto-fit font like makeWallSign — longer door labels such as
  // "Knowledge Library — Locked" were running off both edges of the
  // 512px canvas at fixed 50px bold sans-serif. Shrinks in 4px steps
  // down to 20px so even "— Locked" suffixed titles fit cleanly.
  const maxWidth = c.width * 0.90;
  let fontPx = 50;
  while (fontPx > 20) {
    ctx.font = `700 ${fontPx}px ${SIGN_FONT}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    fontPx -= 4;
  }
  ctx.fillText(text, w / 2, h / 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
function makeLabelSprite(text, fg = '#fff', bg = 'rgba(26,39,68,0.92)') {
  const tex = makeLabelTexture(text, fg, bg);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sprite.scale.set(2.0, 0.5, 1);
  return sprite;
}
// A sign fixed flat on a wall (faces local +Z). Unlike makeLabelSprite it
// is depth-tested, so walls hide it and it never draws over NPC name tags
// or shows through the building (ch01 playtest, 2026-12-21: the CEO plaque
// and "Knowledge Library — Locked" floated over everything).
function makeLabelPlane(text, fg, bg, w = 2.0, h = 0.5) {
  const tex = makeLabelTexture(text, fg, bg);
  return new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true }),
  );
}

// Name tag for NPCs floating above their heads: white on a dark plate, so it
// reads on any wall or floor (white letters alone measured 1.1 to 1). Used by
// spawnNPC; the CEO portrait plaque, player tier badge, and other
// pill-style HUD labels keep makeLabelSprite.
// The name and title on cards and tags. Ines has her full name from the reunion on
// (the last line of that scene says it first); voices and portraits keep going by npc.name.
const shownAs = (npc) => (npc?.id === 'ines' && Story.sceneSeen('reunion') ? { name: 'Ines Kedash', role: 'Age 9' } : { name: npc.name, role: npc.role });
function nameInes() {
  const n = _findNpcMesh('ines'), old = n?.children.find(c => c.isSprite && c.userData.fontPx);
  if (!old) return;
  const tag = makeNpcNameTag(`${n.userData.npc.portrait} ${shownAs(n.userData.npc).name}`);
  old.material.map?.dispose(); old.material.map = tag.material.map; old.userData.fontPx = tag.userData.fontPx;
}
function makeNpcNameTag(text) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 96;
  const ctx = c.getContext('2d');
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // Auto-fit font so longer mentor names ("Dr. Priya Engelhardt") fit
  // alongside their emoji prefix without overflowing the canvas.
  const maxWidth = c.width * 0.86;
  let fontPx = 36;
  while (fontPx > 16) {
    ctx.font = `600 ${fontPx}px sans-serif`;
    if (ctx.measureText(text).width <= maxWidth) break;
    fontPx -= 2;
  }
  const plate = Math.min(c.width - 4, ctx.measureText(text).width + 32), tall = Math.round(fontPx * 1.5);
  ctx.fillStyle = 'rgba(13,20,38,0.88)';
  ctx.beginPath();
  ctx.roundRect((c.width - plate) / 2, (c.height - tall) / 2, plate, tall, tall / 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, c.width / 2, c.height / 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sprite.scale.set(1.8, 0.34, 1);
  sprite.userData.fontPx = fontPx;   // nameTags.js sizes and spaces the tags with these
  sprite.userData.textShare = Math.min(1, plate / c.width);
  return sprite;
}

function makeWallSign(text, w = 8, h = 2, bg = '#1a2744', fg = '#c9a44c') {
  const c = document.createElement('canvas');
  // Same shape as the sign, or the letters come out stretched (the chapter
  // signs are 8:1).
  c.height = w / h > 8 ? 128 : 256; c.width = Math.min(2048, Math.round(c.height * w / h));
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, c.width, c.height);
  // Theme accents go down to near-navy (#311b92): lift them until they read on
  // the navy board (ch04 playtest, 2026-12-22).
  const ink = new THREE.Color(fg), white = new THREE.Color(0xffffff);
  for (let i = 0; i < 12 && 0.2126 * ink.r + 0.7152 * ink.g + 0.0722 * ink.b < 0.38; i++) ink.lerp(white, 0.12);
  ctx.fillStyle = `#${ink.getHexString()}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // Auto-fit the font size so long titles ("SUBAGENT DISPATCH FLOOR",
  // "MODEL ENGINE BAY", "FLOOR 4 — GUARDRAIL LAB") don't get clipped
  // by the fixed-width canvas. Starts at 130px and shrinks in 6px
  // steps until the rendered width fits 92% of the canvas, with a
  // 36px floor so very long signs are tiny but readable rather than
  // truncated mid-word.
  const maxWidth = c.width * 0.92;
  let fontPx = 130;
  while (fontPx > 36) {
    ctx.font = `bold ${fontPx}px serif`;
    if (ctx.measureText(text).width <= maxWidth) break;
    fontPx -= 6;
  }
  ctx.fillText(text, c.width / 2, c.height / 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
}

function makePoster(title, subtitle, w = 1.6, h = 2.2, accent = '#c9a44c') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 768;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, c.height);
  grad.addColorStop(0, '#1a2744'); grad.addColorStop(1, '#2d4263');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = accent;
  ctx.font = 'bold 70px serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(title, c.width / 2, c.height * 0.4);
  ctx.fillStyle = '#fff';
  ctx.font = '34px sans-serif';
  ctx.fillText(subtitle, c.width / 2, c.height * 0.55);
  ctx.strokeStyle = accent; ctx.lineWidth = 8;
  ctx.strokeRect(20, 20, c.width - 40, c.height - 40);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
}

// ─── Decor builders: see play/world/furniture.js ─────────────────────────────

// ─── CEO portrait ────────────────────────────────────────────────────────────
let ceoHearts = null;
// Story-inspectable prop groups (Kedash Protocol). Built during loadRoom()
// but registered as interactables AFTER clearInteractables() in buildWorld.
let ceoPortraitGroup = null;
let ceoPlaque = null;          // live-swappable plaque (setPortraitCelebration)
let badgePrinterGroup = null;
let houseRulesGroup = null;
let cxFolderGroup = null;      // PROP-08: CX-13–18 drawer in the File Workshop
// Floor M module handle (FIN-02): { group, colliders, fragmentSpot,
// update } from buildFloorM. Kept so registerStaticColliders can re-push
// the loft AABBs on every editor-triggered rebuild.
let floorMState = null;
// Readable collectible notes (SYS-06): { group, docId } pushed by the
// 'readable_note' room builder; registered by registerReadableNotes()
// after buildWorld's clearInteractables() / at the end of loadFloor().
let readableNotes = [];

// Refined executive headshot — soft gradient shading, defined features,
// reads as a corporate oil-painting portrait at gameplay distance.
function drawCeoPortrait(canvas) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const X = (n) => n * W;
  const Y = (n) => n * H;

  // Studio background — soft radial dark-navy with corner vignette.
  const bg = ctx.createRadialGradient(W/2, H*0.45, W*0.1, W/2, H*0.5, W*0.85);
  bg.addColorStop(0, '#3a4a78');
  bg.addColorStop(0.5, '#1e2a4c');
  bg.addColorStop(1, '#0b1224');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Hair back — multi-tone brown with vertical gradient for depth.
  const hairBack = ctx.createLinearGradient(0, Y(0.18), 0, Y(0.70));
  hairBack.addColorStop(0, '#3a2418');
  hairBack.addColorStop(0.5, '#4d2e1e');
  hairBack.addColorStop(1, '#2e1810');
  ctx.fillStyle = hairBack;
  ctx.beginPath();
  ctx.ellipse(X(0.5), Y(0.45), W * 0.28, H * 0.30, 0, 0, Math.PI * 2);
  ctx.fill();
  // Side hair waves
  ctx.beginPath();
  ctx.moveTo(X(0.22), Y(0.40));
  ctx.bezierCurveTo(X(0.20), Y(0.60), X(0.28), Y(0.72), X(0.34), Y(0.66));
  ctx.lineTo(X(0.36), Y(0.55));
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(X(0.78), Y(0.40));
  ctx.bezierCurveTo(X(0.80), Y(0.60), X(0.72), Y(0.72), X(0.66), Y(0.66));
  ctx.lineTo(X(0.64), Y(0.55));
  ctx.closePath();
  ctx.fill();

  // Navy suit/blazer — vertical shading from mid-navy to near-black.
  const suit = ctx.createLinearGradient(0, Y(0.65), 0, Y(1.0));
  suit.addColorStop(0, '#22325e');
  suit.addColorStop(1, '#0e1830');
  ctx.fillStyle = suit;
  ctx.beginPath();
  ctx.moveTo(X(0.05), Y(1.0));
  ctx.lineTo(X(0.05), Y(0.85));
  ctx.bezierCurveTo(X(0.20), Y(0.72), X(0.40), Y(0.66), X(0.50), Y(0.66));
  ctx.bezierCurveTo(X(0.60), Y(0.66), X(0.80), Y(0.72), X(0.95), Y(0.85));
  ctx.lineTo(X(0.95), Y(1.0));
  ctx.closePath();
  ctx.fill();
  // Soft lapel highlights
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.beginPath();
  ctx.moveTo(X(0.34), Y(0.72));
  ctx.lineTo(X(0.45), Y(0.92));
  ctx.lineTo(X(0.42), Y(0.74));
  ctx.closePath();
  ctx.fill();

  // White blouse / shirt
  ctx.fillStyle = '#f5f3ed';
  ctx.beginPath();
  ctx.moveTo(X(0.43), Y(0.72));
  ctx.lineTo(X(0.50), Y(0.95));
  ctx.lineTo(X(0.57), Y(0.72));
  ctx.bezierCurveTo(X(0.54), Y(0.71), X(0.46), Y(0.71), X(0.43), Y(0.72));
  ctx.closePath();
  ctx.fill();

  // Gold lapel pin — radial gradient for metallic depth.
  const pinGrad = ctx.createRadialGradient(X(0.40), Y(0.79), 1, X(0.40), Y(0.79), 14);
  pinGrad.addColorStop(0, '#fff3b6');
  pinGrad.addColorStop(0.6, '#e8b73c');
  pinGrad.addColorStop(1, '#8d6a1e');
  ctx.fillStyle = pinGrad;
  ctx.beginPath();
  ctx.arc(X(0.40), Y(0.79), 12, 0, Math.PI * 2);
  ctx.fill();

  // Neck — slightly darker skin gradient.
  const neckGrad = ctx.createLinearGradient(X(0.5), Y(0.58), X(0.5), Y(0.78));
  neckGrad.addColorStop(0, '#d9b08b');
  neckGrad.addColorStop(1, '#a37e57');
  ctx.fillStyle = neckGrad;
  ctx.beginPath();
  ctx.moveTo(X(0.43), Y(0.58));
  ctx.lineTo(X(0.43), Y(0.72));
  ctx.lineTo(X(0.57), Y(0.72));
  ctx.lineTo(X(0.57), Y(0.58));
  ctx.closePath();
  ctx.fill();
  // Soft shadow under jawline.
  ctx.fillStyle = 'rgba(80,40,20,0.35)';
  ctx.beginPath();
  ctx.ellipse(X(0.50), Y(0.62), W * 0.13, H * 0.025, 0, 0, Math.PI * 2);
  ctx.fill();

  // Face — radial gradient (light upper-left, fades to deeper tone).
  const cx = X(0.5), cy = Y(0.42);
  const faceGrad = ctx.createRadialGradient(cx - W*0.04, cy - H*0.04, W*0.04, cx, cy, W*0.22);
  faceGrad.addColorStop(0, '#fce5cc');
  faceGrad.addColorStop(0.6, '#e8c6a3');
  faceGrad.addColorStop(1, '#b48863');
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, W * 0.17, H * 0.20, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle cheek warmth (not the manga blush dots).
  ctx.fillStyle = 'rgba(180,90,80,0.18)';
  ctx.beginPath();
  ctx.ellipse(X(0.38), Y(0.50), 22, 12, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(X(0.62), Y(0.50), 22, 12, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Hair front — bangs with diagonal gradient highlight.
  const hairFront = ctx.createLinearGradient(X(0.30), Y(0.22), X(0.70), Y(0.36));
  hairFront.addColorStop(0, '#2a1810');
  hairFront.addColorStop(0.5, '#4a2c1c');
  hairFront.addColorStop(1, '#2e1810');
  ctx.fillStyle = hairFront;
  ctx.beginPath();
  ctx.moveTo(X(0.30), Y(0.32));
  ctx.bezierCurveTo(X(0.40), Y(0.18), X(0.62), Y(0.18), X(0.70), Y(0.32));
  ctx.bezierCurveTo(X(0.62), Y(0.36), X(0.50), Y(0.30), X(0.42), Y(0.36));
  ctx.bezierCurveTo(X(0.36), Y(0.34), X(0.32), Y(0.34), X(0.30), Y(0.32));
  ctx.closePath();
  ctx.fill();
  // Highlight strand
  ctx.strokeStyle = 'rgba(140,90,55,0.6)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(X(0.44), Y(0.27));
  ctx.quadraticCurveTo(X(0.55), Y(0.22), X(0.62), Y(0.30));
  ctx.stroke();

  // Eyes — refined, less cartoony (drawCeoEye is also slimmed down).
  drawCeoEye(ctx, X(0.42), Y(0.43));
  drawCeoEye(ctx, X(0.58), Y(0.43));

  // Eyebrows — softer, thinner.
  ctx.strokeStyle = '#2e1d0f';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(X(0.36), Y(0.37));
  ctx.quadraticCurveTo(X(0.42), Y(0.34), X(0.47), Y(0.37));
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(X(0.53), Y(0.37));
  ctx.quadraticCurveTo(X(0.58), Y(0.34), X(0.64), Y(0.37));
  ctx.stroke();

  // Nose — side shadow + bright tip + nostril hints.
  ctx.strokeStyle = 'rgba(140,90,60,0.6)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(X(0.485), Y(0.45));
  ctx.lineTo(X(0.485), Y(0.51));
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,240,220,0.4)';
  ctx.beginPath();
  ctx.ellipse(X(0.503), Y(0.51), 3, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(60,30,15,0.55)';
  ctx.beginPath();
  ctx.ellipse(X(0.492), Y(0.525), 2.5, 1.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(X(0.515), Y(0.525), 2.5, 1.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Lips — defined upper/lower with subtle gloss highlight.
  ctx.fillStyle = '#9c344b';
  ctx.beginPath();
  ctx.moveTo(X(0.44), Y(0.56));
  ctx.quadraticCurveTo(X(0.47), Y(0.545), X(0.50), Y(0.555));
  ctx.quadraticCurveTo(X(0.53), Y(0.545), X(0.56), Y(0.56));
  ctx.quadraticCurveTo(X(0.50), Y(0.59), X(0.44), Y(0.56));
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.ellipse(X(0.50), Y(0.563), 6, 1.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Earrings — small gold studs with metallic radial highlight.
  for (const [ex, ey] of [[X(0.33), Y(0.46)], [X(0.67), Y(0.46)]]) {
    const g = ctx.createRadialGradient(ex, ey, 1, ex, ey, 6);
    g.addColorStop(0, '#fff5b8');
    g.addColorStop(1, '#b8881c');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(ex, ey, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Vignette darkening at edges for studio depth.
  const vig = ctx.createRadialGradient(W/2, H/2, W*0.4, W/2, H/2, W*0.7);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
}

// Refined almond eye — narrower than the old round manga shape, warm
// brown iris, soft eyelid line instead of harsh anime lashes.
function drawCeoEye(ctx, cx, cy) {
  // Sclera — almond shape, slightly squashed vertically.
  ctx.fillStyle = '#fafaf6';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 16, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Iris — warm brown radial gradient.
  const irisGrad = ctx.createRadialGradient(cx, cy, 1, cx, cy, 9);
  irisGrad.addColorStop(0, '#6b4a2b');
  irisGrad.addColorStop(1, '#3a2412');
  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 1, 8, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Pupil
  ctx.fillStyle = '#0a0604';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 1, 3.5, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Single catchlight (no second sparkle — that read as anime).
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(cx - 3, cy - 2, 2, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Upper eyelid line — defined but soft.
  ctx.strokeStyle = '#1a0b06';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 16, cy - 1);
  ctx.quadraticCurveTo(cx, cy - 12, cx + 16, cy - 1);
  ctx.stroke();
  // Lower lash hint.
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 14, cy + 6);
  ctx.quadraticCurveTo(cx, cy + 9, cx + 14, cy + 6);
  ctx.stroke();
}

// The lobby painting: the same painted Maya as in her dialogue box, on a dark
// studio ground. drawCeoPortrait stays underneath until the picture is here
// (and if it never comes). EYES: hers on the canvas, for flashPortraitEyeGlint.
const CEO_PHOTO = { w: 1.85, h: 2.25, px: 1024, file: 'play/assets/portraits/maya.webp', from: [38, -14, 474] };   // [x, y, width] of the cut in the 552 x 768 picture
const ceoPhotoPoint = (x, y) => {
  const [sx, sy, sw] = CEO_PHOTO.from, k = CEO_PHOTO.w / sw;
  return [(x - sx) * k - CEO_PHOTO.w / 2, CEO_PHOTO.h / 2 - (y - sy) * k];
};
function paintCeoPortrait(canvas, texture) {
  const img = new Image();
  img.onload = () => {
    const c = canvas.getContext('2d'), W = canvas.width, H = canvas.height, [sx, sy, sw] = CEO_PHOTO.from, k = W / sw;
    const g = c.createRadialGradient(W * 0.46, H * 0.34, W * 0.08, W * 0.5, H * 0.45, W * 0.95);
    g.addColorStop(0, '#5d7096'); g.addColorStop(0.45, '#2c3d62'); g.addColorStop(1, '#101a30');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) {   // brush marks in the ground
      const n = Math.sin(i * 12.99) * 43758.5, m = Math.sin(i * 78.23) * 12543.1, x = (n - Math.floor(n)) * W, y = (m - Math.floor(m)) * H, a = 0.6 + (i % 7) * 0.12;
      c.strokeStyle = i % 2 ? 'rgba(170,190,225,0.045)' : 'rgba(4,8,20,0.07)'; c.lineWidth = 6 + i % 14;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 90, y + Math.sin(a) * 90); c.stroke();
    }
    c.imageSmoothingQuality = 'high';
    c.drawImage(img, -sx * k, -sy * k, img.naturalWidth * k, img.naturalHeight * k);
    texture.needsUpdate = true;
  };
  img.src = CEO_PHOTO.file;
}
function ceoPlaqueMesh(celebrate) {
  return plaqueSign(celebrate ? '\u2665  Maya Kedash, CEO  \u2665' : 'Maya Kedash, CEO', 2.3, 0.42);
}

function buildCeoPortrait(targetScene) {
  // R-7: hearts + plaque flip are gated on the FINALE being seen (not on
  // raw all-tests-passed) so the reveal lands inside the ceremony via
  // setPortraitCelebration(true).
  const allDone = Story.sceneSeen('finale');

  const group = new THREE.Group();

  // Outer wood frame
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 2.6, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x4e342e, metalness: 0.2, roughness: 0.5 })
  );
  frame.position.z = -0.04;
  group.add(frame);

  // Gold inner trim
  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 2.4, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xc9a44c, metalness: 0.7, roughness: 0.25 })
  );
  trim.position.z = 0;
  group.add(trim);

  // Portrait canvas: the hand-drawn one at once, then the painted picture.
  const portraitCanvas = document.createElement('canvas');
  portraitCanvas.width = CEO_PHOTO.px; portraitCanvas.height = Math.round(CEO_PHOTO.px * CEO_PHOTO.h / CEO_PHOTO.w);
  drawCeoPortrait(portraitCanvas);
  const portraitTex = new THREE.CanvasTexture(portraitCanvas);
  portraitTex.colorSpace = THREE.SRGBColorSpace;
  portraitTex.anisotropy = 8;
  paintCeoPortrait(portraitCanvas, portraitTex);
  const photo = new THREE.Mesh(
    new THREE.PlaneGeometry(CEO_PHOTO.w, CEO_PHOTO.h),
    new THREE.MeshBasicMaterial({ map: portraitTex })
  );
  photo.position.z = 0.06;
  group.add(photo);

  // Name plaque
  const plaque = ceoPlaqueMesh(allDone);
  plaque.position.set(0, -1.55, 0.12);
  group.add(plaque);
  ceoPlaque = plaque;

  // Gallery niche framing (Phase 4 hero-moment framing): flanking stone
  // pilasters + a header + a low plinth turn the portrait from "a thing on a
  // wall" into a composed focal point the player reads on entry. All project
  // FORWARD (+z local) so they clear the back wall behind. Group-local coords:
  // the group sits at world y≈2, so the floor is local y≈-2.
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0xe6ddc8, roughness: 0.85, metalness: 0.05, envMapIntensity: 0.3,
  });
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x6d5a3f, roughness: 0.7, metalness: 0.1, envMapIntensity: 0.3 });
  // Flanking pilasters (floor → above the frame).
  for (const sx of [-1.55, 1.55]) {
    const pil = new THREE.Mesh(bevelBox(0.24, 3.6, 0.42, 0.03), stoneMat);
    pil.position.set(sx, -0.2, 0.14);
    pil.castShadow = true;
    group.add(pil);
  }
  // Header capping the pilasters.
  const header = new THREE.Mesh(bevelBox(3.5, 0.34, 0.5, 0.04), stoneMat);
  header.position.set(0, 1.66, 0.16);
  header.castShadow = true;
  group.add(header);
  // Low plinth on the floor in front — a subtle step up to the portrait.
  const plinth = new THREE.Mesh(bevelBox(3.4, 0.14, 0.95, 0.03), baseMat);
  plinth.position.set(0, -1.95, 0.55);
  plinth.receiveShadow = true;
  group.add(plinth);

  // Warm accent light so the portrait reads as "lit with care" — a small
  // story beat (PROP-04): someone keeps this corner of reception warm. Kept
  // modest so it doesn't blow out the niche under bloom.
  const warmLight = new THREE.PointLight(0xffd9a0, 0.55, 4.5);
  warmLight.position.set(0, 0.4, 1.0);
  group.add(warmLight);

  // Floating hearts once the finale has been seen (the building's owner
  // finally at ease — relief, welcome, family).
  if (allDone) {
    group.add(_buildCeoHearts());
  }

  // Position + scene.add deliberately handled by the caller (the
  // rooms loader does this so the group gets tagged with _roomId /
  // _roomEntryIndex and the editor can select / drag the portrait
  // like any other room object). The default back-wall slot is set
  // via the data entry in data/rooms.js → pos: [0, 2.0, -10.86].
  ceoPortraitGroup = group;
  return group;
}

// Also called by the ending, which stops the ordinary world updates.
function tickCeoHearts() {
  if (ceoHearts) {
    const t = reducedMotion() ? 0 : performance.now() * 0.001;
    ceoHearts.children.forEach(h => {
      const phase = (t * 0.5 + h.userData.phase) % 1;
      const angle = phase * Math.PI * 2;
      const radius = 1.4 + Math.sin(t * 2 + h.userData.phase * 6) * 0.15;
      h.position.set(Math.cos(angle) * radius, Math.sin(angle) * 0.8 - 0.3, 0.15);
      const s = 0.26 + Math.sin(t * 3 + h.userData.phase * 8) * 0.05;
      h.scale.set(s, s, 1);
    });
  }
}

function _buildCeoHearts() {
  ceoHearts = new THREE.Group();
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  x.fillStyle = '#e8707e';
  x.beginPath(); x.moveTo(32, 56); x.bezierCurveTo(-8, 28, 12, 0, 32, 18); x.bezierCurveTo(52, 0, 72, 28, 32, 56); x.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  for (let i = 0; i < 8; i++) {
    const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    h.scale.set(0.3, 0.3, 1);
    h.userData.phase = i / 8;
    ceoHearts.add(h);
  }
  return ceoHearts;
}

// Live hearts + plaque flip (FIN-06 / R-7): the §5.4 ceremony beat where
// the portrait "sprouts its floating hearts ON CEREMONY TRIGGER". Safe to
// call any time after the reception room is built; idempotent.
function setPortraitCelebration(on) {
  if (!ceoPortraitGroup) return;
  if (ceoPlaque) {
    ceoPortraitGroup.remove(ceoPlaque);
    ceoPlaque.material?.map?.dispose?.();
    ceoPlaque.material?.dispose?.();
  }
  ceoPlaque = ceoPlaqueMesh(on);
  ceoPlaque.position.set(0, -1.55, 0.12);
  ceoPortraitGroup.add(ceoPlaque);
  if (on && !ceoHearts) {
    ceoPortraitGroup.add(_buildCeoHearts());
  } else if (!on && ceoHearts) {
    ceoPortraitGroup.remove(ceoHearts);
    ceoHearts = null;
  }
}

// AUDIO-04 / A24 — a single ~150ms glint at the portrait's eyes when a
// promotion lands while it's on the current floor and roughly in view.
// Blink and you miss it; that's the point.
function flashPortraitEyeGlint() {
  if (!ceoPortraitGroup?.parent || currentFloor !== 1 || !camera) return;
  const wp = new THREE.Vector3();
  ceoPortraitGroup.getWorldPosition(wp);
  const fwd = new THREE.Vector3();
  camera.getWorldDirection(fwd);
  if (fwd.dot(wp.clone().sub(camera.position).normalize()) < 0.35) return;
  const sprites = [];
  for (const [ex, ey] of [ceoPhotoPoint(205, 163), ceoPhotoPoint(287, 161)]) {   // her eyes in maya.webp
    const s = new THREE.Sprite(new THREE.SpriteMaterial({
      color: 0xffffff, blending: THREE.AdditiveBlending,
      depthWrite: false, transparent: true, opacity: 0.95,
    }));
    s.scale.set(0.07, 0.07, 1);
    s.position.set(ex, ey, 0.1);
    ceoPortraitGroup.add(s);
    sprites.push(s);
  }
  setTimeout(() => {
    for (const s of sprites) {
      ceoPortraitGroup?.remove(s);
      s.material.dispose();
    }
  }, 150);
}

// ─── Badge printer (PROP-06) ─────────────────────────────────────────────────
// Small desk prop behind Linda's reception spot. Inspect registration is
// deferred to registerStoryInspectables() — clearInteractables() runs after
// the reception room loads and would wipe anything registered here.
function buildBadgePrinter(x, z, rotY) {
  const group = new THREE.Group();

  const pedestal = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.85, 0.5),
    new THREE.MeshStandardMaterial({ color: 0x37474f, roughness: 0.7 })
  );
  pedestal.position.y = 0.425;
  group.add(pedestal);

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.28, 0.42),
    new THREE.MeshStandardMaterial({ color: 0xb0bec5, metalness: 0.3, roughness: 0.45 })
  );
  body.position.y = 0.99;
  group.add(body);

  // Badge output slot
  const slot = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.025, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x111111 })
  );
  slot.position.set(0, 0.95, 0.215);
  group.add(slot);

  // Status screen — one idle line, drawn once (no ticker needed).
  const c = document.createElement('canvas');
  c.width = 256; c.height = 64;
  const cctx = c.getContext('2d');
  cctx.fillStyle = '#0a1622';
  cctx.fillRect(0, 0, 256, 64);
  cctx.fillStyle = '#7fd4a0';
  cctx.font = '600 17px monospace';
  cctx.textAlign = 'center';
  cctx.fillText('LAST JOB: 1 BADGE', 128, 27);
  cctx.fillText('6 WEEKS AGO', 128, 50);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.4, 0.1),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  screen.position.set(0, 1.06, 0.212);
  group.add(screen);

  group.position.set(x, 0, z);
  group.rotation.y = rotY || 0;
  badgePrinterGroup = group;
  return group;
}

// ─── House rules frame (Kedash Protocol, PROP-01) ────────────────────────────
// A framed, yellowing printout — "HOUSE RULES — M.K., year 1" — hung on
// the reception back wall near the ch03 kiosk. Its three faded rules
// mirror the ch03-test conventions word-for-word: the player's first
// physical Maya artifact. Inspect registration happens in
// registerStoryInspectables() (same deferral as the badge printer).
function buildHouseRulesFrame(x, z, rotY) {
  const group = new THREE.Group();

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 1.3, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x4e342e, roughness: 0.65 })
  );
  group.add(frame);

  // Yellowed paper with faded typewritten rules.
  const c = document.createElement('canvas');
  c.width = 256; c.height = 340;
  const cctx = c.getContext('2d');
  cctx.fillStyle = '#e8dcb4';
  cctx.fillRect(0, 0, 256, 340);
  // Aging blotches.
  cctx.fillStyle = 'rgba(160, 130, 70, 0.12)';
  cctx.beginPath(); cctx.arc(40, 60, 36, 0, Math.PI * 2); cctx.fill();
  cctx.beginPath(); cctx.arc(210, 280, 48, 0, Math.PI * 2); cctx.fill();
  cctx.fillStyle = '#4a3c24';
  cctx.textAlign = 'center';
  cctx.font = '700 22px Georgia, serif';
  cctx.fillText('HOUSE RULES', 128, 48);
  cctx.font = 'italic 600 15px Georgia, serif';
  cctx.fillText('— M.K., year 1', 128, 76);
  // Faded ink for the rules themselves.
  cctx.fillStyle = 'rgba(74, 60, 36, 0.72)';
  cctx.font = '500 14px Georgia, serif';
  cctx.textAlign = 'left';
  const rules = [
    ['1. Replies follow', '    templates/.'],
    ['2. Cancellations escalate', '    to #cx-escalations.'],
    ['3. Never mention', '    internal-notes/ in', '    customer text.'],
  ];
  let yy = 122;
  for (const rule of rules) {
    for (const line of rule) { cctx.fillText(line, 26, yy); yy += 22; }
    yy += 12;
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const paper = new THREE.Mesh(
    new THREE.PlaneGeometry(0.86, 1.16),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })
  );
  paper.position.z = 0.028;
  group.add(paper);

  group.position.set(x, 1.65, z);
  group.rotation.y = rotY || 0;
  houseRulesGroup = group;
  return group;
}

// PROP-08 / ASK-A9 — filing cabinet with its top drawer left open, a single
// manila folder propped inside. The inspect card (story_docs cx_folder) is
// the folder tab and nothing else. Inspect registration deferred to
// registerStoryInspectables(), same as the badge printer.
function buildCxFolder() {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0x90a4ae, metalness: 0.6, roughness: 0.45 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x37474f });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.4, 0.5), mat);
  body.position.y = 0.7; body.castShadow = true; group.add(body);
  // Closed lower drawers (fronts + handles), open slot where the top was.
  for (let i = 0; i < 2; i++) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, 0.01), dark);
    line.position.set(0, 0.3 + i * 0.4, 0.255); group.add(line);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.04), dark);
    handle.position.set(0, 0.25 + i * 0.4, 0.27); group.add(handle);
  }
  // The open top drawer — a shallow tray protruding from the body.
  const tray = new THREE.Group();
  const trayMat = new THREE.MeshStandardMaterial({ color: 0x78909c, metalness: 0.5, roughness: 0.5 });
  const bottom = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.02, 0.4), trayMat);
  bottom.position.set(0, -0.1, 0); tray.add(bottom);
  const front = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.03), mat);
  front.position.set(0, 0, 0.2); tray.add(front);
  const fHandle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.04), dark);
  fHandle.position.set(0, 0, 0.23); tray.add(fHandle);
  for (const sx of [-0.26, 0.26]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.2, 0.4), trayMat);
    side.position.set(sx, -0.02, 0); tray.add(side);
  }
  tray.position.set(0, 1.22, 0.42);
  group.add(tray);
  // The folder, standing in the tray, leaning back against the body.
  const folder = buildReadableNote({ variant: 'folder', label: 'CX-13 — CX-18' });
  folder.rotation.x = -Math.PI / 2 + 0.22;
  folder.position.set(0, 1.16, 0.36);
  group.add(folder);
  cxFolderGroup = group;
  return group;
}

// ─── Room builder registry (Phase 1 data-driven scene assembly) ─────────────
// Maps the `fn` strings in data/rooms.js to existing builders. Wrappers
// translate the loader's (pos, rotY, args, ctx) signature into the
// individual builder's parameter shape. Compound builders (atrium,
// elevator, ceiling, decorate_*, centerpiece, windows) accept ctx and
// piggy-back on scene.add / decoTickers internally — they return null
// so the loader doesn't double-add anything.
let _roomBuildersRegistered = false;
// ── Procedural plaster/painted-wall surface ───────────────────────────
// Replaces the flat single-colour MeshStandardMaterial that made walls
// read as "Roblox". One shared 256px CanvasTexture (near-white mottle so
// per-room colour still tints through via material.color) plus a matching
// bump map for subtle painted-drywall relief. Mobile-cheap: textures are
// generated once and reused across every wall; only the tint differs.
let _wallMapTex = null;
let _wallBumpTex = null;
let _wallRoughTex = null;
function _buildWallTextures() {
  // Diffuse: white base with faint low-frequency mottle + fine grain.
  // Kept near-white so material.color is preserved (map multiplies colour).
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, 256, 256);
  // Soft blotches of slightly-off-white for uneven paint/plaster.
  for (let i = 0; i < 18; i++) {
    const x = Math.random() * 256, y = Math.random() * 256;
    const r = 30 + Math.random() * 70;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    const tone = 224 + Math.floor(Math.random() * 22); // 224..245
    grad.addColorStop(0, `rgba(${tone},${tone},${tone},0.16)`);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Fine speckle for a tooth/paper grain.
  const img = g.getImageData(0, 0, 256, 256);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 12;
    d[i] = Math.min(255, Math.max(0, d[i] + n));
    d[i + 1] = Math.min(255, Math.max(0, d[i + 1] + n));
    d[i + 2] = Math.min(255, Math.max(0, d[i + 2] + n));
  }
  g.putImageData(img, 0, 0);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;

  // Bump: mid-grey base + the same speckle so light catches the grain.
  const cb = document.createElement('canvas');
  cb.width = cb.height = 256;
  const gb = cb.getContext('2d');
  gb.fillStyle = '#808080';
  gb.fillRect(0, 0, 256, 256);
  const bimg = gb.getImageData(0, 0, 256, 256);
  const bd = bimg.data;
  for (let i = 0; i < bd.length; i += 4) {
    const n = 128 + (Math.random() - 0.5) * 46;
    bd[i] = bd[i + 1] = bd[i + 2] = n;
  }
  gb.putImageData(bimg, 0, 0);
  const bump = new THREE.CanvasTexture(cb);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;

  // Roughness: low-frequency gloss variation (buffed vs matte patches) so the
  // wall doesn't reflect the IBL as one flat sheen. roughnessMap multiplies the
  // material roughness (we set that to 1.0), reading the green channel. Linear
  // colour space — NOT sRGB. Range ~0.66..0.94.
  const cr = document.createElement('canvas');
  cr.width = cr.height = 256;
  const gr = cr.getContext('2d');
  gr.fillStyle = '#cdcdcd';            // ~0.80 base
  gr.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 16; i++) {
    const x = Math.random() * 256, y = Math.random() * 256;
    const r = 40 + Math.random() * 80;
    const grad = gr.createRadialGradient(x, y, 0, x, y, r);
    const v = 170 + Math.floor(Math.random() * 70); // 0.66..0.94
    grad.addColorStop(0, `rgba(${v},${v},${v},0.5)`);
    grad.addColorStop(1, 'rgba(205,205,205,0)');
    gr.fillStyle = grad;
    gr.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const rough = new THREE.CanvasTexture(cr);
  rough.colorSpace = THREE.NoColorSpace;
  rough.wrapS = rough.wrapT = THREE.RepeatWrapping;

  _wallMapTex = map;
  _wallBumpTex = bump;
  _wallRoughTex = rough;
}
function makeWallMaterial(color = 0xf4ecd8, metal = 0) {
  if (!_wallMapTex) _buildWallTextures();
  // Walls stay matte (flat roughness) and only weakly pick up the IBL — a
  // roughnessMap here created glossy patches that reflected the bright sky and
  // blew out to white under bloom. envMapIntensity kept low for the same reason.
  return new THREE.MeshStandardMaterial({
    color,
    map: _wallMapTex,
    bumpMap: _wallBumpTex,
    bumpScale: 0.04,
    metalness: (metal || 0) * 0.2,
    roughness: 0.92,
    envMapIntensity: 0.5,
  });
}
// Shared accessor so floor plates can borrow the wall roughness variation.
function wallRoughnessTexture() {
  if (!_wallRoughTex) _buildWallTextures();
  return _wallRoughTex;
}

// Shared tinted glass for the office curtain-wall windows. Low opacity so
// the skyline reads through; high envMapIntensity so it picks up the IBL
// reflection once scene.environment is set.
let _officeGlassMat = null;
function officeGlassMaterial() {
  if (!_officeGlassMat) {
    _officeGlassMat = new THREE.MeshStandardMaterial({
      color: 0xbcd6ee, transparent: true, opacity: 0.16,
      metalness: 0.3, roughness: 0.04, envMapIntensity: 1.0,
      depthWrite: false, side: THREE.DoubleSide,
    });
  }
  return _officeGlassMat;
}

// Procedural suspended-ceiling acoustic tile: a near-white 2×2 tile cell with
// recessed grout lines + faint per-tile speckle. Tiled across the office
// ceiling it reads as a real dropped grid instead of a blank white slab — the
// single biggest "this is an office" cue overhead. Generated once, shared.
let _ceilingTileTex = null;
function ceilingTileTexture() {
  if (_ceilingTileTex) return _ceilingTileTex;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#eef0f1';
  g.fillRect(0, 0, 256, 256);
  // Faint acoustic speckle.
  for (let i = 0; i < 1400; i++) {
    const v = Math.random();
    g.fillStyle = v > 0.5 ? 'rgba(255,255,255,0.5)' : 'rgba(150,155,160,0.18)';
    g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  // 2×2 grid grout (so tex.repeat gives an even tile count).
  g.strokeStyle = 'rgba(120,126,132,0.85)';
  g.lineWidth = 4;
  for (const p of [0, 128, 256]) {
    g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 256); g.stroke();
    g.beginPath(); g.moveTo(0, p); g.lineTo(256, p); g.stroke();
  }
  // Soft inner shadow at each tile edge for depth.
  g.strokeStyle = 'rgba(90,95,100,0.25)';
  g.lineWidth = 10;
  for (const p of [0, 128]) {
    g.strokeRect(p + 6, p + 6, 116, 116);
    g.strokeRect(p + 6, (p + 128) % 256 + 6, 116, 116);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  _ceilingTileTex = tex;
  return tex;
}

// The city round an office floor (world/cityView.js), on its own floor only.
function buildOfficeSkyline(floorIdx) {
  const city = officeCity(floorBaseY(floorIdx));
  city.traverse((o) => { o.userData.floor = floorIdx; });
  scene.add(city);
}

function registerRoomBuilders() {
  if (_roomBuildersRegistered) return;
  _roomBuildersRegistered = true;

  // Shared helpers — drawers / texture builders the loader needs for
  // 'poster', 'wall_sign', 'ceo_portrait' entry types.
  registerSharedHelpers({
    makeLabelSprite,
    makeWallSign,
    buildPosterTexture,
    buildCeoPortrait,
    wallMaterialFactory: (material) => makeWallMaterial(
      (material && material.color) || 0xf4ecd8,
      (material && material.metal) || 0,
    ),
  });

  // ── Furniture / decor builders (return THREE.Object3D) ────────────
  registerRoomBuilder('chair', (pos, rotY, args) =>
    buildChair(pos[0], pos[2], rotY || 0, args.color));
  registerRoomBuilder('desk', (pos, rotY, args) =>
    buildDesk(pos[0], pos[2], rotY || 0, args.w, args.d, args.color));
  registerRoomBuilder('monitor', (pos, rotY, args) =>
    buildMonitor(pos[0], pos[2], rotY || 0, args.screenColor));
  registerRoomBuilder('plant', (pos) => buildPlant(pos[0], pos[2]));
  registerRoomBuilder('water_cooler', (pos) => buildWaterCooler(pos[0], pos[2]));
  registerRoomBuilder('couch', (pos, rotY) => buildCouch(pos[0], pos[2], rotY || 0));
  registerRoomBuilder('filing_cabinet', (pos, rotY) =>
    buildFilingCabinet(pos[0], pos[2], rotY || 0));
  registerRoomBuilder('bookshelf', (pos, rotY, args) =>
    buildBookshelf(pos[0], pos[2], rotY || 0, args.w));
  registerRoomBuilder('shelving', (pos, rotY, args) =>
    buildShelving(pos[0], pos[2], rotY || 0, args.seed));
  registerRoomBuilder('plinth', (pos, rotY, args) => {
    const g = buildPlinth(args.w, args.h, args.d);
    g.position.set(pos[0], 0, pos[2]); g.rotation.y = rotY || 0;
    return g;
  });
  registerRoomBuilder('library_counter', (pos, rotY) =>
    buildLibraryCounter(pos[0], pos[2], rotY || 0));
  registerRoomBuilder('table', (pos, rotY, args) =>
    buildTable(pos[0], pos[2], rotY || 0, args.w));
  registerRoomBuilder('lamp', (pos, rotY, args) => buildLamp(pos[0], pos[2], args || {}, pos[1]));
  registerRoomBuilder('badge_printer', (pos, rotY) =>
    buildBadgePrinter(pos[0], pos[2], rotY || 0));
  registerRoomBuilder('house_rules', (pos, rotY) =>
    buildHouseRulesFrame(pos[0], pos[2], rotY || 0));
  registerRoomBuilder('readable_note', (pos, rotY, args) => {
    const group = buildReadableNote({ label: args.label, variant: args.variant });
    group.position.set(pos[0], pos[1] || 0, pos[2]);
    group.rotation.y = rotY || 0;
    if (args.doc) readableNotes.push({ group, docId: args.doc });
    return group;
  });
  // PROP-05 — floor-4 ceiling cable trays converging on the elevator
  // shaft (the physical hint that everything routes up to floor M).
  registerRoomBuilder('cable_trays', () => buildCableTrays());
  // Each office floor's centrepiece (world/landmarks.js)
  for (const [fn, build] of [['ops_centre', buildOpsCentre], ['tower_model', buildTowerModel], ['board_table', buildBoardTable]]) {
    registerRoomBuilder(fn, (pos, rotY, args, ctx) => {
      const made = build(), root = made.root || made;
      root.position.set(pos[0], pos[1] || 0, pos[2]); root.rotation.y = rotY || 0;
      if (made.tickers) ctx.decoTickers?.push(...made.tickers);
      return root;
    });
  }

  // ── Kedash Protocol ambient props (Phase 5b) ──────────────────────
  // PROP-07 — six identical team photos, library wall.
  registerRoomBuilder('team_photos', (pos, rotY) => {
    const group = buildTeamPhotosWall();
    group.position.set(pos[0], pos[1] || 0, pos[2]);
    group.rotation.y = rotY || 0;
    return group;
  });
  // PROP-09 / PROP-11 / PROP-13 — animated wall screens; their update(dt)
  // rides the existing decoTickers path.
  for (const [kind, build] of [
    ['seats_dashboard', buildSeatsDashboard],
    ['token_counter', buildTokenCounter],
    ['rec_mirror', buildRecMirror],
  ]) {
    registerRoomBuilder(kind, (pos, rotY, args, ctx) => {
      const h = build();
      h.group.position.set(pos[0], pos[1] || 0, pos[2]);
      h.group.rotation.y = rotY || 0;
      if (h.update) ctx.decoTickers.push((dt) => h.update(dt));
      return h.group;
    });
  }
  // PROP-12 — Employee-of-the-Month corkboard, every month the same face.
  // drawCeoPortrait paints a whole canvas; the corkboard wants a
  // (ctx2d, pw, ph) painter — render once offscreen, blit per card.
  registerRoomBuilder('eotm_corkboard', (pos, rotY) => {
    const off = document.createElement('canvas');
    off.width = 192; off.height = 224;
    drawCeoPortrait(off);
    const group = buildEotmCorkboard({
      drawPortrait: (x, pw, ph) => x.drawImage(off, 0, 0, pw, ph),
    });
    group.position.set(pos[0], pos[1] || 0, pos[2]);
    group.rotation.y = rotY || 0;
    return group;
  });
  // Capstone — "Your Own Playbook" board. Self-adds + self-registers its
  // interactable; lights one slot per chapter from verified test-pass state.
  registerRoomBuilder('playbook_board', (pos, rotY, args, ctx) => {
    const pb = buildPlaybookBoard({
      scene: ctx.scene,
      position: pos,
      rotY: rotY || 0,
      floor: 1,
      pieceState: (chId) => window.Progress?.playbookPieceState?.(getProgress(), chId) || 'none',
      onInteract: (pieces) => openPlaybookInventory(pieces),
      onComplete: () => {
        // "It's alive" beat — the whole pack lit. One-shot, before the finale.
        try {
          if (!Story.getFlag?.('playbookComplete')) {
            Story.setFlag?.('playbookComplete');
            showHintToast('📦 Your Playbook is complete: 15 files, one per chapter. You made every one of them.');
          }
        } catch {}
      },
    });
    ctx.decoTickers.push((dt) => pb.update(dt));
    return null;   // self-added to scene
  });
  // Capstone — the "Product Lab" bench (ch17). Locked until ch17-test passes;
  // then E opens the 18-template catalog overlay. Self-adds + self-registers.
  registerRoomBuilder('product_lab', (pos, rotY, args, ctx) => {
    const bench = buildProductLabBench({
      scene: ctx.scene,
      position: pos,
      rotY: rotY || 0,
      floor: 1,
      isUnlocked: () => isTestDone('ch17-test'),
      stepLabel: () => {
        const ref = getObjectiveRef();
        return ref?.chapterId === CAPSTONE_ID ? (ref.kind === 'test' ? 'Plan and try your first product' : `Final chapter: ${_stepTitle(ref)}`) : '';
      },
      lockedText: () => `Product Lab, for the final chapter. ${capstoneMissing(true)}`,
      onInteract: () => {
        if (!isTestDone('ch17-test')) {
          // The final chapter has no teacher in the building: it is taught
          // here, step by step. Before 2026-12-22 it could only be opened from
          // the 2D dashboard and the 3D game just stopped after chapter 16.
          const ref = getObjectiveRef();
          if (ref?.chapterId === CAPSTONE_ID && window.LessonOverlay?.open) {
            window.LessonOverlay.open(ref.kind === 'test'
              ? { chapterId: CAPSTONE_ID, kind: 'test', isTest: true }
              : { chapterId: CAPSTONE_ID, lessonId: ref.lessonId, kind: 'npc' });
          } else {
            showHintToast(`🛠 This bench is for the final chapter: ${capstoneMissing()}`);
          }
          return;
        }
        if (isProductLabOpen()) return;
        inputLocked = true;
        openProductLab({
          getProgress: () => getProgress(),
          onBuilt: (id) => {
            let p = window.App?.progress || window.Progress.load();
            p = window.Progress.recordProductBuilt(p, id, 75);
            window.Progress.save(p);
            window.App.progress = p;
            try { window.App.refreshSidebar?.(); } catch {}
          },
          onClose: () => { inputLocked = false; },
        });
      },
      onFirstUnlock: () => {
        try {
          if (!Story.getFlag?.('productLabOpen')) {
            Story.setFlag?.('productLabOpen');
            showHintToast('🛠 The Product Lab is open. Plan any of the 18 products at the bench in reception and put its pieces together.');
          }
        } catch {}
      },
    });
    ctx.decoTickers.push((dt) => bench.update(dt));
    return null;   // self-added to scene
  });
  // The player's own desk: what the Desk Shop sells stands on it (world/playerDesk.js).
  registerRoomBuilder('player_desk', (pos, rotY, args, ctx) => {
    playerDesk = buildPlayerDesk({
      scene: ctx.scene, position: pos, rotY, progress: getProgress, floor: () => currentFloor,
      view: () => container.closest('.play-view') || container,
      locked: () => inputLocked, setLocked: (v) => { inputLocked = !!v; if (v) { keys = {}; jumpRequested = false; } },
      addCollider: (c) => addColliderAABB(c.minX, c.maxX, c.minZ, c.maxZ, 1),
      toast: showHintToast, busy: () => inputLocked || _hintToastActive || !_settledIn(), sound: playUi,
      // For its one hint: how far away the player is, and whether they are in reception with a chapter behind them.
      away: () => (currentFloor === 1 && player ? Math.hypot(player.position.x - pos[0], player.position.z - pos[2]) : Infinity),
      inLobby: () => currentFloor === 1 && currentZoneIndex() === 0 && isTestDone('ch01-test'),
      flag: (k) => !!Story.getFlag?.(k), setFlag: (k) => Story.setFlag?.(k),
    });
    playerDesk.register();
    ctx.decoTickers.push((dt) => playerDesk?.update(dt));
    return null;   // self-added to scene
  });
  // PROP-08 — open filing-cabinet drawer, CX-13 — CX-18.
  registerRoomBuilder('cx_folder', (pos, rotY) => {
    const group = buildCxFolder();
    group.position.set(pos[0], pos[1] || 0, pos[2]);
    group.rotation.y = rotY || 0;
    return group;
  });

  // ── Compound builders (each owns its own multi-mesh placement) ───
  // Each returns null because the underlying builder already calls
  // scene.add internally; we forward any per-frame tickers to ctx.
  registerRoomBuilder('reception_windows', (pos, rotY, args, ctx) => {
    try { receptionWindows = buildReceptionWindows(ctx.scene); }
    catch (e) { console.warn('reception windows failed', e); }
    return null;
  });
  // Window center rides the data entry's pos ([wallX, 0, z]) so the
  // editor-exported library layout stays the source of truth.
  registerRoomBuilder('library_arched_window', (pos, rotY, args, ctx) => {
    try {
      libraryWindow = buildLibraryArchedWindow(ctx.scene, {
        wallX: Array.isArray(pos) ? pos[0] : -33,
        z: Array.isArray(pos) ? pos[2] : -28,
      });
    } catch (e) { console.warn('library window failed', e); }
    return null;
  });
  // Ceiling kit centers itself on the entry's pos (the room center).
  registerRoomBuilder('library_ceiling', (pos, rotY, args, ctx) => {
    try {
      buildLibraryCeiling(ctx.scene, {
        cx: Array.isArray(pos) ? pos[0] : -22,
        cz: Array.isArray(pos) ? pos[2] : -22,
      });
    } catch (e) { console.warn('library ceiling failed', e); }
    return null;
  });
  // Library floor — a floor_plate with a wood-plank canvas texture.
  // Kept as a dedicated builder (instead of teaching roomsLoader about
  // patterns) so roomsLoader.js keeps its pinned ?v= module identity
  // with the in-game editor.
  registerRoomBuilder('library_floor', (pos, rotY, args) => {
    const w = args.w ?? 22, d = args.d ?? 22;
    // The arched window hangs on the west wall: leave the wall bare there.
    if (dressWestRoom(scene, 'ch05', { doors: 's', bare: [{ at: -28, w: 3.5, bottom: 0.4, top: 3.79, bare: true }] })) return null;
    const tex = floorPatternTexture('wood');
    if (tex) tex.repeat.set(w / 4, d / 4);
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshStandardMaterial({
        color: args.color ?? 0x8d6e63, map: tex || null, roughness: 0.85,
      }),
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(pos[0], pos[1] || 0, pos[2]);
    mesh.receiveShadow = true;
    return mesh;
  });
  registerRoomBuilder('decorate_reception', (pos, rotY, args, ctx) => {
    try { decorateReception(ctx.scene, ctx.decoTickers); }
    catch (e) { console.warn('reception deco failed', e); }
    return null;
  });
  registerRoomBuilder('decorate_library', (pos, rotY, args, ctx) => {
    try { decorateLibrary(ctx.scene, ctx.decoTickers); }
    catch (e) { console.warn('library deco failed', e); }
    return null;
  });
  // PROP-10 — blank spines + 9:41 clock for the live west-wing library.
  registerRoomBuilder('library_dressing', (pos, rotY, args, ctx) => {
    try { decorateLibraryAnomalies(ctx.scene, ctx.decoTickers); }
    catch (e) { console.warn('library dressing failed', e); }
    return null;
  });
  registerRoomBuilder('reception_centerpiece', (pos, rotY, args, ctx) => {
    try { buildReceptionCenterpiece(ctx.scene, ctx.decoTickers); }
    catch (e) { console.warn('centerpiece failed', e); }
    return null;
  });
  registerRoomBuilder('atrium', (pos, rotY, args, ctx) => {
    try {
      const atrium = buildAtrium(ctx.scene, { mobile: isLowGraphics() });
      if (atrium?.tickers) for (const t of atrium.tickers) ctx.decoTickers.push(t);
    } catch (e) { console.warn('atrium failed', e); }
    return null;
  });
  registerRoomBuilder('elevator', (pos, rotY, args, ctx) => {
    try {
      const elev = buildElevator(ctx.scene, { mobile: isLowGraphics() });
      if (elev?.tick) { const t = (dt, now) => elev.tick(dt, now); t.everywhere = true; ctx.decoTickers.push(t); }
      elevatorRef = elev;
    } catch (e) { console.warn('elevator failed', e); }
    return null;
  });
}

// ─── Story-inspectable props (PROP-04 / PROP-06) ─────────────────────────────
// Runs in buildWorld AFTER clearInteractables() — the prop groups are created
// by room builders during loadRoom(), which executes before the wipe, so they
// can't self-register at build time.
function registerStoryInspectables() {
  const entries = [
    // Portrait hangs on the back wall behind the reception desk — the
    // desk keeps the player ~3m away, so its radius is more generous.
    { group: ceoPortraitGroup,  docId: 'portrait',      radius: 3.4,
      prompt: 'Inspect portrait: press E',      glowColor: 0xc9a44c },
    { group: badgePrinterGroup, docId: 'badge_printer', radius: 2.4,
      prompt: 'Inspect badge printer: press E', glowColor: 0x7fd4a0 },
    // PROP-01: framed yellowed house rules near the ch03 kiosk.
    { group: houseRulesGroup,   docId: 'house_rules',   radius: 2.6,
      prompt: 'Read the framed page: press E', glowColor: 0xc9a44c },
    // PROP-08: the open CX-13–18 drawer in the File Workshop.
    { group: cxFolderGroup,     docId: 'cx_folder',     radius: 2.4,
      prompt: 'Inspect folder: press E',        glowColor: 0xc9a44c },
  ];
  for (const { group, docId, prompt, glowColor, radius } of entries) {
    if (!group || !group.parent) continue;
    const wp = new THREE.Vector3();
    group.getWorldPosition(wp);
    // The badge printer in the lobby prints the player's badge, and a new one
    // after a promotion (see openBadgePrinter). Other inspectables
    // (portrait, house rules, cx_folder) keep the read-only inspect card.
    const onInteract = (docId === 'badge_printer')
      ? () => openBadgePrinter()
      : () => openInspectCard(docId);
    const getPromptText = (docId === 'badge_printer')
      ? () => `${!Story.getFlag?.('lobby_badge_printed') ? 'Print your badge' : Story.getFlag(badgeFlag()) ? 'Look at your badge' : 'Print your new badge'}: press E`
      : () => prompt;
    registerInteractable({
      mesh: group,
      kind: 'story-inspect',
      position: [wp.x, wp.z],
      radius,
      glowSize: 0.9,
      glowColor,
      parent: scene,
      onInteract,
      getPromptText,
    });
    // These props are ROOM entries (data/rooms.js) — the editor must keep
    // treating them as such. registerInteractable's _isInteractable tag
    // would win in the editor's tagKind() and route drags to the (absent)
    // LESSON_DELIVERY override path, so drop it. Interaction still works:
    // the proximity loop re-attaches _interactable on hover.
    delete group.userData._isInteractable;
  }
}

// ─── Rewards for things found and done in the office ─────────────────────────
function saveProgress(p) {
  p = window.Achievements?.sweep ? window.Achievements.sweep(p) : p;
  window.Progress.save(p);
  if (window.App) window.App.progress = p;
  try { window.App.refreshSidebar?.(); } catch {}
}
// Said when the player's hands are free again: not on top of an open page or scene.
function toastWhenFree(text) {
  const t = setInterval(() => {
    if (!scene) { clearInterval(t); return; }
    if (inputLocked || _hintToastActive) return;
    clearInterval(t); showHintToast(text);
  }, 400);
}
// A page of the case file (data/story_docs.js) counts, and pays, once.
function recordDoc(docId) {
  const P = window.Progress, before = getProgress(), after = P.recordDocRead(before, docId);
  if (after === before) return;
  saveProgress(after);
  const n = P.caseFileCount(after), all = P.CASE_FILE_TOTAL;
  toastWhenFree(`🗂 Case file: page ${n} of ${all}. +${P.DOC_PP} PP${n === all ? '. That is all of them.' : ''}`);
}
// Pages read before the case file existed.
function syncCaseFile() {
  let p = getProgress();
  const before = p;
  if (!p) return;
  for (const id of window.Progress.CASE_FILE_IDS) if (Story.collectibleRead(id)) p = window.Progress.recordDocRead(p, id);
  p = window.Achievements?.sweep ? window.Achievements.sweep(p, { quiet: true }) : p;
  if (p !== before) saveProgress(p);
}

// ─── Readable collectible notes (SYS-06) ─────────────────────────────────────
// Registers any built-but-unregistered note as an interactable. Called
// from buildWorld (floor-1 notes are built by loadRoom BEFORE the
// clearInteractables() wipe) and from loadFloor (floor-3/4 notes are
// lazy-built AFTER the wipe, so they register immediately). Tier gating
// is evaluated at prompt/interact time so a mid-session tier change
// (e.g. TWIST 2 completing two metres from the client-profiles folder)
// unlocks without a rebuild.
function registerReadableNotes() {
  for (const note of readableNotes) {
    const { group, docId } = note;
    if (!group || !group.parent || group.userData._noteRegistered) continue;
    group.userData._noteRegistered = true;
    const doc = window.STORY_DOCS?.[docId] || {};
    const noteFloor = group.userData.floor || 1;
    const unlocked = () => Story.getTier() >= (doc.unlockTier || 0);
    const wp = new THREE.Vector3();
    group.getWorldPosition(wp);
    const it = registerInteractable({
      mesh: group,
      kind: 'readable-note',
      position: [wp.x, wp.z],
      radius: 1.8,
      glowSize: 0.7,
      glowColor: 0xc9a44c,
      parent: scene,
      getPromptText: () => {
        // Locked notes are hidden entirely (tickReadableNotes), so no prompt.
        if (currentFloor !== noteFloor || !unlocked()) return '';
        const read = Story.collectibleRead?.(docId);
        return `${read ? 'Read again' : 'Read'} “${doc.title || 'document'}”: press E`;
      },
      onInteract: () => {
        if (currentFloor !== noteFloor) return;
        if (!unlocked()) { playUi('cancel'); return; }
        openDocument({ title: doc.title || 'Document', body: doc.body || '' });
        Story.markCollectibleRead?.(docId);
        recordDoc(docId);
      },
    });
    if (it?.glow) {
      // The ring is parented to the scene at y=0.02 — lift it onto the
      // note's floor plate and tag it so floor culling hides it.
      it.glow.userData.floor = noteFloor;
      it.glow.position.y = floorBaseY(noteFloor) + 0.02;
    }
    // Stash refs so tickReadableNotes can hide/show the note + its glow as the
    // tier (and floor) changes, and fire the unlock hint.
    note._glow = it?.glow || null;
    note._floor = noteFloor;
    note._doc = doc;
    note._at = [wp.x, wp.z];
    // Same editor-compat trick as registerStoryInspectables: these are
    // ROOM entries; keep the editor routing drags to rooms.js.
    delete group.userData._isInteractable;
  }
  tickReadableNotes();   // hide any locked notes immediately on (re)build
}

// One-shot "a colleague mentions it" hint per collectible, delivered the first
// time it's unlocked AND the player is on its floor (so the location is
// reachable). Phrased as overheard chatter naming the doc + where it is.
const READABLE_HINTS = {
  cut_letter:         '📄 Somebody left a letter on the cabinet in the File Workshop.',
  trainer_contract:   '📄 There is a sheet of paper on one of the desks on this floor.',
  call_sheet:         '📄 A sheet of paper is lying near the water cooler.',
  usage_slip:         '📄 Somebody dropped a sheet with numbers on this floor.',
  cycle_report_01:    '📄 A folder is lying by the sofas in reception. The label says CYCLE 01.',
  cycle_report_06:    '📄 There is a report by the front desk. The label says CYCLE 06.',
  cycle_report_02:    '📄 There is a report between the shelves in the Knowledge Library. The label says CYCLE 02.',
  cycle_report_03:    '📄 A folder is lying on this floor. The label says CYCLE 03.',
  cycle_report_04:    '📄 A folder is lying on this floor. The label says CYCLE 04.',
  cycle_report_05:    '📄 There is a report on this floor. The label says CYCLE 05.',
  learnings_fragment_1: '📄 A torn page is lying on this floor. It says learnings.md at the top.',
  learnings_fragment_2: '📄 The last page of learnings.md is up here, in the loft.',
  client_profiles:    '📄 The client file is still lying on this floor. You are allowed to read it now.',
};
let _hintToastActive = false;
// Hints about places wait until the player has been back for a moment, so a reload does not open with one.
const _settledIn = () => player && !inputLocked && performance.now() - _playStartMs > 8000;
// One at a time, long enough to read, and never on top of a promotion (ui/hints.js).
function showHintToast(text) { showHint(text); }

// Per-tick: hide locked collectibles entirely (option 1), show unlocked ones on
// their floor, and fire each note's one-shot unlock hint (at most one at a time
// so they queue instead of stacking). Called from applyFloorVisibility (floor
// changes) + the 1 Hz tier poll (tier changes).
function tickReadableNotes() {
  let tier = 0;
  try { tier = Story.getTier(); } catch { return; }
  let firedThisTick = false;
  for (const note of readableNotes) {
    if (!note.group || !note.group.userData._noteRegistered) continue;
    const doc = note._doc || window.STORY_DOCS?.[note.docId] || {};
    const unlocked = tier >= (doc.unlockTier || 0);
    const onFloor = currentFloor === (note._floor || 1);
    const show = unlocked && onFloor;
    note.group.visible = show;
    if (note._glow) note._glow.visible = show;
    // Downstairs only in the room it lies in; upstairs a floor is one room.
    const hereToo = onFloor && player && (currentFloor !== 1 || !note._at || zoneIndexAt(note._at[1], note._at[0]) === zoneIndexAt(player.position.z));
    if (show && hereToo && !firedThisTick && !_hintToastActive && _settledIn()) {
      const flag = `notehint:${note.docId}`;
      if (!Story.getFlag?.(flag) && READABLE_HINTS[note.docId] && !storyEnded()) {   // the closing line stays the last note
        Story.setFlag?.(flag);
        showHintToast(READABLE_HINTS[note.docId]);
        firedThisTick = true;
      }
    }
  }
}

// Capstone inventory — opened from the Playbook Board (E). Shows which real
// `.claude/` pieces the player has really made, and which remain.
function openPlaybookInventory(pieces) {
  const need = pieces.filter(p => !_isSide(p.chId)), all = need.length;   // the optional chapter's file is a bonus
  const done = need.filter(p => p.done).length, bonus = pieces.some(p => p.done && _isSide(p.chId));
  const own = pieces.filter(p => p.state === 'self-reported').length;
  const rows = pieces.map((p) => {
    const missing = !p.done && isTestDone(`${p.chId}-test`);   // passed with the Quiz
    return `${p.state === 'verified' ? '✅' : p.done ? '☑' : '⬜'}  ${_isSide(p.chId) ? sideName(p.chId) : `Chapter ${indexForChapterId(p.chId) + 1}`}: ${p.what}${missing ? ' (chapter passed, file still to make)' : p.state === 'self-reported' ? ' (self-reported)' : ''}`;
  }).join('\n');
  const body =
    `${done} of ${all} files made${bonus ? ', and the optional one' : ''}${done ? ` (${[done + bonus - own && `${done + bonus - own} verified`, own && `${own} self-reported`].filter(Boolean).join(', ')})` : ''}\n\n` +
    `This board fills up as you learn. One square is one chapter's hands-on test: there you make one small file ` +
    `that tells Claude Code how you like to work. Together they are your Playbook. ` +
    `The files are on your own computer, so you can keep using them in your real work.\n\n` +
    rows +
    (own ? `\n\nA self-reported piece has a dashed outline: you pasted the answer, the game did not see the run. In the downloaded game, let the game run that hands-on test itself and the piece turns solid gold.` : '') +
    (done < all
      ? `\n\nTo add a file, take the hands-on test at the end of its chapter. When you pass, it goes on this board by itself. The Quiz also finishes a chapter, but its square stays dark. The final chapter has no square: what you make there goes on the bench beside this board.`
      : `\n\nComplete. Every file here is one you made and used at least once.`);
  try { openDocument({ title: 'Your Playbook', body }); } catch {}
}

// ─── World construction ──────────────────────────────────────────────────────
// In steps, with a breath between them, so the loading screen keeps moving and the
// page keeps answering. `left`: the player went away meanwhile, stop building.
let _building = false;
const breathe = () => new Promise((r) => setTimeout(r, 0));
// Asked in between small pieces of work: lets the page breathe when the last pause
// was over 10 ms ago. False: the player left, stop.
function pacer(left) {
  let from = performance.now();
  return async () => { if (performance.now() - from > 10) { await breathe(); from = performance.now(); } return !left(); };
}
async function buildWorld(left) {
  _building = true;
  try { await _buildWorld(left); } finally { _building = false; }
}
async function _buildWorld(left) {
  // Before the rooms are built: the Playbook board and the Product Lab bench
  // register themselves during loadRoom(), and a wipe afterwards left both dead
  // (no prompt, no E) in every game (playtest, 2026-12-22).
  clearInteractables();
  scene = new THREE.Scene();
  letSleep(scene);
  // Skydome replaces the previous flat scene.background. Fog still set
  // per zone by LightingManager / SkyDome together so geometry doesn't
  // pop into existence at the boundary.
  scene.background = null;
  scene.fog = new THREE.Fog(0xeaf3ff, 30, 70);

  // All scene lighting is now driven by LightingManager + per-zone presets.
  // See play/lighting/zone-presets.js to author/tune zones (incl. 3-16).
  lighting = new LightingManager(scene, { mobile: isLowGraphics() });

  // Skydome — gradient + sun. Per-zone preset applied alongside lighting.
  skyDome = new SkyDome(scene);
  skyDome.applyPreset(getSkyPresetForZone(0).sky);

  // ─── Phase 1 data-driven assembly ─────────────────────────────────
  // Floor-1 room contents live in data/rooms.js. The loader walks each
  // room's `objects` array and dispatches by entry type:
  //   wall, floor_plate, wall_sign, ceo_portrait      → raw geometry
  //   decoration                                       → makeDecoration()
  //   builder | clutter | poster                       → registered fn
  // Everything that was previously imperative (floor plates, wall
  // segments, the reception desk, plants, desks, chairs, monitors,
  // filing cabinets, bookshelves, tables, lamps, library wall sign,
  // reception/library ceilings, parallax windows, decorate_* passes,
  // reception centerpiece, atrium, elevator) is now declared in
  // data/rooms.js under either the `reception` or `library` room.
  registerRoomBuilders();
  decoTickers = [];
  readableNotes = [];
  const rest = pacer(left);
  const ctx = { scene, decoTickers, onLate: latePlaced(scene), rest };

  await breathe(); if (left()) return;
  await loadRoom(scene, window.ROOM_BY_ID('reception'), ctx);
  await breathe(); if (left()) return;
  dressLobby(scene);
  await breathe(); if (left()) return;
  buildLobbyFloor(scene);
  await breathe(); if (left()) return;
  resetSigns();
  setRoomTitles((chapter, i) => (i ? ZONE_THEMES[i]?.title || chapter.title : 'Reception'));
  buildDirectory(scene, 1, 0, floorThemeName);

  // Library moved to the west wing (north of Files). Its gated door
  // is now at the Files-Library boundary (z=-11, centered at x=-22).
  // openRot = +π/2 because the player approaches from the SOUTH side
  // (from Files) and the door swings into the library to the NORTH.
  // The old door at z=11 (south of reception) was repurposed — that
  // doorway is now the building's outside entrance (no gating, the
  // glazed double door is built by dressLobby in world/surfaces.js).
  await breathe(); if (left()) return;
  registerDoor(scene, -11, 'ch01', 'Knowledge Library', -22, Math.PI / 2);

  // (The old zone-2 → zone-3 door at z=33 was removed when the
  // library moved out of the south-of-reception slot. Files / Plan
  // Mode are now accessed via reception's west doorway, not a
  // z-axis corridor.)

  // West-wing rooms — shell (floor / walls / sign / accent strip) is
  // theme-derived per ZONE_THEMES[idx] and stays in code. Each call
  // also loads its room's furniture from window.ROOM_BY_ID(...).
  await breathe(); if (left()) return;
  buildFloor1WestRoom(2, -22, 0);    // Files       (CURRICULUM[2])
  await breathe(); if (left()) return;
  buildFloor1WestRoom(3, -22, 22);   // Plan Mode   (CURRICULUM[3])
  await breathe(); if (left()) return;
  // Library now lives north of Files in the west wing (it used to sit
  // directly south of reception, but the south side is now the
  // building's outdoor front facade). Walls + furniture + the ceiling
  // kit + arched window all come from data/rooms.js's 'library' entry
  // (the old bare stopgap ceiling plane was replaced by the
  // 'library_ceiling' builder kit from world/ceilings.js).
  try {
    const libRoom = window.ROOM_BY_ID && window.ROOM_BY_ID('library');
    if (libRoom) await loadRoom(scene, libRoom, ctx);
    if (left()) return;
  } catch (e) { console.warn('library load failed', e); }

  await breathe(); if (left()) return;
  // ─── Interactable objects (Pillar 2) — driven by lessonRegistry ──────────
  // Each chapter's delivery config either spawns an object or stays
  // NPC-delivered. NPC-delivered chapters need no object here.
  // (clearInteractables() now runs at the top of buildWorld.)
  interactObjects = [];
  const buildersByKind = {
    computer:         buildComputer,
    book:             buildBook,
    whiteboard:       buildWhiteboardObject,
    server:           buildServerRack,
    display:          buildDemoScreenObject,
    phone:            buildPhone,
    modelConsole:     buildModelConsole,
    dispatchBoard:    buildDispatchBoard,
    permissionsPanel: buildPermissionsPanel,
  };
  const openLessonNow = (info) => {
    _viaProp = info.lessonId;   // no teacher here: see queueNpcHandoff
    if (window.LessonOverlay?.open) {
      window.LessonOverlay.open(info);
    } else {
      window.App?.navigate?.('lesson', {
        chapterId: info.chapterId, lessonId: info.lessonId, fromPlay: true,
      });
    }
  };
  const onObjectInteract = (info) => {
    // A prop obeys the same order as the teachers (lessonRegistry.js).
    const why = propLock(info?.chapterId);
    if (why) { openPropLockedCard(info.chapterId, why); return; }
    // Phase 4 pilot — ch04 whiteboard: first interaction runs the
    // Plan-Mode exercise. Passing it stores a knowledge-check flag
    // (`ch04-planmode`) + adds a +25 PP bonus through addBonusXP, then
    // opens the lesson. Once the flag is set, future presses skip
    // straight to the lesson (the existing already-done state).
    if (info?.chapterId === 'ch04') {
      const progress = window.App?.progress || window.Progress?.load?.();
      const planDone = !!progress?.knowledgeChecks?.['ch04-planmode']?.correct;
      if (!planDone && !isPlanModeOpen()) {
        inputLocked = true;
        openPlanModeExercise({
          onSuccess: () => {
            let p = window.App?.progress;
            if (!p && window.Progress?.load) p = window.Progress.load();
            if (p && window.Progress) {
              p = window.Progress.recordKnowledgeCheck(p, 'ch04-planmode', true, true);
              p = window.Progress.addBonusXP(p, 25);
              window.Progress.save(p);
              window.App.progress = p;
              try { window.App.refreshSidebar?.(); } catch {}
              try { window.Lesson?.showXpToast?.(25); } catch {}
            }
            // Hero reply — typed inside the dialogue card chrome so it
            // reads as the player character thinking out loud before
            // the lesson opens. Plays once per plan-pass.
            inputLocked = true;
            const d = dialogueEl;
            d.innerHTML = `
              <div class="dlg-card">
                <div class="dlg-header">
                  <div class="dlg-portrait">${window.Icons.svg('person')}</div>
                  <div class="dlg-who">
                    <div class="dlg-name">You</div>
                    <div class="dlg-role">at the whiteboard</div>
                  </div>
                </div>
                <div class="dlg-body" data-typewriter></div>
                <div class="dlg-actions">
                  <button class="btn-primary dlg-cancel">Open the lesson →</button>
                </div>
              </div>
            `;
            d.classList.add('visible');
            playUi('confirm');
            const line = 'Now the plan is right. The contracts stay where they are.';
            _currentVoiceProfile = PLAYER_VOICE();
            startTypewriter(d.querySelector('[data-typewriter]'), line, 1.0);
            const proceed = () => {
              closeDialogue();
              openLessonNow(info);
            };
            d.querySelector('.dlg-cancel').onclick = () => { playUi('confirm'); proceed(); };
          },
          onClose: () => { inputLocked = false; },
        });
        return;
      }
    }
    openLessonNow(info);
  };
  for (const [chapterId, cfg] of Object.entries(LESSON_DELIVERY)) {
    if (!cfg.delivery || cfg.delivery === 'npc') continue;
    const builder = buildersByKind[cfg.delivery];
    if (!builder) continue;
    const loc = cfg.objectLocation;
    if (!loc?.position) continue;
    const cid = cfg.chapterId || chapterId;
    const ov = window.LESSON_DELIVERY_OVERRIDES?.[cid];
    // Editor-set deletion: skip the build entirely on this load.
    if (ov?.hidden === true) continue;
    try {
      // Editor-written per-chapter override (data/lesson_delivery_overrides.js).
      // If present, use it for the spawn position; the original loc
      // stays the unedited default that the override layers on top of.
      const rawPosition = (ov?.position && ov.position.length === 3) ? ov.position : loc.position;
      // Floor-base Y offset: data positions are floor-relative (y is
      // height above this chapter's floor plate). The spawn loop adds
      // floorBaseY so a floor-3 ch10 entry at y=0 lands on the floor-3
      // plate at world Y=9, not at world Y=0 (which would be floor 1).
      const floorY = floorBaseY(loc.floor || 1);
      const position = [rawPosition[0], (rawPosition[1] || 0) + floorY, rawPosition[2]];
      const obj = builder({
        scene,
        position,
        lookAt: cfg.lookAt || 0,
        chapterId: cid,
        lessonId: cfg.lessonId,
        useAt: cfg.useAt,
        useRadius: cfg.useRadius,
        onInteract: onObjectInteract,
        // PROP-03: the permissions panel settles all-green once the
        // guardrails test is passed. Evaluated at build time — the play
        // view fully restarts on return from the test view.
        locked: cfg.delivery === 'permissionsPanel'
          ? !!window.Progress?.isTestCleared?.(getProgress(), 'ch15-test')
          : undefined,
      });
      interactObjects.push(obj);
      const it = obj.interactable || obj.group?.userData?._interactable;
      if (it) {
        const usual = it.getPromptText;
        it.getPromptText = () => propPrompt(cid, usual);
        it.isLocked = () => !!propLock(cid);
        it.isGoal = () => { const r = objectiveNow(); return !!cfg.channel && r?.kind === 'lesson' && r.lessonId === cfg.lessonId; };
      }
      // Tag the returned group so the in-game editor can resolve a
      // raycast hit back to the LESSON_DELIVERY entry and mirror
      // edits into LESSON_DELIVERY_OVERRIDES. registerInteractable()
      // already set _isInteractable + _interactable on the mesh;
      // here we add the back-references the editor needs to (a)
      // display chapter info, (b) write x/y/z into the overrides map.
      const root = obj?.group;
      if (root && root.userData) {
        root.userData._lessonDeliveryRef = loc;
        root.userData._interactableChapterId = cid;
        root.userData._interactableKind = cfg.delivery;
        // Every part, not only the root: tagSceneFloor1() puts untagged parts
        // on floor 1, which hid all the upper-floor props on their own floor.
        root.traverse((o) => { o.userData.floor = loc.floor || 1; });
        if (Array.isArray(ov?.scale) && ov.scale.length === 3) {
          root.scale.set(ov.scale[0], ov.scale[1], ov.scale[2]);
        }
        // Tag the glow ring with the same floor so floor visibility
        // hides it on other floors (the ring is parented directly to
        // the scene, not to the interactable group, so it wouldn't
        // inherit the group's floor tag automatically).
        // NOTE: `_interactable` lives on the inner interactable MESH, not
        // on the group `root` — the old `root.userData._interactable`
        // lookup always missed, so floor-3/4 glow rings were never tagged
        // and leaked as glowing rings floating in the sky on every floor.
        // Traverse to find the real interactable mesh + tag its ring.
        root.traverse((o) => {
          const glow = o.userData?._interactable?.glow;
          if (glow?.userData) glow.userData.floor = loc.floor || 1;
        });
      }
    } catch (e) {
      console.warn(`object build failed for ${chapterId} (${cfg.delivery})`, e);
    }
  }

  // Story-inspectable props (Kedash Protocol). Their groups were built
  // during loadRoom() above, but clearInteractables() just wiped the
  // registry — so registration is deferred to here.
  registerStoryInspectables();
  registerReadableNotes();

  // Atrium + elevator now load via the reception room's `atrium` and
  // `elevator` builder entries in data/rooms.js (run by loadRoom above).

  // Editor-created clones — pasted via Ctrl+V. These don't come from
  // any builder; they're synthetic entries in the overrides files.
  // Run AFTER all compound builders + interactable spawn loop so the
  // source meshes already exist in the scene to clone from.
  try { _spawnSyntheticCompoundClones(scene); } catch (e) { console.warn('synthetic compound clones failed', e); }
  try { _spawnSyntheticInteractableClones(scene); } catch (e) { console.warn('synthetic interactable clones failed', e); }

  await breathe(); if (left()) return;
  // Outside: the Prompt Garden behind the front door and the land around the
  // building (world/garden.js). depth.js adds the road and the skyline (east).
  try {
    garden = createGarden({
      scene, renderer, view: container.closest('.play-view') || container, warm: warmShaders,
      player: () => player, camera: () => camera, floor: () => currentFloor,
      locked: () => inputLocked, setLocked: (v) => { inputLocked = !!v; if (v) { keys = {}; jumpRequested = false; } },
      progress: getProgress, chapterPassed: (ch) => !!ch && !!window.Progress?.isChapterTestPassed?.(getProgress(), ch),
      toast: showHintToast, toastBusy: () => _hintToastActive,
      addCollider: (c) => addColliderAABB(c.minX, c.maxX, c.minZ, c.maxZ, 1),
    });
    garden.registerInteractables();
  } catch (e) { console.warn('garden build failed', e); }

  await breathe(); if (left()) return;
  // One thing to do with your own hands in every chapter room (world/stations.js).
  try {
    stations = createStations({
      scene, view: container.closest('.play-view') || container,
      player: () => player, camera: () => camera, people: () => npcMeshes, floor: () => currentFloor, baseY: floorBaseY,
      locked: () => inputLocked, setLocked: (v) => { inputLocked = !!v; if (v) { keys = {}; jumpRequested = false; } },
      blocked: (x, z) => colliders.some((c) => (c.floor ?? 1) === currentFloor && x > c.minX - 0.3 && x < c.maxX + 0.3 && z > c.minZ - 0.3 && z < c.maxZ + 0.3),
      progress: getProgress, save: saveProgress, toast: showHintToast,
      lessonLock: (chapterId, lessonId) => `the lesson “${_stepTitle({ kind: 'lesson', chapterId, lessonId })}”`,
      teacher: (lessonId) => npcForStep({ lessonId }),
    });
    await stations.build(1, rest);
    if (left()) return;
  } catch (e) { console.warn('stations build failed', e); }

  await breathe(); if (left()) return;
  registerStaticColliders();

  // Tag everything built up to here as floor 1. The elevator shaft is
  // an exception — it spans all floors and stays visible.
  tagSceneFloor1();

  // Floors 2-4 are NOT built here anymore. They're built lazily by
  // loadFloor(f) the first time the player rides the elevator to that
  // floor (see requestFloorChange). Initial page load only pays the
  // cost of floor 1.

  // Surface-attachment rule. It used to throw on the first sprite its ray met
  // (no raycaster.camera) and leave the rest unsettled; the try/catch stays so
  // a bad object can never blank the world.
  try { settleStaticObjects(); }
  catch (e) { console.warn('[play] settleStaticObjects skipped due to error:', e); }

  // Initial visibility — show floor 1 only.
  applyFloorVisibility();

  // Collect wall meshes for camera occlusion. Heuristic: a wall is a
  // mesh whose BoxGeometry has one horizontal dimension ≤ 0.5m (thin
  // panel) and a vertical extent ≥ 2.5m (full-room height). This catches
  // every outer-perimeter wall, internal divider, and tall-wall extension
  // added by buildWorld / buildFloorOffice / buildAtrium / buildFloor1WestRoom
  // without each one having to opt-in. Skinned characters and small
  // furniture are filtered out.
  refreshCameraWalls();
}

// ─── Surface-attachment rule ────────────────────────────────────────────────
// Static objects must "touch" a surface. Each builder declares the
// object's intended surface via userData.surface:
//
//   'floor'    — rests on the floor plate. Snap bbox.min.y to
//                floorBaseY(obj.userData.floor || 1).
//   'top'      — rests on top of another object below. Raycast down,
//                snap bbox.min.y to the hit surface (falls back to
//                floor Y if nothing's directly underneath).
//   'wall'     — mounted on a wall (poster, sign, monitor on a desk
//                back). Builder owns position; settler leaves alone.
//   'ceiling'  — hangs from the ceiling (chandelier, hanging plant).
//                Builder owns position; settler leaves alone.
//   'mounted'  — child of a parent that already has a known position.
//   undefined  — untagged; settler leaves alone (safe default).
//
// Run after buildWorld + buildFloorOffice. Anything added later (live
// agents, ceremony effects) is responsible for its own positioning.
function settleStaticObjects() {
  if (!scene) return;
  const raycaster = new THREE.Raycaster();
  raycaster.camera = camera;   // sprites (name tags, glows) need it, or the raycast throws
  const down = new THREE.Vector3(0, -1, 0);
  // Snapshot children list so re-positioning doesn't affect iteration.
  const candidates = [];
  for (const obj of scene.children) {
    const s = obj.userData?.surface;
    if (s === 'floor' || s === 'top') candidates.push(obj);
  }
  for (const obj of candidates) {
    // Skip items the data declared an explicit non-zero Y for — the
    // editor's saved Y wins over the auto-settle raycast. (Default-Y
    // items still get snapped: a couch at y=0 still goes to floorBaseY,
    // a fresh mug placed via 'add item' at y=0 still settles onto the
    // table.)
    if (obj.userData._explicitY) continue;
    const bbox = new THREE.Box3().setFromObject(obj);
    if (bbox.isEmpty()) continue;
    const objFloor = obj.userData.floor || 1;
    let targetY;
    if (obj.userData.surface === 'floor') {
      targetY = floorBaseY(objFloor);
    } else {
      // 'top' — find the surface directly beneath. Start the ray a bit
      // ABOVE the object's bottom to avoid the raycaster starting inside
      // a thin overlapping surface.
      raycaster.set(
        new THREE.Vector3(obj.position.x, bbox.min.y + 0.1, obj.position.z),
        down,
      );
      const hits = raycaster.intersectObjects(scene.children, true)
        .filter(h => !isAncestorOrSelf(obj, h.object) && h.point.y < bbox.min.y + 0.05);
      targetY = hits.length ? hits[0].point.y : floorBaseY(objFloor);
    }
    const gap = bbox.min.y - targetY;
    if (Math.abs(gap) > 0.05) {
      obj.position.y -= gap;
    }
  }
}

function isAncestorOrSelf(ancestor, node) {
  let p = node;
  while (p) { if (p === ancestor) return true; p = p.parent; }
  return false;
}

let elevatorRef = null;

// Walk up the parent chain; return true if any ancestor (or self) has
// userData.crossFloor === true. Used to opt-out of floor tagging /
// visibility toggling — the elevator's shaft and signage span floors.
function isCrossFloor(obj) {
  let p = obj;
  while (p && p !== scene) {
    if (p.userData && p.userData.crossFloor === true) return true;
    p = p.parent;
  }
  return false;
}

// Mark every floor-untagged mesh as belonging to floor 1, so the
// visibility toggle knows what to hide when the player rides up.
// Cross-floor objects (elevator, sky, lights) are skipped along with
// their descendants.
function tagSceneFloor1() {
  scene.traverse((obj) => {
    if (obj === scene) return;
    if (isCrossFloor(obj)) return;
    // Lights illuminate every floor — never hide them per-floor.
    if (obj.isLight) { obj.userData.crossFloor = true; return; }
    if (obj.userData.floor === undefined) {
      obj.userData.floor = 1;
    }
  });
  // Sky dome + sun pivot stay visible across floors.
  if (skyDome?.mesh) skyDome.mesh.userData.crossFloor = true;
  if (skyDome?.sunPivot) skyDome.sunPivot.userData.crossFloor = true;
}

// Build a 22×22 floor for floors 2-4 partitioned into a 2×2 grid of
// quadrants — one per chapter. The elevator door (now on the east wall
// at z=-7.6, matching world/elevator.js after the move outside the
// atrium) opens into the NE quadrant. Internal cross-walls at x=0 and
// z=0 divide the room into 4; each cross-wall has a 2m doorway at the
// origin so the player can walk between quadrants.
// Floor 2-4 outer envelope is now twice as big as the ground floor —
// 36×36 m, centered at origin, with the elevator shaft (at x≈12.3,
// existing geometry) sitting as an INTERIOR column rather than an
// east-wall fixture. clampMove + floorOfficePositionForNPC are
// adjusted accordingly. Floor area: 1296 m² each (was 484, +168%).
const FLOOR_OFFICE_HALF = 18;   // half-extent of the 36×36 floor
const FLOOR_OFFICE_WALL_H = 3.8;

// The floor's chapters in room order (Layout.OFFICE_SLOTS).
function officeChapterIds(floorIdx) {
  const first = (floorIdx - 1) * CHAPTERS_PER_FLOOR;
  return (window.CURRICULUM || []).slice(first, first + CHAPTERS_PER_FLOOR).map((c) => c.id);
}

// rest(): asked between pieces of work (pacer); false: the player left.
async function buildFloorOffice(floorIdx, rest) {
  const y0 = floorBaseY(floorIdx);
  const wallH = FLOOR_OFFICE_WALL_H;
  const H = FLOOR_OFFICE_HALF;     // shorthand
  const FULL = H * 2;              // 36 m
  const themeIdx = (floorIdx - 1) * CHAPTERS_PER_FLOOR;
  const theme = ZONE_THEMES[themeIdx] || { floor: 0xa1887f, wall: 0xefebe9, accent: '#5d4037', metal: 0.1, title: floorThemeName(floorIdx) };

  // Rooms listed in world/surfaces.js bring their own floor, walls and ceiling;
  // the plain floor and ceiling below cover what is left of the plate.
  const surfaces = officeSurfaces(officeChapterIds(floorIdx), H);

  // Floor plate — 36×36. Matte-ish; envMapIntensity kept low so the IBL can't
  // turn a low-roughness floor into a mirror that blooms the bright sky to white.
  const floorMat = new THREE.MeshStandardMaterial({
    // Not metallic: theme.metal (up to 0.75) turned the pastel floors into
    // dark, saturated colour (playtest, 2026-12-22). Walls keep it.
    color: officeFloorColor(theme), metalness: 0,
    roughness: 0.8, envMapIntensity: 0.4,
  });
  for (const p of surfaces.plates) {
    const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(p.size, p.size), floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(p.x, y0, p.z);
    floorMesh.receiveShadow = true;
    floorMesh.userData.floor = floorIdx;
    scene.add(floorMesh);
  }

  // Ceiling — a suspended acoustic-tile grid (36 m → 0.6 m tiles) instead of
  // a blank white slab. The dropped grid + recessed light panels below read
  // as a real office overhead.
  const ceilTileTex = ceilingTileTexture().clone();
  ceilTileTex.needsUpdate = true;
  ceilTileTex.wrapS = ceilTileTex.wrapT = THREE.RepeatWrapping;
  const plateSize = surfaces.plates[0]?.size ?? FULL;   // all plates of a floor are the same size
  ceilTileTex.repeat.set(plateSize / 1.2, plateSize / 1.2);   // 2 tiles/cell → 0.6 m tiles
  const ceilingMat = new THREE.MeshStandardMaterial({ color: 0xf2f4f5, map: ceilTileTex, roughness: 0.92 });
  for (const p of surfaces.plates) {
    const ceilingMesh = new THREE.Mesh(new THREE.PlaneGeometry(p.size, p.size), ceilingMat);
    ceilingMesh.rotation.x = Math.PI / 2;
    ceilingMesh.position.set(p.x, y0 + wallH - 0.01, p.z);
    ceilingMesh.userData.floor = floorIdx;
    scene.add(ceilingMesh);
  }

  // Recessed light panels — a 4×4 grid of slightly-dropped emissive troffers.
  // Emissive so the post-fx bloom gives them a soft glow; cheap flat quads.
  const panelMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, emissive: 0xfff4e0, emissiveIntensity: 0.4, roughness: 0.6,
  });
  const panelGeo = new THREE.PlaneGeometry(1.6, 1.6);
  for (let gx = -1.5; gx <= 1.5; gx++) {
    for (let gz = -1.5; gz <= 1.5; gz++) {
      if (surfaces.covers(gx, gz)) continue;
      const panel = new THREE.Mesh(panelGeo, panelMat);
      panel.rotation.x = Math.PI / 2;
      panel.position.set(gx * 8.4, y0 + wallH - 0.06, gz * 8.4);
      panel.userData.floor = floorIdx;
      scene.add(panel);
    }
  }

  const wallMat = makeWallMaterial(theme.wall, theme.metal);
  function addWall(w, h, d, x, z, mat = wallMat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y0 + h / 2, z);
    m.castShadow = true; m.receiveShadow = true;
    m.userData.floor = floorIdx;
    scene.add(m);
  }
  // Box helper with an explicit y-CENTER (relative to the floor base), used
  // by the curtain-wall builder below where pieces don't sit on the floor.
  function addBox(w, h, d, x, yCenter, z, mat = wallMat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y0 + yCenter, z);
    m.castShadow = true; m.receiveShadow = true;
    m.userData.floor = floorIdx;
    scene.add(m);
    return m;
  }

  // ── Outer perimeter — 36 m per side ────────────────────────────────
  // North, south, west walls are CURTAIN WALLS: a solid sill + header band
  // with 5 transparent window openings each, so upper floors look out onto
  // the skyline (built below) instead of a flat opaque wall. The old opaque
  // GLB `window` decorations in data/rooms.js are removed in favour of this.
  // Player containment is the ±17.5 clamp in clampMove, so the openings
  // carry NO collision risk.
  const WIN_OFFSETS = [-15, -7.5, 0, 7.5, 15];
  const WIN_W = 2.4, WIN_H = 2.0, WIN_CY = 1.4;   // matches the former decorations
  const SILL_TOP = WIN_CY - WIN_H / 2;            // 0.4
  const HEAD_BOT = WIN_CY + WIN_H / 2;            // 2.4
  const WALL_T = 0.3;
  function addCurtainWall(axis, fixed) {
    // axis 'x' → wall runs along X at z=fixed (north/south);
    // axis 'z' → wall runs along Z at x=fixed (west).
    const horiz = axis === 'x';
    // Sill (floor→0.4) and header (2.4→top) run the full length.
    const band = (h, yc, w, c) => horiz
      ? addBox(w, h, WALL_T, c, yc, fixed)
      : addBox(WALL_T, h, w, fixed, yc, c);
    band(SILL_TOP, SILL_TOP / 2, FULL, 0);
    band(wallH - HEAD_BOT, HEAD_BOT + (wallH - HEAD_BOT) / 2, FULL, 0);
    // Solid pillars in the gaps between window openings.
    let prev = -H;
    for (const o of WIN_OFFSETS) {
      const left = o - WIN_W / 2;
      if (left > prev + 0.01) band(WIN_H, WIN_CY, left - prev, (prev + left) / 2);
      prev = o + WIN_W / 2;
    }
    if (H > prev + 0.01) band(WIN_H, WIN_CY, H - prev, (prev + H) / 2);
    // Transparent glass + a thin centre mullion per opening.
    for (const o of WIN_OFFSETS) {
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(WIN_W, WIN_H), officeGlassMaterial());
      const gx = horiz ? o : fixed, gz = horiz ? fixed : o;
      glass.position.set(gx, y0 + WIN_CY, gz);
      if (!horiz) glass.rotation.y = Math.PI / 2;
      glass.renderOrder = 2;            // after the skyline (renderOrder 0)
      glass.userData.floor = floorIdx;
      scene.add(glass);
      band(WIN_H, WIN_CY, 0.06, o);     // slim mullion through the glass
    }
  }
  addCurtainWall('x', -H);   // south
  addCurtainWall('x',  H);   // north
  addCurtainWall('z', -H);   // west
  // East wall — solid (elevator shaft sits as an interior column near it).
  addWall(0.3, wallH, FULL,  H, 0);

  // Baseboard — a thin dark band hugging the floor along every wall. Grounds
  // the walls (a top "Roblox" tell is walls meeting the floor with no trim).
  // Sits just inside the wall plane; overhead/wall-hug only, no collision.
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x3a3f44, roughness: 0.7, metalness: 0.1 });
  const baseInset = H - 0.12, baseH = 0.16;
  addBox(FULL, baseH, 0.08, 0, baseH / 2, -baseInset, baseMat);
  addBox(FULL, baseH, 0.08, 0, baseH / 2,  baseInset, baseMat);
  addBox(0.08, baseH, FULL, -baseInset, baseH / 2, 0, baseMat);
  addBox(0.08, baseH, FULL,  baseInset, baseH / 2, 0, baseMat);

  // Perimeter cove lighting — a recessed soffit lip near the top of each wall
  // with a warm emissive strip tucked above it, uplighting the ceiling edge.
  // Reads as modern office indirect lighting and catches the post-fx bloom.
  // Overhead/wall-hug only, so no collision. Shared materials.
  const coveLipMat = new THREE.MeshStandardMaterial({ color: 0xd9d2c4, roughness: 0.85 });
  const coveGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfff2d8, emissive: 0xffdca6, emissiveIntensity: 0.45, roughness: 0.5,
  });
  const coveInset = H - 0.45, coveY = wallH - 0.5, glowY = wallH - 0.34, span = FULL - 1.2;
  // lip (solid shelf) + glow strip (above, emissive) per wall
  addBox(span, 0.16, 0.34, 0, coveY, -coveInset, coveLipMat);
  addBox(span, 0.06, 0.12, 0, glowY, -coveInset + 0.02, coveGlowMat);
  addBox(span, 0.16, 0.34, 0, coveY,  coveInset, coveLipMat);
  addBox(span, 0.06, 0.12, 0, glowY,  coveInset - 0.02, coveGlowMat);
  addBox(0.34, 0.16, span, -coveInset, coveY, 0, coveLipMat);
  addBox(0.12, 0.06, span, -coveInset + 0.02, glowY, 0, coveGlowMat);
  addBox(0.34, 0.16, span,  coveInset, coveY, 0, coveLipMat);
  addBox(0.12, 0.06, span,  coveInset - 0.02, glowY, 0, coveGlowMat);

  if (!await rest()) return;
  surfaces.dress(scene, {
    floor: floorIdx, y0, wallH, wallT: WALL_T,
    windows: WIN_OFFSETS.map((at) => ({ at, w: WIN_W, bottom: SILL_TOP, top: HEAD_BOT, mullion: 0.06 })),
  });

  if (!await rest()) return;
  // Distant skyline so the new windows look onto a city, not the void.
  buildOfficeSkyline(floorIdx);
  if (!await rest()) return;

  // Internal walls are now per-floor and live in data/rooms.js as
  // `wall` entries under each office_floor{N} room. That lets each
  // floor have a different layout (coworking vs pods vs corridor)
  // while sharing this builder's outer envelope.

  // Floor title sign on north wall
  // A dressed wall is a little thicker than the bare one, and its sign stays
  // above the windows.
  const dressedNorth = surfaces.covers(-1, 1) || surfaces.covers(1, 1);
  const sign = plaqueSign(`Floor ${floorIdx}, ${floorThemeName(floorIdx)}`, dressedNorth ? 4.6 : 9, dressedNorth ? 0.55 : 1.4);
  sign.position.set(0, y0 + (dressedNorth ? 2.86 : 2.6), H - (dressedNorth ? 0.19 : 0.16));
  sign.rotation.y = Math.PI;
  sign.userData.floor = floorIdx;
  scene.add(sign);

  // ── Chapter-cluster desks from data (data/rooms.js → office_floor<N>) ──
  // Each desk lives at the same {±13, 0, ±13} slot per floor; the
  // loader translates Y by floorBaseY(floorIdx) so the data can stay
  // floor-relative.
  const room = window.ROOM_BY_ID && window.ROOM_BY_ID(`office_floor${floorIdx}`);
  if (room) {
    await loadRoom(scene, room, { scene, decoTickers, yOffset: y0, onLate: latePlaced(scene), rest });
    if (!await rest()) return;
    dressPartitions(scene, { chapterId: officeChapterIds(floorIdx)[0], entries: room.objects.filter((o) => o.type === 'wall'), y0, floor: floorIdx });
  }

  // Chapter label signs above each desk — theme-coupled (per chapter
  // accent colour + title pulled from ZONE_THEMES and CURRICULUM), so
  // these stay in code rather than data.
  const slots = [
    { x: -13, z: -13, face: 0 },
    { x:  13, z: -13, face: 0 },
    { x: -13, z:  13, face: Math.PI },
    { x:  13, z:  13, face: Math.PI },
  ];
  for (let s = 0; s < CHAPTERS_PER_FLOOR; s++) {
    const slot = slots[s];
    const chSign = roomWallSign(floorIdx, s);   // same colour and number as the boards over the entrances
    if (!chSign) continue;
    const spot = surfaces.signSpot(s, WALL_T);   // on the wall in a dressed room, else over the desk
    if (spot) chSign.position.set(spot.x, y0 + spot.y, spot.z);
    else chSign.position.set(slot.x, y0 + 2.4, slot.z);
    chSign.rotation.y = slot.face;
    chSign.userData.floor = floorIdx;
    scene.add(chSign);
  }
  for (const piece of [() => entranceSigns(scene, floorIdx, y0, wallH), () => floorMarks(scene, floorIdx, y0),
    () => buildDirectory(scene, floorIdx, y0, floorThemeName), () => buildArrival(scene, floorIdx, y0, floorThemeName),
    () => { if (floorIdx === 4) dressBoardroom(scene, y0, floorThemeName); }]) {
    if (!await rest()) return;
    piece();
  }
}

// Compute the override XZ position for a chapter-5+ NPC, placing it in
// the appropriate floor's office layout near its chapter's desk slot.
// Lesson NPCs cluster around the desk; the test NPC stands behind it.
// Compute the override XZ position for a procedural floor-1 west-wing
// NPC (ch03 Files or ch04 Plan Mode in the new 2×2 layout). Their
// original generated positions assumed the legacy 1×4 corridor at z=44
// and z=66; this snaps them to the new room centers.
// NPC room placement (floor-1 west wing + floors 2–4) is computed by
// engine/layout.js so the audit suite checks the exact positions the game
// uses. Slots come from the lesson's position in chapter.lessons.
function floor1WestWingPositionForNPC(npcDef) {
  const p = window.Layout.westWingPosition(npcDef);
  return p && { pos: p.pos, face: p.face };
}

function floorOfficePositionForNPC(npcDef) {
  const p = window.Layout.officePosition(npcDef);
  return p && { pos: p.pos, face: p.face, y: floorBaseY(p.floor) };
}

// Iterate scene and toggle visibility based on userData.floor.
// Skip cross-floor objects (and their descendants).
function applyFloorVisibility() {
  showOnlyFloor();
  freeOtherFloors();
  // Re-hide locked collectibles (option 1) after the floor cull re-shows them.
  try { tickReadableNotes(); } catch {}
}
// Low: the small lamps are off (the lift cab, table lamps, the halo under the lobby
// roof). Every lamp costs every pixel, and these light a metre or two of floor.
let _lampsOff = [];
function smallLamps(on) {
  if (on) { for (const o of _lampsOff) o.visible = true; _lampsOff = []; return; }
  const kept = new Set([...(lighting?.pool.point || []), ...(lighting?.pool.spot || [])].map((s) => s.light));
  scene.traverseVisible((o) => { if (o.isPointLight && o.distance > 0 && o.distance <= 10 && !kept.has(o)) { o.visible = false; _lampsOff.push(o); } });
}
let _shownFloor = 1;   // what is visible just now: readyFloor looks at a floor before the player is there
function showOnlyFloor() {
  scene.traverse((obj) => {
    if (obj === scene) return;
    if (isCrossFloor(obj)) return;
    const f = obj.userData.floor;
    if (f === undefined) return;
    obj.visible = (f === currentFloor);
  });
  _shownFloor = currentFloor;
  // Whole pieces of the other floors: not even their places are worked out.
  for (const o of scene.children) if (o.userData.floor !== undefined && !o.userData.crossFloor && !o.isLight) o._asleep = o.userData.floor !== currentFloor;
  if (isLowGraphics() && currentFloor !== FLOOR_M_INDEX) smallLamps(false);
}

// Register AABBs for the chest-height+ static furniture so the player
// can't walk through it. Positions mirror the placements just above
// (reception desks, IT/staff desks, couches, filing cabinets,
// bookshelves) plus the atrium's replacement reception desk added by
// buildAtrium. Padding of ~0.05m on each side keeps the player visually
// off the surface; the global PLAYER_RADIUS handles the player's
// half-width.
// Per-builder default footprint (width × depth before rotY). Items
// not listed here are treated as non-blocking (chair / plant / lamp /
// monitor / small clutter). Each entry derives a collider AABB
// centered on the entry's pos.
const BUILDER_FOOTPRINTS = {
  desk:           (args) => ({ w: args?.w ?? 1.6, d: args?.d ?? 0.8 }),
  // table and bookshelf GLBs are scaled uniformly (buildTable / buildBookshelf
  // in world/furniture.js), so the drawn footprint is not w × d: measure it
  // with the same rule (world audit W.2 found colliders up to 2 m too wide).
  // The table GLB is round: 0.9 of its square keeps the corners within
  // ~0.35 m of the rim without letting the player into the edge.
  table:          (args) => {
    const f = decorationFootprint('table', { width: args?.w ?? 2.2, depth: 1.2, height: 0.78 });
    return f ? { w: f.w * 0.9, d: f.d * 0.9 } : { w: args?.w ?? 2.2, d: 1.2 };
  },
  couch:                () => ({ w: 1.8, d: 0.8 }),
  filing_cabinet:       () => ({ w: 0.6, d: 0.6 }),
  bookshelf:            () => decorationFootprint('bookshelf', { height: 2.6 }) ?? { w: 2.2, d: 0.4 },
  water_cooler:         () => ({ w: 0.5, d: 0.5 }),
  player_desk:          () => DESK_FOOTPRINT,
  library_counter:      () => ({ w: 3.0, d: 0.65 }),
  shelving:             () => kitCollider('kit_shelving'),
  ops_centre:           () => ({ w: 2.7, d: 2.7 }),
  tower_model:          () => ({ w: 2.9, d: 2.9 }),
  board_table:          () => ({ w: 5.0, d: 1.6 }),
  plinth:               (args) => ({ w: args?.w ?? 1.1, d: args?.d ?? 0.9 }),
};
// Furniture whose model arrived after its room was built (roomsLoader.js):
// it shows only on its own floor and gets its collider now.
function latePlaced(target) {
  return (node) => {
    if (scene !== target) return;   // the player left the 3D view meanwhile
    const show = () => { const on = (node.userData.floor || 1) === currentFloor; node.traverse((o) => { o.visible = on; }); };
    noteLoadHitch();
    if (_building) { show(); return; }   // the end of buildWorld makes the colliders and walls once
    // On screen as soon as its shaders are ready, not one long frame earlier.
    node.traverse((o) => { o.visible = false; });
    warmShaders(node, target).then(() => { if (scene === target) { show(); batcher?.note(node.userData.floor || 1); markLate(node); } });
    // One model can place twenty pieces: rebuild once for all of them.
    clearTimeout(_lateTimer);
    _lateTimer = setTimeout(() => {
      if (scene !== target) return;
      rebuildColliders();
      refreshCameraWalls();
    }, 60);
  };
}
let _lateTimer = 0;
const DECORATION_BLOCKERS = new Set([
  'reception_desk', 'desk', 'table', 'bookshelf', 'couch',
  'filing_cabinet', 'cabinet',
]);

// Derive an AABB collider for one room entry. Returns null for
// non-blocking entries (chair, plant, wall, floor_plate, posters,
// compound builders, …).
//
// entry.collide is an editor-set tri-state:
//   undefined  → use the default rule (BUILDER_FOOTPRINTS /
//                DECORATION_BLOCKERS membership decides).
//   true       → force a collider even if the type isn't in the
//                default list (uses size or a 1×1 fallback).
//   false      → force no collider even if the type is normally a
//                blocker (lets the editor make a desk walk-through).
function aabbForRoomEntry(entry, floor) {
  if (!entry || !Array.isArray(entry.pos)) return null;
  if (entry.collide === false) return null;
  let w = 0, d = 0, wall = false;
  if (entry.type === 'builder') {
    const f = BUILDER_FOOTPRINTS[entry.fn];
    if (f) {
      const dims = f(entry.args || {});
      if (!dims) return null;
      w = dims.w; d = dims.d;
    } else if (entry.collide === true) {
      w = entry.args?.w ?? 1.0;
      d = entry.args?.d ?? 1.0;
    } else {
      return null;
    }
  } else if (entry.type === 'decoration' && /^(kit|lm)_/.test(entry.id)) {
    const dims = kitCollider(entry.id, entry.size);   // measured on the model; null until it is loaded
    if (!dims) return null;
    w = dims.w; d = dims.d;
  } else if (entry.type === 'decoration') {
    const isDefaultBlocker = DECORATION_BLOCKERS.has(entry.id);
    if (!isDefaultBlocker && entry.collide !== true) return null;
    w = entry.size?.width ?? entry.size?.w ?? 1.0;
    d = entry.size?.depth ?? entry.size?.d ?? 1.0;
  } else if (entry.type === 'wall') {
    // Walls block by default. Skip lintels / transom strips that sit
    // entirely above the player's head — bottom Y >= 1.6 m means the
    // player walks under freely.
    const wallY = entry.pos[1] || 0;
    const wh = entry.size?.h ?? 1.0;
    if (wallY - wh / 2 >= 1.6) return null;
    wall = wallY + wh / 2 >= 1.5;
    w = entry.size?.w ?? 1.0;
    d = entry.size?.d ?? 0.3;
  } else {
    return null;
  }
  // Editor-set scale multiplies the footprint. Without this a desk
  // scaled to 2× would visually grow but its collider would stay the
  // original size — the player could walk through the visible mesh.
  // scale[1] (Y) doesn't affect XZ collision.
  if (Array.isArray(entry.scale) && entry.scale.length === 3) {
    w *= Math.max(0.01, Math.abs(entry.scale[0] || 1));
    d *= Math.max(0.01, Math.abs(entry.scale[2] || 1));
  }
  // rotY ±π/2 swaps the footprint axes. For arbitrary angles use the
  // axis-aligned bbox of the rotated rectangle.
  const rotY = entry.rotY || 0;
  const c = Math.abs(Math.cos(rotY));
  const s = Math.abs(Math.sin(rotY));
  const eX = (w * c + d * s) / 2;
  const eZ = (w * s + d * c) / 2;
  const x = entry.pos[0] || 0;
  const z = entry.pos[2] || 0;
  return {
    minX: x - eX, maxX: x + eX,
    minZ: z - eZ, maxZ: z + eZ,
    floor: floor || 1, wall,
  };
}

// ─── Synthetic clones from editor Ctrl+C/V ──────────────────────────────────
// When the user pastes a compound child or an interactable, the editor
// writes a synthetic entry into the matching *_OVERRIDES file. Source
// builders don't reproduce these on load; we walk the overrides here,
// find each clone's live source mesh in the scene, deep-clone it, tag
// the clone with the new id, and add to scene. Position / rotY / scale
// from the override are applied. Idempotent — if a clone tag already
// exists in the scene, we skip.

function _findTaggedMesh(scene, predicate) {
  let found = null;
  scene.traverse((o) => { if (!found && predicate(o)) found = o; });
  return found;
}

function _deepCloneWithMaterials(source) {
  const clone = source.clone(true);
  clone.traverse((o) => {
    if (o.isMesh && o.material) {
      o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone();
    }
  });
  return clone;
}

function _spawnSyntheticCompoundClones(scene) {
  const overrides = window.COMPOUND_OVERRIDES || {};
  for (const [ownerId, childMap] of Object.entries(overrides)) {
    for (const [newChildId, ov] of Object.entries(childMap || {})) {
      if (!ov?.clonedFrom) continue;
      // Idempotency: skip if already present.
      const exists = _findTaggedMesh(scene, (o) =>
        o.userData?._isCompoundChild
        && o.userData._compoundOwner === ownerId
        && o.userData._compoundChildId === newChildId
      );
      if (exists) continue;
      const source = _findTaggedMesh(scene, (o) =>
        o.userData?._isCompoundChild
        && o.userData._compoundOwner === ownerId
        && o.userData._compoundChildId === ov.clonedFrom
      );
      if (!source) {
        console.warn(`[clones] compound source not found: ${ownerId}/${ov.clonedFrom}`);
        continue;
      }
      const clone = _deepCloneWithMaterials(source);
      if (Array.isArray(ov.pos) && ov.pos.length === 3) clone.position.set(ov.pos[0], ov.pos[1], ov.pos[2]);
      if (typeof ov.rotY === 'number') clone.rotation.y = ov.rotY;
      if (Array.isArray(ov.scale) && ov.scale.length === 3) clone.scale.set(ov.scale[0], ov.scale[1], ov.scale[2]);
      clone.userData._isCompoundChild = true;
      clone.userData._compoundOwner = ownerId;
      clone.userData._compoundChildId = newChildId;
      scene.add(clone);
    }
  }
}

function _spawnSyntheticInteractableClones(scene) {
  const overrides = window.LESSON_DELIVERY_OVERRIDES || {};
  for (const [newChapterId, ov] of Object.entries(overrides)) {
    if (!ov?.clonedFrom) continue;
    const exists = _findTaggedMesh(scene, (o) =>
      o.userData?._isInteractable && o.userData._interactableChapterId === newChapterId
    );
    if (exists) continue;
    const source = _findTaggedMesh(scene, (o) =>
      o.userData?._isInteractable && o.userData._interactableChapterId === ov.clonedFrom
    );
    if (!source) {
      console.warn(`[clones] interactable source not found: ${ov.clonedFrom}`);
      continue;
    }
    const clone = _deepCloneWithMaterials(source);
    if (Array.isArray(ov.position) && ov.position.length === 3) {
      clone.position.set(ov.position[0], ov.position[1], ov.position[2]);
    }
    if (Array.isArray(ov.scale) && ov.scale.length === 3) {
      clone.scale.set(ov.scale[0], ov.scale[1], ov.scale[2]);
    }
    clone.userData._isInteractable = true;
    clone.userData._interactableChapterId = newChapterId;
    clone.userData._interactable = null; // decorative clone — no E-key behaviour
    scene.add(clone);
  }
}

function registerStaticColliders() {
  colliders.length = 0;
  _collidersVersion++;

  // The Prompt Garden's hedges, beds and furniture (world/gardenLayout.js).
  for (const c of playerDesk?.colliders() || []) addColliderAABB(c.minX, c.maxX, c.minZ, c.maxZ, 1);
  for (const c of garden?.colliders() || []) addColliderAABB(c.minX, c.maxX, c.minZ, c.maxZ, 1);
  {   // The Product Lab bench: the player walked into the middle of it.
    const e = window.ROOM_BY_ID?.('reception')?.objects?.find(o => o.fn === 'product_lab');
    const across = e && Math.abs(Math.sin(e.rotY || 0)) > 0.7, hx = across ? 0.42 : 0.82, hz = across ? 0.82 : 0.42;
    if (e) addColliderAABB(e.pos[0] - hx, e.pos[0] + hx, e.pos[2] - hz, e.pos[2] + hz, 1);
  }
  for (const c of stations?.colliders() || []) addColliderAABB(c.minX, c.maxX, c.minZ, c.maxZ, c.floor);

  // ─── Walls built in code (not in window.ROOMS) ──────────────────
  const firstWall = colliders.length;
  // Atrium ↔ Files boundary at x=-11, doorway gap at z=0 (reception
  // west wall in rooms.js draws the visible wall; clampMove needs
  // colliders here too for the segments above the doorway lintel).
  addColliderAABB(-11.15, -10.85, -11, -1.75, 1);
  addColliderAABB(-11.15, -10.85,  1.75, 11, 1);
  // Files ↔ Plan Mode boundary (z=+11, west wing), doorway at x=-22.
  addColliderAABB(-33, -23.75, 10.85, 11.15, 1);
  addColliderAABB(-20.25, -11, 10.85, 11.15, 1);
  // Files ↔ Library boundary (z=-11, west wing), doorway at x=-22.
  // (Library moved here from south-of-reception.)
  addColliderAABB(-33, -23.75, -11.15, -10.85, 1);
  addColliderAABB(-20.25, -11, -11.15, -10.85, 1);

  // West wing OUTER walls — built procedurally by buildFloor1WestRoom
  // and buildAtrium-adjacent code (visible meshes added via scene.add()
  // without going through window.ROOMS), so the auto-collider loop
  // below never sees them. Register them here so the player can't walk
  // through the visible west / south walls of Files + Plan Mode.
  // West outer (Files):     x=-33, z=[-11, +11]
  addColliderAABB(-33.15, -32.85, -11, 11, 1);
  // West outer (Plan Mode): x=-33, z=[+11, +33]
  addColliderAABB(-33.15, -32.85,  11, 33, 1);
  // South outer (Plan Mode): z=+33, x=[-33, -11]  (the "PLAN WAR ROOM" wall)
  addColliderAABB(-33, -11, 32.85, 33.15, 1);

  // Elevator shaft walls — built by buildElevator() inside a single
  // compound shaftGroup added via placeCompoundChild(). Shaft footprint
  // in world coords: x=[11.1, 13.5], z=[-8.8, -6.4]. The west face
  // (x=11.1) is the lobby entrance and stays open on floor 1; on
  // floors 2-4 it's closed (cab is the only way in). The other three
  // faces are solid glass on every floor. Register colliders for all
  // four floors the shaft passes through.
  for (let f = 1; f <= FLOOR_M_INDEX; f++) {
    // East face (outside the building)
    addColliderAABB(13.40, 13.60, -8.80, -6.40, f);
    // North face
    addColliderAABB(11.10, 13.50, -8.90, -8.70, f);
    // South face
    addColliderAABB(11.10, 13.50, -6.50, -6.30, f);
    // West face (lobby entrance) — block only on floors 2-4 where the
    // shaft is closed. Floor 1 keeps this gap so the player can walk
    // from the atrium into the cab through the south-facing opening;
    // floor M keeps it open so the cab spills into the loft vestibule.
    if (f >= 2 && f !== FLOOR_M_INDEX) addColliderAABB(11.00, 11.20, -8.80, -6.40, f);
  }
  for (let i = firstWall; i < colliders.length; i++) colliders[i].wall = true;

  // Reception centerpiece (the "K" awards sculpture) — a compound
  // builder (receptionCenterpiece.js), so it has NO window.ROOMS entry
  // with a pos for the auto-collider loop to read, and clicking it in
  // the editor selects a compound child (no collide checkbox). Result:
  // the player walked straight through it. Hardcode a collider on its
  // base footprint (cylinder r≈0.95 at the group's world pos 0,0,1),
  // honouring an editor compound-override move if one exists.
  {
    const ov = window.COMPOUND_OVERRIDES?.reception_centerpiece?.k_sculpture;
    const cx = (ov?.pos && ov.pos.length >= 1) ? ov.pos[0] : 0;
    const cz = (ov?.pos && ov.pos.length >= 3) ? ov.pos[2] : 1;
    const r = 1.0; // base radius ~0.95 + a little pad
    addColliderAABB(cx - r, cx + r, cz - r, cz + r, 1);
  }

  // Floor M (mezzanine loft) — bespoke geometry, colliders supplied by
  // buildFloorM and re-pushed on every rebuild once the floor exists.
  if (floorMState) colliders.push(...floorMState.colliders);

  // Floors 2-4 internal walls now come from window.ROOMS too — each
  // office_floor{N} room declares its own unique partitioning (so
  // floor 2 / 3 / 4 don't all look identical). The wall auto-collide
  // branch in aabbForRoomEntry produces colliders for those walls.

  // Columns, planters and screens from the table in world/surfaces.js.
  colliders.push(...surfaceColliders([2, 3, 4].map((f) => ({ floor: f, chapterIds: officeChapterIds(f) }))));

  // The lobby's round benches (world/lobby.js) and the directories (world/signage.js).
  colliders.push(...lobbyColliders(), ...signageColliders());
  for (const f of [2, 3, 4]) {
    const { x, z, len, thick } = ARRIVAL_WALL;
    addColliderAABB(x - thick / 2, x + thick / 2, z - len / 2, z + len / 2, f);
  }

  // Free-standing lesson props on the upper floors (world/lessonRegistry.js).
  for (const [id, cfg] of Object.entries(LESSON_DELIVERY)) {
    const ov = window.LESSON_DELIVERY_OVERRIDES?.[id];
    if (!cfg.solid || ov?.hidden) continue;
    const [x, , z] = ov?.position || cfg.objectLocation.position, [w, d] = cfg.solid;
    addColliderAABB(x - w / 2, x + w / 2, z - d / 2, z + d / 2, cfg.objectLocation.floor);
  }

  // ─── Furniture derived from window.ROOMS ─────────────────────────
  // Re-derived from current pos + size, so editor edits (move /
  // resize / paste) take effect immediately when rebuildColliders()
  // is called. See aabbForRoomEntry for blocking-type rules.
  for (const room of (window.ROOMS || [])) {
    const f = room.floor || 1;
    for (const e of (room.objects || [])) {
      const c = aabbForRoomEntry(e, f), parts = c && kitParts(e.id);
      if (parts) {   // a piece you can partly walk into: one box per solid part
        const co = Math.cos(e.rotY || 0), si = Math.sin(e.rotY || 0);
        const cx = (c.minX + c.maxX) / 2, cz = (c.minZ + c.maxZ) / 2;
        for (const [px, pz, w, d] of parts) {
          const x = cx + px * co + pz * si, z = cz - px * si + pz * co;
          const hx = (Math.abs(co) * w + Math.abs(si) * d) / 2, hz = (Math.abs(si) * w + Math.abs(co) * d) / 2;
          addColliderAABB(x - hx, x + hx, z - hz, z + hz, f);
        }
      } else if (c) colliders.push(c);
    }
  }
}

// Public alias for the editor — same code path, fresh re-derivation
// of the rooms-data colliders so moves/resizes/pastes are reflected
// in collision immediately.
function rebuildColliders() {
  registerStaticColliders();
}

// ─── Generic zone builder (used for chapters 3-16) ───────────────────────────
function registerDoor(targetScene, atZ, gateChId, nextTitle, centerX = 0, openRot = -Math.PI / 2) {
  const passed = isTestDone(`${gateChId}-test`);
  // Two panelled leaves (world/door.js), hinged at the sides of the opening.
  // openRot < 0 = swings clockwise (looking down) — right for south-facing
  // walls (door opens into destination at +z). openRot > 0 swings the
  // other way — right for north-facing walls (door opens at -z).
  const DOOR_W = 3.5;
  const zBias = openRot < 0 ? -0.01 : 0.01;   // the side the player approaches from
  const { root, left: pivot, right, mesh: door } = buildDoubleDoor(DOOR_W, 2.6, passed);
  root.position.set(centerX, 0, atZ);
  pivot.rotation.y = passed ? openRot : 0; right.rotation.y = -pivot.rotation.y;
  targetScene.add(root);

  const label = makeLabelPlane(
    passed ? `${nextTitle} — Open` : `${nextTitle} — Locked`,
    '#fff', passed ? 'rgba(38,140,90,0.95)' : 'rgba(60,72,110,0.95)',
    3.0, 0.7,
  );
  // Flat on the source-room face of the wall (walls are 0.3 m thick), facing
  // the player who approaches the door.
  const side = zBias < 0 ? -1 : 1;
  label.position.set(centerX, 3.17, atZ + side * 0.17);
  if (side < 0) label.rotation.y = Math.PI;
  targetScene.add(label);

  zoneDoors.push({
    mesh: door, pivot, right, label,
    gateChapter: gateChId, nextTitle,
    lastOpen: passed,
    openRot,
    // Stashed for clampMove's transient door-collider: when the door is
    // locked, a 3.5m-wide × 0.3m-deep AABB centred on (centerX, atZ)
    // is pushed into colliders for this frame so the player can't walk
    // through the closed door.
    centerX, atZ, floor: 1,
  });
}

// Build a single floor-1 room at the given center position. Used for
// the WEST WING rooms (Files at (-22, 0), Plan Mode at (-22, 22)).
// Same shape as buildGenericZone but positioned arbitrarily; doorway
// openings in the east + (for Files) north walls connect to the
// atrium / library / sibling west-wing room.
function buildFloor1WestRoom(idx, centerX, centerZ) {
  const theme = ZONE_THEMES[idx];
  if (!theme) return;
  const wallH = 3.8;
  // Listed in world/surfaces.js: it brings floor, ceiling, wall finish and path.
  const chId = window.CURRICULUM?.[idx]?.id;
  const dressed = dressWestRoom(scene, chId, { doors: idx === 2 ? 'nse' : 'n' });

  // Floor — carpet-ish canvas texture (shared across both west rooms;
  // the theme color does the tinting since the map is drawn neutral).
  const carpetTex = floorPatternTexture('carpet');
  if (carpetTex) carpetTex.repeat.set(22 / 4, 22 / 4);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 22),
    new THREE.MeshStandardMaterial({
      color: officeFloorColor(theme), map: carpetTex || null,
      metalness: 0, roughness: 0.95,   // carpet: theme.metal made it deep blue / orange
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(centerX, 0, centerZ);
  floor.receiveShadow = true;
  if (!dressed) scene.add(floor);

  // Ceiling — same dimensions as the floor, capping the room. Without
  // this, looking down from outside the building (via fly mode or just
  // a high camera) the west-wing rooms look like open boxes. Material
  // matches the theme wall so the underside reads as a finished
  // surface from inside.
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 22),
    new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.85 }),
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(centerX, wallH - 0.01, centerZ);
  ceiling.receiveShadow = true;
  if (!dressed) scene.add(ceiling);

  // Walls — west / north / south are SOLID. East wall has the doorway
  // that connects to atrium (idx=2) or library (idx=3). For idx=2 the
  // north wall also has a doorway to the Plan Mode room above it.
  const wallMat = makeWallMaterial(theme.wall, theme.metal);
  function w(width, height, depth, x, y, z) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), wallMat);
    m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true;
    scene.add(m);
    return m;
  }
  // West wall — always outer
  w(0.3, wallH, 22, centerX - 11, wallH / 2, centerZ);
  // East wall is SHARED with the atrium (idx=2) or library (idx=3) —
  // they built the wall (with its doorway) on their side; skip it here.
  // For Files (idx=2): north is outer, south is the shared boundary
  // with Plan Mode and carries the inter-room doorway.
  if (idx === 2) {
    // North wall split (boundary with the new Library room at center
    // [-22, -22]); 3.5 m doorway centered at room center (x=-22, z=-11).
    w(9.25, wallH, 0.3, centerX - 6.375, wallH / 2, centerZ - 11);
    w(9.25, wallH, 0.3, centerX + 6.375, wallH / 2, centerZ - 11);
    w(3.5, 1.2, 0.3, centerX, wallH - 0.6, centerZ - 11);
    // South wall split (boundary with Plan Mode), 3.5m doorway at room center
    w(9.25, wallH, 0.3, centerX - 6.375, wallH / 2, centerZ + 11);
    w(9.25, wallH, 0.3, centerX + 6.375, wallH / 2, centerZ + 11);
    w(3.5, 1.2, 0.3, centerX, wallH - 0.6, centerZ + 11);
    // Room names over the two doorways without a gate (the library door has
    // its own sign): into Plan Mode, and from the lobby into this room.
    const south = doorSign(window.CURRICULUM[3].id);
    south.position.set(centerX, 3.15, centerZ + 11 - 0.17);
    south.rotation.y = Math.PI;
    scene.add(south);
    const fromLobby = doorSign(window.CURRICULUM[2].id);
    fromLobby.position.set(-11 + 0.17, 3.15, 0);
    fromLobby.rotation.y = Math.PI / 2;
    scene.add(fromLobby);
  } else {
    // Plan Mode (idx=3): north wall is shared with Files (already built);
    // south wall is outer.
    w(22, wallH, 0.3, centerX, wallH / 2, centerZ + 11);
  }

  // Title sign on the inside of the west wall, facing east.
  const sign = makeWallSign(theme.title.toUpperCase(), 7, 1.4, '#1a2744', theme.accent);
  sign.position.set(centerX - (dressed ? 10.81 : 10.83), dressed ? 2.4 : 2.6, centerZ);
  sign.rotation.y = Math.PI / 2;
  scene.add(sign);

  // Generic decor — central table + lamp + 4 corner plants. Loaded
  // from data/rooms.js (id 'west_files' or 'west_planmode' depending
  // on idx); the shell above stays in code because the theme drives
  // every colour/metalness value.
  const roomId = idx === 2 ? 'west_files' : (idx === 3 ? 'west_planmode' : null);
  if (roomId && window.ROOM_BY_ID) {
    const room = window.ROOM_BY_ID(roomId);
    if (room) {
      loadRoom(scene, room, { scene, decoTickers, onLate: latePlaced(scene) });
      if (dressed) dressPartitions(scene, { chapterId: chId, entries: room.objects.filter((o) => o.type === 'wall' && Math.abs(o.pos[0] - (centerX + 11)) > 0.2) });
    }
  }
  if (dressed) return;

  // Themed accent strip
  const accentColor = parseInt(theme.accent.replace('#',''), 16);
  const strip = new THREE.Mesh(
    new THREE.PlaneGeometry(2.0, 18),
    new THREE.MeshStandardMaterial({
      color: accentColor, metalness: 0, roughness: 0.9,   // a carpet runner, not a mirror
    }),
  );
  strip.rotation.x = -Math.PI / 2;
  strip.position.set(centerX, 0.002, centerZ);
  scene.add(strip);
}

function buildGenericZone(idx) {
  const theme = ZONE_THEMES[idx];
  if (!theme) return;
  const cZ = idx * 22;
  const startZ = cZ - 11;
  const endZ = cZ + 11;
  const wallH = 3.8;

  // Floor
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 22),
    new THREE.MeshStandardMaterial({
      color: theme.floor, metalness: theme.metal, roughness: Math.max(0.15, 0.85 - theme.metal),
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, cZ);
  floor.receiveShadow = true;
  scene.add(floor);

  // Side walls
  const wallMat = makeWallMaterial(theme.wall, theme.metal);
  function w(width, height, depth, x, y, z) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), wallMat);
    m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true;
    scene.add(m);
    return m;
  }
  w(0.3, wallH, 22, -11, wallH / 2, cZ);
  w(0.3, wallH, 22,  11, wallH / 2, cZ);

  // Front wall (split with doorway), or solid back wall if it's the last
  // zone on its floor. Chapters 5+ live on upper floors, so zone 3
  // (chapter 4) is now floor-1's terminus — solid wall, take the
  // elevator to continue.
  const isLast = idx === ZONE_COUNT - 1;
  const isFloor1End = idx === CHAPTERS_PER_FLOOR - 1;
  if (!isLast && !isFloor1End) {
    w(8.5, wallH, 0.3, -6.75, wallH/2, endZ);
    w(8.5, wallH, 0.3,  6.75, wallH/2, endZ);
    w(4, 1.2, 0.3, 0, wallH - 0.6, endZ);
    const nextTheme = ZONE_THEMES[idx + 1];
    const nextTitle = nextTheme?.title || `Chapter ${idx + 2}`;
    registerDoor(scene, endZ, ZONE_BOUNDS[idx].chapterId, nextTitle);
  } else {
    // Solid back wall — capstone (zone 15) OR end of floor 1 (zone 3).
    w(22, wallH, 0.3, 0, wallH/2, endZ);
    if (isLast) {
      // Capstone trophy plaque (only for actual chapter-16 zone, but
      // chapters 5-16 now live on upper floors so this branch only
      // runs if buildGenericZone is ever called for the capstone zone
      // again — kept defensively).
      const trophy = makeWallSign('🏆 CAPSTONE COMPLETE 🏆', 8, 1.6, '#1a2744', '#ffd700');
      trophy.position.set(0, 2.8, endZ - 0.16);
      scene.add(trophy);
    } else {
      // End of floor 1 — point the player at the elevator.
      const sign = makeWallSign('TAKE THE ELEVATOR ↗', 7, 1.4, '#1a2744', '#ffd54f');
      sign.position.set(0, 2.6, endZ - 0.16);
      scene.add(sign);
    }
  }

  // Title sign on left wall
  const sign = makeWallSign(theme.title.toUpperCase(), 7, 1.4, '#1a2744', theme.accent);
  sign.position.set(-10.83, 2.6, cZ);
  sign.rotation.y = Math.PI / 2;
  scene.add(sign);

  // Generic decor
  scene.add(buildTable(0, cZ));
  scene.add(buildPlant(-9.5, startZ + 1.5));
  scene.add(buildPlant( 9.5, startZ + 1.5));
  scene.add(buildPlant(-9.5, endZ - 1.5));
  scene.add(buildPlant( 9.5, endZ - 1.5));
  scene.add(buildLamp(0, cZ));

  // Themed accent strip on floor — gets shinier with idx
  const accentColor = parseInt(theme.accent.replace('#',''), 16);
  const strip = new THREE.Mesh(
    new THREE.PlaneGeometry(2.0, 18),
    new THREE.MeshStandardMaterial({
      color: accentColor, metalness: 0.6, roughness: 0.2, emissive: accentColor, emissiveIntensity: theme.metal * 0.6,
    }),
  );
  strip.rotation.x = -Math.PI / 2;
  strip.position.set(0, 0.002, cZ);
  scene.add(strip);
}

// ─── Player + NPCs ───────────────────────────────────────────────────────────
function addPlayerAccessories(group, tier) {
  // GLTF route — when the player is a rigged Quaternius character,
  // attach accessories to bones via gltfChar.attachAt instead of
  // adding them at hard-coded absolute Y positions (which are tuned
  // for the procedural body and would float/clip on a real rig).
  if (group.userData.gltfChar) {
    // The hero and heroine show their rank through their outfit (lookLadder.js).
    // The old box props floated on those rigs (a gold halo and collar ring
    // over the blazer), and the "vest" tinted the whole body near-black from
    // the fourth chapter on (playtest, 2026-12-22).
    if (group.userData.playerLookRig) return;
    addGltfPlayerAccessories(group, tier);
    return;
  }
  // Tier 1+: name badge / lanyard
  if (tier >= 1) {
    const lan = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.36, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x1a237e }));
    lan.position.set(0, 1.25, 0.18);
    group.add(lan);
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.012),
      new THREE.MeshStandardMaterial({ color: 0xffffff }));
    badge.position.set(0, 1.0, 0.19);
    group.add(badge);
  }
  // Tier 2+: tie
  if (tier >= 2) {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.42, 0.04),
      new THREE.MeshStandardMaterial({ color: 0xb71c1c, metalness: 0.1, roughness: 0.6 }));
    tie.position.set(0, 1.05, 0.18);
    group.add(tie);
    const knot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x7f1313 }));
    knot.position.set(0, 1.32, 0.17);
    group.add(knot);
  }
  // Tier 3+: watch (small block on left wrist)
  if (tier >= 3) {
    const watch = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x424242, metalness: 0.7, roughness: 0.3 }));
    watch.position.set(-0.38, 0.84, 0.06);
    group.add(watch);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.04),
      new THREE.MeshBasicMaterial({ color: 0xfff59d }));
    face.position.set(-0.38, 0.84, 0.082);
    group.add(face);
  }
  // Tier 4+: vest (overlay on torso)
  if (tier >= 4) {
    const vest = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.78, 0.36),
      new THREE.MeshStandardMaterial({ color: 0x263238, metalness: 0.3, roughness: 0.5 }));
    vest.position.set(0, 1.05, 0);
    group.add(vest);
    // gold buttons down the front
    for (let i = 0; i < 3; i++) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6),
        new THREE.MeshStandardMaterial({ color: 0xc9a44c, metalness: 0.8, roughness: 0.2 }));
      btn.position.set(0, 1.25 - i * 0.18, 0.19);
      group.add(btn);
    }
  }
  // Tier 5+: glasses
  if (tier >= 5) {
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.6, roughness: 0.3 });
    const lensL = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 16), frameMat);
    lensL.rotation.y = Math.PI / 2;
    lensL.position.set(-0.07, 1.66, 0.2);
    group.add(lensL);
    const lensR = lensL.clone(); lensR.position.x = 0.07; group.add(lensR);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.01, 0.01), frameMat);
    bridge.position.set(0, 1.66, 0.21); group.add(bridge);
  }
  // Tier 6+: gold necklace
  if (tier >= 6) {
    const chain = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.012, 8, 32),
      new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.95, roughness: 0.1 }));
    chain.rotation.x = Math.PI / 2;
    chain.position.set(0, 1.32, 0.04);
    chain.scale.set(1, 0.65, 1);
    group.add(chain);
    const pendant = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.95, roughness: 0.1 }));
    pendant.position.set(0, 1.18, 0.18);
    group.add(pendant);
  }
  // Tier 7: lapel pin + sparkly halo crown
  if (tier >= 7) {
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xff4081, metalness: 0.5, roughness: 0.2, emissive: 0x331122 }));
    pin.position.set(-0.18, 1.28, 0.18);
    group.add(pin);
    // Halo
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.022, 12, 32),
      new THREE.MeshStandardMaterial({ color: 0xffeb3b, metalness: 0.8, roughness: 0.2, emissive: 0x222200 }));
    halo.position.set(0, 1.95, 0);
    halo.rotation.x = Math.PI / 2;
    group.add(halo);
    group.userData.halo = halo;
  }
}

// Bone-attached accessories for the GLTF player. Local offsets are
// expressed RELATIVE TO THE BONE — the bone's world transform supplies
// the absolute position. Quaternius/Mixamo bone convention assumed:
//   • Head bone +Z is forward (face direction); +Y is up.
//   • Chest (Spine2) +Y is up the body.
//   • LeftHand/RightHand bone is at the wrist; +Y is down the palm.
// If a bone doesn't exist on the rig, attachAt falls back to attaching
// to the group root and logs a warning — better than crashing.
function addGltfPlayerAccessories(group, tier) {
  const c = group.userData.gltfChar;
  if (!c) return;

  // Tier 1: lanyard + name badge on chest.
  if (tier >= 1) {
    const lan = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.30, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x1a237e }),
    );
    lan.position.set(0, -0.05, 0.08);
    c.attachAt('chest', lan);
    const badge = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.18, 0.012),
      new THREE.MeshStandardMaterial({ color: 0xffffff }),
    );
    badge.position.set(0, -0.20, 0.09);
    c.attachAt('chest', badge);
  }
  // Tier 2: tie hanging from chest.
  if (tier >= 2) {
    const tie = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.42, 0.04),
      new THREE.MeshStandardMaterial({ color: 0xb71c1c, metalness: 0.1, roughness: 0.6 }),
    );
    tie.position.set(0, -0.25, 0.10);
    c.attachAt('chest', tie);
    const knot = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.08, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x7f1313 }),
    );
    knot.position.set(0, 0.02, 0.10);
    c.attachAt('chest', knot);
  }
  // Tier 3: watch on left wrist (the bone's frame, not the body's).
  if (tier >= 3) {
    const watch = new THREE.Mesh(
      new THREE.BoxGeometry(0.10, 0.06, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x424242, metalness: 0.7, roughness: 0.3 }),
    );
    watch.position.set(0, 0, 0.05);
    c.attachAt('leftHand', watch);
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(0.06, 0.04),
      new THREE.MeshBasicMaterial({ color: 0xfff59d }),
    );
    face.position.set(0, 0, 0.072);
    c.attachAt('leftHand', face);
  }
  // Tier 4: vest material override on the body's torso material —
  // safer than overlaying a vest box (would clip the rig).
  // We swap the first material on the SkinnedMesh whose material's
  // current colour looks like a shirt (highest brightness).
  if (tier >= 4) {
    let bodyMesh = null;
    group.traverse(o => {
      if (!bodyMesh && o.isSkinnedMesh && o.material?.color) bodyMesh = o;
    });
    if (bodyMesh && bodyMesh.material) {
      const mat = bodyMesh.material.clone();
      mat.color.set(0x263238);
      mat.metalness = 0.3;
      mat.roughness = 0.5;
      bodyMesh.material = mat;
      group.userData._vestMaterial = mat;
    }
    // Three small gold buttons down the chest (still primitives).
    for (let i = 0; i < 3; i++) {
      const btn = new THREE.Mesh(
        new THREE.SphereGeometry(0.022, 8, 6),
        new THREE.MeshStandardMaterial({ color: 0xc9a44c, metalness: 0.8, roughness: 0.2 }),
      );
      btn.position.set(0, -0.05 - i * 0.10, 0.10);
      c.attachAt('chest', btn);
    }
  }
  // Tier 5: glasses on the head bone.
  if (tier >= 5) {
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x111111, metalness: 0.6, roughness: 0.3,
    });
    const lensL = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 16), frameMat);
    lensL.rotation.y = Math.PI / 2;
    lensL.position.set(-0.07, 0.03, 0.10);
    c.attachAt('head', lensL);
    const lensR = lensL.clone(); lensR.position.x = 0.07;
    c.attachAt('head', lensR);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.01, 0.01), frameMat);
    bridge.position.set(0, 0.03, 0.11);
    c.attachAt('head', bridge);
  }
  // Tier 6: gold necklace on the chest/neck.
  if (tier >= 6) {
    const chain = new THREE.Mesh(
      new THREE.TorusGeometry(0.16, 0.012, 8, 32),
      new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.95, roughness: 0.1 }),
    );
    chain.rotation.x = Math.PI / 2;
    chain.position.set(0, 0.05, 0);
    chain.scale.set(1, 0.65, 1);
    c.attachAt('neck', chain);
    const pendant = new THREE.Mesh(
      new THREE.SphereGeometry(0.04, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.95, roughness: 0.1 }),
    );
    pendant.position.set(0, -0.06, 0.10);
    c.attachAt('neck', pendant);
  }
  // Tier 7: lapel pin + halo crown.
  if (tier >= 7) {
    const pin = new THREE.Mesh(
      new THREE.SphereGeometry(0.035, 12, 10),
      new THREE.MeshStandardMaterial({
        color: 0xff4081, metalness: 0.5, roughness: 0.2, emissive: 0x331122,
      }),
    );
    pin.position.set(-0.14, -0.05, 0.10);
    c.attachAt('chest', pin);
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.022, 12, 32),
      new THREE.MeshStandardMaterial({
        color: 0xffeb3b, metalness: 0.8, roughness: 0.2, emissive: 0x222200,
      }),
    );
    halo.position.set(0, 0.30, 0);
    halo.rotation.x = Math.PI / 2;
    c.attachAt('head', halo);
    group.userData.halo = halo;
  }
}

// Where a new player stands: past the gold K, with a clear line to Linda, the
// first colleague, five metres ahead. (They used to stand in front of the K and
// had to walk around it.)
const LOBBY_SPAWN = { x: -2.7, z: -2.2, yaw: Math.PI };

// The spot to come back to after a lesson page, a visit to the dashboard or a
// reload (sessionStorage, this browser tab only).
function savePlayPos() {
  if (!player || !scene || isRoomEditorActive() || currentFilm()?.replay) return;
  try {
    sessionStorage.setItem('ccq_play_pos', JSON.stringify({
      x: +player.position.x.toFixed(2), z: +player.position.z.toFixed(2), floor: currentFloor,
      rot: +player.rotation.y.toFixed(3), yaw: +cameraYaw.toFixed(3), xp: getProgress()?.totalXP || 0,
    }));
  } catch {}
}
function readPlayPos() {
  try {
    const p = JSON.parse(sessionStorage.getItem('ccq_play_pos') || 'null');
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.z)) return null;
    // Saved with more points than the player has now: progress was reset.
    if ((p.xp || 0) > (getProgress()?.totalXP || 0)) return null;
    return p;
  } catch { return null; }
}

function buildPlayer() {
  // Defensive cleanup of any previous player mesh — fixes "duplicate
  // tier tag" where customization rebuilds left an old player in the
  // graph because the reference path missed something.
  if (player && scene) {
    scene.remove(player);
    player.traverse(obj => {
      if (obj.geometry) obj.geometry.dispose?.();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach(m => { if (m && m.map) m.map.dispose?.(); m && m.dispose?.(); });
      }
    });
  }
  const o = getOutfit();
  const tier = getCompletedChapterCount();
  // Player look is owned by playerLook.js — keeps the player face
  // pipeline explicit so it can never be silently skipped.
  // _id='player' means flatFace.js will look up FACE_CONFIGS.player
  // (we ensure that entry exists below) or fall back to the deterministic
  // generator. Either way, the player gets a face.
  const playerLook = { ...buildPlayerLook(o), _id: 'player' };
  // The player's rig (lookLadder.js): 'hero' is the default casting (leave
  // _gltfAsset unset → resolveAssetForCharacter maps 'player' → hero); any
  // other look overrides the rig directly.
  try {
    const rig = currentPlayerRig();
    if (rig && rig !== 'hero') playerLook._gltfAsset = rig;
    playerLook._rigId = rig;
  } catch {}
  player = makeCharacter(playerLook);
  if (player.userData?.gltfChar) player.userData.playerLookRig = playerLook._rigId || 'hero';
  addPlayerAccessories(player, tier);

  // GUARD — the brief is explicit that the player has been faceless for
  // 6 runs. This verifies, in code, that the player.userData.face is
  // set immediately after build. If not, the player will have to walk
  // around faceless again. We log loudly so a regression is impossible
  // to miss.
  if (player.userData?.gltfChar) {
    // Rigged heroes have their face in the texture; there is none to attach.
  } else if (!player.userData?.face) {
    console.error('[buildPlayer] FACE MISSING — userData.face is null/undefined. Check makeCharacter / attachFlatFace.');
  } else if (player.userData.faceKind !== 'flat') {
    console.warn(`[buildPlayer] face attached but kind=${player.userData.faceKind} (expected 'flat')`);
  } else {
    console.log('[buildPlayer] flat-face attached:', player.userData.faceConfig);
  }

  // Saved floor restored AFTER buildPlayer returns — see init() chain
  // which calls _restoreSavedFloor() once buildNPCs / setupInput are
  // done. Here we just read the XZ and Y-from-current-floor.
  const saved = readPlayPos();
  const start = saved || LOBBY_SPAWN;
  player.position.set(start.x, floorBaseY(currentFloor), start.z);
  player.rotation.y = saved ? (saved.rot ?? Math.PI) : LOBBY_SPAWN.yaw;
  player.userData.velocityY = 0;
  player.userData.grounded = true;
  scene.add(player);

  // The player's rank label is already shown in the top-right HUD
  // ("Tier: Director" etc.) — having a duplicate gold pill floating
  // above the avatar was redundant and visually noisy. Removed.
}

// Ines: kid waiting in the office, cycles through child-like activities.
// All animations come from her Meshy clip pack — no procedural hacks.
//
// Activity state machine. Random pickable activities are idle/dance/jump/
// sitDown/walk. sitDown is the entry to a 3-step compound: sitDown →
// sitIdle → standUp → pick again. Durations are clip-length for one-shots,
// random ranges for loops.
const INES_STANCE_FACTOR = 1.0; // bind pose width left as-is
// Toe-out angle for idle + walk: rotates each foot around the world Y
// axis so the toes splay outward. Visually separates the two shoes
// without changing leg spacing.
const INES_TOE_OUT_RAD = 0; // v5 mesh has properly separated feet — toe-out no longer needed
const _INES_Y_AXIS = new THREE.Vector3(0, 1, 0);
const _INES_TMP_Q_A = new THREE.Quaternion();
const _INES_TMP_Q_B = new THREE.Quaternion();
const _INES_TMP_Q_C = new THREE.Quaternion();
function applyInesToeOut(skeleton, angleRad) {
  if (!skeleton) return;
  for (const side of ['Left', 'Right']) {
    const foot = skeleton.getBoneByName(side + 'Foot');
    if (!foot || !foot.parent) continue;
    const signedAngle = side === 'Left' ? angleRad : -angleRad;
    _INES_TMP_Q_A.setFromAxisAngle(_INES_Y_AXIS, signedAngle);
    foot.parent.updateMatrixWorld(true);
    foot.parent.getWorldQuaternion(_INES_TMP_Q_B);
    // adjust (local) = parentW^-1 * worldYRot * parentW
    _INES_TMP_Q_C.copy(_INES_TMP_Q_B).invert()
      .multiply(_INES_TMP_Q_A)
      .multiply(_INES_TMP_Q_B);
    // new_local = adjust * current_local
    foot.quaternion.premultiply(_INES_TMP_Q_C);
  }
}
const INES_ACTIVITIES = {
  idle:    { motion: 'idle',     minMs: 3500, maxMs: 6000, oneShot: false, next: 'pick' },
  dance:   { motion: 'dance',    minMs: 6000, maxMs: 9000, oneShot: false, next: 'pick' },
  jump:    { motion: 'jump',     minMs: 9800, maxMs: 9800, oneShot: true,  next: 'pick' },
  sitDown: { motion: 'sit_down', minMs: 4700, maxMs: 4700, oneShot: true,  next: 'sitIdle' },
  sitIdle: { motion: 'sit_idle', minMs: 6000, maxMs: 12000, oneShot: false, next: 'standUp' },
  standUp: { motion: 'stand_up', minMs: 4700, maxMs: 4700, oneShot: true,  next: 'pick' },
  walk:    { motion: 'walk',     minMs: 0,    maxMs: 0,    oneShot: false, next: 'pick' }, // ends on target reached
};
// sitDown removed from random picker because the Meshy sit-down anim
// lowers her onto an invisible chair (no seat geometry in the office —
// looks like she's sitting mid-air). The clip files are still on disk
// in case we add a chair NPC anchor later.
const INES_PICKABLE = [
  { name: 'idle',  weight: 4 },
  { name: 'dance', weight: 2 },
  { name: 'jump',  weight: 1 },
  { name: 'walk',  weight: 2 },
];
function pickInesActivity() {
  const total = INES_PICKABLE.reduce((s, x) => s + x.weight, 0);
  let r = Math.random() * total;
  for (const a of INES_PICKABLE) {
    r -= a.weight;
    if (r <= 0) return a.name;
  }
  return 'idle';
}
function pickInesWalkTarget(spawn, current) {
  for (let i = 0; i < 5; i++) {
    const ang = Math.random() * Math.PI * 2;
    const r = 0.5 + Math.random() * 0.9;
    const tx = spawn.x + Math.cos(ang) * r;
    const tz = spawn.z + Math.sin(ang) * r;
    if (Math.hypot(tx - current.x, tz - current.z) >= 0.5) return { x: tx, z: tz };
  }
  return { x: spawn.x, z: spawn.z };
}
function enterInesActivity(mesh, gc, nowMs, name) {
  const def = INES_ACTIVITIES[name];
  mesh.userData._activity = name;
  mesh.userData._activityStart = nowMs;
  mesh.userData._activityEnd = nowMs + def.minMs + Math.random() * (def.maxMs - def.minMs);
  if (name === 'walk') {
    mesh.userData._walkTarget = pickInesWalkTarget(
      mesh.userData._spawnPos,
      { x: mesh.position.x, z: mesh.position.z },
    );
  }
  if (def.oneShot && gc?.actions?.[def.motion]) gc.actions[def.motion].reset();
  if (gc?.setMotion) gc.setMotion(def.motion);
}
function applyInesBehavior(mesh, nowMs, dt) {
  const npcDef = mesh.userData.npc;
  const gc = mesh.userData.gltfChar;
  const skeleton = gc?.skeleton;

  // Lazy init: snapshot bind-pose UpLeg X (for hip widening) and start
  // in idle.
  if (!mesh.userData._spawnPos) {
    mesh.userData._spawnPos = { x: npcDef.pos[0], z: npcDef.pos[1] };
    if (skeleton) {
      mesh.userData._bindLegX = {
        left:  skeleton.getBoneByName('LeftUpLeg')?.position.x  ?? 0,
        right: skeleton.getBoneByName('RightUpLeg')?.position.x ?? 0,
      };
    }
    enterInesActivity(mesh, gc, nowMs, 'idle');
  }

  const baseY = floorBaseY(mesh.userData.floor || 1);
  mesh.position.y = baseY;

  // Company: she stops dancing and roaming, stands with her arms down and
  // turns to whoever came up to her. She plays on once they have gone.
  const px = player ? player.position.x - mesh.position.x : Infinity, pz = player ? player.position.z - mesh.position.z : Infinity;
  if (Math.hypot(px, pz) < (mesh.userData._company ? 5.5 : 4.5) && Math.abs(player.position.y - baseY) < 2) {
    mesh.userData._company = true;
    if (mesh.userData._activity !== 'idle') enterInesActivity(mesh, gc, nowMs, 'idle');
    mesh.userData._activityEnd = nowMs + 2500;
    if (!inputLocked) {
      const turn = Math.atan2(px, pz) - mesh.rotation.y;
      mesh.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 4));
    }
  } else mesh.userData._company = false;

  // Walk: drive position toward target, end when reached.
  if (mesh.userData._activity === 'walk') {
    const tgt = mesh.userData._walkTarget;
    const dx = tgt.x - mesh.position.x;
    const dz = tgt.z - mesh.position.z;
    const dist = Math.hypot(dx, dz);
    // Somebody in the way: stop short of them.
    const ahead = { x: mesh.position.x + dx / (dist || 1) * 0.3, z: mesh.position.z + dz / (dist || 1) * 0.3 };
    const inWay = [player, ...npcMeshes].some((o) => o && o !== mesh && o.visible && Math.abs(o.position.y - baseY) < 2
      && Math.hypot(o.position.x - ahead.x, o.position.z - ahead.z) < 0.8);
    if (dist > 0.08 && !inWay) {
      const speed = 1.4;
      const move = Math.min(dist, speed * dt);
      mesh.position.x += (dx / dist) * move;
      mesh.position.z += (dz / dist) * move;
      const tgtYaw = Math.atan2(dx, dz);
      let dYaw = ((tgtYaw - mesh.rotation.y + Math.PI) % (Math.PI * 2)) - Math.PI;
      if (dYaw < -Math.PI) dYaw += Math.PI * 2;
      mesh.rotation.y += dYaw * (1 - Math.exp(-dt * 5));
    } else {
      enterInesActivity(mesh, gc, nowMs, 'idle');
    }
  } else if (nowMs >= mesh.userData._activityEnd) {
    // Other activities end on timeout — pick next state.
    const cur = INES_ACTIVITIES[mesh.userData._activity];
    const nextName = cur.next === 'pick' ? pickInesActivity() : cur.next;
    enterInesActivity(mesh, gc, nowMs, nextName);
  }

  // Stance narrowing + toe-out are now handled by gltfCharacter.js via
  // manifest's stanceFactor field. Per-character bone overrides happen
  // automatically inside gc.update() after mixer.update.
}

// Resolve which floor an NPC def belongs to. Explicit `floor` wins
// (ceremony cast / editor), then the Maya special case (Floor M until
// the finale, reception after — FIN-03/FIN-07), then the chapter map.
function floorForNpcDef(d) {
  if (Number.isFinite(d.floor)) return d.floor;
  if (d.id === 'maya') return storyEnded() ? 1 : FLOOR_M_INDEX;
  return floorForChapterId(d.chapterId) || 1;
}

// Where the blue-folder man's folder sits relative to his right hand in
// the idle pose (character frame: forward +Z, up +Y; see holdInHand).
const FOLDER_IN_HAND = { offset: [-0.048, -0.13, 0.03], rotation: [0, 0, 0] };

function spawnNPC(npcDef) {
  // Merge per-NPC face config (npcLooks.js) into the roster's look.
  // The roster's `look` defines the body/outfit; npcLooks adds face
  // identity (eye color, brow/mouth shape, hairStyle, beard, etc.).
  const id = npcDef.id || (npcDef.npcId ?? '');
  const faceLook = getLookForNpc(id, 0);
  // The new flat-face system reads its config from faceConfigs.js by id.
  // Pass _id through the look so makeCharacter can look it up.
  const mergedLook = { ...npcDef.look, ...faceLook, _id: id };
  // Roster's `look.shirt`/`look.pants`/`look.skin` win over npcLooks
  // when the roster explicitly set them — restore them.
  if (npcDef.look) {
    if (typeof npcDef.look.skin === 'number')   mergedLook.skin = npcDef.look.skin;
    if (typeof npcDef.look.shirt === 'number')  mergedLook.shirt = npcDef.look.shirt;
    if (typeof npcDef.look.pants === 'number')  mergedLook.pants = npcDef.look.pants;
    if (typeof npcDef.look.accent === 'number') mergedLook.accent = npcDef.look.accent;
    if (npcDef.look.gesture) mergedLook.gesture = npcDef.look.gesture;
  }
  const mesh = makeCharacter(mergedLook);
  // Relocate ch05+ NPCs to their floor's office layout (floor 2-4).
  // Also relocate floor-1 ch03 (Files) and ch04 (Plan Mode) NPCs to
  // the new west wing (their generated positions assumed a 1×4 corridor
  // northward; the 2×2 layout puts those rooms WEST of the atrium /
  // library instead).
  const npcFloor = floorForNpcDef(npcDef);
  // Post-finale Maya idles near reception (FIN-07) — her roster pos is
  // her Floor M spot, so relocate when the epilogue state is live.
  if (npcDef.id === 'maya' && npcFloor === 1) {
    npcDef = { ...npcDef, pos: [-4.7, -6.4], face: 0.25 };   // clear of Linda's talk range
  }
  if (npcFloor > 1 && npcFloor <= FLOORS_TOTAL) {
    const override = floorOfficePositionForNPC(npcDef);
    if (override) {
      npcDef = { ...npcDef, pos: override.pos, face: override.face };
    }
  } else if (npcFloor === 1) {
    const override = floor1WestWingPositionForNPC(npcDef);
    if (override) {
      npcDef = { ...npcDef, pos: override.pos, face: override.face };
    }
  }
  // Editor-written per-NPC override (data/npc_overrides.js). Applied
  // LAST so it wins over the floor-relocation overrides above. Keyed
  // by NPC id; works for both hand-built (NPCS) and auto-generated
  // chapter NPCs since both use stable ids.
  const editorOverride = window.NPC_OVERRIDES && window.NPC_OVERRIDES[npcDef.id];
  if (editorOverride) {
    npcDef = {
      ...npcDef,
      pos: editorOverride.pos || npcDef.pos,
      face: (typeof editorOverride.face === 'number') ? editorOverride.face : npcDef.face,
      // Optional identity overrides — let chapter-mentor NPCs adopt a
      // named persona instead of the procedurally-generated identity.
      // Used to introduce Dr. Priya Engelhardt (ch10), Sam Okoye (ch14),
      // and Rena Voss (ch15) at their chapters' lesson-1 slot.
      name: editorOverride.name || npcDef.name,
      role: editorOverride.role || npcDef.role,
      portrait: editorOverride.portrait || npcDef.portrait,
    };
  }
  // Kedash Protocol ambient-line carriers (SYS-04): resolve the intro
  // from the act-gated six-line set at spawn time. Slot 0 is the loop
  // anchor (line 1); other slots cycle lines 2-6. Lines refresh on
  // floor reload only — never mid-session.
  if (typeof npcDef.ambientSlot === 'number' && window.STORY_AMBIENT) {
    npcDef = { ...npcDef, intro: ambientLineForSlot(npcDef.ambientSlot) };
  }
  // Blue-folder man's signature prop (TWIST1-02) — a small folder held
  // at his side. GLTF bodies hold it in the right hand so it swings with
  // the arm instead of floating through it; procedural bodies keep the
  // fixed hip-height spot on the group root.
  if (npcDef.folderProp) {
    const held = !!mesh.userData.gltfChar?.holdInHand;
    const folder = new THREE.Mesh(
      // Held: thin across the body, tall, long edge running forward.
      held ? new THREE.BoxGeometry(0.02, 0.30, 0.23) : new THREE.BoxGeometry(0.28, 0.22, 0.035),
      new THREE.MeshStandardMaterial({ color: 0x1565c0, roughness: 0.6 })
    );
    if (held) {
      mesh.userData.gltfChar.holdInHand('right', folder, { offset: FOLDER_IN_HAND.offset, rotation: FOLDER_IN_HAND.rotation });
    } else {
      folder.position.set(0.3, 0.95, 0.14);
      folder.rotation.z = -0.18;
      mesh.add(folder);
    }
  }
  mesh.position.set(npcDef.pos[0], floorBaseY(npcFloor), npcDef.pos[1]);
  mesh.rotation.y = npcDef.face;
  // Editor-set per-NPC scale override (NPC_OVERRIDES[id].scale).
  if (editorOverride && Array.isArray(editorOverride.scale) && editorOverride.scale.length === 3) {
    mesh.scale.set(editorOverride.scale[0], editorOverride.scale[1], editorOverride.scale[2]);
  }
  mesh.userData.npc = npcDef;
  // Editor-affordance tags: the room editor's findTaggedAncestor uses
  // either _roomId (room placement) OR _isNpc (NPC) to map a click
  // back to its data. NPC pos is 2D ([x, z]) so we also tag the
  // floor-base Y the spawn was rendered at — the editor subtracts
  // this when writing pos back, just like the room loader's _yOffset.
  mesh.userData._isNpc = true;
  mesh.userData._npcId = npcDef.id;
  mesh.userData._yOffset = floorBaseY(npcFloor);
  mesh.userData.floor = npcFloor;
  // Hide NPCs that don't belong to the player's current floor — they
  // were previously visible on top of the (correctly hidden) upper-floor
  // floor plates, looking like floating people on no floor.
  mesh.visible = (npcFloor === currentFloor);
  scene.add(mesh);

  // Name-only tag (no pill background). Smaller than the old pill tag
  // because there's no fill to compete with; the dark stroke around
  // the white text keeps it legible without a backdrop.
  const tag = makeNpcNameTag(`${npcDef.portrait} ${shownAs(npcDef).name}`);
  tag.position.set(0, nameTagHeight(mesh), 0);
  mesh.userData._isNameTag = true;
  mesh.add(tag);

  npcMeshes.push(mesh);
  awaitRig(mesh);
}

// A colleague whose model is still downloading: ask for it, and keep the plain
// stand-in out of sight until it is here (or can't be loaded), so nobody
// changes from a box figure into a person in front of the player.
const RIG_NEAR_M = 12;   // the reception around the start; the library is farther
const RIG_FLOOR_M = 22;  // farther than this nobody is fetched yet: several seconds of walking away
function awaitRig(mesh) {
  if (!mesh.userData.rigPending) return;
  const hidden = new THREE.Group();
  hidden.visible = false;
  hidden.name = 'waiting-for-rig';
  while (mesh.children.length) hidden.add(mesh.children[0]);
  mesh.add(hidden);
  requestRig(mesh);
}
function requestRig(mesh) {
  if (isNearPlayer(mesh)) gltfAssetLoader?.request(mesh.userData.rigPending, PRIO.NEAR);
  else if (!onThriftyLine() && isNearPlayer(mesh, RIG_FLOOR_M)) gltfAssetLoader?.request(mesh.userData.rigPending, PRIO.FLOOR);
}
function isNearPlayer(mesh, reach = onThriftyLine() ? RIG_NEAR_M * 1.8 : RIG_NEAR_M) {   // nothing else loads by itself on such a line
  if ((mesh.userData.floor || 1) !== currentFloor) return false;
  const p = player?.position;
  return !p || Math.hypot(p.x - mesh.position.x, p.z - mesh.position.z) < reach;
}
// The player asked their browser to save data, or the line is very slow: load
// only what is close by.
function onThriftyLine() {
  const c = navigator.connection;
  return !!(c && (c.saveData || /^(slow-2g|2g|3g)$/.test(c.effectiveType || '')));
}
// Once a second: whoever the player walks towards moves to the front of the queue.
let _rigTickAt = 0;
function tickPendingRigs(nowMs) {
  if (nowMs < _rigTickAt) return;
  _rigTickAt = nowMs + 1000;
  for (const m of npcMeshes) {
    if (m.userData.rigPending) requestRig(m);
  }
}
// A rig is here. Its pictures and shaders go to the graphics card first, then
// the people who wear it appear. One that failed shows the plain stand-in.
// renderer.compileAsync polls each material until its program is ready, and
// throws, over and over, when one of them is thrown away meanwhile (the player
// left, or a wall was rebuilt). This asks the same question of what is left.
function warmShaders(what, target = scene) {
  const r = renderer;
  let mats;
  what.traverse?.((o) => { onePass(o); smallPictures(o); });
  // High graphics draws into a buffer, which needs its own version of each shader.
  const was = r.getRenderTarget();
  try { r.setRenderTarget(postfx?.composer?.renderTarget1 || null); mats = r.compile(what, camera, target); }
  catch { return Promise.resolve(); }
  finally { r.setRenderTarget(was); }
  return new Promise((done) => {
    const look = () => {
      if (r !== renderer) { done(); return; }
      for (const m of [...mats]) { const p = r.properties.get(m).currentProgram; if (!p || p.isReady()) mats.delete(m); }
      if (mats.size) setTimeout(look, 15); else done();
    };
    look();
  });
}
// One picture per frame to the graphics card, however many bodies arrive together.
let _uploads = Promise.resolve();
function uploadPicture(t) {
  return (_uploads = _uploads.then(() => {
    try { renderer?.initTexture(t); } catch { /* the first use tries again */ }
    return new Promise((r) => setTimeout(r, 16));
  }));
}
// The model somebody wears: the one written on them (chapter colleagues), else by id.
// Every question about it goes through here. Asked by id alone, a colleague whose own
// model was still missing counted as ready, was rebuilt without a body on every frame,
// and nobody after them in the line ever appeared (beta W48).
function rigOf(npc) {
  return npc ? npc.look?._gltfAsset || resolveAssetForCharacter(npc.id, getAssetLoader()) : null;
}
// Whoever the player is sent to: the next step and the people with a scene to play.
function awaitedNpcIds() {
  const ids = [];
  try { for (const c of storyCalls()) if (c.npc) ids.push(c.npc); } catch {}
  try { const goal = getObjectiveRef(), n = goal && npcForStep(goal); if (n) ids.push(n.id); } catch {}
  return ids;
}
async function rigArrived(id) {
  const target = scene, gltf = gltfAssetLoader?.getResolved(id);
  if (!target || !renderer) return;
  if (_startOverlay && !npcMeshes.length) return;   // nobody stands there yet: they get it from the start (spawnNPC), and warmFirstFrame does the rest
  if (gltf) {
    try {
      noteLoadHitch();
      const maps = new Set();
      gltf.scene.traverse((o) => { if (o.material) for (const m of [].concat(o.material)) if (m.map) maps.add(m.map); });
      for (const t of maps) { await uploadPicture(t); if (scene !== target || !renderer) return; }
      const ready = warmShaders(gltf.scene, target);
      await Promise.race([ready, new Promise((r) => setTimeout(r, 1500))]);
    } catch (e) { console.warn('[play] rig warm-up skipped:', e); }
    if (scene !== target) return;   // the player left the 3D view meanwhile
  }
  noteLoadHitch();
  try { upgradeProceduralNpcs(); }
  catch (e) { console.warn('[play] NPC upgrade pass failed:', e); }
}

// Swap procedural stand-in NPCs to their GLTF rigs once the rig
// resolves. makeCharacter is synchronous, so any NPC built before its
// rig finished downloading (phase-2 background rigs, recovered
// timeouts, retried failures) gets the blocky procedural body — and
// without this pass it would stay blocky for the whole session.
// Respawns through the canonical spawnNPC path (name tag, overrides,
// props re-applied) and preserves the live transform so wanderers
// don't snap back to their roster spot. Triggered per-asset via
// assetLoader.onAssetResolved.
let _moreUpgrades = false;
function upgradeProceduralNpcs() {
  if (!scene || !gltfAssetLoader) return;
  let swapped = 0;
  // First whoever the player is sent to, then the nearest.
  const awaited = awaitedNpcIds(), at = player?.position;
  const rank = (m) => (awaited.includes(m.userData?.npc?.id) ? -1 : at ? at.distanceToSquared(m.position) : 0);
  const line = npcMeshes.filter((m) => m.userData && !m.userData.gltfChar).map((m) => [rank(m), m]).sort((a, b) => a[0] - b[0]);
  for (const [, mesh] of line) {
    const ud = mesh.userData || {};
    if (ud.rigPending && !gltfAssetLoader.isPending(ud.rigPending) && !gltfAssetLoader.getResolved(ud.rigPending)) {
      // Its model can't be loaded: the plain stand-in after all.
      const hidden = mesh.children.find((c) => c.name === 'waiting-for-rig');
      if (hidden) { while (hidden.children.length) mesh.add(hidden.children[0]); mesh.remove(hidden); }
      delete ud.rigPending;
    }
    // Ambient liveAgents bodies aren't spawnNPC products (no _isNpc);
    // liveAgents.upgradeAmbients() below handles them.
    if (ud.gltfChar || !ud._isNpc || !ud.npc || ud._noUpgrade) continue;
    if (swapped) { _moreUpgrades = true; break; }   // one body per frame: building one takes some ms
    const assetId = rigOf(ud.npc);
    if (!assetId || !gltfAssetLoader.getResolved(assetId)) continue;
    const pos = mesh.position.clone();
    const rotY = mesh.rotation.y;
    const visible = mesh.visible;
    scene.remove(mesh);
    npcMeshes.splice(npcMeshes.indexOf(mesh), 1);
    if (interactionTarget === mesh) interactionTarget = null;
    try {
      spawnNPC(ud.npc);
    } catch (err) {
      // Respawn failed — put the procedural body back rather than
      // losing the NPC entirely.
      console.warn(`[play] NPC upgrade respawn failed for ${ud.npc.id}:`, err);
      ud._noUpgrade = true;
      scene.add(mesh);
      npcMeshes.push(mesh);
      continue;
    }
    const fresh = npcMeshes[npcMeshes.length - 1];
    fresh.position.copy(pos);
    fresh.rotation.y = rotY;
    fresh.visible = visible;
    if (!fresh.userData.gltfChar) fresh.userData._noUpgrade = true;   // its model is unusable: once is enough
    markLate(fresh);
    swapped += 1;
  }
  if (liveAgents) {
    if (!swapped && (swapped = liveAgents.upgradeAmbients((look) => {
      const id = look._gltfAsset || (look._id && resolveAssetForCharacter(look._id, gltfAssetLoader));
      return !!id && !!gltfAssetLoader.getResolved(id);
    }))) _moreUpgrades = true;
    // Routine driver holds mesh refs by id — refresh them after any swap.
    if (swapped) liveAgents.reindex();
  }
  if (_moreUpgrades) { _moreUpgrades = false; const target = scene; requestAnimationFrame(() => { if (scene === target) upgradeProceduralNpcs(); }); }
  if (swapped) console.info(`[play] upgraded ${swapped} NPC(s) from procedural to GLTF`);
}

// Chapters whose NPCs are hand-coded above in the NPCS roster.
// Procedural generation skips these (by chapter ID, not position) so
// they don't get duplicate NPCs after a curriculum reshuffle.
const HAND_BUILT_CHAPTER_IDS = new Set(['ch01', 'ch02']);

// Spawn (or re-spawn) every NPC that belongs to floor `f`. Filters
// both hand-built (NPCS literal) and procedural (generateChapterNPCs)
// rosters by floorForChapterId. Idempotent per floor — caller is
// expected to guard against double-calling via the loadedFloors set.
function spawnNPCsForFloor(f) { npcDefsForFloor(f).forEach(spawnNPC); }

// The models worn on floor `f`.
function floorRigs(f) {
  if (!gltfAssetLoader) return [];
  const ids = npcDefsForFloor(f).map(rigOf);
  if (f === FLOOR_M_INDEX) ids.push('maya', 'elena', 'rena', 'priya_engelhardt', 'african_male');   // the ceremony that follows wears these
  return [...new Set(ids.filter(Boolean))];
}

function npcDefsForFloor(f) {
  const defs = [];
  const onThisFloor = (npcDef) => floorForNpcDef(npcDef) === f;
  for (const n of NPCS) {
    if (n.epilogueOnly && !storyEnded()) continue;
    if (onThisFloor(n)) defs.push(n);
  }
  const curriculum = window.CURRICULUM || [];
  for (let i = 0; i < curriculum.length; i++) {
    const ch = curriculum[i];
    if (!ch || HAND_BUILT_CHAPTER_IDS.has(ch.id) || ch.capstone) continue;
    if (floorForChapterIdx(i) !== f) continue;
    defs.push(...generateChapterNPCs(i));
  }
  return defs;
}

// Build the geometry + NPCs for one of the upper floors (2-4) on
// first visit. No-op if already built. Returns the set of currently
// loaded floors so callers can introspect if needed.
const loadedFloors = new Set([1]);
// Read sessionStorage.ccq_play_pos.floor and, if set, teleport the
// player there. Lazy-builds floors 2-4 if needed (same path the
// elevator uses). Floor 1 is built at startup so this is a fast path.
async function _restoreSavedFloor() {
  let savedFloor = 1;
  const saved = readPlayPos();
  if (saved && Number.isFinite(saved.floor)) savedFloor = saved.floor;
  savedFloor = Math.max(1, Math.min(FLOOR_M_INDEX, savedFloor | 0));
  if (savedFloor === currentFloor) return;
  const target = scene;
  if (savedFloor > 1) await loadFloor(savedFloor);
  if (scene !== target) return;   // the player left the 3D view meanwhile
  currentFloor = savedFloor;
  try { window.__playCurrentFloor = currentFloor; } catch {}   // the room editor reads this
  if (player) player.position.y = floorBaseY(currentFloor);
  applyFloorVisibility();
}

// Loading waits for textures, so a second call for the same floor joins the
// first instead of building the floor twice.
let _floorLoad = null;   // { scene, floor, promise }
function loadFloor(f) {
  if (loadedFloors.has(f) && !(needsWarm(f) && f !== currentFloor)) return Promise.resolve(loadedFloors);
  if (_floorLoad && _floorLoad.scene === scene && _floorLoad.floor === f) return _floorLoad.promise;
  const job = { scene, floor: f, promise: null };
  _floorLoad = job;
  job.promise = (loadedFloors.has(f) ? _wakeFloor(f) : _loadFloor(f)).finally(() => { if (_floorLoad === job) _floorLoad = null; });
  return job.promise;
}
// Every model floor `f` needs: its furniture and the people who work there.
function floorModels(f, prio) {
  const props = roomModels(window.ROOM_BY_ID?.(`office_floor${f}`));
  return Promise.all([
    ...props.map((id) => whenDecoration(id, prio)),
    ...floorRigs(f).map((id) => gltfAssetLoader.request(id, prio)),
  ]);
}
// Lets the browser draw the loading screen before a long piece of work. (A
// hidden tab draws nothing, so a timer decides there.)
function nextPaint() {
  return new Promise((r) => { requestAnimationFrame(() => setTimeout(r, 0)); setTimeout(r, 100); });
}

// The first visit to a floor, behind the loading card: in small pieces, so the card
// keeps moving, with nothing left over for the first picture of the new floor.
let _covered = 0;   // > 0: the 3D view is behind a card, so loop() draws nothing
let _dark = false;  // the same for the lift ride, until the player stands on the new floor
async function _loadFloor(f) {
  const target = scene, first = decoTickers.length;
  const overlay = createLoadingOverlay();
  overlay.show(f === FLOOR_M_INDEX ? 'Going down' : `Loading floor ${f}, ${floorThemeName(f)}`);
  holdSampler(true);
  const rest = pacer(() => scene !== target);
  const cover = setTimeout(() => { _covered++; }, reducedMotion() ? 50 : 350);   // once the card has faded in
  try {
    // The people and furniture of this floor are often here already (they load
    // while the floor before it is played). After 15 s the floor opens anyway
    // and whatever is missing appears when it arrives.
    const models = floorModels(f, PRIO.START);
    const pictures = f === FLOOR_M_INDEX ? null : trackItem('pictures', preloadSurfaces(officeChapterIds(f)));
    overlay.counted();
    await Promise.race([models, new Promise((r) => setTimeout(r, 15000))]);
    if (scene !== target) return loadedFloors;   // the player left the 3D view meanwhile
    if (f === FLOOR_M_INDEX) {
      // FIN-02 — the mezzanine loft is a bespoke prebuilt module, not a
      // templated office floor. Its colliders live on floorMState and
      // get re-pushed by registerStaticColliders on every rebuild.
      const fm = buildFloorM({ baseY: floorBaseY(FLOOR_M_INDEX), floorIndex: FLOOR_M_INDEX });
      scene.add(fm.group);
      floorMState = fm;
      if (fm.update) decoTickers.push((dt) => fm.update(dt));
      // learnings.md fragment 2 — readable at the loft desk.
      const frag = buildReadableNote({ label: 'learnings.md', variant: 'paper' });
      frag.position.copy(fm.fragmentSpot);
      frag.userData.floor = FLOOR_M_INDEX;
      scene.add(frag);
      readableNotes.push({ group: frag, docId: 'learnings_fragment_2' });
      rebuildColliders();
    } else {
      await pictures;
      if (scene !== target) return loadedFloors;   // the player left the 3D view meanwhile
      overlay.setMessage(`Building floor ${f}, ${floorThemeName(f)}`);
      await nextPaint();
      if (scene !== target) return loadedFloors;
      await buildFloorOffice(f, rest);
      if (scene !== target) return loadedFloors;
      await stations?.build(f, rest);
      // Furniture that is already here is placed in the next moment: open the
      // floor with it in place and solid.
      await new Promise((r) => setTimeout(r, 0));
      if (scene !== target) return loadedFloors;
      rebuildColliders();
    }
    for (const def of npcDefsForFloor(f)) { spawnNPC(def); if (!await rest()) return loadedFloors; }
    for (const t of decoTickers.slice(first)) t.floor ??= f;
    // Collectible notes on this floor were just built by loadRoom —
    // the interactable wipe already happened (buildWorld), so they
    // can register immediately.
    registerReadableNotes();
    // Rebuild the cameraWalls list — the new floor added wall meshes
    // that the camera-occlusion path needs to know about.
    refreshCameraWalls();
    loadedFloors.add(f);
    // (While the office itself is starting, start() does this for the floor it opens on.)
    if (!_startOverlay) { overlay.setMessage('Almost there'); await readyFloor(f, rest); }
  } catch (err) {
    console.warn(`[play] loadFloor(${f}) failed:`, err);
  } finally {
    clearTimeout(cover); _covered = 0;
    holdSampler(false);
    overlay.hide();
  }
  return loadedFloors;
}

// A floor that was here before (freeOtherFloors): only the graphics card has to catch up.
async function _wakeFloor(f) {
  const target = scene, overlay = createLoadingOverlay();
  const late = setTimeout(() => overlay.show(`Floor ${f}, ${floorThemeName(f)}`), 500);
  holdSampler(true); _covered++;
  try { await readyFloor(f, pacer(() => scene !== target)); }
  catch (err) { console.warn(`[play] floor ${f} not prepared:`, err); }
  finally { clearTimeout(late); _covered = 0; holdSampler(false); overlay.hide(); }
  return loadedFloors;
}

// Everything floor `f` needs on the graphics card, before it is shown: the things
// that stand still in big pieces, the shaders under its own lights, pictures, shapes.
async function readyFloor(f, rest) {
  if (!scene || !renderer) return;
  const was = currentFloor;
  currentFloor = f;
  // The number of lights is part of every shader: exactly those of that floor. Nothing
  // is drawn until the player is there (_covered, _dark), so the old floor never sees them.
  if (lighting) lighting.applyPreset(currentZoneIndex());
  showOnlyFloor();
  currentFloor = was;
  if (!batcher?.floors.has(f)) await batcher?.bake(f, rest);
  if (!await rest()) return;
  await warmDrawn(drawnNow(f), () => !scene, f);
  _cold.delete(f); _late.delete(f);
}

// ── Floors nobody is on ─────────────────────────────────────────────────────
// Their pictures and shapes leave the graphics card a while after the player has
// gone; the objects themselves stay, so nothing is downloaded or built again.
// What this floor also uses (shared models, wood, letters) is left alone.
const _cold = new Set(), _late = new Set();
// Something came to a floor while nobody was there: the next ride prepares it.
function markLate(o) { const f = o.userData.floor; if (f && f !== currentFloor && loadedFloors.has(f)) _late.add(f); }
const needsWarm = (f) => _cold.has(f) || _late.has(f);
let _freeTimer = 0;
function freeOtherFloors() {
  clearTimeout(_freeTimer);
  const target = scene, here = currentFloor;
  _freeTimer = setTimeout(async () => {
    const stop = () => scene !== target || currentFloor !== here || _covered > 0 || !!_floorLoad;
    if (!renderer || stop()) return;
    const rest = pacer(stop), keep = new Set();
    const things = (o, act) => {
      if (o.geometry) act(o.geometry);
      if (o.isInstancedMesh) act(o);
      for (const m of [].concat(o.material || [])) for (const k in m) if (m[k]?.isTexture && !m[k].isRenderTargetTexture) act(m[k]);
    };
    for (const o of scene.children) if (o.userData.floor === undefined || o.userData.floor === here || o.userData.crossFloor) o.traverse((q) => things(q, (r) => keep.add(r)));
    for (const f of loadedFloors) {
      if (f === here || _cold.has(f)) continue;
      const gone = new Set();
      for (const o of scene.children) if (o.userData.floor === f && !o.userData.crossFloor) o.traverse((q) => things(q, (r) => { if (!keep.has(r)) gone.add(r); }));
      if (!await rest()) return;
      _cold.add(f);
      for (const r of gone) { r.dispose(); if (!await rest()) return; }
    }
  }, isLowGraphics() ? 4000 : 12000);
}

// ONE rule for which meshes stop the chase camera (both wall sweeps use it).
//  - full-height walls: thin in one horizontal axis and >= 2.5 m tall;
//  - door lintels and wall bands: thin, at least 1 m wide, and starting
//    above head height (>= 1.9 m over their floor). Without these the
//    camera slipped through the strip above every doorway and ended up in
//    the next room, looking back through the wall (ch01 back door, 2026-12-21);
//  - ceiling planes (for the upward ceiling probe).
function isCameraWall(obj) {
  if (!obj.isMesh || obj.isSkinnedMesh || obj.userData.noCameraWall) return false;
  const g = obj.geometry;
  if (!g || !g.isBufferGeometry) return false;
  if (!g.boundingBox) g.computeBoundingBox();
  const bb = g.boundingBox; if (!bb) return false;
  const sx = bb.max.x - bb.min.x;
  const sy = bb.max.y - bb.min.y;
  const sz = bb.max.z - bb.min.z;
  const thinHoriz = (sx <= 0.5 || sz <= 0.5);
  if (thinHoriz && sy >= 2.5) return true;
  if (thinHoriz && sy >= 0.3 && Math.max(sx, sz) >= 1.0) {
    obj.updateWorldMatrix(true, false);
    const floorIdx = obj.userData?.floor || 1;
    const bottom = obj.getWorldPosition(_camCeilProbe).y + bb.min.y - floorBaseY(floorIdx);
    if (bottom >= 1.9) return true;
  }
  // Ceiling planes: wide, flat, and well above the floor. A rotated
  // PlaneGeometry reports its plane dims as sx/sy with sz≈0, so check the
  // two largest dims are wide and the smallest thin, then confirm it sits
  // above head height in world space.
  const dims = [sx, sy, sz].sort((a, b) => a - b);
  if (dims[2] >= 4 && dims[1] >= 4 && dims[0] <= 0.6) {
    obj.updateWorldMatrix(true, false);
    if (obj.getWorldPosition(_camCeilProbe).y >= 2.5) return true;
  }
  return false;
}

// Furniture as tall as the player or taller hid them during a conversation, and
// the camera could stand inside it (the gold K in the lobby, first-player review
// 2026-12-22). The camera treats each piece as a wall, through a box that is never
// drawn (a shelf model has 14k triangles, too many to raycast per frame).
const TALL_PROP = /^(bookshelf|kit_|lm_|filing_cabinet|cabinet)/;
function propOccluder(prop) {
  if (prop.userData._occluder !== undefined) return prop.userData._occluder;
  const box = new THREE.Box3().setFromObject(prop);
  if (box.isEmpty()) return null;                       // its model is still loading
  const size = box.getSize(new THREE.Vector3());
  const base = floorBaseY(prop.userData.floor || 1);
  const own = prop.userData.cameraSolid;                // { r, h }: a round piece that says how big it is
  // Else: standing on the floor, taller than 1.7 m, and thick enough for a camera to be in.
  const tall = box.max.y - base > 1.7 && box.min.y - base < 0.6 && Math.min(size.x, size.z) > 0.12;
  let m = null;
  if (own || tall) {
    m = new THREE.Mesh(own ? new THREE.CylinderGeometry(own.r, own.r, own.h, 12) : new THREE.BoxGeometry(size.x, size.y, size.z));
    if (own) prop.getWorldPosition(m.position).setY(base + own.h / 2);
    else box.getCenter(m.position);
    m.updateMatrixWorld(true);
    m.userData.floor = prop.userData.floor || 1;
  }
  Object.defineProperty(prop.userData, '_occluder', { value: m, enumerable: false, configurable: true });
  return m;
}
// Re-scan the scene for wall-like meshes. Same heuristic as the
// original sweep in buildWorld — extracted so loadFloor() can rerun
// it incrementally after adding a floor.
function refreshCameraWalls() {
  cameraWalls.length = 0;
  scene.traverse((obj) => {
    if (isCameraWall(obj)) cameraWalls.push(obj);
    else if (obj.userData?.cameraSolid || TALL_PROP.test(obj.userData?.decorationId || '')) {
      const box = propOccluder(obj);
      if (box) cameraWalls.push(box);
    }
  });
  // Invalidate the floor-filtered cache so the next frame rebuilds it.
  _cameraWallsCacheFloor = -1;
}

// ─── Renderer & camera ───────────────────────────────────────────────────────
function setupRenderer() {
  const lowGfx = isLowGraphics();
  renderer = new THREE.WebGLRenderer({ antialias: wantsAntialias() });
  renderer.setPixelRatio(effectivePixelRatio());
  // Shadow maps cost an extra depth pass per casting light, and there are 52
  // castShadow sites in the scene. Off is the single cheapest correct answer.
  renderer.shadowMap.enabled = !lowGfx;
  manageShadows(renderer);
  renderer.shadowMap.type = lowGfx ? THREE.BasicShadowMap : THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // Pin to legacy lighting so our preset intensity values (calibrated for
  // pre-r163 lighting) render predictably. Tone-mapping gives bloom +
  // strong key lights room to breathe without clipping.
  renderer.useLegacyLights = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  container.appendChild(renderer.domElement);

  camera = new THREE.PerspectiveCamera(60, 1, 0.1, 200);
  camera.position.set(0, 5, 12);
  camera.lookAt(0, 1, 0);
  resize();
}
function resize() {
  if (!renderer || !container) return;
  const w = container.clientWidth, h = container.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  if (postfx) postfx.resize(w, h);
}

// ─── Input ───────────────────────────────────────────────────────────────────

// Esc closes whatever is open on top of the 3D view, front one first. Returns
// false when nothing was open. The document viewer, the lesson window and the
// Controls page listen for Esc themselves.
function closeTopPanel() {
  const settings = document.getElementById('play-audio-panel');
  if (settings && !settings.classList.contains('hidden')) {
    settings.classList.add('hidden');   // the keyboard goes back to the 3D view (ui/topLayer.js)
    return true;
  }
  if (isPlanModeOpen()) { document.querySelector('.plan-mode-close')?.click(); return true; }
  if (isProductLabOpen()) {
    // From a project back to the list, from the list back to the lobby.
    (document.querySelector('.plab-back') || document.querySelector('.plab-close'))?.click();
    return true;
  }
  if (document.getElementById('play-elevator-modal')?.classList.contains('visible')) {
    playUi('cancel'); closeElevatorModal(); return true;
  }
  const intro = document.getElementById('play-intro-overlay');
  if (intro?.classList.contains('visible')) { introButton()?.click(); return true; }
  if (isSceneActive()) { abortScene(); return true; }
  if (dialogueEl?.classList.contains('visible')) { playUi('cancel'); closeDialogue(); return true; }
  return false;
}

// The browser's Back button in the office (app.js): close what is on top.
// False: nothing was open, or a story scene plays (that is no window to close).
function closeTop() {
  const el = topLayer();
  if (!el || isSceneActive()) return false;
  if (el.id === 'lesson-overlay') closeOrShrink();
  else (el.contains(document.activeElement) ? document.activeElement : el)
    .dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
  return true;
}

// A window of the 2D shell opens over the office, or closes again.
let _heldBefore = null;
function hold(on) {
  if (!scene) { _heldBefore = null; return; }
  if (on) { if (_heldBefore === null) _heldBefore = inputLocked; inputLocked = true; walker?.cancel(); }
  else if (_heldBefore !== null) { inputLocked = _heldBefore; _heldBefore = null; }
}

// Settings holds the controls while it is open: its sliders use the arrow keys,
// and the player must not walk off behind it.
let _settingsHeld = false, _settingsWatch = null, _settingsShutAt = -1e9;
function watchSettings() {
  const panel = document.getElementById('play-audio-panel');
  if (!panel) return;
  let open = false;
  _settingsWatch = new MutationObserver(() => {
    const is = !panel.classList.contains('hidden');
    if (is === open) return;
    open = is;
    if (open) {
      if (!inputLocked) { inputLocked = _settingsHeld = true; walker?.cancel(); }
      for (const k in keys) keys[k] = false;
      if (!panel.contains(document.activeElement)) panel.focus({ preventScroll: true });
    } else {
      _settingsShutAt = performance.now();
      if (_settingsHeld) { _settingsHeld = false; if (_heldBefore !== null) _heldBefore = false; else inputLocked = false; }
      else topLayer()?.querySelector('.btn-primary, button, [tabindex]')?.focus({ preventScroll: true });
    }
  });
  _settingsWatch.observe(panel, { attributes: true, attributeFilter: ['class'] });
}

let walker = null;   // click a spot or a person to walk there (ui/walkTo.js)
const way3 = new Wayfinder(_wayWorld);
function arriveAt(t) {
  if (inputLocked || isRoomEditorActive()) return;
  if (t.kind === 'npc' && t.mesh.userData.npc) { openDialogue(t.mesh.userData.npc); return; }
  if (t.kind === 'elevator') { openElevatorModal(); return; }
  if (t.kind === 'thing') { try { t.it.onInteract?.(); } catch (e) { console.warn('interactable onInteract failed', e); } }
}
const usableThings = () => listInteractables().filter((it) => {
  if (!it.mesh?.getWorldPosition || it.mesh.visible === false) return false;
  const y = it.mesh.getWorldPosition(new THREE.Vector3()).y - floorBaseY(currentFloor);
  if (y < -1 || y > 3.9 || Math.hypot(it.position[0] - player.position.x, it.position[1] - player.position.z) > 30) return false;
  try { return !!it.getPromptText(); } catch { return false; }
});

function setupInput() {
  mountTopLayer(renderer.domElement);
  keyDownListener = (e) => {
    if (document.querySelector('.modal-overlay')) return;   // a window of the 2D pages is on top
    if (typingIn(e.target)) {
      // Letters belong to the field; Esc still closes the panel it is in.
      if (e.key !== 'Escape') return;
    }
    if (e.key === 'Escape') {
      const lesson = window.LessonOverlay;
      if (!e.repeat && (!lesson?.isOpen?.() || lesson.isMinimized?.())) closeTopPanel();
      return;
    }
    // A held key never plays a story scene (also not through a focused button).
    if (isSceneActive() && e.repeat) { e.preventDefault(); return; }
    // Enter / Space on a button reached with the keyboard press that button.
    if ((e.key === 'Enter' || e.key === ' ') && document.activeElement?.matches?.('button:focus-visible, a:focus-visible, summary:focus-visible')) return;
    const talk = isKey(e, 'talk');
    if (talk && document.getElementById('play-intro-overlay')?.classList.contains('visible')) {
      if (!e.repeat) introButton()?.click();
      e.preventDefault();
      return;
    }
    // Scripted scene (SYS-03): the talk key or Enter advances
    // (skip-then-advance). This branch MUST come before the generic
    // dialogue branch below — a scene uses the same dialogue element and
    // would otherwise be closed by it.
    if (isSceneActive()) {
      if (/^[1-9]$/.test(keyToken(e))) { e.preventDefault(); chooseScene(Number(keyToken(e)) - 1); }
      else if (talk && !e.repeat) { e.preventDefault(); advanceScene(); }
      return;
    }
    // An open dialogue or inspect card (key repeat ignored so holding the talk
    // key to open doesn't immediately close it again). Enter first shows the
    // whole line, then presses the highlighted button. The talk key goes on to
    // a pending hero reply/thought (HERO-01) and then closes the card.
    if (inputLocked && talk && dialogueEl?.classList.contains('visible')) {
      e.preventDefault();
      if (e.repeat) return;
      if (e.key === 'Enter') {
        if (skipTypewriter()) return;
        if (showHeroBeat()) return;
        const main = dialogueEl.querySelector('.dlg-actions .btn-primary');
        if (main && !main.disabled) main.click();
        return;
      }
      if (dialogueHeroBeat && !dialogueHeroBeat.shown) {
        if (skipTypewriter()) return;   // reveal the NPC line first
        if (showHeroBeat()) return;
      }
      playUi('cancel');
      closeDialogue();
      return;
    }
    if (inputLocked) return;
    keys[keyToken(e)] = true;
    if (['forward', 'back', 'left', 'right', 'jump'].some((id) => isKey(e, id))) walker?.cancel();
    // Editor mode lets the user move + rotate camera (so `keys[...]`
    // are still recorded above), but actions that change game state
    // are suppressed at their fire sites.
    const editing = isRoomEditorActive();
    if (!editing && talk && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); tryInteract(); }
    if (!editing && isKey(e, 'jump')) {
      jumpRequested = true;
      e.preventDefault();
    }
  };
  keyUpListener = (e) => { keys[keyToken(e)] = false; };
  window.addEventListener('keydown', keyDownListener);
  window.addEventListener('keyup', keyUpListener);

  // Mouse wheel → zoom camera in/out. deltaY > 0 is scroll-down → zoom out.
  wheelListener = (e) => {
    if (inputLocked || e.target?.closest?.('.play-audio-panel, .play-controls-page')) return;   // those scroll
    cameraDist += e.deltaY * 0.005;
    if (cameraDist < CAM_DIST_MIN) cameraDist = CAM_DIST_MIN;
    if (cameraDist > CAM_DIST_MAX) cameraDist = CAM_DIST_MAX;
    e.preventDefault();
  };
  window.addEventListener('wheel', wheelListener, { passive: false });

  // Drag with the left button (mouse or trackpad) or the scroll-wheel button →
  // look around freely (yaw + pitch). A left drag starts on the 3D picture only
  // and after 4 px, so clicks stay clicks. In the room editor the left button
  // picks furniture, so only the wheel button looks around there.
  // The auto-follow lerp is suppressed while held so manual aim sticks.
  const MOUSE_LOOK_YAW_RATE   = 0.005;  // rad per pixel
  const MOUSE_LOOK_PITCH_RATE = 0.005;
  const canvas = renderer.domElement;
  let mouseLookLastX = 0, mouseLookLastY = 0;
  let press = null;                     // { button, x, y } since the button went down
  const endLook = () => { mouseLook = false; press = null; canvas.classList.remove('looking'); };
  mouseDownListener = (e) => {
    if (e.target === canvas) document.activeElement?.blur?.();   // Space jumps again, not the last button clicked
    if (inputLocked) return;
    if (e.button !== 1 && (e.button !== 0 || e.target !== canvas || isRoomEditorActive())) return;
    press = { button: e.button, x: e.clientX, y: e.clientY };
    mouseLook = e.button === 1;
    mouseLookLastX = e.clientX;
    mouseLookLastY = e.clientY;
    if (e.button === 1) e.preventDefault();   // suppress browser auto-scroll cursor
  };
  mouseMoveListener = (e) => {
    if (!press) return;
    if (inputLocked || e.buttons === 0) { endLook(); return; }   // let go outside the window
    if (!mouseLook) {
      if (Math.hypot(e.clientX - press.x, e.clientY - press.y) < 4) return;
      mouseLook = true;
      canvas.classList.add('looking');
    }
    // Track position even when suppressed so deltas don't snap on resume.
    const dx = e.clientX - mouseLookLastX;
    const dy = e.clientY - mouseLookLastY;
    mouseLookLastX = e.clientX;
    mouseLookLastY = e.clientY;
    if (isRoomEditorDragging()) return;  // suppress while dragging an object
    cameraYaw   -= dx * MOUSE_LOOK_YAW_RATE * lookSpeed();
    cameraPitch += dy * MOUSE_LOOK_PITCH_RATE * lookSpeed() * (lookInverted() ? -1 : 1);
    if (cameraPitch < PITCH_MIN) cameraPitch = PITCH_MIN;
    if (cameraPitch > PITCH_MAX) cameraPitch = PITCH_MAX;
  };
  mouseUpListener = (e) => {
    if (!press || e.button !== press.button) return;
    const click = !mouseLook && e.button === 0;
    endLook();
    if (!click || performance.now() - _settingsShutAt < 350) return;   // that click only closed the settings
    if (clickedTarget(e)) { walker?.cancel(); playUi('click'); tryInteract(); return; }
    if (inputMode() === 'touch' || inputLocked || isRoomEditorActive()) return;
    if (walker?.go(e.clientX, e.clientY, e.detail > 1)) { playUi('hover'); _yawGoal = null; }
  };
  // The hand over everything a click can use.
  let hoverAt = 0;
  canvas.addEventListener('mousemove', (e) => {
    const now = performance.now();
    if (press || now - hoverAt < 120 || inputMode() === 'touch') return;
    hoverAt = now;
    const t = !inputLocked && !isRoomEditorActive() && walker?.pick(e.clientX, e.clientY);
    canvas.classList.toggle('can-use', !!t && t.kind !== 'floor');
  });
  walker?.dispose();
  walker = createWalkTo({
    wayfinder: way3, canvas, scene: () => scene, camera: () => camera, player: () => player,
    floor: () => currentFloor, baseY: () => floorBaseY(currentFloor),
    people: () => npcMeshes.filter((m) => m !== player && m.visible && m.userData.npc && !m.userData.rigPending && (m.userData.floor || 1) === currentFloor),
    things: usableThings, walls: () => _filteredCameraWalls().filter((w) => w.visible),
    elevator: () => elevatorRef?.callButtonPos || null, canSee, calm: reducedMotion, arrive: arriveAt, say: showHintToast,
  });
  // A plain click on the person or thing the prompt is about works like the talk key.
  const clickedTarget = (e) => {
    const t = interactionTarget;
    if (!t?.position || inputLocked || isRoomEditorActive()) return false;
    const r = canvas.getBoundingClientRect();
    const at = (dy) => {
      const v = t.getWorldPosition(new THREE.Vector3());
      v.y += dy;
      v.project(camera);
      return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height };
    };
    const feet = at(0), head = at(1.8), tall = Math.abs(feet.y - head.y);
    return Math.abs(e.clientX - feet.x) < tall * 0.35 && e.clientY > head.y - 10 && e.clientY < feet.y + 10;
  };
  // Listen on window so a drag that leaves the canvas still releases
  // properly. preventDefault on mousedown blocks the autoscroll cursor.
  window.addEventListener('mousedown', mouseDownListener);
  window.addEventListener('mousemove', mouseMoveListener);
  window.addEventListener('mouseup', mouseUpListener);
  // Also release if pointer leaves the document (some browsers
  // suppress mouseup over chrome).
  blurListener = () => {
    endLook();
    for (const k in keys) keys[k] = false;   // the key-up went to another window
    cameraTouches.clear();
    isPinching = false;
  };
  window.addEventListener('blur', blurListener);

  // Touch swipe → look around (mobile analog of middle-mouse drag).
  // Listeners attached to the WebGL canvas only, so touches on the
  // joystick / action buttons / modals (separate DOM elements over
  // the canvas) don't trigger camera-look. Multi-touch supported:
  // each touch identifier tracked independently so the joystick
  // touch on the left half doesn't block a swipe on the right half.
  //
  // Two-finger pinch on the canvas → zoom (cameraDist). While
  // pinching, the per-touch yaw/pitch deltas are suppressed so the
  // camera doesn't spin from the fingers' arcing motion.
  const TOUCH_YAW_RATE   = 0.0038;   // 100 px turns 22 degrees
  const TOUCH_PITCH_RATE = 0.0024;
  let tapAt = 0, tapX = 0, tapY = 0, tapFrom = null;   // two quick taps on the picture reset the view
  let isPinching = false;
  let pinchInitialDist = 0;
  let pinchInitialCamDist = 0;
  const _twoTouchDistance = () => {
    if (cameraTouches.size < 2) return 0;
    const it = cameraTouches.values();
    const a = it.next().value, b = it.next().value;
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  cameraTouchStartListener = (e) => {
    if (inputLocked) return;
    for (const t of e.changedTouches) {
      if (joyFrom(t)) continue;          // lower left: this thumb walks
      cameraTouches.set(t.identifier, { x: t.clientX, y: t.clientY });
      tapFrom = cameraTouches.size === 1 ? { x: t.clientX, y: t.clientY, at: performance.now() } : null;
    }
    if (cameraTouches.size >= 2 && !isPinching) {
      isPinching = true;
      pinchInitialDist = _twoTouchDistance();
      pinchInitialCamDist = cameraDist;
    }
  };
  cameraTouchMoveListener = (e) => {
    if (inputLocked) return;
    // While the in-game editor is mid-drag, suppress camera-look /
    // pinch-zoom — the same finger that's dragging an object would
    // otherwise also spin the camera, making fine placement impossible.
    // We still update the stored positions so the camera doesn't snap
    // when the drag ends.
    const editorDragging = isRoomEditorDragging();
    joyMove(e);
    for (const t of e.changedTouches) {
      const prev = cameraTouches.get(t.identifier);
      if (!prev) continue;
      // Refresh stored position regardless of mode so that when the
      // user lifts back to a single finger the swipe doesn't snap.
      if (!isPinching && !editorDragging) {
        const dx = t.clientX - prev.x;
        const dy = t.clientY - prev.y;
        cameraYaw   -= dx * TOUCH_YAW_RATE * lookSpeed();
        cameraPitch += dy * TOUCH_PITCH_RATE * lookSpeed() * (lookInverted() ? -1 : 1);
        cameraPitch = Math.max(TOUCH_PITCH_MIN, Math.min(touchPitchMax(), cameraPitch));
        lastTouchLook = performance.now();
      }
      cameraTouches.set(t.identifier, { x: t.clientX, y: t.clientY });
    }
    if (isPinching && !editorDragging && cameraTouches.size >= 2 && pinchInitialDist > 0) {
      const cur = _twoTouchDistance();
      if (cur > 0) {
        // Spread fingers → cur > initial → scale < 1 → zoom in (smaller dist).
        // Pinch fingers in → cur < initial → scale > 1 → zoom out.
        const scale = pinchInitialDist / cur;
        let next = pinchInitialCamDist * scale;
        if (next < CAM_DIST_MIN) next = CAM_DIST_MIN;
        if (next > TOUCH_DIST_MAX) next = TOUCH_DIST_MAX;
        cameraDist = next;
      }
    }
    e.preventDefault();    // prevent the browser's pull-to-refresh / swipe gestures
  };
  cameraTouchEndListener = (e) => {
    joyEnd(e);
    for (const t of e.changedTouches) {
      if (!cameraTouches.delete(t.identifier) || !tapFrom || e.type === 'touchcancel' || isRoomEditorActive()) continue;
      const now = performance.now(), quick = now - tapFrom.at < 250 && Math.hypot(t.clientX - tapFrom.x, t.clientY - tapFrom.y) < 12;
      if (quick && now - tapAt < 350 && Math.hypot(t.clientX - tapX, t.clientY - tapY) < 40) { resetCameraView(); tapAt = 0; }
      else { tapAt = quick ? now : 0; tapX = t.clientX; tapY = t.clientY; }
    }
    if (cameraTouches.size < 2 && isPinching) {
      isPinching = false;
    }
  };
  renderer.domElement.addEventListener('touchstart', cameraTouchStartListener, { passive: true });
  renderer.domElement.addEventListener('touchmove', cameraTouchMoveListener, { passive: false });
  renderer.domElement.addEventListener('touchend', cameraTouchEndListener);
  renderer.domElement.addEventListener('touchcancel', cameraTouchEndListener);
  // A swipe that starts on the "tap Talk" pill turns the view as well; a tap still talks.
  promptEl.addEventListener('touchstart', cameraTouchStartListener, { passive: true });
  promptEl.addEventListener('touchmove', cameraTouchMoveListener, { passive: false });
  promptEl.addEventListener('touchend', cameraTouchEndListener);
  promptEl.addEventListener('touchcancel', cameraTouchEndListener);
  // Suppress the browser's native drag-image preview when the user
  // press-and-drags on the canvas. Without this Chrome/Firefox capture
  // the canvas pixels as a translucent ghost and follow the mouse —
  // looks like the "whole picture" is being dragged. Especially
  // visible while using the in-game editor's free-drag.
  renderer.domElement.addEventListener('dragstart', (e) => e.preventDefault());
  renderer.domElement.draggable = false;
  renderer.domElement.style.userSelect = 'none';
  renderer.domElement.style.webkitUserSelect = 'none';
  renderer.domElement.style.webkitUserDrag = 'none';

  const j = document.getElementById('play-joystick');
  const t = document.getElementById('play-joystick-thumb');
  let active = false, baseX = 0, baseY = 0;
  // Only when there is something to reset (tickView); two quick taps do the same.
  if (!document.getElementById('play-reset-view')) {
    const rv = document.createElement('button');
    rv.type = 'button'; rv.id = 'play-reset-view'; rv.className = 'play-reset-view'; rv.hidden = true;
    rv.innerHTML = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 3.5v4.2h4.2"/></svg><span>Reset view</span>';
    rv.addEventListener('click', () => { playUi('click'); resetCameraView(); });
    j.after(rv);
  }
  viewResetListener = resetCameraView;
  window.addEventListener('ccq-reset-view', viewResetListener);
  // The finger that started on the joystick. Follow only that one: with a
  // second finger on the jump button, e.touches[0] may be the jump finger.
  let joyTouchId = null;
  const max = 50;
  const onStart = (e) => {
    if (inputLocked) return;
    if (active) return;              // already steered by another finger
    active = true;
    joyTouchId = e.changedTouches ? e.changedTouches[0].identifier : null;
    const rect = j.getBoundingClientRect();
    baseX = rect.left + rect.width / 2; baseY = rect.top + rect.height / 2;
    onMove(e);
  };
  // The circle comes to the thumb: a touch on the picture in the lower left
  // starts it right there, so a thumb that misses the circle still walks.
  joyFrom = (touch) => {
    if (active || inputLocked || isRoomEditorActive() || !j.offsetWidth) return false;
    const v = renderer.domElement.getBoundingClientRect(), x = touch.clientX - v.left, y = touch.clientY - v.top;
    if (x > v.width * 0.36 || y < v.height * (v.width > v.height ? 0.4 : 0.55)) return false;
    const r = j.getBoundingClientRect();
    active = true; joyTouchId = touch.identifier;
    baseX = Math.max(v.left + 40, touch.clientX); baseY = Math.min(v.bottom - 40, touch.clientY);
    j.style.transform = `translate(${baseX - r.left - r.width / 2}px, ${baseY - r.top - r.height / 2}px)`;
    return true;
  };
  const onMove = (e) => {
    if (!active) return;
    const tt = e.touches
      ? Array.from(e.touches).find(x => x.identifier === joyTouchId)
      : e;
    if (!tt) return;
    let dx = tt.clientX - baseX, dy = tt.clientY - baseY;
    const dist = Math.hypot(dx, dy);
    if (dist > max) { dx = (dx / dist) * max; dy = (dy / dist) * max; }
    t.style.transform = `translate(${dx}px, ${dy}px)`;
    const push = dist / max > 0.12;      // a resting thumb does not walk
    touchVec.x = push ? dx / max : 0; touchVec.y = push ? dy / max : 0;
    j.classList.toggle('running', push && playerRunning());
  };
  const onEnd = (e) => {
    // Only the joystick's own finger lifting stops the movement.
    if (e && e.changedTouches && joyTouchId !== null &&
        !Array.from(e.changedTouches).some(x => x.identifier === joyTouchId)) return;
    active = false; joyTouchId = null; touchVec.x = 0; touchVec.y = 0;
    t.style.transform = 'translate(0,0)';
    j.style.transform = ''; j.classList.remove('running');
  };
  joyMove = onMove; joyEnd = (e) => { if (active) onEnd(e); };
  j.addEventListener('touchstart', onStart, { passive: true });
  j.addEventListener('touchmove', onMove, { passive: true });
  j.addEventListener('touchend', onEnd);
  j.addEventListener('touchcancel', onEnd);

  document.getElementById('play-prompt').addEventListener('click', () => { playUi('click'); tryInteract(); });
  document.getElementById('play-back-btn').addEventListener('click', () => {
    playUi('cancel');
    window.App.navigate('dashboard');
  });
  document.getElementById('play-interact-btn').addEventListener('click', () => { playUi('click'); tryInteract(); });
  // Jump on touchstart: phones send no "click" while another finger is down
  // (holding the joystick), so a click-only button could not jump while
  // walking or running. preventDefault stops the follow-up click firing twice.
  const jumpBtn = document.getElementById('play-jump-btn');
  jumpBtn?.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (!inputLocked) jumpRequested = true;
  }, { passive: false });
  jumpBtn?.addEventListener('click', () => {
    if (!inputLocked) jumpRequested = true;
  });
  // Tap inside dialogue panel: if typewriter is running, fast-forward to end.
  if (dialogueEl) {
    dialogueEl.addEventListener('click', (e) => {
      if (currentTypewriter && !e.target.closest('button')) {
        currentTypewriter.cancel();
        currentTypewriter = null;
      }
    });
  }

  resizeListener = () => resize();
  window.addEventListener('resize', resizeListener);

  wireElevatorModal();
  updateBadgeHud();

  trackInput();
  const words = () => {
    const help = document.querySelector('.play-view .play-help');
    if (help) help.textContent = helpWords();
    showPrompt();
    paintIntroKeys();
  };
  unsubControls = onControlsChange(words);
  words();
}

function npcPrompt(npc) {
  const scenePrompt = window.STORY_SCENES?.[pendingSceneFor(npc)]?.promptLabel;
  const storyPrompt = storyLinesFor(npc.id)?.promptLabel;
  const own = (typeof scenePrompt === 'string' && scenePrompt)
    || (typeof storyPrompt === 'string' && storyPrompt)
    || `Talk to ${firstName(npc.name)}`;
  return /press E/i.test(own) ? own : `${own.replace(/^Talk — /, '')}: press E`;
}
// The person or thing the line was about is out of reach (a lift ride, the ending).
function dropPrompt() {
  interactionTarget = null;
  promptEl?.classList.remove('visible');
  document.getElementById('play-interact-btn')?.classList.remove('visible');
}

// The strip with the keys: one minute of play in all, then it goes (Settings has the keys).
const HELP_DONE = 'ccq_keys_help_done';
let _helpSeconds = 0;
function tickHelp() {
  const help = document.querySelector('.play-view .play-help:not(.done)');
  if (!help || inputMode() === 'touch') return;
  let done = false;
  try { done = localStorage.getItem(HELP_DONE) === '1'; } catch {}
  if (!done && ++_helpSeconds < 60) return;
  help.classList.add('done');
  try { localStorage.setItem(HELP_DONE, '1'); } catch {}
}

// The line under the player: "Talk to Linda: press E", or "tap Talk" on touch.
let _promptRaw = '';
function showPrompt(raw = _promptRaw) {
  _promptRaw = raw;
  if (!promptEl) return;
  const t = promptWords(raw);
  if (promptEl.textContent === t) return;
  promptEl.textContent = t;
  if (t && promptEl.classList.contains('visible')) announceGuide(t);
}

// ─── Dialogue & intro ────────────────────────────────────────────────────────
// The opening film (cinematic/intro.js) runs over the office while it loads, then in it.
function filmStageApi() {
  return {
    ...finaleStage(),
    station: (ch) => stations?.list.find((s) => s.ch === ch),
    garden: () => garden,
    draw: () => (postfx ? postfx.render() : renderer?.render(scene, camera)),
    // Where the game's own camera stands behind the player, and the point it looks at.
    followPose: () => {
      const p = camera.position.clone(), q = camera.quaternion.clone();
      cameraYaw = player.rotation.y; cameraPitch = 0; cameraDist = _camSmoothDist = 6.5;
      followCamera(Infinity);
      const pose = { p: camera.position.clone(), l: new THREE.Vector3(player.position.x, player.position.y + 1.0, player.position.z) };
      camera.position.copy(p); camera.quaternion.copy(q);
      return pose;
    },
    settle: () => { if (!player) return; cameraYaw = player.rotation.y; cameraPitch = 0; followCamera(Infinity); lastZoneIdx = -1; },
  };
}
// The button of the first card.
const introButton = () => document.querySelector('#play-intro-overlay .intro-btn');
function showIntro() {
  const seen = localStorage.getItem('ccq_play_intro_seen') === '1';
  if (seen) return;
  const overlay = document.getElementById('play-intro-overlay');
  const card = overlay?.querySelector('.intro-card');
  if (!card) return;
  const playerName = getProgress()?.playerName || 'New Hire';
  // How it began is the opening film; this card is how to play.
  card.innerHTML = `
    <div data-intro-play>
    <div class="intro-eyebrow">DAY 1 AT KEDASH CORP</div>
    <h2 id="intro-title">Welcome, <span class="intro-name"></span>.</h2>
    <p>The job is to learn to work with Claude Code. Each colleague teaches you one short lesson, then sends you to the next.</p>
    <p data-keys></p>
    <p><strong>Start with Linda</strong>, straight ahead of you. The arrow at the top of the screen always points to the next person.</p>
    <p class="intro-need">Lessons and quizzes work on any device. The hands-on tests need a computer with Claude Code.
      <button type="button" class="link-btn" data-about hidden>About and what you need</button></p>
    <button class="btn-primary intro-btn">Let's go</button>
    </div>`;
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-labelledby', 'intro-title');
  card.querySelector('.intro-name').textContent = playerName;
  const about = card.querySelector('[data-about]');
  about.hidden = typeof window.App?.showAbout !== 'function';
  about.onclick = () => window.App.showAbout();
  paintIntroKeys();
  overlay.classList.add('visible');
  inputLocked = true;
  const go = card.querySelector('[data-intro-play] .intro-btn');
  go.onclick = () => {
    overlay.classList.remove('visible');
    inputLocked = false;
    localStorage.setItem('ccq_play_intro_seen', '1');
  };
  go.focus({ preventScroll: true });
}

// How to walk and talk, for the input this player is using.
function paintIntroKeys() {
  const p = document.querySelector('#play-intro-overlay [data-keys]');
  if (!p) return;
  p.innerHTML = inputMode() === 'touch'
    ? 'Walk with the circle on the left; push it to the edge to <strong>run</strong>. Swipe to look around. Next to a colleague, tap <strong>Talk</strong>.'
    : `Walk with the <strong>arrow keys</strong> or <strong>${['forward', 'left', 'back', 'right'].map(keyLabel).map(escapeHtml).join(' ')}</strong>. Drag the mouse to look around. Next to a colleague, press <strong>${escapeHtml(keyLabel('talk'))}</strong> or <strong>Enter</strong> to talk. <strong>Mouse only?</strong> Click the floor to walk there, or click a colleague. You can change the keys under ${window.Icons.svg('gear')}<span class="sr-only">Settings</span>.`;
}

// After a lesson or a passed test, the NPC who taught it speaks again in their
// own dialogue card and says where to go next. Triggered by a sessionStorage
// entry from ui/lesson.js / ui/test.js, when the in-world lesson window closes
// or when the play view starts. Waits its turn behind a promotion ceremony,
// the intro, or anything else that has the player's input locked.
let _handoffTimer = null;
function queueNpcHandoff(delay = 350) {
  clearTimeout(_handoffTimer);
  if (!sessionStorage.getItem('ccq_next_stop')) return;
  _handoffTimer = setTimeout(() => {
    if (!scene || !player) return;   // left the play view
    if (inputLocked || _promotionHeld || ceremony?.isActive?.() || isRoomEditorActive() || document.querySelector('.play-promotion-toast')) { queueNpcHandoff(500); return; }
    if (checkLevelUp()) { queueNpcHandoff(500); return; }   // a new title first
    let pending = null;
    try { pending = JSON.parse(sessionStorage.getItem('ccq_next_stop')); } catch {}
    sessionStorage.removeItem('ccq_next_stop');
    const viaProp = !!pending?.lessonId && pending.lessonId === _viaProp;
    _viaProp = null;
    const npc = pending && npcForStep(pending);
    if (viaProp) {
      // Nobody taught this one in person, so nobody walks up to say goodbye.
      const next = getObjectiveRef(), who = next && _stepDeliverer(next);
      if (next) showHintToast(`✅ Lesson done. Next: “${_stepTitle(next)}”${next.kind === 'test' ? ' (chapter test)' : ''}${who ? `, with ${who.name}` : ''}.`);
      faceNextStop();
    } else if (npc) openHandoffDialogue(npc);
    else if (pending) {
      // The final chapter has no teacher to say it.
      const next = getObjectiveRef();
      showHintToast(next ? `🛠 Well done. Next at this bench: “${next.kind === 'test' ? 'plan and try your first product' : _stepTitle(next)}”.`
        : '🎉 That was the last chapter. Marcus is waiting for you in the IT room on this floor.');
    }
  }, delay);
}

// ─── Lesson props (world/lessonRegistry.js) ──────────────────────────────────
// Why a prop can't be used yet, or '' when it can. A prop with `channel` stands in
// its teacher's room and may give the lesson when it is the player's next step;
// the others only show a lesson again that its teacher has given.
let _viaProp = null;   // the lesson that was opened at a prop, not by a teacher
function propLock(chapterId) {
  const cfg = LESSON_DELIVERY[chapterId];
  if (!cfg?.lessonId || isLessonDone(cfg.lessonId)) return '';
  if (computeAheadGate({ id: chapterId, kind: 'lesson', chapterId, lessonId: cfg.lessonId })) {
    const prev = window.Progress.gateChapterOf(window.CURRICULUM[indexForChapterId(chapterId)]);
    if (prev && !window.Progress.isChapterTestPassed(getProgress(), prev)) return `you pass “${prev.title}” (chapter ${indexForChapterId(prev.id) + 1})`;
    return 'you finish the step before it';
  }
  if (cfg.channel) return '';
  return `${firstName(npcForStep({ lessonId: cfg.lessonId })?.name || 'the teacher')} has taught you “${_stepTitle({ kind: 'lesson', chapterId, lessonId: cfg.lessonId })}”`;
}

function propPrompt(chapterId, usual) {
  const why = propLock(chapterId), cfg = LESSON_DELIVERY[chapterId];
  if (why) return `Locked until ${why}`;
  const ref = getObjectiveRef();
  if (ref?.lessonId !== cfg.lessonId) return usual();
  return `${firstName(npcForStep(ref)?.name || 'The teacher')}'s lesson, ${cfg.where}: press E`;
}

function openPropLockedCard(chapterId, why) {
  inputLocked = true;
  const ref = getObjectiveRef(), who = ref && _stepDeliverer(ref), d = dialogueEl;
  d.innerHTML = `
    <div class="dlg-card">
      <button class="dlg-close" aria-label="Close">×</button>
      <div class="dlg-header">
        <div class="dlg-portrait">${window.Icons.svg('lock')}</div>
        <div class="dlg-who"><div class="dlg-name">Not open yet</div><div class="dlg-role">${escapeHtml(LESSON_DELIVERY[chapterId].where)}</div></div>
      </div>
      <div class="dlg-status dlg-gate">↪ One step at a time. Let's keep the lessons in order.</div>
      <div class="dlg-body">This opens when ${escapeHtml(why)}.${ref && !why.includes(_stepTitle(ref)) ? ` Your next step: ${ref.kind === 'test' ? 'the chapter test for ' : ''}“${escapeHtml(_stepTitle(ref))}”${who ? `, with ${escapeHtml(who.name)}` : ''}.` : ''}</div>
      <div class="dlg-next">Follow the gold arrow at the top. It leads you there.</div>
      <div class="dlg-actions"><button class="btn-primary dlg-cancel">Got it →</button></div>
    </div>`;
  d.classList.add('visible');
  playUi('confirm');
  d.querySelectorAll('.dlg-cancel, .dlg-close').forEach((b) => { b.onclick = () => { playUi('cancel'); closeDialogue(); }; });
}

// The prop of the current lesson, if it is a channel and nearer than the teacher.
// It holds its choice until the other one is 3 m nearer, so the arrow never flickers.
let _propGoal = '';
function nearerProp(ref, teacher) {
  const cfg = ref.kind === 'lesson' && LESSON_DELIVERY[ref.chapterId];
  if (!cfg?.channel || cfg.lessonId !== ref.lessonId || cfg.objectLocation.floor !== currentFloor) { _propGoal = ''; return null; }
  const it = (interactObjects || []).find(o => o?.group?.userData?._interactableChapterId === ref.chapterId)?.interactable;
  if (!it) return null;
  const far = (x, z) => Math.hypot(player.position.x - x, player.position.z - z);
  const lead = teacher ? far(teacher.position.x, teacher.position.z) - far(it.position[0], it.position[1]) : 1;
  const on = _propGoal === ref.lessonId ? lead > -3 : lead > 0;
  _propGoal = on ? ref.lessonId : '';
  return on ? { x: it.position[0], z: it.position[1], floor: currentFloor, found: true, id: `prop-${ref.chapterId}`, where: cfg.where } : null;
}

// The NPC who delivers a lesson or test: the spawned one if there is one (it
// carries the editor's name overrides), else the roster / generated definition.
function npcForStep({ lessonId, testId }) {
  const hit = (n) => !!n && ((lessonId && n.lessonId === lessonId) || (testId && n.testId === testId));
  const mesh = npcMeshes.find(m => hit(m.userData?.npc));
  if (mesh) return mesh.userData.npc;
  const named = NPCS.find(hit);
  if (named) return named;
  const curriculum = window.CURRICULUM || [];
  for (let i = 0; i < curriculum.length; i++) {
    const ch = curriculum[i];
    if (!ch || HAND_BUILT_CHAPTER_IDS.has(ch.id) || ch.capstone) continue;
    const npc = generateChapterNPCs(i).find(hit);
    if (npc) return npc;
  }
  return null;
}

// What the NPC says. The hand-written cast have their own directions; the
// generated ones (and every assessor) name the player's actual next step.
function handoffLine(npc) {
  const named = NPCS.some(n => n.id === npc.id);
  if (named && npc.kind === 'lesson') return npc.nextHint;
  const [opener, leadIn] = named ? [npc.nextHint, 'Next, '] : handoffWords(npc);
  const ref = (_isSide(npc.chapterId) && getSideRef()) || getObjectiveRef();
  const who = ref && _stepDeliverer(ref);
  // Nothing left to do: the finale starts with Marcus.
  if (!who) return pendingSceneFor({ id: 'marcus' }) ? `${opener} Marcus is waiting for you in the IT room on floor 1.` : opener;
  const floor = ref.chapterId === CAPSTONE_ID ? 1 : (floorForChapterId(ref.chapterId) || 1);
  const lift = floor !== currentFloor ? `take the elevator to floor ${floor} and ` : '';
  const go = `${lift}${who.isDevice ? 'check out' : 'go and see'} ${who.name}`;
  const where = npc.id !== 'sarah' && ref.chapterId !== npc.chapterId ? chapterPlace(ref.chapterId) : '';
  const why = ref.kind === 'test' ? 'for the chapter test' : `for "${_stepTitle(ref)}"`;
  return `${opener} ${leadIn}${go}${where} ${why}.${storyNudge(npc)}`;
}

// [praise, lead-in] for a generated teacher (STORY_HANDOFFS in data/story_lines.js),
// by place in play order: always the same for one person, never the same twice on
// one floor.
function handoffWords(npc) {
  const own = storyLinesFor(npc.id)?.handoff;
  if (own) return own;
  const chapters = window.CURRICULUM || [];
  const isTest = npc.kind === 'test';
  const pool = window.STORY_HANDOFFS?.[isTest ? 'test' : 'lesson'];
  if (!pool?.length) return [isTest ? 'That\'s a pass. Well earned.' : 'Nicely done, you\'ve got it.', 'Next, '];
  // People with words of their own don't use one up: the pool is as long as the
  // fullest floor, so nothing comes back on the same floor.
  const n = isTest ? chapters.findIndex((c) => c.id === npc.chapterId)
    : chapters.flatMap((c) => c.lessons).filter((l) => l.id === npc.lessonId || (!NPCS.some((x) => x.lessonId === l.id) && !storyLinesFor(`auto-${l.id}`)?.handoff)).findIndex((l) => l.id === npc.lessonId);
  return pool[Math.max(0, n) % pool.length];
}

// Story scenes open the later chapters' lines and wait at one character. The
// compass only knows lessons, so the hand-off mentions who is waiting (a player
// who never went back to Ines stayed on tier 2 for the rest of the game).
function storyNudge(npc) {
  if (npc.kind !== 'test') return '';
  if (pendingSceneFor({ id: 'ines' }) === 'twist1') return ' But first, drop by the lobby on floor 1: Ines, the kid, has been asking for you.';
  if (pendingSceneFor({ id: 'auto-ch10-l01' }) === 'twist2') return ' But first, Dr. Engelhardt, by the CH12 sign, wants a word with you.';
  const beat = storyBeats()[0];
  if (beat) return ` But first: ${beat.call}.`;
  const side = npc.chapterId === 'ch15' && getSideRef();
  if (side) return ` And if you like: chapter ${indexForChapterId(side.chapterId) + 1}, by the next sign, is optional. It is about a computer that is always on.`;
  return '';
}

// Where a chapter's room is, in words, for the walk from one chapter to the next.
function chapterPlace(chId) {
  if (chId === CAPSTONE_ID) return '';
  const idx = indexForChapterId(chId);
  if (idx === 1) return ' in the Knowledge Library';
  if (idx === 2) return ' in the File Workshop, back through the library door,';
  if (idx === 3) return ` in the ${ZONE_THEMES[3]?.title || 'next room'}, through the doorway at the other end of the red carpet,`;
  return idx > 3 ? ` by the CH${String(idx + 1).padStart(2, '0')} sign` : '';
}

function openHandoffDialogue(npc) {
  inputLocked = true;
  const d = dialogueEl;
  d.innerHTML = `
    <div class="dlg-card">
      <button class="dlg-close" aria-label="Close">×</button>
      <div class="dlg-header">
        <div class="dlg-portrait">${window.Icons.svg('person')}</div>
        <div class="dlg-who">
          <div class="dlg-name">${npc.name}</div>
          <div class="dlg-role">${npc.role}</div>
        </div>
      </div>
      <div class="dlg-body" data-typewriter></div>
      <div class="dlg-actions"><button class="btn-primary dlg-cancel">Thanks, I'm on my way →</button></div>
    </div>
  `;
  d.classList.add('visible');
  const mesh = npcMeshes.find(m => m.userData?.npc?.id === npc.id);
  applyPortraitImage(d.querySelector('.dlg-portrait'), mesh, npc.id, portraitFileFor(npc, mesh));
  playUi('confirm');
  const line = handoffLine(npc);
  _currentVoiceProfile = voiceProfileFor(npc);
  const teller = mesh && (mesh.userData.floor || 1) === currentFloor ? mesh : null;
  stage?.speak(teller);
  dlgCam?.focus(teller);
  startTypewriter(d.querySelector('[data-typewriter]'), line, blipPitchForNpc(npc.id));
  if (mesh?.userData?.face && mesh.userData.faceKind === 'flat') {
    talkPulse(mesh.userData.face, true, Math.min(8000, line.length * 22));
  }
  d.querySelectorAll('.dlg-cancel, .dlg-close').forEach((b) => {
    b.onclick = () => { playUi('cancel'); closeDialogue(); };
  });
  _faceNext = true;   // however this card is closed: closeDialogue()
}

// After a hand-off the camera turns to the way the compass points, once the
// conversation's own camera is home again. Turning it by hand stops it.
let _faceNext = false, _yawGoal = null;
function faceNextStop() {
  _yawGoal = null;
  if (!player || currentFloor === FLOOR_M_INDEX) return;
  const ref = getObjectiveRef(), tgt = ref ? resolveObjectiveTarget(ref) : storyObjective();
  if (!tgt) return;
  let to = tgt.floor === currentFloor ? (tgt.found ? tgt : null) : elevatorRef?.callButtonPos;
  if (!to) return;
  const a = way.aim(player.position, { x: to.x, z: to.z, reach: tgt.floor === currentFloor ? 1.2 : 0.9, id: tgt.floor === currentFloor ? tgt.id || 'spot' : 'elevator' }, currentFloor, performance.now());
  if (Math.hypot(a.x - player.position.x, a.z - player.position.z) > 0.3) _yawGoal = { yaw: Math.atan2(a.x - player.position.x, a.z - player.position.z), t: 0 };
}
function tickYawGoal(dt) {
  if (!_yawGoal) return;
  if (reducedMotion() && !viewReset) { _yawGoal = null; return; }   // no swing: the arrow at the top shows the way
  if (mouseLook || cameraTouches.size || held(keys, 'turnLeft') || held(keys, 'turnRight') || (_yawGoal.t += dt) > 3) { _yawGoal = null; return; }
  if (dlgCam?.busy) return;
  const d = Math.atan2(Math.sin(_yawGoal.yaw - cameraYaw), Math.cos(_yawGoal.yaw - cameraYaw));
  cameraYaw += reducedMotion() ? d : d * (1 - Math.exp(-dt * 6));
  if (Math.abs(d) < 0.05) _yawGoal = null;
}

const ELEVATOR_TARGET = { __elevator: true };

function tryInteract() {
  if (!interactionTarget || inputLocked) return;
  // Editor mode allows movement + camera control but should never
  // open NPC dialogues or door / elevator UIs — they'd interrupt
  // the editing flow and leak state changes into the saved layout.
  if (isRoomEditorActive()) return;
  if (interactionTarget === ELEVATOR_TARGET) {
    openElevatorModal();
    return;
  }
  // Object interactable takes precedence (it's set explicitly when the
  // proximity loop picks an interactable as nearer than any NPC).
  const inter = interactionTarget.userData?._interactable;
  if (inter) {
    try { inter.onInteract?.(); } catch (e) { console.warn('interactable onInteract failed', e); }
    return;
  }
  const npc = interactionTarget.userData.npc;
  openDialogue(npc);
}

// ─── "You're ahead of yourself" gating ───────────────────────────────────────
// When the player approaches an NPC/assessor whose lesson or test sits AFTER
// their current objective in the lesson order (and they haven't done it yet),
// the NPC defers and points them back to the right instructor first — keeping
// the curriculum order intact narratively, in sync with the objective compass.
function _stepIndexOf(kind, lessonId, testId) {
  const curriculum = window.CURRICULUM || [];
  let idx = 0;
  for (const ch of curriculum) {
    for (const l of (ch.lessons || [])) {
      if (kind === 'lesson' && lessonId === l.id) return idx;
      idx++;
    }
    if (ch.practicalTest) {
      if (kind === 'test' && testId === ch.practicalTest.id) return idx;
      idx++;
    }
  }
  return -1;
}

// Is the step right after this colleague's still to do? If not, "go and see Raj"
// is old news: years later, with every chapter done, people still said it.
function _nextStepOpen(npc) {
  const steps = (window.CURRICULUM || []).flatMap(c => [
    ...(c.lessons || []).map(l => ({ id: l.id, done: () => isLessonDone(l.id) })),
    ...(c.practicalTest ? [{ id: c.practicalTest.id, done: () => isTestDone(c.practicalTest.id) }] : []),
  ]);
  const i = steps.findIndex(s => s.id === (npc.kind === 'test' ? npc.testId : npc.lessonId));
  return i >= 0 && i + 1 < steps.length && !steps[i + 1].done();
}

function _stepTitle(ref) {
  const ch = window.CURRICULUM?.find(c => c.id === ref.chapterId);
  if (!ch) return '';
  if (ref.kind === 'test') return ch.title;
  return (ch.lessons?.find(x => x.id === ref.lessonId)?.title) || '';
}

// Friendly name of whoever delivers the objective step. Prefers the spawned
// mesh (carries editor name overrides), falls back to the roster / generated
// def so it resolves even when that NPC's floor isn't loaded, finally the
// delivery-device label. Returns { name, isDevice } or null.
function _stepDeliverer(ref) {
  if (ref.chapterId === CAPSTONE_ID) return { name: 'the Product Lab bench in the lobby', isDevice: true };
  for (const m of npcMeshes) {
    const n = m.userData?.npc;
    if (!n) continue;
    if ((ref.kind === 'lesson' && n.lessonId === ref.lessonId)
     || (ref.kind === 'test'   && n.testId   === ref.testId)) {
      return { name: firstName(n.name), isDevice: false };
    }
  }
  const matchDef = (n) =>
    (ref.kind === 'lesson' && n.lessonId === ref.lessonId)
 || (ref.kind === 'test'   && n.testId   === ref.testId);
  for (const n of NPCS) {
    if (matchDef(n)) {
      const ov = window.NPC_OVERRIDES?.[n.id];
      return { name: firstName(ov?.name || n.name), isDevice: false };
    }
  }
  const curriculum = window.CURRICULUM || [];
  for (let i = 0; i < curriculum.length; i++) {
    const ch = curriculum[i];
    if (!ch || ch.id !== ref.chapterId || HAND_BUILT_CHAPTER_IDS.has(ch.id) || ch.capstone) continue;
    const n = generateChapterNPCs(i).find(matchDef);
    if (n) {
      const ov = window.NPC_OVERRIDES?.[n.id];
      return { name: firstName(ov?.name || n.name), isDevice: false };
    }
  }
  if (ref.kind === 'lesson') {
    const cfg = LESSON_DELIVERY[ref.chapterId];
    if (cfg && cfg.delivery && cfg.delivery !== 'npc' && cfg.lessonId === ref.lessonId) {
      const labels = {
        computer: 'the lobby computer', book: 'the handbook',
        whiteboard: 'the whiteboard', server: 'the server rack',
        display: 'the demo screen', phone: 'the desk phone',
        modelConsole: 'the model console', dispatchBoard: 'the dispatch board',
        permissionsPanel: 'the permissions panel',
      };
      return { name: labels[cfg.delivery] || ('the ' + cfg.delivery), isDevice: true };
    }
  }
  return null;
}

// If `npc` is ahead of the current objective, returns redirect copy; else null.
// "Go talk to X first" lines: 700 variants, none recorded. They stay silent rather
// than fall back to the browser's own voice.
const _gateLines = new Set();
function computeAheadGate(npc) {
  if (!npc || npc.kind === 'flavor') return null;
  // The optional chapter is in order within itself, once it is open.
  const ref = (_isSide(npc.chapterId) && window.Progress.isChapterUnlocked(getProgress(), npc.chapterId) && getSideRef()) || getObjectiveRef();
  if (!ref) return null; // everything done
  const myIdx  = _stepIndexOf(npc.kind, npc.lessonId, npc.testId);
  const objIdx = _stepIndexOf(ref.kind, ref.lessonId, ref.testId);
  if (myIdx < 0 || objIdx < 0 || myIdx <= objIdx) return null; // objective or behind

  const who = _stepDeliverer(ref);
  const whoName = who?.name || 'the right instructor';
  const goVerb = who?.isDevice ? 'check out' : 'go talk to';
  const goVerbCap = goVerb[0].toUpperCase() + goVerb.slice(1);
  // Titles are whole sentences ("This training has a shelf life"), so they are
  // always quoted, and the sentence around them never depends on their grammar.
  const quoted = (t) => `“${t.replace(/[“”"]/g, '’')}”`;
  const before = ref.kind === 'test' ? `the chapter test for ${quoted(_stepTitle(ref))}` : `the lesson ${quoted(_stepTitle(ref))}`;
  const mine = npc.kind === 'test'
    ? { name: 'My chapter test', later: 'I\'ll start you on my test' }
    : { name: `My lesson ${quoted(getLessonTitle(npc) || 'here')}`, later: 'I\'ll teach you mine' };

  const variants = [
    `Whoa, slow down! There's a step before this one: ${before}. ${goVerbCap} ${whoName} first, and ${mine.later} after that.`,
    `Hold on a second. First comes ${before}. ${goVerbCap} ${whoName}, then come back and ${mine.later}.`,
    `Eager, I like that! But ${mine.name[0].toLowerCase() + mine.name.slice(1)} comes after ${before}. ${goVerbCap} ${whoName} first, then ${mine.later}.`,
  ];
  let h = 0;
  const s = npc.id || '';
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  const text = variants[Math.abs(h) % variants.length];
  _gateLines.add(text);   // never spoken: no recording exists (owner, 2026-12-25)
  return { text, whoName };
}

// ─── Story dialogue overrides (Kedash Protocol, SYS-02) ──────────────────────
// data/story_lines.js declares tier-keyed override maps per NPC id. For each
// map, the highest tier key (T0, T1, …) <= the current story tier wins.
// Gate text (computeAheadGate) always beats story overrides — curriculum
// ordering stays authoritative.
function resolveByTier(map, tier) {
  if (!map) return null;
  let bestN = -1, bestVal = null;
  for (const key of Object.keys(map)) {
    const n = parseInt(String(key).slice(1), 10);
    if (Number.isFinite(n) && n <= tier && n > bestN) { bestN = n; bestVal = map[key]; }
  }
  return bestN >= 0 ? { key: `T${bestN}`, value: bestVal } : null;
}

function storyLinesFor(npcId) {
  const lines = (window.STORY_LINES && window.STORY_LINES[npcId]) || null;
  // Lines that talk about the optional chapter have another form without it.
  // So does somebody whose colleague said no to Maya.
  if (lines?.afterNo && Story.sceneSeen('finaleNo') && !Story.sceneSeen('finale')) return { ...lines, ...lines.afterNo };
  return lines?.withoutServer && !isTestDone('ch16-test') ? { ...lines, ...lines.withoutServer } : lines;
}

// ─── Story ambient lines (SYS-04 / COPY-05) ──────────────────────────────────
// Resolve one line from the act-gated six-line set (data/story_ambient.js)
// for an ambient-carrier slot. Slot 0 ALWAYS gets line 1 — the loop
// anchor Ines predicts in TWIST 1; other slots cycle lines 2-6.
function ambientLineForSlot(slot) {
  const SA = window.STORY_AMBIENT;
  if (!SA?.setForTier) return 'Busy week.';
  const set = SA.setForTier(storyEnded() ? 7 : Story.getTier());
  if (slot === 0) return set[0];
  return set[1 + ((slot - 1) % (set.length - 1))];
}

// ─── Story scenes (SYS-03 / TWIST1-01) ───────────────────────────────────────
// State-based trigger check: returns a scene id when talking to this NPC
// should play a scripted scene INSTEAD of the regular dialogue. Aborting
// the scene leaves the trigger true, so it re-offers on the next talk.
// Either ending: the ceremony ('finale'), or the player said no ('finaleNo').
const storyEnded = () => Story.sceneSeen('finale') || Story.sceneSeen('finaleNo');

// The short scene at the end of a chapter (STORY_BEATS in data/story_scenes.js).
// Only the one after the newest chapter waits: whoever walks past it, or loads an
// old save, never has a row of them to catch up on. "You're the seventh" is one
// of the big scenes, but Sarah comes up for it like for the others.
let _beats = [], _beatsAt = -1e9;
function storyBeats() {
  const now = performance.now();
  if (now - _beatsAt > 250 || now < _beatsAt) {
    _beatsAt = now;
    const p = getProgress(), cleared = (ch) => !!p && window.Progress.isTestCleared(p, `${ch}-test`);
    let last = -1;
    (window.CURRICULUM || []).forEach((c, i) => { if (!c.sideQuest && cleared(c.id)) last = i; });
    _beats = storyEnded() ? [] : (window.STORY_BEATS || []).filter(b => cleared(b.after)
      && (_isSide(b.after) ? !cleared(CAPSTONE_ID) : indexForChapterId(b.after) === last));
    if (Story.getTier() >= 4 && !storyEnded() && !Story.getFlag('postpass:auto-ch09-test:T4')) {
      _beats.unshift({ scene: 'seventh', after: 'ch09', npc: 'sarah', visit: true, call: 'Sarah has to tell you something' });
    }
  }
  return _beats.filter(b => !Story.sceneSeen(b.scene));
}

// Whoever comes to a chapter's room for such a scene. On floor 1 the colleague
// walks over and later goes home; upstairs it is a second figure of the same
// person ('visit-kenji'). They arrive and leave while the player is not close.
function syncVisitors() {
  if (!scene || !player || isSceneActive() || ceremony?.isActive()) return;
  const want = new Map(storyBeats().filter(b => b.visit).map(b => [b.npc, { b, floor: floorForChapterId(b.after) || 1 }]));
  const away = (m) => (m.userData.floor || 1) !== currentFloor || Math.hypot(m.position.x - player.position.x, m.position.z - player.position.z) > 7;
  for (const m of [...npcMeshes]) {
    const v = m.userData._visit;
    if (!v || !away(m)) continue;
    const w = want.get(v.id);
    if (w && w.b.scene === v.scene) continue;
    if (v.home) { m.position.set(v.home.x, m.position.y, v.home.z); m.rotation.y = v.home.ry; delete m.userData._visit; continue; }
    scene.remove(m);
    npcMeshes.splice(npcMeshes.indexOf(m), 1);
  }
  for (const [id, { b, floor }] of want) {
    if (!loadedFloors.has(floor) || npcMeshes.some(m => m.userData._visit?.scene === b.scene)) continue;
    const at = visitSpot(b.after, floor);
    if (!at) continue;
    if (floor === 1) {
      const m = _findNpcMesh(id);
      if (!m || m.userData._visit || !away(m)) continue;
      m.userData._visit = { id, scene: b.scene, home: { x: m.position.x, z: m.position.z, ry: m.rotation.y } };
      m.position.set(at.x, m.position.y, at.z); m.rotation.y = at.face;
    } else {
      const { name, role, portrait, look } = NPCS.find(n => n.id === id) || {};
      if (!name) continue;
      spawnNPC({ id: `visit-${id}`, floor, kind: 'flavor', pos: [at.x, at.z], face: at.face, name, role, portrait, look,
        intro: 'That was all I came for. Go on, they are waiting for you.', nextHint: '' });
      const m = _findNpcMesh(`visit-${id}`);
      if (m) m.userData._visit = { id, scene: b.scene };
    }
  }
}

// A free spot about three metres in front of the chapter's test lead.
function visitSpot(chId, floor) {
  const lead = npcMeshes.find(m => m.userData?.npc?.testId === `${chId}-test` && (m.userData.floor || 1) === floor);
  if (!lead) return null;
  const yaw = lead.rotation.y, lx = lead.position.x, lz = lead.position.z;
  const tx = lx + Math.sin(yaw) * 3.6, tz = lz + Math.cos(yaw) * 3.6;
  const solids = colliders.filter(c => (c.floor || 1) === floor);
  let best = null;
  for (let dx = -4; dx <= 4; dx += 0.5) for (let dz = -4; dz <= 4; dz += 0.5) {
    const x = tx + dx, z = tz + dz;
    if (solids.some(c => Math.hypot(Math.max(c.minX - x, 0, x - c.maxX), Math.max(c.minZ - z, 0, z - c.maxZ)) < 0.55)) continue;
    if (npcMeshes.some(m => (m.userData.floor || 1) === floor && Math.hypot(m.position.x - x, m.position.z - z) < 1.7)) continue;
    const score = Math.hypot(dx, dz) + (Math.hypot(x - player.position.x, z - player.position.z) < 1.2 ? 3 : 0);
    if (!best || score < best.score) best = { x, z, score, face: Math.atan2(lx - x, lz - z) };
  }
  return best;
}

function pendingSceneFor(npc) {
  if (!npc || !window.STORY_SCENES) return null;
  if (npc.id === 'ines' && !Story.sceneSeen('twist1')) {
    const progress = getProgress();
    if (window.Progress?.isTestCleared?.(progress, 'ch04-test')) return 'twist1';
    // Pre-twist1 micro-cutscene — plays once on the first early-tier talk
    // (i.e. ch04-test still ahead). After it, regular T0-T2 intros run.
    if (!Story.sceneSeen('inesAnticipates')) return 'inesAnticipates';
  }
  // TWIST 2 plays at Engelhardt (the ch10 lesson mentor, not the
  // assessor) once the model-spend audit is passed.
  if (npc.id === 'auto-ch10-l01' && !Story.sceneSeen('twist2')) {
    const progress = getProgress();
    if (window.Progress?.isTestCleared?.(progress, 'ch10-test')) return 'twist2';
  }
  // The scene at the end of a chapter, wherever its speaker stands.
  const beat = storyBeats().find(b => b.npc === npc.id.replace(/^visit-/, ''));
  if (beat) return beat.scene;
  // FINALE chain (§5): Marcus at the elevator once the capstone is
  // passed → lights the M button; Maya on floor M; the new arrival in
  // the post-finale lobby closes the loop.
  if (npc.id === 'marcus' && !Story.sceneSeen('marcusDoor')) {
    const progress = getProgress();
    // ch17 ("Plan and Try Your First Product") is now the capstone — the finale is
    // earned by shipping a real product, not by ch16's headless-deploy. (ch17
    // opens after ch15; chapter 16 is optional.)
    if (window.Progress?.isTestCleared?.(progress, 'ch17-test')) return 'marcusDoor';
  }
  // Until the ending has been seen: somebody who left in the middle of it can ask her again.
  if (npc.id === 'maya' && !Story.sceneSeen('finale')) {
    return Story.sceneSeen('finaleNo') ? 'mayaAgain' : 'mayaScene';
  }
  if (npc.id === 'newhire' && storyEnded() && !Story.sceneSeen('epilogueArrival')) {
    return 'epilogueArrival';
  }
  return null;
}

// `when` of a line: 'server', 'allPages', 'made:chNN-test', 'flag:<name>', '!' in front for not.
function storyHolds(when) {
  if (!when) return true;
  if (when.includes(' & ')) return when.split(' & ').every(storyHolds);
  if (when[0] === '!') return !storyHolds(when.slice(1));
  if (when === 'server') return isTestDone('ch16-test');
  if (when === 'allPages') return window.Progress.caseFileCount(getProgress()) >= window.Progress.CASE_FILE_TOTAL;
  if (when.startsWith('made:')) return !!window.Progress.isTestPassed(getProgress(), when.slice(5));
  if (when.startsWith('flag:')) return Story.getFlag(when.slice(5));
  if (when.startsWith('scene:')) return Story.sceneSeen(when.slice(6));
  return false;
}
// What the player built in chapter 17 (ui/test.js keeps the pick), or ''.
function productName() {
  const all = window.PRODUCT_TEMPLATES || [];
  const built = getProgress()?.productsBuilt || [];
  return (all.find(t => Story.getFlag(`product:${t.id}`)) || all.find(t => t.id === built[built.length - 1]))?.name || '';
}

// onDone: runs when the scene is over, finished or closed.
function startStoryScene(sceneId, npc, onDone) {
  let def = window.STORY_SCENES?.[sceneId];
  if (!def) return false;
  // Beats with `when` are said only if it is so (data/story_scenes.js).
  const product = productName();
  def = { ...def, beats: def.beats.filter(b => storyHolds(b.when)).map(b => (b.paper === '{product}'
    ? { ...b, paper: product && `MY PRODUCT\n${product}` } : b)) };
  const next = (id) => { if (!startStoryScene(id, npc)) onDone?.(); };
  return runScene(def, {
    pitch: blipPitchForNpc(npc?.id || sceneId),
    onAbort: onDone,
    onComplete: (picks) => {
      // What the player chose, kept in the save; a second answer replaces the first.
      for (const { flag, of } of picks) { for (const f of of) if (f !== flag) Story.clearFlag(f); Story.setFlag(flag); }
      // sceneSeen flips the derived tier (twist1 → T3) — ambient lines
      // pick the new act set on the next floor reload (SYS-04 rule).
      Story.markSceneSeen(sceneId);
      if (sceneId === 'marcusDoor') updateBadgeHud();   // floor M is open
      if (sceneId === 'reunion') nameInes();
      onDone?.();
      // Maya's question: the answer is another short scene, then both ways lead
      // down to the lobby (FIN-05 → FIN-06).
      if (sceneId === 'mayaScene') next(Story.getFlag('offer:no') ? 'mayaNo' : 'mayaYes');
      if (sceneId === 'mayaYes' || sceneId === 'mayaNo') _startFinaleChain(sceneId === 'mayaYes');
      if (sceneId === 'mayaAgain' && Story.getFlag('offer:yes')) _startFinaleChain(true, true);
      // FIN-08: the closing exchange ends in the title card.
      if (sceneId === 'epilogueArrival') _playEpilogueTitleCard();
    },
  });
}

// ─── Finale chain (FIN-05 → FIN-08) ──────────────────────────────────────────
function _findNpcMesh(id) {
  return npcMeshes.find(m => m.userData?.npc?.id === id);
}

// STORY_FINALE npc keys → spawned NPC ids. Elena's real spot is the
// library (too far for the lobby crowd shot) and Rena/Maya live on
// other floors, so temp 'fin-' stand-ins join the ceremony and the
// alias prefers them; the real meshes are fallbacks.
const FINALE_BUBBLE_ALIAS = {
  elena: ['fin-elena', 'elena'],
  rena:  ['fin-rena', 'auto-ch15-l01'],
  maya:  ['fin-maya', 'maya'],
  engelhardt: ['fin-engelhardt'],
  sam:   ['fin-sam'],
};
// Three of them teach upstairs: their name (and so their voice) when no stand-in is there.
const FINALE_MENTORS = { engelhardt: 'ch10-l01', sam: 'ch14-l01', rena: 'ch15-l01' };
const FINALE_CAST = ['fin-elena', 'fin-rena', 'fin-maya', 'fin-engelhardt', 'fin-sam'];
const STORY_MENTORS_CAST = (lessonId) => {
  const { first, last, role, portrait, rig } = STORY_MENTORS[lessonId];
  return { name: `${first} ${last}`, role, portrait, look: { _gltfAsset: rig } };
};
const _finaleId = (id) => (FINALE_BUBBLE_ALIAS[id] || [id]).find((x) => _findNpcMesh(x)?.visible) || id;

// What the ending needs from this file (ceremony/finale.js).
function finaleStage() {
  const byId = (id) => npcMeshes.find(m => m.userData?.npc?.id === id && (m.userData.floor || 1) === 1) || null;
  return {
    scene: () => scene, camera: () => camera, renderer: () => renderer, player: () => player,
    npcs: () => npcMeshes.filter(m => (m.userData.floor || 1) === 1), find: byId,
    boxes: () => colliders.filter(c => (c.floor || 1) === 1), floorY: () => floorBaseY(1),
    view: () => container.closest('.play-view') || container.parentElement, painting: () => ceoPortraitGroup,
    // Afterwards: half a minute without a label explaining itself.
    lock: (v) => { inputLocked = !!v; _stoodSince = performance.now() + (v ? 0 : 30000); if (v) { keys = {}; jumpRequested = false; } },
    low: isLowGraphics(), calm: reducedMotion(),
    fade: (on) => document.getElementById('play-fade')?.classList.toggle('opaque', on),
    cancelShot: () => dlgCam?.cancel(),
    dance: applyDance,
    hearts: () => { setPortraitCelebration(true); tickCeoHearts(); }, tickHearts: tickCeoHearts,
    monument: () => { let k = null; scene?.traverse(o => { if (!k && o.userData.cameraSolid) k = o; }); return k ? k.getWorldPosition(new THREE.Vector3()) : null; },
    look: (yaw) => {
      cameraYaw = yaw; cameraPitch = 0;
      camera.position.set(player.position.x - Math.sin(yaw) * cameraDist, floorBaseY(1) + 4.2, player.position.z - Math.cos(yaw) * cameraDist);
    },
    // The marker under the next step and the name tags are not part of the picture.
    hide: () => {
      const off = [_objRing, _ring2, ...npcMeshes.flatMap(m => m.children.filter(c => c.isSprite))].filter(o => o?.visible);
      for (const o of off) o.visible = false;
      return () => { for (const o of off) o.visible = true; };
    },
    // The spoken lines, one at a time in the dialogue box. done(true): the player closed it.
    runLines: (lines, done) => {
      const beats = lines.map(({ npc, text, action }) => {
        const n = _findNpcMesh(_finaleId(npc))?.userData?.npc || NPCS.find(x => x.id === npc)
          || (FINALE_MENTORS[npc] ? STORY_MENTORS_CAST(FINALE_MENTORS[npc]) : { name: npc, role: '', portrait: '' });
        return { speaker: { ...shownAs(n), portrait: n.portrait, as: n.name }, text, action };
      });
      if (!runScene({ id: 'finale', endLabel: 'Continue →', beats }, { pitch: 1, onComplete: () => done(false), onAbort: () => done(true) })) done(false);
    },
  };
}

// `ids`: who. Maya alone comes down for the reunion, the others for the ceremony.
function _spawnFinaleCast(ids) {
  const temps = [
    { id: 'fin-elena', floor: 1, pos: [-3.4, -4.6], face: 1.0, kind: 'flavor',
      name: 'Dr. Elena Vasquez', role: 'Chief Strategist', portrait: '👩‍🏫',
      look: { skin: 0xfdd9b5, hair: 0xc0c0c0, hairStyle: 'long', shirt: 0xdba9e0, pants: 0x1a237e, glasses: true, prop: 'book', face: 'sharp', expression: 'smug', accent: 0x6a1b9a },
      intro: 'Came down for this. Obviously.', nextHint: '' },
    { id: 'fin-rena', floor: 1, pos: [-1.6, -2.4], face: 1.5, kind: 'flavor',
      name: 'Rena Voss', role: 'Platform Engineer, InfoSec', portrait: '👩‍🔧',
      look: { skin: 0xf1c27d, hair: 0x1a1a1a, hairStyle: 'ponytail', shirt: 0x455a64, pants: 0x263238, glasses: true, prop: 'tablet', face: 'sharp', expression: 'focused', accent: 0x00897b },
      intro: 'I left the dashboards unattended for this. Enjoy it.', nextHint: '' },
    { id: 'fin-maya', floor: 1, pos: [6.6, -7.2], face: Math.PI / 2, kind: 'flavor',
      name: 'Maya Kedash', role: 'CEO', portrait: '👩‍💼',
      look: { skin: 0xfdd9b5, hair: 0x3a2a1a, hairStyle: 'bun', shirt: 0x8d6e63, pants: 0x263238, glasses: false, prop: 'mug', face: 'sharp', expression: 'kind', accent: 0xc9a44c },
      intro: 'Told you I was right behind you.', nextHint: '' },
    { id: 'fin-engelhardt', floor: 1, pos: [-5.0, -3.4], face: 1.2, kind: 'flavor', ...STORY_MENTORS_CAST('ch10-l01'),
      intro: 'I closed the file.', nextHint: '' },
    { id: 'fin-sam', floor: 1, pos: [-5.2, -5.4], face: 1.0, kind: 'flavor', ...STORY_MENTORS_CAST('ch14-l01'),
      intro: 'I brought your card down.', nextHint: '' },
  ].filter(t => ids.includes(t.id) && !_findNpcMesh(t.id));
  for (const t of temps) spawnNPC(t);
  // The ceremony pauses the world's own updates: settle the new figures into
  // their standing pose now, or they wait through it in the rig's T-pose.
  for (const t of temps) _findNpcMesh(t.id)?.userData?.gltfChar?.update(0.3);
}

function _removeFinaleCast() {
  for (const id of FINALE_CAST) {
    const m = _findNpcMesh(id);
    if (!m) continue;
    scene.remove(m);
    const idx = npcMeshes.indexOf(m);
    if (idx >= 0) npcMeshes.splice(idx, 1);
  }
}

// Maya's scene ends on Floor M; ride the player down under the fade and
// chain straight into the scripted ceremony (FIN-06) in the lobby.
// requestFloorChange resolves before its inner ride timeout (1600ms for
// M-rides) flips the floor, so the ceremony is staged on a padded delay.
let _finaleComing = false;
// yes: the ceremony follows; no: Linda and the letters (scene `finaleNo`).
// `here`: the player said yes later, to Maya in the lobby: no ride, no reunion.
async function _startFinaleChain(yes = true, here = false) {
  _musicEnding = true;
  try { audio.musicPlace('finale'); } catch {}   // now: the poll in update() waits while a scene runs
  if (here) { _finaleComing = true; document.getElementById('play-fade')?.classList.add('opaque'); inputLocked = true; }
  // Land two steps from Ines's chair, looking at her. Consumed by
  // spawnPlayerOnFloor inside the ride below (under the fade, so no teleport).
  // Clear of the round benches: 1.1, -1.9 was the end of one.
  _spawnOverride = here ? null : { x: 1.5, z: -2.85, yaw: 2.38 };
  _finaleComing = true;   // stay in the dark until everybody is in place
  // The whole crowd should be there: their models are nearly always here
  // already, and the ceremony waits a few seconds for one that is not.
  const cast = FINALE_CAST.map((id) => gltfAssetLoader && resolveAssetForCharacter(id, gltfAssetLoader));
  const crowd = Promise.all([...new Set([...cast, ...floorRigs(1)])].filter(Boolean).map((id) => gltfAssetLoader.request(id, PRIO.NEAR)));
  if (!here) await requestFloorChange(1);
  setTimeout(async () => {
    await Promise.race([crowd, new Promise((r) => setTimeout(r, 8000))]);
    if (!scene) return;
    _finaleComing = false;
    if (!ceremony) { document.getElementById('play-fade')?.classList.remove('opaque'); inputLocked = false; return; }
    if (here) { _startCeremony(); return; }
    // Maya and Ines first, alone with the player.
    _spawnFinaleCast(['fin-maya']);
    const maya = _findNpcMesh('fin-maya'), kid = _findNpcMesh('ines');
    if (maya && kid) {
      maya.position.set(kid.position.x + 1.15, maya.position.y, kid.position.z + 0.75);
      maya.rotation.y = Math.atan2(kid.position.x - maya.position.x, kid.position.z - maya.position.z);
    }
    // Nobody else close by: Stan stood behind Maya with his folder sticking out of her.
    const away = npcMeshes.filter((m) => m !== maya && m !== kid && m.visible && (m.userData.floor || 1) === 1
      && [maya, kid, player].some((q) => q && Math.hypot(m.position.x - q.position.x, m.position.z - q.position.z) < 3.4));
    for (const m of away) m.visible = false;
    const back = () => { for (const m of away) m.visible = true; };
    document.getElementById('play-fade')?.classList.remove('opaque');
    if (!startStoryScene('reunion', kid?.userData.npc, () => { back(); if (yes) _startCeremony(); else _endWithNo(); })) { back(); _startCeremony(); }
  }, here ? 700 : 1900);
}

function _startCeremony() {
  _spawnFinaleCast(FINALE_CAST);
  const { lines, inesLine } = window.STORY_FINALE;
  ceremony.startFinale(finaleStage(), {
    script: { lines: lines.filter(l => storyHolds(l.when)), inesLine },
    onDone: () => {
      Story.markSceneSeen('finale');   // → tier T7, and the title "VP of AI" (scoring.js)
      try { window.App?.refreshSidebar?.(); } catch {}
      applyEpilogueState();
    },
  });
  try { audio.playCelebration(); } catch {}
}

// The ending without a title: Linda, the six letters, and the name of the game.
function _endWithNo() {
  const linda = _findNpcMesh('linda'), maya = _findNpcMesh('fin-maya');
  // She came round her desk for this.
  const home = linda && { x: linda.position.x, z: linda.position.z, ry: linda.rotation.y };
  if (linda && player) {
    // Behind the player, where the floor is free: not between the plants of the round benches.
    const back = player.rotation.y + Math.PI, spot = (a) => [player.position.x + Math.sin(back + a) * 1.5, player.position.z + Math.cos(back + a) * 1.5];
    const free = ([x, z]) => !colliders.some((c) => (c.floor || 1) === 1 && x > c.minX - 0.35 && x < c.maxX + 0.35 && z > c.minZ - 0.35 && z < c.maxZ + 0.35)
      && !npcMeshes.some((m) => m !== linda && m.visible && (m.userData.floor || 1) === 1 && Math.hypot(m.position.x - x, m.position.z - z) < 0.8);
    [linda.position.x, linda.position.z] = [-0.5, 0.5, -1, 1, -1.5, 1.5].map(spot).find(free) || spot(-0.5);
    linda.rotation.y = Math.atan2(player.position.x - linda.position.x, player.position.z - linda.position.z);
  }
  if (!startStoryScene('finaleNo', linda?.userData.npc, () => {
    Story.markSceneSeen('finaleNo');
    if (home) { linda.position.x = home.x; linda.position.z = home.z; linda.rotation.y = home.ry; }
    if (maya) maya.visible = false;
    applyEpilogueState();
    _playEpilogueTitleCard();
  })) applyEpilogueState();
}

// FIN-07 — the permanent post-finale world. Idempotent; also called at
// startup (buildNPCs path handles maya/newhire via floorForNpcDef +
// epilogueOnly, so this only does the live in-place transition).
let epilogueChairAdded = false;
function applyEpilogueState() {
  _musicEnding = false;
  dropPrompt();
  _removeFinaleCast();
  // Maya resolves to floor 1 now (finale seen) — respawn near reception.
  const oldMaya = _findNpcMesh('maya');
  if (oldMaya) {
    scene.remove(oldMaya);
    const idx = npcMeshes.indexOf(oldMaya);
    if (idx >= 0) npcMeshes.splice(idx, 1);
  }
  const mayaDef = NPCS.find(n => n.id === 'maya');
  if (mayaDef) spawnNPC(mayaDef);
  if (!_findNpcMesh('newhire')) {
    const nhDef = NPCS.find(n => n.id === 'newhire');
    if (nhDef) spawnNPC(nhDef);
  }
  // Second child chair beside Ines's — Maya's, now that the big meeting
  // is done. Cosmetic only (no collider; matches the spinny chair scale).
  if (!epilogueChairAdded) {
    epilogueChairAdded = true;
    const chair = buildChair(3.1, -4.6, -0.6, 0x8d6e63);
    chair.scale.setScalar(0.85);
    chair.position.y = floorBaseY(1);
    chair.userData.floor = 1;
    scene.add(chair);
  }
}

// FIN-08 — closing exchange ends in a fade to the title card.
function _playEpilogueTitleCard() {
  const fade = document.getElementById('play-fade');
  inputLocked = true;
  if (fade) fade.classList.add('opaque');
  setTimeout(() => {
    showTitleCard({
      text: 'THE KEDASH PROTOCOL',
      subtext: [window.Scoring?.getPassSummary?.().text, window.Scoring?.getPlaybookSummary?.().text].filter(Boolean).join('\n') || undefined,   // what was practised, what was only read, and the board in the lobby
      holdMs: 7000,
      onDone: () => {
        if (fade) fade.classList.remove('opaque');
        inputLocked = false;
      },
    });
  }, 650);
}

// Cancel a running typewriter (revealing its full text). Returns true
// if one was running — the scene runner uses this for skip-then-advance.
function skipTypewriter() {
  if (currentTypewriter) {
    currentTypewriter.cancel();
    currentTypewriter = null;
    return true;
  }
  return false;
}

// The staff only have a handful of lines, on purpose (story_ambient.js). The
// third time one of them gives the same answer the player notices, and misreads
// it at first (story_ambient.js). Once per person and list, and not after TWIST 1
// (tier 3), which explains it.
const _heardFrom = new Map();   // npc id → { text, n }
function echoThoughtFor(npc, text) {
  const tier = Story.getTier(), later = tier >= 2;
  const thoughts = later ? window.STORY_AMBIENT?.echoThoughtsLater : window.STORY_AMBIENT?.echoThoughts;
  if (!thoughts || !text || tier >= 3) return null;
  const last = _heardFrom.get(npc.id);
  const n = last?.text === text ? last.n + 1 : 1;
  _heardFrom.set(npc.id, { text, n });
  const flag = `echo${later ? '2' : ''}:${npc.id}`;
  if (n < 3 || Story.getFlag(flag)) return null;
  Story.setFlag(flag);
  return thoughts[npc.id] || thoughts.other;
}

function openDialogue(npc) {
  // Scripted scene takes over the talk action when its trigger is armed
  // (e.g. TWIST 1: ch04-test passed, scene not yet seen).
  const sceneId = pendingSceneFor(npc);
  if (sceneId && startStoryScene(sceneId, npc)) return;
  inputLocked = true;
  // PROP-11: any floor-3 conversation visibly spikes the token counter.
  if (currentFloor === 3) resetTokenCounter();
  const d = dialogueEl;
  const isFlavor = npc.kind === 'flavor';
  const done = isFlavor ? false : (npc.kind === 'lesson' ? isLessonDone(npc.lessonId) : isTestDone(npc.testId));
  // Soft-gate: this NPC teaches a lesson the player isn't ready for yet.
  const gate = done ? null : computeAheadGate(npc);
  const story = storyLinesFor(npc.id);
  const tier = Story.getTier();
  let introText = gate ? gate.text : npc.intro;
  let speaker = npc;   // postPass relays may borrow this NPC's card
  let postPassActive = false;
  // AUDIO-01: story lines may be { text, sting: true } — the sting flags
  // the line for a one-shot anomaly swell when it renders.
  let stingArmed = false;
  // HERO-01: story lines may also carry heroReply (spoken) / heroThought
  // (internal, italic) — the player character's beat, shown when the
  // player advances (E / button) instead of closing the card outright.
  let heroBeat = null;   // { text, thought }
  const normLine = (v) => {
    if (v && typeof v === 'object') {
      if (v.sting) stingArmed = true;
      if (v.heroReply) heroBeat = { text: v.heroReply, thought: false };
      else if (v.heroThought) heroBeat = { text: v.heroThought, thought: true };
      return v.text;
    }
    return v;
  };
  if (!gate) {
    const introOv = resolveByTier(story?.introByTier, tier);
    if (introOv) introText = normLine(introOv.value);
    const append = resolveByTier(story?.introAppendByTier, tier);
    if (append) {
      const appendText = normLine(append.value);
      introText = introText ? `${introText} ${appendText}` : appendText;
    }
    // Post-finale: flavor / background NPCs (no lesson, so never "done") get a
    // generic catch-up line too — UNLESS they have a bespoke T7 intro (ines,
    // maya). Reset any sting/hero beat carried from the lower-tier line we're
    // replacing so it can't fire against the generic text.
    if (isFlavor && npc.id !== 'newhire' && tier >= 7 && (!introOv || introOv.key !== 'T7')) {
      introText = npc.ambientSlot != null ? ambientLineForSlot(npc.ambientSlot) : genericFlavorPostFinaleLine(npc);
      stingArmed = false;
      heroBeat = null;
    }
    // One-shot post-pass beat: shown the first time the player talks to a
    // test NPC after newly passing its test (shown-state lives in ccq_story).
    if (done && npc.kind === 'test') {
      const pp = resolveByTier(story?.postPassOnceByTier, tier);
      if (pp) {
        const flagKey = `postpass:${npc.id}:${pp.key}`;
        if (!Story.getFlag(flagKey)) {
          Story.setFlag(flagKey);
          postPassActive = true;
          const v = pp.value;
          if (typeof v === 'string') {
            introText = v;
          } else {
            introText = normLine(v);   // captures sting + hero beat too
            speaker = {
              ...npc,
              name: v.speakerName || npc.name,
              role: v.speakerRole || npc.role,
              portrait: v.speakerPortrait || npc.portrait,
            };
          }
        }
      }
    }
    // Post-completion: when this lesson/test is already done, the stock
    // intro is the LESSON RE-PITCH (re-teaching content the player
    // already finished). Swap it for a shorter acknowledgment so revisits
    // feel like catching up, not redoing. Copy authors may override per
    // tier via doneIntroByTier; otherwise we fall back to a one-liner
    // derived from the NPC's first name + their stock nextHint, which
    // already varies per character.
    if (done && !postPassActive) {
      const doneOv = resolveByTier(story?.doneIntroByTier, tier);
      // The player's answer belongs to the line it was written for: it goes with it.
      if (doneOv || tier >= 7 || introText === npc.intro) { heroBeat = null; stingArmed = false; }
      if (doneOv) {
        introText = normLine(doneOv.value);
      } else if (tier >= 7) {
        // Post-finale: every completed NPC without a bespoke T7 line still gets
        // a fresh, topical acknowledgment of what we did together.
        introText = postFinaleLineFor(npc);
      } else if (introText === npc.intro) {
        introText = `Good to see you again. You've already got the ${npc.kind === 'test' ? 'chapter test' : 'lesson'} behind you. What's next?`;
      } else if (npc.intro && introText?.startsWith(`${npc.intro} `)) {
        // The sales pitch is over; the person's own story line stays.
        introText = `Good to see you again. ${introText.slice(npc.intro.length + 1)}`;
      }
    }
    // HERO-01 fallback: entry-level tier-keyed hero fields answer whatever
    // intro rendered at this tier; line-attached beats (normLine) win.
    if (!heroBeat && !postPassActive) {
      const hr = resolveByTier(story?.heroReplyByTier, tier);
      const ht = resolveByTier(story?.heroThoughtByTier, tier);
      if (hr) heroBeat = { text: hr.value, thought: false };
      else if (ht) heroBeat = { text: ht.value, thought: true };
    }
  }

  const echo = isFlavor && echoThoughtFor(npc, introText);
  if (echo) heroBeat = { text: echo, thought: true };

  // Spoken lines carry "quotes" for the authors only (see story_lines.js).
  if (/^\s*"/.test(introText || '')) introText = introText.replace(/\s+— [^"—]*$/, '').replace(/"/g, '');

  // Determine status & next-step pointer
  let statusLine = '';
  if (done && !postPassActive) {
    statusLine = `<div class="dlg-status dlg-done">✓ You've already completed this with ${firstName(npc.name)}.</div>`;
  } else if (gate) {
    statusLine = `<div class="dlg-status dlg-gate">↪ One step at a time. Let's keep the lessons in order.</div>`;
  }
  let nextHint = '';
  if (gate) {
    nextHint = `<div class="dlg-next">Follow the gold arrow at the top. It leads you to ${gate.whoName}.</div>`;
  } else if (done && !postPassActive) {
    const hintOv = resolveByTier(story?.nextHintByTier, tier);
    const hint = hintOv ? hintOv.value : (_nextStepOpen(npc) ? npc.nextHint : '');
    if (hint) nextHint = `<div class="dlg-next">${hint}</div>`;
  }

  const actionsHtml = isFlavor
    ? `<div class="dlg-actions"><button class="btn-primary dlg-cancel">Bye!</button></div>`
    : gate
    ? `<div class="dlg-actions"><button class="btn-primary dlg-cancel">Got it →</button></div>`
    : `<div class="dlg-actions">
        <button class="btn-primary dlg-go">${
          npc.kind === 'test'
            ? (done ? 'Take the chapter test again →' : 'Take the chapter test →')
            : (done ? 'Revisit lesson →' : `Start lesson: ${getLessonTitle(npc) || 'Begin'} →`)
        }</button>
        <button class="btn-secondary dlg-cancel">Maybe later</button>
      </div>`;

  d.innerHTML = `
    <div class="dlg-card">
      <button class="dlg-close" aria-label="Close">×</button>
      <div class="dlg-header">
        <div class="dlg-portrait">${window.Icons.svg('person')}</div>
        <div class="dlg-who">
          <div class="dlg-name">${shownAs(speaker).name}</div>
          <div class="dlg-role">${shownAs(speaker).role}</div>
        </div>
      </div>
      ${statusLine}
      <div class="dlg-body" data-typewriter></div>
      ${nextHint}
      ${actionsHtml}
    </div>
  `;
  d.classList.add('visible');
  // PORT-01: rendered face portrait replaces the emoji when the speaking
  // character's mesh is available; the emoji stays as fallback. PostPass
  // relays (borrowed speaker) try a name match before falling back.
  const speakingMesh = npcMeshes.find(m => m.userData?.npc?.id === npc.id);
  const portraitMesh = (speaker === npc)
    ? speakingMesh
    : npcMeshes.find(m => m.userData?.npc?.name === speaker.name) || null;
  applyPortraitImage(
    d.querySelector('.dlg-portrait'), portraitMesh,
    speaker === npc ? npc.id : `name:${speaker.name}`,
    speaker === npc ? portraitFileFor(npc, speakingMesh) : portraitFileByName(speaker.name),
  );
  // HERO-01: arm the hero beat — E / advance shows it before the card closes.
  dialogueHeroBeat = heroBeat ? { ...heroBeat, shown: false } : null;
  // Open chime
  playUi('confirm');
  // Typewriter the intro line — plays a blip per character (rate-limited).
  _currentVoiceProfile = (speaker !== npc && voiceProfileByName(speaker.name)) || voiceProfileFor(npc);
  stage?.speak(speakingMesh);
  dlgCam?.focus(speakingMesh);
  startTypewriter(d.querySelector('[data-typewriter]'), introText, blipPitchForNpc(npc.id));
  if (stingArmed) playAnomalySting();
  // Pulse the speaking NPC's mouth while the intro reveals.
  if (speakingMesh?.userData?.face && speakingMesh.userData.faceKind === 'flat') {
    const charCount = introText?.length || 60;
    const talkMs = Math.min(8000, charCount * 22);
    talkPulse(speakingMesh.userData.face, true, talkMs);
  }

  // "Bye!" shows a pending hero reply first. "Maybe later" and the × corner
  // button (like Esc) always close on the first click.
  d.querySelector('.dlg-cancel').onclick = () => {
    if (isFlavor && showHeroBeat()) return;
    playUi('cancel'); closeDialogue();
  };
  d.querySelector('.dlg-close').onclick  = () => { playUi('cancel'); closeDialogue(); };
  const goBtn = d.querySelector('.dlg-go');
  if (goBtn) {
    goBtn.onclick = () => {
      playUi('confirm');
      savePlayPos();
      // Dismiss the NPC dialogue card first so it doesn't linger behind
      // the overlay (mirrors the dlg-close / dlg-cancel teardown).
      closeDialogue();
      if (npc.kind === 'test') {
        window.LessonOverlay?.open
          ? window.LessonOverlay.open({ chapterId: npc.chapterId, kind: 'test', isTest: true })
          : window.App.navigate('test', { chapterId: npc.chapterId, fromPlay: true });
      } else {
        window.LessonOverlay?.open
          ? window.LessonOverlay.open({ chapterId: npc.chapterId, lessonId: npc.lessonId, kind: 'npc' })
          : window.App.navigate('lesson', { chapterId: npc.chapterId, lessonId: npc.lessonId, fromPlay: true });
      }
    };
  }
}

function getLessonTitle(npc) {
  const ch = window.CURRICULUM?.find(c => c.id === npc.chapterId);
  const l = ch?.lessons.find(x => x.id === npc.lessonId);
  return l?.title || '';
}

// Post-finale (T7) catch-up line for any completed lesson/test NPC without a
// bespoke doneIntroByTier T7 in story_lines.js. References what they taught /
// assessed so the revisit lands as "we did this together", varied by id so the
// ~80 generated NPCs don't all say the same sentence. Named-cast lines in
// story_lines.js override this for arc-specific resonance.
const _POSTFINALE_LESSON = [
  (lt, n) => `"I taught you “${lt}”. One lesson, that\'s all I have. {nod}I\'m glad it was in there somewhere." — ${n}`,
  (lt, n) => `"We weren\'t allowed to talk about the trainees before you. Now we are. So: “${lt}” went well, with you." — ${n}`,
  (lt, n) => `"VP of AI! I\'m putting that on my next offer: taught “${lt}” to the VP of AI." — ${n}`,
  (lt, n) => `"I was only booked for “${lt}”. I asked if I could stay, and they said yes." — ${n}`,
  (lt, n) => `"Do you still do “${lt}” the way I showed you? {pause}Better? Then show me." — ${n}`,
];
const _POSTFINALE_TEST = [
  (ct, n) => `"I passed you in “${ct}”. I would do it again, and I would still read every line." — ${n}`,
  (ct, n) => `"I have kept your test for “${ct}”. {nod}It still holds up." — ${n}`,
  (ct, n) => `"I wrote \'passed\' under “${ct}” and went home. Nobody had told me what it was for." — ${n}`,
];
function _idHash(s) {
  let h = 0;
  for (let i = 0; i < (s || '').length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}
function postFinaleLineFor(npc) {
  const first = firstName(npc.name || 'A friend') || 'A friend';
  if (npc.kind === 'test') {
    const ct = window.CURRICULUM?.find(c => c.id === npc.chapterId)?.title || 'that chapter';
    return _POSTFINALE_TEST[_idHash(npc.id) % _POSTFINALE_TEST.length](ct, first);
  }
  const lt = getLessonTitle(npc) || 'those early lessons';
  return _POSTFINALE_LESSON[_idHash(npc.id) % _POSTFINALE_LESSON.length](lt, first);
}

// Generic post-finale line for FLAVOR / background NPCs (no lesson to name) —
// warm ambient reactions to the building having quietly become real.
const _POSTFINALE_FLAVOR = [
  (n) => `"I heard. Congratulations! I\'m still allowed to walk here, am I?" — ${n}`,
  (n) => `"The coffee is good on every floor now. Somebody noticed." — ${n}`,
  (n) => `"So you said yes. {nod}Good." — ${n}`,
  (n) => `"People stop now when they talk to you. I had to get used to that." — ${n}`,
  (n) => `"She said good morning to me. With my name. I had to sit down." — ${n}`,
];
function genericFlavorPostFinaleLine(npc) {
  const first = firstName(npc.name || 'A colleague') || 'A colleague';
  return _POSTFINALE_FLAVOR[_idHash(npc.id || first) % _POSTFINALE_FLAVOR.length](first);
}

// PORT-01 — swap a dlg-portrait's emoji for the rendered face. No-op (emoji
// fallback stays) when the mesh is missing or the studio render fails.
// If the portrait is deferred because a texture (e.g. Maya's overlay JPG)
// hasn't decoded yet, the onReady callback swaps the still-open card the
// moment it arrives.
// `file` is the speaker's painted portrait (portraitFileFor), shown large beside
// the text when that picture exists; the small face is not drawn then.
function applyPortraitImage(el, mesh, cacheKey, file) {
  if (!el) return;
  el.dataset.speaker = cacheKey;
  const smallFace = () => {
    if (!mesh) return;
    const swap = (url) => {
      if (!url || el.dataset.speaker !== cacheKey) return;   // somebody else speaks by now
      el.classList.add('has-img');
      el.innerHTML = `<img class="dlg-portrait-img" src="${url}" alt="">`;
    };
    portraitSoon(mesh, cacheKey, (url) => { if (dialogueEl?.classList.contains('visible')) swap(url); });
  };
  // A shared portrait is shown in the clothes this person wears.
  const rig = file?.startsWith('pool_') && file.slice(5), who = mesh?.userData?.npc?.id;
  if (!applyBust(el, file, smallFace, rig && who ? (img) => tintPortrait(img, rig, who) : null)) smallFace();
}

// The painted portrait of a character: their own, or the one of the 3D model
// they share with others. The body on screen decides, then the model it would
// get, so the picture never shows somebody else.
function portraitFileFor(npc, mesh) {
  const P = window.Portraits;
  if (!P || !npc) return null;
  const own = P.forNpc(npc.id);
  if (own) return own;
  const body = mesh?.userData;
  return P.forRig(body?.gltfChar?.assetId || body?.rigPending || npc.look?._gltfAsset
    || (gltfAssetLoader && resolveAssetForCharacter(npc.id, gltfAssetLoader)));
}
// The same for a speaker known only by the name on the card.
function portraitFileByName(name) {
  if (name === 'You') return currentPlayerRig();
  const own = window.Portraits?.forName(name);
  if (own) return own;
  return portraitFileFor(speakerDefByName(name), npcMeshes.find(m => m.userData?.npc?.name === name));
}

// The portraits of the people on this floor, one at a time, once all models are
// here (called from prefetchNextFloor).
let _portraitsFloor = 0;
async function preloadPortraits() {
  if (_portraitsFloor === currentFloor) return;
  const floor = _portraitsFloor = currentFloor;
  const people = npcMeshes.filter(m => (m.userData.floor || 1) === floor && m.userData.npc);
  const files = new Set([currentPlayerRig(), ...people.map(m => portraitFileFor(m.userData.npc, m))]);
  await window.Portraits?.load();
  for (const f of files) {
    if (!scene || currentFloor !== floor) return;
    if (f) await window.Portraits?.preload(f);
  }
}

// HERO-01 — the player character's beat in a conversation. Armed by
// openDialogue; pressing E (or the dismiss button) swaps the open card to
// the hero as speaker — rendered portrait, name "You", reply via the same
// typewriter. Thoughts render italic + dimmer (CSS .dlg-thought). Returns
// false when nothing is pending so callers fall through to closing.
let dialogueHeroBeat = null;   // { text, thought, shown }
function showHeroBeat() {
  const beat = dialogueHeroBeat;
  if (!beat || beat.shown || !dialogueEl?.classList.contains('visible')) return false;
  const card = dialogueEl.querySelector('.dlg-card');
  const body = card?.querySelector('.dlg-body');
  if (!card || !body) return false;
  beat.shown = true;
  skipTypewriter();
  // Header → the hero.
  const nameEl = card.querySelector('.dlg-name');
  const roleEl = card.querySelector('.dlg-role');
  const portEl = card.querySelector('.dlg-portrait');
  if (nameEl) nameEl.textContent = 'You';
  if (roleEl) roleEl.textContent = beat.thought ? 'thinking' : (window.Scoring?.getLevelLabel?.(getProgress()?.totalXP || 0) || 'New hire');
  if (portEl) {
    portEl.classList.remove('has-img');
    portEl.innerHTML = window.Icons.svg('person');
    applyPortraitImage(portEl, player, 'hero', portraitFileByName('You'));
  }
  // NPC furniture (done-status, next-step pointer) isn't the hero's.
  card.querySelector('.dlg-status')?.remove();
  card.querySelector('.dlg-next')?.remove();
  body.classList.toggle('dlg-thought', !!beat.thought);
  card.setAttribute('aria-label', 'You');
  playUi('click');
  _currentVoiceProfile = PLAYER_VOICE();
  startTypewriter(body, beat.text, blipPitchForNpc('player'));
  return true;
}

function closeDialogue() {
  if (currentTypewriter) { currentTypewriter.cancel(); currentTypewriter = null; }
  stage?.end();
  dlgCam?.release(viewAfterTalk());
  dialogueHeroBeat = null;
  dialogueEl.classList.remove('visible');
  clearBust(dialogueEl);
  dialogueEl.innerHTML = '';
  inputLocked = false;
  if (_faceNext) { _faceNext = false; faceNextStop(); }
}

// Re-checkable promotion-ceremony trigger. Called once on play start(), and
// again by the in-world overlay's close() — because a test taken in the
// overlay leaves the play scene alive, so start() never re-runs. Flag-gated
// on sessionStorage 'ccq_promotion_for' (set by a passing test), so it's a
// safe no-op when nothing is pending. Falls through to a plain dance if only
// the older 'ccq_dance_for' flag is set.
let _promotionHeld = false;   // the hand-off waits for it (queueNpcHandoff)
// The new look goes on first (its model may still have to load), then the light.
function _startPromotion(run) {
  _promotionHeld = true;
  const old = playerRigShown;
  const go = () => {
    // A conversation that opened meanwhile goes first; the banner waits behind it.
    if (scene && (isSceneActive() || dialogueEl?.classList.contains('visible'))) { setTimeout(go, 400); return; }
    _promotionHeld = false;
    if (scene && ceremony && !ceremony.isActive()) run({ newLook: old !== playerRigShown });
  };
  Promise.race([refreshPlayerRig(), new Promise(r => setTimeout(r, 4000))]).catch(() => {}).then(() => setTimeout(go, 400));
}
// A title reached without passing a test (a lesson, the garden, a page): held
// until the player is back in the room with free hands, then it gets its moment.
function checkLevelUp() {
  if (!scene || !player || !ceremony || inputLocked || _promotionHeld || ceremony.isActive() || isRoomEditorActive()) return false;
  if (isSceneActive() || document.querySelector('.lesson-overlay.visible') || sessionStorage.getItem('ccq_promotion_for')) return false;
  // Between the last test and the ending the next title is Maya's to give.
  if (isTestDone('ch17-test') && !storyEnded()) return false;
  if (!ceremony.titleRose()) return false;
  _startPromotion((o) => ceremony.startPromotion(o));
  return true;
}
function maybeRunPromotionCeremony() {
  try {
    const promotionFor = sessionStorage.getItem('ccq_promotion_for');
    // R-6: the ch17 capstone does NOT get the generic auto-ceremony —
    // FIN-06 (the scripted finale after Maya's scene) IS the VP-of-AI
    // moment. Consume the flag silently so it can't fire later either.
    // (ch16 is now a normal side quest and gets the generic ceremony.)
    if (promotionFor === 'ch17' && !Story.sceneSeen('finale')) {
      sessionStorage.removeItem('ccq_promotion_for');
    } else if (promotionFor) {
      // The spotlight dances too: a leftover flag used to announce the chapter
      // again after the next lesson.
      sessionStorage.removeItem('ccq_dance_for');
      setTimeout(() => showCelebrationToast(promotionFor), 6300);   // when the title card is gone
      // Pause briefly so the scene is on screen before the spotlight.
      _startPromotion((o) => ceremony.maybeStartFromFlag(o));
      // AUDIO-04 / A24: if the portrait is in view, her eyes glint once.
      setTimeout(() => { try { flashPortraitEyeGlint(); } catch {} }, 700);
      // Side-effect: also kicks off audio (cheer/fanfare/celebration music)
      // and the dance via setDanceUntil internally.
      try { audio.playCelebration(); } catch {}
    } else {
      const danceFlag = sessionStorage.getItem('ccq_dance_for');
      if (danceFlag) {
        sessionStorage.removeItem('ccq_dance_for');
        setTimeout(() => {
          danceUntil = performance.now() + 4500;
          showCelebrationToast(danceFlag.slice(0, 4));   // 'ch03-test' or its quiz
          try {
            playCrowdCheer(4.0);
            playLevelUpFanfare();
            audio.playCelebration();
          } catch {}
        }, 400);
      }
    }
  } catch {}
}

let currentTypewriter = null;
// onDone fires when the text is fully visible — after the natural last
// character AND on cancel (cancel reveals everything). Callers must keep
// it DOM-safe: the card may already be tearing down when it fires.
// One-shot voice profile (gender / accent / id) for the NEXT
// startTypewriter call — set by the dialogue/scene callers that know who
// is speaking, consumed + cleared here. Lets the TTS pick a voice that
// matches the character's actual gender and ethnicity instead of always
// defaulting to a female en-US voice (every un-pitched NPC used to).
let _currentVoiceProfile = null;

// Derive { gender, lang, id } for a speaker (NPC object or id string) from
// its rig — the rig name reliably encodes gender (…_male / …_female /
// hijab) and ethnicity (western/african/easian/sasian/arab); bespoke rigs
// (hero/ines/maya) and named mentors are handled explicitly.
function voiceProfileFor(npc) {
  const id = (typeof npc === 'string') ? npc : (npc?.id || '');
  let rig = (typeof npc === 'object' && npc?.look?._gltfAsset) || '';
  if (!rig) { try { rig = resolveAssetForCharacter(id, gltfAssetLoader) || ''; } catch {} }
  const r = rig.toLowerCase();
  const s = (rig + ' ' + id).toLowerCase();
  let gender = null;
  if (/female|hijab/.test(r)) gender = 'female';
  else if (/male/.test(r)) gender = 'male';   // _male, executive_male_01
  if (!gender) {
    if (/\b(hero|player|marcus|kenji|folderman|partner|okoye|\bsam\b)\b/.test(s)) gender = 'male';
    else if (/\b(ines|maya|linda|elena|diana|aisha|sarah|noor|priya|engelhardt|rena|vasquez|mei|tania|rita)\b/.test(s)) gender = 'female';
  }
  let lang = null;
  if (/sasian/.test(r)) lang = 'en-IN';
  else if (/african/.test(r)) lang = 'en-NG';
  else if (/easian/.test(r)) lang = 'en-HK';
  else if (/arab|hijab/.test(r)) lang = 'en-GB';
  // Ines is a 9-year-old — she gets a child voice (cloud child-neural, or a
  // raised-pitch on-device fallback) instead of an adult woman's.
  const child = /\bines\b/.test(s);
  return { gender, lang, id, child };
}

const PLAYER_VOICE = () => ({ gender: getProgress()?.playerCharacter === 'heroine' ? 'female' : 'male', id: 'player' });

// Voice for a speaker known only by the name on the card: scene beats, and
// colleagues who speak through another NPC's card. null = nobody by that name.
function voiceProfileByName(name) {
  if (!name) return null;
  if (name === 'You') return PLAYER_VOICE();
  const def = speakerDefByName(name);
  return def ? voiceProfileFor(def) : null;
}
function speakerDefByName(name) {
  return npcMeshes.find(m => m.userData?.npc?.name === name)?.userData.npc
    || NPCS.find(n => n.name === name)
    || (window.CURRICULUM || []).flatMap((c, i) =>
      (HAND_BUILT_CHAPTER_IDS.has(c.id) || c.capstone) ? [] : generateChapterNPCs(i)).find(n => n.name === name);
}

// Splits a dialogue line into plain and *emphasis* segments. `from` is the place
// of the segment in the text, for the stage cues.
function parseDialogueMarkup(text) {
  const out = [];
  const s = String(text ?? '');
  let last = 0;
  const push = (kind, from, to) => { if (to > from) out.push({ kind, from, text: s.slice(from, to) }); };
  for (const m of s.matchAll(/\*([^*]+)\*/g)) {
    push('plain', last, m.index);
    push('em', m.index + 1, m.index + 1 + m[1].length);
    last = m.index + m[0].length;
  }
  push('plain', last, s.length);
  return out.length ? out : [{ kind: 'plain', from: 0, text: '' }];
}

function startTypewriter(el, text, pitch = 1.0, onDone = null) {
  if (!el) return;
  // Speak the FULL line aloud (not per-char fragments) via Web Speech API.
  // Guarded so any SpeechSynthesis failure never breaks the dialogue.
  const vp = _currentVoiceProfile || {};
  _currentVoiceProfile = null;   // one-shot
  // The cues an author wrote into this line (staging.js); `text` is without them.
  const staged = window.StoryCues ? window.StoryCues.parse(window.StoryCues.cued(text)) : { text, cues: [] };
  const silent = _gateLines.has(text) || _gateLines.has(staged.text);
  text = staged.text;
  let spoken = false;
  const speak = () => {
    if (spoken) return;
    spoken = true;
    if (silent) { try { stopVoice(); } catch {} return; }
    try { speakLine(text, { pitch, gender: vp.gender, lang: vp.lang, id: vp.id, child: vp.child }); } catch {}
  };
  announceSpeech(el.closest('.dlg-card')?.querySelector('.dlg-name')?.textContent.trim(), text);
  // The story copy marks *emphasis*; show it as italics instead of raw
  // asterisks. One span per segment, filled character by character.
  el.textContent = '';
  const segs = parseDialogueMarkup(text).map(sg => {
    const span = document.createElement(sg.kind === 'em' ? 'em' : 'span');
    el.appendChild(span);
    return { span, text: sg.text, from: sg.from };
  });
  const plainLen = segs.reduce((n, sg) => n + sg.text.length, 0);
  // From a place in the text to a number of visible characters.
  const cues = staged.cues.map((c) => ({ ...c,
    at: segs.reduce((n, sg) => n + Math.max(0, Math.min(sg.text.length, c.at - sg.from)), 0) }));
  let i = 0;
  let blipCounter = 0;
  let cancelled = false;
  const charDelay = 22; // ms per character
  function revealAll() { for (const sg of segs) sg.span.textContent = sg.text; }

  function tick() {
    if (cancelled) return;
    if (cues.length && cues[0].at <= i) {
      const c = cues.shift();
      const wait = stage?.cue(c.name, c.a, c.b) || 0;
      // The voice starts with the first word, after whatever happens before it.
      if (wait && (i > 0 || !window.__voiceTap)) { setTimeout(tick, wait); return; }
      tick();
      return;
    }
    speak();
    if (i >= plainLen) {
      currentTypewriter = null;
      if (onDone) { try { onDone(); } catch {} }
      return;
    }
    let k = i++, sgi = 0;
    while (k >= segs[sgi].text.length) { k -= segs[sgi].text.length; sgi++; }
    const ch = segs[sgi].text.charAt(k);
    segs[sgi].span.textContent += ch;
    // Blip every ~2 visible characters; skip whitespace + punctuation
    if (/[A-Za-z0-9]/.test(ch)) {
      blipCounter++;
      if (blipCounter % 2 === 0) playDialogueBlip(pitch);
    }
    setTimeout(tick, charDelay);
  }
  currentTypewriter = {
    cancel() {
      cancelled = true;
      revealAll(); // reveal everything if cancelled
      // Skipped, not closed: leave the character as the rest of the cues would.
      setTimeout(() => {
        if (!el.isConnected || currentTypewriter) return;
        stage?.cut();
        for (const c of cues.splice(0)) if (!/^(pause|watch|spin|wave|tap)$/.test(c.name)) stage?.cue(c.name, c.a, c.b);
        speak();
      }, 0);
      if (onDone) { try { onDone(); } catch {} }
    },
  };
  tick();
}

function escapeHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ─── Story inspect card (PROP-04 / PROP-06) ──────────────────────────────────
// Read-only reuse of the dialogue card for inspectable props. Text comes from
// data/story_docs.js, resolved by the current story tier. Shares closeDialogue
// for input unlock so it can never desync the NPC dialogue state.
function openInspectCard(docId) {
  const doc = window.STORY_DOCS?.[docId];
  const resolved = resolveByTier(doc?.byTier, Story.getTier());
  if (!resolved) return;
  inputLocked = true;
  // HERO-01 (docs): tier-keyed heroThoughtByTier on the doc renders as an
  // italic trailing line that fades in once the doc text finishes typing.
  const thought = resolveByTier(doc?.heroThoughtByTier, Story.getTier());
  const d = dialogueEl;
  d.innerHTML = `
    <div class="dlg-card">
      <button class="dlg-close" aria-label="Close">×</button>
      <div class="dlg-header">
        <div class="dlg-portrait">${window.Icons.svg('search')}</div>
        <div class="dlg-who">
          <div class="dlg-name">${escapeHtml(doc.title || 'Inspect')}</div>
          <div class="dlg-role">You take a closer look.</div>
        </div>
      </div>
      <div class="dlg-body" data-typewriter></div>
      ${thought ? '<div class="dlg-doc-thought"></div>' : ''}
      <div class="dlg-actions"><button class="btn-primary dlg-cancel">Close</button></div>
    </div>
  `;
  d.classList.add('visible');
  playUi('confirm');
  startTypewriter(d.querySelector('[data-typewriter]'), resolved.value, 1.15, () => {
    const t = d.querySelector('.dlg-doc-thought');
    if (!t || !thought) return;
    t.textContent = thought.value;
    requestAnimationFrame(() => t.classList.add('visible'));
  });
  d.querySelector('.dlg-cancel').onclick = () => { playUi('cancel'); closeDialogue(); };
  d.querySelector('.dlg-close').onclick  = () => { playUi('cancel'); closeDialogue(); };
}

// ─── Badge printer ───────────────────────────────────────────────────────────
// Prints the player's badge: name, title and the floors it opens. Prints a new
// one after every promotion or new floor; in between it shows the last one.
// Story flags: `lobby_badge_printed` (ever) and badgeFlag() (this very badge).
const badgeFlag = () => `badge:${window.Scoring.getLevelLabel(getProgress()?.totalXP || 0)}:${getProgress()?.badgeFloor || 1}`;
function openBadgePrinter() {
  let progress = window.App?.progress;
  if (!progress && window.Progress?.load) {
    progress = window.Progress.load();
    if (window.App) window.App.progress = progress;
  }
  if (!progress) return;
  const printedBefore = !!Story.getFlag?.('lobby_badge_printed');
  const flag = badgeFlag(), reprint = !!Story.getFlag?.(flag);
  const level = window.Scoring.getLevel(progress.totalXP || 0), top = progress.badgeFloor || 1;

  inputLocked = true;
  const d = dialogueEl;
  const doc = window.STORY_DOCS?.badge_printer || {};
  const heroByTier = doc.heroThoughtByTier || {};
  const thought = printedBefore ? '' : (heroByTier.T0 || '');
  const headerLine = reprint ? 'Your badge is up to date.'
    : printedBefore ? 'You moved up. The old badge goes in the bin.'
    : 'The machine wakes up. A badge starts feeding.';

  d.innerHTML = `
    <div class="dlg-card badge-printer-card">
      <button class="dlg-close" aria-label="Close">×</button>
      <div class="dlg-header">
        <div class="dlg-portrait">${window.Icons.svg('printer')}</div>
        <div class="dlg-who">
          <div class="dlg-name">Badge Printer</div>
          <div class="dlg-role">${escapeHtml(headerLine)}</div>
        </div>
      </div>
      <div class="badge-printer-stage">
        <div class="badge-printer-machine">
          <div class="badge-printer-slot"></div>
          <div class="badge-printer-progress"><span></span></div>
          <div class="badge-printer-status" data-printer-status>${reprint ? 'READING…' : 'PRINTING…'}</div>
        </div>
        <div class="badge-printer-slip" data-printer-slip aria-hidden="true">
          <div class="slip-eyebrow">KEDASH CORP</div>
          <div class="slip-face" data-slip-face></div>
          <div class="slip-code">${escapeHtml(progress.playerName || 'New Hire')}</div>
          <div class="slip-label">${escapeHtml(level.label)} · ${escapeHtml(level.rank)}</div>
          <div class="slip-meta">${top > 1 ? `Floors 1 to ${top}` : 'Floor 1'}</div>
        </div>
      </div>
      ${thought ? `<div class="dlg-doc-thought" data-printer-thought></div>` : ''}
      <div class="dlg-actions">
        <button class="btn-primary dlg-cancel" data-printer-dismiss disabled>One moment…</button>
      </div>
    </div>
  `;
  d.classList.add('visible');
  playUi('confirm');
  window.Portraits?.load?.().then(() => {
    const img = window.Portraits.image(currentPlayerRig());
    if (img) d.querySelector('[data-slip-face]')?.replaceChildren(img);
  }).catch(() => {});

  const slipEl    = d.querySelector('[data-printer-slip]');
  const statusEl  = d.querySelector('[data-printer-status]');
  const dismissEl = d.querySelector('[data-printer-dismiss]');
  const thoughtEl = d.querySelector('[data-printer-thought]');

  const printDur = reprint ? 700 : 1200;
  setTimeout(() => {
    if (!d.classList.contains('visible')) return;
    if (statusEl) statusEl.textContent = reprint ? 'VALID' : 'PRINTED';
    if (slipEl) {
      slipEl.classList.add('visible');
      slipEl.setAttribute('aria-hidden', 'false');
    }
    if (dismissEl) {
      dismissEl.disabled = false;
      dismissEl.textContent = reprint ? 'Close' : 'Clip it on';
    }
    if (!reprint) {
      try { Story.setFlag?.('lobby_badge_printed'); Story.setFlag?.(flag); } catch {}
    }
    if (thoughtEl && thought) {
      thoughtEl.textContent = thought;
      requestAnimationFrame(() => thoughtEl.classList.add('visible'));
    }
  }, printDur);

  d.querySelector('.dlg-cancel').onclick = () => { playUi('cancel'); closeDialogue(); };
  d.querySelector('.dlg-close').onclick  = () => { playUi('cancel'); closeDialogue(); };
}

// ─── Hop on the spot ─────────────────────────────────────────────────────────
let hop = null;   // { phase: 'crouch' | 'air' | 'land', t }
const HOP_CROUCH = 0.12, HOP_LAND = 0.24, HOP_SPEED = 4.7;
function updateHop(dt) {
  const gc = player.userData.gltfChar;
  if (!hop) { gc?.setHop?.(null); return; }
  hop.t += dt;
  if (hop.phase === 'crouch' && hop.t >= HOP_CROUCH) {
    hop = { phase: 'air', t: 0 };
    player.userData.velocityY = HOP_SPEED;
    player.userData.grounded = false;
    playJumpGrunt();
  } else if (hop.phase === 'land' && hop.t >= HOP_LAND) hop = null;
  if (!hop) { gc?.setHop?.(null); return; }
  if (hop.phase === 'crouch') gc?.setHop?.(hopPose(hop.t / HOP_CROUCH, 0, 0));
  else if (hop.phase === 'air') gc?.setHop?.(hopPose(0, hop.t / (2 * HOP_SPEED / 18), 0));
  else gc?.setHop?.(hopPose(0, 1, hop.t / HOP_LAND));
}
// One jump as numbers: bend (knees), air (0..1 through the flight), land (0..1 after it).
function hopPose(bend, air, land) {
  const s = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
  if (land > 0) { const k = Math.sin(Math.PI * Math.min(1, 0.12 + land * 0.88)); return { knees: 0.62 * k, arms: -0.35 * (1 - s(land)), toes: 0, lean: 0.16 * k }; }
  if (air > 0) {
    const up = s(air / 0.3), down = s((air - 0.65) / 0.35);
    return { knees: 0.9 * (1 - s(air / 0.18)) + 0.26 * up * (1 - down * 0.5), arms: 0.55 * (1 - up) - 0.95 * up * (1 - down * 0.6), toes: up * (1 - down), lean: 0.18 * (1 - up) };
  }
  return { knees: 0.9 * s(bend), arms: 0.55 * s(bend), toes: 0, lean: 0.18 * s(bend) };
}

function turnTo(mesh, p, dt) {
  const d = Math.atan2(p.x - mesh.position.x, p.z - mesh.position.z) - mesh.rotation.y;
  mesh.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-dt * 6));
}

// ─── Update loop ─────────────────────────────────────────────────────────────
function applyDance(t) {
  const p = player.userData.parts;
  const groundY = floorBaseY(currentFloor);
  if (!p?.leftArm) {
    // Rigged (GLB) players have no limb parts to swing: they celebrate with
    // happy hops on the spot. Reading p.leftArm here threw on
    // every frame of the dance (playtest, 2026-12-22).
    const gc = player.userData.gltfChar;
    const phase = t % 1.5, AIR = 0.5;
    const up = phase < AIR;
    player.position.y = groundY + (up ? Math.sin(Math.PI * phase / AIR) * 0.35 : 0);
    gc?.setMotion?.('idle');
    gc?.setHop?.(up ? hopPose(0, Math.max(0.01, phase / AIR), 0)
      : phase < AIR + HOP_LAND ? hopPose(0, 1, (phase - AIR) / HOP_LAND)
        : phase > 1.5 - HOP_CROUCH ? hopPose((phase - 1.5 + HOP_CROUCH) / HOP_CROUCH, 0, 0) : null);
    gc?.update?.(1 / 60);
    return;
  }
  // bouncy spin + arms up
  player.rotation.y += 0.08;
  player.position.y = groundY + Math.abs(Math.sin(t * 8)) * 0.35;
  p.leftArm.rotation.x = -2.2 + Math.sin(t * 12) * 0.3;
  p.rightArm.rotation.x = -2.2 + Math.cos(t * 12) * 0.3;
  p.leftArm.rotation.z = 0.4;
  p.rightArm.rotation.z = -0.4;
  p.leftLeg.rotation.x = Math.sin(t * 10) * 0.5;
  p.rightLeg.rotation.x = -Math.sin(t * 10) * 0.5;
}

// ─── Objective guidance: compass arrow + ground beacon ───────────────────────
// A persistent HUD arrow that always points (compass-style) toward the NPC or
// device that delivers the *next* lesson to do — or the chapter test once all
// its lessons are done — plus a vibrant pulsing ring/beam on the ground under
// that target. Both update live as lessons are completed and as NPCs wander.
let _saidGoal = '';                  // the goal last read out to screen readers
let _arrowDeg = 0, _behind = false;
let _objRing = null;                 // THREE.Group (ring + disc + beam)
const _OBJ_COLOR = 0xffd24a;

function _makeObjectiveRing(tint) {
  const grp = new THREE.Group();
  const mat = (opacity) => new THREE.MeshBasicMaterial({
    color: tint, transparent: true, opacity,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.64, 48), mat(0.9));
  ring.rotation.x = -Math.PI / 2;
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.46, 48), mat(0.18));
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.002;
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.0, 10, 1, true), mat(0.12));
  beam.position.y = 1.5;
  beam.userData.noCameraWall = true;   // tall and thin, but light: it squeezed the camera at whoever is next
  grp.add(ring); grp.add(disc); grp.add(beam);
  grp.userData = { _ring: ring, _disc: disc, _beam: beam };
  grp.renderOrder = 999;
  grp.visible = false;
  return grp;
}
function _ensureObjectiveRing() {
  if (_objRing || !scene) return;
  _objRing = _makeObjectiveRing(_OBJ_COLOR);
  scene.add(_objRing);
}

// The earliest incomplete lesson across all chapters in order, or the chapter
// test if a chapter's lessons are all done but its test isn't passed yet.
// Chapter 17, taught at the Product Lab bench in the lobby (data/rooms.js).
const CAPSTONE_ID = 'ch17';
// Why the final chapter is still closed, with the number of chapters passed.
function capstoneMissing(short = false) {
  const main = (window.CURRICULUM || []).filter(c => !c.sideQuest && c.id !== CAPSTONE_ID);
  const open = main.filter(c => !window.Progress.isChapterTestPassed(getProgress(), c));
  const count = `${main.length - open.length} of ${main.length}`;
  if (short) return `Opens when you have passed chapters 1 to ${main.length}: ${count}`;
  return `it opens when you have passed chapters 1 to ${main.length}. You have passed ${count}${open[0] ? `. Next: chapter ${indexForChapterId(open[0].id) + 1}, “${open[0].title}”` : ''}.`;
}
function capstoneBench() {
  const e = window.ROOM_BY_ID?.('reception')?.objects?.find(o => o.fn === 'product_lab');
  if (!e) return null;
  // The way leads to the spot in front of it, not into the table.
  const s = Math.sin(e.rotY || 0), c = Math.cos(e.rotY || 0);
  return { x: e.pos[0] + s * 1.15, z: e.pos[2] + c * 1.15, floor: 1, found: true };
}

// Who has something to say that is not a lesson, the most urgent first. The
// story only moves on when these are heard (deriveTier in story/storyState.js),
// so they stand on the compass next to the lesson arrow, from chapter 1 on.
// → [{ npc | doc, floor, text }]
function storyCalls() {
  const p = getProgress(), out = [];
  if (!p || !window.STORY_SCENES) return out;
  const call = (npc, floor, text) => out.push({ npc, floor, text });
  if (storyEnded()) {
    if (pendingSceneFor({ id: 'newhire' })) call('newhire', 1, 'Somebody new in reception');
    if (!Story.collectibleRead('learnings_fragment_2')) out.push({ doc: 'learnings_fragment_2', floor: FLOOR_M_INDEX, text: 'One more page to find' });
    // Whoever has the other eight should have the last one when the story closes.
    if (window.Progress.caseFileCount(p) === window.Progress.CASE_FILE_TOTAL - 1) out.reverse();
    return out;
  }
  const ines = pendingSceneFor({ id: 'ines' });
  if (ines === 'twist1') call('ines', 1, 'Ines is asking for you');
  for (const b of storyBeats()) {
    const floor = floorForChapterId(b.after) || 1;
    call(b.visit && floor > 1 ? `visit-${b.npc}` : b.npc, floor, b.call);
  }
  // Hello first: from the third lesson on, when the lobby is no longer new.
  if (ines && ines !== 'twist1' && (p.completedLessons || []).length >= 2) call('ines', 1, 'Ines wants to show you something');
  if (pendingSceneFor({ id: 'auto-ch10-l01' })) call('auto-ch10-l01', 3, 'Dr. Engelhardt is asking for you');
  if (pendingSceneFor({ id: 'marcus' }) === 'marcusDoor') call('marcus', 1, 'Marcus is waiting for you');
  else if (Story.sceneSeen('marcusDoor')) call('maya', FLOOR_M_INDEX, 'Maya Kedash is waiting for you');
  return out;
}

function storyTarget(c) {
  if (!c) return null;
  if (c.doc) {
    const n = readableNotes.find(x => x.docId === c.doc && x._at);
    return n ? { ...c, x: n._at[0], z: n._at[1], found: true, id: n.group.uuid } : { ...c, x: 0, z: 0, found: false };
  }
  const m = npcMeshes.find(x => x.userData?.npc?.id === c.npc && (x.userData.floor || 1) === c.floor);
  return m ? { ...c, x: m.position.x, z: m.position.z, found: true, id: m.uuid } : { ...c, x: 0, z: 0, found: false };
}
// The gold arrow follows the story once every chapter is done.
const storyObjective = () => storyTarget(storyCalls()[0]);

// The optional chapter (chapter 16): its next step, once chapter 15 has opened it.
const _isSide = (chapterId) => !!(window.CURRICULUM || []).find(c => c.id === chapterId)?.sideQuest;
const sideName = (chapterId) => `Optional chapter ${indexForChapterId(chapterId) + 1}`;   // the one name for it in the office
function getSideRef() {
  const p = getProgress(), ch = (window.CURRICULUM || []).find(c => c.sideQuest);
  return p && ch && window.Progress.isChapterUnlocked(p, ch.id) ? _nextStepIn(ch) : null;
}
// Only offered on the compass when the player has begun it, or has time for it.
function sideTarget() {
  const ref = getSideRef();
  if (!ref) return null;
  const begun = (window.CURRICULUM.find(c => c.id === ref.chapterId).lessons || []).some(l => isLessonDone(l.id));
  if (!begun && !storyEnded()) return null;
  const t = resolveObjectiveTarget(ref);
  return t && { ...t, side: true, text: sideName(ref.chapterId) };
}

function _nextStepIn(ch) {
  for (const l of (ch.lessons || [])) {
    if (!isLessonDone(l.id)) return { chapterId: ch.id, lessonId: l.id, kind: 'lesson' };
  }
  // Either track will clear this objective; the test panel offers both.
  return ch.practicalTest && !window.Progress.isChapterTestPassed(getProgress(), ch)
    ? { chapterId: ch.id, testId: ch.practicalTest.id, kind: 'test' } : null;
}
// The same for whoever asks every frame: worked out once per frame.
let _goalFrame = -1, _goalNow = null;
function objectiveNow() {
  if (_goalFrame !== _frameNo) { _goalFrame = _frameNo; _goalNow = getObjectiveRef(); }
  return _goalNow;
}
function getObjectiveRef() {
  if (!getProgress()) return null;
  for (const ch of window.CURRICULUM || []) {
    const step = ch && !ch.sideQuest && _nextStepIn(ch);   // the side quest is optional: getSideRef()
    if (step) return step;
  }
  return null; // all done
}

// Resolve the ref to a live scene position. found=false means the entity isn't
// spawned yet (its floor hasn't been loaded) — caller routes to the elevator.
function resolveObjectiveTarget(ref) {
  if (!ref) return null;
  if (ref.chapterId === CAPSTONE_ID) { const b = capstoneBench(); if (b) return b; }
  const floor = floorForChapterId(ref.chapterId) || 1;
  for (const m of npcMeshes) {
    const npc = m.userData?.npc;
    if (!npc) continue;
    const hit = (ref.kind === 'lesson' && npc.lessonId === ref.lessonId)
             || (ref.kind === 'test'   && npc.testId   === ref.testId);
    if (hit) {
      const prop = (m.userData.floor || floor) === currentFloor && nearerProp(ref, m);
      return prop || { x: m.position.x, z: m.position.z, floor: m.userData.floor || floor, found: true, id: m.uuid };
    }
  }
  if (ref.kind === 'lesson') {
    const cfg = LESSON_DELIVERY[ref.chapterId];
    if (cfg && cfg.delivery && cfg.delivery !== 'npc' && cfg.lessonId === ref.lessonId) {
      for (const obj of (interactObjects || [])) {
        if (obj?.group?.userData?._interactableChapterId === ref.chapterId) {
          const p = obj.interactable?.position || [0, 0];
          return { x: p[0], z: p[1], floor: obj.group.userData.floor || floor, found: true };
        }
      }
    }
  }
  return { x: 0, z: 0, floor, found: false };
}

// The second, smaller compass: somebody who wants to talk (rose), or the
// optional chapter (teal). It never replaces the gold one.
let _calls = [], _callsAt = 0, _arrow2Deg = 0, _saidCall = '', _ring2 = null;
function updateSecondObjective(dt, busy) {
  const wrap = document.getElementById('play-compass2');
  if (!wrap) return;
  const now = performance.now();
  if (now - _callsAt > 500 || now < _callsAt) {
    _callsAt = now;
    const story = storyCalls();
    if (!objectiveNow()) story.shift();   // the gold arrow has that one
    _calls = [...story.map(c => ({ c }))];
    // Something to try in this room comes first while the player is near it.
    const st = stations?.target();
    if (st && (!_calls.length || st.near)) _calls.unshift({ st });
    if (!_calls.length) _calls = [{ side: true }];
  }
  const t = busy ? null : _calls[0]?.st || (_calls[0]?.side ? sideTarget() : storyTarget(_calls[0]?.c));
  const here = t && t.floor === currentFloor;
  const spot = here ? (t.found ? { x: t.x, z: t.z, reach: 1.2, id: t.id || 'spot' } : null)
    : t && elevatorRef?.callButtonPos ? { x: elevatorRef.callButtonPos.x, z: elevatorRef.callButtonPos.z, reach: 0.9, id: 'elevator' } : null;
  const near = spot && here && Math.hypot(spot.x - player.position.x, spot.z - player.position.z) < 1.6;
  wrap.classList.toggle('visible', !!spot);
  wrap.classList.toggle('side', !!t?.side);
  if (!_ring2) { _ring2 = _makeObjectiveRing(0xff7fa6); scene.add(_ring2); }
  _ring2.visible = !!spot && here && !near && !t.side;
  if (!spot) return;
  const a = way2.aim(player.position, spot, currentFloor, now);
  const cf = camera.getWorldDirection(new THREE.Vector3());
  const turn = Math.atan2(cf.x, cf.z) - Math.atan2(a.x - player.position.x, a.z - player.position.z);
  const deg = turn * 180 / Math.PI;
  _arrow2Deg += ((((deg - _arrow2Deg) % 360) + 540) % 360) - 180;
  const arrow = wrap.querySelector('.play-compass2-arrow'), lab = wrap.querySelector('.play-compass2-label');
  if (arrow) arrow.style.transform = `rotate(${_arrow2Deg.toFixed(1)}deg)`;
  const floorName = t.floor === FLOOR_M_INDEX ? 'M' : t.floor;
  const text = `${t.text} · ${here ? `${Math.round(a.dist)} m` : `floor ${floorName}`}`;
  if (lab && lab.textContent !== text) lab.textContent = text;
  if (_ring2.visible) {
    _ring2.position.set(t.x, floorBaseY(currentFloor) + 0.02, t.z);
    _ring2.rotation.y += dt * 0.5;
  }
  if (_saidCall !== t.text) {
    _saidCall = t.text;
    announceGuide(`${t.text}${here ? '' : `, on floor ${floorName}`}. The second arrow points the way.`);
  }
}

function updateObjective(dt) {
  const wrap = document.getElementById('play-compass');
  if (!wrap || !player || !camera) return;
  _ensureObjectiveRing();

  const ref = objectiveNow();
  const story = ref ? null : storyObjective();
  // Among the garden's stepping stones the player is busy with a job of its own.
  const G = PLAY_AREA, p = player.position;
  const gardening = garden && currentFloor === 1 && p.x > G.x0 && p.x < G.x1 && p.z > G.z0 && p.z < G.z1;
  updateSecondObjective(dt, gardening);
  if ((!ref && !story) || gardening) {
    wrap.classList.remove('visible');
    if (_objRing) _objRing.visible = false;
    return;
  }
  const tgt = story || resolveObjectiveTarget(ref);

  let aimX, aimZ, label, dist = 0;
  let ringX, ringZ, ringFloor, showRing = false;
  // The next corner or doorway on the way there, and the metres left to walk.
  const lead = (x, z, reach, id) => {
    const a = way.aim(player.position, { x, z, reach, id }, currentFloor, performance.now());
    aimX = a.x; aimZ = a.z; dist = Math.round(a.dist);
    ringX = x; ringZ = z; ringFloor = currentFloor; showRing = true;
  };
  if (tgt.floor !== currentFloor) {
    // Target lives on another floor — steer the player to the elevator.
    const cb = elevatorRef?.callButtonPos;
    if (cb) lead(cb.x, cb.z, 0.9, 'elevator');
    else { aimX = player.position.x; aimZ = player.position.z; }
    label = `Elevator to floor ${tgt.floor === FLOOR_M_INDEX ? 'M' : tgt.floor} · ${dist}m`;
  } else if (tgt.found) {
    lead(tgt.x, tgt.z, 1.2, tgt.id || 'spot');
    label = `${story ? story.text : ref.kind === 'test' ? 'Chapter test' : tgt.where ? `Next lesson, ${tgt.where}` : 'Next lesson'} · ${dist}m`;
  } else {
    wrap.classList.remove('visible');
    if (_objRing) _objRing.visible = false;
    return;
  }

  // Compass arrow rotation: 0° = target straight ahead (arrow up). Positive
  // (clockwise) when the target is to the camera's right.
  const cf = new THREE.Vector3();
  camera.getWorldDirection(cf);
  const camBearing = Math.atan2(cf.x, cf.z);
  const tgtBearing = Math.atan2(aimX - player.position.x, aimZ - player.position.z);
  let a = camBearing - tgtBearing;
  a = Math.atan2(Math.sin(a), Math.cos(a)); // normalize to [-π, π]
  wrap.classList.add('visible');
  const arrow = document.getElementById('play-compass-arrow');
  // Turn the short way round (a CSS transition from 179° to -179° spun through 0).
  const deg = a * 180 / Math.PI;
  _arrowDeg += ((((deg - _arrowDeg) % 360) + 540) % 360) - 180;
  if (arrow) arrow.style.transform = `rotate(${_arrowDeg.toFixed(1)}deg)`;
  // Behind the player: say it in words too. It holds a little, so it does not blink at the edge.
  _behind = Math.abs(a) > (_behind ? 2.0 : 2.36) && dist > 1 && !_yawGoal;   // the camera is turning there already
  wrap.classList.toggle('behind', _behind);
  const lab = document.getElementById('play-compass-label');
  if (lab) {
    const text = _behind ? `Turn around · ${label}` : label;
    if (lab.textContent !== text) lab.textContent = text;
  }
  // Said once per goal (and per floor), not for every metre walked.
  const goalKey = `${ref ? ref.lessonId || ref.testId : story.npc || story.doc}|${tgt.floor === currentFloor}`;
  if (goalKey !== _saidGoal) {
    _saidGoal = goalKey;
    const who = ref ? _stepDeliverer(ref)?.name : '';
    const what = !ref ? story.text : ref.kind === 'test' ? 'Next: the chapter test (Quiz or Hands-on test)' : `Next lesson: ${_stepTitle(ref)}`;
    const turn = Math.abs(a) < 0.5 ? 'straight on' : Math.abs(a) > 2.6 ? 'behind you' : a > 0 ? 'to your right' : 'to your left';
    announceGuide(tgt.floor !== currentFloor
      ? `${what}${who ? `, with ${who}` : ''}, on floor ${tgt.floor === FLOOR_M_INDEX ? 'M' : tgt.floor}. The way to the elevator is ${turn}, ${dist} metres.`
      : `${what}${who ? `, with ${who}` : ''}, ${dist} metres to walk. The way is ${turn}.`);
  }

  if (_objRing) {
    _objRing.visible = showRing;
    if (showRing) {
      _objRing.position.set(ringX, floorBaseY(ringFloor) + 0.02, ringZ);
      const pulse = reducedMotion() ? 1 : 0.5 + 0.5 * Math.sin(performance.now() * 0.003);
      const s = 1 + 0.14 * pulse;
      _objRing.scale.set(s, 1, s);
      _objRing.rotation.y += dt * 0.5;
      const { _ring, _disc, _beam } = _objRing.userData;
      _ring.material.opacity = 0.55 + 0.45 * pulse;
      _disc.material.opacity = 0.10 + 0.14 * pulse;
      _beam.material.opacity = 0.06 + 0.10 * pulse;
    }
  }
}

// ─── KEDASH NORMALCY INDEX — story-tension HUD meter ─────────────────────────
// Appears with the player's second lesson, and says once what it is (hudInfo).
// A small corporate-dashboard widget (play mode only) whose 4-segment bar
// DRAINS as the story tier rises: T0-1 full, T2-3 three, T4-5 two, T6 one,
// T7 restored full with a gold tint (resolution). Created lazily inside
// the play view DOM (same container as the compass) so app.js's view swap
// destroys it with the rest of the HUD. Driven by the 1 Hz tier poll in
// update().
let _lastTierPollMs = 0;
let _normalcyLastTier = -1;

function _normalcySegments(t) {
  if (t >= 7) return 4; // resolution — restored
  if (t >= 6) return 1;
  if (t >= 4) return 2;
  if (t >= 3) return 3;   // nothing shows before Ines's game (TWIST 1)
  return 4;
}

function updateNormalcyMeter(tier) {
  const host = document.getElementById('hud-bar');
  if (!host) return;
  let el = document.getElementById('play-normalcy');
  if (!el) {
    if (tier < 1 && (getProgress()?.completedLessons?.length || 0) < 2) return;
    el = document.createElement('div');
    el.id = 'play-normalcy';
    el.className = 'play-normalcy';
    el.innerHTML = '<div class="normalcy-label">KEDASH NORMALCY INDEX</div>'
      + '<div class="normalcy-bar">'
      + '<span class="normalcy-seg"></span>'.repeat(4)
      + '</div>';
    host.insertBefore(el, document.getElementById('play-badge-hud'));
    hudInfo(el, 'normalcy', () => (_normalcySegments(_normalcyLastTier) === 4
      ? 'How normal things look at Kedash today. A full bar means nothing unusual to report.'
      : 'How normal things look at Kedash today. The bar is not full. Recalibrating.'));
    _normalcyLastTier = -1; // force a paint on (re)mount
  }
  if (tier === _normalcyLastTier) return;
  _normalcyLastTier = tier;
  const segs = _normalcySegments(tier);
  el.classList.toggle('restored', tier >= 7);

  el.querySelectorAll('.normalcy-seg').forEach((s, i) => {
    s.classList.toggle('on', i < segs);
  });
  el.setAttribute('aria-label', `Kedash Normalcy Index: ${segs} of 4`);
}

// The explanations behind the labels in the corner, each shown once by itself
// when it first matters, one at a time, and never over a conversation, a lesson
// or a garden job. After that: click, tap, or Tab and Enter on the label.
function mountHudInfo() {
  hudInfo(document.getElementById('play-badge-hud'), 'badge',
    'Your badge: the floors you may visit. Pass every chapter on a floor to open the next.');
  hudInfo(document.getElementById('play-tier-badge'), 'pp', () => {
    const p = getProgress();
    return `Your level. Lessons and tests earn Performance Points (PP). You have ${(p?.totalXP || 0).toLocaleString('en-US')}. Spend them in the Desk Shop, at your own desk in reception. Your level stays.`;
  });
}
let _stoodSince = 0;
function explainHudOnce() {
  // Only for somebody who has stopped to look around: moving closes it again.
  if (performance.now() - _stoodSince < 2500 || performance.now() < danceUntil || ceremony?.isActive?.()
      || window.LessonOverlay?.isOpen?.() || dlgCam?.busy) return;
  if (inputLocked || isRoomEditorActive() || _hintToastActive || isHudInfoOpen()
      || container?.parentElement?.querySelector('.play-toast.visible, .gd-panel:not([hidden])')) return;
  const p = getProgress();
  if ((p?.totalXP || 0) > 0 && showHudInfoOnce('pp')) return;
  if (document.getElementById('play-normalcy') && showHudInfoOnce('normalcy')) return;
  if ((p?.badgeFloor || 1) > 1) showHudInfoOnce('badge');
}

// Where the player is, for the music (audio/musicDirector.js): one of the places
// in zoneConfig.musicRotation. Polled once a second in update().
let _musicEnding = false;   // from Maya's scene until the ending is over
let _rideToM = false;
const MUSIC_FLOORS = { 2: 'floor2', 3: 'floor3', 4: 'floor4' };
function musicPlaceNow() {
  if (_musicEnding) return 'finale';
  if (_rideToM || currentFloor === FLOOR_M_INDEX) return 'secret';
  if (currentFloor > 1) return MUSIC_FLOORS[currentFloor] || 'floor4';
  // Out of the front door (the lobby's zone reaches over the garden).
  if (player.position.z > GARDEN.z0 && player.position.x > GARDEN.x0) return 'garden';
  return currentZoneIndex() !== 0 ? 'floor1' : storyEnded() ? 'lobbyAfter' : 'lobby';
}

function lookAtElevator(dt) {
  for (const m of npcMeshes) {
    if ((m.userData.floor || 1) !== 1 || !m.visible) continue;
    const target = Math.atan2(11 - m.position.x, -7.6 - m.position.z);
    let d = ((target - m.rotation.y + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (d < -Math.PI) d += Math.PI * 2;
    m.rotation.y += d * (1 - Math.exp(-dt * 5));
  }
}

// Behind the player, inside the walls and under the ceiling. dt Infinity: there at once.
function followCamera(dt) {
  // Under Maya's low ceiling the camera walks at head height: from above, whoever
  // stands across the room was cut off at the knees.
  const camH = currentFloor === FLOOR_M_INDEX ? 2.15 : 4.2;
  const pitchCos = Math.cos(cameraPitch);
  const pitchSin = Math.sin(cameraPitch);
  const floorY = floorBaseY(currentFloor);

  // The look target — the point the camera frames (the character's upper
  // body). The occlusion ray starts HERE, not at camera height.
  const lookX = player.position.x;
  const lookY = player.position.y + 1.2;
  const lookZ = player.position.z;

  // Where the camera WANTS to sit at the full requested distance (the
  // complete 3D orbit position, accounting for pitch). The previous
  // occlusion ray was horizontal at a fixed 4.2 m height — but the walls
  // are only 3.8 m tall, so that ray sailed clean over every wall top and
  // never registered a hit, letting the camera punch straight through.
  // Casting from the look target toward this true camera position hits
  // walls at the correct height at any pitch.
  const horizFull = cameraDist * pitchCos;
  const desiredX = lookX - Math.sin(cameraYaw) * horizFull;
  const desiredZ = lookZ - Math.cos(cameraYaw) * horizFull;
  const desiredY = floorY + camH + cameraDist * pitchSin
    + Math.max(0, player.position.y - floorY) * 0.3;

  let ceilCap = floorY + 14;
  if (cameraWalls.length) {
    _camRayOrigin.set(player.position.x, player.position.y + 1.0, player.position.z);
    _camRayDir.set(0, 1, 0);
    _camRay.set(_camRayOrigin, _camRayDir);
    _camRay.near = 0.2;
    _camRay.far = 30;
    const upHits = _camRay.intersectObjects(visibleCameraWalls(), false);
    if (upHits.length) ceilCap = Math.min(ceilCap, upHits[0].point.y - 0.4);
  }
  // Wall-occlusion clamp. Aim at the height the camera will REALLY sit
  // (capped under the ceiling): aiming at the uncapped 4.2 m+ spot let the
  // ray clear a 3.8 m wall right behind the player (the IT room's front
  // wall, ch01 replay 2026-12-21), then the cap lowered the camera behind it.
  const rayY = Math.max(floorY + 0.4, Math.min(ceilCap, desiredY));
  let effDist = cameraDist;
  if (cameraWalls.length) {
    _camRayOrigin.set(lookX, lookY, lookZ);
    _camRayDir.set(desiredX - lookX, rayY - lookY, desiredZ - lookZ);
    const fullLen = _camRayDir.length() || 1e-3;
    _camRayDir.multiplyScalar(1 / fullLen);
    _camRay.set(_camRayOrigin, _camRayDir);
    _camRay.near = 0.2;
    _camRay.far = fullLen;
    const hits = _camRay.intersectObjects(visibleCameraWalls(), false);
    if (hits.length) {
      // Pull the camera to just inside the nearest wall. Convert the hit
      // distance along the ray back into an orbit distance (the ray's
      // full length corresponds to the full cameraDist).
      const hitDist = Math.max(0, hits[0].distance - 0.35);
      // A wall may pull the camera closer than the zoom minimum: with the
      // player backed against a wall (Marcus stands 1.3 m from the IT
      // room's front wall) a 2.5 m floor put the camera behind it.
      effDist = Math.max(CAM_WALL_MIN, cameraDist * (hitDist / fullLen));
    }
  }

  // Snap IN instantly (so we never render a frame with the camera behind
  // a wall), ease OUT smoothly when the wall clears.
  if (effDist < _camSmoothDist) _camSmoothDist = effDist;
  else _camSmoothDist += (effDist - _camSmoothDist) * (1 - Math.exp(-dt * 5));

  // Orbit: horizontal distance shrinks with pitch (the camera arcs over
  // the target instead of just sliding up). cos(pitch) only — sin(pitch)
  // alone would let the camera "fall" inside the target at high pitch.
  const horizDist = _camSmoothDist * pitchCos;
  const targetCamX = lookX - Math.sin(cameraYaw) * horizDist;
  const targetCamZ = lookZ - Math.cos(cameraYaw) * horizDist;
  // Light position lerp for smooth following; the distance smoothing
  // above already handles the snap-in, so this can stay gentle.
  const camLerp = 1 - Math.exp(-dt * 10);
  camera.position.x += (targetCamX - camera.position.x) * camLerp;
  camera.position.z += (targetCamZ - camera.position.z) * camLerp;
  // Camera height = floor baseline + camH (constant ride height when
  // pitch=0) + pitched vertical offset + a small jump bob. Held at the
  // current floor's baseline so it doesn't leak across floors.
  const rawCamY = floorY + camH + _camSmoothDist * pitchSin
    + Math.max(0, player.position.y - floorY) * 0.3;
  // Ceiling clamp: the room ceilings are single-sided planes (normal
  // points DOWN into the room), so the moment the camera rises above one
  // it sees the invisible backface and the sky shows through. camH alone
  // (4.2) already exceeds the 3.8 m interior ceilings, and the wall
  // occlusion only shrinks the orbit distance, never this vertical
  // offset — so probe straight up from the player and cap the camera
  // just below whatever ceiling is overhead. Open exterior (no hit) and
  // the 12 m atrium are handled automatically (their ceiling, if any,
  // is far above), so this only bites in the low-ceilinged rooms.
  // Clamp so extreme pitches don't push the camera below the floor or
  // above the local ceiling.
  camera.position.y = Math.max(floorY + 0.4, Math.min(ceilCap, rawCamY));
  // The easing cuts the corner of the orbit: in a fast turn the camera went
  // through a wall's end for a frame or two (floor 2, out of the elevator,
  // playtest 2026-12-23). While it lags, look from the player to where it IS.
  if (cameraWalls.length && Math.hypot(targetCamX - camera.position.x, targetCamZ - camera.position.z) > 0.12) {
    _camRayOrigin.set(lookX, lookY, lookZ);
    _camRayDir.subVectors(camera.position, _camRayOrigin);
    const len = _camRayDir.length() || 1e-3;
    _camRay.set(_camRayOrigin, _camRayDir.multiplyScalar(1 / len));
    _camRay.near = 0.2;
    _camRay.far = len + 0.25;
    const hit = _camRay.intersectObjects(visibleCameraWalls(), false)[0];
    if (hit) camera.position.copy(_camRayOrigin).addScaledVector(_camRayDir, Math.max(0.6, hit.distance - 0.35));
  }
  camera.lookAt(lookX, player.position.y + (currentFloor === FLOOR_M_INDEX ? 1.3 : 1.0), lookZ);
}
// Where the follow camera belongs when a conversation ends: behind the player, who
// faces the person they talked to. The view from before stays when it is close to
// that; a wall right behind turns it as far as it needs to.
function viewAfterTalk() {
  const who = dlgCam?.speaker;
  if (!who || !player || !camera) return null;
  const dx = who.position.x - player.position.x, dz = who.position.z - player.position.z;
  const behind = Math.hypot(dx, dz) < 4.5 ? Math.atan2(dx, dz) : player.rotation.y, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const was = wrap(cameraYaw - behind), walls = visibleCameraWalls(), y = player.position.y + 1.2;
  let best = null;
  for (const off of [...(Math.abs(was) < 0.6 ? [was] : []), 0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9, ...(camera.aspect < 0.8 ? [] : [1.3, -1.3])]) {
    const yaw = behind + off;
    // Three rays: one alone slips through a door, and the view was from the corridor.
    let room = cameraDist;
    for (const side of walls.length ? [0, 0.25, -0.25] : []) {
      _camRay.set(_camRayOrigin.set(player.position.x, y, player.position.z), _camRayDir.set(-Math.sin(yaw + side), 0.35, -Math.cos(yaw + side)).normalize());
      _camRay.near = 0.2; _camRay.far = cameraDist;
      room = Math.min(room, _camRay.intersectObjects(walls, false)[0]?.distance ?? cameraDist);
    }
    if (room >= cameraDist * 0.7) { best = { yaw }; break; }
    const good = room - Math.abs(off) * 1.8;
    if (!best || good > best.good) best = { yaw, good };
  }
  cameraYaw = wrap(best.yaw);
  const p = camera.position.clone(), q = camera.quaternion.clone();
  followCamera(Infinity);
  const pose = { p: camera.position.clone(), q: camera.quaternion.clone(), fov: 60 };
  camera.position.copy(p); camera.quaternion.copy(q);
  return pose;
}
// Is (x, z) in the same room as the player? The lobby's doors stand open.
function inPlayersRoom(x, z) {
  if (currentFloor !== 1) return true;
  const lobby = (a, b) => Math.abs(a) < 10.6 && Math.abs(b) < 10.6, p = player.position;
  if (lobby(p.x, p.z) !== lobby(x, z)) return false;
  return lobby(x, z) || zoneIndexAt(z, x) === zoneIndexAt(p.z, p.x);
}
// The promotion: a slow swing in front of the player, from a side that is free
// (the full circle went through the garden door and filmed the outside wall).
let _promo = null;
const _promoAt = new THREE.Vector3(), _promoTo = new THREE.Vector3(), _promoM = new THREE.Matrix4(), _promoQ = new THREE.Quaternion();
function promotionCamera(dt) {
  if (!_promo) {
    if (dlgCam?.busy) dlgCam.cancel();
    const arc = dlgCam?.openArc(player, player.rotation.y, inPlayersRoom);
    if (!arc) return;
    const off = [_objRing, _ring2].filter(o => o?.visible);
    for (const o of off) o.visible = false;
    _promo = { ...arc, t: 0, p: camera.position.clone(), q: camera.quaternion.clone(), off };
  }
  // Less motion: one still picture from the same place.
  const calm = reducedMotion();
  const s = _promo, e0 = calm ? 1 : Math.min(1, (s.t += dt) / 1.1), e = e0 * e0 * (3 - 2 * e0), a = s.yaw + (calm ? 0 : Math.sin(s.t * 0.55) * s.half), y = floorBaseY(currentFloor);
  _promoAt.set(player.position.x + Math.sin(a) * s.r, y + s.h, player.position.z + Math.cos(a) * s.r);
  _promoQ.setFromRotationMatrix(_promoM.lookAt(_promoAt, _promoTo.set(player.position.x, y + 1.05, player.position.z), camera.up));
  camera.position.lerpVectors(s.p, _promoAt, e);
  camera.quaternion.slerpQuaternions(s.q, _promoQ, e);
}
function endPromotionCamera() {
  if (!_promo) return;
  for (const o of _promo.off) o.visible = true;
  _promo = null;
}
function tickGroundShade(dt) {
  if (groundShade?.scene !== scene) groundShade = new ContactShadows(scene);
  groundShade.update(dt, { boxes: colliders, stamp: _collidersVersion, floor: currentFloor, baseY: floorBaseY(currentFloor), people: [player, ...npcMeshes, ...(liveAgents?.ambient || []).map((a) => a.mesh)] });
}

const _playerHeadPos = new THREE.Vector3(), _npcHeadPos = new THREE.Vector3();
function update(dt) {
  // Dance animation
  if (performance.now() < danceUntil) {
    if (dlgCam?.busy) dlgCam.cancel();
    if (reducedMotion()) {           // no dance, and a still camera
      player.userData.gltfChar?.setMotion?.('idle'); player.userData.gltfChar?.update?.(dt);
      stage?.tick(dt); promotionCamera(dt); tickGroundShade(dt);
      return;
    }
    applyDance(performance.now() * 0.001);
    promotionCamera(dt);
    stage?.tick(dt); tickGroundShade(dt);
    return;
  }

  if (inputLocked) {
    // Only procedural (non-GLTF) players have limb parts on userData.parts.
    // GLTF characters carry only `head` here; their pose is driven by the
    // AnimationMixer (gltfChar.update), which we still need to tick so the
    // idle clip plays during input-lock cinematics.
    const p = player.userData.parts;
    const isGltf = player.userData.faceKind === 'gltf';
    if (!isGltf && p && p.leftLeg) {
      p.leftLeg.rotation.x *= 0.85;
      p.rightLeg.rotation.x *= 0.85;
      p.leftArm.rotation.x *= 0.85;
      p.rightArm.rotation.x *= 0.85;
      p.leftArm.rotation.z = 0;
      p.rightArm.rotation.z = 0;
    }
    if (isGltf && player.userData.gltfChar) {
      player.userData.gltfChar.setMotion('idle');   // a talk key pressed mid-step froze the walk
      player.userData.gltfChar.update(Math.min(0.05, 1 / 60));
    }
    // Talking in mid-jump: come down first, and stand.
    hop = null; player.userData.gltfChar?.setHop?.(null);
    if (!player.userData.grounded) {
      const ground = floorBaseY(currentFloor);
      player.position.y = Math.max(ground, player.position.y - 5 * dt);
      if (player.position.y === ground) { player.userData.grounded = true; player.userData.velocityY = 0; }
    }
    if (dlgCam?.speaker) turnTo(player, dlgCam.speaker.position, dt);
    dlgCam?.tick(dt);
    // People keep breathing behind a conversation, the welcome card or a lesson, and
    // whoever was walking comes to a stand.
    stage?.tick(dt);
    if (ceremony?.isActive?.() && !ceremony.inFinale()) promotionCamera(dt);
    tickGroundShade(dt);   // the picture may show somebody who has just been moved
    ceremony?.tickFinale?.(dt);
    currentFilm()?.tick(dt);
    // The player is locked during this beat, so it never showed from below.
    if (performance.now() < curtainUntil) lookAtElevator(dt);
    return;
  }

  endPromotionCamera();
  dlgCam?.before();   // on the way back from a conversation: the follow camera carries on from its own place

  // Edit-mode fly: Space ascends, C descends. Gravity + ground-snap
  // are suppressed so the hero can hover at any Y to reach ceiling
  // items / look around without the camera arc-limit fighting the
  // floor. Vertical range is clamped to [floor − 0.2, floor + 12].
  if (isRoomEditorActive()) {
    const FLY_SPEED = 5.0; // m/s
    if (keys[' ']) player.position.y += FLY_SPEED * dt;
    if (keys['c']) player.position.y -= FLY_SPEED * dt;
    const groundY = floorBaseY(currentFloor);
    if (player.position.y < groundY - 0.2) player.position.y = groundY - 0.2;
    if (player.position.y > groundY + 12)  player.position.y = groundY + 12;
    player.userData.velocityY = 0;
    player.userData.grounded = false;
    jumpRequested = false;
  } else {
    // Jump. Standing still it is a hop on the spot (bend, push off, land soft);
    // the running leap is for somebody who is moving.
    updateHop(dt);
    if (jumpRequested && player.userData.grounded && !player.userData.moving && player.userData.gltfChar?.setHop) {
      if (!hop || hop.phase === 'land') hop = { phase: 'crouch', t: 0 };
    } else if (jumpRequested && player.userData.grounded) {
      hop = null; player.userData.gltfChar?.setHop?.(null);
      player.userData.velocityY = 6.5;
      player.userData.grounded = false;
      // Backward jump clip only for a jump taken while backing up; every other jump is the forward one.
      player.userData.jumpBack = !!player.userData.movingBack;
      playJumpGrunt();
    }
    jumpRequested = false;

    // Gravity + Y position. The atrium is flat (no staircase/mezzanine
    // since they were removed), so the ground is simply the player's
    // current floor's baseline Y.
    const wasAirborne = !player.userData.grounded;
    const groundY = floorBaseY(currentFloor);
    if (!player.userData.grounded || player.position.y > groundY) {
      player.userData.velocityY -= 18 * dt;
      player.position.y += player.userData.velocityY * dt;
      if (player.position.y <= groundY) {
        player.position.y = groundY;
        player.userData.velocityY = 0;
        player.userData.grounded = true;
        if (wasAirborne) playLandThud();
        if (hop?.phase === 'air') hop = { phase: 'land', t: 0 };
      }
    } else {
      player.position.y = groundY;
    }
  }

  // Camera yaw — the turn keys (Q / R) rotate freely without cap. The auto-follow drift
  // toward the character's heading only runs while the player is walking
  // (see the moving block below); when idle, cameraYaw stays where the
  // user left it.
  const yawRate = 1.6; // rad/sec for manual Q/E rotation
  tickYawGoal(dt);
  if (held(keys, 'turnLeft')) cameraYaw += yawRate * dt;
  // E talks in the game; in the room editor, where nobody talks, it still turns.
  if (held(keys, 'turnRight') || (keys['e'] && isRoomEditorActive())) cameraYaw -= yawRate * dt;

  // WASD input → camera-relative direction (using cameraYaw, not the
  // camera's matrix — independent of camera lerp state).
  let inputForward = 0, inputRight = 0;
  if (held(keys, 'forward')) inputForward += 1;
  if (held(keys, 'back'))    inputForward -= 1;
  if (held(keys, 'left'))    inputRight   -= 1;
  if (held(keys, 'right'))   inputRight   += 1;
  inputRight   += touchVec.x;
  inputForward -= touchVec.y; // joystick up (touchVec.y < 0) → forward

  // Build camera-relative basis from cameraYaw using the SAME convention
  // as player.rotation.y (= atan2(mx, mz)):
  //   yaw=0  → forward = (0, 0, 1) = +Z (south)
  //   yaw=π  → forward = (0, 0, -1) = -Z (north)  ← initial state
  //   yaw=π/2 → forward = (1, 0, 0) = +X (east)
  // camRight is 90° clockwise of camFwd in XZ plane (player's right).
  const camFwdX = Math.sin(cameraYaw);
  const camFwdZ = Math.cos(cameraYaw);
  const camRightX = -Math.cos(cameraYaw);
  const camRightZ =  Math.sin(cameraYaw);

  let mx = camRightX * inputRight + camFwdX * inputForward;
  let mz = camRightZ * inputRight + camFwdZ * inputForward;

  // Walking to a clicked spot. Keys and joystick always win.
  if (walker?.active) {
    if (Math.hypot(mx, mz) > 0.05) walker.cancel();
    else {
      const to = walker.steer(dt, performance.now());
      if (inputLocked) return;             // arrived, and a window opened
      if (to) { mx = to.x; mz = to.z; inputForward = 0.8; }
    }
  }

  const len = Math.hypot(mx, mz);
  player.userData.moving = len > 0.05;
  if (len > 0.05 || !player.userData.grounded) { _stoodSince = Math.max(_stoodSince, performance.now()); hudInfoMoved(); }
  if (len > 0.05) {
    mx /= len; mz /= len;
    // Walk by default, hold Shift to run. Touch has no Shift: pushing the
    // joystick near its rim runs. The speeds match the hero's clips (walk
    // rigged at 1.4 m/s, a normal walk (the hero's legs are short for longer steps: the hips sank 16 cm at 1.8); a run at 4.5 m/s from the owner's Gemini frames, see docs/run-cycle-playbook.md) so the feet
    // stay planted; gait research: people walk at ~1.3-1.8 m/s with nearly
    // straight arms and only bend them to run.
    // Pure backward (S only, camera-relative). A rig with backward clips backs up facing away from the
    // movement; one without them turns around and walks that way.
    const isPureBack = (inputForward < -0.3) && (Math.abs(inputRight) < 0.3);
    const backClips = !!player.userData.gltfChar?.actions?.walk_back;
    const backingUp = isPureBack && backClips;
    player.userData.movingBack = backingUp;
    const speed = backingUp
      ? (playerRunning() ? PLAYER_BACK_RUN_SPEED : PLAYER_BACK_WALK_SPEED)
      : (playerRunning() ? PLAYER_RUN_SPEED : PLAYER_WALK_SPEED * strollFactor());
    tipRun(speed * dt);
    let nx = player.position.x + mx * speed * dt;
    let nz = player.position.z + mz * speed * dt;

    // Generic movement bounds across all zones with doorways
    const clamped = clampMove(player.position.x, player.position.z, nx, nz);
    nx = clamped.x; nz = clamped.z;

    // Footstep SFX. For a rigged GLTF player we sync each step to the
    // walk/run clip's footfall keyframes (t crossing 0 and dur/2) so the
    // sound matches the visible foot strike. For procedural bodies we
    // fall back to a distance-accumulator with a ~1.8m threshold.
    if (player.userData.grounded) {
      const stepDx = nx - player.position.x;
      const stepDz = nz - player.position.z;
      const moving = Math.hypot(stepDx, stepDz) > 0.001;
      const gc = player.userData.gltfChar;
      let animDriven = false;
      if (gc && moving) {
        const active = ['run', 'walk', 'run_back', 'walk_back'].map((k) => gc.actions?.[k])
          .find((a) => a && a.isRunning() && a.getEffectiveWeight() > 0.5) || null;
        if (active) {
          animDriven = true;
          const dur = active.getClip().duration;
          const t = active.time % dur;
          const lastT = player.userData._lastStepT;
          const half = dur / 2;
          let stepped = false;
          if (lastT != null) {
            // Crossing the half-cycle mark forward → second footfall.
            if (lastT < half && t >= half) stepped = true;
            // t wrapped back to 0 → first footfall of next cycle.
            if (t < lastT && lastT > half) stepped = true;
          }
          if (stepped) {
            playFootstep(footSurfaceAt(nx, nz, currentFloor, officeChapterIds(currentFloor)));
          }
          player.userData._lastStepT = t;
        }
      } else {
        player.userData._lastStepT = null;
      }
      if (!animDriven) {
        footstepAccum += Math.hypot(stepDx, stepDz);
        if (footstepAccum > 1.8) {
          footstepAccum = 0;
          playFootstep(footSurfaceAt(nx, nz, currentFloor, officeChapterIds(currentFloor)));
        }
      } else {
        footstepAccum = 0;
      }
    }

    player.position.x = nx;
    player.position.z = nz;
    // Rotation: lerp toward the input heading at a relaxed rate so casual
    // A/D taps don't whip the camera. Backing up (S with backward clips):
    // face AWAY from the movement, so the backward clip moves along the
    // body's own back. S without backward clips: turn and walk that way.
    {
      const targetRot = backingUp ? Math.atan2(-mx, -mz) : Math.atan2(mx, mz);
      let dRot = ((targetRot - player.rotation.y + Math.PI) % (Math.PI * 2)) - Math.PI;
      if (dRot < -Math.PI) dRot += Math.PI * 2;
      // Reduced from dt*7 → dt*4 per user feedback (turning was too quick).
      const rotLerp = 1 - Math.exp(-dt * 4);
      player.rotation.y += dRot * rotLerp;
    }

    // Procedural arm/leg swing — only when the body has primitive limbs
    // (procedural builder). GLTF characters use an AnimationMixer
    // walk clip instead, set below.
    const p = player.userData.parts;
    const isGltf = player.userData.faceKind === 'gltf';
    if (!isGltf && player.userData.grounded && p && p.leftLeg) {
      const t = performance.now() * 0.012;
      p.leftLeg.rotation.x = Math.sin(t) * 0.5;
      p.rightLeg.rotation.x = -Math.sin(t) * 0.5;
      p.leftArm.rotation.x = -Math.sin(t) * 0.4;
      p.rightArm.rotation.x = Math.sin(t) * 0.4;
    } else if (!isGltf && p && p.leftLeg) {
      // Airborne pose: arms forward slightly, legs tucked
      p.leftLeg.rotation.x = -0.3;
      p.rightLeg.rotation.x = -0.3;
      p.leftArm.rotation.x = -0.6;
      p.rightArm.rotation.x = -0.6;
    }
    // GLTF: switch to walk/run/jump clip.
    if (isGltf && player.userData.gltfChar) {
      if (!player.userData.grounded) {
        player.userData.gltfChar.setMotion(airMotion(player.userData.gltfChar));
      } else if (backingUp) {
        // Backward walk / run, played at the backing-up speed (clipSpeeds walk_back / run_back).
        const gc = player.userData.gltfChar;
        const back = playerRunning() && gc.actions?.run_back ? 'run_back' : 'walk_back';
        gc.setGroundSpeed(back === 'run_back' ? PLAYER_BACK_RUN_SPEED : PLAYER_BACK_WALK_SPEED);
        gc.setMotion(back);
      } else {
        const gc = player.userData.gltfChar;
        const v = playerRunning() ? PLAYER_RUN_SPEED : PLAYER_WALK_SPEED * strollFactor();
        // A rig that says which ground speed its clips cover (manifest clipSpeeds) gets the clip nearest the
        // player's speed, played to match it (the hero's run clip is rigged at 4.5 m/s, feet planted).
        let sprintNow = playerRunning() ? 'run' : 'walk';
        if (gc.clipSpeeds) {
          sprintNow = Object.keys(gc.clipSpeeds).filter((k) => (k === 'walk' || k === 'run') && gc.actions?.[k])
            .reduce((a, b) => (Math.abs(gc.clipSpeeds[b] - v) < Math.abs(gc.clipSpeeds[a] - v) ? b : a), sprintNow);
          gc.setGroundSpeed(v);
        }
        gc.setMotion(sprintNow);
      }
    }

    // Auto-follow: while walking, drift cameraYaw toward the player's
    // heading so the camera trails behind. Stiffness 1.2 → noticeably
    // slower than the body's rotation lerp (dt*4 above). When idle, this
    // block doesn't run, so manual Q/E rotation is preserved. Skipped
    // entirely while the user is mid-mouse-look so the drag isn't
    // fought.
    // Not while S turns a rig without backward clips around: the camera
    // would follow it, flipping "back" and spinning the player.
    // Only the FORWARD part of the input steers the camera (ch01 playtest,
    // 2026-12-21): movement is camera-relative, so a camera that chased the
    // body on pure A/D turned "right" with it and the player ran in circles.
    // Now A/D step across the screen, W (or joystick up) curves the view.
    const followAmt = Math.max(0, Math.min(1, inputForward));
    if (followAmt > 0 && !mouseLook && cameraTouches.size === 0 && !(isPureBack && !backingUp)) {
      const targetYaw = player.rotation.y;
      let dYaw = ((targetYaw - cameraYaw + Math.PI) % (Math.PI * 2)) - Math.PI;
      if (dYaw < -Math.PI) dYaw += Math.PI * 2;
      cameraYaw += dYaw * (1 - Math.exp(-dt * 1.2 * followAmt));
    }
  } else {
    const p = player.userData.parts;
    const isGltf = player.userData.faceKind === 'gltf';
    if (!isGltf && p && p.leftLeg) {
      p.leftLeg.rotation.x *= 0.85;
      p.rightLeg.rotation.x *= 0.85;
      p.leftArm.rotation.x *= 0.85;
      p.rightArm.rotation.x *= 0.85;
    }
    player.userData.movingBack = false;
    if (isGltf && player.userData.gltfChar) {
      if (!player.userData.grounded) {
        player.userData.gltfChar.setMotion(airMotion(player.userData.gltfChar));
      } else {
        player.userData.gltfChar.setMotion('idle');
      }
    }
  }

  // Camera sits behind the cameraYaw direction relative to player. Using
  // the same convention as player.rotation.y so the auto-follow lerp
  // (above) pulls the camera to the correct side of the player.
  // Camera position = player.pos − camFwd * camDist
  //   camFwd = (sin(yaw), 0, cos(yaw))
  tickView(dt, len > 0.05);
  followCamera(dt);
  dlgCam?.after(dt, true);
  fadeColumns(camera, player, currentFloor, dt);
  fadeSigns(camera, player, currentFloor, dt);
  tickGroundShade(dt);

  // Animate doors live: color tint, label, AND the hinge swing toward
  // its target rotation (0 = closed, openRot = swung open).
  for (const d of zoneDoors) {
    const open = isTestDone(`${d.gateChapter}-test`);
    d.mesh.material.color.set(open ? DOOR_PAINT.open : DOOR_PAINT.locked);
    const targetRot = open ? d.openRot : 0;
    // Lerp toward target — ~0.5-1s swing depending on framerate.
    d.pivot.rotation.y += (targetRot - d.pivot.rotation.y) * 0.08;
    d.right.rotation.y = -d.pivot.rotation.y;
    if (open !== d.lastOpen) {
      // Refresh the label texture
      const newTex = makeLabelTexture(
        open ? `${d.nextTitle} — Open` : `${d.nextTitle} — Locked`,
        '#fff', open ? 'rgba(38,140,90,0.95)' : 'rgba(60,72,110,0.95)',
      );
      if (d.label.material.map) d.label.material.map.dispose();
      d.label.material.map = newTex;
      d.label.material.needsUpdate = true;
      d.lastOpen = open;
    }
  }

  // Detect zone change → swap lighting, post-fx, sky, and music together.
  if (lighting && player) {
    const idx = currentZoneIndex();
    if (idx >= 0 && idx !== lastZoneIdx) {
      lastZoneIdx = idx;
      lighting.applyPreset(idx);              // starts a ~1.2 s lerp
      if (skyDome) {
        const skyP = getSkyPresetForZone(idx);
        skyDome.applyPreset(skyP.sky);
        // Note: lighting.tick() controls fog during the transition.
        // The pre-existing sky-driven scene.fog override applied INSTANTLY,
        // making it look like the zone snapped despite the lerp. We let
        // the lighting manager own fog now (sky still drives its own dome
        // shader for the visible horizon band).
      }
      // Crossfade the ambience bed. Floor M has none (AUDIO-02): only the
      // arrival chime, and a minute of silence before its music.
      if (currentFloor !== FLOOR_M_INDEX) {
        try { startAmbience(idx); } catch {}
      } else {
        try { stopAmbience(1200); } catch {}
      }
    }
    // Advance the in-progress preset transition every frame (interpolates
    // hemi/dir colors+intensities, accents up/down, fog, background); the
    // postfx composer reads getPostFx() so retuning on the lerp keeps it
    // in sync without strobing.
    lighting.tick(dt);
    if (postfx) postfx.applyPreset(lighting.getPostFx());
    // Time-of-day baseline scales the preset values, so re-apply once the
    // lerp is settled — calling every frame would overwrite the lerp.
    if (timeOfDay && !lighting._fromState && lighting.currentIdx >= 0
        && timeOfDay._lastSettledIdx !== lighting.currentIdx) {
      timeOfDay._lastSettledIdx = lighting.currentIdx;
      timeOfDay.reapply();
    }
  }
  // Skydome anchors to camera each frame so the player never reaches it.
  if (skyDome && camera) skyDome.followCamera(camera);

  // Parallax skyline shifts opposite to player X.
  if (receptionWindows?.update && player) {
    receptionWindows.update(dt, performance.now(), player.position);
  }

  // Time-of-day self-throttles to 1Hz internally; cheap to call each frame.
  if (timeOfDay) timeOfDay.tick(performance.now());

  // Live agent routines (named NPC pathing + ambient workers).
  // CURTAIN-01: during the first F1→F2 elevator beat, routines pause
  // and every visible floor-1 NPC turns to face the elevator door
  // (11, -7.6). Purely timeout-based — when curtainUntil passes, the
  // routines resume and walk everyone back to normal.
  if (performance.now() < curtainUntil) lookAtElevator(dt);
  else if (liveAgents && player) {
    liveAgents.update(dt, performance.now(), player.position);
  }
  // Ceremony tick (cinematic camera + spotlight + reactions).
  if (ceremony) ceremony.update(dt, performance.now());

  // Drift dust motes around the player (desktop-only; mobile is a no-op).
  if (dust && player) {
    if (dust.points) dust.points.visible = !reducedMotion();
    dust.update(dt, player.position);
  }
  // Animated decorations (clock hands, server LEDs, demo screens, globe spin)
  if (decoTickers.length) {
    const _now = performance.now();
    for (const t of decoTickers) if (t.everywhere || (t.floor || 1) === currentFloor) t(dt, _now);
  }
  // AUDIO-03: sustained hum near the ch16 server rack (floor 4). The hum
  // sits a semitone lower once the capstone is passed — the rack relaxes.
  // Spatialized: the hum is HRTF-panned AT the rack (16.2, 16.2) and
  // attenuates with distance; the proximity boolean (widened to 9 m,
  // beyond which the inverse model is inaudible anyway) only bounds CPU.
  if (player) {
    updateServerHum(
      currentFloor === 4 && Math.hypot(player.position.x - 16.2, player.position.z - 16.2) < 9,
      isTestDone('ch16-test'),
      [16.2, floorBaseY(4) + 1.3, 16.2],
    );
  }
  // Story-tier audio + normalcy HUD — throttled 1 Hz poll. Drives the
  // ambience detune/lowpass/beat layer, the music-bus highshelf, the
  // KEDASH NORMALCY INDEX meter, and retries a bed start that raced the
  // mobile audio unlock.
  if (performance.now() - _lastTierPollMs > 1000) {
    _lastTierPollMs = performance.now();
    try {
      const _tier = Story.getTier();
      applyStoryTierAudio(_tier);
      if (!_covered && !_startOverlay) audio.musicPlace(musicPlaceNow(), _tier >= 4 && _tier <= 6 && !storyEnded());   // not under the loading screen
      tickAmbience();
      updateNormalcyMeter(_tier);
      explainHudOnce();
      tickReadableNotes();   // hide-until-unlocked + fire unlock hints
      tickHelp();
      checkLevelUp();
      playerDesk?.sync();
      garden?.syncExtras?.();
      stations?.sync();
      syncVisitors();
    } catch { /* story/progress not ready yet — retried next second */ }
  }
  // Update audio listener position so PannerNode sources track the camera.
  if (camera) audio.listenerPosition(camera.position.x, camera.position.y, camera.position.z);

  // Drive face animations (blink + pupil-track-player) on every character.
  // Routes to the cartoonFace updater for new-style faces and the legacy
  // updater for any old plane-only faces still around.
  const nowMs = performance.now();
  if (player?.userData?.face) {
    if (player.userData.faceKind === 'flat') {
      updateFlatFace(player.userData.face, nowMs, camera);
    } else if (player.userData.faceKind === 'cartoon') {
      updateCartoonFace(player.userData.face, nowMs);
    } else {
      updateFace(player.userData.face, nowMs);
    }
  }
  // GLTF AnimationMixer tick. Skipped cleanly when faceKind !== 'gltf'.
  if (player?.userData?.gltfChar) player.userData.gltfChar.update(dt, nowMs);
  // Procedural idle (breathing/head-bob/signature gestures) only fires
  // for non-GLTF chars — for GLTF the AnimationMixer drives idle.
  if (player && player.userData.faceKind !== 'gltf') applyIdle(player, dt, nowMs);
  // Pre-compute the player's head world position for NPC pupil-track.
  if (player?.userData?.parts?.head) {
    player.userData.parts.head.getWorldPosition(_playerHeadPos);
  } else if (player) {
    _playerHeadPos.set(player.position.x, 1.66, player.position.z);
  }
  for (const m of npcMeshes) {
    if ((m.userData.floor || 1) !== currentFloor) continue;   // nobody sees them: no movement, no faces
    if (m.userData?.face) {
      if (m.userData.faceKind === 'flat') {
        updateFlatFace(m.userData.face, nowMs, camera);
      } else if (m.userData.faceKind === 'cartoon') {
        const npcHead = m.userData?.parts?.head;
        if (npcHead) {
          npcHead.getWorldPosition(_npcHeadPos);
          updateCartoonFace(m.userData.face, nowMs, _playerHeadPos, _npcHeadPos);
        } else {
          updateCartoonFace(m.userData.face, nowMs);
        }
      } else {
        updateFace(m.userData.face, nowMs);
      }
    }
    // GLTF mixer tick (no-op for procedural NPCs).
    if (m.userData.gltfChar) {
      // Ines manages her walk action directly via applyInesBehavior
      // (freezes walk clip at arms-passing frame during idle pause).
      // For other GLTF NPCs, drive walk vs idle from frame-to-frame
      // position deltas.
      if (m.userData.npc?.id !== 'ines') {
        const lp = m.userData._lastPos || (m.userData._lastPos = { x: m.position.x, z: m.position.z });
        const moved = Math.hypot(m.position.x - lp.x, m.position.z - lp.z);
        lp.x = m.position.x; lp.z = m.position.z;
        m.userData.gltfChar.setMotion(moved > 0.25 * dt ? 'walk' : 'idle');   // m/s, so the same on a 240 Hz screen
      }
      m.userData.gltfChar.update(dt, nowMs);
    }
    // Wander behavior for the child visitor (skeletal walk anim is
    // driven by the auto motion-detector above based on position deltas).
    if (m.userData.npc?.id === 'ines') {
      applyInesBehavior(m, nowMs, dt);
    }
    // Lesson people stand turned to their desk or shelf. They turn round to a
    // colleague who walks up to them, and back when that one has left.
    const nd = m.userData.npc;
    if (player && (nd?.kind === 'lesson' || nd?.kind === 'test') && m.visible && !liveAgents?.moves(nd.id)) {
      const ex = player.position.x - m.position.x, ez = player.position.z - m.position.z, away = Math.hypot(ex, ez);
      if (away < 2.8) m.userData._greets = true; else if (away > 4.5) m.userData._greets = false;
      if (m.userData._greets !== undefined && away > 0.3) {
        const turn = (m.userData._greets ? Math.atan2(ex, ez) : nd.face) - m.rotation.y;
        m.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 3.5));
      }
    }
    // Idle breathing + signature gesture only for non-GLTF NPCs.
    if (m.userData.faceKind !== 'gltf') applyIdle(m, dt, nowMs);
    // Look-at-player: when player within 4m of NPC, gently rotate the head
    // toward the player. Otherwise reset slowly.
    const head = m.userData?.parts?.head;
    if (head && player) {
      const dx = player.position.x - m.position.x;
      const dz = player.position.z - m.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 4.0 && dist > 0.05) {
        const desired = Math.atan2(dx, dz) - m.rotation.y;
        // wrap to [-π, π]
        let d = ((desired + Math.PI) % (Math.PI * 2)) - Math.PI;
        if (d < -Math.PI) d += Math.PI * 2;
        // Clamp to a moderate cone so heads don't snap backward.
        d = Math.max(-0.7, Math.min(0.7, d));
        head.rotation.y += (d - head.rotation.y) * (1 - Math.exp(-dt * 4));
      } else {
        head.rotation.y += (0 - head.rotation.y) * (1 - Math.exp(-dt * 2));
      }
    }
  }

  // Animate hearts around CEO portrait if all chapters complete
  tickCeoHearts();

  // Interaction proximity — checks NPCs, interactable objects, and the
  // elevator call button. NPCs on other floors are skipped.
  let nearest = null, nearestDist = Infinity, nearestKind = null;
  const goal = objectiveNow();
  tickPendingRigs(performance.now());
  for (const m of npcMeshes) {
    if ((m.userData.floor || 1) !== currentFloor || m.userData.rigPending) continue;
    const dx = player.position.x - m.position.x;
    const dz = player.position.z - m.position.z;
    const d = Math.hypot(dx, dz);
    if (d >= 2.4 || !canSee(m.position.x, m.position.z)) continue;
    // Background (flavor) NPCs walk loops through the lobby; one passing by
    // must not steal the prompt from the colleague the player came to see.
    // Rank them as if 1.5 m further away than they are.
    // The colleague the compass points to wins over neighbours: upstairs the
    // teachers stand 1.4 m apart, and the closest was often the wrong one. It
    // also beats objects: a cycle report lies on the ch14 assessor's desk.
    const n = m.userData.npc;
    const step = n && _isSide(n.chapterId) ? getSideRef() : goal;
    const isGoal = n && step && ((step.lessonId && n.lessonId === step.lessonId)
      || (step.kind === 'test' && n.testId === step.testId));
    // Someone with a story scene to play wins as well (a floor note used to
    // take the prompt from the New Arrival in the epilogue).
    const hasScene = !!pendingSceneFor(n);
    const rank = d + (n?.kind === 'flavor' && !hasScene ? 1.5 : 0) - (isGoal || hasScene ? 2.4 : 0);
    if (rank < nearestDist) { nearest = m; nearestDist = rank; nearestKind = 'npc'; }
  }
  if (elevatorRef && elevatorRef.callButtonPos) {
    const cp = elevatorRef.callButtonPos;
    const dx = player.position.x - cp.x;
    const dz = player.position.z - cp.z;
    const d = Math.hypot(dx, dz);
    if (d < 2.4 && d < nearestDist) {
      nearest = ELEVATOR_TARGET; nearestDist = d; nearestKind = 'elevator';
    }
  }
  // Interactables (computers, books, whiteboards, etc.)
  const hoveredObj = updateInteractables(dt, performance.now(), player.position, canSee);
  if (hoveredObj) {
    const dx = player.position.x - hoveredObj.position[0];
    const dz = player.position.z - hoveredObj.position[1];
    const d = Math.hypot(dx, dz);
    if (d < nearestDist) {
      nearest = hoveredObj.mesh;
      nearestDist = d;
      nearestKind = 'object';
      nearest.userData._interactable = hoveredObj;
    }
  }
  // Per-frame screen wake on interactable objects.
  for (const obj of (interactObjects || [])) {
    if (obj?.update) obj.update(dt, hoveredObj === obj.interactable);
  }

  if (nearestKind === 'npc') dlgCam?.prepare(nearest);   // the camera spot is looked up before the key is pressed
  if (nearest) {
    if (interactionTarget !== nearest) {
      interactionTarget = nearest;
      promptEl.classList.add('visible');
      if (nearestKind === 'npc') {
        const npc = nearest.userData.npc;
        // A pending scripted scene's label wins (TWIST1-01: "Talk — Ines
        // has been counting"), then the story override channel
        // (data/story_lines.js), then the default talk prompt.
        showPrompt(npcPrompt(npc));
      } else if (nearestKind === 'object') {
        const it = nearest.userData._interactable;
        showPrompt(it.getPromptText());
      } else if (nearestKind === 'elevator') {
        showPrompt('Press E to call the elevator');
      }
      document.getElementById('play-interact-btn').classList.add('visible');
    } else if (nearestKind === 'object') {
      // Same object, new state (the bench moves on to the next lesson).
      const t = nearest.userData._interactable.getPromptText();
      if (t) showPrompt(t);
    } else if (nearestKind === 'npc') showPrompt(npcPrompt(nearest.userData.npc));   // their scene is over, or a new one waits
  } else if (interactionTarget) {
    interactionTarget = null;
    promptEl.classList.remove('visible');
    document.getElementById('play-interact-btn').classList.remove('visible');
  }

  // Objective guidance — compass arrow + ground beacon to the next lesson.
  updateObjective(dt);
  stage?.settle(dt);
  if (performance.now() - _lastPosSave > 2000) { _lastPosSave = performance.now(); savePlayPos(); }
}
let _lastPosSave = 0;

// A thrown error inside update() used to kill the entire RAF loop — the
// canvas froze on its last (often blank) frame, producing a white screen
// with no recovery (this is exactly how a stale cached module that lost a
// method, e.g. lighting.tick, white-screened desktop on 2026-06-15). Now
// the per-frame work is guarded: one bad frame is logged once and skipped,
// the loop keeps running, and rendering still happens so the world stays
// visible even if a subsystem update is failing.
let _loopErrLogged = false;
let _playStartMs = 0;
// Temporary frame-spike profiler — when a frame runs long, report the
// update-vs-render split + context to /errlog so a remote lag (e.g. entering a
// specific room) can be pinpointed. Capped per session. Remove once diagnosed.
let _perfReports = 0;
function _reportFrameSpike(updateMs, renderMs, frameMs) {
  if (_perfReports >= 12) return;
  _perfReports++;
  try {
    let nearNpcs = 0;
    if (player) for (const m of npcMeshes) {
      if ((m.userData.floor || 1) !== currentFloor) continue;
      if (Math.hypot(player.position.x - m.position.x, player.position.z - m.position.z) < 12) nearNpcs++;
    }
    const body = JSON.stringify({
      kind: 'perf',
      frameMs: Math.round(frameMs), updateMs: Math.round(updateMs), renderMs: Math.round(renderMs),
      floor: currentFloor, zone: lastZoneIdx,
      px: player ? Math.round(player.position.x) : null, pz: player ? Math.round(player.position.z) : null,
      npcs: npcMeshes.length, nearNpcs,
      ua: navigator.userAgent.slice(0, 60),
    });
    if (navigator.sendBeacon) navigator.sendBeacon('/errlog', body);
  } catch {}
}

// The sampler (quality.js) went one stage down, or the player took it back:
// make the picture match, without a reload and without a long frame.
// Light counts and small scenery are fixed when a floor is built, so those
// follow on the next floor or the next visit.
let _toldSlow = false;
function applyGraphicsStage() {
  if (!renderer || !scene) return;
  try {
    const low = isLowGraphics();
    if (renderer.getPixelRatio() !== effectivePixelRatio()) { renderer.setPixelRatio(effectivePixelRatio()); resize(); }
    // Only the glow goes. Drawing straight to the screen from now on would build every
    // shader again: 1 to 5 s of standstill, on the very machine that is too slow.
    if (postfx) postfx.bloom.enabled = !low;
    if (!low && !postfx) {
      postfx = new PostFxPipeline(renderer, scene, camera, { mobile: isMobile() });
      if (lighting) postfx.applyPreset(lighting.getPostFx());
      postfx.resize(container.clientWidth, container.clientHeight);
    } else if (postfx) { postfx.composer.setPixelRatio(renderer.getPixelRatio()); postfx.resize(container.clientWidth, container.clientHeight); }
    // Frozen: one last shadow map with the furniture only, then no more of them.
    // Its materials keep their shaders, so nothing has to be compiled.
    const frozen = low || shadowsFrozen();
    if (frozen && renderer.shadowMap.autoUpdate) {
      const people = [];
      scene.traverse((o) => { if (o.isSkinnedMesh && o.castShadow) { o.castShadow = false; people.push(o); } });
      _shadowless = people;
      renderer.shadowMap.needsUpdate = true;
    } else if (!frozen && !renderer.shadowMap.autoUpdate) {
      for (const o of _shadowless) o.castShadow = true;
      _shadowless = [];
    }
    renderer.shadowMap.autoUpdate = !frozen;
    if (!low) smallLamps(true);
    if (!low && !renderer.shadowMap.enabled) {   // built plain, now wanted in full
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      scene.traverse((o) => { for (const m of [].concat(o.material || [])) m.needsUpdate = true; });
    }
  } catch (e) {
    console.warn('[play] live graphics change failed', e);
  }
}
let _shadowless = [];
// Furniture that arrived late, pictures that were painted again: once it is quiet
// they join the big pieces, in small steps.
let _tickBatchAt = 0;
function tickBatches() {
  const now = performance.now(), noted = batcher.dirty.get(currentFloor);
  if (now < _tickBatchAt) return;
  _tickBatchAt = now + 1000;
  if (batcher.baking || modelsLoading() || _floorLoad || inputLocked) return;
  if (batcher.floors.has(currentFloor) ? !noted || now - noted < 3000 : false) return;
  const target = scene, floor = currentFloor;
  batcher.bake(floor, pacer(() => scene !== target || currentFloor !== floor));
}
function graphicsTurnedDown() {
  applyGraphicsStage();
  if (_toldSlow) return;
  _toldSlow = true;
  showHint('The office ran slowly here, so the picture is a little plainer now. You can change it any time in Settings, under Graphics.',
    { action: { label: 'Undo', run: () => { setGraphicsMode('high'); applyGraphicsStage(); } } });
}

// Where the picture is on the page. Asking makes the browser lay the page out,
// so not every frame.
let _rect = null, _rectAt = 0;
function canvasRect() {
  const now = performance.now();
  if (!_rect || now - _rectAt > 300) { _rect = renderer.domElement.getBoundingClientRect(); _rectAt = now; }
  return _rect;
}

let _frameNo = 0;
function loop(frameAt) {
  _frameNo++;
  raf = requestAnimationFrame(loop);
  const dt = Math.min(0.05, clock.getDelta());
  const _t0 = performance.now();
  try {
    tickCharacters({ scene, camera, player, talking: dlgCam?.speaker || null });
    update(dt);
  } catch (e) {
    if (!_loopErrLogged) {
      _loopErrLogged = true;
      console.error('[play] update() threw — continuing render loop:', e);
    }
  }
  setHudBusy(inputLocked);
  tickTopLayer(inputLocked || isControlsOpen());
  if (nameTags && player) nameTags.update(tagKeepOut(), canvasRect(), inputLocked);
  // Outside update(): the garden goes on while the player's input is locked.
  try { garden?.update(dt); } catch (e) { console.warn('[play] garden stopped:', e); garden.dispose(); garden = null; inputLocked = false; }
  try { stations?.update(dt); } catch (e) { console.warn('[play] stations stopped:', e); stations.dispose(); stations = null; inputLocked = false; }
  if (batcher && !_covered && !_dark && _shownFloor === currentFloor) {
    if (isRoomEditorActive()) { if (batcher.floors.size) batcher.clear(); }
    else { batcher.update(currentFloor); tickBatches(); }
  }
  const _t1 = performance.now();
  if (!_covered && !_dark && !(currentFilm()?.covers && !_startOverlay)) try {
    if (postfx) postfx.render();
    else renderer.render(scene, camera);
  } catch (e) {
    if (renderer && scene && camera) renderer.render(scene, camera);
  }
  const _t2 = performance.now();
  // Ignore the warm-up frames (first ~1.5s) and report only real spikes.
  if (_t2 - _t0 > 55 && performance.now() > _playStartMs + 1500) {
    _reportFrameSpike(_t1 - _t0, _t2 - _t1, _t2 - _t0);
  }
  // Separate question from the spike report above: not "was this frame slow"
  // but "is this machine consistently unable to keep up". Judged by the time
  // between frames, because a slow graphics card does not show in ours.
  if (noteFrame(frameAt || _t0, _t1 - _t0)) graphicsTurnedDown();
}

// ─── Cross-view hints ────────────────────────────────────────────────────────
// Each NPC owns a `nextHint` line telling the player where to go next.
// The lesson + test UIs (loaded as classic scripts, not this module) read
// hints from here so the completion screen can point at the next NPC.
// Only used outside the 3D world; in it, the NPC says this (queueNpcHandoff).
window.PlayHints = {
  getNextHintForLesson: (lessonId) => npcForStep({ lessonId })?.nextHint || null,
  getNextHintForTest: (testId) => npcForStep({ testId })?.nextHint || null,
};

// ─── Lifecycle ───────────────────────────────────────────────────────────────
// What loads when (sizes: D:\AI\game\review\fix\loading, 2026-12-22):
//   1. before the first frame: the reception's furniture and pictures, the
//      player in their current look, the colleague to see first and whoever
//      stands close to the start (startRigs);
//   2. as soon as the reception shows: the other people in the reception, then
//      the furniture and people of the west rooms (awaitRig, whenDecoration);
//   3. when all of that is here: the next floor the player can go to
//      (prefetchNextFloor), never on a data-saving or very slow line;
//   4. during a lift ride: whatever that floor still misses (_loadFloor).
// A file that can't be loaded never stops the game: people fall back to the
// plain figures of makeCharacter, furniture to its plain builder.
function startRigs() {
  const ids = [];
  try { ids.push(currentPlayerRig()); } catch {}
  const saved = readPlayPos(), at = saved || LOBBY_SPAWN, floor = saved?.floor || 1;
  const awaited = awaitedNpcIds();
  try {
    const goal = getObjectiveRef();
    if (goal && (floorForChapterId(goal.chapterId) || 1) === floor) ids.push(rigOf(npcForStep(goal)));
    for (const n of NPCS) if (awaited.includes(n.id) && floorForNpcDef(n) === floor) ids.push(rigOf(n));
  } catch {}
  const near = isLowGraphics() ? 4 : 7;   // a phone starts with fewer people around
  const yaw = saved ? (saved.rot ?? Math.PI) : LOBBY_SPAWN.yaw;
  if (floor === 1) for (const n of NPCS) {
    if (floorForNpcDef(n) !== 1 || (n.epilogueOnly && !storyEnded())) continue;
    const dx = n.pos[0] - at.x, dz = n.pos[1] - at.z;
    const ahead = dx * Math.sin(yaw) + dz * Math.cos(yaw) > -1.5;   // whoever stands behind the camera can follow
    if (ahead && Math.hypot(dx, dz) < near) ids.push(rigOf(n));
  }
  return [...new Set(ids.filter(Boolean))];
}

// While the title page is read (app.js _warmPlay): put the files the office opens
// with into the browser's cache, two at a time and behind everything else. Nothing
// is unpacked yet, so the page stays smooth. Stops when the office opens: it asks
// for what is missing itself.
let _warmed = false;
async function warm() {
  if (_warmed || container || onThriftyLine()) return;
  _warmed = true;
  const loader = getAssetLoader();
  await loader.loadManifest();
  const urls = [...lobbyFiles(), ...startRigs().flatMap((id) => loader.filesFor(id)), ...surfaceFiles(officeChapterIds(1))];
  const next = async () => {
    while (urls.length && !container) {
      try { await (await fetch(urls.shift(), { priority: 'low' })).arrayBuffer(); } catch { return; }
    }
  };
  await Promise.all([next(), next()]);
}

let _startOverlay = null;
async function loadStart(overlay, left) {
  const loader = getAssetLoader();
  // Furniture, pictures and people download at the same time.
  const room = Promise.all([
    preloadDecorations(),
    // Floor 1's rooms are built in one go, so their pictures must be here first.
    trackItem('pictures', preloadSurfaces(officeChapterIds(1))),
  ]).catch((err) => console.warn('[play] furniture did not load:', err?.message || err));
  await loader.loadManifest();
  let people = Promise.resolve();
  if (loader.hasAnyAssets) {
    gltfAssetLoader = loader;
    loader.onAssetResolved = rigArrived;
    people = loader.warmCache(startRigs(), null, { prio: PRIO.START });
    // Only a rig without clips of its own needs the shared pack: a ?cast= trial.
    if (Object.keys(CAST_OVERRIDES).length) people = Promise.all([people, loader.loadAnimations()]);
  } else console.info('[play] no GLTF assets available in manifest; running procedural.');
  overlay.counted();
  await room;
  if (left()) return;
  overlay.setMessage('Building the reception');
  await nextPaint();
  if (left()) return;
  await buildWorld(left);
  if (left()) return;
  overlay.setMessage('Waiting for your colleagues');
  await people;
}

// The first picture used to be one freeze of over four seconds: 60 shader programs
// linked one after the other, 90 pictures and every model sent to the graphics
// card. Here the browser links them side by side while the loading screen moves,
// and the rest goes in small helpings. `loop` draws the first frame after this.
async function warmFirstFrame(left) {
  const target = scene;
  await warmDrawn(drawnNow(currentFloor), () => left() || scene !== target);
}
const _usedPrograms = new WeakSet();
// See-through and double-sided: three.js draws it twice and works out its shader key
// twice, on every frame. Rings, glows and panes are flat: once is the same picture.
function onePass(o) { for (const m of [].concat(o.material || [])) if (m.transparent && m.side === THREE.DoubleSide) m.forceSinglePass = true; }
// Low: pictures of 1024 pixels and more go to the graphics card at half that or less
// (a quarter of the memory). Only before their first use, and not where see-through
// edges would turn dark. The people have their own (characters/lod.js).
const LOW_PICTURE = 512;
function smallPictures(o) {
  if (!isLowGraphics() || o.isSkinnedMesh) return;
  for (const m of [].concat(o.material || [])) {
    if (m.transparent || m.alphaTest) continue;
    for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap']) {
      const t = m[k], im = t?.image;
      if (!im || im instanceof HTMLCanvasElement || t.isCompressedTexture || t.isRenderTargetTexture || renderer.properties.get(t).__webglInit) continue;
      if (im.complete === false || !(im.width > LOW_PICTURE) || (im instanceof ImageBitmap && t.flipY)) continue;
      const c = document.createElement('canvas'), by = LOW_PICTURE / Math.max(im.width, im.height);
      c.width = Math.max(1, Math.round(im.width * by)); c.height = Math.max(1, Math.round(im.height * by));
      const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height);
      t.image = c; t.needsUpdate = true;
    }
  }
}
function drawnNow(floor) {
  const drawn = new Set();
  scene.traverse(onePass);
  scene.updateMatrixWorld();
  scene.traverseVisible((o) => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material && o.layers.mask === 1) drawn.add(o); });
  // The far bodies (characters/lod.js) wait hidden.
  for (const c of scene.children) if (c.userData.floor === undefined || c.userData.crossFloor || c.userData.floor === floor) c.traverse((o) => { if (o.isSkinnedMesh) drawn.add(o); });
  return [...drawn];
}
// The same for any list of meshes: floor = null looks from where the player starts,
// else at that whole floor from above.
async function warmDrawn(drawn, stop, floor = null) {
  const r = renderer, target = scene;
  const buffer = postfx?.composer?.renderTarget1 || null;
  const rest = pacer(() => stop() || r !== renderer);
  for (let i = 0; i < drawn.length; i += 10) {
    const some = drawn.slice(i, i + 10);
    const was = r.getRenderTarget();
    r.setRenderTarget(buffer);
    // compile() only walks what it is given; the lights come from the scene.
    try { r.compile({ traverse: (f) => some.forEach(f), traverseVisible() {} }, camera, target); } catch (e) { console.warn('[play] shader warm-up skipped:', e); }
    r.setRenderTarget(was);
    if (!await rest()) return;
  }
  const seen = new Set();
  for (const o of drawn) {
    smallPictures(o);
    if (o.isSkinnedMesh && !o.boundingSphere) { o.computeBoundingSphere(); if (!await rest()) return; }
    for (const m of [].concat(o.material)) for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap', 'alphaMap', 'lightMap']) {
      const t = m[k];
      if (!t || seen.has(t) || !t.image || t.image.complete === false) continue;
      seen.add(t);
      try { r.initTexture(t); } catch { /* the first frame tries again */ }
      if (!await rest()) return;
    }
  }
  const until = performance.now() + 8000;
  while (performance.now() < until && r.info.programs.some((p) => !p.isReady())) {
    await new Promise((ok) => setTimeout(ok, 15));
    if (stop() || r !== renderer) return;
  }
  // Reading back what a new program needs (its uniforms) waits for the graphics card: one at a time.
  for (const p of [...r.info.programs]) { if (_usedPrograms.has(p)) continue; _usedPrograms.add(p); try { p.getUniforms(); } catch { /* the first use reports it */ } if (!await rest()) return; }
  // The shapes and the first use of each program: draw them once in portions, each
  // on layer 31, into a tiny picture, so that no portion takes long.
  const PART = 31, auto = r.shadowMap.autoUpdate, was = r.getRenderTarget();
  let eye = camera, small = null;
  if (floor !== null) {
    eye = new THREE.OrthographicCamera(-45, 45, 45, -45, 0.1, 60);
    eye.position.set(-8, floorBaseY(floor) + 30, 0); eye.rotation.x = -Math.PI / 2;
    if (buffer) { small = buffer.clone(); small.setSize(32, 32); }
  }
  scene.traverse((o) => { if (o.isLight) o.layers.enable(PART); });
  eye.updateMatrixWorld();
  for (let i = 0; i < drawn.length; i += 15) {
    const some = drawn.slice(i, i + 15);
    const mask = eye.layers.mask;
    for (const o of some) o.layers.enable(PART);
    try {
      eye.layers.set(PART);
      r.shadowMap.autoUpdate = false;
      r.setRenderTarget(small || buffer);
      if (floor !== null && !buffer) r.setViewport(0, 0, 32, 32);
      r.render(scene, eye);
    } catch (e) { console.warn('[play] first picture not prepared:', e); }
    eye.layers.mask = mask;
    r.shadowMap.autoUpdate = auto;
    r.setRenderTarget(was);
    if (floor !== null && !buffer) { const v = r.getSize(new THREE.Vector2()); r.setViewport(0, 0, v.x, v.y); }
    for (const o of some) o.layers.disable(PART);
    if (!await rest()) break;
  }
  small?.dispose();
  target.traverse((o) => { if (o.isLight) o.layers.disable(PART); });
}

// The next floor's models, once nothing else is downloading.
let _prefetchTimer = 0;
function prefetchNextFloor() {
  clearTimeout(_prefetchTimer);
  if (!scene || onThriftyLine()) return;
  if (modelsLoading()) { _prefetchTimer = setTimeout(prefetchNextFloor, 3000); return; }
  preloadPortraits();
  const badge = Math.max(1, Math.min(FLOORS_TOTAL, getProgress()?.badgeFloor || 1));
  const goal = getObjectiveRef();
  const wanted = [goal && floorForChapterId(goal.chapterId), currentFloor + 1, currentFloor - 1];
  const next = wanted.find((f) => f > 1 && f <= badge && !loadedFloors.has(f) && !_prefetched.has(f));
  if (next) {
    _prefetched.add(next);
    floorModels(next, PRIO.LATER);
    preloadSurfaces(officeChapterIds(next));
  }
  // Look again now and then: a passed test opens a floor.
  _prefetchTimer = setTimeout(prefetchNextFloor, next ? 3000 : 20000);
}
const _prefetched = new Set();

// The player can leave while the office is still loading: a start() whose number
// is no longer the current one stops at its next step.
let _startNo = 0;
// One office at a time: { host, promise } from start() to stop(). The same host again
// joins the first call; another host closes the first office completely, or its keys
// and its loading screen would stay behind (beta W40, W41).
let _office = null;
export function start(host) {
  if (_office?.host === host) return _office.promise;
  if (_office) stop();
  const no = ++_startNo, left = () => no !== _startNo;
  const overlay = createLoadingOverlay();
  const office = _office = { host, promise: null };
  office.promise = openOffice(host, left, overlay)
    .catch((e) => { if (left()) return; stop(); throw e; })   // app.js offers "Try again"
    .finally(() => { overlay.hide(); if (_startOverlay === overlay) _startOverlay = null; });
  return office.promise;
}
async function openOffice(host, left, overlay) {
  container = host;
  promptEl = document.getElementById('play-prompt');
  dialogueEl = document.getElementById('play-dialogue');
  clock = new THREE.Clock();
  danceUntil = 0;
  jumpRequested = false;
  // Ask the hardware before building anything: `antialias` is fixed at
  // renderer construction and the scene bakes in light counts, so a verdict
  // that arrives later can only be half-applied. Returns a reason string when
  // it downgrades, null when it leaves the decision to the frame sampler.
  try {
    const why = probeHardware();
    if (why) console.info('[play] starting in low graphics mode —', why);
  } catch {}
  setupRenderer();
  overlay.show('Loading the reception');
  overlay.offerExit(() => window.App?.navigate('dashboard'));
  _startOverlay = overlay;
  await loadStart(overlay, left);
  if (left()) return;
  const rest = pacer(left);
  buildPlayer();
  if (!await rest()) return;
  npcMeshes = [];
  for (const def of npcDefsForFloor(1)) { spawnNPC(def); if (!await rest()) return; }
  // FIN-07: post-finale sessions get the epilogue lobby (Maya's chair
  // beside Ines's). Maya + the new arrival already spawned correctly via
  // floorForNpcDef / epilogueOnly; this only adds the cosmetic chair.
  if (storyEnded()) applyEpilogueState();
  syncCaseFile();
  // Expose a tiny NPC mutation API for the in-game editor (Phase 2).
  // Editor uses these to spawn / despawn / list characters without a
  // circular import.
  try {
    window.__playApi = {
      spawnNpcFromDef: (def) => {
        spawnNPC(def);
        return npcMeshes[npcMeshes.length - 1];
      },
      removeNpcMesh: (mesh) => {
        const idx = npcMeshes.indexOf(mesh);
        if (idx >= 0) npcMeshes.splice(idx, 1);
        scene.remove(mesh);
      },
      getHandBuiltNpcs: () => NPCS,
      // Re-derive collider AABBs from the live window.ROOMS data.
      // Editor calls this after every drag / resize / paste so the
      // player can't walk through a moved desk's old footprint.
      rebuildColliders: () => rebuildColliders(),
      // Lets the in-world overlay re-fire the promotion ceremony after a
      // test taken in the overlay (the play scene stayed alive, so start()'s
      // one-shot check never re-ran). Flag-gated → safe no-op otherwise.
      maybeRunPromotionCeremony: () => maybeRunPromotionCeremony(),
      // The NPC's "where to next" line once the lesson window has closed.
      // Later than the ceremony's 400 ms start, so a promotion goes first.
      queueNpcHandoff: () => queueNpcHandoff(600),
    };
    // World audit (scripts/audit/world.mjs): read-only access to the built
    // scene, only when the page was opened with ?audit=world.
    if (new URLSearchParams(location.search).get('audit') === 'world') {
      window.__playApi.worldState = () => ({
        THREE, scene, colliders, npcMeshes, player, camera, cameraWalls: () => _filteredCameraWalls(),
        PLAYER_RADIUS, FLOOR_HEIGHT_Y, FLOOR_M_INDEX, TALK_RANGE: 2.4, dialogueCamera: dlgCam,
        floorBaseY, loadFloor, garden, stations, way, batcher: () => batcher, spawnPlayerOnFloor, look: (yaw) => { cameraYaw = yaw; },
        // build a floor if needed and show it the way the game does on arrival
        // the real dialogue functions, for the voice pack (scripts/tts/build-voice-pack.mjs)
        talk: {
          npcs: () => {
            const byId = new Map();
            for (const n of NPCS) byId.set(n.id, n);
            (window.CURRICULUM || []).forEach((c, i) => {
              if (!HAND_BUILT_CHAPTER_IDS.has(c.id) && !c.capstone) for (const n of generateChapterNPCs(i)) byId.set(n.id, n);
            });
            for (const m of npcMeshes) if (m.userData?.npc) byId.set(m.userData.npc.id, m.userData.npc);
            return [...byId.values()];
          },
          openDialogue, showHeroBeat, closeDialogue, openHandoffDialogue, openInspectCard, pendingSceneFor,
          isSceneActive, getObjectiveRef, floorForChapterId, ambientLineForSlot,
          // For the voice pack: any set of beats, and the lines of the ceremony.
          runBeats: (def) => runScene(def, {}), runFinaleLines: (lines) => finaleStage().runLines(lines, () => {}),
          setFloorNumber: (f) => { currentFloor = f; },
        },
        showFloor: async (f) => { await loadFloor(f); currentFloor = f; applyFloorVisibility(); },
      });
    }
  } catch {}
  mountHud({ host: container, canvas: renderer.domElement, dialogueEl, reduced: reducedMotion() });
  mountHudInfo();
  mountHints({
    host: container, say: announceGuide, busy: (on) => { _hintToastActive = on; },
    // Never over a tip, a conversation or a window: it waits, and comes back after. In a low
    // window with a keyboard hints stand at the bottom edge, where the "press E" line goes first.
    wait: () => inputLocked || isHudInfoOpen() || ceremony?.isActive?.() || isSceneActive() || !!topLayer()
      || (innerHeight <= 560 && document.body.dataset.ccqInput === 'keys' && promptEl?.classList.contains('visible'))
      || !!document.querySelector('.play-promotion-toast, .modal-overlay, .play-view.gd-act'),
  });
  setupInput();
  // Restore the player's saved floor (sessionStorage.ccq_play_pos.floor)
  // so reloads keep them on the same floor they left. Lazy-builds the
  // floor first if it hasn't been built this session.
  if (!currentFilm()?.replay) await _restoreSavedFloor();   // the film is shot on floor 1
  if (left()) return;
  // Behind the player and looking the same way, from the first frame.
  cameraYaw = readPlayPos()?.yaw ?? player.rotation.y;
  cameraPitch = 0;
  cameraDist = _camSmoothDist = 6.5;
  camera.position.set(player.position.x - Math.sin(cameraYaw) * cameraDist, floorBaseY(currentFloor) + 3.4,
    player.position.z - Math.cos(cameraYaw) * cameraDist);
  // Apply the initial zone preset so the first frame renders with proper
  // lighting; subsequent transitions are picked up by update().
  if (lighting) {
    const idx = currentZoneIndex();
    lighting.applyPreset(idx >= 0 ? idx : 0);
    lastZoneIdx = idx >= 0 ? idx : 0;
    // Initial ambience bed. If the audio context is still locked (no
    // gesture yet) this records the pending zone; the 1 Hz tickAmbience
    // poll in update() starts the bed after the unlock.
    if (currentFloor !== FLOOR_M_INDEX && !currentFilm()) {
      try { startAmbience(lastZoneIdx); } catch {}
    }
  }
  // Time-of-day modulates the current preset (intensity, sun, sky, exposure).
  if (!await rest()) return;
  timeOfDay = new TimeOfDay({ lighting, skyDome, renderer, receptionWindows });
  timeOfDay.tick(performance.now());
  // Image-based lighting (Phase 1): a prefiltered sky env map so every
  // MeshStandardMaterial gains real reflections (marble, glass, brass, metal).
  // Baked once at a moderate brightness — see envProbe.js for why no light
  // rebalance is needed. Guarded so a PMREM failure never breaks world entry.
  // Skipped entirely in low mode: the PMREM bake is a one-off cost, but the
  // env lookup it enables is per-fragment in every MeshStandardMaterial.
  try {
    if (!isLowGraphics()) {
      if (!_envTexture && renderer) _envTexture = buildSkyEnvTexture(renderer);
      if (_envTexture) {
        scene.environment = _envTexture;
        // Reflections only. At full strength the blue sky also lit every floor
        // and wall: high came out 20-55 levels brighter and bluer than low.
        scene.environmentIntensity = 0.1;
      }
    }
  } catch (e) { console.warn('IBL env build failed', e); }
  if (!await rest()) return;
  // Live world: routines for Marcus/Aisha/Linda + a few ambient workers.
  // The ambient workers double as E-to-talk flavor NPCs (SYS-04) — they
  // get name tags + act-gated lines and register into npcMeshes.
  liveAgents = new LiveAgents({
    scene, npcMeshes, makeCharacter, isMobile: isLowGraphics(),
    makeNameTag: makeNpcNameTag,
    ambientLineForSlot,
    onSpawn: awaitRig,
    colliders: () => colliders,
  });
  await breathe(); if (left()) return;
  _prefetched.clear();
  _portraitsFloor = 0;
  window.Portraits?.load();   // the list only; a picture comes when its owner speaks
  _prefetchTimer = setTimeout(prefetchNextFloor, 5000);
  dlgCam = createDialogueCamera({
    scene: () => scene, camera: () => camera, player: () => player,
    people: () => npcMeshes.filter(m => (m.userData.floor || 1) === currentFloor && m.visible),
    walls: () => _filteredCameraWalls().filter(w => w.visible),
    dialogue: () => dialogueEl, view: () => container, calm: reducedMotion,
    clutter: () => [_objRing, _ring2],   // the marker on whoever is next: a beam through their face
  });
  stage = createStage({
    player: () => player, camera: () => camera, agents: () => liveAgents,
    framed: () => !!dlgCam?.active,
    npcs: () => npcMeshes.filter(m => (m.userData.floor || 1) === currentFloor),
    mark: stageMark, calm: reducedMotion,
    // Two shots with a camera of their own: the faces at the water cooler (twist 1) and the
    // elevator Ines points at, which the lobby's floor sign hides from where she stands.
    stand: (name) => (currentFloor !== 1 ? null : name === 'cooler' ? new THREE.Vector3(-8.1, floorBaseY(1) + 1.7, 0.9)
      : name === 'elevator' ? new THREE.Vector3(5.6, floorBaseY(1) + 1.65, -6.2) : null),
    cinema: (on) => container?.closest('.play-view')?.classList.toggle('play-shot', on),
    tap: () => { for (let i = 0; i < 4; i++) setTimeout(() => { try { playUi('hover'); } catch {} }, 60 + i * 210); },
  });
  // Scripted scene runner (SYS-03) — shares the dialogue card chrome.
  initSceneRunner({
    getDialogueEl: () => dialogueEl,
    setSpeaker: (sp) => {
      const who = sp?.as || sp?.name;   // Ines Kedash is Ines
      _currentVoiceProfile = voiceProfileByName(who);
      const mesh = npcMeshes.find(m => m.userData?.npc?.name === who && m.visible && (m.userData.floor || 1) === currentFloor) || null;
      stage?.speak(mesh);
      dlgCam?.focus(mesh);   // 'You' and voices off keep the shot they answer
    },
    startTypewriter,
    skipTypewriter,
    playUi,
    setInputLocked: (v) => { inputLocked = !!v; if (!v) { stage?.end(); dlgCam?.release(viewAfterTalk()); } },
    // PORT-01: the picture of a beat's speaker, matched by NPC name ('You' is
    // the player). Without one the beat's emoji stays.
    showPortrait: (el, sp) => {
      if (!sp?.name) return;
      const you = sp.name === 'You', who = sp.as || sp.name;
      const mesh = you ? player : npcMeshes.find(m => m.userData?.npc?.name === who);
      applyPortraitImage(el, mesh, you ? 'hero' : `name:${who}`, portraitFileByName(who));
    },
    clearPortrait: () => clearBust(dialogueEl),
  });
  // Document viewer (SYS-05) — overlays ABOVE the dialogue card. While
  // a scene is active it must not release the scene's input lock on
  // close, hence isSceneActive is injected.
  initDocViewer({
    playUi,
    setInputLocked: (v) => { inputLocked = !!v; },
    isSceneActive,
  });
  registerSceneActions({
    // Ines's line in the ending: first the painting she talks about, then her.
    finale_painting: () => ceremony?.finale?.showPainting(),
    // Where people turn and point is written into the lines themselves
    // (staging.js); these handlers do what a line cannot.
    // The elevator Ines predicted comes down empty ({watch:elevator} in the same beat).
    ines_elevator: () => { elevatorRef?.comeDown?.(reducedMotion() ? 1 : 3000); },
    // The last line of the game: Ines stands next to whoever just came in.
    epilogue_ines: () => {
      const kid = _findNpcMesh('ines'), nh = _findNpcMesh('newhire');
      if (!kid || !nh || !player) return;
      const a = Math.atan2(player.position.x - nh.position.x, player.position.z - nh.position.z) + 0.75;
      kid.userData._visit = { id: 'ines', scene: 'epilogueArrival', home: { x: kid.position.x, z: kid.position.z, ry: kid.rotation.y } };
      kid.position.set(nh.position.x + Math.sin(a) * 0.95, kid.position.y, nh.position.z + Math.cos(a) * 0.95);
      kid.rotation.y = Math.atan2(nh.position.x - kid.position.x, nh.position.z - kid.position.z);
      dlgCam?.focus(kid, true);
    },
    // TWIST 1 staging — every actor lookup is guarded: the scene plays
    // fine (dialogue only) if any stage actor is missing.
    twist1_point: () => {
      // Route blue-folder guy toward the cooler pair; he holds there
      // facing the pair long past the scene, then resumes his loop.
      try {
        liveAgents?.sendTo?.('folderman', [-8.2, -3.0], Math.atan2(-9.5 - (-8.2), -2.8 - (-3.0)), 75);
      } catch {}
    },
    twist1_exchange: () => {
      const find = (id) => npcMeshes.find(m => m.userData?.npc?.id === id);
      const fm = find('folderman'), tn = find('tania'), pr = find('partner');
      // A player who reads fast gets here before he does: put him two steps
      // from the cooler, before the camera turns that way.
      if (fm && Math.hypot(fm.position.x + 8.2, fm.position.z + 3) > 1.8) fm.position.set(-6.5, fm.position.y, -2.7);
      setTimeout(() => { if (fm) showSpeechBubble(fm, 'Busy week. They say the new cohort starts soon.', { holdMs: 2000, fadeMs: 400 }); }, 1000);
      setTimeout(() => { if (pr) showSpeechBubble(pr, 'Did you see the Q3 numbers?', { holdMs: 1700, fadeMs: 400 }); }, 3500);
      setTimeout(() => { if (tn) showSpeechBubble(tn, 'Ha! Ha ha. Haaaa.', { holdMs: 1700, fadeMs: 400 }); }, 5600);
    },
    // "You're the seventh." — one-shot anomaly swell under the reveal beat.
    seventh_sting: () => { try { playAnomalySting(); } catch {} },
    // TWIST 2 (TWIST2-01): "Mm. Open the file." — the annotated
    // client-profiles.md slides over the dialogue card. The delay lets
    // the line land first; the doc viewer never touches scene state.
    // A beat's `first`: the scene waits until the page is closed.
    twist2_ledger: () => new Promise((read) => {
      setTimeout(() => {   // the player has just pressed "Open client-profiles.md"
        const doc = window.STORY_DOCS?.client_profiles;
        if (!doc || !isSceneActive()) { read(); return; }
        openDocument({ title: doc.title, body: doc.body || '', onClose: read });
        Story.markCollectibleRead?.('client_profiles');
        recordDoc('client_profiles');
      }, 150);
    }),
  });
  // Re-apply floor visibility now that NPCs (incl. liveAgents extras)
  // have been added to the scene — buildWorld's initial pass ran before
  // these meshes existed.
  applyFloorVisibility();
  // Name tags: near people in sight only (updated in loop(), once the camera
  // stands where the frame is drawn from).
  nameTags = new NameTagSystem({
    camera, npcMeshes, player: () => player, walls: visibleCameraWalls,
  });
  // Build the post-fx pipeline AFTER renderer/scene/camera exist; sync
  // initial bloom/vignette values to the current zone preset.
  // In low mode there is no composer at all — the loop falls through to a
  // plain renderer.render(). Bloom alone is a bright-pass plus five blur
  // mip levels plus a composite, every frame, at full resolution.
  if (isLowGraphics()) {
    postfx = null;
  } else {
    postfx = new PostFxPipeline(renderer, scene, camera, { mobile: isMobile() });
    if (lighting) postfx.applyPreset(lighting.getPostFx());
    // Re-sync size in case container has actual dimensions now.
    if (container) postfx.resize(container.clientWidth, container.clientHeight);
  }
  // Dust motes (desktop only — mobile gets count=0 and renders nothing).
  dust = new DustMotes(scene, { mobile: isLowGraphics() });
  // What stands still, in a few big pieces (world/batch.js): before anything is sent to the graphics card.
  batcher = new Batcher(scene, { low: isLowGraphics(), skip: (o) => o === player || npcMeshes.includes(o) || o.userData._isNpc,
    ready: (mesh) => (_covered || _dark || _startOverlay ? null : warmShaders(mesh)) });
  await batcher.bake(currentFloor, pacer(left)); if (left()) return;
  if (isLowGraphics()) smallLamps(false);
  await warmFirstFrame(left);
  if (left()) return;
  gltfAssetLoader?.request('maya', PRIO.NEAR);  // the portrait on the reception wall
  // Audio: attach unlock listeners (no-op once unlocked) and start zone music.
  audio.ensureUnlocked(document.body);
  // Mount the audio settings gear inside the play container so it lives
  // alongside the back button and tier badge.
  mountAudioSettings(container);
  // After "Dashboard" and the labels, so Tab goes through the corners left to right.
  document.getElementById('play-badge-hud')?.after(document.getElementById('play-audio-gear'));
  document.getElementById('hud-bar')?.after(document.getElementById('play-audio-panel'));
  watchSettings();
  // No outfit picker (owner, 2026-12-19): the look follows the level. A level-up
  // that reaches a new look swaps the rig in place (refreshPlayerRig).
  playerRigShown = currentPlayerRig();
  // ─── In-world lesson overlay (Pillar 3) ────────────────────────────
  mountLessonOverlay({
    setInputLocked: (b) => { inputLocked = !!b; },
    duckMusic:      () => { try { audio.duckMusic?.(0.5); } catch {} },
    restoreMusic:   () => { try { audio.duckMusic?.(1.0); } catch {} },
  });
  // If after 1.5s the audio is still locked (mobile autoplay restriction),
  // surface a brief hint. Auto-removes once a tap unlocks the context.
  setTimeout(() => {
    if (left() || audio.isUnlocked()) return;
    showHint(inputMode() === 'touch' ? '🔊 Tap anywhere to turn the sound on.' : '🔊 Click or press a key to turn the sound on.', { until: () => audio.isUnlocked(), keep: false });
  }, 1500);
  // The opening film, if it is still on: the first card waits for its end.
  const film = currentFilm();
  if (film) {
    inputLocked = true;
    film.done.then(() => { if (!left() && !film.replay) showIntro(); });
  } else showIntro();
  // If the player just finished a lesson or test in another view, its NPC
  // tells them where to go next (after the ceremony check below has run).
  queueNpcHandoff(1000);
  // ── Ceremony manager — replaces the simple dance trigger ───────────
  ceremony = new CeremonyManager({
    getPlayer: () => player,
    getCamera: () => camera,
    getScene:  () => scene,
    getNpcMeshes: () => npcMeshes,
    setInputLocked: (b) => { inputLocked = !!b; if (!b) _settingsShutAt = performance.now(); },   // the click that skips it is no walk
    setDanceUntil: (ms) => { danceUntil = ms; },
    audio: {
      playFanfare: () => playLevelUpFanfare(),
      playCheer:   (sec) => playCrowdCheer(sec),
      playPpPing:  () => playPpPing(),
    },
  });

  // Trigger ceremony if the player just passed a test (`ccq_promotion_for`).
  if (!film) maybeRunPromotionCeremony();

  // ── Admin-gated room editor (Phase 2) ──────────────────────────────
  // Toolbar mounts hidden by default; it auto-shows when
  // sessionStorage.ccq_admin === '1' (set by app.js after the
  // passcode prompt). Toggling Edit Rooms swaps gameplay for the
  // selection / TransformControls flow in play/editor/roomsEditor.js.
  mountEditorToolbar({
    container,
    onEnter: () => {
      enterRoomEdit({
        scene, camera, renderer, container,
        // suspendGameInput intentionally omitted — gameplay movement
        // (WASD / joystick / Q/E camera yaw / middle-mouse + touch
        // look / scroll zoom) stays live during edit mode so the
        // user can drive the camera around to inspect placements.
        // The actions that DO get blocked (E-interact NPC dialogue,
        // Space-jump, door-tests) check isRoomEditorActive() at
        // their fire sites instead.
      });
    },
    onExit: () => {
      exitRoomEdit();
      // Belt-and-suspenders reset: regardless of what the editor's
      // own cleanup did, force every input-related module-scope flag
      // back to its idle state. The previous reliance on the
      // suspendGameInput closure release alone produced "can't move
      // or rotate camera after Resume Play" reports.
      inputLocked = false;
      mouseLook = false;
      if (cameraTouches?.clear) cameraTouches.clear();
      for (const k in keys) keys[k] = false;
      jumpRequested = false;
    },
    onExport: () => exportRoomLayout(),
    onSavePermanently: () => savePermanentlyEdits(),
  });

  _playStartMs = performance.now();
  // From here on a reload comes back to the office (see LIVE_KEY).
  try { sessionStorage.setItem(LIVE_KEY, '1'); sessionStorage.removeItem('ccq_office_tries'); } catch {}
  loop();
  // The first pictures (the shadow map, the people's shaders) still under the card.
  await nextPaint(); await nextPaint(); await nextPaint();
  if (left()) return;
  overlay.hide();
  _startOverlay = null;
  if (film && currentFilm() === film) film.attach(new FilmStage(filmStageApi()));
  // After a reload: the lesson, test or station that was open.
  try { if (!inputLocked && !restoreLessonOverlay()) stations?.resume(); }
  catch (e) { console.error('[play] what was open could not be reopened:', e); }   // the office itself runs
}

// While the office is open this tab remembers it, so a reload comes back to it
// (App._startHistory reads the flag and takes it away before the office is built).
const LIVE_KEY = 'ccq_play_live';
window.addEventListener('pagehide', savePlayPos);

// The places story cues name ({look:portrait}); any NPC id works as well.
function stageMark(name) {
  const y = floorBaseY(currentFloor);
  if (name === 'cooler') return new THREE.Vector3(-9.0, y + 1.5, -3.0);        // the pair standing at it
  if (name === 'portrait') return ceoPortraitGroup ? ceoPortraitGroup.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(-6.3, y + 2.4, -10.7);
  if (name === 'board') return new THREE.Vector3(-2.9, y + 1.95, -6.2);       // floor M's seven cards
  if (name === 'monitors') return new THREE.Vector3((player?.position.x || 0) - 1, y + 2, -11.5);   // floor M's north wall
  if (name === 'elevator') return new THREE.Vector3(12.0, y + 1.25, -7.6);
  const m = _findNpcMesh(name);
  return m ? new THREE.Vector3(m.position.x, m.position.y + 1.4, m.position.z) : null;
}

// What passing a chapter opened, in plain words.
function showCelebrationToast(chapterId) {
  const list = window.CURRICULUM || [], i = indexForChapterId(chapterId);
  if (!container || i < 0) return;
  // The optional chapter is never "the next one": the main path goes round it.
  const side = list[i].sideQuest ? null : list[i + 1]?.sideQuest ? list[i + 1] : null;
  const next = list[i].sideQuest ? null : side ? list[i + 2] : list[i + 1];
  let text = `${list[i].sideQuest ? `${sideName(chapterId)}, ` : ''}“${list[i].title}”${list[i].sideQuest ? ',' : ''} passed.`;
  if (next) {
    const n = list.indexOf(next);
    const from = floorForChapterId(chapterId), to = floorForChapterId(next.id);
    text += ` Chapter ${n + 1}${side ? '' : `, “${next.title}”,`} is open`
      + (next.id === CAPSTONE_ID ? ' at the Product Lab bench on floor 1.' : to !== from ? `: the elevator now goes to floor ${to}.`
        : n < 4 ? ` in the ${['', 'Knowledge Library', 'File Workshop', ZONE_THEMES[3]?.title || 'next room'][n]}.` : ` by the CH${String(n + 1).padStart(2, '0')} sign.`);
    if (side) text += ` ${sideName(side.id)} is open too, by the CH${String(i + 2).padStart(2, '0')} sign: you can skip it.`;
  }
  showHintToast(`✅ ${text}`);
}

// ─── Elevator modal + floor transitions ──────────────────────────────────────
// Wired from setupInput() so the listeners are attached after the DOM
// renders. openElevatorModal builds the floor buttons each time using
// the player's current badgeFloor (from Progress) for gating.

function wireElevatorModal() {
  const modal = document.getElementById('play-elevator-modal');
  if (!modal) return;
  const cancelBtn = document.getElementById('elev-cancel');
  if (cancelBtn) cancelBtn.addEventListener('click', closeElevatorModal);
}

// Floor M: once the last chapter is passed and Marcus has had his word at the door.
const floorMOpen = () => isTestDone('ch17-test') && Story.sceneSeen('marcusDoor');
function openElevatorModal() {
  const modal = document.getElementById('play-elevator-modal');
  if (!modal) return;
  const progress = window.App?.progress || (window.Progress?.load?.() || { badgeFloor: 1 });
  const badge = Math.max(1, Math.min(FLOORS_TOTAL, progress.badgeFloor || 1));
  const cap = document.getElementById('elev-badge-cap');
  if (cap) cap.textContent = String(badge);
  const capLine = cap?.closest('.elev-badge-line');
  if (capLine) capLine.innerHTML = badge > 1 ? `Your badge opens floors 1 to <span id="elev-badge-cap">${badge}</span>${floorMOpen() ? ', and M' : ''}` : 'Your badge opens floor <span id="elev-badge-cap">1</span>';
  const list = document.getElementById('elev-floors');
  if (list) {
    list.innerHTML = '';
    // List floors top-down so F4 is at the top.
    for (let f = FLOORS_TOTAL; f >= 1; f--) {
      const locked = f > badge;
      const isCurrent = f === currentFloor;
      const btn = document.createElement('button');
      btn.className = 'elev-floor-btn' + (locked ? ' locked' : '') + (isCurrent ? ' current' : '');
      const themeTitle = floorThemeName(f);
      btn.textContent = `Floor ${f}: ${themeTitle}${isCurrent ? '  (here)' : ''}`;
      if (locked) {
        const gate = window.Layout?.chapterThatOpensFloor?.(f);
        btn.insertAdjacentHTML('beforeend', window.Icons.svg('lock') + '<span class="sr-only">, locked</span>'
          + (gate ? `<span class="elev-why">Opens when you pass ${escapeHtml(gate.title)} (chapter ${gate.number})</span>` : ''));
      }
      if (!locked && !isCurrent) {
        btn.addEventListener('click', () => requestFloorChange(f));
      } else {
        btn.disabled = true;
      }
      list.appendChild(btn);
    }
    // FIN-01: the slot below F1. No row until there is something to say about it:
    // Marcus mentions it after the optional chapter, and it lights up as 'M'
    // (floorMOpen). Story-gated, not badge-gated.
    const mBtn = document.createElement('button');
    if (floorMOpen()) {
      const here = currentFloor === FLOOR_M_INDEX;
      mBtn.className = 'elev-floor-btn elev-floor-m' + (here ? ' current' : '');
      mBtn.textContent = `M${here ? '  (here)' : ''}`;
      if (here) mBtn.disabled = true;
      else mBtn.addEventListener('click', () => requestFloorChange(FLOOR_M_INDEX));
    } else {
      mBtn.className = 'elev-floor-btn elev-floor-blank';
      mBtn.textContent = 'No name, not lit yet';
      mBtn.disabled = true;
    }
    if (floorMOpen() || Story.sceneSeen('beat16')) list.appendChild(mBtn);
  }
  modal.classList.add('visible');
  inputLocked = true;
  // First floor that can be chosen, else Cancel: the keyboard starts in the panel.
  (modal.querySelector('.elev-floor-btn:not([disabled])') || document.getElementById('elev-cancel'))?.focus();
}

function closeElevatorModal() {
  const modal = document.getElementById('play-elevator-modal');
  if (modal) modal.classList.remove('visible');
  inputLocked = false;
}

function floorThemeName(f) {
  return ({ 1: 'Onboarding', 2: 'Operations', 3: 'Architect', 4: 'Executive' })[f] || `Floor ${f}`;
}

async function requestFloorChange(targetFloor) {
  if (targetFloor === currentFloor) { closeElevatorModal(); return; }
  closeElevatorModal();
  inputLocked = true;
  dropPrompt();
  // TWIST2-01: the first Floor-4 ride after the truth (T5+) gets a
  // clearance chime — the building acknowledging the new tier. One-shot
  // via a persisted Story flag, marked up front like CURTAIN-01.
  if (targetFloor === 4 && Story.getTier() >= 5 && !Story.getFlag('floor4_chime')) {
    Story.setFlag('floor4_chime');
    playClearanceChime();
  }
  // AUDIO-02: the ride down to Floor M is silent — fade the zone music
  // AND the ambience bed out for the descent and mark arrival with a
  // lower, slower chime. Leaving M re-arms the zone-music detector so
  // both restart on arrival.
  if (targetFloor === FLOOR_M_INDEX) {
    _rideToM = true;
    try { audio.musicPlace('secret'); } catch {}
    try { stopAmbience(600); } catch {}
    playFloorMChime();
  }
  const leavingFloorM = currentFloor === FLOOR_M_INDEX;
  // CURTAIN-01: on the very first ride up to Floor 2, the lobby breaks
  // character for two seconds — every visible NPC turns to watch the
  // player board. Marked seen up front so a mid-beat exit can't replay
  // it; timeout-based so there's no stuck state.
  if (targetFloor === 2 && currentFloor === 1 && !Story.sceneSeen('curtain1')) {
    Story.markSceneSeen('curtain1');
    curtainUntil = performance.now() + 2000;
    await new Promise(res => setTimeout(res, 2100));
  }
  const fade = document.getElementById('play-fade');
  if (fade) fade.classList.add('opaque');
  // Snap the cab to the target floor so the camera reveal lands on it.
  if (elevatorRef?.snapCabToFloor) elevatorRef.snapCabToFloor(targetFloor);
  // Lazy-build the target floor on its first visit. Awaiting here is
  // safe because input is locked and the fade is opaque — the user
  // sees the loading overlay (createLoadingOverlay inside loadFloor)
  // on top of the black fade.
  if (!loadedFloors.has(targetFloor) || needsWarm(targetFloor)) {
    const rideScene = scene;
    if (fade) await new Promise((r) => setTimeout(r, 420));   // the dark first (.play-fade takes 0.4 s)
    if (scene !== rideScene) return;
    _dark = true;
    await loadFloor(targetFloor);
    if (scene !== rideScene) return;   // left the 3D view while the floor loaded
  }
  // Rides to/from the mezzanine hold the black a beat longer — the slot
  // below '1' going somewhere should feel like leaving the map.
  const rideMs = (targetFloor === FLOOR_M_INDEX || currentFloor === FLOOR_M_INDEX) ? 1600 : 450;
  // Elevator travel SFX — motor ramp + cable shoosh sized to the ride.
  // Fires at the actual ride start (after any first-visit floor load) and
  // ends as the doors open, so Floor-M arrival silence stays intact.
  try { playElevatorRide(rideMs / 1000 + 0.25); } catch {}
  setTimeout(() => {
    _dark = false;
    if (!scene) return;   // left the 3D view during the ride
    currentFloor = targetFloor; _rideToM = false;
    try { window.__playCurrentFloor = currentFloor; } catch {}
    // Re-arm the zone-music detector after a silent Floor-M stay — the
    // update() block restarts the music once currentFloor is normal again.
    if (leavingFloorM) lastZoneIdx = -1;
    applyFloorVisibility();
    spawnPlayerOnFloor(targetFloor);
    // Before the first picture: one frame under the old floor's number of lights would build every shader again.
    lighting?.applyPreset(currentZoneIndex());
    updateBadgeHud();
    if (_finaleComing) return;   // finale.js lifts the dark and gives the controls back
    if (fade) fade.classList.remove('opaque');
    setTimeout(() => { inputLocked = false; }, 450);
  }, rideMs);
}

// Move the player to a sensible spawn point on a given floor. The
// elevator door is at x=11, z=-7.6 on every floor; the player exits
// stepping west into the office. Also snaps the camera.
function spawnPlayerOnFloor(f) {
  if (!player) return;
  dlgCam?.cancel();
  // Default: east elevator, facing west. 5 m clear of the shaft: right at the
  // doors the wall behind squeezed the camera to a view straight down.
  let ex = f === FLOOR_M_INDEX ? 8.6 : 5.8, ez = -7.6, eyaw = -Math.PI / 2;   // Maya stands at x 4 on floor M
  if (_spawnOverride) {
    ex = _spawnOverride.x; ez = _spawnOverride.z; eyaw = _spawnOverride.yaw;
    _spawnOverride = null;
  }
  player.position.set(ex, floorBaseY(f), ez);
  player.userData.velocityY = 0;
  player.userData.grounded = true;
  player.rotation.y = eyaw;
  // Floor M: a little from the side, so that the player's back does not hide Maya.
  cameraYaw = eyaw + (f === FLOOR_M_INDEX ? (camera?.aspect < 0.8 ? 0.17 : 0.3) : 0);
  if (f === FLOOR_M_INDEX) cameraPitch = 0;
  if (camera) followCamera(Infinity);
}

function updateBadgeHud() {
  const progress = window.App?.progress || (window.Progress?.load?.() || { badgeFloor: 1 });
  // "F1" said nothing to a new player: write the floors out.
  const top = progress.badgeFloor || 1, el = document.querySelector('#play-badge-hud .badge-label');
  if (!el) return;
  // On a small screen only the numbers show: "1–3".
  const m = floorMOpen();
  el.innerHTML = top > 1 ? `<span class="hud-word">Floors </span>1<span class="hud-word"> to </span><span class="hud-dash">–</span>${top}${m ? '<span class="hud-word">, and M</span><span class="hud-dash">, M</span>' : ''}` : '<span class="hud-word">Floor </span>1';
  el.parentElement.setAttribute('aria-label', top > 1 ? `Floors 1 to ${top}${m ? ', and M' : ''}` : 'Floor 1');
}

export function stop() {
  _startNo++; _office = null;
  _startOverlay?.hide(); _startOverlay = null;
  walker?.dispose(); walker = null;
  _settingsWatch?.disconnect(); _settingsWatch = null; _settingsHeld = false; _heldBefore = null;
  unmountHints(); unmountTopLayer();
  try { sessionStorage.removeItem('ccq_office_tries'); } catch {}
  clearTimeout(_handoffTimer);
  clearTimeout(_prefetchTimer);
  savePlayPos();
  try { sessionStorage.removeItem(LIVE_KEY); } catch {}
  if (currentTypewriter) { currentTypewriter.cancel(); currentTypewriter = null; }
  if (isSceneActive()) abortScene();
  dialogueHeroBeat = null;
  stage = null; dlgCam = null; hop = null; _finaleComing = false; _stoodSince = 0; _musicEnding = false; _rideToM = false;
  closeControls();
  unsubControls?.(); unsubControls = null;
  unmountHud();
  _promptRaw = ''; _saidGoal = '';
  if (blurListener) window.removeEventListener('blur', blurListener);
  if (raf) cancelAnimationFrame(raf);
  raf = null;
  if (resizeListener) window.removeEventListener('resize', resizeListener);
  if (keyDownListener) window.removeEventListener('keydown', keyDownListener);
  if (keyUpListener) window.removeEventListener('keyup', keyUpListener);
  if (wheelListener) window.removeEventListener('wheel', wheelListener);
  if (mouseDownListener) window.removeEventListener('mousedown', mouseDownListener);
  if (mouseMoveListener) window.removeEventListener('mousemove', mouseMoveListener);
  if (mouseUpListener) window.removeEventListener('mouseup', mouseUpListener);
  if (renderer?.domElement && cameraTouchStartListener) {
    window.removeEventListener('ccq-reset-view', viewResetListener);
    renderer.domElement.removeEventListener('touchstart', cameraTouchStartListener);
    renderer.domElement.removeEventListener('touchmove', cameraTouchMoveListener);
    renderer.domElement.removeEventListener('touchend', cameraTouchEndListener);
    renderer.domElement.removeEventListener('touchcancel', cameraTouchEndListener);
  }
  cameraTouches.clear();
  if (renderer) {
    if (renderer.domElement?.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
    renderer.dispose();
  }
  if (scene) {
    scene.traverse(obj => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach(m => { if (m.map) m.map.dispose(); m.dispose(); });
      }
    });
  }
  if (playerDesk) { playerDesk.close(); playerDesk = null; }
  if (garden) { garden.dispose(); garden = null; }
  if (stations) { stations.dispose(); stations = null; }
  clearTimeout(_freeTimer); _cold.clear(); _late.clear(); _covered = 0; _dark = false;
  batcher?.dispose(); batcher = null;
  if (ceremony) { ceremony.dispose(); ceremony = null; }
  if (liveAgents) { liveAgents.dispose(); liveAgents = null; }
  // The asset loader is a singleton that outlives this play session —
  // detach the upgrade hook so a straggler rig resolving after stop()
  // can't run the pass against the torn-down scene.
  try { getAssetLoader().onAssetResolved = null; } catch {}
  if (dust) { dust.dispose(); dust = null; }
  if (postfx) { postfx.dispose(); postfx = null; }
  if (lighting) { lighting.dispose(); lighting = null; }
  resetSampler();   // measure afresh next time; what was turned down stays down (quality.js)
  _shadowless = []; _lampsOff = [];
  try { audio.stopMusic(800); } catch {}
  try { updateServerHum(false); } catch {}
  try { unmountAudioSettings(); } catch {}
  try { unmountLessonOverlay(); } catch {}
  try { unmountCustomization(); } catch {}
  lastZoneIdx = -1;
  footstepAccum = 0;
  decoTickers = [];
  try { disposeEnv(_envTexture); } catch {}
  _envTexture = null;
  renderer = null; scene = null; camera = null;
  _ring2 = null; _calls = []; _callsAt = 0; _saidCall = '';
  _promo = null;
  _objRing = null; // disposed with the scene above; rebuilt on next start()
  clearInteractables();
  interactObjects = [];
  player = null; npcMeshes = []; interactionTarget = null;
  zoneDoors = [];
  ceoHearts = null;
  ceoPortraitGroup = null;
  ceoPlaque = null;
  floorMState = null;
  epilogueChairAdded = false;
  // Floors are rebuilt from scratch on the next start() — without this,
  // loadFloor() would no-op for previously-visited floors against the
  // fresh (empty) scene. Floor 1 is always built by buildWorld().
  loadedFloors.clear();
  loadedFloors.add(1);
  currentFloor = 1;
  badgePrinterGroup = null;
  houseRulesGroup = null;
  cxFolderGroup = null;
  readableNotes = [];
  curtainUntil = 0;
  keys = {}; touchVec = { x: 0, y: 0 };
  inputLocked = false;
  jumpRequested = false;
  danceUntil = 0;
}

// Swap the player's rig when their level has reached a new look. Called on
// level-up; a no-op when the look is unchanged or the play view isn't running.
let playerRigShown = null;
async function refreshPlayerRig() {
  if (!player || !scene) return;
  const rig = currentPlayerRig();
  if (!rig || rig === playerRigShown) return;
  try { await getAssetLoader().warmCache([rig]); } catch {}
  if (!player || !scene) return;
  const oldX = player.position.x, oldY = player.position.y, oldZ = player.position.z;
  const oldRot = player.rotation.y;
  const ud = player.userData;
  scene.remove(player);
  buildPlayer();
  player.position.set(oldX, oldY, oldZ);
  player.rotation.y = oldRot;
  player.userData.velocityY = ud.velocityY || 0;
  player.userData.grounded = ud.grounded !== false;
  playerRigShown = rig;
}

window.Play = { start, stop, warm, refreshPlayerRig, closeTop, hold, focusWorld };

// Bridge for non-module scripts (engine/achievements.js, ui/lesson.js, ui/test.js).
// These scripts can fire game audio without importing modules directly.
window.PlayAudio = {
  achievement: () => playAchievementChime(),
  // In the 3D office the fanfare and the new look wait for the promotion moment (checkLevelUp).
  levelUp:     () => { if (!scene) playLevelUpFanfare(); },
  ppPing:      () => playPpPing(),
  kcCorrect:   () => playKcCorrectTone(),
  kcIncorrect: () => playKcIncorrectTone(),
  uiClick:     () => playUi('click'),
  uiHover:     () => playUi('hover'),
  uiConfirm:   () => playUi('confirm'),
  uiCancel:    () => playUi('cancel'),
  cheer:       (d) => playCrowdCheer(d),
};
