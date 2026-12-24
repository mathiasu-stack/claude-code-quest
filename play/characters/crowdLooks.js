// crowdLooks.js: makes the ten shared office bodies read as eighty people.
//
// The generated colleagues share ten rigs in one light shirt. Their picture
// is never copied: one shader patch recolours it while drawing, from a handful
// of numbers per person (top colour and cut, trousers, hair or headscarf,
// lanyard or not, skin tone). So a new look costs no download, no texture memory
// and no extra draw call, on low graphics as well.
//
//   prepareCrowdRig(assetId, scene)   once per downloaded rig (assetLoader.js)
//   setCrowdRoster(fn)                play.js: fn() -> [{ id, rig, room }], the whole cast
//   dressCrowd(look, assetId, root)   per person (gltfCharacter.js); no-op for other rigs
//   crowdLookFor(id, rig)             the plan for one person (also used for the 2D portrait)
//   tintPortrait(img, rig, id)        the painted pool portrait in that person's colours
//
// Where things are on a body is measured on its T-pose, in fractions of the
// body height (0 = soles, 1 = top of the head; x to the character's left, z
// forward). New pool rig: add its row to BODIES.

import * as THREE from 'three';

// hem/belt: lower edge of the shirt, lower edge of the belt. cuff: trouser
// hems. neck: bottom of the open collar. strap: lanyard V as [bottom y, top x,
// top y]. badge: [bottom y, top y]. brow: top of the eyebrows. shirtLum,
// pantsLum, hairLum: average brightness of the painted cloth and hair.
// hairF: loose hair in front of the shirt, [x below, x above, from y]; hairB:
// the same behind the shoulders, [x above, from y].
const NONE = 9;
const BODIES = {
  western_male:   { hem: 0.597, belt: 0.567, cuff: 0.035, neck: 0.817, strap: [0.716, 0.029, 0.825], badge: [0.612, 0.695], brow: 0.937, shirtLum: 0.034, pantsLum: 0.27, hairLum: 0.42, blond: true },
  western_female: { hem: 0.612, belt: 0.604, cuff: 0.064, neck: 0.822, strap: [0.713, 0.029, 0.823], badge: [0.627, 0.704], brow: 0.937, hairF: [-0.036, 0.036, 0.815], hairB: [-NONE, 0.825], fringe: true },
  african_male:   { hem: 0.606, belt: 0.593, cuff: 0.035, neck: 0.818, strap: [0.724, 0.034, 0.818], badge: [0.620, 0.702], brow: 0.937, dark: true },
  african_female: { hem: 0.602, belt: 0.589, cuff: 0.069, neck: 0.784, strap: [0.703, 0.032, 0.800], badge: [0.600, 0.682], brow: 0.910, dark: true },
  easian_male:    { hem: 0.594, belt: 0.580, cuff: 0.035, neck: 0.809, strap: [0.705, 0.034, 0.815], badge: [0.608, 0.690], brow: 0.929 },
  easian_female:  { hem: 0.619, belt: 0.606, cuff: 0.074, neck: 0.809, strap: [0.713, 0.032, 0.815], badge: [0.624, 0.700], brow: 0.940, hairF: [-0.032, 0.060, 0.715], hairB: [-NONE, 0.712], fringe: true },
  sasian_male:    { hem: 0.604, belt: 0.588, cuff: 0.035, neck: 0.820, strap: [0.711, 0.041, 0.848], badge: [0.619, 0.697], brow: 0.936 },
  sasian_female:  { hem: 0.602, belt: 0.592, cuff: 0.060, neck: 0.803, strap: [0.698, 0.035, 0.810], badge: [0.608, 0.689], brow: 0.934, hairF: [-0.050, 0.050, 0.830], hairB: [0.010, 0.824] },
  arab_male:      { hem: 0.607, belt: 0.586, cuff: 0.035, neck: 0.819, strap: [0.731, 0.032, 0.818], badge: [0.610, 0.706], brow: 0.932, shirtLum: 0.62 },
  hijab_female:   { hem: 0.614, belt: 0.603, cuff: 0.060, neck: 0.800, strap: [0.703, 0.027, 0.810], badge: [0.616, 0.700], brow: 0.940, scarf: true },
};
export const isCrowdRig = (assetId) => !!BODIES[assetId];

