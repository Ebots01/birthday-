import * as THREE from 'three';
import { tex } from '../core/tex.js';

export const ROOM = { w: 24, d: 16, h: 4.8, doorW: 2.4, doorH: 3.2 }; // x: -w/2..w/2, z: -d/2..d/2
export const world = { doorOpen: false };
export const obstacles = []; // {minX,maxX,minZ,maxZ}

export function buildRoom(scene) {
  const { w, d, h, doorW, doorH } = ROOM; const g = new THREE.Group();
  const wood = c => new THREE.MeshStandardMaterial({ color: c, map: tex('wood_c.jpg', 2, 2), normalMap: tex('wood_n.jpg', 2, 2, false), roughness: 0.6 });
  const trim = wood(0x6b4a34);
  // floor: planked wood with normal map
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: tex('wood_c.jpg', w / 1.25, d / 1.25), normalMap: tex('wood_n.jpg', w / 1.25, d / 1.25, false), normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.5, metalness: 0.02 }));
  floor.rotation.x = -Math.PI / 2; g.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color: 0xe6d6b8, roughness: 1 })); ceil.rotation.x = Math.PI / 2; ceil.position.y = h; g.add(ceil);
  // wallpaper walls (face inward; invisible from outside thanks to back-face culling)
  const wall = (width, height, x, y, z, ry) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshStandardMaterial({ map: tex('wall_c.jpg', width / 1.7, height / 1.7), normalMap: tex('wall_n.jpg', width / 1.7, height / 1.7, false), normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.9 }));
    m.position.set(x, y, z); m.rotation.y = ry; g.add(m);
  };
  wall(w, h, 0, h / 2, -d / 2, 0); wall(d, h, -w / 2, h / 2, 0, Math.PI / 2); wall(d, h, w / 2, h / 2, 0, -Math.PI / 2);
  const seg = (w - doorW) / 2;
  wall(seg, h, -(doorW / 2 + seg / 2), h / 2, d / 2, Math.PI); wall(seg, h, (doorW / 2 + seg / 2), h / 2, d / 2, Math.PI); wall(doorW, h - doorH, 0, doorH + (h - doorH) / 2, d / 2, Math.PI);
  const box = (bw, bh, bd, x, y, z, mat = trim) => { const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat); m.position.set(x, y, z); g.add(m); return m; };
  // wainscot panelling + chair rail + skirting + crown moulding
  const WH = 1.15;
  const panel = (len, x, z, ry) => { const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = ry; g.add(p);
    const m = new THREE.Mesh(new THREE.BoxGeometry(len, WH, 0.06), wood(0x7a5238)); m.position.set(0, WH / 2, 0.03); p.add(m);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.09, 0.12), trim); rail.position.set(0, WH, 0.06); p.add(rail);
    const sk = new THREE.Mesh(new THREE.BoxGeometry(len, 0.16, 0.1), trim); sk.position.set(0, 0.08, 0.05); p.add(sk);
    const cr = new THREE.Mesh(new THREE.BoxGeometry(len, 0.14, 0.16), trim); cr.position.set(0, h - 0.07, 0.08); p.add(cr);
    for (let i = 1; i < Math.floor(len / 1.2); i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.05, WH - 0.2, 0.02), trim); s.position.set(-len / 2 + i * (len / Math.floor(len / 1.2)), WH / 2, 0.07); p.add(s); } };
  panel(w, 0, -d / 2, 0); panel(d, -w / 2, 0, Math.PI / 2); panel(d, w / 2, 0, -Math.PI / 2); panel(seg, -(doorW / 2 + seg / 2), d / 2, Math.PI); panel(seg, (doorW / 2 + seg / 2), d / 2, Math.PI);
  // door frame
  box(0.18, doorH, 0.3, -doorW / 2, doorH / 2, d / 2); box(0.18, doorH, 0.3, doorW / 2, doorH / 2, d / 2); box(doorW + 0.18, 0.18, 0.3, 0, doorH, d / 2);
  // ceiling beams
  for (let i = -3; i <= 3; i++) box(0.34, 0.3, d, i * 3.6, h - 0.15, 0, trim);
  scene.add(g); return g;
}

// keep a circle (x,z,r) inside the house / garden and out of obstacle boxes
export function resolveCollision(pos, r) {
  const { w, d, doorW } = ROOM;
  const gap = world.doorOpen && Math.abs(pos.x) < doorW / 2 - r;
  if (!gap && pos.z > d / 2 - r && pos.z < d / 2 + r) pos.z = pos.z > d / 2 ? d / 2 + r : d / 2 - r;
  if (pos.z < d / 2) pos.x = Math.max(-w / 2 + r, Math.min(w / 2 - r, pos.x));
  pos.x = Math.max(-45, Math.min(45, pos.x));
  pos.z = Math.max(-d / 2 + r, Math.min(d / 2 + 22, pos.z));
  for (const b of obstacles) {
    const cx = Math.max(b.minX, Math.min(pos.x, b.maxX)), cz = Math.max(b.minZ, Math.min(pos.z, b.maxZ));
    const dx = pos.x - cx, dz = pos.z - cz, dist = Math.hypot(dx, dz);
    if (dist < r && dist > 0) { pos.x = cx + dx / dist * r; pos.z = cz + dz / dist * r; }
  }
}
