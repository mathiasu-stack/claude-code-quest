// liveAgents.js — make the office feel inhabited.
//
// Two systems:
//   1) RoutineDriver — applied to specific named NPCs (Marcus, Aisha,
//      Linda). Each NPC gets a sequence of waypoints + dwell durations;
//      we lerp them between points and orient them toward the next.
//   2) AmbientAgents — extra featureless workers spawned in distant
//      parts of zones. They follow randomized waypoint loops. Cap is
//      lower on mobile.
//
// Walkers steer around everybody else (GAP_M) and around furniture, wait when
// there is no way past, and give up on a spot somebody already stands on.
// No pathfinding: the routes below are laid through open floor.
//
// Public API:
//   const live = new LiveAgents({ scene, npcMeshes, makeCharacter, isMobile });
//   live.update(dt, now, playerPos);
//   live.dispose();

import * as THREE from 'three';
import { nameTagHeight } from '../ui/nameTags.js';

// Routines for hand-named NPCs. positions are absolute world coords.
const ROUTINES = {
  marcus: {
    waypoints: [
      // Inside the IT room: Linda and the hints send the player there. The
      // old loop kept him in the lobby (playtest, 2026-12-22).
      { pos: [-15, -8], face: 0, dwell: 24 },             // by his desk
      { pos: [-13, -9.2], face: Math.PI / 2, dwell: 4 },  // water cooler
      { pos: [-15, -8], face: 0, dwell: 30 },             // back to desk
    ],
    speed: 1.6,
  },
  aisha: {
    // Aisha is the ch01-l03 instructor — she must stay in the atrium
    // so the player can always find her at her desk. Previous routine
    // walked her into the library (z=18) and players lost track of her.
    // Both waypoints below sit safely inside zone 0 (z ∈ [-11, 11]).
    waypoints: [
      { pos: [6, -3], face: -Math.PI / 2, dwell: 30 },   // her desk (main spot)
      { pos: [5, -2], face: 0,            dwell: 3 },    // tiny stretch nearby
      { pos: [6, -3], face: -Math.PI / 2, dwell: 40 },   // back to desk
    ],
    speed: 1.4,
  },
  // The man with the blue folder (Kedash Protocol, TWIST1-02) — a slow
  // lobby loop that keeps him visible from Ines's spot at (2, -4). Ines
  // claims he "does the loop nine times before lunch"; the scene's
  // sendTo() override routes him to the water cooler on cue.
  folderman: {
    // Loops AROUND the reception centerpiece at (0, 0, 1) — the south
    // waypoint keeps the return leg clear of it.
    waypoints: [
      { pos: [7, -1],  face: Math.PI,      dwell: 6 },
      { pos: [6.5, 6], face: -Math.PI / 2, dwell: 4 },
      { pos: [-3, 7],  face: 0,            dwell: 7 },
      { pos: [-6, 1],  face: Math.PI / 2,  dwell: 5 },
      { pos: [-2, -4], face: Math.PI / 2,  dwell: 3 },
    ],
    speed: 1.3,   // a relaxed walk; the clip follows it (clipSpeeds in the manifest)
  },
  // Linda is special — she greets the door instead of pathing.
  // Tania + partner (water-cooler pair) deliberately have NO routine —
  // they hold their cooler spots so TWIST 1's staging always finds them.
};

const GAP_M = 0.95;        // centre to centre; people are about 0.5 m wide
const BODY_M = 0.28;       // clear of furniture
const GIVE_UP_S = 5;       // stuck this long: go on to the next spot
// Tried in turn: straight on, then ever further round, right side first (two
// people who meet head-on both step to their right and pass).
const TURNS = [0, -0.45, 0.45, -0.9, 0.9, -1.35, 1.35, -1.8, 1.8];

// Neutral identities for the procedural library ambients — they become
// E-to-talk flavor NPCs (SYS-04). Each identity bundles its rig so the
// face matches the name (Dev Kapoor is sasian_male, not whatever a
// hash of 'ambient-2' might pick).
export const AMBIENT_IDENTITIES = [
  { name: 'Dev Kapoor',      portrait: '🧑‍💼', rig: 'sasian_male' },
  { name: 'Marta Lindqvist', portrait: '👩‍💼', rig: 'western_female' },
  { name: 'Theo Brandt',     portrait: '👨‍💼', rig: 'western_male' },
  { name: 'Suki Tanabe',     portrait: '👩‍💻', rig: 'easian_female' },
];

