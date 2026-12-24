// wayfinding.js: the walking route behind the compass arrow, and "can the player
// see it" for the talk and use prompts. Plain numbers, no three.js, no raycasts.
//
// The arrow used to point straight at the next colleague, through walls: a new
// player walked into walls four times in chapter 1 (playtest 2026-12-23).
//
// Route: a 25 cm grid per floor, made once from the same boxes that stop the
// player (play.js colliders), then A* to a spot next to the target. The grid is
// kept until the boxes change. A route is searched when the goal changes, when
// the goal has walked off, or when the way ahead is no longer free; never every
// frame. The arrow aims at the farthest point of the route the player can walk to
// in a straight line, so it leads through doorways and around desks.

const CELL = 0.25;
const HARD = 0.33;       // the player's 0.30 m plus a finger: closer than this is blocked
const SOFT = 0.65;       // closer than this costs more, so the route keeps off walls
const LEG = 0.38;        // free room either side of a straight stretch
const PERSON = 0.68;     // people hold the player 0.55 m away
const BOUNDS = { 1: [-32.9, 13.4, -32.9, 32.7], default: [-17.7, 17.7, -17.7, 17.7] };

// True when a straight line from (ax, az) to (bx, bz) passes through the box grown by r.
function crosses(c, r, ax, az, bx, bz) {
  let t0 = 0, t1 = 1;
  for (let k = 0; k < 2; k++) {        // x, then z; no arrays here: this runs hundreds of times a frame
    const p = k ? az : ax, d = k ? bz - az : bx - ax, lo = (k ? c.minZ : c.minX) - r, hi = (k ? c.maxZ : c.maxX) + r;
    if (Math.abs(d) < 1e-9) { if (p <= lo || p >= hi) return false; continue; }
    let a = (lo - p) / d, b = (hi - p) / d;
    if (a > b) { const s = a; a = b; b = s; }
    if (a > t0) t0 = a;
    if (b < t1) t1 = b;
    if (t0 >= t1) return false;
  }
  return true;
}

// No full-height wall between two points (desks and sofas do not block a talk).
export function clearSight(boxes, floor, ax, az, bx, bz) {
  for (const c of boxes) if (c.wall && c.floor === floor && crosses(c, 0, ax, az, bx, bz)) return false;
  return true;
}

export class Wayfinder {
  // boxes(): the colliders, locked doors included; people(floor): [{ x, z, id }]; stamp(): changes when boxes() does
  constructor({ boxes, people, stamp }) {
    this.src = { boxes, people, stamp };
    this.grids = new Map();
    this.route = null; this.nextSearch = 0; this.nextLook = 0; this.searches = 0;
  }

  _grid(floor) {
    const stamp = this.src.stamp();
    let g = this.grids.get(floor);
    if (g && g.stamp === stamp) return g;
    const [x0, x1, z0, z1] = BOUNDS[floor] || BOUNDS.default;
    const w = Math.ceil((x1 - x0) / CELL), h = Math.ceil((z1 - z0) / CELL);
    g = { stamp, x0, z0, w, h, cost: new Uint8Array(w * h).fill(1), boxes: this.src.boxes().filter((c) => c.floor === floor) };
    for (const [r, v] of [[SOFT, 4], [HARD, 0]]) {
      for (const c of g.boxes) {
        const i0 = Math.max(0, Math.ceil((c.minX - r - x0) / CELL - 0.5)), i1 = Math.min(w - 1, Math.floor((c.maxX + r - x0) / CELL - 0.5));
        const k0 = Math.max(0, Math.ceil((c.minZ - r - z0) / CELL - 0.5)), k1 = Math.min(h - 1, Math.floor((c.maxZ + r - z0) / CELL - 0.5));
        for (let k = k0; k <= k1; k++) for (let i = i0; i <= i1; i++) g.cost[k * w + i] = v;
      }
    }
    this.grids.set(floor, g);
    return g;
  }

