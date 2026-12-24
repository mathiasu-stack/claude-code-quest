// staging.js: acts out what the script says in brackets.
//
// Story copy never prints a stage direction. An author writes a cue in curly
// brackets instead, at the word where it should happen:
//
//   'We print them when we\'re *confident*. {pause} HR joke.'
//
// data/story_lines.js takes the cues out of the text when it loads (so the 2D
// pages, the voice and the voice pack never see them) and remembers where they
// were; play.js hands them to the typewriter, which calls cue() on the way.
//
// Cues ("X" is a mark: player, away, or a name play.js knows, such as cooler):
//   {pause} {pause:900}   the text waits (ms)
//   {watch:X:2500}        the camera looks at X, the text waits, the camera returns
//   {turn:X} {look:X}     the speaker turns to X (whole body / head)
//   {lookdown} {back}     head down / face the player again
//   {nod} {shake} {tap} {wave} {spin}         short, then over
//   {point:X} {offer}     an arm towards X / a hand held out, until {back} or the next line
//
// Everything works on any rig: bones are turned after the animation clip has run,
// towards directions in the world, so no clip is needed. All of it runs only while
// a conversation holds the controls (play.js calls tick() then).

import * as THREE from 'three';

const WAIT = { nod: 350, shake: 450, tap: 900, wave: 500, spin: 900, point: 400, offer: 500, look: 250, turn: 350, lookdown: 250, back: 200 };
const LENGTH = { nod: 0.8, shake: 0.9, tap: 1.1, wave: 1.5, spin: 1.0 };
const UP = new THREE.Vector3(0, 1, 0);

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), qI = new THREE.Quaternion();

