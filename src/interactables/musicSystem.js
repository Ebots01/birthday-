import * as THREE from 'three';
import { obstacles } from '../world/room.js';
const std = (c, r = 0.5, m = 0.1) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const OX = 8.8, OZ = -7.35;
// DJ table + 2 speakers + screen, in the back-right corner
export class MusicSystem {
  constructor(scene) {
    this.pos = new THREE.Vector3(OX, 0, OZ + 2.0); this.cones = []; this.speakers = []; this.fr = 0;
    const g = new THREE.Group(); g.position.set(OX, 0, OZ); scene.add(g);
    const box = (w, h, d, x, y, z, m, p = g) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
    box(2.2, 0.9, 0.7, 0, 0.45, 0, std(0x2d3142, 0.7)); box(2.3, 0.06, 0.78, 0, 0.93, 0, std(0x111111, 0.4));
    this.neon = new THREE.MeshStandardMaterial({ color: 0, emissive: 0xff2d95, emissiveIntensity: 1.5 }); box(2.0, 0.05, 0.02, 0, 0.15, 0.36, this.neon);
    this.platter = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.02, 24), std(0x0a0a0a, 0.3, 0.5)); this.platter.position.set(-0.5, 0.97, 0); g.add(this.platter);
    const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.025, 12), std(0xe63946)); lab.position.y = 0.005; this.platter.add(lab);
    box(0.5, 0.06, 0.4, 0.4, 0.99, 0, std(0x3a3f55)); [0, 1, 2].forEach(i => box(0.06, 0.05, 0.06, 0.24 + i * 0.16, 1.04, 0, std([0xff4d6d, 0xffd166, 0x4cc9f0][i])));
    [-2.1, 2.1].forEach(x => {
      const s = new THREE.Group(); s.position.set(x, 0, 0.1); g.add(s); this.speakers.push(s); box(0.65, 1.4, 0.55, 0, 0.7, 0, std(0x20232e, 0.8), s);
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 24), std(0x111111, 0.4)); w.rotation.x = Math.PI / 2; w.position.set(0, 0.45, 0.29); s.add(w);
      const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 16), std(0x333333, 0.3, 0.5)); tw.rotation.x = Math.PI / 2; tw.position.set(0, 1.05, 0.29); s.add(tw); this.cones.push(w, tw);
    });
    this.cv = document.createElement('canvas'); this.cv.width = 256; this.cv.height = 112; this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace;
    const sc = new THREE.Group(); sc.position.set(0, 1.5, -0.15); sc.rotation.x = -0.15; g.add(sc); box(1.3, 0.62, 0.05, 0, 0, 0, std(0x111111), sc);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.52), new THREE.MeshBasicMaterial({ map: this.tex })); face.position.z = 0.03; sc.add(face);
    obstacles.push({ minX: OX - 1.15, maxX: OX + 1.15, minZ: OZ - 0.4, maxZ: OZ + 0.4 }, { minX: OX - 2.45, maxX: OX - 1.75, minZ: OZ - 0.2, maxZ: OZ + 0.4 }, { minX: OX + 1.75, maxX: OX + 2.45, minZ: OZ - 0.2, maxZ: OZ + 0.4 });
  }
  update(dt, time, audio) {
    const lvl = audio.playing ? audio.level : 0;
    this.cones.forEach(c => c.scale.set(1 + lvl * 0.25, 1, 1 + lvl * 0.25)); this.speakers.forEach(s => s.scale.setScalar(1 + lvl * 0.03));
    if (audio.playing) this.platter.rotation.y += dt * 3.5;
    this.neon.emissive.setHSL((time * 0.2) % 1, 1, 0.55); this.neon.emissiveIntensity = audio.playing ? 1 + lvl * 2 : 0.6;
    if (++this.fr % 3) return;
    const x = this.cv.getContext('2d'); x.fillStyle = '#0b1020'; x.fillRect(0, 0, 256, 112);
    x.fillStyle = '#7cf29a'; x.font = 'bold 17px monospace'; x.textAlign = 'center'; x.fillText((audio.playing ? '♪ ' : '■ ') + (audio.title || 'Music System'), 128, 24, 240);
    for (let i = 0; i < 16; i++) { const v = audio.playing && audio.data ? audio.data[2 + i * 2] / 255 : 0.04, hh = 8 + v * 62; x.fillStyle = `hsl(${i * 14 + 150},90%,60%)`; x.fillRect(14 + i * 15, 104 - hh, 11, hh); }
    this.tex.needsUpdate = true;
  }
}
