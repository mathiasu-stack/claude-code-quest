// finale.js: the ending, staged. The colleagues who matter stand in a half circle
// round the player, the lobby goes dark round a cone of light, the camera moves
// through three shots, and everybody says their line one at a time in the dialogue
// box. Nothing of the ordinary screen is on the picture until it is over.
//
//   shot 1   from behind the player: the whole half circle, applause, confetti
//   shot 2   the player from the front, the new title
//   lines    one after another (scene runner + conversation camera)
//            on Ines's line the camera first shows what she is talking about
//   shot 3   everybody, pulling away; fade; the lobby as it is from now on
//
// Where it happens is looked up in the lobby as it is furnished today (stageAt).

import * as THREE from 'three';
import { makeLightCone } from './lightCone.js';

const SPEAKERS = ['ines', 'marcus', 'sarah', 'fin-maya', 'linda', 'fin-elena', 'fin-rena'];   // left to right
const CROWD = ['fin-engelhardt', 'fin-sam', 'kenji', 'diana', 'aisha', 'partner', 'tania', 'folderman'];
const R1 = 2.75, R2 = 4.0, STEP = THREE.MathUtils.degToRad(25);
const ease = (t) => t * t * (3 - 2 * t);
const UP = new THREE.Vector3(0, 1, 0);

// api: { THREE scene/camera/renderer/player getters, npcs(), find(id), boxes(), floorY(), view(), painting(),
//        lock(bool), low, calm, fade(on), runLines(beats, done), cancelShot(), dance(t), hearts(), look(yaw),
//        hide() -> restore fn }
export class Finale {
  constructor(api, { lines, inesLine, onTitle, onDone }) {
    this.api = api; this.o = { lines, inesLine, onTitle, onDone };
    this.phase = 'dark'; this.t = 0; this.time = 0;
    this.moved = []; this.clap = []; this.applause = 0; this.over = false; this.bits = null; this.paint = 0; this.glow = 1;
    this.onKey = (e) => { if (['Enter', ' ', 'e', 'E', 'Escape'].includes(e.key) && !e.repeat) this.skip(); };
    this.onTap = () => this.skip();
    this.setup();
  }

  // The best place: room for the half circle, for the cameras, and away from the monument.
  stageAt() {
    const boxes = this.api.boxes().filter((b) => b.maxX > -11.5 && b.minX < 11.5 && b.maxZ > -11.5 && b.minZ < 11.5);
    const near = (x, z) => { let d = 9; for (const b of boxes) { const dx = Math.max(b.minX - x, 0, x - b.maxX), dz = Math.max(b.minZ - z, 0, z - b.maxZ); d = Math.min(d, Math.hypot(dx, dz)); } return Math.min(d, 10.6 - Math.abs(x), 10.6 - Math.abs(z)); };
    const K = this.api.monument();
    const kDist = (x, z) => (K ? Math.hypot(x - K.x, z - K.z) : 9);
    let best = null;
    for (let x = -6.75; x <= 6.8; x += 0.75) for (let z = -6; z <= 6.8; z += 0.75) {
      if (near(x, z) < 1.1 || kDist(x, z) < 2.6) continue;
      for (let k = 0; k < 8; k++) {
        const yaw = k * Math.PI / 4;
        const pt = (fwd, side) => [x + Math.sin(yaw) * fwd - Math.cos(yaw) * side, z + Math.cos(yaw) * fwd + Math.sin(yaw) * side];
        let bad = 0;
        for (let i = -3; i <= 3; i++) if (near(...pt(Math.cos(i * STEP) * R1, Math.sin(i * STEP) * R1)) < 0.4) bad += 6;
        for (let i = -2.5; i <= 2.5; i++) if (near(...pt(Math.cos(i * STEP) * R2, Math.sin(i * STEP) * R2)) < 0.4) bad += 2;
        for (const [f, s] of [[-5.2, 1.6], [-4, 1], [-2.6, 0.6], [2, 0.6], [1.9, -0.6]]) { const d = Math.min(near(...pt(f, s)), kDist(...pt(f, s)) - 1.3); if (d < 0.3) bad += 5; else if (d < 0.7) bad += 1; }
        // The last shot goes to whichever side is clear, with nothing big in front of the lens.
        const last = [1, -1].map((s) => { let n = 0; for (const [f, d] of [[-2.6, 2.6], [-4.6, 4.2], [-1.6, 1.6], [-3.4, 3]]) { const c = Math.min(near(...pt(f, d * s)), kDist(...pt(f, d * s)) - 1.4); if (c < 0.3) n += 4; else if (c < 0.7) n += 1; } return n; });
        const side = last[0] <= last[1] ? 1 : -1;
        bad += Math.min(...last);
        // North has the desk and the painting: the better background for the half circle.
        const score = bad + (1 - Math.cos(yaw - Math.PI)) * 0.8 + Math.hypot(x - 1, z - 2.5) * 0.08;
        if (!best || score < best.score) best = { x, z, yaw, score, pt, side };
      }
    }
    return best || { x: 1, z: 2.5, yaw: Math.PI, side: 1, pt: (f, s) => [1 + s, 2.5 - f] };
  }

