import * as THREE from 'three';
import { ROOM, obstacles } from './room.js';
import { tex } from '../core/tex.js';

// Stone chimney breast with a crackling fire + mantel candles (left wall)
export function buildFireplace(scene) {
  const x0 = -ROOM.w / 2, Z = -0.3, g = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: 0xc9bba6, map: tex('stone_c.jpg', 2.4, 3.2), normalMap: tex('stone_n.jpg', 2.4, 3.2, false), normalScale: new THREE.Vector2(1.2, 1.2), roughness: 0.95 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x5a3a26, map: tex('wood_c.jpg', 2, 1), roughness: 0.6 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x080403, roughness: 1 });
  const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
  add(new THREE.BoxGeometry(1.3, ROOM.h, 3.6), stone, x0 + 0.65, ROOM.h / 2, Z);
  const fx = x0 + 1.31;
  add(new THREE.BoxGeometry(0.06, 1.15, 1.6), dark, fx, 0.62, Z);
  add(new THREE.BoxGeometry(0.2, 1.25, 0.16), stone, fx, 0.65, Z - 0.88); add(new THREE.BoxGeometry(0.2, 1.25, 0.16), stone, fx, 0.65, Z + 0.88);
  add(new THREE.BoxGeometry(0.2, 0.2, 1.9), wood, fx, 1.3, Z);
  add(new THREE.BoxGeometry(0.55, 0.12, 4.2), wood, fx + 0.12, 1.56, Z);          // mantel
  add(new THREE.BoxGeometry(0.9, 0.08, 2.6), stone, fx + 0.4, 0.04, Z);           // hearth
  // logs + embers
  const logM = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 1 });
  [[0.18, 0.2, 0.3], [-0.2, -0.15, -0.3], [0, 0, 0.9]].forEach(([dy, rz, ry], i) => { const l = add(new THREE.CylinderGeometry(0.09, 0.1, 1.2, 8), logM, fx - 0.3 + dy * 0.2, 0.14 + i * 0.05, Z + (i - 1) * 0.12); l.rotation.set(Math.PI / 2, ry, rz); });
  // flames: crossed planes with an additive gradient texture
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d');
  for (const [r, col] of [[110, 'rgba(255,90,20,0.0)'], [80, 'rgba(255,120,30,0.55)'], [48, 'rgba(255,200,70,0.85)'], [22, 'rgba(255,250,200,1)']]) { const gr = x.createRadialGradient(64, 190, 0, 64, 190, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,60,0,0)'); x.fillStyle = gr; x.save(); x.translate(64, 190); x.scale(0.7, 1.6); x.translate(-64, -190); x.fillRect(0, 0, 128, 256); x.restore(); }
  const ft = new THREE.CanvasTexture(c), fm = new THREE.MeshBasicMaterial({ map: ft, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const flames = [0, 1, 2].map(i => { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.1), fm); f.position.set(fx - 0.35, 0.65, Z + (i - 1) * 0.3); f.rotation.y = i * 1.05; g.add(f); return f; });
  const light = new THREE.PointLight(0xff7a2a, 16, 12, 1.6); light.position.set(fx + 0.5, 0.7, Z); g.add(light);
  // mantel candles
  const flameM = new THREE.MeshBasicMaterial({ color: 0xffc34d }), cm = new THREE.MeshStandardMaterial({ color: 0xfff1d0, roughness: 0.6 }), cf = [];
  [-1.3, -0.9, 1.0, 1.4].forEach((dz, i) => { const hh = 0.28 + (i % 2) * 0.1; add(new THREE.CylinderGeometry(0.035, 0.035, hh, 10), cm, fx + 0.12, 1.62 + hh / 2, Z + dz);
    const fl = add(new THREE.SphereGeometry(0.03, 8, 8), flameM, fx + 0.12, 1.66 + hh, Z + dz); fl.scale.y = 1.6; cf.push(fl); });
  scene.add(g); obstacles.push({ minX: x0, maxX: x0 + 1.9, minZ: Z - 2.3, maxZ: Z + 2.3 });
  return { update(t) {
    flames.forEach((f, i) => { const k = 1 + Math.sin(t * 9 + i * 2) * 0.12 + Math.sin(t * 17 + i) * 0.06; f.scale.set(1, k, 1); f.position.y = 0.62 + k * 0.03; });
    light.intensity = 15 + Math.sin(t * 3.1) * 0.8 + Math.sin(t * 7.3) * 0.5; cf.forEach((f, i) => { f.scale.y = 1.6 + Math.sin(t * 14 + i) * 0.25; });
  } };
}
