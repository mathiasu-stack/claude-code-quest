// interactables.js — generic system for "things you can use with E".
//
// Each interactable is a registered { mesh, kind, position, radius,
// onInteract, getPromptText, glowMesh? } entry. The proximity loop in
// play.js extends to also iterate this array and prefer an interactable
// over an NPC when both are nearby.
//
// On enter range: a soft pulsing glow appears around the object.
// On interact: the registered onInteract callback runs, typically
// opening the lesson overlay configured for the chapter the object
// owns.

import * as THREE from 'three';

const _probe = new THREE.Vector3(), _front = new THREE.Vector3(), _turn = new THREE.Quaternion();
const _state = {
  list: [],
  hovered: null,
};

export function clearInteractables() {
  for (const it of _state.list) {
    if (it.glow?.parent) it.glow.parent.remove(it.glow);
    it.glow?.geometry?.dispose?.();
    it.glow?.material?.dispose?.();
  }
  _state.list = [];
  _state.hovered = null;
}

// Register an interactable. `mesh` is the visible 3D object (anchor
// for distance + glow). `radius` is the activation radius in metres.
//
// Optional `glowSize` — diameter of the pulsing ring around the mesh.
// Defaults to radius * 1.4 so the ring is slightly outside the object.
export function registerInteractable({
  mesh, kind, position, radius = 1.6,
  onInteract, getPromptText, glowSize, glowColor = 0xffe0a0,
  parent, isGoal,   // isGoal(): true while the player's next step is here → wins over neighbours
  isLocked,         // isLocked(): nothing to do here yet → loses to neighbours
}) {
  const it = {
    mesh, kind, position, radius, isGoal, isLocked,
    onInteract, getPromptText: getPromptText || (() => `Press E to use ${kind}`),
    glow: null, glowColor,
    isHovered: false,
  };

  // Glow ring on the floor under the object (or directly under mesh).
  const ringGeom = new THREE.RingGeometry(
    (glowSize ?? radius * 1.2) * 0.5,
    (glowSize ?? radius * 1.2) * 0.5 + 0.10,
    36,
  );
  const ringMat = new THREE.MeshBasicMaterial({
    color: glowColor,
    transparent: true,
    opacity: 0,                // fades up only when in range
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const ring = new THREE.Mesh(ringGeom, ringMat);
  ring.rotation.x = -Math.PI / 2;
  // The ring lies on the floor under the mesh (storeys are 4.5 m apart).
  mesh.getWorldPosition(_probe);
  ring.position.set(position[0], Math.floor((_probe.y + 0.1) / 4.5) * 4.5 + 0.02, position[1]);
  it.glow = ring;
  if (parent) parent.add(ring); else mesh.parent?.add?.(ring);

  // Tag the visible mesh + glow ring so the in-game editor can find
  // them via findTaggedAncestor. The editor uses _isInteractable as
  // the selection root; _isInteractableGlow on the ring lets the
  // editor (a) hide rings in edit mode and (b) resolve a ring click
  // back to the owner mesh.
  mesh.userData._isInteractable = true;
  mesh.userData._interactable = it;
  ring.userData._isInteractableGlow = true;
  ring.userData._ownerMesh = mesh;

  _state.list.push(it);
  return it;
}

// Find the nearest interactable to the player within its activation
// radius. Returns null if none.
function promptOf(it) {
  try { return it.getPromptText ? it.getPromptText() : 'E'; } catch { return ''; }
}
// Floors are 4.5 m apart; anything within a storey of the player's feet counts.
function onSameFloor(it, playerPos) {
  if (!Number.isFinite(playerPos.y) || !it.mesh?.getWorldPosition) return true;
  const y = it.mesh.getWorldPosition(_probe).y;
  return y > playerPos.y - 1 && y < playerPos.y + 3.9;
}

// Where someone using it stands: things on a wall sit inside the wall's box, so
// the sight line ends half a metre in front of them (they all face their own +Z).
function frontOf(it) {
  it.mesh.getWorldQuaternion(_turn);
  _front.set(0, 0, 1).applyQuaternion(_turn);
  return [it.position[0] + _front.x * 0.5, it.position[1] + _front.z * 0.5];
}

// canSee(x, z): no wall in between. Asked only for things already in reach.
export function nearestInteractable(playerPos, canSee) {
  let best = null;
  let bestDist = Infinity;
  for (const it of _state.list) {
    const dx = playerPos.x - it.position[0];
    const dz = playerPos.z - it.position[1];
    const real = Math.hypot(dx, dz);
    const d = real - (it.isGoal?.() ? 2.4 : 0) + (it.isLocked?.() ? 3 : 0);
    if (real <= it.radius && d < bestDist) {
      // Objects on the other floors share this x/z, and a locked note has no
      // prompt text: either one used to take over "Talk to …" and leave E dead
      // (the ch09 assessor could not be reached; playtest, 2026-12-22).
      if (!onSameFloor(it, playerPos) || !promptOf(it)) continue;
      if (canSee && !canSee(it.position[0], it.position[1]) && !canSee(...frontOf(it))) continue;
      best = it;
      bestDist = d;
    }
  }
  return best;
}

// Per-frame tick — pulses the hover ring + manages the hovered state
// transitions. Pass the current player position (Vector3-like).
export function updateInteractables(dt, now, playerPos, canSee) {
  const hover = nearestInteractable(playerPos, canSee);
  if (hover !== _state.hovered) {
    _state.hovered = hover;
  }
  for (const it of _state.list) {
    const isHover = it === hover;
    const target = isHover ? 1 : 0;
    const cur = it.glow.material.opacity;
    it.glow.material.opacity = cur + (target - cur) * (1 - Math.exp(-dt * 6));
    // Pulse a ring scale when hovered
    if (isHover) {
      const s = 1 + Math.sin(now * 0.005) * 0.08;
      it.glow.scale.set(s, s, 1);
    }
  }
  return hover;
}

export function listInteractables() { return _state.list; }

// Editor-only helpers. The in-game editor hides all glow rings while
// active so they don't visually compete with the underlying objects or
// block raycaster picks. Restored on exit.
export function setAllGlowsVisible(visible) {
  for (const it of _state.list) {
    if (it.glow) it.glow.visible = visible;
  }
}

// Editor-only: after dragging an interactable mesh, the glow ring
// (parented to the scene at world coords, not to the mesh) must be
// re-anchored to the new XZ. Y stays at the floor (0.02).
export function syncGlowToMesh(mesh) {
  if (!mesh?.userData?._interactable) return;
  const it = mesh.userData._interactable;
  it.position = [mesh.position.x, mesh.position.z];
  if (it.glow) {
    it.glow.position.x = mesh.position.x;
    it.glow.position.z = mesh.position.z;
  }
}
