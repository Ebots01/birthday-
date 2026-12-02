import * as THREE from 'three';
import { ROOM } from './room.js';

// Outside of the house: facade, roof, garden, night sky, and the animated front door.
export function buildExterior(scene) {
  const { w, d, h, doorW, doorH } = ROOM, o = 0.15;
  const g = new THREE.Group();
  const std = (c, r = 0.95) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
  const wallMat = std(0xe9c9a6);
  const plane = (pw, ph, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), wallMat); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); };

  // outward-facing facade (inner walls are invisible from outside)
  plane(w + 2 * o, h, 0, h / 2, -d / 2 - o, Math.PI);
  plane(d + 2 * o, h, -w / 2 - o, h / 2, 0, -Math.PI / 2);
  plane(d + 2 * o, h, w / 2 + o, h / 2, 0, Math.PI / 2);
  const seg = (w + 2 * o - doorW) / 2;
  plane(seg, h, -(doorW / 2 + seg / 2), h / 2, d / 2 + o, 0);
  plane(seg, h, (doorW / 2 + seg / 2), h / 2, d / 2 + o, 0);
  plane(doorW, h - doorH, 0, doorH + (h - doorH) / 2, d / 2 + o, 0);

  // roof (pyramid scaled to the house footprint)
  const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.SQRT2, 2.8, 4), std(0xb5483a, 0.8));
  roof.rotation.y = Math.PI / 4; roof.scale.set(w / 2 + 0.6, 1, d / 2 + 0.6); roof.position.y = h + 1.4; g.add(roof);

  // ground + path
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), std(0x2f5d3a, 1));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; g.add(ground);
  const path = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.04, 14), std(0xb89b78));
  path.position.set(0, 0, d / 2 + 7); g.add(path);

  // trees
  [[-16, 6], [16, 5], [-19, -4], [19, -6], [-14, 15], [14, 14], [-8, 20], [9, 21], [-18, 17], [18, 19], [-15, -13], [15, -13], [-24, 8], [24, 9]].forEach(([x, z]) => {
    const t = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 1.4, 8), std(0x5b3a24)); trunk.position.y = 0.7;
    const top = new THREE.Mesh(new THREE.ConeGeometry(1.3, 3.2, 8), std(0x2c7a45)); top.position.y = 2.9;
    t.add(trunk, top); t.position.set(x, 0, z); g.add(t);
  });

  // stars (fog-free)
  const pts = new Float32Array(900);
  for (let i = 0; i < 300; i++) {
    const a = Math.random() * Math.PI * 2, e = Math.random() * 1.2 + 0.15, r = 70;
    pts[i * 3] = Math.cos(a) * Math.cos(e) * r; pts[i * 3 + 1] = Math.sin(e) * r; pts[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r;
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pts, 3));
  g.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.6, fog: false })));
  const moon = new THREE.Mesh(new THREE.SphereGeometry(3, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfff1c9, fog: false }));
  moon.position.set(-30, 38, -50); g.add(moon);

  // front door (hinged on the left, swings inward)
  const door = new THREE.Group(); door.position.set(-doorW / 2 + 0.1, 0, d / 2);
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(doorW - 0.2, doorH - 0.08, 0.08), std(0xa8692f, 0.7));
  leaf.position.set((doorW - 0.2) / 2, (doorH - 0.08) / 2, 0); leaf.castShadow = true;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), new THREE.MeshStandardMaterial({ color: 0xffd34d, metalness: 0.8, roughness: 0.3 }));
  knob.position.set(doorW - 0.45, 1.3, 0.08);
  door.add(leaf, knob); g.add(door);

  // porch light
  const porch = new THREE.PointLight(0xffd9a0, 12, 9, 1.8); porch.position.set(0, doorH + 0.5, d / 2 + 1); g.add(porch);

  scene.add(g);
  return { door };
}
