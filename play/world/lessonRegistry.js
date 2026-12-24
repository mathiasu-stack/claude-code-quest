// lessonRegistry.js — per-chapter delivery configuration.
//
// Each entry says HOW the chapter's lesson is delivered: by an NPC
// (existing dialogue) or by an interactable object placed in the
// world. Onboarding chapters (1-2) stay NPC-delivered for warmth.
//
// Object positions are absolute world coordinates. Currently chapters
// 3-5 use object delivery placed in the existing Reception/Library
// zones; chapters 6+ stay NPC-delivered until those zones get rebuilt
// in a later run.

// One giver per lesson (critic, cycle 2: lesson 1 of a chapter could be started
// 40 m from its teacher). `channel: true`: the prop stands in the teacher's own
// room, gives the same lesson when it is the player's next step, and the compass
// points at whichever is nearer. Without it, the teacher gives the lesson and the
// prop only shows it again afterwards. No prop is ever ahead of the lesson order
// (propLock in play.js). `where` names the prop in its prompt.
export const LESSON_DELIVERY = {
  ch01: { delivery: 'npc',        npcId: 'linda'  },
  ch02: { delivery: 'npc',        npcId: 'noor'   },

  // Chapter 3 — CLAUDE.md Atrium. Computer kiosk beside the reception
  // counter — Aisha's desk (the previous host at y=1.0) was removed
  // with the lobby cleanup, so the computer is now grounded at y=0
  // (its builder includes a self-contained mini-desk) and relocated
  // to x=3, z=-8.5 — just east of the reception counter at
  // [-0.04, 0, -9.04], so it reads as a visitor info terminal rather
  // than a floating computer in the middle of the lobby.
  ch03: {
    delivery: 'computer',
    objectLocation: { floor: 1, position: [3, 0, -8.5] },
    uiStyle: 'terminal',
    chapterId: 'ch03', lessonId: 'ch03-l01',
    where: 'at the reception computer',
  },

  // Chapter 4 — Memory Vault. Whiteboard on the east interior wall of
  // floor-2's NE quadrant (ch04 slot, cx=13 / cz=13). Position Y is
  // floor-relative; spawn loop adds floorBaseY(2) = 4.5 at build time.
  // lookAt = -π/2 turns its face west (-X), into the room. It hangs on the
  // clear stretch between the picture (z 11.25) and the corner, at the
  // height of the other wall pieces.
  ch04: {
    delivery: 'whiteboard',
    objectLocation: { floor: 2, position: [17.83, 0.38, 14.4] },
    lookAt: -Math.PI / 2,
    uiStyle: 'whiteboard',
    chapterId: 'ch04', lessonId: 'ch04-l01',
    where: 'on the whiteboard', channel: true,
  },

  // Chapter 5 — Communications Hub. Phone on the reception desk.
  ch05: {
    delivery: 'phone',
    objectLocation: { floor: 1, position: [-1.4, 1.0, -7.5] },
    uiStyle: 'video',
    chapterId: 'ch05', lessonId: 'ch05-l01',
    where: 'on the desk phone',
  },

  // Chapter 6 — File Workshop. Book on the south reading table in the
  // new west-wing library (relocated when the library moved off the
  // south-of-reception slot).
  ch06: {
    delivery: 'book',
    objectLocation: { floor: 1, position: [-22, 0.78, -26] },
    uiStyle: 'book',
    chapterId: 'ch06', lessonId: 'ch06-l01',
    where: 'in the library book',
  },

  // Chapter 16 — NAS Capstone. Server rack moved to floor 4's NE back
  // corner (Kedash Protocol R-3a: the capstone server belongs upstairs,
  // near the ch16 cluster at (13,13), away from the elevator spawn).
  // Position y is floor-relative; the spawn loop adds floorBaseY(4).
  // lookAt faces the room interior from the corner.
  ch16: {
    delivery: 'server',
    objectLocation: { floor: 4, position: [16.2, 0, 16.2] },
    solid: [0.9, 0.9],
    lookAt: -Math.PI * 0.75,
    uiStyle: 'terminal',
    chapterId: 'ch16', lessonId: 'ch16-l01',
    where: 'at the server rack', channel: true,
  },

  // Chapter 10 — Model Engine Bay (floor 3). Used at the room's landmark,
  // the big engine (`lm_engine` in data/rooms.js, keep the two positions the
  // same). It used to be a console of its own on the exact spot where the
  // chapter's test colleague stands (13, 15).
  ch10: {
    delivery: 'modelConsole',
    objectLocation: { floor: 3, position: [12, 0, 3.8] },
    lookAt: Math.PI,
    uiStyle: 'terminal',
    chapterId: 'ch10', lessonId: 'ch10-l01',
    where: 'at the big engine', channel: true,
  },

  // Chapter 14 — Subagent Dispatch Floor (floor 4). The board (story clue:
  // the CYCLE cards) hangs on the back wall right behind the room's landmark,
  // `lm_dispatch_console`; the player uses it at the console (useAt = its
  // position in data/rooms.js).
  ch14: {
    delivery: 'dispatchBoard',
    objectLocation: { floor: 4, position: [4.7, 0.42, -17.83] },
    useAt: [5.4, -14.7], useRadius: 2.7,
    lookAt: 0,
    uiStyle: 'whiteboard',
    chapterId: 'ch14', lessonId: 'ch14-l01',
    where: 'on the dispatch board', channel: true,
  },

  // Chapter 15 — Guardrail Lab (floor 4). The panel is the control post of
  // the room's landmark, `lm_guardrail_gate` at (-5.5, 10.1): it stands beside
  // the gate and works from anywhere in front of it. solid = collider [w, d].
  ch15: {
    delivery: 'permissionsPanel',
    objectLocation: { floor: 4, position: [-3.75, 0, 9.9] },
    useAt: [-4.6, 9.9], useRadius: 2.4, solid: [0.9, 0.5],
    lookAt: Math.PI,
    uiStyle: 'terminal',
    chapterId: 'ch15', lessonId: 'ch15-l01',
    where: 'at the guardrail panel', channel: true,
  },

  // Chapters 7-9, 11-13 fall through to NPC delivery (default — see
  // generateChapterNPCs in play.js).
};

export function getDeliveryForChapter(chapterId) {
  return LESSON_DELIVERY[chapterId] || { delivery: 'npc' };
}