  setup() {
    const { api } = this, y = api.floorY(), S = this.stageAt(), player = api.player();
    this.S = S; this.y = y;
    api.lock(true); api.fade(true); api.cancelShot();
    api.view()?.classList.add('play-cinema');
    this.unhide = api.hide();
    player.position.set(S.x, y, S.z); player.rotation.y = S.yaw; player.visible = true;
    // The half circle, looking at the player. Whoever is not here leaves no gap.
    const put = (id, ang, r) => {
      const m = api.find(id);
      if (!m) return;
      this.moved.push({ m, p: m.position.clone(), ry: m.rotation.y, vis: m.visible });
      const [px, pz] = S.pt(Math.cos(ang) * r, Math.sin(ang) * r);
      m.position.set(px, y, pz); m.visible = true;
      m.rotation.y = Math.atan2(S.x - px, S.z - pz);
      m.userData._lastPos = { x: px, z: pz };
      this.clap.push({ id, m, rate: 7 + Math.random() * 4.5, off: Math.random() * 6, w: 0, late: Math.random() * 0.9 });
    };
    const front = SPEAKERS.filter((id) => api.find(id)), back = CROWD.filter((id) => api.find(id)).slice(0, api.low ? 5 : 8);
    front.forEach((id, i) => put(id, (i - (front.length - 1) / 2) * STEP, R1));
    // The second row a step nearer or farther where something stands in its place (the water cooler).
    const room = (x, z) => Math.min(9, ...api.boxes().map((b) => Math.hypot(Math.max(b.minX - x, 0, x - b.maxX), Math.max(b.minZ - z, 0, z - b.maxZ))));
    back.forEach((id, i) => {
      const a = (i - (back.length - 1) / 2) * STEP;
      put(id, a, [R2, R2 - 0.35, R2 + 0.4, R2 - 0.6, R2 + 0.8].find((r) => room(...S.pt(Math.cos(a) * r, Math.sin(a) * r)) > 0.4) || R2);
    });
    // Anyone else standing where the scene plays steps out of it.
    for (const m of api.npcs()) if (!this.moved.some((q) => q.m === m) && m.visible && Math.hypot(m.position.x - S.x, m.position.z - S.z) < 6.5) {
      this.moved.push({ m, p: m.position.clone(), ry: m.rotation.y, vis: true }); m.visible = false;
    }
    // Light: the room goes down, a warm lamp over the circle comes up.
    const r = api.renderer();
    this.exposure = r.toneMappingExposure;
    r.toneMappingExposure = this.exposure * 0.5;
    this.cone = makeLightCone({ strength: 0.6 });
    this.cone.position.set(S.x, y, S.z);
    this.lamp = new THREE.SpotLight(0xffe2b4, 2.3, 0, 0.66, 0.85, 0);
    this.lamp.position.set(S.x - Math.sin(S.yaw) * 1.5, y + 7.5, S.z - Math.cos(S.yaw) * 1.5);
    this.lamp.target.position.set(S.x + Math.sin(S.yaw) * 1.3, y, S.z + Math.cos(S.yaw) * 1.3);
    api.scene().add(this.cone, this.lamp, this.lamp.target);
    window.addEventListener('keydown', this.onKey);
    api.view()?.addEventListener('pointerdown', this.onTap);
  }

