// engine/layout.js — the ONE place that maps curriculum → building.
//
// Classic script (window.Layout), loaded before engine/progress.js, so the
// dashboard's badge math, play.js's floor/NPC placement and the audit suite
// (scripts/audit/*.cjs, which load this file into a vm sandbox) all compute
// the same answer. Pure functions of window.CURRICULUM: no THREE, no DOM.
//
// Before this file existed the floor math lived twice (play.js and
// progress.js), and lesson NPC slots were derived from the lesson id's
// numeric suffix, so a chapter's 6th/7th lesson walked through the wall
// (ch16-l07 was unreachable). Slots now come from the lesson's POSITION in
// chapter.lessons, and each room has a fixed capacity, which the audit
// enforces (see LESSON_CAPACITY).
(function () {
  const FLOORS_TOTAL = 4;
  const CHAPTERS_PER_FLOOR = 4;
  // Max lesson NPCs a chapter room can hold without crowding furniture.
  const LESSON_CAPACITY = 8;
  // Walkable half-extent of a 36×36 upper floor (clampMove's ±17.5) and the
  // NPC interaction radius (play.js proximity loop). An NPC is reachable iff
  // the walkable area comes within INTERACT_RADIUS of it.
  const OFFICE_WALK_HALF = 17.5;
  const INTERACT_RADIUS = 2.4;

  function curriculum() {
    return (typeof window !== 'undefined' && window.CURRICULUM) || [];
  }

  function indexForChapterId(chId) {
    return curriculum().findIndex(c => c.id === chId);
  }

  // Floor is determined by the chapter's position in CURRICULUM (display
  // order), not its id — ids stay stable across reshuffles.
  function floorForChapterIdx(idx) {
    if (idx < 0) return 1;
    return Math.min(FLOORS_TOTAL, Math.ceil((idx + 1) / CHAPTERS_PER_FLOOR));
  }

  function floorForChapterId(chId) {
    return floorForChapterIdx(indexForChapterId(chId));
  }

  // The chapter whose test opens floor `floor`: the last main chapter of the floor
  // below (progress.js applyBadgeBumpsIfDue; chapters open in order). → { id,
  // title, number } or null.
  function chapterThatOpensFloor(floor) {
    const all = curriculum();
    for (let i = (floor - 1) * CHAPTERS_PER_FLOOR - 1; i >= (floor - 2) * CHAPTERS_PER_FLOOR && i >= 0; i--) {
      if (all[i] && !all[i].sideQuest) return { id: all[i].id, title: all[i].title, number: i + 1 };
    }
    return null;
  }

  // Index of a lesson within its chapter (0-based), or -1.
  function lessonIndex(chapterIdx, lessonId) {
    const ch = curriculum()[chapterIdx];
    if (!ch || !lessonId) return -1;
    return ch.lessons.findIndex(l => l.id === lessonId);
  }

  // ── Floors 2–4: the four quadrant rooms ────────────────────────────────
  // Slot centres sit ~5 m inside each outer wall. rearZ is behind the
  // chapter desk, where the assessor stands.
  const OFFICE_SLOTS = [
    { cx: -13, cz: -13, face: 0,       rearZ: -15 },
    { cx:  13, cz: -13, face: 0,       rearZ: -15 },
    { cx: -13, cz:  13, face: Math.PI, rearZ:  15 },
    { cx:  13, cz:  13, face: Math.PI, rearZ:  15 },
  ];
  // Where each lesson's colleague stands: [x, z, facing in degrees], in lesson
  // order. 0° looks toward +z, 90° toward +x. Every spot belongs to a piece of
  // furniture in data/rooms.js (at a shelf, beside a desk, by the sofas), is at
  // least 2.5 m from the next person and 0.4 m clear of colliders. Move the
  // furniture and these move with it: then run layout.cjs and world.mjs.
  const SPOTS = {
    // Floor 1, west wing.
    1: [[-18.8, -14.9, 0], [-13.4, -20.9, 165], [-30.7, -20.9, 200], [-26.8, -24.1, -80]],                       // library: counter, two reading tables, shelves
    2: [[-31.3, -4.3, -75], [-18.9, 5.8, 80], [-31.4, 3.8, -100], [-25.4, 9.2, 150], [-13.1, 7.7, 70]],          // files: cabinets, table, shelves, credenza, shelves
    3: [[-29.5, 15.2, -80], [-19.6, 21.8, -95], [-31.4, 22.1, 65], [-13.1, 22.7, 100], [-17.3, 28.9, 80]],       // planning: desk, plan table, shelves, coffee, armchairs
    // Floor 2.
    4: [[-8.0, -12.1, 85], [-4.6, -10.8, 190], [-10.3, -16.2, 150], [-16.3, -11.2, 80], [-8.4, -7.4, 110], [-13.5, -3.7, -100]],
    5: [[4.4, -9.6, 175], [7.6, -13.4, -70], [10.3, -16.2, 200], [16.2, -14.5, -65]],
    6: [[-16.2, 9.9, 60], [-13.6, 11.9, 20], [-10.5, 13.3, -70]],                                                // Elena, Raj, Mei: "right beside me"
    7: [[15.9, 7.6, -90], [8.6, 9.0, -110]],
    // Floor 3.
    8: [[-8.8, -7.3, -80], [-7.9, -12.4, 85], [-16.3, -11.2, -60], [-10.3, -16.2, 160]],
    9: [[4.4, -9.6, 185], [5.4, -13.5, 170], [10.3, -16.2, 160], [16.2, -14.4, -75]],
    10: [[-8.0, 10.2, 95], [-14.5, 9.0, -110], [-15.6, 12.3, 60], [-10.1, 16.2, 160]],
    11: [[8.9, 8.4, 130], [16.3, 7.6, 75], [7.9, 11.6, -80], [16.1, 14.8, -110]],
    // Floor 4.
    12: [[-4.6, -10.8, 175], [-8.0, -16.2, 200], [-16.2, -12.2, 50], [-14.4, -8.4, -95]],
    13: [[5.4, -12.9, 180], [7.9, -14.9, -85], [10.3, -16.2, 20], [16.2, -14.4, -70], [7.2, -10.0, -110], [16.1, -7.6, 95]],
    14: [[-8.2, 10.3, 90], [-16.3, 9.8, -85], [-15.8, 13.0, 75], [-10.0, 16.1, 195]],
    15: [[8.3, 8.8, -90], [15.8, 5.7, 90], [16.2, 12.4, -100], [10.2, 15.9, 15], [5.2, 11.7, 175], [10.6, 13.0, 80], [2.9, 9.0, 85], [13.1, 6.2, 190]],
  };
  function lessonSpot(chapterIdx, li) {
    const s = SPOTS[chapterIdx] && SPOTS[chapterIdx][li];
    return s ? { pos: [s[0], s[1]], face: s[2] * Math.PI / 180 } : null;
  }

  // Fallback for lessons added after SPOTS was drawn: ranks that step in from
  // the desk toward the room centre.
  const ROW_X = [-1.4, 0, 1.4, 2.8];
  const ROW_DZ = [1.6, 4.2];
  // The elevator shaft (x 11..13.6, z -8.9..-6.3 on every floor) sits where
  // the north-east room's second rank would be (z -8.8): that rank stops
  // short of it (world audit W.4).
  const ROW_DZ_ELEVATOR_ROOM = [1.6, 3.4];

  function officePosition(npc) {
    const idx = indexForChapterId(npc.chapterId);
    if (idx < 0) return null;
    const floor = floorForChapterIdx(idx);
    if (floor <= 1) return null;
    const slot = OFFICE_SLOTS[idx % CHAPTERS_PER_FLOOR];
    if (npc.kind === 'test') {
      return { floor, pos: [slot.cx, slot.rearZ], face: slot.face };   // behind the desk, facing the room
    }
    let li = lessonIndex(idx, npc.lessonId);
    if (li < 0) li = 0;
    const spot = lessonSpot(idx, li);
    if (spot) return { floor, ...spot };
    const row = Math.min(ROW_DZ.length - 1, Math.floor(li / ROW_X.length));
    const dx = ROW_X[li % ROW_X.length];
    const rows = (slot.cx > 0 && slot.cz < 0) ? ROW_DZ_ELEVATOR_ROOM : ROW_DZ;
    const dz = (slot.cz > 0 ? -1 : 1) * rows[row];
    return { floor, pos: [slot.cx + dx, slot.cz + dz], face: slot.face };
  }

  // ── Floor 1 west wing (chapter indices 1–3) ────────────────────────────
  // Room centres at x=-22; idx 1 = library (z -22), 2 = z 0, 3 = z +22.
  function westWingPosition(npc) {
    const idx = indexForChapterId(npc.chapterId);
    if (idx !== 1 && idx !== 2 && idx !== 3) return null;
    const centerX = -22;
    const centerZ = idx === 1 ? -22 : (idx === 2 ? 0 : 22);
    if (npc.kind === 'test') {
      // Library: pulled in from -8.5 to clear the lounge couch at z -31.
      const tz = idx === 3 ? centerZ + 8.5 : (idx === 1 ? centerZ - 7 : centerZ - 8.5);
      // File Workshop: beside the red carpet, not on it in the library doorway.
      const tx = idx === 2 ? centerX - 3.5 : centerX;
      return { floor: 1, pos: [tx, tz], face: idx === 3 ? Math.PI : 0 };
    }
    let li = lessonIndex(idx, npc.lessonId);
    if (li < 0) li = 0;
    const spot = lessonSpot(idx, li);
    if (spot) return { floor: 1, ...spot };
    const xSign = (li % 2 === 0) ? -1 : 1;
    // Rows 0–2 are the original slots; row 3 (lessons 7–8) sits at the end
    // of the room away from the assessor (library: toward its couch end,
    // which is clear at x ±3).
    const zOffs = [-4, 0, 4, idx === 1 ? -7 : 7];
    const zOff = zOffs[Math.min(zOffs.length - 1, li >> 1)];
    // Library aisles are at ±3 (±6 would sit inside the shelf columns).
    const xOff = idx === 1 ? 3 : 6;
    return {
      floor: 1,
      pos: [centerX + xSign * xOff, centerZ + zOff],
      face: xSign < 0 ? Math.PI / 2 : -Math.PI / 2,
    };
  }

  window.Layout = {
    FLOORS_TOTAL,
    CHAPTERS_PER_FLOOR,
    LESSON_CAPACITY,
    OFFICE_WALK_HALF,
    INTERACT_RADIUS,
    indexForChapterId,
    floorForChapterIdx,
    floorForChapterId,
    lessonIndex,
    chapterThatOpensFloor,
    officePosition,
    westWingPosition,
  };
})();
