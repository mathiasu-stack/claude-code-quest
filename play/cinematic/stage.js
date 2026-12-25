// stage.js: the part of the opening film that is shot in the real office (intro.js has the
// clock and everything flat). Who stands where, and one camera per shot. Everybody is put
// back afterwards, and the last shot ends exactly where the game's own camera begins.
//
// api: finaleStage() of play.js, plus followPose() (where the game's camera would be),
// station(ch), draw() (one picture, unseen, so that nothing is new to the graphics card).

import * as THREE from 'three';
import { Finale } from '../ceremony/finale.js';
import { LIT } from '../world/stationKit.js';
import { BAR, CLAP } from './intro.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ease = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const NEVER = new Set(['maya', 'newhire']);                 // no Maya, no ending, not even in a late save
const CROWD = [['tania', -1.75, 4.9], ['aisha', -0.95, 5.55], ['partner', 0, 5.0], ['kenji', 0.95, 5.55], ['folderman', 1.75, 4.9], ['diana', -2.5, 5.7], ['linda', 2.5, 5.7]];
const DOOR = { x: -2.7, z: -2.2, ry: Math.PI };             // where a new player starts

export class FilmStage {
  constructor(api) {
    this.api = api; this.ready = true; this.shot = null; this.at = 0; this.warmed = 0; this.closed = false;
    api.lock(true); api.cancelShot();
    api.view()?.classList.add('play-cinema');
    this.unhide = api.hide();
    // By id, never by mesh: a colleague's real model can arrive in the middle of a shot and
    // take the place of the first one, at that one's old post.
    this.posts = new Map(); this.cast = new Map();
    this.people();
    const p = api.player();
    this.me = { p: p.position.clone(), ry: p.rotation.y };
    // Her painting hangs in the lobby. Its lamp stays on: one light more or less and every
    // material in the building is compiled again (5 seconds).
    this.face = (api.painting()?.children || []).filter((o) => o.visible && !o.isLight);
    for (const o of this.face) o.visible = false;
    this.shots = [
      ['lobby', 0, 1.25], ['claps', 2, 3], ['desk', 3, 3.5], ['board', 3.5, 4], ['promo', 4, 4.5], ['garden', 4.5, 5], ['ines', 6, 7], ['door', 7, 9],
    ].map(([id, from, to]) => ({ id, from: from * BAR, len: (to - from) * BAR }));
  }
  // Everybody on the floor now: { id, m }. Who is new gets their post written down.
  people() {
    return this.api.npcs().map((m) => {
      const id = m.userData.npc?.id;
      if (!this.posts.has(id)) this.posts.set(id, { p: m.position.clone(), ry: m.rotation.y, vis: m.visible });
      return { id, m };
    });
  }
  get tall() { return this.api.camera().aspect < 0.8; }
  find(id) { return this.people().find((q) => q.id === id)?.m; }
  home() {
    this.cast.clear();
    for (const { id, m } of this.people()) {
      const q = this.posts.get(id);
      m.position.copy(q.p); m.rotation.y = q.ry; m.visible = q.vis && !NEVER.has(id); this.still(m);
      if (m.visible) this.cast.set(id, { m });
    }
    const p = this.api.player(); p.position.set(DOOR.x, this.api.floorY(), DOOR.z); p.rotation.y = DOOR.ry; p.visible = false;
  }
  still(m) { m.userData._lastPos = { x: m.position.x, z: m.position.z }; }   // moved, not walked
  only(...ids) { for (const { id, m } of this.people()) if (!ids.includes(id)) { m.visible = false; this.cast.delete(id); } }
  put(id, x, z, ry) {
    const m = this.find(id); if (!m) return null;
    m.position.set(x, this.api.floorY(), z); m.rotation.y = ry; m.visible = true; this.still(m);
    this.cast.set(id, { m, at: [x, z, ry] });
    return m;
  }
  // Somebody's model was exchanged since the shot began: the new one goes on where the old one was.
  recast() {
    for (const { id, m } of this.people()) {
      const c = this.cast.get(id);
      if (!c) { m.visible = false; continue; }
      if (c.m === m) continue;
      if (c.at) this.put(id, ...c.at); else c.m = m;
      const k = this.clap.find((q) => q.id === id); if (k) { k.m = m; k.b = null; }
    }
  }

