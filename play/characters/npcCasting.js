// npcCasting.js — maps each named character to a Quaternius asset.
//
// Used by the GLTF builder pipeline. If an entry's asset is unavailable
// (manifest.available === false, or load 404), the caller falls back
// to the procedural builder for that character.
//
// To re-cast a character, change its `gltfAssetId` here and reload.
// Adding a new named NPC: add an entry keyed by their id (the same id
// faceConfigs.js / npcLooks.js uses).

export const NPC_CASTING = {
  player:  { gltfAssetId: 'hero',               fallbackAssetId: 'western_male' },
  linda:   { gltfAssetId: 'business_female_01', fallbackAssetId: 'western_female' },
  marcus:  { gltfAssetId: 'executive_male_01',  fallbackAssetId: 'western_male' },
  // Re-cast the formerly procedural NPCs onto the 10 ethnicity rigs.
  // Gender-matched to the established names/looks; ethnicity matched
  // where the name implies it. western_female is only
  // the generic colleagues' (diana, elena, rena and priya had it before).
  aisha:   { gltfAssetId: 'aisha',              fallbackAssetId: 'sasian_female' },   // own Gemini design, Tripo model, Mixamo rig (2026-12-24)
  kenji:   { gltfAssetId: 'kenji',              fallbackAssetId: 'easian_male' },   // own Gemini design, Tripo model, Mixamo rig (2026-12-24)
  // Diana: own Gemini design, Tripo model, Mixamo rig (2026-12-23).
  diana:   { gltfAssetId: 'diana',              fallbackAssetId: 'western_female' },
  sarah:   { gltfAssetId: 'sarah',              fallbackAssetId: 'african_female' },   // own Gemini design, Tripo model, Mixamo rig (2026-12-24)
  // Elena: own Gemini design, Tripo model, Mixamo rig (2026-12-23).
  elena:   { gltfAssetId: 'elena',              fallbackAssetId: 'western_female' },
  raj:     { gltfAssetId: 'raj',                fallbackAssetId: 'sasian_male' },   // own Gemini design, Tripo model, Mixamo rig (2026-12-24)
  mei:     { gltfAssetId: 'mei',                fallbackAssetId: 'easian_female' },
  noor:    { gltfAssetId: 'noor',               fallbackAssetId: 'hijab_female' },   // own Gemini design, Tripo model, Mixamo rig (2026-12-24)
  ines:    { gltfAssetId: 'ines',               fallbackAssetId: null }, // child visitor — static Meshy mesh
  // FIN-03 — Maya: Gemini design, Tripo model, Mixamo rig (2026-12-23).
  maya:    { gltfAssetId: 'maya',               fallbackAssetId: 'western_female' },
  // Stan Vesely, the blue-folder man (TWIST1-02): Gemini design,
  // Tripo model, Mixamo rig (2026-12-22); clipSpeeds match his lobby loop.
  folderman: { gltfAssetId: 'stan',             fallbackAssetId: 'western_male' },
  // Dr. Priya Engelhardt: own Gemini design, Tripo model, Mixamo rig (2026-12-24).
  'auto-ch10-l01': { gltfAssetId: 'priya_engelhardt', fallbackAssetId: 'western_female' },
  // Rena Voss: own Gemini design, Tripo model, Mixamo rig (2026-12-23).
  'auto-ch15-l01': { gltfAssetId: 'rena',        fallbackAssetId: 'western_female' },
  // Ceremony stand-ins (FIN-06) — must visually match the originals.
  'fin-maya':  { gltfAssetId: 'maya',            fallbackAssetId: 'western_female' },
  'fin-elena': { gltfAssetId: 'elena',           fallbackAssetId: 'western_female' },
  'fin-rena':  { gltfAssetId: 'rena',            fallbackAssetId: 'western_female' },
  'fin-engelhardt': { gltfAssetId: 'priya_engelhardt', fallbackAssetId: 'western_female' },
};

// Auto-generated chapter NPCs (ch03..ch16) — round-robin through the
// full ethnicity roster based on a hash of the id, so each gets a
// stable model across reloads but variety is preserved. Per-NPC stature
// variation (gltfCharacter, manifest statureVary) distinguishes NPCs
// that hash to the same model.
const AUTO_POOL = [
  'western_male', 'western_female',
  'african_male', 'african_female',
  'easian_male', 'easian_female',
  'sasian_male', 'sasian_female',
  'arab_male', 'hijab_female',
];

function hashStr(s) {
  let h = 0;
  for (let i = 0; i < (s || '').length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

// Dev override for trying a rig in place: ?cast=<npcId>:<assetId>[,<npcId>:<assetId>…]
// (e.g. ?cast=linda:layered_proto&outfit=casual). Local view only; nothing is saved.
export const CAST_OVERRIDES = (() => {
  const out = {};
  try {
    const v = new URLSearchParams(globalThis.location?.search || '').get('cast') || '';
    for (const pair of v.split(',')) {
      const [npc, asset] = pair.split(':').map((s) => (s || '').trim());
      if (npc && asset) out[npc] = asset;
    }
  } catch {}
  return out;
})();

export function getCastingFor(id) {
  id = String(id || '').replace(/^visit-/, '');   // a colleague who came to another room (story beats)
  if (CAST_OVERRIDES[id]) {
    return { gltfAssetId: CAST_OVERRIDES[id], fallbackAssetId: (NPC_CASTING[id] || {}).gltfAssetId || null };
  }
  if (NPC_CASTING[id]) return NPC_CASTING[id];
  const idx = hashStr(id) % AUTO_POOL.length;
  return { gltfAssetId: AUTO_POOL[idx], fallbackAssetId: null };
}

// Resolve to the actual asset id to load. Tries primary first, then
// fallback, then returns null (caller falls back to procedural).
// `assetLoader.entryFor(id).available` is the gate.
export function resolveAssetForCharacter(id, assetLoader) {
  const c = getCastingFor(id);
  const tryAsset = (aid) => {
    if (!aid) return null;
    const e = assetLoader.entryFor(aid);
    return (e && e.available) ? aid : null;
  };
  return tryAsset(c.gltfAssetId) || tryAsset(c.fallbackAssetId) || null;
}