// ── What people wear ────────────────────────────────────────────────────────
// Tops: name, colour, and the trousers that go with it (indexes into TROUSERS).
const TROUSERS = [0x1d2740, 0x33363d, 0x9c8a68, 0x6d727a, 0x4b5138, 0x4a372b, 0x33507a, 0x17181c];
const TOPS = [
  [0x2f4f7f, [2, 3, 1]], [0x7c2b3a, [1, 0, 2]], [0x3a6b52, [2, 1, 5]], [0xc08a2c, [0, 5, 6]],
  [0x86aed0, [0, 1, 2]], [0xb56a4a, [0, 1, 6]], [0x63507f, [1, 7, 3]], [0xd8c5a0, [5, 0, 4]],
  [0x2f7f80, [0, 2, 7]], [0x9fb088, [5, 0, 1]], [0xc98f95, [1, 0, 3]], [0x4a4e57, [2, 6, 3]],
  [0x3d68b0, [7, 2, 1]], [0x6b4a36, [2, 6, 0]], [0xe4e6ea, [4, 6, 5]], [0x9b4530, [1, 0, 2]],
  [0x8d949e, [0, 7, 6]], [0x24404c, [2, 3, 5]],
];
// Cuts: 0 plain shirt, 1 striped shirt, 2 checked shirt, 3 sweater vest over a
// shirt, 4 V-neck sweater over a shirt, 5 open jacket over a shirt, 6 knitted
// top with a band across the chest.
const CUTS = [5, 0, 4, 1, 3, 6, 5, 2, 4, 0, 3, 5, 6, 1, 4, 2];
const UNDER = [0xe9ecf2, 0xc4d4e8, 0xf0e6d2, 0x2b3040];
const HAIR = {
  western_male:   [0xd8b981, 0x8a5a32, 0x4a2f1f, 0xa4522b, 0x2a211d, 0x9a958f],
  western_female: [0x2a1c14, 0x8a4a28, 0xb88a52, 0x5a3a26, 0x17120f, 0x7d3324],
  african_male:   [0x0c0a0a, 0x1e1512, 0x4b4644],
  african_female: [0x0c0a0a, 0x2c1a12, 0x4c2a18],
  easian_male:    [0x0d0c0e, 0x2c1d16, 0x4a2f20, 0x55514f],
  easian_female:  [0x120c0b, 0x3b2318, 0x5e3826, 0x23202a],
  sasian_male:    [0x0b0a0b, 0x241712, 0x4d4846],
  sasian_female:  [0x0b0a0b, 0x2e1b13, 0x4a291a],
  arab_male:      [0x141315, 0x2b1c15, 0x504b49],
  hijab_female:   [0xc9b5ab, 0x3e5a72, 0x7a3b4a, 0x5d7a66, 0xc79a4a, 0x3a3540, 0x8d7aa3, 0xb9705a],   // headscarves
};
const STRAPS = [0x1d3158, 0x7a2230, 0x23594d, 0x2a2a2e];

// People whose clothes are fixed (they have a painted portrait of their own).
// Any plan field can be given: { top, cut, under, pants, hair, lanyard, … }.
export const CROWD_FIXED = {
  partner: { top: 0xdccfb2, cut: 4, under: 0xf0f0ee, hair: 0xd8b981, lanyard: false },   // Arno: cream V-neck, blond
  tania:   { top: 0xb8543c, cut: 0, hair: 0x120c0b, lanyard: false },                     // Tania: coral jumper, black hair
};

function hash(s) {   // FNV-1a with a final mix: neighbouring ids land far apart
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
  return h >>> 0;
}
const unit = (id, salt) => (hash(`${id}:${salt}`) % 10000) / 10000;

let rosterFn = null, plans = null;
export function setCrowdRoster(fn) { rosterFn = fn; plans = null; }

