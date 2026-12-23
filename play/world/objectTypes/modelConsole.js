// modelConsole.js — interactable for ch10 "Choosing Your Model".
//
// The thing the player sees is the room's landmark, the big engine
// (`lm_engine` in data/rooms.js). This only makes it usable: an empty group on
// the same spot that carries the prompt and the glow ring.

import * as THREE from 'three';
import { registerInteractable } from '../interactables.js';

export function buildModelConsole({
  scene, position, lookAt = 0, chapterId, lessonId, onInteract,
}) {
  const g = new THREE.Group();
  g.position.set(position[0], position[1] ?? 0, position[2]);
  g.rotation.y = lookAt;
  scene.add(g);

  const it = registerInteractable({
    mesh: g,
    kind: 'Model Console',
    position: [position[0], position[2]],
    radius: 2.4,
    glowSize: 3.0,
    glowColor: 0xd1a85d,
    parent: scene,
    getPromptText: () => 'Press E to spin up the engine',
    onInteract: () => {
      if (onInteract) onInteract({ kind: 'modelConsole', chapterId, lessonId });
    },
  });

  return { group: g, interactable: it, update() {} };
}