// deps: { player(), camera(), npcs(), agents(), mark(name) -> Vector3 | null, calm(), tap(),
//         stand(name) -> Vector3 | null (where the camera itself goes for {watch:name}), cinema(on) }
export function createStage(deps) {
  let who = null;            // the mesh that is speaking
  let homes = new Map();     // mesh -> facing before the conversation
  let facing = 'player', headTo = null, headDown = false, arm = null, act = null;
  let rest = new Map();      // bone we turn -> its rotation before we touched it
  let headYaw = 0, headPitch = 0, armW = 0;
  let shot = null;           // { from, to, t, hold, fov }
  const going = [];          // meshes turning back after the conversation

  const markOf = (name) => {
    if (!name || name === 'player') { const p = deps.player(); return p ? v1.copy(p.position).setY(p.position.y + 1.5).clone() : null; }
    if (name === 'away') {
      const p = deps.player();
      if (!who || !p) return null;
      const a = Math.atan2(p.position.x - who.position.x, p.position.z - who.position.z) + 1.9;
      return new THREE.Vector3(who.position.x + Math.sin(a) * 3, who.position.y + 1.5, who.position.z + Math.cos(a) * 3);
    }
    return deps.mark(name);
  };
  const yawTo = (mesh, p) => Math.atan2(p.x - mesh.position.x, p.z - mesh.position.z);
  const bone = (mesh, ...names) => {
    const sk = mesh?.userData?.gltfChar?.skeleton;
    if (!sk) return null;
    for (const n of names) { const b = sk.bones.find((x) => x.name === n || x.name.endsWith(n)); if (b) return b; }
    return null;
  };
  const relax = () => { facing = 'player'; headTo = null; headDown = false; arm = null; };

  // Rotate a bone by a rotation given in world space, weight 0..1.
  function turnWorld(b, q, w) {
    b.updateWorldMatrix(true, false);
    b.parent.getWorldQuaternion(q2);
    q3.copy(qI).slerp(q, w);
    b.quaternion.premultiply(q2.clone().invert().multiply(q3).multiply(q2));
  }
  // Point a bone (its +Y runs to the next joint) along a world direction.
  function aim(b, dir, w) {
    if (!b?.parent) return;
    b.updateWorldMatrix(true, false);
    b.getWorldQuaternion(q1);
    v2.copy(UP).applyQuaternion(q1);
    turnWorld(b, new THREE.Quaternion().setFromUnitVectors(v2, dir), w);
  }

  function pose(mesh, dt) {
    const p = act ? Math.min(1, act.t / LENGTH[act.name]) : 0;
    const swing = act ? Math.sin(p * Math.PI) : 0;          // in and out
    // Head: towards a mark (as far as a neck goes), down, or a nod / shake.
    let yaw = 0, pitch = headDown ? 0.42 : 0;
    if (headTo) { const m = markOf(headTo); if (m) yaw = Math.max(-1, Math.min(1, wrap(yawTo(mesh, m) - mesh.rotation.y))); if (m && m.y > mesh.position.y + 2) pitch -= 0.25; }
    const k = 1 - Math.exp(-dt * 7);
    headYaw += (yaw - headYaw) * k; headPitch += (pitch - headPitch) * k;
    const nod = act?.name === 'nod' ? Math.sin(p * Math.PI * 2) * 0.2 : act?.name === 'tap' ? Math.sin(p * Math.PI * 8) * 0.06 : 0;
    const shake = act?.name === 'shake' ? Math.sin(p * Math.PI * 4) * 0.28 * swing : 0;
    const head = mesh.userData?.gltfChar?.skeleton ? bone(mesh, 'Head') : null;
    if (head) {
      q1.setFromAxisAngle(UP, headYaw + shake);
      v2.set(Math.cos(mesh.rotation.y), 0, -Math.sin(mesh.rotation.y));   // the character's left-right axis
      turnWorld(head, q1.clone().multiply(new THREE.Quaternion().setFromAxisAngle(v2, headPitch + nod)), 1);
    }
    // Arm.
    const waving = act?.name === 'wave';
    armW += ((arm || waving ? 1 : 0) - armW) * (1 - Math.exp(-dt * 8));
    if (armW < 0.01) return;
    const up = bone(mesh, 'RightArm'), fore = bone(mesh, 'RightForeArm'), hand = bone(mesh, 'RightHand');
    if (!up || !fore) return;
    const f = v1.set(Math.sin(mesh.rotation.y), 0, Math.cos(mesh.rotation.y)).clone();
    const r = new THREE.Vector3(-f.z, 0, f.x);                              // the character's right
    if (waving) {
      const s = Math.sin(act.t * 11) * 0.35;
      aim(up, f.clone().multiplyScalar(0.35).addScaledVector(r, 0.75).addScaledVector(UP, -0.1).normalize(), armW);
      const d = UP.clone().addScaledVector(r, 0.25 + s).normalize();
      aim(fore, d, armW); if (hand) aim(hand, d, armW);
      return;
    }
    let d = f.clone().addScaledVector(UP, -0.35).normalize();               // offer: a hand held out
    if (arm && arm !== 'offer') {
      const m = markOf(arm);
      up.getWorldPosition(v2);
      if (m) d = m.clone().sub(v2).normalize();
    }
    aim(up, d, armW * 0.95); aim(fore, d, armW); if (hand) aim(hand, d, armW);
  }

  // Not every rig has a clip that writes these bones back each frame.
  function restore() { for (const [b, q] of rest) b.quaternion.copy(q); }

  function camera(dt) {
    const cam = deps.camera();
    if (!shot || !cam) return;
    shot.t += dt;
    const move = deps.calm() ? 0.001 : 0.55;
    const total = move * 2 + shot.hold;
    const w = Math.min(1, shot.t / move, Math.max(0, (total - shot.t) / move));
    const e = w * w * (3 - 2 * w);
    if (shot.stand) {
      // A shot of its own: cut there and back, nothing else on the picture.
      if (shot.t < total) {
        cam.position.copy(shot.stand); cam.lookAt(shot.at); cam.fov = cam.aspect < 0.8 ? 62 : 46; cam.updateProjectionMatrix();
      } else endShot();
      return;
    }
    if (deps.framed?.()) {
      // A conversation shot (ui/dialogueCamera.js) sets the camera every frame: start from that.
      const to = q1.setFromRotationMatrix(new THREE.Matrix4().lookAt(cam.position, shot.at, UP));
      cam.quaternion.slerp(to, e);
      cam.fov += (shot.zoom - cam.fov) * e;
    } else {
      cam.quaternion.copy(shot.from).slerp(shot.to, e);
      cam.fov = shot.fov + (shot.zoom - shot.fov) * e;
    }
    cam.updateProjectionMatrix();
    if (shot.t >= total) shot = null;
  }
  function endShot() {
    const cam = deps.camera(), s = shot;
    shot = null;
    if (!s?.stand) return;
    deps.cinema?.(false);
    if (cam) { cam.position.copy(s.pos); cam.quaternion.copy(s.from); cam.fov = s.fov; cam.updateProjectionMatrix(); }
  }
  function cutShot() {
    if (shot?.stand) { endShot(); return; }
    const cam = deps.camera();
    if (shot && cam && !deps.framed?.()) { cam.quaternion.copy(shot.from); cam.fov = shot.fov; cam.updateProjectionMatrix(); }
    shot = null;
  }

  return {
    // A new line starts. mesh = who says it (null: nobody on stage).
    speak(mesh) {
      cutShot();
      if (mesh !== who) { restore(); headYaw = headPitch = armW = 0; }
      who = mesh || null;
      act = null; relax();
      if (who && !homes.has(who)) homes.set(who, who.rotation.y);
      const i = going.findIndex((g) => g.mesh === who); if (i >= 0) { homes.set(who, going[i].yaw); going.splice(i, 1); }
      for (const n of ['Head', 'RightArm', 'RightForeArm', 'RightHand']) {
        const b = bone(who, n);
        if (b && !rest.has(b)) rest.set(b, b.quaternion.clone());
      }
    },
    // The player skipped ahead: no camera shot over the rest of the line.
    cut: cutShot,
    // Returns how long the text should wait, in ms.
    cue(name, a, b) {
      if (name === 'pause') return Number(a) || 700;
      if (name === 'watch') {
        const cam = deps.camera(), m = markOf(a), hold = Number(b) || 2000;
        if (!cam || !m) return 0;
        cutShot();
        const from = cam.quaternion.clone();
        const stand = deps.stand?.(a);
        if (stand) {
          shot = { stand, at: m.clone(), from, pos: cam.position.clone(), fov: cam.fov, t: 0, hold: hold / 1000 };
          deps.cinema?.(true);
          return hold + (deps.calm() ? 0 : 700);
        }
        const look = new THREE.Matrix4().lookAt(cam.position, m, UP);
        const far = cam.position.distanceTo(m);
        shot = { from, at: m.clone(), to: new THREE.Quaternion().setFromRotationMatrix(look), t: 0, hold: hold / 1000, fov: cam.fov,
          zoom: Math.max(26, Math.min(cam.fov, THREE.MathUtils.radToDeg(2 * Math.atan(2.4 / far)))) };
        return hold + (deps.calm() ? 0 : 700);
      }
      if (!who) return 0;
      if (LENGTH[name]) {
        if (name === 'spin' && deps.calm()) return 0;
        act = { name, t: 0, from: who.rotation.y };
        if (name === 'tap') deps.tap?.();
      } else if (name === 'turn') { facing = a || 'player'; headTo = null; headDown = false; }
      else if (name === 'look') { headTo = a || 'player'; headDown = false; const m = markOf(headTo); if (m && Math.abs(wrap(yawTo(who, m) - who.rotation.y)) > 1.2) facing = headTo; }
      else if (name === 'lookdown') { headDown = true; }
      else if (name === 'back') relax();
      else if (name === 'point') { arm = a || 'player'; headTo = arm; const m = markOf(arm); if (m && Math.abs(wrap(yawTo(who, m) - who.rotation.y)) > 0.9) facing = arm; }
      else if (name === 'offer') { arm = 'offer'; headTo = null; headDown = false; }
      return WAIT[name] || 0;
    },
    // Once a frame while a conversation holds the controls.
    tick(dt) {
      const player = deps.player();
      restore();
      deps.agents()?.updateOverrides?.(dt);
      for (const m of deps.npcs()) {
        const gc = m.userData?.gltfChar;
        if (!m.visible || !gc || !player) continue;
        const lp = m.userData._lastPos;
        const moved = lp ? Math.hypot(m.position.x - lp.x, m.position.z - lp.z) : 0;
        m.userData._lastPos = { x: m.position.x, z: m.position.z };
        if (m === who || moved > 0.0005) gc.setMotion(moved > 0.0005 ? 'walk' : 'idle');
        else if (gc.actions?.walk?.isRunning() && gc.actions.walk.getEffectiveWeight() > 0.5) gc.setMotion('idle');
        gc.update(dt);
      }
      if (who) {
        if (act?.name === 'spin') {
          const p = Math.min(1, act.t / LENGTH.spin);
          who.rotation.y = act.from + (p * p * (3 - 2 * p)) * Math.PI * 2;
        } else {
          const m = markOf(facing);
          if (m) who.rotation.y += wrap(yawTo(who, m) - who.rotation.y) * (1 - Math.exp(-dt * 5));
        }
        who.userData?.gltfChar?.touch?.();
        pose(who, dt);
        if (act) { act.t += dt; if (act.t >= LENGTH[act.name]) act = null; }
      }
      camera(dt);
    },
    // The conversation is over: everybody turns back while the player walks on.
    end() {
      cutShot();
      restore(); rest = new Map();
      for (const [mesh, yaw] of homes) going.push({ mesh, yaw, x: mesh.position.x, z: mesh.position.z, t: 0 });
      homes = new Map();
      who = null; act = null; relax();
      headYaw = headPitch = armW = 0;
    },
    // Once a frame while the player walks.
    settle(dt) {
      for (let i = going.length - 1; i >= 0; i--) {
        const g = going[i];
        g.t += dt;
        // Somebody whose routine walks them away finds their own direction.
        if (g.t > 3 || Math.hypot(g.mesh.position.x - g.x, g.mesh.position.z - g.z) > 0.05) { going.splice(i, 1); continue; }
        if (g.t > 1) g.mesh.rotation.y += wrap(g.yaw - g.mesh.rotation.y) * (1 - Math.exp(-dt * 4));
      }
    },
  };
}