  go(phase) { this.phase = phase; this.t = 0; }
  skip() {
    if (this.t < 0.9) return;
    if (this.phase === 'wide') this.toHero();
    else if (this.phase === 'hero') this.toLines();
    else if (this.phase === 'last') this.toEnd();
  }
  toHero() { this.go('hero'); this.o.onTitle?.(); }
  toLines() {
    this.go('lines');
    this.applause = 0;
    const beats = (this.o.lines || []).map((l) => ({ npc: l.npc, text: l.text }));
    if (this.o.inesLine) beats.push({ npc: this.o.inesLine.npc, text: this.o.inesLine.text, action: 'finale_painting' });
    this.api.runLines(beats, (skipped) => {
      if (this.over) return;
      this.api.lock(true); this.api.cancelShot();
      if (skipped) { this.toEnd(); return; }
      this.paint = 0; this.go('last'); this.applause = 1; this.confetti();
      this.api.cheer?.();
    });
  }
  // Ines talks about the painting: show it, hearts and all, then her.
  showPainting() { this.api.hearts(); if (this.api.painting()) this.paint = 2.8; }
  toEnd() { if (this.phase === 'end') return; this.go('end'); this.api.fade(true); }

  finish() {
    if (this.over) return;
    this.clean();
    this.o.onDone?.();
    this.api.look(this.S.yaw);
    this.api.lock(false);
    this.api.fade(false);
  }
  clean() {
    this.over = true;
    const { api } = this;
    window.removeEventListener('keydown', this.onKey);
    api.view()?.removeEventListener('pointerdown', this.onTap);
    api.view()?.classList.remove('play-cinema');
    for (const q of this.moved) { q.m.position.copy(q.p); q.m.rotation.y = q.ry; q.m.visible = q.vis; q.m.userData._lastPos = { x: q.p.x, z: q.p.z }; }
    api.cancelShot();
    const cam = api.camera(); if (cam) { cam.fov = 60; cam.updateProjectionMatrix(); }
    const r = api.renderer(); if (r) r.toneMappingExposure = this.exposure;
    const sc = api.scene();
    if (sc) { sc.remove(this.cone, this.lamp, this.lamp.target); if (this.bits) sc.remove(this.bits.mesh); }
    this.cone.userData.dispose(); this.lamp.dispose?.();
    if (this.bits) { this.bits.mesh.geometry.dispose(); this.bits.mesh.material.dispose(); this.bits.mesh.dispose?.(); this.bits = null; }
    const p = api.player(); if (p) p.position.y = this.y;
    this.unhide?.();
  }

  // Points in the scene's own directions: fwd = where the player looks, side = to their left.
  at(fwd, side, h) { const [x, z] = this.S.pt(fwd, side); return new THREE.Vector3(x, this.y + h, z); }
  shoot(a, b, lookA, lookB, len, fov) {
    const e = this.api.calm ? 1 : ease(Math.min(1, this.t / len));
    const cam = this.api.camera();
    const narrow = cam.aspect < 0.8 ? 1.28 : 1;      // an upright phone sees less to the sides
    cam.position.copy(a).lerp(b, e);
    cam.lookAt(lookA.clone().lerp(lookB, e));
    if (cam.fov !== fov * narrow) { cam.fov = fov * narrow; cam.updateProjectionMatrix(); }
  }

