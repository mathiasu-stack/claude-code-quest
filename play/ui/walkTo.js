// walkTo.js: playing with the mouse alone.
//
// Click the floor: the player walks there, around desks and through doors
// (world/wayfinding.js). Click a colleague, a station, a computer, a note or the
// elevator: the player walks up to it and uses it. A gold ring shows where to.
// Any walking key stops it. play.js asks steer() for a direction every frame and
// moves the player with the same code as for the keys, so walls stop both.

import * as THREE from 'three';

const RUN_FROM = 6;                    // metres; farther than this the player runs
const v = new THREE.Vector3(), q = new THREE.Quaternion();

// deps: { wayfinder, scene(), camera(), canvas, player(), floor(), baseY(), people(), things(), walls(),
//         elevator() -> {x, z} | null, canSee(x, z), calm(), arrive(target), say(text) }
export function createWalkTo(deps) {
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let goal = null, ring = null, fast = false, stuck = 0, last = null, total = 0;

  const aimRay = (x, y) => {
    const r = deps.canvas.getBoundingClientRect();
    ndc.set((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2);
    ray.setFromCamera(ndc, deps.camera());
    ray.near = 0; ray.far = 60;
  };
  // Feet and head of a person on the screen.
  const box = (m) => {
    const r = deps.canvas.getBoundingClientRect(), at = (h) => {
      v.copy(m.position); v.y += h; v.project(deps.camera());
      return v.z > 1 ? null : { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height };
    };
    const feet = at(0), head = at(1.8);
    return feet && head ? { x: feet.x, top: head.y, bottom: feet.y, tall: Math.abs(feet.y - head.y) } : null;
  };

  // What is under this point of the screen?
  function pick(x, y) {
    const cam = deps.camera(), base = deps.baseY();
    if (!cam) return null;
    aimRay(x, y);
    const wall = ray.intersectObjects(deps.walls(), false)[0];
    const wallAt = wall ? wall.distance : Infinity;
    let best = null;
    for (const m of deps.people()) {
      const b = box(m); if (!b) continue;
      const d = cam.position.distanceTo(m.position);
      if (d > wallAt + 0.6 || Math.abs(x - b.x) > Math.max(9, b.tall * 0.24) || y < b.top - 6 || y > b.bottom + 6) continue;
      if (!best || d < best.d) best = { kind: 'npc', d, mesh: m };
    }
    for (const it of deps.things()) {
      const hit = it.mesh && ray.intersectObject(it.mesh, true).find((h) => h.object.visible);
      if (!hit || hit.distance > wallAt + 0.4 || (best && hit.distance > best.d)) continue;
      best = { kind: 'thing', d: hit.distance, it };
    }
    if (best) return best;
    plane.constant = -base;
    const spot = ray.ray.intersectPlane(plane, v) ? v.clone() : null;
    const spotAt = spot ? cam.position.distanceTo(spot) : Infinity;
    // A wall in front of that floor: the foot of the wall.
    const p = spotAt <= wallAt ? spot : wall.point.clone();
    if (!p || !Number.isFinite(p.x)) return null;
    const lift = deps.elevator();
    if (lift && Math.hypot(p.x - lift.x, p.z - lift.z) < 1.7) return { kind: 'elevator', x: lift.x, z: lift.z };
    if (Math.min(spotAt, wallAt) > 45) return null;
    return { kind: 'floor', x: p.x, z: p.z };
  }

  // Where the player should go for `t` now (people walk about), and how near is near enough.
  function place(t) {
    if (t.kind === 'npc') return { x: t.mesh.position.x, z: t.mesh.position.z, reach: 1.35, id: t.mesh.uuid };
    if (t.kind === 'thing') {
      // Things hang on walls or stand on desks: walk to the side they face.
      const [x, z] = t.it.position;
      t.it.mesh.getWorldQuaternion(q); v.set(0, 0, 1).applyQuaternion(q);
      return { x: x + v.x * 0.5, z: z + v.z * 0.5, reach: Math.max(0.5, t.it.radius - 0.75), id: `thing-${x},${z}` };
    }
    if (t.kind === 'elevator') return { x: t.x, z: t.z, reach: 1.5, id: 'elevator' };
    return { x: t.x, z: t.z, reach: 0.12, id: `spot-${t.x.toFixed(2)},${t.z.toFixed(2)}` };
  }
  function there(t, p) {
    const P = deps.player().position;
    if (t.kind === 'npc') return Math.hypot(P.x - p.x, P.z - p.z) < 1.6 && deps.canSee(p.x, p.z);
    if (t.kind === 'thing') {
      const [x, z] = t.it.position;
      return Math.hypot(P.x - x, P.z - z) < t.it.radius - 0.1 && (deps.canSee(x, z) || deps.canSee(p.x, p.z));
    }
    if (t.kind === 'elevator') return Math.hypot(P.x - p.x, P.z - p.z) < 1.9;
    return Math.hypot(P.x - p.x, P.z - p.z) < 0.18;
  }

  function mark(p, big) {
    if (!ring) {
      ring = new THREE.Group();
      const flat = (a, b, color, opacity) => {
        const m = new THREE.Mesh(new THREE.RingGeometry(a, b, 40), new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false }));
        m.rotation.x = -Math.PI / 2; ring.add(m); return m;
      };
      // Dark under gold: it reads on the pale and on the dark floors.
      flat(0.17, 0.37, 0x0b1226, 0.8).renderOrder = 3;
      const gold = flat(0.21, 0.33, 0xffd873, 1); gold.position.y = 0.004; gold.renderOrder = 4;
      ring.name = 'walk-here';
      deps.scene().add(ring);
    }
    ring.visible = true;
    ring.userData.size = big ? 1.7 : 1;
    ring.scale.setScalar(ring.userData.size);
    ring.position.set(p.x, deps.baseY() + 0.03, p.z);
  }

  const api = {
    get active() { return !!goal; },
    get running() { return !!goal && fast; },
    get target() { return goal; },
    pick,
    go(x, y, hurry = false) {
      const t = pick(x, y);
      if (!t) return false;
      const p = place(t), P = deps.player().position;
      goal = t; stuck = 0; last = { x: P.x, z: P.z }; total = 0;
      const far = Math.hypot(P.x - p.x, P.z - p.z);
      fast = hurry || far > RUN_FROM;
      goal.floor = deps.floor();
      if (t.kind === 'floor' && far < 0.25) { goal = null; return false; }
      mark(t.kind === 'thing' ? { x: t.it.position[0], z: t.it.position[1] } : p, t.kind !== 'floor');
      return true;
    },
    cancel() { goal = null; if (ring) ring.visible = false; },
    // The direction to walk in this frame, or null. Uses the target on arrival.
    steer(dt, now) {
      if (!goal) return null;
      const P = deps.player().position, p = place(goal);
      if (goal.floor !== deps.floor()) { api.cancel(); return null; }
      if (goal.kind === 'npc' && !goal.mesh.parent) { api.cancel(); return null; }
      if (goal.kind === 'npc') ring.position.set(p.x, ring.position.y, p.z);
      if (!deps.calm()) ring.scale.setScalar(ring.userData.size * (1 + Math.sin(now * 0.006) * 0.07));
      if (there(goal, p)) { const t = goal; api.cancel(); deps.arrive(t); return null; }
      const a = deps.wayfinder.aim(P, p, deps.floor(), now);
      let dx = a.x - P.x, dz = a.z - P.z; const d = Math.hypot(dx, dz);
      if (fast && a.dist < 1.6) fast = false;           // slow down for the last steps
      // Not getting anywhere: something stands in the way.
      total += Math.hypot(P.x - last.x, P.z - last.z);
      stuck = Math.hypot(P.x - last.x, P.z - last.z) < 0.3 * dt ? stuck + dt : 0;
      last.x = P.x; last.z = P.z;
      if (stuck > 0.7 || d < 0.04) {
        const left = Math.hypot(P.x - p.x, P.z - p.z), t = goal;
        api.cancel();
        if (t.kind !== 'floor' || left > 1.2) deps.say(t.kind === 'floor' ? 'You cannot walk there. Click a spot nearer to you.' : 'Something is in the way. Walk around it, or click again.');
        return null;
      }
      return { x: dx / d, z: dz / d };
    },
    dispose() {
      goal = null;
      if (ring) { ring.parent?.remove(ring); ring.children.forEach((m) => { m.geometry.dispose(); m.material.dispose(); }); ring = null; }
    },
  };
  return api;
}
