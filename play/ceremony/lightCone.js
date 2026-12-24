// lightCone.js: a beam of light that reads as light. The old one was a plain
// see-through cylinder wall. This cone is brightest where you look through the most
// of it (the middle), fades at its edges and before it meets the floor, and leaves a
// soft pool on the ground. Additive, so it never greys what is behind it.

import * as THREE from 'three';
import { isLowGraphics } from '../lighting/quality.js';

export function makeLightCone({ radius = 1.25, height = 7.5, color = 0xffe3a8, strength = 0.5 } = {}) {
  // Without the composer the beam is added to finished screen colours, where the same
  // amount of light burns out to white.
  if (isLowGraphics()) strength *= 0.36;
  const g = new THREE.Group();
  const beamMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(color) }, uStrength: { value: strength } },
    vertexShader: `
      varying float vH; varying vec3 vN; varying vec3 vP;
      void main() {
        vH = uv.y;
        vN = normalize(normalMatrix * normal);
        vec4 p = modelViewMatrix * vec4(position, 1.0);
        vP = p.xyz;
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uStrength;
      varying float vH; varying vec3 vN; varying vec3 vP;
      void main() {
        // Seen from the side only: looking down the beam must not hide the edge fade.
        vec3 v = normalize(vec3(vP.x, 0.0, vP.z)), n = normalize(vN);
        float rim = pow(abs(dot(n, v)), 2.6);
        float along = smoothstep(0.0, 0.3, vH) * (0.3 + 0.7 * vH) * (1.0 - smoothstep(0.86, 1.0, vH));
        gl_FragColor = vec4(uColor * rim * along * uStrength, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const beam = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 48, 1, true), beamMat);
  beam.position.y = height / 2;
  beam.renderOrder = 5;
  g.add(beam);

  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d'), grad = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(0.45, 'rgba(255,255,255,0.5)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = grad; x.fillRect(0, 0, 128, 128);
  const map = new THREE.CanvasTexture(c);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(radius * 3, radius * 3), new THREE.MeshBasicMaterial({
    map, color, transparent: true, opacity: strength * 0.6, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = 0.03;
  g.add(pool);

  g.userData.noCameraWall = true;
  g.userData.setStrength = (s) => { beamMat.uniforms.uStrength.value = strength * s; pool.material.opacity = strength * 0.6 * s; };
  g.userData.dispose = () => { map.dispose(); g.traverse((o) => { o.geometry?.dispose?.(); o.material?.dispose?.(); }); };
  return g;
}
