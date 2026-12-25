// loadQueue.js: every 3D model of the game is downloaded through this one queue.
//
//   loadModel(loader, url, prio)  -> Promise<gltf | null>   (null: it could not be loaded)
//   raise(url, prio)              -> move a waiting download forward
//   progress()                    -> what the loading screen shows (reset with beginProgress)
//
// The number is the order: what the player is waiting for goes first, a floor
// they may visit later goes last. Few downloads run at once, so on a slow line the
// important file gets the whole line instead of a fortieth of it.
export const PRIO = { START: 0, NEAR: 1, FLOOR: 2, LATER: 3 };

const MAX_ACTIVE = 6;          // what a browser opens to one server anyway
const STALL_MS = 30000;        // no byte for this long: try again, then give up

const _waiting = [];           // { url, prio, n, item, run }
const _active = new Set();
let _n = 0;
let _track = null;             // the loading screen's counters, while it is up

export function raise(url, prio) {
  const w = _waiting.find((x) => x.url === url);
  if (w && prio < w.prio) w.prio = prio;
  if (prio === PRIO.START) count(w || [..._active].find((x) => x.url === url));
  if (w) pump();
}
// Put a download on the loading screen's list.
function count(job) {
  if (!job || !_track || _track.items.has(job.url)) return;
  job.item = { frac: 0, bytes: 0, done: false };
  _track.items.set(job.url, job.item);
}

export function busy() { return _active.size > 0 || _waiting.length > 0; }

// Returns the list, and only that list is ended: a screen that closes late must not
// end the one that came after it.
export function beginProgress() { return (_track = { items: new Map() }); }
export function endProgress(track) { if (track && track === _track) _track = null; pump(); }
// Files the loading screen counts that do not come through this queue (pictures).
export function trackItem(key, promise) {
  const it = _track && { frac: 0, bytes: 0, done: false };
  if (!it) return promise;
  _track.items.set(key, it);
  const end = () => { it.frac = 1; it.done = true; };
  promise.then(end, end);
  return promise;
}
export function progress() {
  const items = _track ? [..._track.items.values()] : [];
  return {
    total: items.length,
    done: items.filter((i) => i.done).length,
    bytes: items.reduce((a, i) => a + i.bytes, 0),
    fraction: items.length ? items.reduce((a, i) => a + i.frac, 0) / items.length : 0,
  };
}

function pump() {
  while (_active.size < MAX_ACTIVE && _waiting.length) {
    let best = 0;
    for (let i = 1; i < _waiting.length; i++) {
      const a = _waiting[i], b = _waiting[best];
      if (a.prio < b.prio || (a.prio === b.prio && a.n < b.n)) best = i;
    }
    // While a loading screen is up, only what it waits for: the rest would share
    // the line and make the player wait longer.
    if (_track && _waiting[best].prio > PRIO.START) return;
    const job = _waiting.splice(best, 1)[0];
    // One place stays free for something the player is waiting for.
    if (job.prio >= PRIO.LATER && _active.size >= 2) { _waiting.push(job); return; }
    _active.add(job);
    job.run().finally(() => { _active.delete(job); pump(); });
  }
}

export function loadModel(loader, url, prio = PRIO.FLOOR) {
  const job = { url, prio, n: _n++, item: null, run: null };
  const once = () => new Promise((resolve, reject) => {
    let timer = 0;
    const alive = () => { clearTimeout(timer); timer = setTimeout(() => reject(new Error(`no data for ${STALL_MS / 1000} s`)), STALL_MS); };
    alive();
    loader.load(url, (g) => { clearTimeout(timer); resolve(g); }, (e) => {
      alive();
      const it = job.item;
      if (!it) return;
      it.bytes = Math.max(it.bytes, e.loaded || 0);
      if (e.lengthComputable && e.total) it.frac = Math.max(it.frac, Math.min(0.98, e.loaded / e.total));
    }, (e) => { clearTimeout(timer); reject(e); });
  });
  return new Promise((resolve) => {
    job.run = async () => {
      let gltf = null;
      try { gltf = await once(); }
      catch (err) {
        console.warn(`[loadQueue] ${url} failed, trying again:`, err?.message || err);
        await new Promise((r) => setTimeout(r, 800));
        try { gltf = await once(); }
        catch (e) { console.warn(`[loadQueue] ${url} could not be loaded:`, e?.message || e); }
      }
      if (job.item) { job.item.frac = 1; job.item.done = true; }
      resolve(gltf);
    };
    if (prio === PRIO.START) count(job);
    _waiting.push(job);
    pump();
  });
}
