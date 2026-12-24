// lod.js: how much of a character is drawn, how often it moves, and what casts its shadow.
//
// A model has three bodies on one skeleton, so changing between them never moves the pose:
//   full  <id>.glb       as made (46,000 to 158,000 triangles). High graphics only, for the person in the
//                        conversation and whoever is right in front of the camera; downloaded at that moment.
//   mid   <id>_lod.glb   about 8,000 triangles (16,000 for the player's looks), same texture. The normal body.
//   far   same file      about 3,400 triangles, coloured per vertex: no texture. Far away, and in the shadow map.
// The files come from D:\AI\tools\gltf\character_lod.mjs; the manifest names them in `lod`. A model without
// `lod` (or the audits, which load the original) works as before.
//
//   tickCharacters({ camera, player, talking })   play.js, once a frame before anybody moves
//   manageShadows(renderer)                       play.js, once per renderer
//   splitLod(gltf) / addLod(...)                  assetLoader.js / gltfCharacter.js
//
// People on another floor cost nothing, people out of sight or far away are posed a few times a second.

import * as THREE from 'three';
import { isLowGraphics } from '../lighting/quality.js';

const HIGH = { full: 2.3, talk: 7, mid: 12, every: 12 };   // metres from the camera
const LOW = { full: 0, talk: 0, mid: 14, every: 6 };
const FETCH_FULL = 3.4;          // ask for the full body a little before it is needed
const SHADOW_M = 7;              // who casts into the sun's shadow map; the soft patch under the feet does the rest
const ROOM_MS = 500, STILL_MS = 125;
const FULL_KEEP_MS = 20000;      // the graphics card forgets a full body nobody has needed for this long

const people = new Set();
let _frame = 0;
const _proj = new THREE.Matrix4(), _frustum = new THREE.Frustum(), _ball = new THREE.Sphere(new THREE.Vector3(), 1.35);
const _eye = new THREE.Vector3();

// ── the far body's colours ──────────────────────────────────────────────────
function farPatch(shader) {
  shader.vertexShader = 'attribute vec4 _lodcolor;\nvarying vec3 vLodC;\n'
    + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vLodC = _lodcolor.rgb;');
  shader.fragmentShader = 'varying vec3 vLodC;\n' + shader.fragmentShader
    .replace('#include <map_fragment>', '#include <map_fragment>\n vec3 lodC = pow(vLodC, vec3(2.2)); diffuseColor.rgb *= lodC;')
    .replace('#include <emissivemap_fragment>', this.userData.lodGlow ? 'totalEmissiveRadiance *= lodC;' : '#include <emissivemap_fragment>');
}
const _far = new WeakMap();      // body material -> its far version (shared, like the body's own)
export function farMaterial(base) {
  let m = _far.get(base);
  if (m) return m;
  const crowd = base.userData?.crowd, dress = base.onBeforeCompile, key = base.customProgramCacheKey;
  m = base.clone();
  m.map = m.emissiveMap = m.normalMap = m.roughnessMap = m.metalnessMap = m.aoMap = null;
  m.userData = { ...(crowd ? { crowd } : {}), lodGlow: !!base.emissiveMap };
  if (crowd) {   // the wardrobe shader first asks for the painted colour, then dresses it
    m.onBeforeCompile = function (s, r) { dress.call(this, s, r); farPatch.call(this, s); };
    m.customProgramCacheKey = () => key.call(m) + '-far';
  } else {
    m.onBeforeCompile = farPatch;
    m.customProgramCacheKey = () => 'lodfar' + (m.userData.lodGlow ? 'g' : '');
  }
  _far.set(base, m);
  return m;
}

// ── the downloaded file ─────────────────────────────────────────────────────
// The far bodies stay in the scene, hidden: the warm-up then compiles their shader too.
export function splitLod(gltf) {
  const extras = gltf.parser?.json?.meshes?.[0]?.extras || {};
  const all = [];
  gltf.scene.traverse((o) => { if (o.isSkinnedMesh) all.push(o); });
  const n = extras.midParts || all.length / 2, mid = all.slice(0, n), far = all.slice(n);
  far.forEach((o, i) => {
    o.name = `lod_far_${i}`; o.visible = false; o.castShadow = false;
    o.material = farMaterial(mid[i].material);
  });
  gltf.userData.lod = { parts: n, whole: !!extras.wholeBody, full: null, asked: false, usedAt: 0, users: 0, balls: null };
  return gltf;
}
// The original model has arrived: only its shape is wanted, picture and skeleton are here already.
export function takeFull(lod, gltf) {
  const geos = [];
  gltf.scene.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    geos.push(o.geometry);
    for (const m of [].concat(o.material)) for (const k of ['map', 'emissiveMap', 'normalMap']) { const im = m[k]?.source?.data; if (im?.close) im.close(); m[k]?.dispose(); }
  });
  if (geos.length === lod.parts) lod.full = geos;
}

