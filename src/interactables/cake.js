import * as THREE from 'three';
import { obstacles } from '../world/room.js';

export const CAKE_POS = new THREE.Vector3(0, 0.52, -4.5);   // cake centre on the chair seat
export const TABLE_POS = new THREE.Vector3(1.25, 0, -4.5);  // side table with the plate
const Y = new THREE.Vector3(0, 1, 0);
const std = (c, r = 0.7) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
// bottom y, height, colour  (sponge / cream / sponge / pink frosting) - visible on every cut face
const LAYERS = [[0, 0.14, 0xe0a96d], [0.14, 0.05, 0xfff3dc], [0.19, 0.14, 0xe0a96d], [0.33, 0.07, 0xff8fab]];

export class Cake {
  constructor(scene) {
    this.scene = scene; this.N = 8; this.R = 0.4; this.lit = true; this.cutCount = 0; this.slices = []; this.anims = []; this.blowT = -1;
    const wood = std(0x7a4d2e, 0.8), chair = new THREE.Group();
    const bx = (w, h, d, x, y, z, m, p = chair) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    bx(0.9, 0.06, 0.9, 0, 0.49, 0, wood); bx(0.9, 0.72, 0.06, 0, 0.88, -0.42, wood);
    [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]].forEach(([x, z]) => bx(0.06, 0.46, 0.06, x, 0.23, z, wood));
    chair.position.set(CAKE_POS.x, 0, CAKE_POS.z); scene.add(chair);
    obstacles.push({ minX: -0.5, maxX: 0.5, minZ: -5, maxZ: -4 });

    const table = new THREE.Group(), cyl = (r, h, y, m) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), m); o.position.y = y; o.castShadow = o.receiveShadow = true; table.add(o); };
    cyl(0.36, 0.04, 0.6, wood); cyl(0.04, 0.58, 0.29, wood); cyl(0.2, 0.03, 0.015, wood);
    cyl(0.3, 0.015, 0.633, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.3 }));
    table.position.set(TABLE_POS.x, 0, TABLE_POS.z); scene.add(table);
    obstacles.push({ minX: 0.88, maxX: 1.62, minZ: -4.86, maxZ: -4.14 });

    // cake made of 8 separate wedge slices
    this.group = new THREE.Group(); this.group.position.copy(CAKE_POS); scene.add(this.group);
    const step = Math.PI * 2 / this.N;
    for (let k = 0; k < this.N; k++) {
      const s = new THREE.Group(); s.userData = { k, theta: (k + 0.5) * step, removed: false };
      LAYERS.forEach(([y0, hh, col]) => {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(this.R, this.R, hh, 4, 1, false, k * step, step), std(col, 0.6));
        m.position.y = y0 + hh / 2; m.castShadow = m.receiveShadow = true; m.userData.k = k; s.add(m);
      });
      const berry = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), std(0xd90429, 0.3));
      berry.position.set(Math.sin(s.userData.theta) * 0.27, 0.43, Math.cos(s.userData.theta) * 0.27); berry.userData.k = k; s.add(berry);
      this.group.add(s); this.slices.push(s);
    }
    // candles + flames
    this.candles = new THREE.Group(); this.flames = [];
    for (let i = 0; i < 3; i++) {
      const a = i * 2.094, x = Math.sin(a) * 0.14, z = Math.cos(a) * 0.14;
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.16, 8), std([0x4da3ff, 0xffd166, 0x06d6a0][i])); st.position.set(x, 0.48, z);
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffb703 })); fl.scale.y = 1.7; fl.position.set(x, 0.58, z);
      this.candles.add(st, fl); this.flames.push(fl);
    }
    this.light = new THREE.PointLight(0xffa640, 1.6, 3.5, 1.8); this.light.position.set(0, 0.7, 0);
    this.group.add(this.candles, this.light);
  }
  get busy() { return this.anims.length > 0; }
  get topCenter() { return new THREE.Vector3(CAKE_POS.x, CAKE_POS.y + 0.4, CAKE_POS.z); }
  freeSlices() { return this.slices.filter(s => !s.userData.removed); }
  nearestFree(theta) {
    const T = Math.PI * 2, th = ((theta % T) + T) % T; let best = null, bd = 9;
    for (const s of this.freeSlices()) { let dd = Math.abs(s.userData.theta - th); dd = Math.min(dd, T - dd); if (dd < bd) { bd = dd; best = s.userData.k; } }
    return best;
  }
  blow() { this.lit = false; this.blowT = 0; }
  cut(k) {
    const s = this.slices[k]; s.userData.removed = true; const idx = this.cutCount++;
    this.scene.attach(s);
    const from = s.position.clone(), sc = 0.7, ry1 = Math.PI * 0.75 + idx * 0.7;
    const cen = new THREE.Vector3(Math.sin(s.userData.theta), 0, Math.cos(s.userData.theta)).multiplyScalar(0.22 * sc).applyAxisAngle(Y, ry1);
    const to = new THREE.Vector3(TABLE_POS.x, 0.645 + idx * 0.09, TABLE_POS.z).sub(cen);
    return new Promise(res => this.anims.push({ s, from, to, ry0: s.rotation.y, ry1, sc, t: 0, dur: 1.2, res }));
  }
  update(dt, time) {
    if (this.lit) { this.flames.forEach((f, i) => { f.scale.y = 1.7 + Math.sin(time * 18 + i * 2) * 0.25; }); this.light.intensity = 1.6 + Math.sin(time * 21) * 0.3; }
    else if (this.blowT >= 0) {
      this.blowT += dt; const k = Math.max(0, 1 - this.blowT / 0.5);
      this.flames.forEach(f => f.scale.set(k, 1.7 * k, k)); this.light.intensity = 1.6 * k;
      if (this.blowT > 0.7) { this.group.remove(this.candles); this.light.intensity = 0; this.blowT = -1; }
    }
    for (let i = this.anims.length - 1; i >= 0; i--) {
      const a = this.anims[i]; a.t += dt; const p = Math.min(1, a.t / a.dur), e = p * p * (3 - 2 * p);
      a.s.position.lerpVectors(a.from, a.to, e); a.s.position.y += Math.sin(Math.PI * p) * 0.4;
      a.s.rotation.y = a.ry0 + (a.ry1 - a.ry0) * e; a.s.rotation.z = Math.sin(Math.PI * p) * 0.35; a.s.scale.setScalar(1 + (a.sc - 1) * e);
      if (p >= 1) { this.anims.splice(i, 1); a.res(); }
    }
  }
}
