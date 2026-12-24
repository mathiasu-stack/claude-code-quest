// assetLoader.js — GLTF asset loading + caching for character pipeline.
//
// Public API:
//   const loader = new AssetLoader();
//   await loader.loadManifest();              // fetches manifest.json
//   const gltf = await loader.get('casual_male_01'); // null if unavailable
//   loader.preload(['casual_male_01', 'business_female_01'], onProgress);
//
// Design notes:
//   • Loads are cached. Calling get() twice returns the same parsed GLTF.
//   • If `available: false` (or the file 404s), get() returns null. The
//     caller is responsible for falling back to procedural builders.
//   • The manifest's bone-alias table is exposed via boneAliases for
//     gltfCharacter.js to use when attaching accessories.
//   • Animations: if manifest.animations.available is true, the
//     animations GLB is loaded once and its clips are accessible via
//     loader.getAnimationClip(name).
//   • Cloning: GLTF scenes that include SkinnedMesh need bone-aware
//     cloning. We use the official SkeletonUtils.clone for that.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { clone as cloneSkeletal } from 'three/addons/utils/SkeletonUtils.js';
import { loadModel, raise, PRIO } from '../loadQueue.js';
import { prepareCrowdRig } from './crowdLooks.js';
import { splitLod, takeFull, releaseFull } from './lod.js';
import { isLowGraphics } from '../lighting/quality.js';

const MANIFEST_URL = 'play/assets/characters/manifest.json';
const ASSET_DIR = 'play/assets/characters/';

// The generated rigs cut their picture into hundreds of small patches with no
// space between them: trousers next to skin next to shirt. The smaller copies
// used from a few metres away (mipmaps) mix neighbours, which showed as pale and
// dark speckles all over the clothes (playtest 2026-12-23). Sample the full
// picture instead. The cloth is nearly one colour, so it does not flicker.
function plainTextures(root) {
  root?.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of [].concat(o.material)) for (const t of [m.map, m.emissiveMap]) {
      if (!t || !t.generateMipmaps) continue;
      t.generateMipmaps = false;
      t.minFilter = THREE.LinearFilter;
      t.needsUpdate = true;
    }
  });
}

