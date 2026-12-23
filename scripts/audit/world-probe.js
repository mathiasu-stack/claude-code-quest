// world-probe.js — runs INSIDE the game page (injected by world.mjs) and
// measures the built 3D world, floor by floor. Needs the page opened with
// ?audit=world so play.js exposes window.__playApi.worldState().
//
// Checks (ids as printed by world.mjs):
//   W.1 floating     a prop's underside has nothing within 3 cm below it
//                    (wall-mounted and ceiling-hung props are skipped)
//   W.2 invisible    a collider reaches past the furniture it stands for:
//                    the player is stopped this far from anything visible
//   W.3 walk-through tall furniture with (mostly) no collider under it
//   W.4 npc-clip     an NPC stands inside a collider or inside furniture
//   W.5 reach        an NPC can't be reached within talking range from
//                    the floor's spawn point (flood fill at player size)
//   W.6 overlap      two pieces of furniture pass through each other
//
// Everything is measured from the real scene (meshes + colliders), not
// from source positions, so builders, rooms.js entries and GLB props are
// all covered.
window.__worldProbe = async function worldProbe(opts = {}) {
  const W = window.__playApi.worldState();
  const { THREE, scene, colliders, PLAYER_RADIUS: R, FLOOR_HEIGHT_Y, TALK_RANGE } = W;
  const floors = opts.floors || [1, 2, 3, 4, 5];
  const settle = opts.settleMs ?? 4000;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const ray = new THREE.Raycaster();
  const DOWN = new THREE.Vector3(0, -1, 0), UP = new THREE.Vector3(0, 1, 0);
  const result = { floors: {} };

  const r2 = (v) => Math.round(v * 100) / 100;
  const visibleChain = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const isUnder = (o, roots) => { for (let p = o; p; p = p.parent) if (roots.has(p)) return true; return false; };
  const label = (o) => {
    const parts = [];
    for (let p = o; p && p !== scene && parts.length < 3; p = p.parent) {
      const u = p.userData || {};
      if (u._roomId != null) {
        const room = (window.ROOMS || []).find?.((r) => r.id === u._roomId);
        const e = room && (room.entries || room.objects || [])[u._roomEntryIndex];
        const kind = e ? (e.fn || e.asset || e.id || e.type) : '';
        parts.push(`${u._roomId}#${u._roomEntryIndex}${kind ? ' ' + kind : ''}`); break;
      }
      if (u._compoundChildId) { parts.push(`${u._compoundOwner}/${u._compoundChildId}`); break; }
      if (p.name) parts.push(p.name);
    }
    if (parts.length) return parts.reverse().join('/');
    const s = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
    return `unnamed ${r2(s.x)}×${r2(s.y)}×${r2(s.z)} m`;
  };

  for (const f of floors) {
    await W.showFloor(f);
    if (f === 1) await W.garden?.showAll?.();    // it normally loads when the player comes near the door
    await sleep(settle);                         // GLB props finish loading
    scene.updateMatrixWorld(true);
    const y0 = W.floorBaseY(f), yTop = y0 + FLOOR_HEIGHT_Y - 0.05;
    const npcs = (W.npcMeshes || []).filter((m) => visibleChain(m) && m.position.y > y0 - 0.5 && m.position.y < yTop);
    const actorRoots = new Set([...npcs, W.player].filter(Boolean));

    // ---- meshes of this floor, sorted into structure and props ---------------
    const all = [], walls = [], props = new Map();   // prop root -> {box, meshes}
    const boxOf = new Map();
    const worldBox = (o) => { if (!boxOf.has(o)) boxOf.set(o, new THREE.Box3().setFromObject(o)); return boxOf.get(o); };
    scene.traverse((o) => {
      if (!o.isMesh || o.isSkinnedMesh || !visibleChain(o) || isUnder(o, actorRoots)) return;
      if (o.material && (o.material.visible === false || (o.material.transparent && o.material.opacity < 0.05))) return;
      const b = worldBox(o); if (b.isEmpty()) return;
      // anything that spans this floor's 0.3–1.8 m band (a shaft running through all floors counts)
      if (b.max.y < y0 + 0.3 || b.min.y > y0 + 1.8 || b.max.x - b.min.x > 100) return;
      all.push(o);
      if (o.userData.surfaceTrim) return;                    // floor/wall/ceiling finish merged per room (world/surfaces.js)
      const s = b.getSize(new THREE.Vector3());
      const flat = s.y < 0.06 && s.x * s.z > 4;              // floor plate / rug / ceiling
      const wall = Math.min(s.x, s.z) <= 0.5 && s.y >= 2.2;
      if (flat || b.min.y > y0 + 2.6 && s.x * s.z > 4) return; // floors, ceilings
      if (wall) { walls.push(b); return; }
      // group into the largest ancestor that is still one piece of furniture (< 4 m across)
      let root = o;
      for (let p = o; p && p !== scene; p = p.parent) {
        const u = p.userData || {};
        if (u._roomId != null || u._compoundOwner) {
          const ps = worldBox(p).getSize(new THREE.Vector3());
          if (Math.max(ps.x, ps.z) <= 8 && ps.y <= 3.2) root = p;
          break;
        }
      }
      if (root === o) while (root.parent && root.parent !== scene && !actorRoots.has(root.parent)) {
        const pb = worldBox(root.parent), ps = pb.getSize(new THREE.Vector3());
        if (Math.max(ps.x, ps.z) > 4 || ps.y > 3.2) break;
        root = root.parent;
      }
      if (o.userData._contactShadow) return;                 // the soft shadow quad is wider than its furniture
      if (!props.has(root)) {
        const box = new THREE.Box3();
        root.traverse((m) => { if (m.isMesh && !m.userData._contactShadow) box.union(worldBox(m)); });
        props.set(root, { root, meshes: [], box });
      }
      props.get(root).meshes.push(o);
    });
    const propList = [...props.values()].filter((p) => {
      const s = p.box.getSize(new THREE.Vector3());
      return s.length() > 0.12;                    // ignore crumbs (pens, decals)
    });
    const wallHung = (p) => { const own = new Set(p.meshes), bx = p.box.clone().expandByScalar(0.15);
      return walls.some((w) => bx.intersectsBox(w))
        // (not the merged wall finish: its box spans the whole room)
        || all.some((m) => !own.has(m) && !m.userData.surfaceTrim && worldBox(m).getSize(new THREE.Vector3()).y >= 2 && bx.intersectsBox(worldBox(m))); };
    const floorCols = colliders.filter((c) => (c.floor ?? 1) === f);
    const solidAt = (x, z, skip) => {               // highest visible surface between 5 cm and 1.9 m, or null
      ray.set(new THREE.Vector3(x, y0 + 1.9, z), DOWN); ray.far = 1.85;
      const hits = ray.intersectObjects(all, false).filter((h) => !skip || !skip.has(h.object));
      if (hits.length) return hits[0];
      // the ray starts inside walls taller than 1.9 m and misses them: use their boxes
      const h = 0.06; // half a sample step: 6 cm glass must not slip between samples
      return walls.find((w) => x >= w.min.x - h && x <= w.max.x + h && z >= w.min.z - h && z <= w.max.z + h && w.min.y < y0 + 1.5) || null;
    };
    // --selftest: plant three known faults on the first floor measured
    const planted = [];
    if (opts.selftest && f === floors[0]) {
      const free = (x, z) => { for (let dx = -0.5; dx <= 0.5; dx += 0.25) for (let dz = -0.5; dz <= 0.5; dz += 0.25) if (solidAt(x + dx, z + dz)) return false; return true; };
      const host = propList.find((p) => { const b = p.box, s = b.getSize(new THREE.Vector3());
        return s.y > 0.6 && s.y < 1.6 && s.x * s.z > 0.4 && s.x * s.z < 4 && b.min.y - y0 < 0.03; });
      if (host) { const b = host.box;
        const c = { minX: b.min.x - 1.0, maxX: b.max.x, minZ: b.min.z, maxZ: b.max.z, floor: f, _planted: 'wide' };
        colliders.push(c); planted.push(c); }
      let spot = null;
      for (let r = 2; r < 15 && !spot; r += 1) for (let a = 0; a < 16 && !spot; a++) {
        const x = (f === 1 ? 0 : 10) + r * Math.cos(a * Math.PI / 8), z = (f === 1 ? 5 : -7.6) + r * Math.sin(a * Math.PI / 8);
        if (free(x, z)) spot = [x, z]; }
      if (spot) { const c = { minX: spot[0] - 0.4, maxX: spot[0] + 0.4, minZ: spot[1] - 0.4, maxZ: spot[1] + 0.4, floor: f, _planted: 'empty' };
        colliders.push(c); planted.push(c); }
      const lift = propList.find((p) => { const s = p.box.getSize(new THREE.Vector3()); return p !== host && p.box.min.y - y0 < 0.03 && s.y > 0.4 && s.y < 2.5 && Math.max(s.x, s.z) < 2.5 && !wallHung(p); });
      if (lift) { lift.root.position.y += 0.2; lift.root.updateMatrixWorld(true); lift.box.translate(new THREE.Vector3(0, 0.2, 0));
        planted.push({ _planted: 'lift', prop: lift }); }
      result.selftest = { planted: planted.map((p) => p._planted), host: host && label(host.root), lifted: lift && label(lift.root) };
    }
    const F = (result.floors[f] = { props: propList.length, colliders: floorCols.length, npcs: npcs.length, findings: [] });
    const add = (id, sev, msg, data) => F.findings.push({ id, sev, msg, ...data });
    floorCols.splice(0, floorCols.length, ...colliders.filter((c) => (c.floor ?? 1) === f));

    // ---- W.1 floating ---------------------------------------------------------
    for (const p of propList) {
      const b = p.box; if (b.min.y - y0 < 0.03) continue;
      const sz = b.getSize(new THREE.Vector3());
      if (Math.min(sz.x, sz.y, sz.z) < 0.02) continue;              // flat decal / poster / sign plane
      if (b.min.y - y0 > 1.2) continue;                               // wall- or ceiling-mounted fixture height
      if (wallHung(p)) continue;
      ray.set(new THREE.Vector3((b.min.x + b.max.x) / 2, b.max.y - 0.01, (b.min.z + b.max.z) / 2), UP); ray.far = 3;
      const hung = ray.intersectObjects(all, false).some((h) => !p.meshes.includes(h.object));
      if (hung || b.max.y > y0 + 3.4) continue;         // hangs from the ceiling
      const own = new Set(p.meshes);
      // held from the side (lamp arm, hook, bracket): a thin part the rays miss
      const bx = b.clone().expandByScalar(0.02);
      if (all.some((m) => !own.has(m) && worldBox(m).min.y < b.min.y - 0.05 && worldBox(m).max.y > b.min.y
        && Math.max(...['x', 'z'].map((k) => worldBox(m).max[k] - worldBox(m).min[k])) < 1.5 && bx.intersectsBox(worldBox(m)))) continue;
      let best = Infinity;
      for (const [fx, fz] of [[0.5, 0.5], [0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) {
        const x = b.min.x + (b.max.x - b.min.x) * fx, z = b.min.z + (b.max.z - b.min.z) * fz;
        ray.set(new THREE.Vector3(x, b.min.y + 0.005, z), DOWN); ray.far = 5;
        const h = ray.intersectObjects(all, false).find((h) => !own.has(h.object));
        best = Math.min(best, h ? h.distance - 0.005 : b.min.y - y0);
      }
      if (best > 0.03) add('W.1', best > 0.1 ? 'FAIL' : 'WARN', `floating ${r2(best * 100)} cm above what is under it`,
        { what: label(p.root), at: [r2((b.min.x + b.max.x) / 2), r2(b.min.y - y0), r2((b.min.z + b.max.z) / 2)] });
    }

    // ---- W.2 invisible walls / W.3 walk-through ------------------------------
    const STEP = 0.1;
    for (const c of floorCols) {
      const pts = [];
      for (let x = c.minX + STEP / 2; x < c.maxX; x += STEP)
        for (let z = c.minZ + STEP / 2; z < c.maxZ; z += STEP) pts.push([x, z, !!solidAt(x, z)]);
      const solid = pts.filter((p) => p[2]);
      if (!pts.length) continue;
      let margin = 0;
      if (!solid.length) margin = Infinity;
      else for (const p of pts) if (!p[2]) {
        let d = Infinity; for (const s of solid) d = Math.min(d, Math.hypot(p[0] - s[0], p[1] - s[1]));
        margin = Math.max(margin, d);
      }
      const box = [r2(c.minX), r2(c.maxX), r2(c.minZ), r2(c.maxZ)]; if (c._planted) box.push('planted:' + c._planted);
      if (margin === Infinity) add('W.2', 'FAIL', 'collider with nothing visible inside it (invisible wall)', { collider: box });
      else if (margin > 0.25) add('W.2', margin > 0.5 ? 'FAIL' : 'WARN',
        `collider reaches ${r2(margin)} m past the furniture: the player stops ${r2(margin + R)} m from it`, { collider: box });
    }
    const inCollider = (x, z, pad = 0) => floorCols.some((c) => x > c.minX - pad && x < c.maxX + pad && z > c.minZ - pad && z < c.maxZ + pad);
    for (const p of propList) {
      const b = p.box, s = b.getSize(new THREE.Vector3());
      if (b.max.y - y0 < 0.7 || s.x * s.z < 0.6 || b.min.y - y0 > 0.3) continue;
      const own = new Set(p.meshes); let inside = 0, free = 0;
      for (let x = b.min.x + 0.05; x < b.max.x; x += 0.1) for (let z = b.min.z + 0.05; z < b.max.z; z += 0.1) {
        ray.set(new THREE.Vector3(x, y0 + 1.9, z), DOWN); ray.far = 1.85;
        const h = ray.intersectObjects(p.meshes, false)[0]; if (!h || h.point.y < y0 + 0.3) continue;
        if (inCollider(x, z, R * 0.5)) inside++; else free++;
      }
      if (free + inside >= 6 && free / (free + inside) > 0.5)
        add('W.3', 'NOTE', `${Math.round(100 * free / (free + inside))}% of it has no collider: the player walks through it`,
          { what: label(p.root), at: [r2((b.min.x + b.max.x) / 2), r2((b.min.z + b.max.z) / 2)] });
    }

    // ---- W.5 reachability grid (player-sized) ------------------------------
    const G = 0.1, bx = f === 1 ? 42 : 17.5;
    const N = Math.round((2 * bx) / G) + 1;
    const blocked = new Uint8Array(N * N);
    for (const c of floorCols) {
      const i0 = Math.max(0, Math.ceil((c.minX - R + bx) / G)), i1 = Math.min(N - 1, Math.floor((c.maxX + R + bx) / G));
      const j0 = Math.max(0, Math.ceil((c.minZ - R + bx) / G)), j1 = Math.min(N - 1, Math.floor((c.maxZ + R + bx) / G));
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) blocked[i * N + j] = 1;
    }
    const spawn = f === 1 ? [0, 5] : [10, -7.6];
    const cell = (x, z) => [Math.round((x + bx) / G), Math.round((z + bx) / G)];
    const seen = new Uint8Array(N * N); const q = [];
    { const [i, j] = cell(...spawn); if (!blocked[i * N + j]) { seen[i * N + j] = 1; q.push(i * N + j); }
      else add('W.5', 'FAIL', 'the spawn point is inside a collider', { at: spawn }); }
    while (q.length) {
      const k = q.pop(), i = (k / N) | 0, j = k % N;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = i + di, b2 = j + dj; if (a < 0 || b2 < 0 || a >= N || b2 >= N) continue;
        const kk = a * N + b2; if (seen[kk] || blocked[kk]) continue; seen[kk] = 1; q.push(kk);
      }
    }

    // ---- W.4 NPCs in furniture / colliders, W.5 talk reach -------------------
    for (const m of npcs) {
      const def = m.userData?.npc || {}; const name = def.name ? `${def.name} (${def.id})` : (m.name || 'npc');
      const sp = m.userData._spawnPos || { x: m.position.x, z: m.position.z };
      const x = sp.x, z = sp.z;
      if (inCollider(x, z, 0.2)) add('W.4', 'FAIL', 'NPC is placed inside a collider', { what: name, at: [r2(x), r2(z)] });
      else if (inCollider(m.position.x, m.position.z, 0.1))
        add('W.4', 'WARN', `NPC walked into a collider while wandering (placed at ${r2(x)}, ${r2(z)})`, { what: name, at: [r2(m.position.x), r2(m.position.z)] });
      const own = new Set(); m.traverse((o) => own.add(o));
      for (let a = 0; a < 8; a++) {
        const px = x + 0.2 * Math.cos(a * Math.PI / 4), pz = z + 0.2 * Math.sin(a * Math.PI / 4);
        ray.set(new THREE.Vector3(px, y0 + 1.5, pz), DOWN); ray.far = 1.2;   // body from 30 cm to 1.5 m
        const h = ray.intersectObjects(all, false).find((h) => !own.has(h.object));
        if (h) {
          const p = propList.find((p) => p.meshes.includes(h.object));
          add('W.4', 'WARN', `NPC body overlaps ${p ? label(p.root) : 'geometry'} at ${r2(h.point.y - y0)} m height (fine if seated on it)`,
            { what: name, at: [r2(x), r2(z)] });
          break;
        }
      }
      let reach = false;
      const [ci, cj] = cell(x, z), rr = Math.ceil(TALK_RANGE / G);
      for (let i = ci - rr; i <= ci + rr && !reach; i++) for (let j = cj - rr; j <= cj + rr; j++) {
        if (i < 0 || j < 0 || i >= N || j >= N || !seen[i * N + j]) continue;
        if (Math.hypot(i - ci, j - cj) * G <= TALK_RANGE) { reach = true; break; }
      }
      if (!reach) add('W.5', 'FAIL', `can't get within ${TALK_RANGE} m (talking range) from the spawn point`, { what: name, at: [r2(x), r2(z)] });
    }

    // ---- W.6 furniture passing through furniture ----------------------------
    const big = propList.filter((p) => { const s = p.box.getSize(new THREE.Vector3()); return s.y > 0.3 && s.x * s.z > 0.1; });
    for (let a = 0; a < big.length; a++) for (let b = a + 1; b < big.length; b++) {
      const A = big[a].box, B = big[b].box; if (!A.intersectsBox(B)) continue;
      const I = A.clone().intersect(B), si = I.getSize(new THREE.Vector3());
      if (Math.min(si.x, si.y, si.z) < 0.08) continue;                  // touching / stacked
      if (A.containsBox(B) || B.containsBox(A)) continue;               // one sits inside the other's frame (chair at desk)
      const vol = (s) => s.x * s.y * s.z, va = vol(A.getSize(new THREE.Vector3())), vb = vol(B.getSize(new THREE.Vector3()));
      const share = vol(si) / Math.min(va, vb);
      const la = label(big[a].root), lb = label(big[b].root);
      if (la === lb || big[a].root.parent === big[b].root.parent && la.startsWith('unnamed') && lb.startsWith('unnamed')) continue;
      if (share > 0.25) add('W.6', 'NOTE', `boxes overlap ${Math.round(share * 100)}% (check: one may pass through the other)`,
        { what: `${la} × ${lb}`, at: [r2((I.min.x + I.max.x) / 2), r2((I.min.z + I.max.z) / 2)] });
    }
    for (const p of planted) {
      if (p.prop) { p.prop.root.position.y -= 0.2; p.prop.root.updateMatrixWorld(true); }
      else colliders.splice(colliders.indexOf(p), 1);
    }
    if (planted.length) {
      const lifted = planted.find((p) => p.prop);
      const liftHit = lifted && F.findings.some((x) => x.id === 'W.1' && x.what === label(lifted.prop.root));
      result.selftest.found = {
        wide: F.findings.some((x) => x.id === 'W.2' && x.collider?.includes('planted:wide')),
        empty: F.findings.some((x) => x.id === 'W.2' && x.collider?.includes('planted:empty')),
        lift: !!liftHit,
      };
      F.findings = F.findings.filter((x) => !(x.collider || []).some((v) => String(v).startsWith('planted')) && !(lifted && x.id === 'W.1' && x.what === label(lifted.prop.root)));
    }
  }
  return result;
};