// ── one person ──────────────────────────────────────────────────────────────
// group: what the game moves; root: the model in it; pending: ask for the full body (id)
export function addLod({ group, root, skeleton, lod, wantFull }) {
  const all = [];
  root.traverse((o) => { if (o.isSkinnedMesh) all.push(o); });
  const mid = lod ? all.slice(0, lod.parts) : all, far = lod ? all.slice(lod.parts) : [];
  far.forEach((o, i) => { o.material = farMaterial(mid[i].material); o.bind(skeleton, o.bindMatrix); o.visible = false; o.receiveShadow = false; });
  if (lod) for (const o of all) o.castShadow = false;
  const h = {
    group, mid, far, full: [], level: 'mid', seen: false, hidden: false, seenAt: 0, wait: 0, owed: 0, live: 0, dirty: true, bones: true,
    shadow: false, parent: new THREE.Matrix4(), at: new THREE.Vector3(), turn: 0,

    show(level) {
      if (!lod) return;
      if (level === 'full' && !h.full.length) {
        if (!lod?.full) level = 'mid';
        else h.full = lod.full.map((g, i) => {
          const m = new THREE.SkinnedMesh(g, mid[i].material);
          m.name = `lod_full_${i}`; m.position.copy(mid[i].position); m.quaternion.copy(mid[i].quaternion); m.scale.copy(mid[i].scale);
          m.receiveShadow = true; m.castShadow = false; m.boundingSphere = mid[i].boundingSphere;
          mid[i].parent.add(m); m.bind(skeleton, mid[i].bindMatrix);
          return m;
        });
      }
      if (level === h.level) return;
      h.level = level; h.dirty = true;
      mid.forEach((m, i) => {
        m.visible = level === 'mid';
        if (far[i]) { far[i].visible = level === 'far'; if (m.material !== far[i].userData.of) { far[i].material = farMaterial(m.material); far[i].userData.of = m.material; } }
        if (h.full[i]) { h.full[i].visible = level === 'full'; h.full[i].material = m.material; }
      });
    },
    // The time to move on by this frame, or 0 to leave the pose alone.
    due(dt) {
      if (!h.seen) { people.add(h); return dt; }
      if (_frame - h.seenAt > 2) { h.dirty = true; return dt; }      // nobody is counting (portrait studio, other scene)
      if (dt > 0.2) { h.dirty = true; h.owed = 0; return dt; }       // somebody wants a pose now
      if (h.hidden && h.live < _frame) return 0;
      h.owed += dt;
      if (h.owed < h.wait && h.live < _frame) return 0;
      const t = Math.min(0.25, h.owed); h.owed = 0; h.dirty = true;
      return t;
    },
    // The game turned a bone itself: show it, and keep posing this person for the next frames.
    touch() { h.live = _frame + 2; h.dirty = true; },
    wantFull,
  };
  if (!lod) return h;

  // The size for the camera's cull is measured once per model: three.js would do it per person, vertex by vertex.
  if (!lod.balls) lod.balls = far.map((o) => { root.updateMatrixWorld(true); skeleton.update(); o.computeBoundingSphere(); const b = o.boundingSphere.clone(); b.radius *= 1.08; return b; });
  mid.forEach((o, i) => { o.boundingSphere = lod.balls[i]; far[i].boundingSphere = lod.balls[i]; });

  // 65 bones a person: leave their matrices alone while the pose and the place are unchanged.
  root.updateMatrixWorld = function (force) {
    const at = this.parent?.matrixWorld;
    if (h.seen && !h.dirty && _frame - h.seenAt < 2 && at && at.equals(h.parent)) return;
    h.dirty = false; h.bones = true;
    if (at) h.parent.copy(at);
    THREE.Object3D.prototype.updateMatrixWorld.call(this, force);
  };
  skeleton.update = function () {
    if (!h.bones && h.seen && _frame - h.seenAt < 2) return;
    h.bones = false;
    THREE.Skeleton.prototype.update.call(this);
  };
  return h;
}