  update(dt) {
    if (this.over) return;
    this.t += dt; this.time += dt;
    const { api } = this;
    if (this.phase === 'dark') {
      this.wide();
      // A second of black: new lamp, new shaders, everybody in place.
      if (this.t > 1.0) { this.go('wide'); this.applause = 1; api.fade(false); this.confetti(); api.fanfare?.(); }
    } else if (this.phase === 'wide') {
      this.wide();
      if (this.t > 5.2) this.toHero();
    } else if (this.phase === 'hero') {
      this.shoot(this.at(1.95, 0.75, 1.15), this.at(1.75, -0.55, 1.35), this.at(0, 0, 1.45), this.at(0, 0, 1.4), 5.5, 52);
      if (this.t > 1.0 && this.t < 4.2 && !api.calm) api.dance(this.time);
      else api.player().position.y = this.y;
      if (this.t > 5.6) this.toLines();
    } else if (this.phase === 'last') {
      const s = this.S.side;
      this.shoot(this.at(-2.6, 2.6 * s, 1.7), this.at(-4.6, 4.2 * s, 3.1), this.at(0.9, 0, 1.3), this.at(0.9, 0, 1.0), 6.5, 52);
      if (this.t > 0.6 && this.t < 5 && !api.calm) api.dance(this.time);
      else api.player().position.y = this.y;
      if (this.t > 6.8) this.toEnd();
    } else if (this.phase === 'end') {
      if (this.t > 0.6) { this.finish(); return; }
    }
    // While people talk the beam steps back, or it lies over their faces like fog.
    this.glow += ((this.phase === 'lines' ? 0.15 : 1) - this.glow) * (1 - Math.exp(-dt * 3));
    this.cone.userData.setStrength(this.glow);
    api.tickHearts();
    if (this.paint > 0) {
      this.paint -= dt;
      const g = api.painting(), cam = api.camera();
      if (g) {
        const p = g.getWorldPosition(new THREE.Vector3()), n = new THREE.Vector3(0, 0, 1).applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion()));
        const s = api.calm ? 0 : Math.max(0, this.paint / 2.8);
        cam.position.copy(p).addScaledVector(n, 3.9 + s * 0.6).setY(p.y - 0.25);
        cam.lookAt(p.x, p.y - 1.05, p.z);
        cam.fov = cam.aspect < 0.8 ? 66 : 56; cam.updateProjectionMatrix();
      }
    }
    for (const c of this.clap) this.applaud(c, dt);
    this.fall(dt);
  }
  wide() { this.shoot(this.at(-5.0, 1.6, 3.2), this.at(-3.1, 0.75, 2.15), this.at(1.2, 0, 1.1), this.at(1.6, 0, 1.25), 5.4, 54); }

  // Clapping hands on any rig: both hands meet in front of the chest. Everybody at
  // their own speed, starting when they feel like it: nobody has been cued this time.
  applaud(c, dt) {
    const want = this.applause && this.t > c.late ? 1 : 0;
    c.w += (want - c.w) * (1 - Math.exp(-dt * 6));
    if (c.w < 0.01) return;
    const sk = c.m.userData?.gltfChar?.skeleton;
    if (!sk) return;
    if (!c.b) { const f = (n) => sk.bones.find((b) => b.name === n || b.name.endsWith(n)); c.b = ['Left', 'Right'].map((s) => [f(s + 'Arm'), f(s + 'ForeArm'), f(s + 'Hand')]); }
    c.m.userData.gltfChar.touch?.();
    c.m.updateWorldMatrix(true, true);
    const yaw = c.m.rotation.y, f = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)), l = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const gap = 0.045 + 0.13 * Math.pow(Math.abs(Math.sin(this.time * c.rate * 0.5 + c.off)), 0.8);
    const [A, B] = c.b.map((q) => q[0]?.getWorldPosition(new THREE.Vector3()));
    if (!A || !B) return;
    const mid = A.clone().add(B).multiplyScalar(0.5);
    c.b.forEach(([up, fore, hand], i) => {
      if (!up || !fore || !hand) return;
      const s = i === 0 ? 1 : -1;
      const a = up.getWorldPosition(new THREE.Vector3()), e0 = fore.getWorldPosition(new THREE.Vector3()), h0 = hand.getWorldPosition(new THREE.Vector3());
      const L1 = a.distanceTo(e0), L2 = e0.distanceTo(h0);
      const T = mid.clone().addScaledVector(f, (L1 + L2) * 0.52).addScaledVector(UP, -(L1 + L2) * 0.2).addScaledVector(l, s * gap);
      const d = T.clone().sub(a), D = Math.min(d.length(), (L1 + L2) * 0.995); d.normalize();
      const ca = (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), ang = Math.acos(Math.max(-1, Math.min(1, ca)));
      const pole = new THREE.Vector3().addScaledVector(UP, -1).addScaledVector(l, s * 0.55);
      pole.addScaledVector(d, -pole.dot(d)).normalize();
      const E = a.clone().addScaledVector(d, Math.cos(ang) * L1).addScaledVector(pole, Math.sin(ang) * L1);
      aim(up, E.clone().sub(a).normalize(), c.w);
      const e1 = fore.getWorldPosition(new THREE.Vector3());
      const fd = T.clone().sub(e1).normalize();
      aim(fore, fd, c.w);
      aim(hand, fd.clone().addScaledVector(UP, 0.7).addScaledVector(l, -s * 0.15).normalize(), c.w);
    });
  }

  confetti() {
    if (this.api.calm) return;
    const n = this.api.low ? 70 : 240;
    if (!this.bits) {
      const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.055, 0.085), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), n);
      mesh.frustumCulled = false;
      const cols = [0xf0c75e, 0xc9a44c, 0xfff3d6, 0x3d5a98, 0x7fb7a6, 0xe08a6a].map((c) => new THREE.Color(c));
      for (let i = 0; i < n; i++) mesh.setColorAt(i, cols[i % cols.length]);
      this.bits = { mesh, p: [] };
      this.api.scene().add(mesh);
    }
    this.bits.p = Array.from({ length: n }, () => {
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 4.6;
      return { x: this.S.x + Math.sin(a) * r, y: this.y + 3.4 + Math.random() * 4.2, z: this.S.z + Math.cos(a) * r, v: 0.7 + Math.random() * 0.6, s: Math.random() * 6, w: 2 + Math.random() * 4 };
    });
  }
  fall(dt) {
    if (!this.bits) return;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
    this.bits.p.forEach((b, i) => {
      const ground = this.y + 0.012 + (i % 7) * 0.001;
      if (b.y > ground) { b.y = Math.max(ground, b.y - b.v * dt); b.s += dt * b.w; b.x += Math.sin(b.s) * 0.25 * dt; e.set(b.s, b.s * 0.6, b.s * 0.3); } else e.set(Math.PI / 2, 0, b.s);
      mesh4(m, p.set(b.x, b.y, b.z), q.setFromEuler(e), one);
      this.bits.mesh.setMatrixAt(i, m);
    });
    this.bits.mesh.instanceMatrix.needsUpdate = true;
  }
}
const mesh4 = (m, p, q, s) => m.compose(p, q, s);

// Point a bone (its +Y runs to the next joint) along a world direction, weight w.
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), vy = new THREE.Vector3();
function aim(b, dir, w) {
  b.updateWorldMatrix(true, false);
  b.getWorldQuaternion(q1);
  vy.copy(UP).applyQuaternion(q1);
  const turn = new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(vy, dir), w);
  b.parent.getWorldQuaternion(q2);
  b.quaternion.premultiply(q2.clone().invert().multiply(turn).multiply(q2));
}
