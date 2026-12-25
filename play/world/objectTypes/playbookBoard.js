// playbookBoard.js — the capstone "Your Own Playbook" board.
//
// A wall-mounted board with one slot per chapter (4×4 = 16). pieceState says what
// the chapter's slot shows (Progress.playbookPieceState): 'verified' lights it in
// solid gold (the game's own run read the file), 'self-reported' only draws a gold
// outline (the player pasted the answer), 'none' leaves it dark, also after a Quiz
// pass (owner, 2026-12-22). The strip under the board says so, with the count the
// title card at the end repeats (Scoring.getPlaybookSummary). Press E for the list. Modelled on dispatchBoard.js.

import * as THREE from 'three';
import { registerInteractable } from '../interactables.js';

function slotLabelTexture(text, state) {
  const lit = state === 'verified', told = state === 'self-reported';
  const c = document.createElement('canvas');
  c.width = 256; c.height = 144;
  const x = c.getContext('2d');
  x.scale(2, 2);
  x.fillStyle = lit ? '#1c2a14' : '#10141c';
  x.fillRect(0, 0, 128, 72);
  if (told) {
    x.strokeStyle = '#e0b95a'; x.lineWidth = 3; x.setLineDash([7, 4]);
    x.strokeRect(4, 4, 120, 64);
  }
  x.fillStyle = lit || told ? '#ffe39a' : '#c3ccd8';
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

// Under the board: how many squares are filled, by what, and what the looks mean.
function keyTexture(filled, all) {
  const c = document.createElement('canvas');
  c.width = 1536; c.height = 208;
  const x = c.getContext('2d');
  x.fillStyle = '#14161c'; x.fillRect(0, 0, c.width, c.height);
  x.strokeStyle = '#e0b95a'; x.lineWidth = 6; x.strokeRect(3, 3, c.width - 6, c.height - 6);
  x.textBaseline = 'middle'; x.textAlign = 'center';
  x.fillStyle = '#ffe39a'; x.font = '700 60px system-ui, sans-serif';
  x.fillText(`${filled} of ${all} squares filled by hands-on tests`, c.width / 2, 62);
  x.textAlign = 'left'; x.font = '600 42px system-ui, sans-serif';
  const key = [['told', 'you pasted the run'], ['lit', 'the game checked it'], ['none', 'Quiz only, or still to do']];
  const total = key.reduce((n, [, t]) => n + 66 + x.measureText(t).width, 0) + 48 * (key.length - 1);
  let left = (c.width - total) / 2;
  for (const [look, t] of key) {
    x.fillStyle = look === 'lit' ? '#e0b95a' : '#2a2f3a'; x.fillRect(left, 124, 50, 40);
    x.strokeStyle = look === 'none' ? '#7c8798' : '#e0b95a'; x.lineWidth = 5; x.setLineDash(look === 'told' ? [10, 6] : []);
    x.strokeRect(left + 3, 127, 44, 34);
    x.fillStyle = '#eef1f6'; x.fillText(t, left + 66, 146); left += 66 + x.measureText(t).width + 48;
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}

// chapter id → short tag on its slot, and what the file is (the list on E). The
// files are the ones the hands-on tests make (PLAYBOOK_PIECES in ui/test.js).
export const PLAYBOOK_PIECES = [
  ['ch01', 'First notes', 'your first notes for Claude'],
  ['ch02', 'About us', 'what the company knows'],
  ['ch03', 'House rules', 'a short list of house rules'],
  ['ch04', 'Memory', 'what Claude should remember'],
  ['ch05', 'Saved prompt', 'a prompt worth using again'],
  ['ch06', 'Safe edits', 'a rule for safe edits'],
  ['ch07', 'Work habits', 'when to clear, compact or go on'],
  ['ch08', 'First skill', 'your first skill'],
  ['ch09', 'Learns', 'a skill that learns from mistakes'],
  ['ch10', 'Which model', 'which model you use for what'],
  ['ch11', 'Command', 'your own command'],
  ['ch12', 'Plan first', 'a plan you corrected'],
  ['ch13', 'Connection', 'a connection to another tool'],
  ['ch14', 'Helper', 'a helper with one job'],
  ['ch15', 'Limits', 'what Claude may and may not do'],
  ['ch16', 'On its own', 'a job that runs from one line'],
];

export function buildPlaybookBoard({ scene, position, rotY = 0, floor = 1, pieceState, onInteract, onComplete, optional = (chId) => !!(window.CURRICULUM || []).find((c) => c.id === chId)?.sideQuest }) {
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

  // The strip that explains it, on a small plate under the frame.
  const plate = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.4, 0.04), frame.material);
  plate.position.set(0, 0.45, -0.01);
  g.add(plate);
  const keyMat = new THREE.MeshStandardMaterial({ map: keyTexture(0, 16), emissive: 0xffffff, emissiveIntensity: 0.3, roughness: 0.7 });
  keyMat.emissiveMap = keyMat.map;
  const keyPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.352), keyMat);
  keyPlane.position.set(0, 0.45, 0.02);
  g.add(keyPlane);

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
      map: slotLabelTexture(tag, 'none'),
      emissive: 0xc9a44c,
      emissiveIntensity: 0.06,
      roughness: 0.45,
    });
    const slot = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.34), mat);
    slot.position.set(COLS[i % 4], ROWS[Math.floor(i / 4)], 0.05);
    g.add(slot);
    slots.push({ chId, tag, what, mat, state: 'none' });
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
    onInteract: () => { if (onInteract) onInteract(slots.map(s => ({ chId: s.chId, what: s.what, state: s.state, done: s.state !== 'none' }))); },
  });
  if (it?.glow) it.glow.userData.floor = floor;   // glow ring follows floor culling

  let _t = 0;
  let _completeFired = false;
  let _shown = 0;
  return {
    group: g,
    update(dt) {
      _t += dt;
      const k = 1 - Math.exp(-dt * 4);
      let litCount = 0;
      for (const s of slots) {
        const state = (pieceState && pieceState(s.chId)) || 'none';
        if (state !== 'none') litCount++;
        if (state !== s.state) {         // re-paint the label once on transition
          s.state = state;
          if (s.mat.map) s.mat.map.dispose();
          s.mat.map = slotLabelTexture(s.tag, state);
          s.mat.map.colorSpace = THREE.SRGBColorSpace;
          s.mat.needsUpdate = true;
        }
        const tgt = state === 'verified' ? 0.85 : state === 'self-reported' ? 0.14 : 0.06;
        s.mat.emissiveIntensity += (tgt - s.mat.emissiveIntensity) * k;
      }
      if (litCount !== _shown) {
        _shown = litCount;
        keyMat.map.dispose();
        keyMat.map = keyMat.emissiveMap = keyTexture(litCount, slots.length);
        keyMat.needsUpdate = true;
      }
      // "It's alive" beat — fire once the moment the whole pack is lit.
      if (litCount && !_completeFired && slots.every((s) => s.state !== 'none' || optional(s.chId))) {
        _completeFired = true;
        if (onComplete) { try { onComplete(); } catch {} }
      }
      ledMat.emissiveIntensity = 0.7 + Math.sin(_t * 2.4) * 0.25;
    },
  };
}
