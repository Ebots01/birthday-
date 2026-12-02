import * as THREE from 'three';
import { ROOM } from './room.js';
import { tex } from '../core/tex.js';

// Persian rugs + plaster scroll ornaments (like the reference scene)
export function buildRichDecor(scene) {
  const { w, d } = ROOM; const g = new THREE.Group();
  const rugMat = new THREE.MeshStandardMaterial({ map: tex('rug_c.jpg'), roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  [[0, -4.5, 6.4, 6.4], [-6.5, 0.7, 4.2, 3.4], [4.2, 3.4, 4.6, 3.2]].forEach(([x, z, rw, rd]) => {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(rw, rd), rugMat); r.rotation.x = -Math.PI / 2; r.position.set(x, 0.016, z); g.add(r);
  });
  const orn = new THREE.MeshStandardMaterial({ map: tex('scroll.png'), color: 0xf0e4c8, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.9 });
  const scroll = (x, y, z, ry, mirror = 1, s = 2.5) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), orn); m.position.set(x, y, z); m.rotation.y = ry; m.scale.x = mirror; g.add(m); };
  const o = 0.025;
  [-7.8, 7.8].forEach((x, i) => scroll(x, 3.5, -d / 2 + o, 0, i ? -1 : 1));
  scroll(-w / 2 + o, 3.5, -3.8, Math.PI / 2, 1, 2.8); scroll(-w / 2 + o, 3.5, 3.0, Math.PI / 2, -1, 2.8);
  scroll(w / 2 - o, 3.5, -3.5, -Math.PI / 2, 1, 2.8); scroll(w / 2 - o, 3.5, 5.5, -Math.PI / 2, -1, 2.8);
  scene.add(g);
}