// The whole cast is dressed in one pass, so the answer does not depend on who is
// drawn first: nobody in a room shares a top colour, and nobody with the same
// body shares a top colour anywhere until all of them are used.
function planAll() {
  plans = new Map();
  const byRoom = new Map(), byRig = new Map();
  const set = (m, k) => { if (!m.has(k)) m.set(k, { tops: new Set(), cuts: new Set(), hair: 0 }); return m.get(k); };
  for (const { id, rig, room } of rosterFn?.() || []) {
    if (!BODIES[rig] || plans.has(id)) continue;
    const inRoom = set(byRoom, room), sameRig = set(byRig, rig);
    if (sameRig.tops.size >= TOPS.length) sameRig.tops.clear();
    const start = hash(`${id}:top`) % TOPS.length;
    let top = -1;
    for (let pass = 0; pass < 2 && top < 0; pass++) {
      for (let k = 0; k < TOPS.length && top < 0; k++) {
        const t = (start + k * 7) % TOPS.length;
        if (!inRoom.tops.has(t) && (pass || !sameRig.tops.has(t))) top = t;
      }
    }
    if (top < 0) top = start;
    let cut = hash(`${id}:cut`) % CUTS.length;
    for (let k = 0; k < CUTS.length && sameRig.cuts.has(CUTS[cut]); k++) cut = (cut + 1) % CUTS.length;
    inRoom.tops.add(top); sameRig.tops.add(top);
    sameRig.cuts.add(CUTS[cut]);
    if (sameRig.cuts.size >= 7) sameRig.cuts.clear();
    plans.set(id, plan(id, rig, top, CUTS[cut], sameRig.hair++));
  }
}

function plan(id, rig, topIdx, cut, hairIdx) {
  const [top, legs] = TOPS[topIdx];
  const hair = HAIR[rig];
  return {
    topIdx, top, cut,
    under: UNDER[top === 0xe4e6ea || top === 0xd8c5a0 ? 3 : hash(`${id}:under`) % 3],
    pants: TROUSERS[legs[hash(`${id}:pants`) % legs.length]],
    hair: hair[(hairIdx + (hash(rig) % hair.length)) % hair.length],
    lanyard: unit(id, 'lanyard') < 0.4,
    strap: STRAPS[hash(`${id}:strap`) % STRAPS.length],
    skin: 0.93 + unit(id, 'skin') * 0.13,
    height: 0.945 + unit(id, 'height') * 0.105,
    build: 0.965 + unit(id, 'build') * 0.07,
    ...(CROWD_FIXED[id] || {}),
  };
}

export function crowdLookFor(id, rig) {
  if (!id || id === 'player' || !BODIES[rig]) return null;
  const key = id.replace(/^fin-/, '');   // ceremony stand-ins dress like the people they mirror
  if (!plans) planAll();
  if (!plans.has(key)) {
    plans.set(key, plan(key, rig, hash(`${key}:top`) % TOPS.length, CUTS[hash(`${key}:cut`) % CUTS.length], hash(`${key}:hair`) % 6));
  }
  return plans.get(key);
}

