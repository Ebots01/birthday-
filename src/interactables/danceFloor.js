import * as THREE from 'three';
import { ROOM } from '../world/room.js';

// Back-left: flashing 4x4 floor, disco ball, spotlights, pole, and the dance show (crew = Rahul + 3 girls).
export class DanceFloor {
  constructor(scene, crew) {
    this.c = new THREE.Vector3(-6.5, 0, -4.5); this.crew = crew; this.mode = null; this.hold = false; this.tiles = []; this.jt = 0; this.thrown = false;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const m = new THREE.MeshStandardMaterial({ color: 0x222233, emissive: 0x222233, emissiveIntensity: 0.2, roughness: 0.3 });
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.87, 0.04, 0.87), m); t.position.set(this.c.x + (i - 1.5) * 0.9, 0.02, this.c.z + (j - 1.5) * 0.9); scene.add(t); this.tiles.push(m);
    }
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), new THREE.MeshStandardMaterial({ color: 0x222222 })); cord.position.set(this.c.x, ROOM.h - 0.5, this.c.z); scene.add(cord);
    this.ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 1), new THREE.MeshStandardMaterial({ color: 0xd8d8e8, metalness: 0.95, roughness: 0.12, flatShading: true, emissive: 0x222244 })); this.ball.position.set(this.c.x, ROOM.h - 1.05, this.c.z); scene.add(this.ball);
    this.spots = [[0xff4fd8, -2.2, 2], [0x4fd8ff, 2.2, -2]].map(([col, dx, dz]) => {
      const s = new THREE.SpotLight(col, 0, 12, 0.7, 0.6, 1.2); s.position.set(this.c.x + dx, ROOM.h - 0.4, this.c.z + dz); s.target.position.copy(this.c); scene.add(s, s.target); return s;
    });
    // pole (only visible in the pole show)
    this.pole = new THREE.Group(); const metal = new THREE.MeshStandardMaterial({ color: 0xcfd3dd, metalness: 0.9, roughness: 0.2 });
    const pm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, ROOM.h - 0.5, 12), metal); pm.position.y = (ROOM.h - 0.5) / 2; this.pole.add(pm);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.05, 20), metal); base.position.y = 0.05; this.pole.add(base);
    this.pole.position.copy(this.c); this.pole.visible = false; scene.add(this.pole);
    // flying jacket (the jacket-toss gag; he stays dressed)
    this.fly = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.18, 0.34), new THREE.MeshStandardMaterial({ color: 0xc1121f })); this.fly.visible = false; scene.add(this.fly); this.flyT = 0;
    this.slots = [[0, 0], [-1.3, 0.7], [1.3, 0.7], [0, -1.4]];
  }
  setMode(m) { this.mode = m; this.pole.visible = m === 'pole'; this.jt = 0; this.thrown = false; this.fly.visible = false; this.crew[0].setJacket(true); this.crew[0].sub = 0; }
  update(dt, time, audio, me) {
    const lvl = audio.playing ? audio.level : 0, play = audio.playing;
    this.tiles.forEach((m, i) => {
      if (play) { const h = (time * 0.3 + i * 0.07) % 1; m.color.setHSL(h, 0.9, 0.5); m.emissive.setHSL(h, 1, 0.5); m.emissiveIntensity = 0.4 + lvl * 0.7; }
      else { m.color.set(0x222233); m.emissive.set(0x222233); m.emissiveIntensity = 0.2; }
    });
    this.ball.rotation.y += dt * (play ? 1.2 : 0.3);
    this.spotI = (this.spotI || 0) + ((play ? 55 + lvl * 25 : 0) - (this.spotI || 0)) * Math.min(1, dt * 3);
    this.spots.forEach((s, i) => { s.intensity = this.spotI; s.target.position.set(this.c.x + Math.sin(time * 1.3 + i * 2) * 1.5, 0, this.c.z + Math.cos(time * 0.9 + i) * 1.2); });
    if (this.hold) return;
    const C = this.c, [r, g1, g2, g3] = this.crew, girls = [g1, g2, g3], m = this.mode;
    crewManual(this.crew);
    const put = (p, x, z, mode, fx, fz) => { p.pos.set(x, 0, z); p.mode = mode; p.faceX = fx; p.faceZ = fz; };
    if (m === 'pole') {
      const a = time * 1.1; put(r, C.x + Math.cos(a) * 0.55, C.z + Math.sin(a) * 0.55, 'pole', C.x, C.z);
      girls.forEach((p, i) => { const b = -time * 0.5 + i * 2.09; put(p, C.x + Math.cos(b) * 1.7, C.z + Math.sin(b) * 1.7, 'dance', C.x, C.z); });
    } else if (m === 'jacket') {
      put(r, C.x, C.z, 'jacket', me.x, me.z); girls.forEach((p, i) => put(p, C.x + (i - 1) * 1.4, C.z + 1.3 - Math.abs(i - 1) * 0.5, i === 1 ? 'clap' : 'cheer', me.x, me.z));
      this.jt += dt; const cyc = this.jt % 9;
      if (cyc < 0.3 && this.thrown) { this.thrown = false; r.setJacket(true); r.sub = 0; this.fly.visible = false; }
      if (!this.thrown && cyc > 3.6) { this.thrown = true; r.setJacket(false); r.sub = 1; this.flyT = 0; this.flyFrom = new THREE.Vector3(r.pos.x, 1.4, r.pos.z); this.fly.visible = true; }
      if (this.thrown && this.flyT < 1) { this.flyT = Math.min(1, this.flyT + dt * 0.9); const k = this.flyT, e = k * k * (3 - 2 * k);
        this.fly.position.set(this.flyFrom.x + (C.x + 2.4 - this.flyFrom.x) * e, this.flyFrom.y * (1 - e) + 0.1 * e + Math.sin(Math.PI * k) * 1.6, this.flyFrom.z + (C.z + 1.4 - this.flyFrom.z) * e); this.fly.rotation.set(k * 9, k * 7, 0); if (k >= 1) this.fly.rotation.set(0, 1, 0); }
    } else if (m === 'bhoj') {
      put(r, C.x, C.z + 0.2, 'bhoj', me.x, me.z); [[-1.3, 0.3], [1.3, 0.3], [0, 1.4]].forEach(([dx, dz], i) => put(girls[i], C.x + dx, C.z + dz, 'bhoj', me.x, me.z));
    } else {
      this.crew.forEach((p, i) => put(p, C.x + this.slots[i][0], C.z + this.slots[i][1], play ? 'dance' : 'idle', me.x, me.z));
    }
  }
}
function crewManual(crew) { crew.forEach(p => { p.manual = true; p.target = null; }); }