  // From a to b while looking from la to lb. An upright phone sees less to the sides.
  look(e, a, b, la, lb, fov, tall = 1.25) {
    const cam = this.api.camera(), y = this.api.floorY(), k = this.api.calm ? 0.6 : e, f = cam.aspect < 0.8 ? fov * tall : fov;
    cam.position.lerpVectors(a, b, k); cam.position.y += y;
    const l = la.clone().lerp(lb, k); cam.lookAt(l.x, l.y + y, l.z);
    if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); }
  }
  turnTo(m, x, z, k) { const d = Math.atan2(x - m.position.x, z - m.position.z) - m.rotation.y; m.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * k; }

  // ── The shots: begin (people in place) and every frame ─────────────────────
  begin(id) {
    this.home(); this.shot = id; this.clap = [];
    const S = this['set_' + id]; S?.call(this);
  }
  set_lobby() { this.only('linda', 'aisha', 'kenji', 'diana', 'folderman', 'tania', 'partner', 'ines'); }
  run_lobby(t, len, dt) {
    this.look(ease(t / len), V(1.6, 2.7, 9.4), V(3.3, 1.55, 3.4), V(2.5, 1.2, -4), V(5.2, 1.3, -2.2), 55, 1.2);
    // They go on with their day a moment too long, then all turn at once.
    const c = this.api.camera().position;
    if (t > 1.75) for (const q of this.cast.values()) this.turnTo(q.m, c.x, c.z, 1 - Math.exp(-dt * 9));
  }
  set_claps() {
    this.only(...CROWD.map((c) => c[0]));
    const n = this.tall ? 0.72 : 1;                          // closer together for an upright phone
    for (const [id, x, z] of CROWD) { const m = this.put(id, x * n, z, Math.atan2(-x * n, 8.6 - z)); if (m) this.clap.push({ id, m, rate: 2 * Math.PI / CLAP, off: 0, w: 1, late: 0 }); }
  }
  run_claps(t, len, dt) {
    this.look(t / len, V(0.35, 1.5, this.tall ? 10.2 : 9.0), V(-0.2, 1.48, this.tall ? 9.7 : 8.5), V(0, 1.28, 5), V(0, 1.28, 5), 46, 1.35);
    this.applaud(t < CLAP * 7.2 ? 1 : 0, t, dt);           // the cut is on the first clap, and they stop dead
  }
  // The hands are the ending's (finale.js); there everybody claps in their own time, here nobody does.
  applaud(on, t, dt) { const o = { applause: on, t: 9, time: t }; for (const c of this.clap) Finale.prototype.applaud.call(o, c, dt); }

  set_desk() {
    this.only();
    const s = this.api.station('ch01');
    if (!s) return;
    if (!this.used) { this.used = s; this.before = s.k.snap(); }
    s.k.quick(false); s.k.restore(s.start, 0);
    s.rig.good[0](s.k).catch(() => {});
    this.lit = false;
  }
  run_desk(t, len) {
    const s = this.api.station('ch01'), g = s?.g; if (!g) return;
    if (t > 0.55 && !this.lit) { this.lit = true; s.k.light(s.k.ready, LIT.green); s.k.burst(0, 1.2, 0.3, LIT.green); }
    const w = (x, y, z) => { const p = g.localToWorld(V(x, y, z)); p.y -= this.api.floorY(); return p; };
    this.look(t / len, w(0.8, 1.65, 3.9), w(0.35, 1.55, 3.1), w(0, 1.46, 0), w(0, 1.46, 0), 48, 1.3);
  }
  set_board() { this.only(); }
  run_board(t, len) { this.look(t / len, V(-6.1, 1.75, -5.0), V(-7.1, 1.7, -5.7), V(-10.8, 1.55, -6), V(-10.8, 1.55, -6), 46, 1.75); }

  set_promo() {
    this.only('tania', 'aisha', 'partner', 'kenji', 'folderman');
    const p = this.api.player(); p.position.set(0, this.api.floorY(), 6.1); p.rotation.y = 0; p.visible = true;
    for (const [id, x, z] of CROWD.slice(0, 5)) { const m = this.put(id, x * (this.tall ? 0.8 : 1.15), z - 1.0, Math.atan2(-x, 6.1 - z + 1.0)); if (m) this.clap.push({ id, m, rate: 2 * Math.PI / CLAP, off: 0, w: 1, late: 0 }); }
    this.confetti();
  }
  run_promo(t, len, dt) {
    this.look(t / len, V(0.9, 1.05, 8.5), V(-0.5, 1.2, 8.3), V(0, 1.32, 6.1), V(0, 1.36, 6.1), 46, 1.25);
    this.applaud(1, t, dt);
    if (!this.api.calm) this.api.dance(t + 1.42);
    this.fall(dt);
  }
  confetti() {
    if (this.api.calm) return;
    const n = this.api.low ? 60 : 170, q = this.bits ||= new THREE.InstancedMesh(new THREE.PlaneGeometry(0.05, 0.08), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), n);
    const cols = [0xf0c75e, 0xc9a44c, 0xfff3d6, 0x3d5a98, 0x7fb7a6].map((c) => new THREE.Color(c));
    q.frustumCulled = false;
    this.fly = Array.from({ length: n }, (_, i) => { q.setColorAt(i, cols[i % 5]); return { x: (Math.random() - 0.5) * 4.6, y: 1.3 + Math.random() * 2.2, z: 4.6 + Math.random() * 3, v: 0.7 + Math.random() * 0.5, s: Math.random() * 6 }; });
    this.api.scene().add(q); this.fall(0);
  }
  fall(dt) {
    if (!this.bits) return;
    const o = this._o ||= new THREE.Object3D(), y = this.api.floorY();
    this.fly?.forEach((b, i) => { b.y -= b.v * dt; b.s += dt * 4; o.position.set(b.x + Math.sin(b.s) * 0.06, y + Math.max(0.02, b.y), b.z); o.rotation.set(b.s, b.s * 0.6, 0); o.updateMatrix(); this.bits.setMatrixAt(i, o.matrix); });
    this.bits.instanceMatrix.needsUpdate = true;
  }

  // Sprout waits among the beds, hears you, turns round and hops. If its models are not
  // there in time, intro.js shows a picture of the same.
  garden() { return this.api.garden()?.loaded ? this.api.garden().stage : null; }
  set_garden() {
    this.only(); this.hopped = false;
    if (this.bits) this.api.scene().remove(this.bits);
    const s = this.garden()?.sprout; if (s) { s.yaw = s.yawTo = 0.6; s.hop = 0; }
  }
  run_garden(t, len, dt) {
    const g = this.garden(), s = g?.sprout; if (!s) return;
    this.look(t / len, V(-0.35, 1.15, 23.5), V(-0.75, 1.1, 23.9), V(-2.7, 0.95, 27), V(-2.7, 0.95, 27), 42, 1.15);
    const c = this.api.camera().position;
    if (t > 0.1) s.yawTo = Math.atan2(c.x - s.g.position.x, c.z - s.g.position.z);
    if (t > 0.75 && !this.hopped && !this.api.calm) { this.hopped = true; s.hop = 1; }
    g.update(dt, false);
  }

  // She stands in front of the elevator and looks at whoever is looking.
  set_ines() { this.only('ines'); this.put('ines', 4.2, -5.2, 1.75); if (this.bits) this.api.scene().remove(this.bits); }
  run_ines(t, len, dt) {
    this.look(ease(t / len), V(2.5, 1.25, -3.6), V(2.85, 1.2, -3.95), V(4.45, 1.08, -5.2), V(4.35, 1.1, -5.2), 40, 1.05);
    const m = this.find('ines'), c = this.api.camera().position;
    if (m && t > 0.55) this.turnTo(m, c.x, c.z, 1 - Math.exp(-dt * 5));
  }

  // From the front door to the player's back, a moment there under the title, then up to
  // the place where the game takes over.
  set_door() {
    const s = this.find('sarah'); if (s) { s.visible = false; this.cast.delete('sarah'); }   // she stands right inside the door
    this.api.player().visible = true;
    this.to = this.api.followPose();
    this.from = { p: V(-2.6, 1.7, 9.6), l: V(-2.6, 1.5, -2.2) };
    this.mid = { p: V(-3.0, 1.62, 1.35), l: V(-2.7, 1.85, -2.2) };
  }
  run_door(t, len) {
    const cam = this.api.camera(), calm = this.api.calm, to = this.to, { from, mid } = this;   // floor 1: its height is 0
    const e = calm ? 1 : ease((t - 0.4) / 2.6), k = calm ? (t > len - 0.5 ? 1 : 0) : ease((t - len + 1.7) / 1.6);
    cam.position.lerpVectors(from.p, mid.p, e).lerp(to.p, k); cam.lookAt(from.l.clone().lerp(mid.l, e).lerp(to.l, k));
    if (cam.fov !== 60) { cam.fov = 60; cam.updateProjectionMatrix(); }
  }

  // ── Called by intro.js ─────────────────────────────────────────────────────
  // While the paintings are on: each shot once, unseen, a few frames apart.
  warm() {
    if (++this.at % 12) return;
    if (this.at === 12 && !this.api.low) this.api.garden()?.prepare?.().catch(() => {});
    const s = this.shots.find((q) => !q.warm && (q.id !== 'garden' || this.garden()));
    if (!s) return;
    s.warm = true; this.warmed++;
    this.begin(s.id);
    this['run_' + s.id](0, s.len, 0);
    try { this.api.draw(); } catch {}
  }
  open() { this.warmed = 99; this.tick(0, 0); }
  tick(dt, t) {
    if (this.closed) return;
    let s = this.shots[0];
    for (const q of this.shots) if (t >= q.from) s = q;
    if (this.shot !== s.id || (s === this.shots[0] && !this.live)) { this.live = true; this.begin(s.id); }
    else this.recast();
    this['run_' + s.id](Math.min(s.len, t - s.from), s.len, dt);
  }
  close() {
    if (this.closed) return;
    this.closed = true;
    const { api } = this;
    this.home();
    for (const { id, m } of this.people()) m.visible = this.posts.get(id).vis;
    const p = api.player(); if (p) { p.position.copy(this.me.p); p.rotation.y = this.me.ry; p.visible = true; p.userData.gltfChar?.setHop?.(null); }
    if (this.used) { const s = this.used; this.shot = null; s.k.quick(true); s.k.restore(this.before, 0); s.k.quick(false); }
    for (const o of this.face) o.visible = true;
    try { this.garden()?.home(); } catch {}
    if (this.bits) { api.scene()?.remove(this.bits); this.bits.geometry.dispose(); this.bits.material.dispose(); this.bits.dispose(); }
    api.view()?.classList.remove('play-cinema');
    this.unhide?.();
    const cam = api.camera(); if (cam) { cam.fov = 60; cam.updateProjectionMatrix(); }
    api.settle?.();
    api.lock(false);
  }
}
