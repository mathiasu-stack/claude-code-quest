// dialogueCamera.js: where the camera stands while somebody talks.
//
// The follow camera sits behind the player, so in a conversation the player's back
// covered the speaker, and with a wall behind the player it looked down at the carpet.
// When a line starts, this picks a spot from which the speaker's face and upper body
// are in the clear (over the player's shoulder if there is room, closer and more from
// the side if not), glides there, and glides back when the conversation is over.
//
//   focus(mesh)   somebody speaks: find a shot of them (null: stay where we are)
//   tick(dt)      every frame while the conversation holds the controls
//   release(pose) the conversation is over; pose: where the follow camera belongs now
//   openArc(...)  where there is room to film the player from (promotion ceremony)
//   before(), after(dt)   around the follow camera's own work, for the way back
//   cancel()      back to the follow camera at once
//
// Spots are computed from where people really stand, never stored: characters move.
// The picture is framed for the part of the screen that the dialogue card and the
// painted portrait leave free, so it holds on a phone and on a wide screen.

import * as THREE from 'three';
import { lineHits, hasTree, buildTree } from '../world/rayTest.js';

const UP = new THREE.Vector3(0, 1, 0);
const GLIDE = 0.75, BACK = 0.55;      // seconds
const BODY_R = 0.3;                   // a person, seen from above
const SPAN = 0.92;                    // metres of the speaker to show, from above the hair down
const ease = (t) => t * t * (3 - 2 * t);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function headOf(mesh, out = new THREE.Vector3()) {
  const sk = mesh.userData?.gltfChar?.skeleton;
  let b = mesh.userData?._headBone;
  if (sk && !b) {
    b = sk.bones.find((x) => /(^|[:_]|mixamorig\d*)Head$/i.test(x.name)) || null;
    Object.defineProperty(mesh.userData, '_headBone', { value: b, enumerable: false, configurable: true });
  }
  if (b) { b.getWorldPosition(out); out.y += 0.08; return out; }
  return out.set(mesh.position.x, mesh.position.y + 1.58 * (mesh.scale?.y || 1), mesh.position.z);
}

// Distance from point p to the segment a-b, all on the floor plane; t = how far along.
function segDist(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1)));
  return { d: Math.hypot(px - ax - dx * t, pz - az - dz * t), t };
}

