import * as THREE from 'three';
import { ROOM, obstacles } from './room.js';
import { PHOTOS } from '../config.js';
import { texLoader } from '../core/loader.js';
import { tex as genTex } from '../core/tex.js';

const std = (c, r = 0.6) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const Y = new THREE.Vector3(0, 1, 0);
function line(parent, a, b, th, mat) {
  const dir = new THREE.Vector3().subVectors(b, a), len = dir.length(), m = new THREE.Mesh(new THREE.CylinderGeometry(th, th, len, 5), mat);
  m.position.copy(a).addScaledVector(dir, 0.5); m.quaternion.setFromUnitVectors(Y, dir.normalize()); parent.add(m); return m;
}
function bannerTexture(text) {
  const c = document.createElement('canvas'); c.width = 1536; c.height = 300; const x = c.getContext('2d'), cols = ['#ff4d6d', '#ffd166', '#4cc9f0', '#80ed99', '#c77dff', '#ff9f1c'];
  x.strokeStyle = '#6b4a2b'; x.lineWidth = 6; x.beginPath(); x.moveTo(10, 20); x.quadraticCurveTo(768, 150, 1526, 20); x.stroke();
  const n = text.length; let ci = 0;
  for (let i = 0; i < n; i++) {
    if (text[i] === ' ') continue; const t = (i + 0.5) / n, px = 10 + t * 1516, py = (1 - t) * (1 - t) * 20 + 2 * t * (1 - t) * 150 + t * t * 20 + 6;
    x.fillStyle = cols[ci++ % 6]; x.beginPath(); x.moveTo(px - 52, py); x.lineTo(px + 52, py); x.lineTo(px, py + 150); x.fill();
    x.fillStyle = '#fff'; x.font = 'bold 70px "Trebuchet MS",sans-serif'; x.textAlign = 'center'; x.fillText(text[i], px, py + 78);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,230,140,1)'); g.addColorStop(0.35, 'rgba(255,200,80,.45)'); g.addColorStop(1, 'rgba(255,190,60,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
}

export function buildDecor(scene) {
  const { h, d } = ROOM; const g = new THREE.Group(), photoMeshes = [], sway = [], balloons = [];
  const wood = std(0xb08850, 0.8), cord = std(0xc9a66b, 0.9);

  // ---- printed photos pinned on strings hanging from the ceiling ----
  const lines = [{ z: 5.2, y: 4.55 }, { z: -1.2, y: 4.55 }, { z: -6.3, y: 4.55 }], X1 = 8.8, SAG = 2.0, nPh = PHOTOS.length;
  const yAt = (L, x) => L.y - SAG * (1 - (x / X1) ** 2);
  lines.forEach(L => {
    const pts = []; for (let i = 0; i <= 24; i++) { const x = -X1 + (2 * X1 * i) / 24; pts.push(new THREE.Vector3(x, yAt(L, x), L.z)); }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.01, 5), cord));
    [-X1, X1].forEach(x => line(g, new THREE.Vector3(x, h, L.z), new THREE.Vector3(x, yAt(L, x), L.z), 0.012, cord));
  });
  const per = Math.ceil(nPh / 3) || 1, paper = std(0xfafafa, 0.55);
  PHOTOS.forEach((p, i) => {
    const L = lines[i % 3], idx = Math.floor(i / 3), x = -7.0 + ((idx + 0.5) / per) * 14 + (i % 3 - 1) * 0.3;
    const grp = new THREE.Group(); grp.position.set(x, yAt(L, x), L.z); grp.rotation.y = ((i * 37) % 10 - 5) * 0.07; grp.rotation.z = ((i * 53) % 10 - 5) * 0.012;
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.68, 0.012), paper); sheet.position.y = -0.36; grp.add(sheet);
    const tex = texLoader.load(p.url, t => { const a = t.image.width / t.image.height; if (a > 1) { t.repeat.x = 1 / a; t.offset.x = (1 - 1 / a) / 2; } else { t.repeat.y = a; t.offset.y = (1 - a) / 2; } });
    tex.colorSpace = THREE.SRGBColorSpace;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.47, 0.47), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.35 }));
    face.position.set(0, -0.32, 0.0075); face.userData = { src: p.url, caption: p.title }; grp.add(face); photoMeshes.push(face);
    [-0.008, 0.008].forEach(z => { const peg = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.1, 0.02), wood); peg.position.set(0, -0.02, z * 1.6); grp.add(peg); });
    g.add(grp); sway.push({ o: grp, ph: i * 1.3, r0: grp.rotation.z });
  });

  // ---- yellow bulbs: string lights + pendant bulbs ----
  const bulbs = [];
  [6.8, 0.6, -5.2].forEach(z => {
    const pts = []; for (let i = 0; i <= 40; i++) { const x = -11.5 + (23 * i) / 40; pts.push(new THREE.Vector3(x, h - 0.1 - 0.55 * (1 - (x / 11.5) ** 2), z)); }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.01, 5), std(0x111111)));
    for (let x = -10.9; x <= 11; x += 1.2) bulbs.push([x, h - 0.1 - 0.55 * (1 - (x / 11.5) ** 2) - 0.12, z, 1]);
  });
  [[-7, 3, 1.1], [0, 3.5, 1.5], [7, 3, 0.9], [-3.5, -3, 1.3], [4, -2.5, 1.6], [10, -4, 1.0], [-10, 0, 1.2]].forEach(([x, z, len]) => {
    line(g, new THREE.Vector3(x, h, z), new THREE.Vector3(x, h - len, z), 0.01, std(0x111111)); bulbs.push([x, h - len - 0.14, z, 1.7]);
  });
  const inst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshStandardMaterial({ color: 0xfff2b0, emissive: 0xffc533, emissiveIntensity: 2.4 }), bulbs.length), m4 = new THREE.Object3D();
  const gp = new Float32Array(bulbs.length * 3);
  bulbs.forEach(([x, y, z, s], i) => { m4.position.set(x, y, z); m4.scale.setScalar(s); m4.updateMatrix(); inst.setMatrixAt(i, m4.matrix); gp.set([x, y, z], i * 3); });
  g.add(inst);
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(gp, 3));
  g.add(new THREE.Points(gg, new THREE.PointsMaterial({ map: glowTexture(), size: 0.85, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffd060, fog: false })));

  // ---- banner ----
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 1.21), new THREE.MeshStandardMaterial({ map: bannerTexture('HAPPY BIRTHDAY'), transparent: true, alphaTest: 0.1, side: THREE.DoubleSide }));
  banner.position.set(0, 3.7, -d / 2 + 0.05); g.add(banner);

  // ---- balloons ----
  const cols = [0xff4d6d, 0xffd166, 0x4cc9f0, 0x80ed99, 0xc77dff, 0xff9f1c];
  const wrapTex = genTex('wrap_c.jpg', 1, 1);
  const cluster = (x, z, n = 5) => {
    const grp = new THREE.Group(); grp.position.set(x, 0, z); const wgt = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.22), std(0x333333)); wgt.position.y = 0.04; grp.add(wgt);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283, bx = Math.cos(a) * 0.28, bz = Math.sin(a) * 0.28, by = 2.1 + ((i * 37) % 7) * 0.1;
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 10), new THREE.MeshStandardMaterial({ color: cols[(i + Math.abs(Math.floor(x))) % 6], roughness: 0.25 })); b.scale.y = 1.25; b.position.set(bx, by, bz); grp.add(b);
      line(grp, new THREE.Vector3(0, 0.08, 0), new THREE.Vector3(bx, by - 0.34, bz), 0.005, std(0xdddddd));
    }
    g.add(grp); balloons.push({ o: grp, ph: x + z });
  };
  cluster(-11, 6.5); cluster(11, 6.5, 6); cluster(-2.6, -7.3, 4); cluster(2.8, -7.3, 4); cluster(-11, -2.5, 4); cluster(11.2, -0.6, 4);

  // ---- gifts ----
  const gift = (x, z, s, y, col, rib, solid = true) => {
    const b = new THREE.Group(); b.position.set(x, y, z); b.rotation.y = x * 0.7;
    const bx = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), new THREE.MeshStandardMaterial({ color: col, map: wrapTex, roughness: 0.45 })); bx.position.y = s / 2; b.add(bx);
    [[0.12 * s, s + 0.01, s + 0.01], [s + 0.01, s + 0.01, 0.12 * s]].forEach(sz => { const r = new THREE.Mesh(new THREE.BoxGeometry(...sz), std(rib, 0.4)); r.position.y = s / 2; b.add(r); });
    [-1, 1].forEach(k => { const bow = new THREE.Mesh(new THREE.SphereGeometry(s * 0.14, 8, 8), std(rib, 0.4)); bow.position.set(k * s * 0.12, s * 1.05, 0); bow.scale.set(1.2, 0.8, 0.8); b.add(bow); });
    g.add(b); if (solid) obstacles.push({ minX: x - s / 2 - 0.05, maxX: x + s / 2 + 0.05, minZ: z - s / 2 - 0.05, maxZ: z + s / 2 + 0.05 });
  };
  gift(-9.5, 7, 0.7, 0, 0xe63946, 0xffd166); gift(-9.5, 7, 0.45, 0.7, 0x4361ee, 0xffffff, false); gift(-8.8, 7.2, 0.45, 0, 0x2a9d8f, 0xff9f1c);
  gift(9, 6.8, 0.6, 0, 0xc77dff, 0xffffff); gift(9.7, 7.1, 0.5, 0, 0xffd166, 0xe63946); gift(9.35, 6.95, 0.4, 0.6, 0xff4d6d, 0xffd166, false);
  gift(-1.2, -6.6, 0.5, 0, 0x06d6a0, 0xffffff); gift(3.4, -6.6, 0.55, 0, 0xff9f1c, 0x4361ee);
  scene.add(g);
  return {
    photoMeshes,
    update(t) {
      sway.forEach(s => { s.o.rotation.z = s.r0 + Math.sin(t * 0.9 + s.ph) * 0.05; });
      balloons.forEach(b => { b.o.rotation.z = Math.sin(t * 0.8 + b.ph) * 0.05; b.o.rotation.x = Math.cos(t * 0.6 + b.ph) * 0.05; });
    }
  };
}
