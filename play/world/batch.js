// batch.js: draws the things that stand still in a few big pieces.
//
// A room is built from hundreds of small meshes (a box for each drawer, a sign
// here, a chair there), and every one of them costs a draw call and time in the
// frame. The Batcher copies the ones that stand still into:
//   plain    boxes and shapes without a picture: one mesh, colours and gloss per corner
//   signs    things with a small canvas picture: the same, with one shared sheet
//   copies   the same model with the same material: one instanced mesh
//   pieces   different shapes with the same material: one mesh
// The originals stay where they are, `visible` and all, on layer HIDDEN: the
// camera does not see that layer, every raycaster does. So all code that looks
// for, tests or moves an object keeps working on the original.
//
// Nothing has to be declared movable. Every frame the Batcher compares each
// original on this floor with what it copied (place, shown or not, colour,
// glow, picture). One that has changed is taken out of the big piece and drawn
// by itself in the same frame; when it is back as it was it goes in again.
//
//   const b = new Batcher(scene, { low, skip });
//   await b.bake(floor, rest)   rest(): async, called between pieces of work
//   b.release(root)             root's meshes are drawn by themselves (until b.bake)
//   b.update(floor)             every frame, before drawing
//   b.dispose()

import * as THREE from 'three';

const HIDDEN = 1 << 30;
const CELL = 14;                  // metres: big classes are cut into squares, so what is behind the camera is not drawn
const SHEET = 2048, PAD = 6;
const vis = (o, scene) => { for (let p = o; p; p = p.parent) { if (p === scene) return true; if (!p.visible) return false; } return false; };

// Raycasts keep finding the originals.
for (const fn of ['intersectObject', 'intersectObjects']) {
  const own = THREE.Raycaster.prototype[fn];
  THREE.Raycaster.prototype[fn] = function (...a) { this.layers.mask |= HIDDEN; return own.apply(this, a); };
}
const noCompile = THREE.Material.prototype.onBeforeCompile, noKey = THREE.Material.prototype.customProgramCacheKey;

// What a copied material looked like; the copies carry these numbers themselves.
function look(m) {
  const c = m.color, e = m.emissive;
  return [c ? c.r : 1, c ? c.g : 1, c ? c.b : 1, e ? e.r * m.emissiveIntensity : 0, e ? e.g * m.emissiveIntensity : 0, e ? e.b * m.emissiveIntensity : 0,
    m.roughness ?? 1, m.metalness ?? 0, m.map ? m.map.id : 0, m.map ? m.map.version : 0, m.visible ? 1 : 0];
}
function sameLook(m, L) {
  const c = m.color, e = m.emissive, k = m.emissiveIntensity;
  return !m.transparent && m.opacity === 1 && (!c || (c.r === L[0] && c.g === L[1] && c.b === L[2]))
    && (!e || (e.r * k === L[3] && e.g * k === L[4] && e.b * k === L[5]))
    && (m.roughness ?? 1) === L[6] && (m.metalness ?? 0) === L[7] && (m.map ? m.map.id === L[8] && m.map.version === L[9] : !L[8]) && m.visible;
}