// deps: { scene(), camera(), player(), people(), walls(), dialogue(), view(), calm() }
export function createDialogueCamera(deps) {
  let who = null;             // whose shot this is
  let at = new THREE.Vector3(), planned = new THREE.Vector3();
  let head = new THREE.Vector3();
  let t = 0, from = null;     // the glide to the shot
  let averted = 0;            // how long the speaker has looked away from the lens
  let home = null;            // where the follow camera was: { p, q, fov }
  let back = 0;               // > 0 while gliding back
  let fov = 60, frame = null; // smoothed framing
  let hid = false, hidFrom = 0.42;   // hidFrom: how close the lens may come before the player steps out of the picture
  let still = null;           // less motion: the one picture of this shot
  let tags = [];               // name tags put away for the shot: the card says who it is
  const line = new THREE.Ray();
  const v = new THREE.Vector3(), hit = new THREE.Vector3(), eye = new THREE.Vector3(), box = new THREE.Box3();

  // Solid things around the speaker, as boxes; a hit box is then tested exactly.
  function solidsNear(p, r) {
    const out = [], people = new Set([deps.player(), ...deps.people()]);
    const walk = (o) => {
      if (!o.visible || people.has(o) || o.isSprite || o.isLight || o.isSkinnedMesh) return;
      if (o.isMesh && o.geometry && !o.userData.crossFloorSky) {
        const m = Array.isArray(o.material) ? o.material[0] : o.material;
        if (m && !(m.transparent && m.opacity < 0.45) && m.blending !== THREE.AdditiveBlending && m.side !== THREE.BackSide) {
          if (o.isInstancedMesh) { if (!o.boundingBox) o.computeBoundingBox(); box.copy(o.boundingBox); }
          else { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); box.copy(o.geometry.boundingBox); }
          box.applyMatrix4(o.matrixWorld);
          if (box.distanceToPoint(p) < r) out.push({ o, box: box.clone() });
        }
      }
      for (const c of o.children) walk(c);
    };
    walk(deps.scene());
    return out;
  }
  function blocked(solids, a, b) {
    v.subVectors(b, a);
    const len = v.length();
    line.set(a, v.divideScalar(len || 1));
    for (const s of solids) {
      if (s.box.containsPoint(a) || (line.intersectBox(s.box, hit) && hit.distanceTo(a) <= len)) { if (lineHits(s.o, a, b)) return true; }
    }
    return false;
  }

  // The speaker's surroundings, looked up once per spot. prepare() does it while
  // the player walks up, a little per frame, so the key press finds it done.
  let around = null;           // { mesh, x, z, solids, walls, todo }
  const same = (mesh) => around && around.mesh === mesh && performance.now() - around.at < 20000 && Math.hypot(mesh.position.x - around.x, mesh.position.z - around.z) < 0.3;
  function surroundings(mesh) {
    if (same(mesh)) return around;
    headOf(mesh, eye);
    const solids = solidsNear(eye, 4.2);
    const walls = deps.walls().filter((o) => o.material?.blending !== THREE.AdditiveBlending).map((o) => {
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      return { o, box: o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld) };
    }).filter((w) => w.box.distanceToPoint(eye) < 4.2);
    around = { mesh, x: mesh.position.x, z: mesh.position.z, at: performance.now(), solids, walls, todo: solids.map((s) => s.o.geometry).filter((g) => !hasTree(g)) };
    return around;
  }

  // Where to stand for a shot of `mesh`. `towards`: the angle the speaker faces.
  function plan(mesh, towards) {
    const P = deps.player().position, S = mesh.position;
    headOf(mesh, head);
    const gap = Math.hypot(P.x - S.x, P.z - S.z);
    const { solids, walls } = surroundings(mesh);
    const others = deps.people().filter((m) => m !== mesh && m.visible && Math.hypot(m.position.x - S.x, m.position.z - S.z) < 4);
    const behindThem = deps.people().filter((m) => m !== mesh && m.visible && Math.hypot(m.position.x - S.x, m.position.z - S.z) < 9);
    const chest = new THREE.Vector3(S.x, head.y - 0.55, S.z);
    const list = [];
    const add = (deg, r, base) => { for (const s of deg ? [1, -1] : [1]) list.push({ a: THREE.MathUtils.degToRad(deg) * s, r, base }); };
    if (gap < 3) { add(15, gap + 0.75, 0); add(19, gap + 0.45, 0.3); add(26, gap + 0.35, 0.6); }
    add(30, 2.1, 1); add(38, 1.8, 1.2); add(48, 1.9, 1.7); add(48, 1.5, 1.9); add(62, 1.7, 2.6);
    add(22, 1.35, 2.4); add(34, 1.2, 2.6); add(75, 1.5, 4); add(0, 1.05, 4.5); add(12, 0.95, 4.6);
    // What costs nothing is counted first; then the lines of sight, best spot
    // first, until no spot that is left can still win.
    for (const c of list) {
      const C = c.C = new THREE.Vector3(S.x + Math.sin(towards + c.a) * c.r, head.y + 0.06, S.z + Math.cos(towards + c.a) * c.r);
      let score = c.base;
      // The portrait stands on the left, so the player's shoulder belongs on the right.
      if (c.a > 0) score += 0.6;
      if (Math.abs(wrap(towards + c.a - mesh.rotation.y)) > 1.9) score += 0.3;   // they still have to turn round
      if (solids.some((s) => s.box.distanceToPoint(C) < 0.12 && s.box.getSize(v).length() < 6)) score += 30;
      // Nobody between, the player least of all.
      const p = segDist(P.x, P.z, C.x, C.z, S.x, S.z);
      if (p.t > 0.02 && p.t < 0.95 && p.d < BODY_R + 0.12) score += p.d < BODY_R ? 40 : 6;
      if (Math.hypot(P.x - C.x, P.z - C.z) < 0.5) score += 12;
      for (const o of others) {
        const q = segDist(o.position.x, o.position.z, C.x, C.z, S.x, S.z);
        if (q.t < 0.9 && q.d < BODY_R + 0.05) score += 20;
        if (Math.hypot(o.position.x - C.x, o.position.z - C.z) < 0.45) score += 25;
      }
      // Nobody right behind the speaker either: two heads on one body.
      for (const o of behindThem) {
        const dS = Math.hypot(S.x - C.x, S.z - C.z), dO = Math.hypot(o.position.x - C.x, o.position.z - C.z);
        const off = Math.abs(wrap(Math.atan2(o.position.x - C.x, o.position.z - C.z) - Math.atan2(S.x - C.x, S.z - C.z)));
        // Beside the lens: a head as large as the speaker's at the edge.
        if (dO < Math.min(1.3, dS)) { if (off < 0.75) score += 3.5; continue; }
        if (dO < dS) continue;
        const need = 0.3 / dS + 0.32 / dO;
        if (off < need) score += 5 + 3 * (1 - off / need);
      }
      c.score = score;
    }
    let best = null;
    for (const c of list.map((c, i) => ({ ...c, i })).sort((a, b) => a.score - b.score || a.i - b.i)) {
      if (best && c.score > best.score) break;
      const C = c.C;
      let score = c.score;
      // A little space behind the lens as well: nothing may poke through it.
      const behind = C.clone().addScaledVector(v.subVectors(C, head).setY(0).normalize(), 0.25);
      if (blocked(walls, head, behind)) score += 100;
      const side = new THREE.Vector3(Math.cos(towards + c.a), 0, -Math.sin(towards + c.a));
      for (const [dst, cost] of [[head, 40], [chest, 8], [head.clone().addScaledVector(side, 0.2).setY(head.y - 0.3), 6], [head.clone().addScaledVector(side, -0.2).setY(head.y - 0.3), 6]]) {
        if (best && score > best.score) break;
        if (blocked(solids, C, dst)) score += cost;
      }
      if (!best || score < best.score || (score === best.score && c.i < best.i)) best = { C, score, a: c.a, r: c.r, i: c.i };
    }
    return best;
  }

  // The free part of the screen, in pixels of the 3D view: { x, top, bottom, w, h }.
  let area = null, areaAt = 0;   // measured ten times a second: reading the page makes the browser lay it out
  function freeArea() {
    const now = performance.now();
    if (!area || now - areaAt > 100) { area = measureArea(); areaAt = now; }
    return area;
  }
  function measureArea() {
    const V = deps.view().getBoundingClientRect(), w = V.width || 1, h = V.height || 1;
    const d = deps.dialogue();
    const card = d?.querySelector('.dlg-card')?.getBoundingClientRect();
    const bust = d?.querySelector('.dlg-bust')?.getBoundingClientRect();
    const has = !!d?.classList.contains('visible') && card?.height > 0;
    const top = h * 0.07;
    if (!has) return { x: w / 2, top, bottom: h * 0.92, w, h };
    const cardTop = card.top - V.top;
    if (w < h) {
      // Upright phone: the portrait stands on the card. Beside it, or above when that is too narrow.
      const right = bust?.width ? bust.right - V.left : 0;
      return { x: Math.max(w / 2, Math.min(w * 0.68, (right + w) / 2)), top: Math.max(top, Math.min(130, h * 0.16)), bottom: Math.max(h * 0.42, cardTop - 6), w, h };
    }
    // Phone held sideways: the card takes the right side, whole height.
    if (h < 500 && card.left - V.left > w * 0.3) return { x: Math.max(w * 0.2, (card.left - V.left) / 2), top: h * 0.12, bottom: h, w, h };
    const right = bust?.width ? bust.right - V.left : 0;
    return { x: Math.max(w * 0.5, Math.min(w * 0.68, right + (w - right) * 0.36)), top, bottom: Math.max(h * 0.5, cardTop - 4), w, h };
  }

  // Point a camera standing at `p` so that the speaker fills the free area.
  const q0 = new THREE.Quaternion(), e0 = new THREE.Euler(0, 0, 0, 'YXZ');
  function solve(p, dt) {
    const f = freeArea();
    if (!frame) frame = { ...f };
    const k = 1 - Math.exp(-dt * 6);
    for (const n of ['x', 'top', 'bottom', 'w', 'h']) frame[n] += (f[n] - frame[n]) * k;
    const topY = head.y + 0.24, midY = topY - SPAN / 2;
    const dist = Math.max(0.5, Math.hypot(head.x - p.x, head.z - p.z));
    // Focal length in pixels; on a narrow phone the shoulders decide.
    let focal = Math.min((frame.bottom - frame.top) * dist / SPAN, frame.w * 0.95 * dist / 0.72);
    let deg = THREE.MathUtils.radToDeg(2 * Math.atan(frame.h / 2 / focal));
    deg = Math.max(24, Math.min(66, deg));
    focal = frame.h / 2 / Math.tan(THREE.MathUtils.degToRad(deg / 2));
    // The top of the head stays under the top edge of the free area.
    const cy = Math.max((frame.top + frame.bottom) / 2, frame.top + (SPAN / 2) * focal / dist);
    const yaw = Math.atan2(-(head.x - p.x), -(head.z - p.z)) + Math.atan((frame.x - frame.w / 2) / focal);
    const pitch = Math.atan2(midY - p.y, dist) + Math.atan((cy - frame.h / 2) / focal);
    q0.setFromEuler(e0.set(pitch, yaw, 0));
    return { q: q0, fov: deg };
  }

  function show(cam, p, q, f) {
    cam.position.copy(p); cam.quaternion.copy(q);
    if (Math.abs(cam.fov - f) > 1e-3) { cam.fov = f; cam.updateProjectionMatrix(); }
  }
  // The player fades out of the way when the lens passes through them.
  function clearLens(cam) {
    const pl = deps.player();
    const close = !!pl && Math.hypot(cam.position.x - pl.position.x, cam.position.z - pl.position.z) < hidFrom
      && cam.position.y - pl.position.y < 2.1;
    if (close && pl.visible) { pl.visible = false; hid = true; }
    else if (!close && hid) { pl.visible = true; hid = false; }
  }

  function hideTags() {
    for (const m of [deps.player(), ...deps.people()]) for (const c of m?.children || []) {
      if (c.isSprite && c.visible && !c.userData._isSpeechBubble) { c.visible = false; tags.push(c); }
    }
  }
  function hideClutter() { for (const o of deps.clutter()) if (o?.visible) { o.visible = false; tags.push(o); } }
  function showTags() { for (const c of tags) c.visible = true; tags = []; }

  return {
    get active() { return !!who; },
    get busy() { return !!who || back > 0; },
    get speaker() { return who; },
    // Called every frame while somebody is in talking reach (null: nobody).
    prepare(mesh) {
      if (!mesh) return;
      if (!same(mesh)) { surroundings(mesh); return; }
      const t0 = performance.now();
      while (around.todo.length && performance.now() - t0 < 2) buildTree(around.todo.pop());
    },
    // What the picture is of, for a check: where the shot stands and how good it is.
    info: null,
    focus(mesh, again = false) {
      const cam = deps.camera(), pl = deps.player();
      if (!cam || !pl || !mesh || mesh === pl || !mesh.visible) return;
      if (mesh === who && !again && Math.hypot(mesh.position.x - planned.x, mesh.position.z - planned.z) < 0.5) return;
      const gap = Math.hypot(mesh.position.x - pl.position.x, mesh.position.z - pl.position.z);
      if (gap > 9) return;
      if (!home) home = { p: cam.position.clone(), q: cam.quaternion.clone(), fov: back > 0 ? 60 : cam.fov };
      back = 0;
      const towards = gap > 0.05 ? Math.atan2(pl.position.x - mesh.position.x, pl.position.z - mesh.position.z) : mesh.rotation.y;
      // Somebody who has turned to point at a thing: from between that thing and the player.
      const s = plan(mesh, again ? mesh.rotation.y + Math.max(-0.6, Math.min(0.6, wrap(towards - mesh.rotation.y))) : towards);
      averted = 0;
      who = mesh; planned.copy(mesh.position);
      at.copy(s.C); still = null;
      this.info = { score: s.score, deg: Math.round(THREE.MathUtils.radToDeg(s.a)), r: s.r };
      from = { p: cam.position.clone(), q: cam.quaternion.clone(), fov: cam.fov };
      t = deps.calm() ? 1 : 0;
      if (t === 0 && from.p.distanceTo(at) > 14) t = 1;      // too far to fly: cut
      frame = null; area = null;
      hideTags(); hideClutter();
    },
    tick(dt) {
      const cam = deps.camera();
      if (!cam) return;
      if (!who) { if (back > 0) this.after(dt); return; }
      if (Math.hypot(who.position.x - planned.x, who.position.z - planned.z) > 0.8) { this.focus(who, true); }
      if (deps.calm()) {
        // One still picture. It is taken again only when the card has really
        // changed size, so a longer line does not cover the face.
        const f = freeArea(), was = still?.f;
        if (!was || Math.abs(f.bottom - was.bottom) > 50 || Math.abs(f.x - was.x) > 60 || f.w !== was.w || f.h !== was.h) {
          headOf(who, head); frame = null;
          const s = solve(at, 1);
          still = { f, q: s.q.clone(), fov: s.fov };
        }
        t = 1; hidFrom = 1.3;
        show(cam, at, still.q, still.fov); clearLens(cam);
        return;
      }
      const off = Math.abs(wrap(Math.atan2(at.x - who.position.x, at.z - who.position.z) - who.rotation.y));
      averted = off > 1.3 ? averted + dt : 0;
      if (averted > 0.8 && t >= 1) this.focus(who, true);
      const h = headOf(who, v);
      head.lerp(h, 1 - Math.exp(-dt * 4));                    // breathing does not shake the picture
      const s = solve(at, dt);
      t = Math.min(1, t + dt / GLIDE);
      const e = ease(t);
      const p = from.p.clone().lerp(at, e);
      show(cam, p, from.q.clone().slerp(s.q, e), from.fov + (s.fov - from.fov) * e);
      hidFrom = e > 0.6 ? 1.3 : 0.42;   // a shoulder this near is a blob of hair at the edge
      clearLens(cam);
    },
    release(pose = null) {
      if (!who) return;
      who = null; frame = null;
      if (pose && home) { home.p.copy(pose.p); home.q.copy(pose.q); home.fov = pose.fov; }
      showTags();
      const cam = deps.camera();
      if (!cam || !home) return;
      from = { p: cam.position.clone(), q: cam.quaternion.clone(), fov: cam.fov };
      back = deps.calm() ? 0.001 : BACK;
    },
    // A piece of a circle round `mesh` from which it can be filmed with nothing in
    // the way: { yaw, half, r, h }. `face`: where the lens would like to be (the
    // front), `inside(x, z)`: still the same room, so never through an open door.
    openArc(mesh, face, inside) {
      headOf(mesh, head);
      const S = mesh.position, eyes = head.clone(), knees = new THREE.Vector3(S.x, S.y + 0.6, S.z);
      const solids = solidsNear(eyes, 5), others = deps.people().filter((m) => m !== mesh && m.visible);
      const walls = deps.walls().filter((o) => o.material?.blending !== THREE.AdditiveBlending).map((o) => {
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        return { o, box: o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld) };
      });
      const N = 32, C = new THREE.Vector3();
      let best = null;
      for (const [r, h, cost] of [[4.4, 2.0, 0], [3.6, 1.9, 0.5], [2.9, 1.8, 1.2], [2.2, 1.7, 2.4]]) {
        const bad = [];
        for (let i = 0; i < N; i++) {
          const a = i / N * Math.PI * 2;
          C.set(S.x + Math.sin(a) * r, S.y + h, S.z + Math.cos(a) * r);
          const past = C.clone().addScaledVector(v.subVectors(C, eyes).setY(0).normalize(), 0.35);
          let n = 0;
          if (!inside(past.x, past.z) || blocked(walls, eyes, past) || solids.some((s) => s.box.distanceToPoint(C) < 0.15 && s.box.getSize(v).length() < 6)) n = 10;
          else {
            if (blocked(solids, C, eyes)) n += 4;
            if (blocked(solids, C, knees)) n += 1.5;
            for (const o of others) {
              const q = segDist(o.position.x, o.position.z, C.x, C.z, S.x, S.z);
              if (Math.hypot(o.position.x - C.x, o.position.z - C.z) < 0.7) n += 4;
              else if (q.t < 0.9 && q.d < 0.45) n += 3;
            }
          }
          bad.push(n);
        }
        for (const half of [4, 2, 1]) for (let i = 0; i < N; i++) {
          let score = cost + (4 - half) * 0.35 + Math.abs(wrap(i / N * Math.PI * 2 - face)) * 0.8;
          for (let k = -half; k <= half; k++) score += bad[(i + k + N) % N];
          if (!best || score < best.score) best = { score, yaw: i / N * Math.PI * 2, half: (half - 0.5) / N * Math.PI * 2, r, h };
        }
      }
      return best;
    },
    // The follow camera eases from where IT was, not from the shot.
    before() { if (back > 0 && home) deps.camera().position.copy(home.p); },
    after(dt, following = false) {
      if (!(back > 0) || !home) return;
      const cam = deps.camera();
      if (following) { home.p.copy(cam.position); home.q.copy(cam.quaternion); }
      back = Math.max(0, back - dt);
      const e = ease(1 - back / BACK);
      hidFrom = e < 0.25 ? 1.3 : 0.42;
      if (back === 0) { show(cam, home.p, home.q, home.fov); home = null; }
      else show(cam, from.p.clone().lerp(home.p, e), from.q.clone().slerp(home.q, e), from.fov + (home.fov - from.fov) * e);
      clearLens(cam);
    },
    cancel() {
      const cam = deps.camera();
      if (cam && home) show(cam, home.p, home.q, home.fov);
      showTags();
      who = null; back = 0; home = null; frame = null; from = null;
      if (hid) { const pl = deps.player(); if (pl) pl.visible = true; hid = false; }
    },
  };
}