export class LiveAgents {
  constructor({ scene, npcMeshes, makeCharacter, isMobile, makeNameTag, ambientLineForSlot, onSpawn, colliders }) {
    this.colliders = colliders || (() => []);
    this.onSpawn = onSpawn || null;
    this.scene = scene;
    this.npcMeshes = npcMeshes;
    this.makeCharacter = makeCharacter;
    this.mobile = isMobile;
    this.makeNameTag = makeNameTag || null;
    this.ambientLineForSlot = ambientLineForSlot || null;
    // sendTo() overrides, keyed by npc id (Kedash Protocol staging).
    this.overrides = {};

    // Index hand-named NPCs by id.
    this.named = {};
    for (const m of npcMeshes) {
      const id = m.userData?.npc?.id;
      if (id) this.named[id] = m;
    }

    // Prepare per-NPC routine state.
    this.routineState = {};
    for (const id of Object.keys(ROUTINES)) {
      const npc = this.named[id];
      if (!npc) continue;
      this.routineState[id] = {
        idx: 0,         // current waypoint index
        dwellLeft: ROUTINES[id].waypoints[0].dwell,
        homePos: [npc.position.x, npc.position.z],
        homeFace: npc.rotation.y,
      };
    }

    // Linda greeting state.
    this.greetingTriggered = false;
    this.greetingFor = 0;

    // Ambient agents.
    const cap = isMobile ? 2 : 4;
    this.ambient = [];
    for (let i = 0; i < cap; i++) this.ambient.push(this._spawnAmbient(i));
  }

  _spawnAmbient(seed) {
    if (!this.makeCharacter) return null;
    const palettes = [0xffd180, 0xb39ddb, 0xa5d6a7, 0xff8a65];
    const skinTones = [0xfdd9b5, 0xf1c27d, 0xc68642, 0x8d5524];
    const hairColors = [0x1a1a1a, 0x2c1810, 0x4a2c0f, 0xc8a572];
    const hairStyles = ['short', 'long', 'bob', 'bun', 'ponytail', 'side-part'];
    const eyeColors = [0x4a2a14, 0x6b4a2a, 0x4a7a96, 0x4a7a3f, 0x6a6a6a];
    const browShapes = ['soft', 'arched', 'flat'];
    const mouthShapes = ['smile', 'gentle', 'flat'];
    // _id ensures the flatFace system gives each ambient agent a unique
    // deterministic face via id hashing (faceConfigs.getFaceConfig).
    // Identity decided FIRST so we can lock the rig to the name; the
    // procedural-look attributes below are leftover from the pre-GLB era
    // and only matter when the GLB fails to load (fallback procedural).
    const ident = AMBIENT_IDENTITIES[seed % AMBIENT_IDENTITIES.length];
    const look = {
      _id: `ambient-${seed}`,
      _gltfAsset: ident.rig,                  // name ↔ face stay coherent
      skin:       skinTones[seed % skinTones.length],
      hair:       hairColors[(seed * 3) % hairColors.length],
      hairStyle:  hairStyles[(seed * 5) % hairStyles.length],
      shirt:      palettes[seed % palettes.length],
      pants:      0x37474f,
      eyeColor:   eyeColors[(seed * 7) % eyeColors.length],
      browShape:  browShapes[seed % browShapes.length],
      mouthShape: mouthShapes[(seed + 1) % mouthShapes.length],
      blush:      (seed % 3) !== 0,
      glasses:    (seed % 4) === 0,
      beard:      (seed % 7) === 0 ? 'stubble' : null,
    };
    const mesh = this.makeCharacter(look);
    // Spawn in the Library's south reading band (the library moved to
    // the west wing at center (-22,-22); the old coords pointed at its
    // former home south of reception and left agents wandering outside).
    const waypoints = this._randomWaypoints(seed);
    mesh.position.set(waypoints[0].pos[0], 0, waypoints[0].pos[1]);
    mesh.rotation.y = Math.random() * Math.PI * 2;
    // Ambient library agents belong to floor 1 — hide them when the
    // player rides up to upper floors.
    mesh.userData.floor = 1;
    // SYS-04: ambient agents are E-to-talk flavor NPCs carrying the
    // act-gated six-line set (data/story_ambient.js). Slots 0-2 belong
    // to the dedicated lobby actors (folderman/partner/tania in the
    // NPCS roster); library ambients take slots 3+ and cycle lines 2-6.
    const slot = 3 + seed;
    mesh.userData.npc = {
      id: `ambient-${seed}`,
      kind: 'flavor',
      name: ident.name,
      role: 'Kedash Staff',
      portrait: ident.portrait,
      ambientSlot: slot,
      intro: this.ambientLineForSlot ? this.ambientLineForSlot(slot) : 'Busy week.',
      nextHint: '',
    };
    if (this.makeNameTag) {
      const tag = this.makeNameTag(`${ident.portrait} ${ident.name}`);
      tag.position.set(0, nameTagHeight(mesh), 0);
      mesh.add(tag);
    }
    this.onSpawn?.(mesh);   // hides the body until its model is here
    this.scene.add(mesh);
    // Registering into npcMeshes makes the proximity loop, dialogue and
    // name-tag systems pick them up — AND means play.js's NPC loop now
    // ticks their GLTF mixer, so update() below must NOT double-tick.
    this.npcMeshes.push(mesh);
    return {
      mesh,
      // Random rectangular waypoint loop within the library.
      waypoints,
      idx: 0,
      dwellLeft: 4 + (seed % 5),
      speed: 1.0 + (seed % 3) * 0.2,
    };
  }

