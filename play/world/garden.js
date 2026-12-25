// garden.js: the Prompt Garden, the walled garden outside the lobby's back door.
//
// Sprout, a small garden robot, does exactly what it is told. The player builds
// an instruction by stepping on stones (one per row), rings the bell and watches
// it carried out word for word. One job per chapter (gardenRounds.js);
// three are open from the start, and one more with every chapter passed. A job done right plants something for good.
//
// Parts: gardenLayout.js (where), gardenKit.js (plants and props),
// gardenStage.js (Sprout and its verbs), gardenRounds.js (the jobs).
// Hooks in play.js: createGarden(ctx) in buildWorld, garden.colliders() in
// registerStaticColliders, garden.update(dt) in loop, garden.dispose() in stop.
//
// Progress: a job done right is saved as knowledgeChecks['garden-<chapter>'] in
// the player's save (so export, import and reset work) with 50 PP, once.
// localStorage `ccq_garden` only remembers which "new job" message was shown and
// that the explanation was read (`how`).
//
// Modes: intro (the explanation; the ? button brings it back), build, act, result,
// list. On a touch screen the open panel holds the player still (`held`) and the
// camera shows the beds (_overview); × closes it (`walk`) until the player goes
// back inside or taps the button that is left.
//
// Rendering: no lights, no shadow casters. Everything is made or loaded after
// the world is up, compiled first, then shown.

import * as THREE from 'three';
import { isLowGraphics } from '../lighting/quality.js';
import { reducedMotion } from '../ui/motion.js';
import { inputMode, typingIn } from '../ui/controls.js';
import { announceGuide } from '../ui/hud.js';
import { registerInteractable } from './interactables.js';
import { audio } from '../audio/AudioManager.js';
import { playUi, playDialogueBlip, playClearanceChime, playKcCorrectTone, playPpPing, playLandThud } from '../audio/procedural.js';
import { Brush, REWARDS, hedge, ivy, tree, rng, paintMaterial, SUN } from './gardenKit.js';
import { GardenStage, loadModel } from './gardenStage.js';
import { ROUNDS } from './gardenRounds.js';
import { GardenExtras } from './gardenExtras.js';
import { GARDEN, STONES, stoneAt, PLAY_AREA, BOARD, NOTICE, BELL, BENCH, SHED, PATHS, HOME, gardenColliders } from './gardenLayout.js';

const PP = window.Progress?.GARDEN_PP || 50, OPEN_AT_START = 3, LS_KEY = 'ccq_garden', TEX = 'play/assets/garden/';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const CSS = `
.gd-panel { position: absolute; left: 50%; bottom: 14px; transform: translateX(-50%); width: min(700px, calc(100% - 24px)); z-index: 11; box-sizing: border-box; padding: 14px 16px; font-size: 14px; line-height: 1.42; max-height: calc(100% - 28px); overflow-y: auto; }
.gd-panel[hidden], .gd-bubble[hidden] { display: none; }
.gd-panel h3 { margin: 0; font: 700 19px/1.25 var(--k-serif); color: var(--k-cream); }
.gd-panel p { margin: 4px 0 0; }
.gd-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.gd-panel button { font: inherit; cursor: pointer; }
.gd-panel button:focus-visible { outline: 3px solid var(--k-gold); outline-offset: 2px; }
.gd-link { background: none; border: 0; padding: 4px 0; color: var(--k-gold-hi); font-weight: 600; text-decoration: underline; white-space: nowrap; }
.gd-ask { margin-top: 8px !important; font-weight: 700; }
.gd-how { font-weight: 400; color: var(--k-muted); }
.gd-opts { display: grid; grid-template-columns: repeat(var(--n, 3), 1fr); gap: 8px; margin-top: 6px; }
.gd-opt { min-height: 44px; display: flex; gap: 8px; align-items: center; text-align: left; padding: 7px 10px; background: var(--k-ink-700); color: inherit; border: 1.5px solid var(--k-hair); border-radius: 6px; line-height: 1.3; }
.gd-opt b { flex: none; width: 22px; height: 22px; border-radius: 50%; background: rgba(217,180,91,.2); color: var(--k-gold-hi); text-align: center; font-size: 13px; line-height: 22px; }
.gd-opt[aria-pressed="true"] { border-color: var(--k-gold); background: rgba(217,180,91,.18); box-shadow: inset 0 0 0 1px var(--k-gold); }
.gd-opt[aria-pressed="true"] b { background: var(--k-gold); color: var(--k-ink-900); }
.gd-foot { display: flex; align-items: center; gap: 12px; margin-top: 9px; padding-top: 8px; border-top: 1px solid var(--k-hair); }
.gd-line { flex: 1; font: 600 15px/1.35 var(--font-body); }
.gd-rows { flex: 1; display: flex; flex-wrap: wrap; gap: 6px; align-items: stretch; }
.gd-row { flex: 1 1 128px; min-height: 40px; text-align: left; padding: 3px 9px 4px; background: transparent; color: inherit; border: 1.5px dashed var(--k-hair); border-radius: 6px; font: 600 14px/1.25 var(--font-body) !important; }
.gd-row small { display: block; font: 600 12px/1.3 system-ui, sans-serif; color: var(--k-muted); }
.gd-row[aria-current="true"] { border: 1.5px solid var(--k-gold); background: rgba(217,180,91,.18); }
.gd-rows .gd-note { flex: 1 0 100%; min-height: 0; }
.gd-btn { flex: none; min-height: 44px; padding: 7px 16px; border-radius: 6px; border: 1px solid var(--k-gold-lo); background: var(--k-btn); color: var(--k-ink-900); font-weight: 700 !important; }
.gd-btn.second { background: transparent; border-color: var(--k-line); color: var(--k-gold-hi); }
.gd-btn[aria-disabled="true"] { background: transparent; border: 1px dashed var(--k-hair); color: #a2aeca; }
.gd-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
.gd-why { border-left: 3px solid var(--k-gold); padding-left: 10px; margin-top: 8px !important; }
.gd-list { list-style: none; margin: 8px 0 0; padding: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 5px 8px; max-height: 236px; overflow-y: auto; }
.gd-list button { width: 100%; min-height: 40px; text-align: left; padding: 6px 10px; border-radius: 6px; border: 1px solid var(--k-hair); background: var(--k-ink-700); color: inherit; }
.gd-list button.locked { background: transparent; color: #a2aeca; border-style: dashed; }
.gd-list small { display: block; font-size: 12px; color: var(--k-muted); }
.gd-note { min-height: 20px; font-weight: 600; color: var(--k-gold-hi); }
.gd-bar { display: flex; align-items: center; gap: 14px; }
.gd-bubble { position: absolute; z-index: 10; transform: translate(-50%, -100%); max-width: min(280px, 76vw); width: max-content; padding: 9px 14px; background: var(--k-sheet); color: #232a3a; border: 1.5px solid var(--k-gold-lo); border-radius: 10px; font: 600 15px/1.35 var(--font-body); text-align: center; pointer-events: none; box-shadow: 0 4px 14px rgba(0,0,0,.28); }
.gd-bubble::after { content: ""; position: absolute; left: 50%; bottom: -9px; width: 13px; height: 13px; margin-left: -7px; background: var(--k-sheet); border: solid var(--k-gold-lo); border-width: 0 1.5px 1.5px 0; transform: rotate(45deg); }
.gd-black { position: absolute; inset: 0; z-index: 10; display: flex; align-items: center; justify-content: center; background: var(--k-ink-900); color: var(--k-cream); font: 600 26px/1.4 var(--k-serif); text-align: center; padding: 24px; opacity: 0; pointer-events: none; transition: opacity .35s; }
.gd-black.on { opacity: 1; }
.play-view.gd-open .play-help { display: none !important; }
.play-view.gd-open .play-prompt { bottom: calc(var(--gd-h, 190px) + 26px) !important; }
.play-view.gd-act .play-prompt, .play-view.gd-act .play-joystick, .play-view.gd-act .play-jump-btn, .play-view.gd-act .play-interact-btn { display: none !important; }
.play-view.gd-act .play-compass, .play-view.gd-act .play-compass2, .play-view.gd-act .play-normalcy { visibility: hidden; }   /* Sprout's bubble needs the room */
/* The parts of the instruction, by name */
.gd-row.empty { color: var(--k-muted); font-weight: 400 !important; }
.gd-icon { flex: none; min-width: 44px; min-height: 44px; margin: -6px 0; padding: 0 8px; background: none; border: 0; border-radius: 6px; color: var(--k-gold-hi); font-weight: 700 !important; }
.gd-icon.q::before { content: "?"; display: inline-block; width: 24px; height: 24px; border: 1.5px solid currentColor; border-radius: 50%; line-height: 23px; text-align: center; font-size: 15px; }
.gd-icon.x { font-size: 24px !important; line-height: 1 !important; font-weight: 400 !important; }
.gd-tools { flex: none; display: flex; align-items: center; margin-right: -8px; }
.gd-head h3 { flex: 1; }
.gd-panel .gd-head { align-items: center; }
.gd-steps { margin: 8px 0 0; padding: 0; list-style: none; counter-reset: s; display: grid; gap: 6px; }
.gd-steps li { counter-increment: s; position: relative; padding-left: 32px; }
.gd-steps li::before { content: counter(s); position: absolute; left: 0; top: -1px; width: 22px; height: 22px; border-radius: 50%; background: var(--k-gold); color: var(--k-ink-900); font: 700 13px/22px system-ui, sans-serif; text-align: center; }
.gd-panel small.gd-cap { display: block; margin-bottom: 2px; font-size: 12px; font-weight: 700; color: var(--k-gold-hi); }
/* On a touch screen the garden is a picture above (or beside) a sheet: play.js
   input is held, the camera shows the beds, and × gives the joystick back. */
.play-view.gd-hold .play-prompt, .play-view.gd-hold .play-joystick, .play-view.gd-hold .play-jump-btn, .play-view.gd-hold .play-interact-btn, .play-view.gd-hold .play-reset-view { display: none !important; }
.play-view.gd-hold .play-compass, .play-view.gd-hold .play-compass2, .play-view.gd-hold .play-normalcy { visibility: hidden; }
.gd-panel.mini { left: 50%; top: 62px; bottom: auto; width: auto; max-width: calc(100% - 24px); padding: 0; }
.gd-panel.mini .gd-btn { width: 100%; }
body[data-ccq-input="touch"] .gd-btn, body[data-ccq-input="touch"] .gd-list button { min-height: 44px; }
body[data-ccq-input="touch"] .gd-parts { display: grid; gap: 5px; margin-top: 6px; }
body[data-ccq-input="touch"] .gd-parts .gd-row { display: flex; align-items: center; gap: 10px; min-height: 44px; }
body[data-ccq-input="touch"] .gd-parts .gd-row small { flex: 0 0 76px; }
body[data-ccq-input="touch"] .gd-parts .gd-row span { flex: 1; }
body[data-ccq-input="touch"] .gd-parts .gd-row i { font: 600 12px/1 system-ui, sans-serif; color: var(--k-gold-hi); text-decoration: underline; }
body[data-ccq-input="touch"] .gd-chips { display: flex; gap: 6px; margin-top: 8px; padding-top: 8px; border-top: 1px solid var(--k-hair); }
body[data-ccq-input="touch"] .gd-chips .gd-row { flex: 1 1 0; min-width: 0; min-height: 44px; padding: 2px 7px 3px; }
body[data-ccq-input="touch"] .gd-chips .gd-row span { display: block; font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
body[data-ccq-input="touch"] .gd-chips .gd-row small { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
body[data-ccq-input="touch"] .gd-go { width: 100%; margin-top: 8px; }
@media (max-width: 700px) {
  .gd-panel { padding: 11px 13px; bottom: calc(10px + env(safe-area-inset-bottom, 0px)); max-height: 48%; }
  .gd-panel h3 { font-size: 17px; }
  .gd-opts { grid-template-columns: 1fr; gap: 5px; }
  .gd-opt { padding: 5px 9px; }
  .gd-foot { flex-wrap: wrap; gap: 7px; margin-top: 7px; padding-top: 7px; }
  .gd-rows { flex: 1 0 100%; }
  .gd-foot > .gd-btn { flex: 1; }
  .gd-list { grid-template-columns: 1fr; }
}
@media (max-height: 500px) {   /* a phone on its side: the sheet stands on the right */
  body[data-ccq-input="touch"] .gd-panel:not(.act):not(.mini) { left: auto; right: calc(8px + env(safe-area-inset-right, 0px)); top: 8px; bottom: auto; transform: none; width: min(372px, 46%); max-height: calc(100% - 16px); padding: 9px 12px; font-size: 13.5px; line-height: 1.34; }
  body[data-ccq-input="touch"] .gd-panel:not(.act):not(.mini) h3 { font-size: 16px; }
  body[data-ccq-input="touch"] .gd-panel .gd-opts { grid-template-columns: 1fr; gap: 5px; }
  body[data-ccq-input="touch"] .gd-panel .gd-opt { padding: 4px 9px; }
  body[data-ccq-input="touch"] .gd-panel .gd-list { grid-template-columns: 1fr; max-height: none; }
  body[data-ccq-input="touch"] .gd-panel.mini { top: 8px; }
  body[data-ccq-input="touch"] .gd-panel.act { bottom: 8px; padding: 6px 12px; }
  .play-view.gd-side .play-audio-gear, .play-view.gd-side .play-badge-hud { visibility: hidden; }   /* under the sheet; back with × */
}`;

