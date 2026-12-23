// playbookBoard.js — the capstone "Your Own Playbook" board.
//
// A wall-mounted board with one slot per chapter (4×4 = 16). Each slot lights
// gold ONLY when the chapter's real file was pasted and recognised in the
// hands-on test (hasPiece, Progress.hasPlaybookPiece) — a chapter pass alone
// doesn't light it (owner, 2026-12-22). Never self-reported. Press E to inspect the
// pack inventory (done / locked). Modelled on dispatchBoard.js.

import * as THREE from 'three';
import { registerInteractable } from '../interactables.js';

function slotLabelTexture(text, lit) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 144;
  const x = c.getContext('2d');
  x.scale(2, 2);
  x.fillStyle = lit ? '#1c2a14' : '#10141c';
  x.fillRect(0, 0, 128, 72);
  x.fillStyle = lit ? '#ffe39a' : '#c3ccd8';
  x.font = '700 19px system-ui, sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  // wrap to 2 lines on space
  const parts = String(text).split(' ');
  if (parts.length > 1) {
    x.fillText(parts[0], 64, 26);
    x.fillText(parts.slice(1).join(' '), 64, 48);
  } else {
    x.fillText(text, 64, 36);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function headerTexture() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 90;
  const x = c.getContext('2d');
  x.fillStyle = '#e0b95a'; x.fillRect(0, 0, 1024, 90);
  x.fillStyle = '#14161c'; x.font = '800 58px system-ui, sans-serif';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('YOUR PLAYBOOK', 512, 48);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// chapter id → short tag on its slot, and what the file is (the list on E). The
// files are the ones the hands-on tests make (PLAYBOOK_PIECES in ui/test.js).
export const PLAYBOOK_PIECES = [
  ['ch01', 'First notes', 'your first notes for Claude'],
  ['ch02', 'About us', 'what your business does'],
  ['ch03', 'House rules', 'a short list of house rules'],
  ['ch04', 'Memory', 'what Claude should remember'],
  ['ch05', 'Saved prompt', 'a prompt worth using again'],
  ['ch06', 'Safe edits', 'a rule for safe edits'],
  ['ch07', 'Work habits', 'your habits for a clean session'],
  ['ch08', 'First skill', 'your first skill'],
  ['ch09', 'Learns', 'a skill that learns from mistakes'],
  ['ch10', 'Which model', 'which model you use for what'],
  ['ch11', 'Command', 'your own command'],
  ['ch12', 'Plan first', 'a rule to plan first'],
  ['ch13', 'Connection', 'a connection to another tool'],
  ['ch14', 'Helper', 'a helper with one job'],
  ['ch15', 'Limits', 'what Claude may and may not do'],
  ['ch16', 'On its own', 'a job that runs by itself'],
];

export function buildPlaybookBoard({ scene, position, rotY = 0, floor = 1, hasPiece, onInteract, onComplete }) {
  const g = new THREE.Group();
  g.position.set(position[0], 0, position[2]);
  g.rotation.y = rotY;
  g.userData.floor = floor;   // single-floor culling
  scene.add(g);

  // Backboard + frame.
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(2.7, 2.0, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x222a35, roughness: 0.8 }),
  );
  board.position.set(0, 1.75, 0);
  g.add(board);
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(2.86, 2.16, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x12161d, metalness: 0.4, roughness: 0.5 }),
  );
  frame.position.set(0, 1.75, -0.02);
  g.add(frame);
  // Header bar — warm gold "YOUR PLAYBOOK".
  const header = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 0.22),
    new THREE.MeshStandardMaterial({ map: headerTexture(), emissive: 0xc9a44c, emissiveIntensity: 0.08, roughness: 0.6 }),
  );
  header.position.set(0, 2.62, 0.03);
  g.add(header);

  // 4×4 slot grid. Each slot = a labelled plane whose emissive ramps to lit
  // when its chapter is done.
  const COLS = [-0.93, -0.31, 0.31, 0.93];
  const ROWS = [2.28, 1.84, 1.40, 0.96];   // centred in the band below the header
  const slots = [];
  // In the order the chapters are played, which is not the order of their ids.
  const place = (id) => (window.CURRICULUM || []).findIndex((c) => c.id === id);
  const pieces = [...PLAYBOOK_PIECES].sort((a, b) => place(a[0]) - place(b[0]));
  for (let i = 0; i < 16; i++) {
    const [chId, tag, what] = pieces[i];
    const mat = new THREE.MeshStandardMaterial({
      map: slotLabelTexture(tag, false),
      emissive: 0xc9a44c,
      emissiveIntensity: 0.06,
      roughness: 0.45,
    });
    const slot = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.34), mat);
    slot.position.set(COLS[i % 4], ROWS[Math.floor(i / 4)], 0.05);
    g.add(slot);
    slots.push({ chId, tag, what, mat, lit: false });
  }

  // Status LED.
  const ledMat = new THREE.MeshStandardMaterial({
    color: 0xc9a44c, emissive: 0xc9a44c, emissiveIntensity: 0.9, roughness: 0.2,
  });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), ledMat);
  led.position.set(1.36, 2.70, 0.04);
  g.add(led);

  const it = registerInteractable({
    mesh: g,
    kind: 'Your Playbook',
    position: [position[0], position[2]],
    radius: 2.0,
    glowSize: 2.8,
    glowColor: 0xc9a44c,
    parent: scene,
    getPromptText: () => 'Press E to look at your Playbook',
    onInteract: () => { if (onInteract) onInteract(slots.map(s => ({ chId: s.chId, what: s.what, done: !!s.lit }))); },
  });
  if (it?.glow) it.glow.userData.floor = floor;   // glow ring follows floor culling

  let _t = 0;
  let _completeFired = false;
  return {
    group: g,
    update(dt) {
      _t += dt;
      const k = 1 - Math.exp(-dt * 4);
      let litCount = 0;
      for (const s of slots) {
        const done = !!(hasPiece && hasPiece(s.chId));
        if (done) litCount++;
        if (done !== s.lit) {            // re-paint the label once on transition
          s.lit = done;
          if (s.mat.map) s.mat.map.dispose();
          s.mat.map = slotLabelTexture(s.tag, done);
          s.mat.map.colorSpace = THREE.SRGBColorSpace;
          s.mat.needsUpdate = true;
        }
        const tgt = done ? 0.85 : 0.06;
        s.mat.emissiveIntensity += (tgt - s.mat.emissiveIntensity) * k;
      }
      // "It's alive" beat — fire once the moment the whole pack is lit.
      if (litCount === slots.length && !_completeFired) {
        _completeFired = true;
        if (onComplete) { try { onComplete(); } catch {} }
      }
      ledMat.emissiveIntensity = 0.7 + Math.sin(_t * 2.4) * 0.25;
    },
  };
}
