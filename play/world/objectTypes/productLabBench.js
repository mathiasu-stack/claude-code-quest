// productLabBench.js — the capstone "Product Lab" workbench (reception).
//
// A freestanding desk with a glowing holo-emitter. Press E to open the
// Product Lab catalog overlay (play/ui/productLab.js) — but only once
// ch17-test is passed; before that it's a dim, locked prompt. The emitter
// brightens when the Lab unlocks, and a one-shot toast fires the first frame
// it sees the unlock. Modelled on playbookBoard.js (self-adds + self-registers
// its interactable; floor-tagged for single-floor culling).

import * as THREE from 'three';
import { registerInteractable } from '../interactables.js';
import { fuse } from '../signage.js';
import { isLowGraphics } from '../../lighting/quality.js';

// The plan on the table: a drawing of something not built yet. No words on it.
function planTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 192;
  const g = c.getContext('2d');
  g.fillStyle = '#23477c'; g.fillRect(0, 0, 256, 192);
  g.strokeStyle = 'rgba(255,255,255,0.16)'; g.lineWidth = 1;
  for (let i = 16; i < 256; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 192); g.stroke(); }
  for (let i = 16; i < 192; i += 16) { g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); }
  g.strokeStyle = '#eaf2ff'; g.lineWidth = 3; g.strokeRect(8, 8, 240, 176);
  g.strokeRect(30, 34, 82, 58); g.strokeRect(150, 34, 74, 40); g.strokeRect(150, 112, 74, 46);
  g.beginPath(); g.arc(71, 135, 24, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(112, 62); g.lineTo(150, 54); g.moveTo(95, 135); g.lineTo(150, 135); g.moveTo(187, 74); g.lineTo(187, 112); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// What stands still on and under the table. One mesh per material (fuse).
function dress(wood, metal) {
  const root = new THREE.Group(), low = isLowGraphics();
  const std = (color, roughness = 0.6, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const brass = std(0xc9a44c, 0.35, 0.6), paper = std(0xf2ecdc, 0.9), teal = std(0x2b8f88, 0.5), red = std(0xa8432f, 0.6);
  const put = (geo, mat, x, y, z, turn) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (turn) m.rotation.set(...turn); m.receiveShadow = true; root.add(m); return m; };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), rod = (r, h, n = 14, r2 = r) => new THREE.CylinderGeometry(r, r2, h, n);
  // Shelf under the table with a crate and two rolled plans.
  put(box(1.44, 0.04, 0.62), wood, 0, 0.26, 0);
  put(box(0.42, 0.26, 0.4), wood, -0.42, 0.41, 0);
  for (const y of [0.35, 0.47]) put(box(0.435, 0.025, 0.415), brass, -0.42, y, 0);
  put(rod(0.05, 0.6), paper, 0.28, 0.33, -0.08, [0, 0.2, Math.PI / 2]); put(rod(0.05, 0.56), paper, 0.3, 0.33, 0.06, [0, 0.1, Math.PI / 2]);
  // The plan, held down by a brass block; its corner lifts a little on the pencil.
  const plan = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.345).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: planTexture(), roughness: 0.9 }));
  plan.position.set(-0.5, 0.966, 0.14); plan.rotation.y = 0.16; root.add(plan);
  put(box(0.07, 0.05, 0.05), brass, -0.68, 0.988, 0.02, [0, 0.4, 0]);
  put(rod(0.006, 0.2, 6), red, -0.36, 0.973, 0.26, [0, 0.5, Math.PI / 2]);
  // First tries at a product: a block, a wheel, a little house.
  put(box(0.11, 0.11, 0.11), teal, 0.44, 1.015, 0.2, [0, 0.5, 0]);
  put(rod(0.075, 0.035, 18), brass, 0.6, 0.98, 0.1);
  put(box(0.1, 0.09, 0.1), paper, 0.64, 1.005, 0.27, [0, -0.3, 0]); put(new THREE.ConeGeometry(0.09, 0.07, 4), red, 0.64, 1.085, 0.27, [0, Math.PI / 4 - 0.3, 0]);
  // Lamp: a glowing shade, not a light.
  put(rod(0.09, 0.025, 20), metal, -0.62, 0.972, -0.24);
  put(rod(0.012, 0.42, 8), brass, -0.62, 1.18, -0.24);
  put(rod(0.012, 0.26, 8), brass, -0.51, 1.4, -0.22, [0, 0, Math.PI / 2 - 0.2]);
  put(rod(0.045, 0.12, 18, 0.1), metal, -0.39, 1.38, -0.2);
  const bulb = new THREE.Mesh(new THREE.CircleGeometry(0.09, 18).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe3ae }));
  bulb.position.set(-0.39, 1.325, -0.2); root.add(bulb);
  if (!low) {
    // Tools in a rack at the back, and a mug.
    put(box(0.5, 0.07, 0.09), wood, 0.42, 0.995, -0.3);
    [0.24, 0.33, 0.42, 0.51, 0.6].forEach((x, i) => {
      put(rod(0.013, 0.13, 10), i % 2 ? red : teal, x, 1.09, -0.3); put(rod(0.005, 0.08, 6), brass, x, 1.19, -0.3);
    });
    put(rod(0.04, 0.09, 16), paper, 0.2, 1.005, 0.29); put(new THREE.TorusGeometry(0.025, 0.007, 6, 14), paper, 0.245, 1.005, 0.29);
  }
  return fuse(root);
}