// ── Canvas pictures ─────────────────────────────────────────────────────────
function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function wrap(g, text, max) {
  const out = [''];
  for (const w of text.split(' ')) { const t = out[out.length - 1] ? `${out[out.length - 1]} ${w}` : w; if (out[out.length - 1] && g.measureText(t).width > max) out.push(w); else out[out.length - 1] = t; }
  return out;
}
function fitText(g, text, x, y, w, h, size, font, lead = 1.2) {
  let lines; do { g.font = font(size); lines = wrap(g, text, w); size -= 2; } while (size > 16 && (lines.length * (size + 2) * lead > h || lines.some((l) => g.measureText(l).width > w)));
  size += 2; lines.forEach((l, i) => g.fillText(l, x, y + (i - (lines.length - 1) / 2) * size * lead));
}
const serif = (s) => `700 ${s}px Georgia, "Times New Roman", serif`;
const chalk = (s) => `600 ${s}px "Segoe Print", "Chalkboard SE", "Comic Sans MS", cursive`;

// ── Sounds (all made on the spot) ───────────────────────────────────────────
function hiss(freq, dur, peak, q = 0.8) {
  audio.play('sfx', (ctx, output) => {
    const n = Math.ceil(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.min(1, i / (n * 0.15)) * (1 - i / n);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = peak;
    s.connect(f); f.connect(g); g.connect(output); s.start();
    s.onended = () => { try { s.disconnect(); f.disconnect(); g.disconnect(); } catch {} };
    return { stop: () => { try { s.stop(); } catch {} } };
  }, { expectedDuration: dur });
}
const SOUNDS = {
  talk: (i = 0) => setTimeout(() => playDialogueBlip(2.1 + ((i * 7) % 5) * 0.16), i * 95),
  go: () => hiss(420, 0.5, 0.12), spin: () => hiss(700, 0.5, 0.14), water: () => hiss(2600, 1.1, 0.16, 0.5), splash: () => hiss(1300, 0.5, 0.3, 0.5),
  work: () => { for (let i = 0; i < 4; i++) setTimeout(() => hiss(900, 0.09, 0.2), i * 200); },
  pop: () => playUi('toggle'), good: () => playPpPing(), duck: () => { for (let i = 0; i < 3; i++) setTimeout(() => playDialogueBlip(0.95), i * 170); },
  step: () => playLandThud(), pick: () => playUi('confirm'), bell: () => playClearanceChime(), right: () => playKcCorrectTone(),
};
const sound = (kind, ...a) => { try { SOUNDS[kind]?.(...a); } catch {} };

export function createGarden(ctx) { return new Garden(ctx); }

class Garden {
  // ctx: { scene, renderer, view, player(), camera(), setLocked(b), locked(), floor(),
  //        progress(), chapterPassed(ch), toast(text), toastBusy(), addCollider(box) }
  constructor(ctx) {
    this.ctx = ctx; this.low = isLowGraphics();
    this.root = new THREE.Group(); this.root.name = 'garden_root'; ctx.scene.add(this.root);
    this.extras = new GardenExtras(ctx, this.root, () => this.paint);
    this.picks = []; this.keyed = new Set(); this.mode = 'build'; this.viewRow = 0; this.onCell = ''; this.t = 0;
    this.state = {}; try { this.state = JSON.parse(localStorage.getItem(LS_KEY) || '{}') || {}; } catch {}
    this._ground();
    this._structure();
    this.round = this._firstJob();
    this._layout();
    this._plaque();
  }

  // ── What is there from the start ──────────────────────────────────────────
  _plainMap(color) { return canvasTexture(4, 4, (g) => { g.fillStyle = color; g.fillRect(0, 0, 4, 4); }); }
  _swap(mat, file, rx, ry) {
    new THREE.TextureLoader().load(TEX + file, (t) => {
      if (this.gone) { t.dispose(); return; }
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = this.low ? 2 : 8;
      mat.map?.dispose(); mat.map = t;
    });
  }
  _ground() {
    const flat = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; this.root.add(m); return m; };
    // The land around the building, out to the haze.
    const far = this.farGrass = new THREE.MeshStandardMaterial({ map: this._plainMap('#6d9a45'), roughness: 1 }); far.color.setScalar(SUN * 1.25);
    flat(new THREE.CircleGeometry(150, 48), far, 0, -0.016, 0);
    // Lawn, gravel, wall: a plain picture first, the real one when the player comes near.
    this.grass = new THREE.MeshStandardMaterial({ map: this._plainMap('#6d9a45'), roughness: 1 }); this.grass.color.setScalar(SUN * 1.3);
    const g = GARDEN, w = g.x1 - g.x0, d = g.z1 - g.z0;
    flat(new THREE.PlaneGeometry(w, d), this.grass, (g.x0 + g.x1) / 2, 0.004, (g.z0 + g.z1) / 2);
    this.gravel = new THREE.MeshStandardMaterial({ map: this._plainMap('#cdb98f'), roughness: 1 }); this.gravel.color.setScalar(SUN * 1.2);
    const geos = PATHS.map(([a, b, c, e], i) => { const q = new THREE.PlaneGeometry(b - a, e - c); q.translate((a + b) / 2, -(c + e) / 2, i * 0.002); const P = q.attributes.position, U = q.attributes.uv; for (let k = 0; k < P.count; k++) U.setXY(k, P.getX(k) / 1.2, P.getY(k) / 1.2); return q; });
    for (const q of geos) flat(q, this.gravel, 0, 0.012, 0);
  }

  _structure() {
    const b = new Brush(11), G = GARDEN;
    // Edging along the gravel
    for (const [x0, x1, z0, z1] of PATHS) for (const [x, z, w, d] of [[x0, (z0 + z1) / 2, 0.09, z1 - z0], [x1, (z0 + z1) / 2, 0.09, z1 - z0]]) if (z1 - z0 > 1.5) b.box(0xb9ab8c, x, 0.03, z, w, 0.07, d);
    for (const s of [-1, 1]) { b.box(0xb9ab8c, s * 5.4, 0.03, 24.9, 4.4, 0.07, 0.09); b.box(0xb9ab8c, s * 7.6, 0.03, 25.4, 0.09, 0.07, 1); b.box(0xb9ab8c, s * 2.72, 0.03, 15.5, 0.86, 0.07, 0.09); }
    b.box(0xb9ab8c, 0, 0.03, 25.9, 15.2, 0.07, 0.09);
    // Raised borders along the walls and hedges: stone kerb, dark soil. This is where the player stops.
    const soil = (x0, x1, z0, z1) => b.box(0x4a3222, (x0 + x1) / 2, 0.05, (z0 + z1) / 2, x1 - x0, 0.1, z1 - z0), kerb = (x0, x1, z0, z1) => b.box(0xcbbd9c, (x0 + x1) / 2, 0.07, (z0 + z1) / 2, x1 - x0, 0.14, z1 - z0);
    soil(G.x0, -9.6, 11.2, 32.3); soil(9.6, 10.3, 11.2, 32.3); soil(-9.6, 9.6, 31.7, 32.3);
    kerb(-9.6, -9.48, 11.2, 31.6); kerb(9.48, 9.6, 11.2, 31.6); kerb(-9.6, 9.6, 31.58, 31.7);
    b.box(0x2a1712, SHED.x, 0.9, SHED.z, 1.9, 1.7, 2.1);   // the shed is a shell: nothing to see through its cracks
    // Bell: two posts, a beam and a brass bell on a rope
    const { x, z } = BELL;
    b.box(0xb8ad95, x, 0.06, z, 0.62, 0.12, 0.5); b.box(0x7a4f2e, x, 1.12, z + 0.05, 0.13, 2.1, 0.13); b.box(0x7a4f2e, x, 2.1, z - 0.18, 0.11, 0.11, 0.72);
    b.rod(0x7a4f2e, x, 1.75, z + 0.02, x, 2.06, z - 0.3, 0.035); b.ball(0xd9a441, x, 2.23, z + 0.05, 0.07);
    const stone = this.stoneMat = new THREE.MeshStandardMaterial({ map: this._plainMap('#cbbd9e'), roughness: 0.95 }); stone.color.setRGB(SUN * 1.22, SUN * 1.16, SUN * 1.04);
    // House walls: cream stone with a coping that hides the top of the building behind.
    const H = 4.35, wall = (w, x0, y0, z0, ry, h = H) => { const q = new THREE.PlaneGeometry(w, h); const U = q.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) * w / 2.6, U.getY(i) * h / 2.6); const m = new THREE.Mesh(q, stone); m.position.set(x0, y0, z0); m.rotation.y = ry; m.userData.noCameraWall = true; this.root.add(m); };
    wall(G.z1 - G.z0 + 0.3, G.x0 + 0.02, H / 2, (G.z0 + G.z1) / 2 + 0.1, Math.PI / 2);
    for (const [a, c] of [[-10.9, -1.94], [1.94, 11.15]]) wall(c - a, (a + c) / 2, H / 2, 11.2, 0);
    { const q = new THREE.PlaneGeometry(3.9, H - 2.79); const m = new THREE.Mesh(q, stone); m.position.set(0, 2.79 + (H - 2.79) / 2, 11.2); m.userData.noCameraWall = true; const U = q.attributes.uv; for (let i = 0; i < 4; i++) U.setXY(i, U.getX(i) * 1.2, U.getY(i) * 0.5); this.root.add(m); }
    const trim = 0xe8dcc0;
    b.box(trim, G.x0 - 0.05, H + 0.07, 22.1, 0.42, 0.16, 22.2); b.box(trim, 0.1, H + 0.07, 11.24, 22.2, 0.16, 0.3);
    b.box(0xc9bb9a, G.x0 + 0.05, 0.16, 22.1, 0.1, 0.32, 21.9); for (const [a, c] of [[-10.9, -2], [2, 11.1]]) b.box(0xc9bb9a, (a + c) / 2, 0.16, 11.25, c - a, 0.32, 0.1);
    // A flat roof over the war room: from the garden the camera can look over the wall.
    b.box(0xb9ac90, -22.1, H + 0.02, 22, 22.2, 0.06, 22.4);
    // The tall lobby behind the house front: same stone, two rows of windows, a cornice.
    wall(22.3, 0, 8.3, 11.13, 0, 7.75); wall(22.3, -11.13, 8.3, 0, -Math.PI / 2, 7.75);
    wall(22.3, -22.05, H / 2, G.z1 + 0.22, 0);   // the war room's end wall, seen from the corner
    b.box(trim, -22.1, H + 0.07, G.z1 + 0.24, 22.7, 0.16, 0.3);
    b.box(trim, 0, 12.2, 11.12, 22.9, 0.3, 0.5); b.box(trim, 0, 7.95, 11.16, 22.3, 0.16, 0.12); b.box(trim, -11.12, 12.2, 0, 0.5, 0.3, 22.9);
    for (const wy of [6.1, 9.95]) for (let i = -2; i <= 2; i++) { const X = i * 4.1; b.box(trim, X, wy, 11.17, 1.75, 2.5, 0.08); b.box(0x4a6a78, X, wy, 11.21, 1.5, 2.25, 0.04); b.box(trim, X, wy, 11.24, 0.05, 2.25, 0.03); b.box(trim, X, wy + 0.3, 11.24, 1.5, 0.05, 0.03); b.box(trim, X, wy - 1.31, 11.24, 1.95, 0.12, 0.24); }
    // Blind windows with shutters, so the long wall is a house
    for (const wz of [15.2, 20.6, 26, 31]) { const X = G.x0; b.box(trim, X + 0.06, 2.45, wz, 0.08, 1.5, 1.16); b.box(0x4a6a78, X + 0.09, 2.45, wz, 0.05, 1.3, 0.96); b.box(trim, X + 0.12, 2.45, wz, 0.03, 1.3, 0.05); b.box(trim, X + 0.12, 2.6, wz, 0.03, 0.05, 0.96); b.box(trim, X + 0.14, 1.66, wz, 0.24, 0.09, 1.36); for (const s of [-1, 1]) { b.box(0x5f8f78, X + 0.07, 2.45, wz + s * 0.86, 0.06, 1.46, 0.5); for (let i = 0; i < 9; i++) b.box(0x527e69, X + 0.105, 1.85 + i * 0.15, wz + s * 0.86, 0.02, 0.05, 0.4); } }
    this.structure = new THREE.Mesh(b.geometry(), this.paint = paintMaterial()); this.structure.userData.noCameraWall = true; this.root.add(this.structure);
    // The bell itself swings
    const bb = new Brush(1); bb.lathe(0xe0aa3e, [[0, 0], [0.06, 0], [0.09, -0.05], [0.115, -0.17], [0.17, -0.27], [0.175, -0.3], [0.15, -0.3], [0.1, -0.17], [0, -0.05]]); bb.ball(0xa87820, 0, -0.29, 0, 0.04); bb.rod(0xe9dcc0, 0, -0.32, 0, 0, -0.95, 0, 0.012, 0.012, 5); bb.ball(0xc0392b, 0, -0.98, 0, 0.045);
    const brass = paintMaterial({ roughness: 0.3, metalness: 0.45 }); this.bell = new THREE.Mesh(bb.geometry(), brass); this.bell.position.set(x, 2.04, z - 0.42); this.bell.scale.setScalar(1.25); this.root.add(this.bell);
    this.boardAnchor = new THREE.Group(); this.boardAnchor.position.set(BOARD.x, 0, BOARD.z); this.boardAnchor.rotation.y = BOARD.rotY; this.root.add(this.boardAnchor);
  }

  // Above the back door, on the lobby side: what is outside.
  _plaque() {
    const t = canvasTexture(768, 208, (g, w, h) => { g.fillStyle = '#2d4a2b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9b36a'; g.lineWidth = 6; g.strokeRect(9, 9, w - 18, h - 18); g.fillStyle = '#f7ecd0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = serif(66); g.fillText('The Prompt Garden', w / 2, 76); g.fillStyle = '#ffe39a'; g.font = '600 38px Georgia, "Times New Roman", serif'; g.fillText('Practise giving clear instructions', w / 2, 150); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.515), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }));
    m.material.color.setScalar(1.7); m.position.set(0, 3.09, 10.82); m.rotation.y = Math.PI; m.userData.noCameraWall = true; this.root.add(m);
  }

  // Everything that grows, a slice per frame, then Sprout and the models.
  async _grow() {
    const b = new Brush(21), G = GARDEN, k = this.low ? 26 : 74, h = G.hedge.h, w = G.hedge.w;
    const pause = () => new Promise((r) => setTimeout(r, 0));
    const mesh = (br, mat = this.paint) => { const m = new THREE.Mesh(br.geometry(), mat); m.userData.noCameraWall = true; return m; };
    hedge(b, G.x1 - w, G.x1, 11.3, G.z1, h, k); await pause();
    hedge(b, G.x0, G.x1 - w, G.z1 - w, G.z1, h, k); await pause();
    for (const [x, z] of [[G.x1 - w / 2, G.z1 - w / 2], [G.x1 - w / 2, 11.75], [G.x0 + 0.5, G.z1 - w / 2], [G.x1 - w / 2, 22]]) b.bush(x, h + 0.32, z, 0.52, 0.5, 0.52, this.low ? 120 : 380, { size: 0.12, colors: [0x4c8a38, 0x5a9a40, 0x3f7a33], low: -0.7 });
    const add = async (br) => { if (this.gone) return; await this._addWarm(mesh(br)); await pause(); };
    await add(b);
    const c = new Brush(31), r = c.r, L = this.low ? 0.45 : 1;
    ivy(c, G.x0 + 0.02, 12, 32, 3.6, Math.round(5200 * L)); await pause();
    // Planted borders: along the war room wall, the hedges and the house
    const strip = (n, f) => { for (let i = 0; i < n; i++) f(r(), r(), i); };
    const PAL = [0xf58ab0, 0xffffff, 0xffc93c, 0xa88be0, 0xff8a5c];
    const clump = (x, z, i) => {
      const s = 0.2 + r() * 0.14, kind = i % 4;
      if (kind === 3) { for (let q = 0; q < 14; q++) { const t = r() * 6.283; c.leaf(new THREE.Vector3(x, 0, z), new THREE.Vector3(-Math.cos(t) * 0.6, 0.8, -Math.sin(t) * 0.6).normalize(), new THREE.Vector3(Math.cos(t) * 0.45, 0.9, Math.sin(t) * 0.45).normalize(), 0.35 + r() * 0.25, 0.05, 0x8ab35a, 0.9, new THREE.Vector3(0, 1, 0)); } return; }
      c.bush(x, s * 0.75, z, s, s * 0.9, s, Math.round(46 * L) + 10, { size: 0.11, low: -0.2, flowers: [PAL[(i * 7) % 5]], flowerCount: this.low ? 6 : 12, flowerSize: 0.075 });
    };
    strip(20, (u, v, i) => { const z = 20.3 + i * 0.6; if (z < 32) clump(-10.15 + v * 0.3, z, i); });
    strip(34, (u, v, i) => { const z = 12 + i * 0.6; if (z < 32 && Math.abs(z - 18.6) > 0.8 && Math.abs(z - 24.9) > 1.3) clump(9.72 + v * 0.22, z, i + 1); });
    strip(30, (u, v, i) => { const x = -9.4 + i * 0.64; if (Math.abs(x) > 1.4 && x < 9.6) clump(x, 31.98 + v * 0.1, i + 2); });
    await pause();
    strip(11, (u, v, i) => { const x = 4.3 + i * 0.62; if (x < 7.9 || x > 9) if (x < 10) clump(x, 11.62 + v * 0.15, i); });
    strip(9, (u, v, i) => { const x = -4.6 - i * 0.62; clump(x, 11.62 + v * 0.15, i + 2); });
    for (const s of [-1, 1]) { c.bush(s * 2.55, 0.62, 11.65, 0.33, 0.6, 0.33, Math.round(200 * L), { size: 0.11, colors: [0x397a3a, 0x44863f, 0x2f6a34], low: -0.9 }); }
    if (!this.low) {   // tufts and a few daisies in the lawn
      const free = (x, z) => !PATHS.some(([a, e, f, g2]) => x > a - 0.2 && x < e + 0.2 && z > f - 0.2 && z < g2 + 0.2);
      for (let i = 0; i < 900; i++) { const x = -9.3 + r() * 18.6, z = 13 + r() * 18.7; if (!free(x, z)) continue; for (let q = 0; q < 4; q++) { const t = r() * 6.283; c.leaf(new THREE.Vector3(x, 0, z), new THREE.Vector3(-Math.cos(t) * 0.6, 0.8, -Math.sin(t) * 0.6).normalize(), new THREE.Vector3(Math.cos(t) * 0.4, 0.9, Math.sin(t) * 0.4).normalize(), 0.08 + r() * 0.08, 0.02, 0x86b352, 1, new THREE.Vector3(0, 1, 0)); } if (i % 14 === 0) c.flower(new THREE.Vector3(x + 0.1, 0.07, z), new THREE.Vector3(0, 1, 0), 0.032, 0xffffff, 0xffc93c); }
    }
    await add(c);
    await this._backdrop(); await pause();
    // What earlier jobs planted, in one mesh
    this.planted = new Brush(51); let any = false;
    for (const rd of ROUNDS) if (this._cleared(rd) && REWARDS[rd.ch]) { REWARDS[rd.ch].build(this.planted); any = true; await pause(); }
    if (this.gone) return;
    if (any) await this._addWarm(mesh(this.planted)); this.planted = null;
    if (this.gone) return;
    this.ready = true;
  }
  // Into the garden once its shader is ready: building one in the middle of a frame stops the game for a quarter of a second.
  async _addWarm(m) { try { await this.ctx.warm(m, this.ctx.scene); } catch {} if (!this.gone) this.root.add(m); }
  async _backdrop() {
    const geo = tree(this.low ? 45 : 110), m = paintMaterial(); m.color.setScalar(1.25); const r = rng(5), spots = [];
    for (let i = 0; i < 700 && spots.length < (this.low ? 50 : 95); i++) {
      const t = r() * 6.283, d = 24 + Math.pow(r(), 0.8) * 50, x = Math.cos(t) * d, z = 20 + Math.sin(t) * d;
      if (x > -39 && x < 13 && z < 41 && z > -39) { if (!(x > -38 && x < 13 && z > 40)) continue; }
      if (x > 11 && x < 26) continue;
      if (x > 13 && x < 34 && z < 36 && r() < 0.5) continue;
      if (spots.some((s) => Math.hypot(s[0] - x, s[1] - z) < 4.2)) continue;
      spots.push([x, z]);
    }
    spots.push([14.5, 8.4], [15.4, 11.2]);   // in front of the skyline, seen from the garden
    const im = new THREE.InstancedMesh(geo, m, spots.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
    spots.forEach(([x, z], i) => { const s = 0.9 + r() * 0.9; M.compose(new THREE.Vector3(x, -0.05, z), q.setFromAxisAngle(up, r() * 6.3), new THREE.Vector3(s, s * (0.9 + r() * 0.3), s)); im.setMatrixAt(i, M); im.setColorAt(i, c.setHSL(0.24 + r() * 0.07, 0.25, 0.82 + r() * 0.16)); });
    im.frustumCulled = false; await this._addWarm(im); if (this.gone) return;
    const hb = new Brush(6); for (let i = 0; i < 16; i++) { const t = (i / 16) * 6.283, d = 96 + r() * 18; hb.ball(0x86ab66, Math.cos(t) * d, -7, 20 + Math.sin(t) * d, 1, { sx: 30 + r() * 16, sy: 16 + r() * 9, sz: 26 + r() * 10, seg: 14, rows: 8 }); }
    await this._addWarm(new THREE.Mesh(hb.geometry(), this.paint));
  }

  _begin() { this._mountPanel(); return this._grow().catch((e) => console.warn('[garden]', e)); }
  // Everything in place, without walking there: the opening film, scripts/audit/world-probe.js.
  async prepare() { await (this._grown ||= this._begin()); await (this._models ||= this._load()); }
  async showAll() { await this.prepare();
    // Merged meshes span the whole garden: tag them like surfaces.js does, or the audit takes every prop inside their box for wall-hung.
    this.root.updateMatrixWorld(true); const s = new THREE.Vector3();
    for (const m of this.root.children) if (m.isMesh) { new THREE.Box3().setFromObject(m).getSize(s); if (Math.min(s.x, s.z) > 4) m.userData.surfaceTrim = true; }
  }
  async _load() {
    this._swap(this.grass, 'grass.jpg', 6.2, 6.2); this._swap(this.farGrass, 'grass.jpg', 62, 62); this._swap(this.gravel, 'gravel.jpg', 1, 1); this._swap(this.stoneMat, 'stone.jpg', 1, 1);
    const { ctx } = this, self = this;
    this.stage = new GardenStage({ group: this.root, host: ctx.view, camera: ctx.camera, player: ctx.player, low: this.low, sound, say: (t) => announceGuide(`Sprout: ${t}`) });
    const put = async (name, x, z, ry) => { const m = await loadModel(name); if (!m || self.gone) return null; m.position.set(x, 0, z); m.rotation.y = ry; try { await ctx.warm(m, ctx.scene); } catch {} if (self.gone) return null; self.root.add(m); return m; };
    const [board] = await Promise.all([put('board', BOARD.x, BOARD.z, BOARD.rotY), put('bench', BENCH.x, BENCH.z, BENCH.rotY), put('shed', SHED.x, SHED.z, SHED.rotY), this.stage.load()]);
    if (this.gone) return;
    this._boardFace(board);
    this.loaded = true;
    this._setStage();
  }
  // The writing surface follows the model's own black board.
  _boardFace(board) {
    const W = 0.92, H = 1.12, y = 1.12;
    const g = new THREE.PlaneGeometry(W, H), a = this.boardAnchor;
    let z0 = 0.2, tilt = 0;
    if (board) {
      board.updateMatrixWorld(true); a.updateMatrixWorld(true);
      const ray = new THREE.Raycaster(), hit = (h) => { const o = a.localToWorld(new THREE.Vector3(0, h, 2)), d = new THREE.Vector3(0, 0, -1).transformDirection(a.matrixWorld); ray.set(o, d); const r = ray.intersectObject(board, true)[0]; return r ? a.worldToLocal(r.point.clone()).z : null; };
      const lo = hit(y - 0.4), hi = hit(y + 0.4); if (lo != null && hi != null) { z0 = (lo + hi) / 2; tilt = Math.atan2(hi - lo, 0.8); }
    }
    this.boardMat = new THREE.MeshBasicMaterial({ transparent: true }); const m = new THREE.Mesh(g, this.boardMat); m.position.set(0, y, z0 + 0.02); m.rotation.x = tilt; a.add(m); if (board) { a.updateMatrixWorld(true); board.attach(m); } this.boardPlane = m;
    this._drawBoard();
  }
  _drawBoard() {
    if (!this.boardMat) return;
    this.boardMat.map?.dispose();
    this.boardMat.map = canvasTexture(560, 682, (g, w, h) => {
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffe39a'; fitText(g, this.round.name, w / 2, 70, w - 30, 100, 54, chalk);
      g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(60, 136); g.quadraticCurveTo(w / 2, 146, w - 60, 134); g.stroke();
      g.fillStyle = '#fbfbf2'; fitText(g, this.round.job, w / 2, h / 2 + 70, w - 30, h - 190, 58, chalk, 1.32);
    });
    this.boardMat.needsUpdate = true;
  }

  // ── Jobs ──────────────────────────────────────────────────────────────────
  _key(r) { return `garden-${r.ch}`; }
  _cleared(r) { return !!window.Progress?.isKnowledgeCheckPassed?.(this.ctx.progress(), this._key(r)); }
  _chapter(r) { return (window.CURRICULUM || []).find((c) => c.id === r.ch); }
  // In the order of the list: 3 at the start, one more per chapter passed.
  _passed() { return (window.CURRICULUM || []).filter((c) => this.ctx.chapterPassed(c)).length; }
  _needs(r) { return Math.max(0, ROUNDS.indexOf(r) + 1 - OPEN_AT_START - this._passed()); }   // chapters still to pass
  _open(r) { return !this._needs(r) || this._cleared(r); }
  _opensAfter(r) { const n = this._needs(r); return `opens when you have passed ${n === 1 ? 'one more chapter' : `${n} more chapters`}`; }
  _firstJob() { return ROUNDS.find((r) => this._open(r) && !this._cleared(r)) || ROUNDS[0]; }
  setRound(r) { this.round = r; this._layout(); this._drawBoard(); this._setStage(); this.mode = 'build'; this._paint(); }
  _setStage() { if (!this.stage || !this.loaded) return; this.stage.reset(); this._home(); if (this.round.set) this.stage.run(this.round.set, { fast: true }); }

  // Stones: one row per question, in a new order every time.
  _layout() {
    const rows = this.round.rows;
    this.picks = rows.map(() => -1); this.keyed.clear(); this.viewRow = 0; this.onCell = '';
    this.order = rows.map((row) => { const o = [0, ...row.wrong.map((_, i) => i + 1)]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; });
    if (this.stones) { this.root.remove(this.stones); this.stones.traverse((o) => { o.geometry?.dispose(); if (o.material?.map) { o.material.map.dispose(); o.material.dispose(); } }); }
    this.stones = new THREE.Group(); this.root.add(this.stones);
    const b = new Brush(this.round.ch.length + rows.length * 9), CW = 512, CH = 340, cols = 3, R = b.r;
    const tex = canvasTexture(CW * cols, CH * rows.length, (g) => {
      rows.forEach((row, ri) => this.order[ri].forEach((o, ci) => {
        const x = ci * CW, y = ri * CH; g.fillStyle = '#e3d8bd'; g.fillRect(x, y, CW, CH);
        for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '120,104,74' : '255,250,235'},${R() * 0.12})`; g.beginPath(); g.ellipse(x + R() * CW, y + R() * CH, 6 + R() * 34, 4 + R() * 18, R() * 3, 0, 7); g.fill(); }
        g.save(); g.beginPath(); g.rect(x, y, CW, CH); g.clip(); g.fillStyle = '#3a2a1a'; g.textAlign = 'center'; g.textBaseline = 'middle';
        fitText(g, this._text(ri, o), x + CW / 2, y + CH / 2, CW - 70, CH - 60, 74, serif, 1.12); g.restore();
      }));
    });
    const top = new THREE.BufferGeometry(), pos = [], uv = [], nor = [], col = [], idx = [];
    rows.forEach((row, ri) => this.order[ri].forEach((o, ci) => {
      const s = stoneAt(ri, ci, this.order[ri].length), w = STONES.w / 2, d = STONES.d / 2, sh = this._slab(w, d, R);
      const g = new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.025, bevelSegments: 2, curveSegments: 3 });
      b.add(g, 0xc9bc9d, s.x, 0.005, s.z, { rx: -Math.PI / 2 });
      const f = new THREE.ShapeGeometry(sh, 3), P = f.attributes.position, base = pos.length / 3;
      for (let i = 0; i < P.count; i++) { const px = P.getX(i), py = P.getY(i); pos.push(s.x + px, 0.108, s.z - py); nor.push(0, 1, 0); col.push(1, 1, 1); uv.push((ci + 0.5 - px / (w * 2)) / cols, 1 - (ri + 0.5 + py / (d * 2)) / rows.length); }
      for (let i = 0; i < f.index.count; i++) idx.push(base + f.index.getX(i));
      this.cells ||= {}; this.cells[`${ri}:${ci}`] = [base, P.count]; f.dispose();
    }));
    top.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); top.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); top.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); top.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); top.setIndex(idx);
    const mat = new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: 0.95 }); mat.color.setScalar(SUN * 0.95);
    const face = this.stoneTop = new THREE.Mesh(top, mat); face.receiveShadow = true; this.stones.add(new THREE.Mesh(b.geometry(), this.paint), face);
    this._tint();
  }
  _slab(w, d, R) {   // an uneven, rounded stone
    const s = new THREE.Shape(), n = 12, pts = [];
    for (let i = 0; i < n; i++) { const t = (i / n) * 6.283 + 0.26, c = Math.cos(t), q = Math.sin(t), k = Math.pow(Math.pow(Math.abs(c), 5) + Math.pow(Math.abs(q), 5), -0.2) * (0.94 + R() * 0.06); pts.push(new THREE.Vector2(c * k * w, q * k * d)); }
    s.setFromPoints(new THREE.SplineCurve([...pts, pts[0]]).getPoints(40)); return s;
  }
  _tint() {   // chosen stones gold, the row being chosen bright, the others darker
    this._tinted = this.viewRow;
    const C = this.stoneTop.geometry.attributes.color;
    this.order.forEach((o, ri) => o.forEach((_, ci) => { const [a, n] = this.cells[`${ri}:${ci}`], p = this.picks[ri], now = ri === this.viewRow, [r, g, b] = p === ci ? (now ? [1.0, 0.82, 0.3] : [0.9, 0.76, 0.36]) : now ? [1, 1, 1] : p >= 0 ? [0.62, 0.62, 0.62] : [0.78, 0.78, 0.78]; for (let i = a; i < a + n; i++) C.setXYZ(i, r, g, b); }));
    C.needsUpdate = true;
  }
  _text(ri, o) { const row = this.round.rows[ri]; return o === 0 ? row.right : row.wrong[o - 1][0]; }
  _picked(ri) { return this.picks[ri] < 0 ? null : this.order[ri][this.picks[ri]]; }
  complete() { return this.picks.every((p) => p >= 0); }

  // A key or tap acts on the marked row (viewRow), then the mark moves on: to the
  // next empty row, or down one when none is empty. Walking marks the row under
  // your feet. A row chosen by key only changes when you stand still on a stone,
  // so the walk to the bell keeps the sentence.
  pick(ri, ci, by) {
    if (this.mode !== 'build' || ci >= this.order[ri].length) return;
    this.editing = false;
    if (by === 'foot') this.keyed.delete(ri); else { this.keyed.add(ri); this.stood = -1; }
    if (this.picks[ri] !== ci) { this.picks[ri] = ci; this._tint(); sound('pick'); const s = stoneAt(ri, ci, this.order[ri].length); this.stage?.spray(s.x, 0.15, s.z, 7, 0xffd98a, { up: 1.4, out: 1.2, size: 0.02, life: 0.5 }); }
    if (by !== 'foot') { const n = this.picks.findIndex((p) => p < 0); this.viewRow = n >= 0 ? n : Math.min(ri + 1, this.picks.length - 1); }
    this._paint();
    announceGuide(this.complete() ? `Sprout will hear: ${this.sentence()} Now ring the bell.` : this.sentence());
  }
  sentence() { return this.round.rows.map((_, i) => (this._picked(i) == null ? '…' : this._text(i, this._picked(i)))).join(' '); }

  // ── Ringing the bell ──────────────────────────────────────────────────────
  async ring() {
    if (this.busy || this.mode === 'act') return;
    if (this.mode !== 'build') { this.mode = 'build'; this._paint(); return; }
    this.swing = 1; sound('bell');
    if (!this.loaded) { this.ctx.toast('Sprout is still waking up. Try again in a moment.'); return; }
    if (!this.complete()) { this.viewRow = this.picks.findIndex((p) => p < 0); this.note = 'The instruction is not complete. Choose the missing part, then ring.'; this.walk = false; this._paint(); this.ctx.toast('Sprout is waiting for the whole instruction. Choose every part, then ring the bell.'); return; }
    this.busy = true; this.mode = 'act'; this.held = false; this.ctx.setLocked(true); this._paint();
    const R = this.round, bad = R.rows.map((_, i) => this._picked(i)).map((o, i) => (o ? i : -1)).filter((i) => i >= 0);
    const wrong = bad.length ? R.rows[bad[0]].wrong[this._picked(bad[0]) - 1] : null;
    this.camFrom = null;
    await new Promise((r) => setTimeout(r, reducedMotion() ? 50 : 700));
    if (this.gone) return;
    this.stage.setMood('open');
    const script = wrong ? wrong[1] : `${R.right}|eyes:happy|hop`;
    await this.stage.run(script);
    if (this.gone) return;
    let first = false;
    if (!wrong) { sound('right'); first = await this._reward(R); }
    if (this.gone) return;
    await new Promise((r) => setTimeout(r, 350));
    this.result = { wrong, row: bad[0], more: bad.length > 1, first };
    this.mode = 'result'; this.busy = false; this._paint();
    announceGuide(wrong ? wrong[2] : R.lesson);
  }
  async _reward(R) {
    const Pr = window.Progress;
    if (this._cleared(R)) return false;
    try { const p = Pr.addBonusXP(Pr.recordKnowledgeCheck(window.App.progress, this._key(R), true, false), PP); const q = window.Achievements?.sweep ? window.Achievements.sweep(p) : p; window.App.progress = q; Pr.save(q); window.App.refreshSidebar?.(); } catch (e) { console.warn('[garden] save failed', e); }
    const w = REWARDS[R.ch]; if (!w) return true;
    const b = new Brush(51); w.build(b);
    const g = new THREE.Group(), m = new THREE.Mesh(b.geometry(), this.paint); m.position.set(-w.at[0], 0, -w.at[1]); g.position.set(w.at[0], 0, w.at[1]); g.add(m); g.scale.setScalar(0.01); this.root.add(g);
    if (w.solid) this.ctx.addCollider(this._solid(w));
    this.stage.hush(); this.lookAt = new THREE.Vector3(w.at[0], 0.7, w.at[1]); sound('good');
    await new Promise((r) => { this.growing = { g, t: 0, done: r, at: w.at }; });
    await new Promise((r) => setTimeout(r, 1300));   // the camera stays on the new plant until the result is closed
    return true;
  }
  _solid(w) { const [x, z] = w.at, [a, d] = w.solid; return { minX: x - a / 2, maxX: x + a / 2, minZ: z - d / 2, maxZ: z + d / 2, floor: 1 }; }
  syncExtras() { this.extras?.sync(); }
  colliders() { return [...gardenColliders(), ...(this.extras?.colliders() || []), ...ROUNDS.filter((r) => REWARDS[r.ch]?.solid && this._cleared(r)).map((r) => this._solid(REWARDS[r.ch]))]; }

  _leaveResult(what) {
    const res = this.result; this.result = null; this.mode = what === 'list' ? 'list' : 'build'; if (what === 'stay') this.walk = true;
    // On a touch screen the next panel holds the player too: no moment of freedom in between, the camera would jump.
    if (inputMode() === 'touch' && !this.walk) this.held = true; else this.ctx.setLocked(false);
    this.note = ''; this.lookAt = null; this.editing = false;
    this._setStage();
    if (what === 'next') { this.setRound(this._firstJob()); return; }
    if (what === 'again' && res?.wrong) { this.picks[res.row] = -1; this.keyed.delete(res.row); this.viewRow = res.row; this.onCell = this._cell(); this._tint(); }
    else { this._layout(); this.onCell = this._cell(); }
    this._paint();
  }

  // ── The panel ─────────────────────────────────────────────────────────────
  _mountPanel() {
    if (!document.getElementById('ccq-garden-css')) { const s = document.createElement('style'); s.id = 'ccq-garden-css'; s.textContent = CSS; document.head.appendChild(s); }
    this.panel = document.createElement('section'); this.panel.className = 'gd-panel'; this.panel.hidden = true; this.panel.setAttribute('aria-label', 'The Prompt Garden');
    this.ctx.view.appendChild(this.panel);
    this.panel.addEventListener('click', (e) => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      const [a, v] = b.dataset.a.split('='); if (e.detail) b.blur();
      if (a === 'pick') this.pick(this.viewRow, +v, 'tap');
      else if (a === 'row') { this.viewRow = +v; this.editing = true; this._paint(); }
      else if (a === 'how') { this.mode = 'intro'; this._paint(); }
      else if (a === 'start') this._introDone();
      else if (a === 'walk') { this.walk = true; this._hold(false); this._paint(); }
      else if (a === 'open') { this.walk = false; this._paint(); }
      else if (a === 'ring') this.ring();
      else if (a === 'skip') this.stage?.skip();
      else if (a === 'list') { this.note = ''; if (this.mode === 'result') this._leaveResult('list'); else { this.mode = 'list'; this._paint(); } }
      else if (a === 'close') { this.mode = 'build'; this.note = ''; this._paint(); }
      else if (a === 'job') this.choose(ROUNDS[+v]);
      else this._leaveResult(a);
    });
    this.onKey = (e) => {
      if (this.panel.hidden || typingIn(e.target) || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.modal-overlay')) return;
      if (this.mode === 'result' && !e.repeat && (e.key === 'Escape' || e.key === 'e' || e.key === 'E')) { e.preventDefault(); e.stopPropagation(); this._leaveResult(this.result.wrong ? 'again' : 'stay'); return; }
      if (this.mode === 'act' && !e.repeat && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this.stage?.skip(); return; }
      if (this.mode === 'intro' && !e.repeat && ['Escape', 'e', 'E'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); this._introDone(); return; }
      if (this.mode === 'list' && e.key === 'Escape') { e.stopPropagation(); this.mode = 'build'; this._paint(); return; }
      if (this.mode === 'build' && !this.ctx.locked() && /^[1-3]$/.test(e.key)) { e.preventDefault(); this.pick(this.viewRow, +e.key - 1, 'key'); }
    };
    window.addEventListener('keydown', this.onKey, true);
  }
  _introDone() { this.mode = 'build'; if (!this.state.how) { this.state.how = 1; this._saveState(); } this._paint(); }
  choose(r) {
    if (!this._open(r)) { this.note = `“${r.name}” ${this._opensAfter(r)}.`; this._paint(); announceGuide(this.note); sound('pop'); return; }
    this.note = ''; this.setRound(r); this.panel.scrollTop = 0;
  }
  _paint() {
    if (!this.panel) return;
    if (this._tinted !== this.viewRow) this._tint();
    const R = this.round, P = this.panel, touch = inputMode() === 'touch', mini = touch && this.walk && this.mode === 'build';
    P.className = `gd-panel ${mini ? 'mini' : this.mode}`;
    const left = ROUNDS.filter((r) => this._open(r) && !this._cleared(r) && r !== R).length;
    const tools = `<div class="gd-tools"><button type="button" class="gd-icon q" data-a="how" aria-label="How this works" title="How this works"></button><button type="button" class="gd-icon" data-a="list">All jobs</button>${touch ? '<button type="button" class="gd-icon x" data-a="walk" aria-label="Close and walk around" title="Close and walk around">×</button>' : ''}</div>`;
    if (mini) {
      P.innerHTML = '<button type="button" class="gd-btn" data-a="open">Open the garden job</button>';
    } else if (this.mode === 'intro') {
      P.innerHTML = `<h3>What is the Prompt Garden?</h3>
        <p>A place to practise prompts: the instructions you type to Claude. Sprout, the garden robot, does exactly what your words say. So you can see what a vague instruction does, and what a clear one does.</p>
        <ol class="gd-steps"><li><b>Read</b> what the garden needs.</li><li><b>Build one instruction</b> from ${R.rows.length === 3 ? 'three' : 'a few'} parts. Pick the best wording for each.</li><li><b>Ring the bell.</b> That sends it to Sprout. Watch what happens. You can try again as often as you like.</li></ol>
        <p>Do a job right and a new plant grows here for good. You also get ${PP} PP (points) the first time.</p>
        <div class="gd-actions"><button type="button" class="gd-btn" data-a="start">${this.state.how ? 'Back to the job' : 'Start'}</button></div>`;
      if (!touch) setTimeout(() => this.panel?.querySelector('.gd-btn')?.focus({ preventScroll: true }), 30);
    } else if (this.mode === 'build') {
      const ri = this.viewRow, row = R.rows[ri], full = this.complete(), n = R.rows.length;
      const part = (i) => (this._picked(i) == null ? null : esc(this._text(i, this._picked(i))));
      const note = this.note ? `<p class="gd-note" role="status">${esc(this.note)}</p>` : '';
      const head = `<div class="gd-head"><h3>${esc(R.name)}</h3>${tools}</div><p class="gd-job">${esc(R.job)}</p>`;
      const ask = `<p class="gd-ask">Part ${ri + 1} of ${n}: ${esc(row.ask)}${this.picks.every((p) => p < 0) ? ` <span class="gd-how">${touch ? 'Tap one.' : 'Press 1, 2 or 3, or walk onto a stone. Each row of stones is one part.'}</span>` : ''}</p>
        <div class="gd-opts" style="--n:${this.order[ri].length}">${this.order[ri].map((o, ci) => `<button type="button" class="gd-opt" data-a="pick=${ci}" aria-pressed="${this.picks[ri] === ci}">${touch ? '' : `<b>${ci + 1}</b>`}<span>${esc(cap(this._text(ri, o)))}</span></button>`).join('')}</div>`;
      if (touch && full && !this.editing) {   // everything chosen: read it once more, then ring
        P.innerHTML = `${head}<p class="gd-ask">Your instruction to Sprout:</p>
          <div class="gd-parts" role="group" aria-label="Tap a part to change it">${R.rows.map((q, i) => `<button type="button" class="gd-row" data-a="row=${i}"><small>${esc(q.tag)}</small><span>${part(i)}</span><i>change</i></button>`).join('')}</div>
          <button type="button" class="gd-btn gd-go" data-a="ring">Ring the bell: send it to Sprout</button>`;
      } else if (touch) {
        P.innerHTML = `${head}${note}${ask}<div class="gd-chips" role="group" aria-label="Your instruction so far">${R.rows.map((q, i) => `<button type="button" class="gd-row${part(i) == null ? ' empty' : ''}" data-a="row=${i}" aria-current="${i === ri}"><small>${i + 1}. ${esc(q.tag)}</small><span>${part(i) ?? (i === ri ? 'choosing' : 'to choose')}</span></button>`).join('')}</div>`;
      } else {
        P.innerHTML = `${head}${ask}
        <div class="gd-foot"><div class="gd-rows" role="group" aria-label="Your instruction to Sprout. Click a part to change it.">${note || '<small class="gd-cap" style="flex:1 0 100%">Your instruction to Sprout (click a part to change it):</small>'}${R.rows.map((q, i) => `<button type="button" class="gd-row${part(i) == null ? ' empty' : ''}" data-a="row=${i}" title="${esc(q.ask)}" aria-current="${i === ri}"><small>${i + 1}. ${esc(q.tag)}</small>${part(i) ?? 'not chosen yet'}</button>`).join('')}</div>
        <button type="button" class="gd-btn" data-a="ring" aria-disabled="${!full}">Ring the bell</button></div>`;
      }
      this.note = '';
    } else if (this.mode === 'act') {
      P.innerHTML = `<div class="gd-bar"><div class="gd-line">“${esc(this.sentence())}”</div><button type="button" class="gd-btn second" data-a="skip">Skip</button></div>`;
    } else if (this.mode === 'result') {
      const { wrong, row, more, first } = this.result;
      P.innerHTML = wrong
        ? `<h3>Not quite: Sprout did what you said</h3><p>You said: “${esc(wrong[0].replace(/[,.]$/, ''))}”.</p><p class="gd-why">${esc(wrong[2])}</p>${more ? `<p>Another part needs a second look too.</p>` : ''}<div class="gd-actions"><button type="button" class="gd-btn" data-a="again">Change this part and try again</button><button type="button" class="gd-btn second" data-a="list">Other jobs</button></div>`
        : `<h3>${first ? `Well said! Planted for good: ${esc(R.plant)}` : 'Well said! Sprout did just that'}</h3><div class="gd-why"><small class="gd-cap">For your own work with Claude</small>${esc(R.lesson)}</div>${first ? `<p><b>+${PP} PP</b> (points). You can play a job again, but it only gives points once.</p>` : ''}<div class="gd-actions">${left ? '<button type="button" class="gd-btn" data-a="next">Next job</button>' : ''}<button type="button" class="gd-btn ${left ? 'second' : ''}" data-a="stay">${touch ? 'Walk around' : 'Stay in the garden'}</button><button type="button" class="gd-btn second" data-a="list">All jobs</button></div>${left ? '' : `<p>${ROUNDS.every((r) => this._cleared(r)) ? 'Every job is done. The garden is complete.' : 'The next job opens when you pass another chapter.'}</p>`}`;
      if (!touch) setTimeout(() => this.panel?.querySelector('.gd-btn')?.focus({ preventScroll: true }), 30);
    } else {
      P.innerHTML = `<div class="gd-head"><h3>Garden jobs</h3><button type="button" class="gd-icon" data-a="close">Back to the job</button></div>${this.note ? `<p class="gd-note" role="status">${esc(this.note)}</p>` : `<p class="gd-how">${ROUNDS.filter((r) => this._cleared(r)).length} of ${ROUNDS.length} done. Each one is a small lesson in giving instructions.</p>`}
        <ul class="gd-list">${ROUNDS.map((r, i) => { const open = this._open(r), done = this._cleared(r); return `<li><button type="button" class="${open ? '' : 'locked'}" data-a="job=${i}"><b>${esc(r.name)}</b><small>${done ? `Done. Planted: ${esc(r.plant)}` : open ? 'Ready to play' : cap(this._opensAfter(r))}</small></button></li>`; }).join('')}</ul>`;
    }
    this._height();
  }
  _height() { const v = this.ctx.view; v.style.setProperty('--gd-h', `${this.panel.offsetHeight || 190}px`); v.classList.toggle('gd-act', this.mode === 'act' || this.mode === 'result'); }
  _side() { const P = this.panel, v = this.ctx.view; return !!P && !P.hidden && !P.classList.contains('mini') && P.offsetTop < 20 && P.offsetLeft > v.clientWidth * 0.4; }
  // Hold the player still while the panel is the thing to use. Only what this set is taken off again.
  _hold(on) {
    const was = this.held;
    if (on) { if (!this.held) { this.held = true; this.camFrom = null; } if (!this.ctx.locked()) this.ctx.setLocked(true); }
    else if (this.held) { this.held = false; this.ctx.setLocked(false); }
    if (!was !== !this.held && !this.stage.running) this._home();
    this.ctx.view.classList.toggle('gd-hold', !!this.held);
  }

  // ── Things to press E on (after play.js cleared the list) ──────────────────
  registerInteractables() {
    const at = (x, z) => { const g = new THREE.Group(); g.position.set(x, 0, z); this.root.add(g); return g; };
    const on = () => this.mode === 'build' && !this.busy;
    registerInteractable({ mesh: at(BELL.x, BELL.z), kind: 'bell', position: [BELL.x, BELL.z - 0.4], radius: 2.4, glowSize: 1.2, parent: this.root, onInteract: () => this.ring(), getPromptText: () => (on() ? (this.complete() ? 'Press E to ring the bell' : 'Press E for the bell') : '') });
    registerInteractable({ mesh: at(BOARD.x, BOARD.z), kind: 'garden-board', position: [BOARD.x, BOARD.z], radius: 1.9, glowSize: 1.6, parent: this.root, onInteract: () => { this.mode = 'list'; this.walk = false; this._paint(); }, getPromptText: () => (on() ? 'Press E to choose a garden job' : '') });
    const lines = ['Hello. I am Sprout. I do what the words say.', 'Not more than the words. Not less.', 'Please do not ask me to “be nice to the pond”. We had a pond.'];
    let n = 0;
    registerInteractable({ mesh: at(...HOME), kind: 'sprout', position: HOME, radius: 1.5, glowSize: 0.9, parent: this.root, onInteract: () => { if (this.loaded && !this.stage.running) this.stage.run(`eyes:happy|hop|say:${lines[n++ % lines.length]}|eyes:open`).then(() => this.stage?.hush()); }, getPromptText: () => (on() && this.loaded ? 'Press E to greet Sprout' : '') });
  }

  // ── Every frame ───────────────────────────────────────────────────────────
  _cell() {
    const p = this.ctx.player()?.position; if (!p || p.y > 0.35) return '';
    for (let r = 0; r < this.order.length; r++) for (let c = 0; c < this.order[r].length; c++) { const s = stoneAt(r, c, this.order[r].length); if (Math.abs(p.x - s.x) < STONES.w / 2 && Math.abs(p.z - s.z) < STONES.d / 2) return `${r}:${c}`; }
    return '';
  }
  update(dt) {
    const { ctx } = this, player = ctx.player(); if (!player || this.gone) return;
    this.t += dt; this._shift(dt);
    if (ctx.floor() !== 1) { if (this.panel && !this.panel.hidden) this._show(false); return; }
    const p = player.position, dist = Math.hypot(p.x, Math.max(0, 11 - p.z));
    if (this.t > 0.6) this._grown ||= this._begin();
    if (this.ready && (dist < 7.5 || p.z > 11)) this._models ||= this._load().catch((e) => console.warn('[garden]', e));
    if (this.loaded) this.extras.wearHat(this.stage?.sprout);
    this._newJobMessage();
    const outside = p.z > 10.6 && p.x > -11;
    if (this.swing > 0 || this._bellMoving) { this.swing = Math.max(0, (this.swing || 0) - dt * 0.55); this._bellMoving = this.swing > 0; this.bell.rotation.z = Math.sin(this.t * 11) * 0.5 * this.swing; }
    const acting = this.mode === 'act' || this.mode === 'result';
    if (this.stage && (outside || acting || p.z > 5)) this.stage.update(dt, this.loaded && !acting && !this.stage.running);
    if (this.growing) { const G = this.growing; G.t += dt; const k = Math.min(1, G.t / 1.1); G.g.scale.setScalar(Math.max(0.01, 1 + 1.7 * Math.pow(k - 1, 3) + 0.7 * Math.pow(k - 1, 2))); if (G.t % 0.12 < dt) this.stage.spray(G.at[0], 0.5, G.at[1], 6, 0xffd34d, { up: 2.6, out: 1.4, size: 0.026, life: 0.9 }); if (k >= 1) { this.growing = null; G.done(); } }
    if (acting) { this._camera(dt); return; }
    const inArea = p.x > PLAY_AREA.x0 && p.x < PLAY_AREA.x1 && p.z > PLAY_AREA.z0 && p.z < PLAY_AREA.z1;
    if (!inArea && this.mode === 'list') this.mode = 'build';
    if (p.z < 11) this.walk = false;   // back inside: the next visit opens the job again
    if (!ctx.locked()) this._throughDoor(p);
    const other = ctx.locked() && !this.held;   // a dialogue or a page has the player
    this._show(inArea && !other && !!this.panel);
    const touch = inputMode() === 'touch'; if (this._wasTouch !== touch) { this._wasTouch = touch; if (this.panel && !this.panel.hidden) this._paint(); }
    this._hold(inArea && !other && !!this.panel && this.loaded && (this.mode === 'intro' || (touch && !this.walk)));
    if (this.held) { this._camera(dt); return; }
    if (!inArea || other) return;
    const cell = this._cell();
    if (cell !== this.onCell) {
      this.onCell = cell;
      this.stood = 0;
      if (cell) { const [r, c] = cell.split(':').map(Number); this.viewRow = r; if (this.keyed.has(r)) this._paint(); else this.pick(r, c, 'foot'); }
    } else if (cell && this.stood >= 0 && (this.stood += dt) > 0.8) {
      this.stood = -1; const [r, c] = cell.split(':').map(Number); if (this.keyed.has(r)) { this.viewRow = r; this.pick(r, c, 'foot'); }
    }
  }
  // Walking out, the camera would stay in the lobby and stare at the wall above
  // the door. It goes through the opening with the player instead, just under the
  // lintel, looks ahead into the garden, and rises to its usual height.
  _throughDoor(p) {
    const cam = this.ctx.camera(), q = p.z - 11;
    if (q <= 0 || q > 7.5 || cam.position.z > 11.75 || cam.position.z > p.z - 0.2 || Math.abs(cam.position.x) > 1.7 || Math.abs(p.x) > 3) return;
    const at = (v, a, b) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
    const w = at(q, 0, 1.6), rise = at(q, 2, 5.4), ahead = 2.6 * w * (1 - at(q, 4, 7.5));
    cam.position.z = Math.max(cam.position.z, 5 + (11.62 - 5) * w);
    const y = cam.position.y; cam.position.y = Math.min(y, y + (2.4 - y) * at(q, 0, 0.7) * (1 - rise));
    cam.lookAt(p.x, 1, p.z + ahead);
  }
  // The picture moves up while the panel is open, so the panel never covers the
  // player. Same camera, only another part of its image.
  _shift(dt) {
    const cam = this.ctx.camera(), v = this.ctx.view, w = v.clientWidth, h = v.clientHeight, P = this.panel;
    let to = 0, tx = 0; const side = this._side();
    if (side !== !!this._wasSide) { this._wasSide = side; v.classList.toggle('gd-side', side); }
    if (P && !P.hidden && h && !P.classList.contains('mini')) { if (side) tx = (w - P.offsetLeft) / 2; else to = Math.min(h * 0.34, 0.45 * (h - P.offsetTop)); }
    const s = this._sh = (this._sh || 0) + (to - (this._sh || 0)) * (reducedMotion() ? 1 : 1 - Math.exp(-dt * 5));
    const sx = this._sx = (this._sx || 0) + (tx - (this._sx || 0)) * (reducedMotion() ? 1 : 1 - Math.exp(-dt * 5));
    if (this.stage) this.stage.clear = sx * 2;   // the bubble stays beside the sheet
    if (s < 0.5 && !to && sx < 0.5 && !tx) { if (cam.view?.enabled) cam.clearViewOffset(); this._sh = this._sx = 0; return; }
    if (Math.abs((this._shown ?? -9) - s) < 0.3 && Math.abs((this._shownX ?? -9) - sx) < 0.3 && cam.view?.enabled && cam.view.fullWidth === w && cam.view.fullHeight === h) return;
    this._shown = s; this._shownX = sx; cam.setViewOffset(w, h, Math.round(sx), Math.round(s), w, h);
  }
  _show(on) {
    if (!this.panel || this.panel.hidden === !on) return;
    this.panel.hidden = !on; this.ctx.view.classList.toggle('gd-open', on);
    if (on) { if (!this.ctx.locked()) this.mode = !this.state.how ? 'intro' : this.mode === 'list' ? 'list' : 'build'; this._paint(); announceGuide(this.mode === 'intro' ? this.panel.innerText : `Garden job: ${this.round.name}. ${this.round.job}`); }
  }
  _camera(dt) {
    const cam = this.ctx.camera(), f = this.stage.focus, narrow = cam.aspect < 0.8, mid = cam.aspect < 1.3;
    const pull = narrow ? 0.85 : mid ? 0.7 : 0.42, look = this._look ||= new THREE.Vector3(), at = this._at ||= new THREE.Vector3(), L = this.lookAt;
    const fx = L ? L.x : f.x, fz = L ? L.z : f.z, near = fz < 25;
    at.set(fx * pull, narrow ? 5.2 : 4.9, Math.max(18.4, Math.min(21.6, fz - (narrow ? 8 : 7.4)))); look.set(fx * (narrow ? 0.95 : 0.72), narrow ? 0.4 : 0.75, near ? 25 : 27 + (fz - 27) * 0.6);
    if (fz < 20) { at.set(fx * 0.45, 3.9, fz + 8.2); look.set(fx * 0.8, 0.8, fz); }   // plants by the house: look back at it
    if (this.held) this._overview(at, look, narrow);
    // To the house front and back the view turns round: cut, don't swing over the player's head.
    const cut = look.z < at.z; if (cut !== !!this._cut) { this._cut = cut; if (this.camFrom) { cam.position.copy(at); this._lookNow.copy(look); } }
    if (!this.camFrom) { this.camFrom = true; this._lookNow = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion).multiplyScalar(7).add(cam.position); if (reducedMotion() || (this._lookNow.z < cam.position.z) !== (look.z < at.z)) { cam.position.copy(at); this._lookNow.copy(look); } }
    if (reducedMotion()) { cam.position.copy(at); this._lookNow.copy(look); } else { const k = 1 - Math.exp(-dt * 2.6); cam.position.lerp(at, k); this._lookNow.lerp(look, k); }
    cam.lookAt(this._lookNow);
  }
  // While the instruction is being built: the beds this job is about, Sprout, the
  // stones that light up. A tall picture is narrow, so it leans to the job's bed.
  _overview(at, look, narrow) {
    const id = this._bed();
    if (narrow) { const c = id === 'roses' ? 4.2 : id === 'herbs' ? -4.2 : -0.8; at.set(c * 0.75, 7, 16.4); look.set(c, 0.2, 27); } else { at.set(0, 5.8, 16.6); look.set(0, 0.2, 26.6); }
  }
  _bed() { return /(?:go|water|look):(roses|tulips|herbs)/.exec(this.round.right)?.[1]; }
  // Sprout waits by the herbs. A tall picture of the rose bed would miss it, so there it waits beside the roses.
  _home() { if (this.held && this.ctx.camera().aspect < 0.8 && this._bed() === 'roses') this.stage.home(2.75, 27); else this.stage.home(); }
  // One line in the lobby when a job has opened since the last one.
  _newJobMessage() {
    if (this.t < (this._nextLook ?? 9)) return; this._nextLook = this.t + 3;
    const { ctx } = this, p = ctx.progress(); if (ctx.locked() || ctx.toastBusy() || !p?.completedLessons?.length) return;
    const n = ROUNDS.filter((r) => this._open(r)).length, seen = this.state.seen || 0;
    if (n <= seen) { if (n < seen) { this.state.seen = n; this._saveState(); } return; }
    this.state.seen = n; this._saveState();
    if (ROUNDS.every((r) => !this._open(r) || this._cleared(r)) || (ctx.floor() === 1 && ctx.player().position.z > 11)) return;
    ctx.toast(seen ? 'A new job is waiting in the Prompt Garden, through the back door of the lobby.' : 'The Prompt Garden is open, through the back door of the lobby. Practise giving clear instructions there: a job takes about a minute.');
  }
  _saveState() { try { localStorage.setItem(LS_KEY, JSON.stringify(this.state)); } catch {} }

  dispose() {
    this.gone = true; this.ctx.camera()?.clearViewOffset?.(); this.stage?.dispose(); this.panel?.remove();
    this.ctx.view?.classList.remove('gd-open', 'gd-act', 'gd-hold', 'gd-side');
    if (this.held) this.ctx.setLocked(false);
    if (this.onKey) window.removeEventListener('keydown', this.onKey, true);
  }
}