  _randomWaypoints(seed) {
    const wp = [];
    // Loop inside the library's open south band (z -16.5..-14.5),
    // between the shelf grid (south face ~z -17.8) and the reception
    // desk (z -13.6..-12.4, x -23.8..-20.2).
    // One lane per worker: seed % 3 put the first and fourth on the same spot.
    const baseX = -28 + (seed % 4) * 3;
    const baseZ = -16.5;
    for (let i = 0; i < 4; i++) {
      wp.push({
        pos: [
          baseX + (i % 2) * 6 - 3,
          baseZ + (i < 2 ? 0 : 1.5) + Math.random() * 0.5,
        ],
        face: (i % 4) * (Math.PI / 2),
        dwell: 5 + (seed * 3 + i) % 4,
      });
    }
    return wp;
  }

  // One step of a walk towards (tx, tz). Returns 'there', 'walking' or 'waiting'.
  _walk(mesh, tx, tz, speed, dt) {
    const p = mesh.position, st = (mesh.userData._steer = mesh.userData._steer || { turn: 0, stuck: 0 });
    const dist = Math.hypot(tx - p.x, tz - p.z);
    if (dist < 0.08) { st.stuck = 0; return 'there'; }
    const floor = mesh.userData.floor || 1;
    const near = [];
    for (const m of this.npcMeshes) {
      if (m === mesh || (m.userData.floor || 1) !== floor) continue;
      if (Math.hypot(m.position.x - p.x, m.position.z - p.z) < 3) near.push(m.position);
    }
    if (this._playerPos && Math.hypot(this._playerPos.x - p.x, this._playerPos.z - p.z) < 3 && Math.abs(this._playerPos.y - p.y) < 2) near.push(this._playerPos);
    // Somebody stands on the spot: close by is good enough.
    if (dist < GAP_M + 0.3 && near.some((o) => Math.hypot(o.x - tx, o.z - tz) < GAP_M)) { st.stuck = 0; return 'there'; }
    const boxes = this.colliders().filter((c) => (c.floor ?? 1) === floor
      && p.x > c.minX - 2 && p.x < c.maxX + 2 && p.z > c.minZ - 2 && p.z < c.maxZ + 2);
    const inBox = (x, z) => boxes.some((c) => x > c.minX - BODY_M && x < c.maxX + BODY_M && z > c.minZ - BODY_M && z < c.maxZ + BODY_M);
    const startedInside = inBox(p.x, p.z);   // a route that brushes furniture may finish
    const clear = (x, z) => (startedInside || !inBox(x, z)) && near.every((o) => {
      const d1 = Math.hypot(o.x - x, o.z - z);
      return d1 >= GAP_M || d1 > Math.hypot(o.x - p.x, o.z - p.z) + 1e-4;   // already too close: only outwards
    });
    const step = Math.min(dist, speed * dt), look = Math.min(dist, 0.55);
    const straight = Math.atan2(tx - p.x, tz - p.z);
    let heading = null;
    // Stay on the side taken last time while it works, or two walkers dither.
    const order = st.turn ? [0, ...TURNS.filter((t) => t * st.turn > 0), ...TURNS.filter((t) => t * st.turn < 0)] : TURNS;
    for (const t of order) {
      const a = straight + t, sx = Math.sin(a), cz = Math.cos(a);
      if (!clear(p.x + sx * step, p.z + cz * step) || !clear(p.x + sx * look, p.z + cz * look)
        || !clear(p.x + sx * look / 2, p.z + cz * look / 2)) continue;
      st.turn = t; heading = a; break;
    }
    if (heading === null) {
      st.stuck += dt; st.turn = 0;
      if (st.stuck > GIVE_UP_S) { st.stuck = 0; return 'there'; }
      return 'waiting';
    }
    st.stuck = Math.max(0, st.stuck + (st.turn && Math.abs(st.turn) > 1.2 ? dt * 0.5 : -dt));
    if (st.stuck > GIVE_UP_S) { st.stuck = 0; return 'there'; }
    p.x += Math.sin(heading) * step;
    p.z += Math.cos(heading) * step;
    this._turnTo(mesh, heading, dt, 6);
    return 'walking';
  }