// ── The shader patch ────────────────────────────────────────────────────────
const VERT_HEAD = 'varying vec3 vCrowdP;\n';
const FRAG_HEAD = /* glsl */`
varying vec3 vCrowdP;
uniform vec3 uTop, uUnder, uPants, uHair, uStrap;
uniform vec4 uBody;    // hem, belt, cuff, neck
uniform vec3 uV;       // lanyard V: bottom y, top x, top y
uniform vec3 uBadge;   // bottom y, top y, eyebrow y
uniform vec4 uHairF;   // x below, x above, from y, headscarf
uniform vec3 uHairB;   // x above, from y; 1 = blond, 2 = hair falls over the right brow
uniform vec4 uLum;     // painted brightness of shirt, trousers, hair; dark skin
uniform vec4 uWear;    // cut, lanyard, skin tone, dressed (0 = the picture as painted)
float crowdLine(float v, float w) {   // soft stripe pattern that fades before it can shimmer
  float f = fwidth(v);
  return smoothstep(w + f, w - f, abs(fract(v) - 0.5)) * (1.0 - smoothstep(0.25, 0.6, f));
}
vec3 crowdUpper(vec3 c, vec3 p, float lum, float warm) {
  float ax = abs(p.x), front = step(0.0, p.z);
  vec3 outc = c;
  bool head = p.y > uBody.w + 0.03 && ax < 0.09;
  // Hair, or the headscarf.
  float hair = 0.0;
  if (uHairF.w > 0.5) {
    float inside = p.y - (front > 0.5 ? 0.800 + ax * ax * 9.0 : 0.818 + ax * ax * 4.0);
    float tone = smoothstep(1.05, 1.2, warm) * (1.0 - smoothstep(1.55, 1.8, warm)) * smoothstep(0.03, 0.1, lum);
    vec2 oval = vec2(p.x / (0.0345 - 0.010 * smoothstep(0.90, 0.865, p.y)), (p.y - 0.913) / 0.051);
    float r = length(oval) + step(p.z, 0.02) * 9.0;
    hair = ax > 0.125 ? 0.0 : max(tone * step(-0.012, inside), smoothstep(0.004, 0.009, inside)) * smoothstep(0.94, 1.0, r);
    if (r < 1.5 && p.y > 0.948 && lum < 0.05) hair = 0.0;   // the cap under it
  } else {
    float loose = front > 0.5 ? ((p.x < uHairF.x || p.x > uHairF.y) ? step(uHairF.z, p.y) : 0.0)
                              : step(uHairB.x, p.x) * step(uHairB.y, p.y);
    float zone = max(loose, step(uHairB.z > 1.5 ? 0.845 : uBody.w + 0.055, p.y)) * step(ax, 0.13);
    float face = smoothstep(0.022, 0.032, p.z) * (1.0 - smoothstep(uBadge.z, uBadge.z + 0.008, p.y)) * (1.0 - smoothstep(0.030, 0.038, ax));
    if (uHairB.z > 1.5) face *= smoothstep(-0.0010, 0.0010, p.x + 0.0235 + max(0.0, 0.931 - p.y) * 0.42);
    bool blond = uHairB.z > 0.5 && uHairB.z < 1.5;
    float isHair = blond
      ? smoothstep(0.62, 0.68, c.g / max(c.r, 0.003)) * smoothstep(0.02, 0.06, lum) * step(0.865, p.y)
      : 1.0 - smoothstep(0.018, uLum.w > 0.5 ? 0.045 : 0.07, lum);
    if (blond) {
      isHair = max(isHair, max(smoothstep(0.957, 0.960, p.y), step(0.0325, ax) * smoothstep(0.943, 0.947, p.y)));
      face = smoothstep(0.018, 0.026, p.z) * (1.0 - smoothstep(0.956, 0.959, p.y)) * (1.0 - smoothstep(0.0315, 0.0335, ax));
    }
    hair = max(zone * isHair * (1.0 - face), step(0.984, p.y));
  }
  // Cloth of the top: not skin, not hair, above the belt, inside the sleeves.
  float cloth = 0.0;
  if (p.y > uBody.x - 0.006 && ax < 0.325 && p.y < uBody.w + 0.085) {
    cloth = (1.0 - smoothstep(1.3, 1.75, warm * step(uLum.x < 0.1 ? 0.12 : 0.012, lum))) * (1.0 - hair);
    if (front > 0.5 && p.y > uBody.w + 0.012 && ax < (p.y - uBody.w) * 0.5) cloth = 0.0;   // inside the open collar
    if (p.y < uBody.x + 0.016 && uLum.x > 0.1) cloth *= smoothstep(0.05, 0.16, lum);   // the belt
    if (p.y < uBody.x + 0.022 && uLum.x < 0.1) cloth *= smoothstep(0.008, 0.014, lum);
    if (head && uHairF.w < 0.5) cloth *= step(p.z, 0.052) * (uLum.x > 0.1 ? smoothstep(0.10, 0.2, lum) : 1.0);
  }
  if (cloth > 0.0) {
    float shade = clamp(lum / uLum.x, 0.5, 1.12);
    if (uLum.x < 0.1) shade = clamp(mix(1.0, lum / uLum.x, 0.35), 0.7, 1.25);
    // The lanyard is part of the painted shirt: cover it with cloth, or redraw it.
    float t = clamp((p.y - uV.x) / (uV.z - uV.x), 0.0, 1.0);
    float d = abs(ax - uV.y * t);
    float vee = front * step(uV.x - 0.002, p.y) * step(p.y, uV.z + 0.012);
    float stem = front * step(uBadge.y - 0.004, p.y) * step(p.y, uV.x + 0.004);
    float card = front * step(uBadge.x - 0.012, p.y) * step(p.y, uBadge.y + 0.004) * step(ax, 0.024);
    float paint = max(max(vee * step(d, 0.013), stem * step(ax, 0.012)), card);
    if (uLum.x > 0.1 && uHairF.x < -1.0) paint = max(paint, step(0.55 * uBody.w + 0.33, p.y) * (1.0 - smoothstep(0.35, 0.7, shade)));
    shade = mix(shade, 0.95, paint);
    // The cut.
    int cut = int(uWear.x + 0.5);
    float sleeve = smoothstep(0.093, 0.097, ax);
    vec3 col = uTop;
    float above = p.y - uBody.w;
    float line = 0.0;
    if (cut == 1) { col = mix(uTop, vec3(0.86), 0.75 * crowdLine(mix(p.x, p.y, step(0.1, ax)) * 85.0, 0.16)); }
    else if (cut == 2) {
      col = mix(uTop, vec3(0.88), 0.62 * crowdLine(p.x * 42.0, 0.25)); col = mix(col, vec3(0.88), 0.45 * crowdLine(p.y * 42.0, 0.25));
    } else if (cut == 3 || cut == 4) {
      float v = front * step(ax, 0.062) * smoothstep(-0.002, 0.002, above + 0.045 - ax * 1.25);
      float collar = max(v, step(0.052, above - ax * 0.25));
      line = max(smoothstep(0.006, 0.003, abs(above + 0.050 - ax * 1.25)) * front * step(ax, 0.07), step(p.y, uBody.x + 0.013));
      float under = cut == 3 ? max(collar, sleeve) : collar;
      if (cut == 3) line = max(line, smoothstep(0.004, 0.002, abs(ax - 0.092)));
      col = mix(uTop, uUnder, under);
      line *= 1.0 - under;
    } else if (cut == 5) {
      float w = p.y > 0.665 ? 0.004 + (p.y - 0.665) * 0.33 : 0.004 + (0.665 - p.y) * 0.12;
      float open = front * smoothstep(w + 0.0015, w - 0.0015, ax) * step(p.y, uBody.w + 0.05);
      float collar = max(open, step(0.056, above));
      col = mix(uTop, uUnder, collar);
      float lapel = front * step(0.665, p.y) * step(p.y, uBody.w + 0.045);
      float edge = w + 0.021 * smoothstep(0.665, 0.70, p.y);
      line = lapel * smoothstep(0.0028, 0.0012, abs(ax - edge)) * (1.0 - collar);
      shade *= 1.0 - 0.13 * lapel * step(ax, edge) * (1.0 - collar);
      line = max(line, (1.0 - collar) * smoothstep(0.0040, 0.0030, length(vec2(ax - 0.013, p.y - 0.652))) * front);
    } else if (cut == 6) {
      float band = smoothstep(0.003, 0.0, abs(p.y - (uBody.w - 0.075)) - 0.016) * step(ax, 0.32);
      col = mix(uTop, mix(uTop, vec3(0.9), 0.72), band * (1.0 - step(0.1, ax)));
      col = mix(col, mix(uTop, vec3(0.9), 0.72), step(0.1, ax) * smoothstep(0.003, 0.0, abs(ax - 0.19) - 0.014));
      line = step(p.y, uBody.x + 0.013);
    }
    col *= shade * (1.0 - 0.32 * line);
    if (uWear.y > 0.5) {
      float strapY = front * step(uV.x, p.y) * step(p.y, uBody.w + 0.05 - uHairF.w * 0.04);
      float strapD = abs(ax - uV.y * (p.y - uV.x) / (uV.z - uV.x));
      float strap = max(strapY * smoothstep(0.0042, 0.0030, strapD), stem * smoothstep(0.0030, 0.0020, ax));
      col = mix(col, uStrap, strap);
      if (card > 0.5) {
        float inner = step(ax, 0.0155) * step(uBadge.x + 0.006, p.y) * step(p.y, uBadge.y - 0.006);
        float holder = step(ax, 0.0185) * step(uBadge.x + 0.003, p.y) * step(p.y, uBadge.y - 0.003);
        vec3 face = vec3(0.80);
        float cy = (p.y - uBadge.x) / (uBadge.y - uBadge.x);
        if (cy > 0.45 && cy < 0.78 && ax < 0.0065) face = uStrap * 1.5 + 0.08;
        if (cy > 0.2 && cy < 0.34 && ax < 0.010) face = vec3(0.35);
        col = mix(col, mix(uStrap, face, inner), holder);
      }
    }
    outc = mix(outc, col, cloth);
  }
  // Skin: the painted features again, less washed out, in this person's tone.
  float skin = (1.0 - cloth) * (1.0 - hair) * smoothstep(1.3, 1.7, warm) * smoothstep(0.02, 0.05, lum);
  vec3 tone = mix(c, vec3(lum) * vec3(1.12, 0.98, 0.88), uLum.w > 0.5 ? 0.30 : 0.05) * pow(max(lum, 0.02) / (uLum.w > 0.5 ? 0.10 : 0.42), uLum.w > 0.5 ? 0.12 : 0.40);
  outc = mix(outc, tone * uWear.z, skin);
  // Hair last, over the collar.
  float strand = 0.92 + 0.10 * sin(atan(p.x, p.z + 0.01) * 46.0 + sin(p.y * 38.0) * 1.6) * (1.0 - smoothstep(0.3, 1.0, fwidth(p.x) * 900.0));
  float hs = uHairF.w > 0.5 || uHairB.z == 1.0 ? clamp(lum / uLum.z, 0.45, 1.25) : clamp(strand + lum * 9.0, 0.6, 1.5);
  return mix(outc, uHair * hs, hair);
}
vec3 crowdDress(vec3 c) {
  vec3 p = vec3(vCrowdP.x, vCrowdP.y + 1.0, vCrowdP.z) * 0.5;
  float ax = abs(p.x);
  float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float warm = c.r / max(c.b, 0.003);
  vec3 outc = c;
  bool paleLegs = uLum.y > 0.1;
  if (p.y < uBody.y) {
    if (p.y > uBody.z && ax < 0.2) {   // trousers
      float keep = p.y < 0.09 && !paleLegs ? smoothstep(1.5, 2.2, warm) * step(0.05, lum) : 0.0;   // ankles
      if (!paleLegs && p.y > uBody.y - 0.03 && ax < 0.03) keep = smoothstep(0.08, 0.16, lum);        // the buckle
      float shade = clamp(mix(1.0, lum / uLum.y, paleLegs ? 0.8 : 0.35), 0.6, 1.35);
      outc = mix(uPants * shade, c, keep);
    }
  } else if (paleLegs && lum > 0.1 && warm > 1.2 && p.y < uBody.x + 0.012) {   // belt loops
    outc = uPants * clamp(lum / uLum.y, 0.6, 1.3);
  } else {
    outc = crowdUpper(c, p, lum, warm);
  }
  return outc;
}
`;
const patch = function (shader) {
  Object.assign(shader.uniforms, this.userData.crowd);
  shader.vertexShader = VERT_HEAD + shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n vCrowdP = position;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\n' + FRAG_HEAD)
    .replace('#include <map_fragment>', '#include <map_fragment>\n if (uWear.w > 0.5) diffuseColor.rgb = crowdDress(diffuseColor.rgb);')
    // The rigs glow with their own picture (no light needed). Flat, that turned
    // faces and shirts near white: a soft light from above gives them form.
    .replace('#include <emissivemap_fragment>', /* glsl */`
      vec3 crowdN = inverseTransformDirection(normal, viewMatrix);
      vec3 crowdL = inverseTransformDirection(vec3(-0.35, 0.55, 0.75), viewMatrix);
      float crowdS = 0.5 + 0.5 * dot(crowdN, normalize(vec3(crowdL.x, 0.9, crowdL.z)));
      totalEmissiveRadiance = diffuseColor.rgb * mix(0.42, 0.92, crowdS);`);
};
const cacheKey = () => 'crowd-1';