// One material for everything of a class: the numbers come with the corners.
function sharedMaterial(like, sheet, type) {
  const o = { side: like.side, vertexColors: true, fog: like.fog, toneMapped: like.toneMapped };
  if (sheet) o.map = sheet;
  if (type === 'MeshBasicMaterial') return new THREE.MeshBasicMaterial(o);
  const m = new THREE.MeshStandardMaterial({ ...o, roughness: 1, metalness: 1, emissive: 0xffffff, envMapIntensity: like.envMapIntensity, flatShading: like.flatShading });
  m.onBeforeCompile = (s) => {
    s.vertexShader = `attribute vec4 aSurf; attribute vec3 aGlow; varying vec3 vSurf; varying vec3 vGlow;\n${s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vSurf = aSurf.xyz; vGlow = aGlow;')}`;
    s.fragmentShader = `varying vec3 vSurf; varying vec3 vGlow;\n${s.fragmentShader
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vSurf.x;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vSurf.y;')
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance = vGlow;${sheet ? '\n  if ( vSurf.z > 0.5 ) totalEmissiveRadiance *= sampledDiffuseColor.rgb;' : ''}`)}`;
  };
  m.customProgramCacheKey = () => `batch${sheet ? 's' : 'p'}`;
  return m;
}

export class Batcher {
  // skip(o): true for a top-level object nothing under which may be copied (people, the lift)
  // ready(mesh): asked before a new piece is shown; resolves once its shaders are there
  constructor(scene, { low = false, skip = () => false, ready = null } = {}) {
    this.scene = scene; this.low = low; this.skip = skip; this.ready = ready;
    this.floors = new Map();     // floor -> [batch]
    this.held = new Set();       // roots that are drawn by themselves just now
    this.dirty = new Map();      // floor -> when something new or repainted appeared there
    this.busy = null; this.gone = false;
  }

  note(floor) { this.dirty.set(floor, performance.now()); }

  // ── What can be copied ────────────────────────────────────────────────────
  _collect(floor) {
    const out = [];
    const walk = (o) => {
      if (!o.visible || o.isSprite || o.isLight || o.isSkinnedMesh || o.isInstancedMesh || o.userData.crossFloor || o.userData._batch || this.held.has(o)) return;
      if (o.userData.floor !== undefined && o.userData.floor !== floor) return;
      if (o.isMesh && this._fits(o)) out.push(o);
      for (const c of o.children) walk(c);
    };
    for (const o of this.scene.children) if (o.userData.floor === floor && !this.skip(o)) walk(o);
    return out;
  }
  _fits(o) {
    const m = o.material, g = o.geometry;
    return o.layers.mask === 1 && m && !Array.isArray(m) && !m.transparent && m.opacity === 1 && m.visible && m.depthWrite && m.depthTest
      && !o.renderOrder && o.frustumCulled && !o.customDepthMaterial && !(o.userData._moves > 2)
      && !Object.hasOwn(o, 'onBeforeRender') && !Object.hasOwn(o, 'onAfterRender') && g?.attributes.position && g.attributes.normal && !g.morphAttributes.position
      && g.drawRange.count === Infinity && !(o.matrixWorld.determinant() === 0);
  }
  // 'plain', 'sign' or 'own' (only together with others of the very same material)
  _kind(m) {
    if ((m.type !== 'MeshStandardMaterial' && m.type !== 'MeshBasicMaterial') || m.onBeforeCompile !== noCompile || m.customProgramCacheKey !== noKey) return 'own';
    if (m.vertexColors && m.type === 'MeshBasicMaterial') return 'own';
    if (m.normalMap || m.roughnessMap || m.metalnessMap || m.aoMap || m.lightMap || m.bumpMap || m.alphaMap || m.envMap || m.displacementMap || m.specularMap
      || m.alphaTest || m.polygonOffset || m.wireframe || m.stencilWrite || m.shadowSide || m.blending !== THREE.NormalBlending || m.clippingPlanes?.length) return 'own';
    if (!m.map) return m.emissiveMap ? 'own' : 'plain';
    const t = m.map, im = t.image;
    return im instanceof HTMLCanvasElement && (!m.emissiveMap || m.emissiveMap === t) && t.repeat.x === 1 && t.repeat.y === 1 && !t.offset.x && !t.offset.y && !t.rotation
      && t.colorSpace === THREE.SRGBColorSpace && !t.channel && im.width * im.height <= 1400000 ? 'sign' : 'own';
  }

  // ── Copying ───────────────────────────────────────────────────────────────
  bake(floor, rest = async () => true) {
    const run = async () => {
      this.dirty.delete(floor);
      const list = this._collect(floor), classes = new Map();
      if (this.floors.get(floor)?.length && list.length < 6) return;   // a few loose things are not worth a new piece
      const add = (key, kind, o) => { let c = classes.get(key); if (!c) classes.set(key, c = { kind, list: [], tris: 0 }); c.list.push(o); c.tris += (o.geometry.index?.count || o.geometry.attributes.position.count) / 3; };
      for (const o of list) {
        o.updateWorldMatrix(true, false);
        const m = o.material; let kind = this._kind(m);
        if (kind === 'sign' && !this._insidePicture(o.geometry)) kind = 'own';
        const cast = o.castShadow ? 'c' : '', rec = o.receiveShadow && m.type !== 'MeshBasicMaterial' ? 'r' : '';
        if (kind === 'own') add(`own|${m.uuid}|${cast}${rec}|${Object.keys(o.geometry.attributes).sort()}`, kind, o);
        else add([kind, m.type, m.side, cast, rec, m.fog, m.toneMapped, m.envMapIntensity ?? '', m.flatShading ?? ''].join('|'), kind, o);
      }
      for (const c of classes.values()) {
        if (!await rest() || this.gone) return;
        const cells = new Map();
        for (const o of c.list) { const e = o.matrixWorld.elements, k = c.tris > 40000 ? `${Math.floor(e[12] / CELL)},${Math.floor(e[14] / CELL)}` : ''; let l = cells.get(k); if (!l) cells.set(k, l = []); l.push(o); }
        for (const l of cells.values()) {
          if (c.kind === 'own') await this._own(floor, l, rest);
          else if (l.length > 1) { if (c.kind === 'sign') await this._signs(floor, l, rest); else await this._merge(floor, l, null, rest); }
          if (this.gone) return;
        }
      }
    };
    this.baking = true;
    return (this.busy = (this.busy || Promise.resolve()).then(run).catch((e) => console.warn('[batch] floor', floor, e)).finally(() => { this.baking = false; if (!this.floors.has(floor)) this.floors.set(floor, []); }));
  }

  async _own(floor, list, rest) {
    const same = new Map(), odd = [];
    for (const o of list) { if (o.matrixWorld.determinant() < 0) { odd.push(o); continue; } let l = same.get(o.geometry); if (!l) same.set(o.geometry, l = []); l.push(o); }
    for (const l of same.values()) { if (l.length > 1) await this._copies(floor, l); else odd.push(l[0]); }
    const n = odd.reduce((a, o) => a + o.geometry.attributes.position.count, 0);
    if (odd.length > 1 && n < 30000) await this._merge(floor, odd, 'own', rest);
  }

  async _copies(floor, list) {
    const mesh = new THREE.InstancedMesh(list[0].geometry, list[0].material, list.length);
    list.forEach((o, i) => mesh.setMatrixAt(i, o.matrixWorld));
    await this._add(floor, mesh, list.map((o, i) => ({ o, at: i })), true);
  }

  // Everything in `list` as one mesh in world coordinates.
  async _merge(floor, list, own, rest, sheet = null, spots = null) {
    let nv = 0, ni = 0;
    for (const o of list) { nv += o.geometry.attributes.position.count; ni += o.geometry.index?.count || o.geometry.attributes.position.count; }
    const like = list[0].material, basic = like.type === 'MeshBasicMaterial', geo = new THREE.BufferGeometry();
    const pos = new Float32Array(nv * 3), nor = new Int16Array(nv * 4), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    const uv = own || sheet ? new Float32Array(nv * 2) : null;
    const col = own ? null : new Uint16Array(nv * 4), surf = own || basic ? null : new Uint8Array(nv * 4), glow = own || basic ? null : new Float32Array(nv * 3);
    // Anything else the shared material reads (its own corners' colours, a second picture).
    const more = own ? Object.keys(list[0].geometry.attributes).filter((k) => !['position', 'normal', 'uv'].includes(k)) : [];
    const extra = more.map((k) => { const s = list[0].geometry.attributes[k].itemSize; return { k, s, a: new Float32Array(nv * s) }; });
    const v = new THREE.Vector3(), nm = new THREE.Matrix3(), members = [];
    let at = 0, ia = 0;
    for (let q = 0; q < list.length; q++) {
      const o = list[q], g = o.geometry, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, V = g.attributes.color, m = o.material, L = own ? null : look(m), flip = o.matrixWorld.determinant() < 0;
      nm.getNormalMatrix(o.matrixWorld);
      const tint = !own && m.vertexColors && V, R = L && [Math.round(L[6] * 255), Math.round(L[7] * 255), m.emissiveMap ? 255 : 0], s = spots?.[q];
      for (let i = 0; i < P.count; i++) {
        const j = at + i;
        v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); pos[j * 3] = v.x; pos[j * 3 + 1] = v.y; pos[j * 3 + 2] = v.z;
        v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor[j * 4] = v.x * 32767; nor[j * 4 + 1] = v.y * 32767; nor[j * 4 + 2] = v.z * 32767;
        if (uv && U) { const x = U.getX(i), y = U.getY(i); uv[j * 2] = s ? s.x + x * s.w : x; uv[j * 2 + 1] = s ? s.y + y * s.h : y; }
        if (col) for (let k = 0; k < 3; k++) col[j * 4 + k] = Math.min(1, L[k] * (tint ? V.getComponent(i, k) : 1)) * 65535;
        if (surf) { surf[j * 4] = R[0]; surf[j * 4 + 1] = R[1]; surf[j * 4 + 2] = R[2]; glow[j * 3] = L[3]; glow[j * 3 + 1] = L[4]; glow[j * 3 + 2] = L[5]; }
        for (const { k, s: size, a } of extra) { const A = g.attributes[k]; for (let c = 0; c < size; c++) a[j * size + c] = A.getComponent(i, c); }
      }
      const n = g.index?.count || P.count, from = ia;
      for (let i = 0; i < n; i++) { const w = flip ? i - (i % 3) + (2 - (i % 3)) : i; idx[ia++] = at + (g.index ? g.index.getX(w) : w); }
      members.push({ o, at: from, n, v0: at, look: L, mat: m });
      at += P.count;
      if (q % 8 === 7 && !await rest()) return;
    }
    // A rest in between: somebody may have gone, moved or been repainted meanwhile; update() finds out.
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true));
    if (uv) geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    if (col) geo.setAttribute('color', new THREE.BufferAttribute(new Uint16Array(col.buffer), 4, true));
    if (surf) { geo.setAttribute('aSurf', new THREE.BufferAttribute(surf, 4, true)); geo.setAttribute('aGlow', new THREE.BufferAttribute(glow, 3)); }
    for (const { k, s, a } of extra) geo.setAttribute(k, new THREE.BufferAttribute(a, s));
    if (col) for (let i = 3; i < col.length; i += 4) col[i] = 65535;
    const mesh = new THREE.Mesh(geo, own ? like : sharedMaterial(like, sheet, like.type));
    await this._add(floor, mesh, members, false, !own);
  }

  _insidePicture(g) {
    const U = g.attributes.uv; if (!U) return false;
    if (g.userData._uvIn === undefined) { let ok = true; for (let i = 0; i < U.count && ok; i++) { const x = U.getX(i), y = U.getY(i); ok = x > -0.001 && x < 1.001 && y > -0.001 && y < 1.001; } g.userData._uvIn = ok; }
    return g.userData._uvIn;
  }
  // Pixels a picture needs: what it measures in the room, at reading distance.
  _need(o) {
    const g = o.geometry, U = g.attributes.uv, P = g.attributes.position, im = o.material.map.image, ix = g.index, a = new THREE.Vector3(), b = new THREE.Vector3();
    let best = 0;
    const n = Math.min(ix ? ix.count : P.count, 300);
    for (let i = 0; i + 2 < n; i += 3) for (let e = 0; e < 3; e++) {
      const p = i + e, q = i + (e + 1) % 3, x = ix ? ix.getX(p) : p, y = ix ? ix.getX(q) : q;
      const px = Math.hypot((U.getX(x) - U.getX(y)) * im.width, (U.getY(x) - U.getY(y)) * im.height); if (px < 4) continue;
      a.fromBufferAttribute(P, x).applyMatrix4(o.matrixWorld); b.fromBufferAttribute(P, y).applyMatrix4(o.matrixWorld);
      best = Math.max(best, a.distanceTo(b) / px);
    }
    return Math.min(1, best * (this.low ? 200 : 420));
  }
  async _signs(floor, list, rest) {
    const pics = new Map();
    for (const o of list) { const t = o.material.map, k = this._need(o), p = pics.get(t); if (!p) pics.set(t, { t, k, users: [o] }); else { p.k = Math.max(p.k, k); p.users.push(o); } }
    const all = [...pics.values()];
    for (const p of all) { p.w = Math.min(SHEET - PAD * 2, Math.max(4, Math.round(p.t.image.width * p.k))); p.h = Math.min(SHEET - PAD * 2, Math.max(4, Math.round(p.t.image.height * p.k))); }
    all.sort((a, b) => b.h - a.h);
    // Rows of pictures, highest first, on as many sheets as it takes.
    const area = all.reduce((a, p) => a + (p.w + PAD * 2) * (p.h + PAD * 2), 0), wide = area > 1.6e6 ? SHEET : area > 3.4e5 ? 1024 : 512, W = Math.max(wide, ...all.map((p) => p.w + PAD * 2));
    const sheets = []; let S = null;
    for (const p of all) {
      const w = p.w + PAD * 2, h = p.h + PAD * 2;
      if (S && S.x + w > W) { S.y += S.row; S.x = 0; S.row = h; }
      if (!S || S.y + h > SHEET) sheets.push(S = { x: 0, y: 0, row: h, h: 0, pics: [] });
      p.x = S.x + PAD; p.y = S.y + PAD; S.x += w; S.h = Math.max(S.h, S.y + h); S.pics.push(p);
    }
    for (const s of sheets) {
      const users = s.pics.flatMap((p) => p.users); if (users.length < 2) continue;
      const c = Object.assign(document.createElement('canvas'), { width: W, height: s.h }), g = c.getContext('2d');
      g.fillStyle = '#000'; g.fillRect(0, 0, W, s.h); g.imageSmoothingQuality = 'high';
      const spots = [];
      for (const p of s.pics) {
        const im = p.t.image, f = p.t.flipY;
        g.drawImage(im, p.x - PAD, p.y - PAD, p.w + PAD * 2, p.h + PAD * 2);   // the edge goes on a little, for the small sizes of the sheet
        g.drawImage(im, p.x, p.y, p.w, p.h);
        for (const u of p.users) spots.push({ x: p.x / W, w: p.w / W, y: f ? 1 - (p.y + p.h) / s.h : 1 - p.y / s.h, h: (f ? 1 : -1) * p.h / s.h });
        if (!await rest()) return;
      }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = this.low ? 2 : 8; t.name = `sheet floor ${floor}`;
      await this._merge(floor, users, null, rest, t, spots);
    }
  }

  async _add(floor, mesh, members, copies, ours = false) {
    if (this.gone) return;
    const o0 = members[0].o;
    mesh.castShadow = o0.castShadow; mesh.receiveShadow = o0.receiveShadow; mesh.name = 'batch'; mesh.matrixAutoUpdate = false;
    mesh.raycast = () => {};
    Object.assign(mesh.userData, { _batch: true, floor, noCameraWall: true, surfaceTrim: true });
    const B = { mesh, copies, ours, members, full: copies ? null : mesh.geometry.index.array.slice() };
    for (const m of members) {
      const o = m.o; m.place = o.matrixWorld.elements.slice(); m.geo = o.geometry; m.ver = o.geometry.attributes.position.version; m.mat = o.material; m.out = false; m.back = 0;
      m.shut = o.material.transparent;
    }
    // Whatever moves during this wait is noticed by the next update().
    if (this.ready) await this.ready(mesh);
    if (this.gone) { if (copies) mesh.dispose(); else mesh.geometry.dispose(); return; }
    for (const m of members) {
      const o = m.o;
      if (o._batched) o._batched.lost = true;      // it was in another piece before
      Object.defineProperty(o, '_batched', { value: m, enumerable: false, configurable: true });
      o.layers.mask = HIDDEN;
    }
    if (!this.floors.has(floor)) this.floors.set(floor, []);
    this.floors.get(floor).push(B);
    mesh.visible = members.some((m) => vis(m.o, this.scene));
    this.scene.add(mesh);
  }

  // ── Every frame ───────────────────────────────────────────────────────────
  _same(m) {
    const o = m.o, e = o.matrixWorld.elements, p = m.place;
    if (o.material !== m.mat || o.geometry !== m.geo || m.geo.attributes.position.version !== m.ver) return false;
    for (let i = 0; i < 15; i++) if (e[i] !== p[i]) return false;
    if (m.look) { if (!sameLook(m.mat, m.look)) return false; }
    else if (m.mat.transparent !== m.shut) return false;
    return vis(o, this.scene);
  }
  _show(B, m, inside) {
    m.out = !inside; m.o.layers.mask = inside ? HIDDEN : 1;
    if (B.copies) {
      if (inside) B.mesh.setMatrixAt(m.at, m.o.matrixWorld); else B.mesh.setMatrixAt(m.at, NOWHERE);
      B.mesh.instanceMatrix.needsUpdate = true;
    } else {
      const I = B.mesh.geometry.index;
      if (inside) I.array.set(B.full.subarray(m.at, m.at + m.n), m.at); else I.array.fill(m.v0, m.at, m.at + m.n);
      I.addUpdateRange(m.at, m.n); I.needsUpdate = true;
    }
  }
  update(floor) {
    const list = this.floors.get(floor); if (!list) return;
    const now = performance.now();
    for (let i = list.length - 1; i >= 0; i--) if (list[i].members.every((m) => m.lost)) this._drop(...list.splice(i, 1));   // everything in it is drawn elsewhere now
    for (const B of list) for (const m of B.members) {
      if (m.lost) continue;
      const same = this._same(m);
      if (!m.out) {
        if (same) continue;
        const d = m.o.userData; Object.defineProperty(d, '_moves', { value: (d._moves || 0) + 1, writable: true, enumerable: false, configurable: true });
        this._show(B, m, false); m.back = 0; this.note(floor);
      } else if (!same) m.back = 0;
      else if (!m.back) m.back = now;
      else if (now - m.back > 1500) this._show(B, m, true);
    }
  }

  // Drawn by themselves again, all of them, until the next bake.
  release(root) {
    this.held.add(root);
    for (const list of this.floors.values()) for (const B of list) for (const m of B.members) {
      if (m.lost) continue;
      for (let p = m.o; p; p = p.parent) if (p === root) { if (!m.out) this._show(B, m, false); m.lost = true; break; }
    }
  }
  hold(root, on) { if (on) this.release(root); else this.held.delete(root); }

  // Undo everything (the room editor), or one floor.
  clear(floor = null) {
    for (const [f, list] of this.floors) {
      if (floor !== null && f !== floor) continue;
      for (const B of list) this._drop(B);
      this.floors.delete(f);
    }
  }
  _drop(B) {
    for (const m of B.members) if (!m.lost && m.o.layers.mask === HIDDEN) { m.o.layers.mask = 1; }
    this.scene.remove(B.mesh);
    if (B.copies) B.mesh.dispose(); else B.mesh.geometry.dispose();
    if (B.ours) { B.mesh.material.map?.dispose(); B.mesh.material.dispose(); }
  }
  dispose() { this.gone = true; this.clear(); }

  stats(floor) {
    const l = this.floors.get(floor) || [];
    return { batches: l.length, members: l.reduce((a, B) => a + B.members.length, 0), out: l.reduce((a, B) => a + B.members.filter((m) => m.out).length, 0) };
  }
}
const NOWHERE = new THREE.Matrix4().makeScale(0, 0, 0);
