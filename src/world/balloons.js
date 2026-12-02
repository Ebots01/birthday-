import * as THREE from 'three';
import { ROOM } from './room.js';
const COLS = [0xff4d6d, 0xffd166, 0x4cc9f0, 0x80ed99, 0xc77dff, 0xff9f1c, 0xff8fab, 0x2ec4b6];
// Lots of balloons: 64 floating at the ceiling (strings hanging) + 12 clusters. All instanced = very cheap.
export function buildBalloons(scene) {
  const { w, d, h } = ROOM, g = new THREE.Group(), bal = [], str = [], weights = [];
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 64; i++) {
    const x = (rnd() - 0.5) * (w - 3), z = (rnd() - 0.5) * (d - 3), y = h - 0.62 - rnd() * 0.5, len = 0.9 + rnd() * 1.1;
    bal.push({ ci: i % 8, x, y, z, ph: rnd() * 6, a: 0.04 }); str.push(x, y - 0.33, z, x + (rnd() - 0.5) * 0.1, y - 0.33 - len, z + (rnd() - 0.5) * 0.1);
  }
  [[-10.6, -6.8], [-7.6, -7.4], [10.9, -6.4], [11, -3.4], [-0.8, -5.15], [0.8, -5.15], [-3, 6.8], [3, 6.8], [-11, 2.8], [8.8, -3.2], [-9.8, 4.4], [10.5, 5.2]].forEach(([cx, cz], k) => {
    const n = 5 + (k % 3); weights.push([cx, cz]);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + k, bx = cx + Math.cos(a) * 0.3, bz = cz + Math.sin(a) * 0.3, by = 1.9 + rnd() * 0.9;
      bal.push({ ci: (i + k) % 8, x: bx, y: by, z: bz, ph: rnd() * 6, a: 0.05 }); str.push(cx, 0.08, cz, bx, by - 0.34, bz);
    }
  });
  const cnt = new Array(8).fill(0); bal.forEach(b => { b.idx = cnt[b.ci]++; });
  const geo = new THREE.SphereGeometry(0.27, 14, 10);
  const meshes = COLS.map((c, i) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: c, roughness: 0.25, metalness: 0.05 }), cnt[i]); m.frustumCulled = false; g.add(m); return m; });
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(str, 3)), new THREE.LineBasicMaterial({ color: 0xe8e8e8 })));
  const wm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.08, 0.22), new THREE.MeshStandardMaterial({ color: 0x333333 }), weights.length), o = new THREE.Object3D();
  weights.forEach(([x, z], i) => { o.position.set(x, 0.04, z); o.updateMatrix(); wm.setMatrixAt(i, o.matrix); }); g.add(wm);
  const place = t => {
    bal.forEach(b => { o.position.set(b.x + Math.sin(t * 0.6 + b.ph) * b.a, b.y + Math.sin(t * 0.9 + b.ph) * 0.03, b.z + Math.cos(t * 0.5 + b.ph) * b.a * 0.6); o.scale.set(1, 1.22, 1); o.updateMatrix(); meshes[b.ci].setMatrixAt(b.idx, o.matrix); });
    meshes.forEach(m => { m.instanceMatrix.needsUpdate = true; });
  };
  place(0); scene.add(g); return { update: place };
}