function uniformsFor(assetId, look) {
  const b = BODIES[assetId];
  const col = (hex) => ({ value: new THREE.Color(hex) });
  const f = b.hairF || [-NONE, NONE, NONE], k = b.hairB || [NONE, NONE];
  return {
    uTop: col(look?.top ?? 0xffffff), uUnder: col(look?.under ?? 0xffffff), uPants: col(look?.pants ?? 0),
    uHair: col(look?.hair ?? 0), uStrap: col(look?.strap ?? 0),
    uBody: { value: new THREE.Vector4(b.hem, b.belt, b.cuff, b.neck) },
    uV: { value: new THREE.Vector3(...b.strap) },
    uBadge: { value: new THREE.Vector3(b.badge[0], b.badge[1], b.brow + 0.004) },
    uHairF: { value: new THREE.Vector4(f[0], f[1], f[2], b.scarf ? 1 : 0) },
    uHairB: { value: new THREE.Vector3(k[0], k[1], b.blond ? 1 : b.fringe ? 2 : 0) },
    uLum: { value: new THREE.Vector4(b.shirtLum ?? 0.50, b.pantsLum ?? 0.016, b.scarf ? 0.48 : b.hairLum ?? 0.01, b.dark ? 1 : 0) },
    uWear: { value: new THREE.Vector4(look?.cut ?? 0, look?.lanyard ? 1 : 0, look?.skin ?? 1, look ? 1 : 0) },
  };
}
function crowdMaterial(base, assetId, look) {
  const m = base.clone();
  m.userData = { crowd: uniformsFor(assetId, look) };   // after clone(): it copies userData as JSON
  m.onBeforeCompile = patch;
  m.customProgramCacheKey = cacheKey;
  return m;
}