  _legFree(g, folk, ax, az, bx, bz) {
    for (const c of g.boxes) if (crosses(c, LEG, ax, az, bx, bz)) return false;
    const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1e-9;
    for (const p of folk) {
      const t = Math.max(0, Math.min(1, ((p.x - ax) * dx + (p.z - az) * dz) / L));
      if (Math.hypot(ax + dx * t - p.x, az + dz * t - p.z) < PERSON - 0.06) return false;
    }
    return true;
  }

  // A* from the player to within `reach` of the target, with the target in sight.
  _search(g, folk, from, to, floor) {
    this.searches++;
    const { w, h, x0, z0 } = g, cost = g.cost.slice();
    const cx = (i) => x0 + (i % w + 0.5) * CELL, cz = (i) => z0 + ((i / w | 0) + 0.5) * CELL;
    for (const p of folk) {
      const r = PERSON, i0 = Math.max(0, Math.floor((p.x - r - x0) / CELL)), i1 = Math.min(w - 1, Math.floor((p.x + r - x0) / CELL));
      const k0 = Math.max(0, Math.floor((p.z - r - z0) / CELL)), k1 = Math.min(h - 1, Math.floor((p.z + r - z0) / CELL));
      for (let k = k0; k <= k1; k++) for (let i = i0; i <= i1; i++) if (Math.hypot(cx(k * w + i) - p.x, cz(k * w + i) - p.z) < r) cost[k * w + i] = 0;
    }
    // The nearest free cell to the player (they may be pressed against a wall).
    let start = -1, best = 9;
    const pi = Math.floor((from.x - x0) / CELL), pk = Math.floor((from.z - z0) / CELL);
    for (let k = Math.max(0, pk - 6); k <= Math.min(h - 1, pk + 6); k++) for (let i = Math.max(0, pi - 6); i <= Math.min(w - 1, pi + 6); i++) {
      const c = k * w + i; if (!cost[c]) continue;
      const d = Math.hypot(cx(c) - from.x, cz(c) - from.z);
      if (d < best && clearSight(g.boxes, floor, from.x, from.z, cx(c), cz(c))) { best = d; start = c; }
    }
    if (start < 0) return null;
    const G = new Float32Array(w * h).fill(Infinity), prev = new Int32Array(w * h).fill(-1), shut = new Uint8Array(w * h);
    const heapC = [], heapF = [];
    const push = (c, f) => { let i = heapC.length; heapC.push(c); heapF.push(f); while (i) { const p = (i - 1) >> 1; if (heapF[p] <= f) break; heapC[i] = heapC[p]; heapF[i] = heapF[p]; i = p; } heapC[i] = c; heapF[i] = f; };
    const pop = () => {
      const top = heapC[0], c = heapC.pop(), f = heapF.pop(), n = heapC.length;
      if (n) { let i = 0; for (;;) { let s = 2 * i + 1; if (s >= n) break; if (s + 1 < n && heapF[s + 1] < heapF[s]) s++; if (heapF[s] >= f) break; heapC[i] = heapC[s]; heapF[i] = heapF[s]; i = s; } heapC[i] = c; heapF[i] = f; }
      return top;
    };
    const far = (c) => Math.hypot(cx(c) - to.x, cz(c) - to.z);
    const sees = (c) => clearSight(g.boxes, floor, cx(c), cz(c), to.x, to.z);
    let end = -1, near = -1, nearD = Infinity;
    G[start] = 0; push(start, far(start));
    while (heapC.length) {
      const c = pop(); if (shut[c]) continue; shut[c] = 1;
      const d = far(c);
      if (d <= to.reach && sees(c)) { end = c; break; }
      if (d < 8) { const v = d + (d < nearD + 3 && !sees(c) ? 3 : 0); if (v < nearD) { nearD = v; near = c; } }
      const i = c % w, k = c / w | 0;
      for (let dk = -1; dk <= 1; dk++) for (let di = -1; di <= 1; di++) {
        if (!di && !dk) continue;
        const ni = i + di, nk = k + dk; if (ni < 0 || nk < 0 || ni >= w || nk >= h) continue;
        const n = nk * w + ni; if (!cost[n] || shut[n]) continue;
        if (di && dk && (!cost[k * w + ni] || !cost[nk * w + i])) continue;   // no cutting corners
        const v = G[c] + (di && dk ? 1.4142 : 1) * CELL * cost[n];
        if (v < G[n]) { G[n] = v; prev[n] = c; push(n, v + far(n)); }
      }
    }
    if (end < 0) end = near;           // shut in (a locked door): as close as it gets
    if (end < 0) return null;
    const pts = [];
    for (let c = end; c >= 0; c = prev[c]) pts.push([cx(c), cz(c)]);
    pts.reverse();
    const left = new Float32Array(pts.length);
    for (let i = pts.length - 2; i >= 0; i--) left[i] = left[i + 1] + Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    return { pts, left, at: 0, reached: far(end) <= to.reach + 0.01 };
  }

