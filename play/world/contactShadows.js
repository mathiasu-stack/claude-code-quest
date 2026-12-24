// contactShadows.js: the soft dark edge where things meet the floor. High
// graphics only. One mesh for all furniture and walls of the current floor, made
// from the same boxes that stop the player, and one instanced mesh for everyone
// standing on it: two draw calls. (Low graphics keeps its own patches under the
// big pieces, roomsLoader.js groundKit.)

import * as THREE from 'three';
import { isLowGraphics } from '../lighting/quality.js';
import { contactShadowTexture } from './furniture.js';

const Y = 0.019, MAX_PEOPLE = 80, dark = () => ({ color: 0x120c08, transparent: true, depthWrite: false, fog: false });

export class ContactShadows {
  constructor(scene) {
    this.scene = scene; this.key = ''; this.wait = 0; this.mesh = null;
    this.feet = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ ...dark(), map: contactShadowTexture(), opacity: 0.95 }), MAX_PEOPLE);
    this.feet.frustumCulled = false; this.feet.renderOrder = 2; this.feet.count = 0;
    this.feet.userData.surfaceTrim = this.feet.userData.noCameraWall = true;
    this.mat = new THREE.MeshBasicMaterial({ ...dark(), vertexColors: true });
    this.m4 = new THREE.Matrix4();
    scene.add(this.feet);
  }

  _build(boxes, floor, baseY) {
    const pos = [], col = [], idx = [];
    for (const c of boxes) {
      if (c.floor !== floor || c.round || (floor === 1 && c.minX > -11 && c.minZ > 10.6)) continue;   // not in the garden
      const w = c.maxX - c.minX, d = c.maxZ - c.minZ, soft = c.wall ? 0.45 : 0.34, a = c.wall ? 0.55 : 0.80, inset = Math.min(0.06, w / 3, d / 3);
      const xs = [c.minX - soft, c.minX + inset, c.maxX - inset, c.maxX + soft], zs = [c.minZ - soft, c.minZ + inset, c.maxZ - inset, c.maxZ + soft], n = pos.length / 3;
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { pos.push(xs[i], 0, zs[j]); col.push(1, 1, 1, i % 3 && j % 3 ? a : 0); }
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
        const p = n + j * 4 + i, q = [p, p + 4, p + 5, p + 1], turn = (i === j) !== (i === 1 && j === 1) && i !== 1;   // the corner's diagonal runs outward
        idx.push(...(turn ? [q[0], q[1], q[2], q[0], q[2], q[3]] : [q[1], q[2], q[3], q[1], q[3], q[0]]));
      }
    }
    if (this.mesh) { this.scene.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh = null; }
    if (!idx.length) return;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
    geo.setIndex(idx);
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.position.y = baseY + Y; this.mesh.renderOrder = 2; this.mesh.userData.surfaceTrim = this.mesh.userData.noCameraWall = true;
    this.scene.add(this.mesh);
  }

  // stamp changes when the boxes do; rebuilt at most twice a second.
  update(dt, { boxes, stamp, floor, baseY, people }) {
    const on = !isLowGraphics();
    this.feet.visible = on; if (this.mesh) this.mesh.visible = on;
    if (!on) return;
    const key = `${floor}|${stamp}`;
    this.wait -= dt;
    if (key !== this.key && (this.wait <= 0 || !this.key.startsWith(`${floor}|`))) { this.key = key; this.wait = 0.5; this._build(boxes, floor, baseY); }
    let n = 0;
    for (const p of people) {
      if (!p || !p.visible || p.userData.rigPending || (p.userData.floor || floor) !== floor || n >= MAX_PEOPLE) continue;
      const lift = Math.max(0, p.position.y - baseY); if (lift > 1.2) continue;
      const s = 1.15 - lift * 0.35;
      this.m4.makeScale(s, 1, s).setPosition(p.position.x, baseY + Y + 0.002, p.position.z);
      this.feet.setMatrixAt(n++, this.m4);
    }
    this.feet.count = n; this.feet.instanceMatrix.needsUpdate = true;
  }
}
