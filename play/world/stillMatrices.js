// stillMatrices.js: no matrix work for things that did not move.
//
// three.js works out every object's place in the world again on every frame,
// also for the walls. With thousands of objects that was 15 to 19 % of the
// frame. This keeps the last position, turn and size next to each object and
// does the work only when one of them, or the parent, has changed. Nothing has
// to be declared still: whatever moves is noticed.
import * as THREE from 'three';

const full = THREE.Object3D.prototype.updateMatrix;
THREE.Object3D.prototype.updateMatrix = function () {
  const p = this.position, q = this.quaternion, s = this.scale;
  let k = this._still;
  if (k) {
    if (k[0] === p.x && k[1] === p.y && k[2] === p.z && k[3] === q._x && k[4] === q._y && k[5] === q._z && k[6] === q._w
      && k[7] === s.x && k[8] === s.y && k[9] === s.z && this._stillParent === this.parent) return;
  } else {
    k = new Float64Array(10);
    // Not enumerable: clone() and the room editor copy plain properties.
    Object.defineProperty(this, '_still', { value: k, enumerable: false });
    Object.defineProperty(this, '_stillParent', { value: null, enumerable: false, writable: true });
  }
  k[0] = p.x; k[1] = p.y; k[2] = p.z; k[3] = q._x; k[4] = q._y; k[5] = q._z; k[6] = q._w; k[7] = s.x; k[8] = s.y; k[9] = s.z;
  this._stillParent = this.parent;
  full.call(this);
};
// Whole pieces that need no look at all: `_asleep` on a direct child of the scene, for
// everything on a floor nobody is on (matrixWorldAutoUpdate does not stop three.js
// from walking through the children).
export function letSleep(scene) {
  scene.updateMatrixWorld = function (force) {
    if (force) { THREE.Object3D.prototype.updateMatrixWorld.call(this, true); return; }
    for (const c of this.children) if (!c._asleep) c.updateMatrixWorld(false);
  };
}

// Bones move all the time, and the check would only cost.
THREE.Bone.prototype.updateMatrix = full;