  // Where to point now: { x, z, dist } (dist = metres still to walk).
  // to: { x, z, reach, id }; id is the person to walk to, who is no obstacle.
  aim(from, to, floor, now) {
    const g = this._grid(floor);
    const r = this.route;
    const direct = () => ({ x: to.x, z: to.z, dist: Math.hypot(to.x - from.x, to.z - from.z) });
    const stale = !r || r.floor !== floor || r.id !== to.id || r.grid !== g || Math.hypot(r.to.x - to.x, r.to.z - to.z) > 0.8;
    const look = stale || now >= this.nextLook;
    if (look) {
      this.nextLook = now + 140;
      const folk = this.src.people(floor).filter((p) => p.id !== to.id && Math.hypot(p.x - from.x, p.z - from.z) < 9 && Math.hypot(p.x - from.x, p.z - from.z) > 0.6);
      const all = () => this.src.people(floor).filter((p) => p.id !== to.id);
      if (this._legFree(g, folk, from.x, from.z, to.x, to.z)) {   // nothing in between: straight on
        this.route = { floor, id: to.id, grid: g, to: { ...to }, straight: true };
        return (this.last = direct());
      }
      const step = (R) => {   // the farthest point ahead that can be walked to in a straight line
        for (let i = Math.min(R.pts.length - 1, R.at + 60); i >= R.at; i--) {
          const [x, z] = R.pts[i];
          if (this._legFree(g, folk, from.x, from.z, x, z)) { R.at = i; return true; }
        }
        return false;
      };
      let R = !stale && !r.straight ? r : null;
      if (!R || !step(R)) {
        if (now >= this.nextSearch || !this.route || this.route.id !== to.id || this.route.floor !== floor) {
          const found = this._search(g, all(), from, to, floor) || this._search(g, [], from, to, floor);
          this.nextSearch = now + (found?.reached ? 350 : 2000);
          if (!found) { this.route = { floor, id: to.id, grid: g, to: { ...to }, straight: true }; return (this.last = direct()); }
          Object.assign(found, { floor, id: to.id, grid: g, to: { ...to } });
          this.route = R = found;
          if (!step(R)) R.at = Math.min(2, R.pts.length - 1);
        } else if (R) { /* wait for the next search, keep pointing at the last spot */ }
      }
    }
    const R = this.route;
    if (!R || R.straight || !R.pts) return direct();
    // Right at the end of the route: point at the person, not at the floor beside them.
    const [x, z] = R.pts[R.at], end = R.at === R.pts.length - 1, gap = Math.hypot(x - from.x, z - from.z);
    const tail = Math.hypot(R.pts[R.pts.length - 1][0] - to.x, R.pts[R.pts.length - 1][1] - to.z);
    if (end && gap < 0.5) return direct();
    return { x, z, dist: gap + R.left[R.at] + tail };
  }
}