// Patch the downloaded rig itself, so the shader is compiled while the model
// warms up (play.js rigArrived) and not when the first person appears.
export function prepareCrowdRig(assetId, root) {
  if (!BODIES[assetId]) return;
  root?.traverse((o) => { if (o.isSkinnedMesh) o.material = crowdMaterial(o.material, assetId, null); });
}

// Dress one person. Returns the plan, or null when this rig is not a shared one.
export function dressCrowd(look, assetId, root) {
  const l = crowdLookFor(look?._id, assetId);
  if (!l) return null;
  root.traverse((o) => { if (o.isSkinnedMesh && !o.name.startsWith('lod_far')) o.material = crowdMaterial(o.material, assetId, l); });   // (the far body follows: lod.js)
  root.scale.multiply(new THREE.Vector3(l.height * l.build, l.height, l.height * l.build));
  return l;
}

// ── The painted portrait beside the dialogue ────────────────────────────────
// One picture per body, all in the same shirt. Repainted per person in the same
// colours as the 3D body. Fractions of the picture: face oval [cx, cy, rx, ry]
// (left alone), y where the collar starts, y where hair ends.
const PICTURES = {
  western_male:   { face: [0.455, 0.255, 0.155, 0.145], collar: 0.355, hair: 0.30, cloth: 'dark' },
  western_female: { face: [0.450, 0.265, 0.165, 0.150], collar: 0.400, hair: 0.58 },
  african_male:   { face: [0.450, 0.260, 0.165, 0.150], collar: 0.355, hair: 0.30, card: 0.83 },
  african_female: { face: [0.455, 0.285, 0.170, 0.160], collar: 0.430, hair: 0.36 },
  easian_male:    { face: [0.447, 0.270, 0.155, 0.150], collar: 0.380, hair: 0.36 },
  easian_female:  { face: [0.447, 0.260, 0.150, 0.150], collar: 0.400, hair: 0.82 },
  sasian_male:    { face: [0.457, 0.270, 0.150, 0.145], collar: 0.380, hair: 0.32 },
  sasian_female:  { face: [0.445, 0.265, 0.150, 0.145], collar: 0.395, hair: 0.50 },
  arab_male:      { face: [0.458, 0.290, 0.160, 0.150], collar: 0.390, hair: 0.30, cloth: 'warm' },
  hijab_female:   { face: [0.433, 0.260, 0.150, 0.155], collar: 0.480, hair: 0.64, scarf: true },
};
const pictures = new Map();   // id -> data URL
// The address of the picture; a promise of it the first time. Painting happens in
// slices and packing off the main thread: at once it froze the opening of a
// conversation for 65 ms (300 on a slow computer).
export function tintPortrait(img, rig, id) {
  const l = crowdLookFor(id, rig), P = PICTURES[rig];
  if (!l || !P) return null;
  if (!pictures.has(id)) {
    pictures.set(id, paintPortrait(img, rig, l, P).then((url) => { pictures.set(id, url); return url; }, (e) => { pictures.delete(id); throw e; }));
  }
  return pictures.get(id);
}
async function paintPortrait(img, rig, l, P) {
  const c = document.createElement('canvas');
  const w = c.width = img.naturalWidth, h = c.height = img.naturalHeight;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const data = g.getImageData(0, 0, w, h), d = data.data;
  const rgb = (hex) => [hex >> 16 & 255, hex >> 8 & 255, hex & 255];
  const top = rgb(l.top), hair = rgb(l.hair);
  const [cx, cy, rx, ry] = P.face;
  const clothRef = P.cloth === 'dark' ? 62 : P.cloth === 'warm' ? 236 : 224;
  let from = performance.now();
  for (let y = 0, i = 0; y < h; y++) {
    if (performance.now() - from > 6) { await new Promise((r) => setTimeout(r, 0)); from = performance.now(); }
    const v = y / h;
    for (let x = 0; x < w; x++, i += 4) {
      if (!d[i + 3]) continue;
      const u = x / w, R = d[i], G = d[i + 1], B = d[i + 2];
      const max = Math.max(R, G, B), sat = max ? (max - Math.min(R, G, B)) / max : 0;
      const lum = 0.3 * R + 0.59 * G + 0.11 * B;
      const inFace = ((u - cx) / rx) ** 2 + ((v - cy) / ry) ** 2 < 1
        && !(P.hair > 0.45 && lum < 60 && v > cy + 0.04 && Math.abs(u - cx) > rx * 0.62);   // hair beside the chin
      let to = null, k = 1;
      if (P.scarf) {
        if (!inFace && v < P.hair && lum > 60 && R > B * 1.03 && sat < 0.36) { to = hair; k = lum / 190; }
      } else if (!inFace && v < P.hair) {
        if (rig === 'western_male') { if (v < 0.29 && lum > 60 && G > R * 0.8 && R > B * 1.12) { to = hair; k = lum / 205; } }
        else if (lum < 92 && sat < 0.55 && B < R * 1.25) { to = hair; k = 0.75 + lum / 110; }
      }
      if (!to && v > P.collar) {
        const card = !P.cloth && v > (P.card || 0.875) && Math.abs(u - 0.41) < 0.095 && sat < (v > 0.905 ? 0.075 : 0.05);
        const cloth = P.cloth === 'dark' ? lum < 105 && sat < 0.3
          : P.cloth === 'warm' ? lum > 105 && sat < 0.24 && !(v > 0.915 && Math.abs(u - 0.385) < 0.066)
            : lum > 92 && B >= R - 3 && sat < 0.36;
        if (cloth && !card) { to = top; k = P.cloth === 'dark' ? 0.55 + 0.45 * lum / clothRef : lum / clothRef; }
      }
      if (to) for (let n = 0; n < 3; n++) d[i + n] = Math.min(255, to[n] * k);
    }
  }
  g.putImageData(data, 0, 0);
  const blob = await new Promise((r) => c.toBlob(r, 'image/webp', 0.92));
  if (!blob) throw new Error('no picture');
  return URL.createObjectURL(blob);
}