// ── every frame ─────────────────────────────────────────────────────────────
export function tickCharacters({ camera, player, talking = null, scene }) {
  if (!camera || !scene) return;
  _frame += 1;
  const D = isLowGraphics() ? LOW : HIGH, now = performance.now();
  camera.updateMatrixWorld();
  _eye.setFromMatrixPosition(camera.matrixWorld);
  _frustum.setFromProjectionMatrix(_proj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  for (const h of people) {
    const g = h.group;
    let top = g, shown = true;
    for (; top.parent; top = top.parent) if (!top.visible) shown = false;
    if (top !== scene) { h.seen = false; people.delete(h); continue; }   // gone, or in another scene: its next update() signs up again
    h.seen = true; h.seenAt = _frame;
    if (!shown || !g.visible) { h.hidden = true; h.shadow = false; continue; }
    if (h.hidden) { h.hidden = false; h.dirty = true; h.owed = h.wait; }
    _ball.center.set(g.position.x, g.position.y + 0.9, g.position.z);
    if (g.parent !== scene) _ball.center.setFromMatrixPosition(g.matrixWorld).setY(g.matrixWorld.elements[13] + 0.9);
    const d = _ball.center.distanceTo(_eye), inView = _frustum.intersectsSphere(_ball), me = g === player;
    const near = me ? 0 : player ? Math.hypot(g.position.x - player.position.x, g.position.z - player.position.z) : d;
    h.shadow = near < SHADOW_M && (!player || Math.abs(g.position.y - player.position.y) < 2.5);

    // How often. The player and whoever talks: always.
    h.wait = me || g === talking ? 0 : !inView ? (h.shadow ? 0.1 : 0.4) : d < D.every ? 0 : d < D.every * 2 ? 0.05 : 0.1;

    // Which body. A little slack, so that nobody flickers on a border.
    const slack = (was) => (h.level === was ? 1.12 : 1);
    const close = D.full && d < (g === talking || (me && talking) ? D.talk : D.full * slack('full'));
    if (D.full && inView && d < Math.max(FETCH_FULL, g === talking ? D.talk : 0)) h.wantFull?.();
    if (inView || h.level === 'full') h.show(close && inView ? 'full' : me || g === talking || d < D.mid * (h.level === 'far' ? 1 : 1.12) ? 'mid' : 'far');
    if (h.level === 'full' && h.lodInfo) h.lodInfo.usedAt = now;
  }
}
// Full bodies nobody looks at any more: give the memory of the graphics card back (they stay ready in the page).
export function releaseFull(lods) {
  const now = performance.now();
  for (const l of lods) if (l.full && l.usedAt && now - l.usedAt > FULL_KEEP_MS) { l.full.forEach((g) => g.dispose()); l.usedAt = 0; }
}

// ── the sun's shadow map ────────────────────────────────────────────────────
// The room is drawn into the map twice a second (that is where the triangles are) and kept as a copy. In between,
// the map is that copy plus the far bodies of the people near the player: every frame while one of them moves,
// 8 times a second while all stand still. play.js turns `autoUpdate` off to freeze the map (quality.js): that wins.
export function manageShadows(renderer) {
  const sm = renderer.shadowMap, draw = sm.render, gl = renderer.getContext();
  const sun = new THREE.Vector4(), crowd = new THREE.Group();   // never in a scene: a list for draw()
  let last = 0, roomAt = -1e9, still = null, stillOf = null;
  const copy = (from, to) => {
    const at = (t) => renderer.properties.get(t).__webglFramebuffer, st = renderer.state;
    st.bindFramebuffer(gl.READ_FRAMEBUFFER, at(from)); st.bindFramebuffer(gl.DRAW_FRAMEBUFFER, at(to));
    gl.blitFramebuffer(0, 0, from.width, from.height, 0, 0, to.width, to.height, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    st.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
  };
  renderer.domElement.addEventListener('webglcontextrestored', () => { stillOf = null; still?.dispose(); still = null; });
  sm.render = function (lights, scene, camera) {
    if (!sm.enabled || !sm.autoUpdate || lights.length !== 1 || !lights[0].shadow.autoUpdate) return draw.call(sm, lights, scene, camera);
    const now = performance.now(), l = lights[0], shadow = l.shadow;
    const lit = l.position.x !== sun.x || l.position.y !== sun.y || l.position.z !== sun.z || shadow.camera.right !== sun.w;
    const room = !shadow.map || stillOf !== shadow.map || sm.needsUpdate || lit || now - roomAt > ROOM_MS;
    let moving = false;
    for (const h of people) {
      const p = h.group.position, r = h.group.rotation.y;
      if (h.shadow && (Math.abs(p.x - h.at.x) + Math.abs(p.y - h.at.y) + Math.abs(p.z - h.at.z) > 0.004 || Math.abs(r - h.turn) > 0.02)) moving = true;
    }
    if (!room && !moving && now - last < STILL_MS) return undefined;
    last = now;
    if (room) {
      roomAt = now; sun.set(l.position.x, l.position.y, l.position.z, shadow.camera.right);
      draw.call(sm, lights, scene, camera);
      if (!still || still.width !== shadow.map.width || still.height !== shadow.map.height) {
        still?.dispose();
        still = new THREE.WebGLRenderTarget(shadow.map.width, shadow.map.height, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
        renderer.initRenderTarget(still);
      }
      const rt = renderer.getRenderTarget();
      renderer.setRenderTarget(shadow.map); copy(shadow.map, still); renderer.setRenderTarget(rt);
      stillOf = shadow.map;
    }
    crowd.children.length = 0;
    for (const h of people) {
      h.at.copy(h.group.position); h.turn = h.group.rotation.y;
      if (h.shadow && !h.hidden) crowd.children.push(...h.far);
    }
    const seen = crowd.children.map((o) => o.visible), clear = renderer.clear;
    for (const o of crowd.children) o.visible = o.castShadow = true;
    // draw() empties the map first: put the room there instead.
    renderer.clear = () => copy(still, shadow.map);
    try { return draw.call(sm, lights, crowd, camera); }
    finally { renderer.clear = clear; crowd.children.forEach((o, i) => { o.visible = seen[i]; o.castShadow = false; }); }
  };
}
// For the console and the audits.
export function lodReport() {
  const out = { full: 0, mid: 0, far: 0, hidden: 0 };
  for (const h of people) out[h.hidden ? 'hidden' : h.level] += 1;
  return out;
}
