import * as THREE from 'three';
import { ROOM, obstacles } from './room.js';
import { tex } from '../core/tex.js';

// More furniture: armchairs, dining table with snacks, sideboard, consoles, side tables with lamps, 2nd bookshelf, paintings.
export function buildFurniture2(scene) {
  const { w, d } = ROOM, g = new THREE.Group();
  const std = (c, r = 0.7) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
  const wood = new THREE.MeshStandardMaterial({ color: 0x9a6a46, map: tex('wood_c.jpg', 1.5, 1.5), roughness: 0.55 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x5a3a26, map: tex('wood_c.jpg', 1.5, 1.5), roughness: 0.5 });
  const box = (p, bw, bh, bd, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), m); o.position.set(x, y, z); p.add(o); return o; };
  const cyl = (p, rt, rb, hh, x, y, z, m, s = 18) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, hh, s), m); o.position.set(x, y, z); p.add(o); return o; };
  const ball = (p, r, x, y, z, m) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), m); o.position.set(x, y, z); p.add(o); return o; };
  const ob = (x, z, hw, hd) => obstacles.push({ minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd });
  const flame = new THREE.MeshBasicMaterial({ color: 0xffc34d }), cream = std(0xfff1d0, 0.6);
  const candle = (p, x, y, z, hh = 0.25) => { cyl(p, 0.03, 0.03, hh, x, y + hh / 2, z, cream, 8); ball(p, 0.028, x, y + hh + 0.035, z, flame).scale.y = 1.6; };
  const flowers = (p, x, y, z, n = 6) => { cyl(p, 0.09, 0.07, 0.3, x, y + 0.15, z, std(0x3d7ea6, 0.25)); for (let i = 0; i < n; i++) { const a = i * 1.1; ball(p, 0.09, x + Math.cos(a) * 0.1, y + 0.42 + (i % 2) * 0.05, z + Math.sin(a) * 0.1, std([0xff4d6d, 0xffd166, 0xff8fab, 0xc77dff, 0xffffff][i % 5], 0.8)); } ball(p, 0.1, x, y + 0.34, z, std(0x2a9d5d, 0.9)); };

  const armchair = (x, z, ry, col) => {
    const a = new THREE.Group(), m = std(col, 0.85);
    box(a, 0.85, 0.3, 0.85, 0, 0.3, 0, m); box(a, 0.85, 0.62, 0.18, 0, 0.74, -0.34, m); [-0.34, 0.34].forEach(s => box(a, 0.16, 0.38, 0.8, s, 0.53, 0.02, m)); box(a, 0.6, 0.12, 0.6, 0, 0.5, 0.06, std(col + 0x151515, 0.9));
    [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]].forEach(([lx, lz]) => box(a, 0.06, 0.15, 0.06, lx, 0.08, lz, dark));
    a.position.set(x, 0, z); a.rotation.y = ry; g.add(a); ob(x, z, 0.5, 0.5);
  };
  armchair(-9.1, -1.9, -Math.PI / 2, 0x8d2f3a); armchair(-9.1, 1.4, -Math.PI / 2, 0x2f6f5e);
  cyl(g, 0.34, 0.34, 0.4, -8.3, 0.2, -0.25, std(0xc9a66b, 0.9)); ob(-8.3, -0.25, 0.36, 0.36);

  // dining table + 6 chairs + snacks
  const t = new THREE.Group(); t.position.set(6.6, 0, 0.6); g.add(t);
  box(t, 3.4, 0.08, 1.3, 0, 0.78, 0, wood); [[-1.55, -0.55], [1.55, -0.55], [-1.55, 0.55], [1.55, 0.55]].forEach(([lx, lz]) => box(t, 0.1, 0.76, 0.1, lx, 0.38, lz, dark));
  box(t, 3.5, 0.025, 0.5, 0, 0.83, 0, std(0xfff7e6, 0.9));
  [-1, 0, 1].forEach(ix => [-1, 1].forEach(iz => {
    const c = new THREE.Group(); c.position.set(ix * 1.0, 0, iz * 0.95); c.rotation.y = iz > 0 ? Math.PI : 0; t.add(c);
    box(c, 0.46, 0.06, 0.46, 0, 0.46, 0, wood); box(c, 0.46, 0.52, 0.05, 0, 0.74, -0.22, wood); [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(([lx, lz]) => box(c, 0.05, 0.44, 0.05, lx, 0.22, lz, dark));
    cyl(t, 0.16, 0.15, 0.015, ix * 1.0, 0.84, iz * 0.4, std(0xffffff, 0.3)); cyl(t, 0.035, 0.03, 0.1, ix * 1.0 + 0.2, 0.9, iz * 0.38, std(0xbfe6ff, 0.1), 10);
  }));
  cyl(t, 0.5, 0.5, 0.02, 0, 0.855, 0, std(0xd8d8e0, 0.2), 24);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283, cx = Math.cos(a) * 0.32, cz = Math.sin(a) * 0.32; cyl(t, 0.045, 0.035, 0.06, cx, 0.9, cz, std([0xffd166, 0x8d5524, 0xff8fab][i % 3], 0.8), 10); ball(t, 0.05, cx, 0.95, cz, std([0xff8fab, 0xfff3dc, 0x7bdff2][i % 3], 0.5)); }
  cyl(t, 0.2, 0.12, 0.12, 1.3, 0.88, 0, std(0xc8553d, 0.6)); [0, 1, 2].forEach(i => ball(t, 0.065, 1.3 + (i - 1) * 0.08, 0.99, (i % 2) * 0.05, std([0xd90429, 0xff9f1c, 0x80ed99][i], 0.4)));
  candle(t, -1.3, 0.85, 0.1); candle(t, -1.3, 0.85, -0.1, 0.32); ob(6.6, 0.6, 1.95, 1.25);

  // sideboard on the back wall
  const sb = new THREE.Group(); sb.position.set(0, 0, -d / 2 + 0.3); g.add(sb);
  box(sb, 3.4, 0.9, 0.5, 0, 0.45, 0, dark); box(sb, 3.5, 0.05, 0.56, 0, 0.925, 0, wood); [-1.1, 0, 1.1].forEach(x => box(sb, 0.98, 0.7, 0.02, x, 0.45, 0.26, wood));
  flowers(sb, -1.2, 0.95, 0, 7); candle(sb, 0.7, 0.95, 0.05); candle(sb, 0.95, 0.95, -0.05, 0.32); box(sb, 0.4, 0.3, 0.03, 0.0, 1.12, -0.1, std(0xffd166, 0.5)); ob(0, -d / 2 + 0.3, 1.75, 0.3);

  // console tables near the door + side tables with lamps
  [-5, 5].forEach(x => { const c = new THREE.Group(); c.position.set(x, 0, d / 2 - 0.35); g.add(c); box(c, 1.6, 0.06, 0.45, 0, 0.8, 0, wood); [[-0.7, -0.15], [0.7, -0.15], [-0.7, 0.15], [0.7, 0.15]].forEach(([lx, lz]) => box(c, 0.06, 0.78, 0.06, lx, 0.39, lz, dark)); flowers(c, x < 0 ? -0.3 : 0.3, 0.83, 0, 6); ob(x, d / 2 - 0.35, 0.85, 0.3); });
  [-8.25, -4.75].forEach(x => {
    const s = new THREE.Group(); s.position.set(x, 0, 2.1); g.add(s); cyl(s, 0.3, 0.3, 0.04, 0, 0.6, 0, wood, 20); cyl(s, 0.04, 0.04, 0.58, 0, 0.3, 0, dark, 8); cyl(s, 0.2, 0.2, 0.03, 0, 0.02, 0, dark, 16);
    cyl(s, 0.06, 0.09, 0.22, 0, 0.73, 0, std(0xb08850, 0.4), 12); cyl(s, 0.1, 0.19, 0.24, 0, 0.94, 0, new THREE.MeshStandardMaterial({ color: 0xffe3a8, emissive: 0xffc566, emissiveIntensity: 1.4 }), 16); ob(x, 2.1, 0.32, 0.32);
  });

  // second bookshelf (right wall)
  const sh = new THREE.Group(); sh.position.set(w / 2 - 0.3, 0, -1.2); sh.rotation.y = -Math.PI / 2; g.add(sh);
  box(sh, 0.5, 2.4, 0.08, 0, 1.2, -1.1, dark); box(sh, 0.5, 2.4, 0.08, 0, 1.2, 1.1, dark); box(sh, 0.08, 2.4, 2.2, -0.21, 1.2, 0, dark);
  for (let i = 0; i < 5; i++) { box(sh, 0.5, 0.06, 2.2, 0, 0.05 + i * 0.58, 0, dark); for (let j = 0; j < 7; j++) box(sh, 0.28, 0.4 + (j % 3) * 0.05, 0.18, 0, 0.3 + i * 0.58, -0.9 + j * 0.28, std([0x457b9d, 0xe9c46a, 0xe63946, 0x2a9d8f, 0xf4a261][(i * 2 + j) % 5])); }
  obstacles.push({ minX: w / 2 - 0.6, maxX: w / 2, minZ: -2.4, maxZ: 0 });

  // paintings on the front wall
  const art = seed => { const c = document.createElement('canvas'); c.width = 256; c.height = 192; const x = c.getContext('2d'); let s = seed; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    x.fillStyle = `hsl(${r() * 360},40%,${40 + r() * 30}%)`; x.fillRect(0, 0, 256, 192); for (let i = 0; i < 14; i++) { x.fillStyle = `hsla(${r() * 360},70%,${35 + r() * 40}%,.85)`; x.beginPath(); if (i % 2) x.arc(r() * 256, r() * 192, 15 + r() * 55, 0, 7); else x.rect(r() * 220, r() * 160, 20 + r() * 90, 15 + r() * 60); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  [[-8.6, 11], [-5, 12], [5, 13], [8.6, 14]].forEach(([x, sd]) => { const p = new THREE.Group(); p.position.set(x, 2.4, d / 2 - 0.05); p.rotation.y = Math.PI; g.add(p); box(p, 1.7, 1.3, 0.06, 0, 0, 0, dark); const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.1), new THREE.MeshStandardMaterial({ map: art(sd), roughness: 0.6 })); pl.position.z = 0.035; p.add(pl); });
  scene.add(g);
}