export function buildProductLabBench({ scene, position, rotY = 0, floor = 1, isUnlocked, stepLabel, lockedText, onInteract, onFirstUnlock }) {
  const g = new THREE.Group();
  g.position.set(position[0], 0, position[2]);
  g.rotation.y = rotY;
  g.userData.floor = floor;
  scene.add(g);

  // Desk top + legs.
  const deskMat = new THREE.MeshStandardMaterial({ color: 0x7a4d2b, roughness: 0.62 });   // the lobby's walnut
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.8), deskMat);
  top.position.set(0, 0.92, 0); top.castShadow = true; g.add(top);
  const legMat = new THREE.MeshStandardMaterial({ color: 0x1a2030, roughness: 0.5, metalness: 0.5 });
  const legGeo = new THREE.BoxGeometry(0.08, 0.92, 0.08);
  for (const [x, z] of [[-0.72, -0.34], [0.72, -0.34], [-0.72, 0.34], [0.72, 0.34]]) {
    const leg = new THREE.Mesh(legGeo, legMat); leg.position.set(x, 0.46, z); g.add(leg);
  }

  const rail = new THREE.Mesh(new THREE.BoxGeometry(1.61, 0.018, 0.81), new THREE.MeshStandardMaterial({ color: 0xc9a44c, roughness: 0.35, metalness: 0.6 }));
  rail.position.y = 0.885; g.add(rail);
  g.add(dress(deskMat, legMat));

  // Holo emitter base on the desk.
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x11151d, emissive: 0x2bd1c4, emissiveIntensity: 0.4, roughness: 0.3, metalness: 0.6,
  });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.05, 24), baseMat);
  base.position.set(0, 0.99, 0); g.add(base);

  // Floating "product" hologram — a rotating polyhedron + a halo ring.
  const holoMat = new THREE.MeshStandardMaterial({
    color: 0x8ef7ec, emissive: 0x2bd1c4, emissiveIntensity: 0.9,
    transparent: true, opacity: 0.85, roughness: 0.2,
  });
  const holo = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), holoMat);
  holo.position.set(0, 1.42, 0); g.add(holo);
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x2bd1c4, emissive: 0x2bd1c4, emissiveIntensity: 0.7, transparent: true, opacity: 0.7,
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.012, 8, 40), ringMat);
  ring.position.set(0, 1.42, 0); ring.rotation.x = Math.PI / 2; g.add(ring);

  const it = registerInteractable({
    mesh: g,
    kind: 'Product Lab',
    position: [position[0], position[2]],
    radius: 2.4,   // measured from the middle of the desk; 1.8 left ~1 m of reach
    isGoal: () => !!(stepLabel && stepLabel()),
    glowSize: 2.4,
    glowColor: 0x2bd1c4,
    parent: scene,
    getPromptText: () => ((isUnlocked && isUnlocked())
      ? 'Press E to open the Product Lab'
      : (stepLabel && stepLabel()) ? `Press E: ${stepLabel()}`
      : lockedText ? lockedText() : 'Press E: Product Lab (for the final chapter)'),
    onInteract: () => { if (onInteract) onInteract(); },
  });
  if (it?.glow) it.glow.userData.floor = floor;

  let _t = 0;
  let _firedUnlock = false;
  return {
    group: g,
    update(dt) {
      _t += dt;
      holo.rotation.y += dt * 0.8;
      holo.rotation.x += dt * 0.3;
      holo.position.y = 1.42 + Math.sin(_t * 1.6) * 0.04;
      ring.rotation.z += dt * 0.5;
      const unlocked = !!(isUnlocked && isUnlocked());
      const tgt = unlocked ? 1.1 : 0.18;
      holoMat.emissiveIntensity += (tgt - holoMat.emissiveIntensity) * (1 - Math.exp(-dt * 3));
      baseMat.emissiveIntensity = unlocked ? (0.5 + Math.sin(_t * 2.2) * 0.2) : 0.12;
      if (unlocked && !_firedUnlock) {
        _firedUnlock = true;
        if (onFirstUnlock) { try { onFirstUnlock(); } catch {} }
      }
    },
  };
}
