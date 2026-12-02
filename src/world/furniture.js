import * as THREE from 'three';
import { ROOM, obstacles } from './room.js';
const std = (c, r = 0.85) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
function box(p, bw, bh, bd, x, y, z, m) { const o = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), m); o.position.set(x, y, z); p.add(o); return o; }
export const SOFA = { x: -6.5, z: 2.1 };   // seat centre; the sofa faces -z (towards the dance floor)

export function buildFurniture(scene) {
  const { d } = ROOM; const g = new THREE.Group();
  // sofa (local +x = facing direction, rotated so it faces -z)
  const sofa = new THREE.Group(), fab = std(0x4d7ea8);
  box(sofa, 1, 0.45, 2.4, 0, 0.35, 0, fab); box(sofa, 0.25, 0.8, 2.4, -0.4, 0.75, 0, fab);
  box(sofa, 1, 0.65, 0.25, 0, 0.5, -1.1, fab); box(sofa, 1, 0.65, 0.25, 0, 0.5, 1.1, fab); box(sofa, 0.8, 0.12, 2, 0.02, 0.62, 0, std(0x6a9bc4));
  [-0.7, 0.7].forEach(z => box(sofa, 0.18, 0.4, 0.5, -0.32, 0.9, z, std(0xff9fb2)));
  sofa.rotation.y = Math.PI / 2; sofa.position.set(SOFA.x, 0, SOFA.z); g.add(sofa);
  obstacles.push({ minX: SOFA.x - 1.25, maxX: SOFA.x + 1.25, minZ: SOFA.z - 0.55, maxZ: SOFA.z + 0.55 });
  // low table in front of the sofa
  box(g, 1.3, 0.05, 0.7, SOFA.x, 0.42, SOFA.z - 1.3, std(0x6b4429)); [[-0.55, -0.25], [0.55, -0.25], [-0.55, 0.25], [0.55, 0.25]].forEach(([x, z]) => box(g, 0.06, 0.4, 0.06, SOFA.x + x, 0.2, SOFA.z - 1.3 + z, std(0x4a2f1c)));
  obstacles.push({ minX: SOFA.x - 0.7, maxX: SOFA.x + 0.7, minZ: SOFA.z - 1.7, maxZ: SOFA.z - 0.9 });
  // bookshelf (right wall)
  const shelf = new THREE.Group(), wood = std(0x6b4429);
  box(shelf, 0.5, 2.4, 0.08, 0, 1.2, -1.1, wood); box(shelf, 0.5, 2.4, 0.08, 0, 1.2, 1.1, wood); box(shelf, 0.08, 2.4, 2.2, -0.21, 1.2, 0, wood);
  for (let i = 0; i < 5; i++) { box(shelf, 0.5, 0.06, 2.2, 0, 0.05 + i * 0.58, 0, wood);
    for (let j = 0; j < 7; j++) box(shelf, 0.28, 0.4 + (j % 3) * 0.05, 0.18, 0, 0.3 + i * 0.58, -0.9 + j * 0.28, std([0xe63946, 0xf4a261, 0x2a9d8f, 0x457b9d, 0xe9c46a][(i + j) % 5])); }
  shelf.rotation.y = -Math.PI / 2; shelf.position.set(11.7, 0, 3); g.add(shelf); obstacles.push({ minX: 11.4, maxX: 12, minZ: 1.9, maxZ: 4.1 });
  // plants
  [[-11.2, 7.2], [11.2, 7.2], [-11.2, -7.2]].forEach(([x, z]) => {
    const p = new THREE.Group(); box(p, 0.5, 0.45, 0.5, 0, 0.22, 0, std(0xc8553d));
    const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 0), std(0x3a9d5d)); leaf.position.y = 1; p.add(leaf); p.position.set(x, 0, z); g.add(p);
    obstacles.push({ minX: x - 0.3, maxX: x + 0.3, minZ: z - 0.3, maxZ: z + 0.3 });
  });
  // two windows on the back wall (night sky)
  const fr = std(0x5b3a24);
  [-4.8, 4.8].forEach(wx => {
    const wy = 2.5, wz = -d / 2;
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.7), new THREE.MeshStandardMaterial({ color: 0x1a2a5c, emissive: 0x2a4a9c, emissiveIntensity: 0.8 })); glass.position.set(wx, wy, wz + 0.02); g.add(glass);
    box(g, 2.6, 0.1, 0.12, wx, wy + 0.9, wz + 0.05, fr); box(g, 2.6, 0.1, 0.12, wx, wy - 0.9, wz + 0.05, fr); box(g, 0.1, 1.8, 0.12, wx - 1.25, wy, wz + 0.05, fr); box(g, 0.1, 1.8, 0.12, wx + 1.25, wy, wz + 0.05, fr);
    box(g, 0.06, 1.7, 0.1, wx, wy, wz + 0.05, fr); box(g, 2.4, 0.06, 0.1, wx, wy, wz + 0.05, fr);
  });
  // welcome mat
  box(g, 1.8, 0.02, 1, 0, 0.011, d / 2 - 0.9, std(0xc8553d, 1));
  scene.add(g);
}