// Low graphics and phones: a quarter of the picture memory. Every second pixel is taken as it is (no mixing), for
// the reason above: neighbours in these pictures belong to different clothes.
async function halveTextures(root) {
  const seen = new Set();
  root?.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) for (const t of [m.map, m.emissiveMap]) if (t) seen.add(t); });
  for (const t of seen) {
    const im = t.image;
    if (!im?.width || im.width <= 512 || typeof createImageBitmap !== 'function') continue;
    try {
      const small = await createImageBitmap(im, { resizeWidth: im.width / 2, resizeHeight: im.height / 2, resizeQuality: 'pixelated', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
      t.image = small; t.needsUpdate = true; im.close?.();
    } catch { /* the big one then */ }
  }
}

export class AssetLoader {
  constructor() {
    this._gltfLoader = new GLTFLoader();
    this._gltfLoader.setMeshoptDecoder(MeshoptDecoder);
    this._manifest = null;
    this._cache = new Map();        // id -> Promise<GLTF | null>
    this._resolved = new Map();     // id -> GLTF (sync-accessible after warmCache)
    this._animClips = new Map();    // name -> THREE.AnimationClip
    this._animLoaded = false;
    this._files = new Map();        // url -> Promise<GLTF | null>, shared by ids that use one file (maya)
    this._asked = new Map();        // id -> Promise, rigs requested so far
    this._failed = new Set();       // ids that could not be loaded: they keep their stand-in
    // Optional hook: fired with (id) each time a requested rig is here (or
    // has failed for good). play.js uses it to upgrade procedural stand-in NPCs
    // that spawned before their rig finished downloading.
    this.onAssetResolved = null;
  }

  _notifyResolved(id) {
    try { this.onAssetResolved?.(id); }
    catch (e) { console.warn('[assetLoader] onAssetResolved hook failed:', e); }
  }

  // Load and parse the manifest. Safe to call multiple times.
  async loadManifest() {
    if (this._manifest) return this._manifest;
    try {
      // Always ask the server whether it changed: a stale manifest after a deploy
      // masks new `extraAnimations` / `available` flags.
      const res = await fetch(MANIFEST_URL, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      this._manifest = await res.json();
    } catch (err) {
      console.warn('[assetLoader] manifest unavailable:', err.message,
                   '— falling back to no-asset mode (everything procedural).');
      this._manifest = { characters: [], animations: { available: false } };
    }
    return this._manifest;
  }

  // Returns the manifest entry for this id (or undefined).
  entryFor(id) {
    return this._manifest?.characters?.find(c => c.id === id);
  }

  // What request(id) downloads (the warm-up on the title page fetches these ahead).
  filesFor(id) {
    const e = this.entryFor(id);
    return e?.available ? [e.lod || e.file, ...(e.extraAnimations || [])].map((f) => ASSET_DIR + f) : [];
  }

  // Bone-alias table. Used by gltfCharacter to map semantic bone names
  // (head, leftHand, rightHand, ...) to actual rig bone names.
  get boneAliases() {
    return this._manifest?._boneAliases || {};
  }

  // Resolve a semantic bone name to the first matching rig bone.
  resolveBone(skeleton, semantic) {
    const candidates = this.boneAliases[semantic] || [];
    for (const name of candidates) {
      const b = skeleton.getBoneByName(name);
      if (b) return b;
    }
    return null;
  }

  // Load (or return cached) GLTF for this id. Returns the parsed GLTF
  // object (not yet cloned). Caller should clone before using in scene.
  // Returns null if the asset is unavailable.
  get(id, prio = PRIO.FLOOR) {
    if (this._cache.has(id)) return this._cache.get(id);
    const entry = this.entryFor(id);
    if (!entry || !entry.available) {
      this._cache.set(id, Promise.resolve(null));
      return this._cache.get(id);
    }
    const p = this._loadFile(entry, prio);
    this._cache.set(id, p);
    return p;
  }

  // The model and its clip files. Ids that share a file (maya and western_female)
  // share one download and one parsed copy; the clips are added once.
  // With a `lod` file that one is the model (characters/lod.js); the original
  // follows in requestFull(), only for somebody seen from close by.
  _loadFile(entry, prio) {
    const url = ASSET_DIR + (entry.lod || entry.file);
    if (!this._files.has(url)) {
      const clips = (entry.extraAnimations || []).map((f) => loadModel(this._gltfLoader, ASSET_DIR + f, prio));
      this._files.set(url, Promise.all([loadModel(this._gltfLoader, url, prio), ...clips]).then(async ([gltf, ...subs]) => {
        const lod = !!(gltf && entry.lod);
        if (!gltf && entry.lod) gltf = await loadModel(this._gltfLoader, ASSET_DIR + entry.file, prio);
        if (!gltf) { this._files.delete(url); return null; }   // a later request may try again
        for (const sub of subs) if (sub) gltf.animations.push(...(sub.animations || []));
        plainTextures(gltf.scene);
        if (isLowGraphics()) await halveTextures(gltf.scene);
        prepareCrowdRig(entry.id, gltf.scene);
        if (lod) splitLod(gltf);
        return gltf;
      }));
    }
    return this._files.get(url);
  }

  // The full-detail body of a rig that is here (High graphics only). Safe to call every frame.
  requestFull(id) {
    const entry = this.entryFor(id), lod = this._resolved.get(id)?.userData?.lod;
    if (!lod || lod.whole || lod.asked || isLowGraphics()) return;
    lod.asked = true;
    loadModel(this._gltfLoader, ASSET_DIR + entry.file, PRIO.NEAR).then((gltf) => { if (gltf) takeFull(lod, gltf); });
    this._tidy ||= setInterval(() => releaseFull([...this._resolved.values()].map((g) => g.userData?.lod).filter(Boolean)), 5000);
  }

  // True while a rig is still on its way (or not asked for yet): the character's
  // stand-in stays hidden. False once it is here, or could not be loaded.
  isPending(id) {
    return !!this.entryFor(id)?.available && !this._resolved.has(id) && !this._failed.has(id);
  }

  // Ask for one rig; onAssetResolved(id) fires when it is here or has failed.
  request(id, prio = PRIO.FLOOR) {
    if (this._resolved.has(id)) return Promise.resolve(this._resolved.get(id));
    const entry = this.entryFor(id);
    if (!entry?.available) return Promise.resolve(null);
    if (this._asked.has(id)) {
      for (const f of this.filesFor(id)) raise(f, prio);
      return this._asked.get(id);
    }
    const p = this.get(id, prio).then((gltf) => {
      if (gltf) { this._resolved.set(id, gltf); this._failed.delete(id); }
      else { this._failed.add(id); this._asked.delete(id); this._cache.delete(id); }
      this._notifyResolved(id);
      return gltf;
    });
    this._asked.set(id, p);
    return p;
  }

  // Returns a fresh, deep-cloned, skeleton-aware copy of the GLTF
  // scene root that can be safely added to the scene without sharing
  // skinning state with other instances. Returns null if asset
  // missing.
  async getInstance(id) {
    const gltf = await this.get(id);
    if (!gltf || !gltf.scene) return null;
    const root = cloneSkeletal(gltf.scene);
    // Apply manifest scale + yOffset.
    const entry = this.entryFor(id);
    if (entry?.scale && entry.scale !== 1.0) {
      root.scale.setScalar(entry.scale);
    }
    if (entry?.yOffset) {
      root.position.y = entry.yOffset;
    }
    // Find the first SkinnedMesh's skeleton + AnimationMixer base.
    let skeleton = null;
    root.traverse((obj) => {
      if (!skeleton && obj.isSkinnedMesh) skeleton = obj.skeleton;
      // Cast/receive shadows by default.
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    return {
      root,
      skeleton,
      animations: gltf.animations || [],
    };
  }

  // Preload a batch of character ids. Calls onProgress(loaded, total)
  // as each one finishes (success or fail). Resolves when all done.
  async preload(ids, onProgress) {
    const total = ids.length;
    let loaded = 0;
    await Promise.all(ids.map(async (id) => {
      await this.get(id);
      loaded += 1;
      onProgress?.(loaded, total);
    }));
  }

  // Like preload(), but ALSO populates the sync-accessible resolved
  // cache. Call this at scene boot so makeCharacter can look up
  // assets synchronously without await.
  async warmCache(ids, onProgress, { prio = PRIO.START } = {}) {
    let loaded = 0;
    await Promise.all(ids.map(async (id) => {
      await this.request(id, prio);
      onProgress?.(++loaded, ids.length);
    }));
    return this._resolved.size;
  }

  // Sync accessor — returns the parsed GLTF (or null) for an id that
  // was previously warmed via warmCache(). Returns null for misses
  // (caller falls back to procedural).
  getResolved(id) {
    return this._resolved.get(id) || null;
  }

  // Load the optional shared animation pack. Returns true if it
  // succeeded (clips are now indexed), false if it was unavailable.
  async loadAnimations() {
    if (this._animLoaded) return this._animClips.size > 0;
    this._animLoaded = true;
    const animMeta = this._manifest?.animations;
    if (!animMeta || !animMeta.available) return false;
    const url = ASSET_DIR + animMeta.file;
    try {
      const gltf = await new Promise((resolve, reject) => {
        this._gltfLoader.load(url, resolve, undefined, reject);
      });
      const clipMap = animMeta.clips || {};
      for (const [semantic, clipName] of Object.entries(clipMap)) {
        // Manifest may name the clip exactly, but Mixamo's default export
        // names every clip "Armature|mixamo.com|Layer0" with no semantic
        // substring. Fall back to a semantic-substring search, then to the
        // file's only clip when there's just one.
        const found = gltf.animations.find(a => a.name === clipName)
                   || gltf.animations.find(a => (a.name || '').toLowerCase().includes(semantic.toLowerCase()))
                   || (gltf.animations.length === 1 ? gltf.animations[0] : null);
        if (found) this._animClips.set(semantic, found);
      }
      return this._animClips.size > 0;
    } catch (err) {
      console.warn('[assetLoader] animations pack unavailable:', err.message);
      return false;
    }
  }

  // Returns an AnimationClip for a semantic name, or null if not loaded.
  getAnimationClip(name) {
    return this._animClips.get(name) || null;
  }

  // True if at least one character entry in the manifest is available
  // AND we successfully loaded the manifest.
  get hasAnyAssets() {
    return !!(this._manifest?.characters?.some(c => c.available));
  }
}

// Singleton — convenient for the rest of the app.
let _instance = null;
export function getAssetLoader() {
  if (!_instance) _instance = new AssetLoader();
  return _instance;
}