  _turnTo(mesh, yaw, dt, rate) {
    const d = yaw - mesh.rotation.y;
    mesh.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-dt * rate));
  }

  update(dt, now, playerPos) {
    this._playerPos = playerPos || null;
    // Run routines for named NPCs (sendTo overrides take precedence)
    for (const [id, routine] of Object.entries(ROUTINES)) {
      const npc = this.named[id];
      if (!npc) continue;
      if (this.overrides[id]) {
        this._stepOverride(id, npc, routine, dt);
        continue;
      }
      this._stepRoutine(npc, routine, this.routineState[id], dt);
    }

    // Linda greeting — turns to face the entrance when player crosses
    // z = 8 (south half of Reception). Reverts after 6 s.
    const linda = this.named.linda;
    if (linda && playerPos) {
      // Player entering from doorway (z > 6 means near the front door).
      const isApproaching = playerPos.z > 6 && Math.abs(playerPos.x) < 4
        && Math.hypot(playerPos.x - linda.position.x, playerPos.z - linda.position.z) < 14;
      if (isApproaching && !this.greetingTriggered) {
        this.greetingTriggered = true;
        this.greetingFor = now + 6000;
        // Aim toward player.
        const dx = playerPos.x - linda.position.x;
        const dz = playerPos.z - linda.position.z;
        linda.userData._greetTargetRot = Math.atan2(dx, dz);
      }
      if (this.greetingTriggered && now > this.greetingFor) {
        this.greetingTriggered = false;
        linda.userData._greetTargetRot = undefined;
      }
      if (linda.userData._greetTargetRot !== undefined) {
        const target = linda.userData._greetTargetRot;
        let d = ((target - linda.rotation.y + Math.PI) % (Math.PI * 2)) - Math.PI;
        if (d < -Math.PI) d += Math.PI * 2;
        linda.rotation.y += d * (1 - Math.exp(-dt * 3));
      }
    }

    // Ambient agents. NOTE: their GLTF mixers are NOT ticked here —
    // ambients are registered in npcMeshes now (SYS-04), so play.js's
    // NPC loop handles walk/idle detection + mixer.update. Ticking
    // here too would double-speed the animation.
    for (const a of this.ambient) {
      if (!a) continue;
      this._stepAgent(a, dt);
    }
  }

  // People with a routine of their own (play.js does not turn those).
  moves(id) { return !!ROUTINES[id] || id === 'linda'; }

  // Kedash Protocol staging (TWIST1-01): route a routine NPC to an
  // absolute [x, z], hold there facing `face` for `holdSec`, then walk
  // back to waypoint 0 and resume the loop (avoids a position snap).
  sendTo(id, to, face = 0, holdSec = 60) {
    const npc = this.named[id];
    if (!npc || !ROUTINES[id]) return false;
    this.overrides[id] = { phase: 'go', to, face, holdLeft: holdSec };
    return true;
  }

  // Only the walks a story scene asked for: during a conversation the rest of
  // the lobby stands still.
  updateOverrides(dt) {
    for (const id of Object.keys(this.overrides)) {
      if (this.named[id] && ROUTINES[id]) this._stepOverride(id, this.named[id], ROUTINES[id], dt);
    }
  }

  _stepOverride(id, npc, routine, dt) {
    const ov = this.overrides[id];
    const speed = routine.speed || 1.2;
    if (ov.phase === 'go' || ov.phase === 'return') {
      const tx = ov.phase === 'go' ? ov.to[0] : routine.waypoints[0].pos[0];
      const tz = ov.phase === 'go' ? ov.to[1] : routine.waypoints[0].pos[1];
      if (this._walk(npc, tx, tz, speed, dt) === 'there') {
        if (ov.phase === 'go') {
          ov.phase = 'hold';
        } else {
          // Back home — resume the normal loop from waypoint 0.
          delete this.overrides[id];
          const st = this.routineState[id];
          if (st) { st.idx = 0; st.dwellLeft = routine.waypoints[0].dwell; }
        }
      }
      return;
    }
    // phase === 'hold' — face the assigned direction, run down the timer.
    let r = ((ov.face - npc.rotation.y + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (r < -Math.PI) r += Math.PI * 2;
    npc.rotation.y += r * (1 - Math.exp(-dt * 3));
    ov.holdLeft -= dt;
    if (ov.holdLeft <= 0) ov.phase = 'return';
  }

  _stepRoutine(npc, routine, state, dt) {
    const wps = routine.waypoints;
    if (!wps?.length) return;
    // Rigs that know their clip's speed walk at this pace without skating.
    npc.userData.gltfChar?.setGroundSpeed?.(routine.speed || 1.2);
    this._patrol(npc, routine.waypoints, state, routine.speed, dt);
  }

  // Stand for a while (turned the way the spot says), then walk to the next spot.
  _patrol(mesh, wps, state, speed, dt) {
    if (state.dwellLeft > 0) {
      state.dwellLeft -= dt;
      const face = wps[state.idx].face;
      if (state.walked && face !== undefined) this._turnTo(mesh, face, dt, 4);
      return;
    }
    const next = (state.idx + 1) % wps.length;
    const [tx, tz] = wps[next].pos;
    if (this._walk(mesh, tx, tz, speed, dt) === 'there') {
      state.idx = next;
      state.walked = true;
      state.dwellLeft = wps[next].dwell;
    }
  }

  _stepAgent(agent, dt) {
    agent.mesh.userData.gltfChar?.setGroundSpeed?.(agent.speed);
    this._patrol(agent.mesh, agent.waypoints, agent, agent.speed, dt);
  }

  // Rebuild the id → mesh index after play.js respawns roster NPCs
  // (procedural → GLTF upgrade swaps the mesh objects). Routine state
  // is keyed by id, so only the mesh refs go stale.
  reindex() {
    this.named = {};
    for (const m of this.npcMeshes) {
      const id = m.userData?.npc?.id;
      if (id) this.named[id] = m;
    }
  }

  // Rebuild any ambient agent whose body is still procedural now that
  // its rig has resolved (mirrors play.js upgradeProceduralNpcs —
  // ambients aren't spawnNPC products, so the play.js pass skips
  // them), one per call: building a body takes some ms. rigReady(look) says
  // whether its model is here; asking makeCharacter built a whole stand-in to
  // throw away. Returns the number of bodies swapped.
  upgradeAmbients(rigReady) {
    let swapped = 0;
    for (const a of this.ambient) {
      if (!a?.mesh || a.mesh.userData?.gltfChar) continue;
      const old = a.mesh;
      const look = old.userData?.look;
      if (!look || a.noRig || !rigReady(look)) continue;
      const fresh = this.makeCharacter(look);
      if (!fresh?.userData?.gltfChar) { a.noRig = true; continue; }   // its model is unusable: keep the old body
      fresh.position.copy(old.position);
      fresh.rotation.y = old.rotation.y;
      fresh.visible = old.visible;
      fresh.userData.floor = old.userData.floor;
      fresh.userData.npc = old.userData.npc;
      if (this.makeNameTag && old.userData.npc) {
        const n = old.userData.npc;
        const tag = this.makeNameTag(`${n.portrait} ${n.name}`);
        tag.position.set(0, nameTagHeight(fresh), 0);
        fresh.add(tag);
      }
      const idx = this.npcMeshes.indexOf(old);
      if (idx >= 0) this.npcMeshes[idx] = fresh; else this.npcMeshes.push(fresh);
      this.scene.remove(old);
      this.scene.add(fresh);
      a.mesh = fresh;
      swapped += 1;
      break;
    }
    return swapped;
  }

  dispose() {
    for (const a of this.ambient) {
      if (a?.mesh) {
        // Ambients were registered into npcMeshes (SYS-04) — unregister
        // them so a disposed agent can't linger in the proximity loop.
        const idx = this.npcMeshes.indexOf(a.mesh);
        if (idx >= 0) this.npcMeshes.splice(idx, 1);
        this.scene.remove(a.mesh);
      }
    }
    this.ambient = [];
    this.named = {};
    this.routineState = {};
    this.overrides = {};
  }
}
