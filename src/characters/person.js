import * as THREE from 'three';
const M = (c, r = 0.75) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const wrap = a => ((a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 12);

// Rounded low-poly person: girls (skirt, long hair) and Rahul (face photo on his head, jacket).
export class Person {
  constructor(o = {}) {
    this.name = o.name || ''; const g = this.group = new THREE.Group(), b = this.body = new THREE.Group(); g.add(b);
    const skin = M(o.skin ?? 0xf0c09a, 0.6), shirt = M(o.shirt ?? 0xff6f91), bottom = M(o.pants ?? 0x33415c, 0.85), hair = M(o.hair ?? 0x2b1d14, 0.55), shoe = M(o.shoes ?? 0x222222, 0.5);
    const mk = (geo, m, x = 0, y = 0, z = 0, p = b) => { const s = new THREE.Mesh(geo, m); s.position.set(x, y, z); p.add(s); return s; };
    mk(cap(0.21, 0.36), shirt, 0, 1.05, 0).scale.set(1.25, 1, 0.8);
    mk(new THREE.CylinderGeometry(0.07, 0.08, 0.14, 10), skin, 0, 1.45, 0);
    mk(new THREE.SphereGeometry(0.27, 24, 18), skin, 0, 1.72, 0);
    const cp = mk(new THREE.SphereGeometry(0.285, 20, 10, 0, Math.PI * 2, 0, Math.PI * (o.long ? 0.52 : 0.42)), hair, 0, 1.73, -0.015); cp.rotation.x = -0.12;
    if (o.long) mk(cap(0.2, 0.5), hair, 0, 1.46, -0.15).scale.set(1.25, 1, 0.6);
    if (o.face) {                                      // Rahul: photo wrapped on the front of the head
      const fm = new THREE.MeshStandardMaterial({ map: o.face, roughness: 0.55, emissive: 0xffffff, emissiveMap: o.face, emissiveIntensity: 0.25 });
      mk(new THREE.SphereGeometry(0.275, 24, 18, Math.PI / 2 - 0.9, 1.8, Math.PI / 2 - 1.0, 1.75), fm, 0, 1.72, 0.002);
    } else {
      const dark = M(0x1d130d, 0.4); mk(new THREE.SphereGeometry(0.03, 8, 8), dark, -0.09, 1.74, 0.24); mk(new THREE.SphereGeometry(0.03, 8, 8), dark, 0.09, 1.74, 0.24);
      mk(new THREE.SphereGeometry(0.035, 8, 8), M(0xd9807a), 0, 1.65, 0.26).scale.set(2, 0.6, 0.6);
    }
    const limb = (geo, m, x, y, drop) => { const p = new THREE.Group(); p.position.set(x, y, 0); b.add(p); mk(geo, m, 0, -drop, 0, p); return p; };
    this.armL = limb(cap(0.065, 0.46), skin, -0.36, 1.33, 0.3); this.armR = limb(cap(0.065, 0.46), skin, 0.36, 1.33, 0.3);
    this.legL = limb(cap(0.085, 0.52), o.skirt ? skin : bottom, -0.13, 0.72, 0.36); this.legR = limb(cap(0.085, 0.52), o.skirt ? skin : bottom, 0.13, 0.72, 0.36);
    [this.legL, this.legR].forEach(l => mk(new THREE.SphereGeometry(0.11, 12, 8), shoe, 0, -0.72, 0.05, l).scale.set(0.95, 0.65, 1.8));
    if (o.skirt) mk(new THREE.CylinderGeometry(0.22, 0.42, 0.46, 24, 1, true), new THREE.MeshStandardMaterial({ color: o.skirtColor ?? 0x8338ec, side: THREE.DoubleSide, roughness: 0.8 }), 0, 0.58, 0);
    this.jacketMeshes = [];
    if (o.jacket) {
      const jm = M(o.jacket, 0.5);
      this.jacketMeshes.push(mk(cap(0.235, 0.34), jm, 0, 1.05, 0), mk(cap(0.09, 0.4), jm, 0, -0.3, 0, this.armL), mk(cap(0.09, 0.4), jm, 0, -0.3, 0, this.armR));
      this.jacketMeshes[0].scale.set(1.25, 1, 0.85);
    }
    g.scale.setScalar(o.scale ?? 1);
    Object.assign(this, { mode: 'idle', base: 'idle', sub: 0, target: null, manual: false, tt: Math.random() * 10, heading: 0, faceX: null, faceZ: null, moving: false });
  }
  setLabel(text) {                                    // name tag floating above the head
    if (!this.lbl) {
      this.lcv = document.createElement('canvas'); this.lcv.width = 256; this.lcv.height = 64; this.ltex = new THREE.CanvasTexture(this.lcv); this.ltex.colorSpace = THREE.SRGBColorSpace;
      this.lbl = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.ltex, transparent: true })); this.lbl.scale.set(1.5, 0.375, 1); this.lbl.position.y = 2.5; this.lbl.renderOrder = 9; this.group.add(this.lbl);
    }
    const x = this.lcv.getContext('2d'); x.clearRect(0, 0, 256, 64); x.fillStyle = 'rgba(20,12,8,.72)'; x.beginPath(); if (x.roundRect) x.roundRect(4, 6, 248, 52, 26); else x.rect(4, 6, 248, 52); x.fill();
    x.fillStyle = '#fff'; x.font = 'bold 30px "Trebuchet MS",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 128, 33, 232); this.ltex.needsUpdate = true;
  }
  setJacket(on) { this.jacketMeshes.forEach(m => { m.visible = on; }); }
  get pos() { return this.group.position; }
  say(text, ms = 3000) {
    if (!this.spr) {
      this.cv = document.createElement('canvas'); this.cv.width = 512; this.cv.height = 128; this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace;
      this.spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex, depthTest: false, transparent: true })); this.spr.scale.set(2.6, 0.65, 1); this.spr.position.y = 3.05; this.spr.renderOrder = 10; this.group.add(this.spr);
    }
    const x = this.cv.getContext('2d'); x.clearRect(0, 0, 512, 128); x.fillStyle = '#fff'; x.strokeStyle = '#2b1d14'; x.lineWidth = 6;
    x.beginPath(); if (x.roundRect) x.roundRect(6, 6, 500, 100, 24); else x.rect(6, 6, 500, 100); x.fill(); x.stroke(); x.fillStyle = '#2b1d14'; x.font = 'bold 34px "Trebuchet MS",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 256, 57, 480);
    this.tex.needsUpdate = true; this.spr.visible = true; clearTimeout(this.sh); this.sh = setTimeout(() => { this.spr.visible = false; }, ms);
  }
  update(dt) {
    const g = this.group; this.tt += dt; const T = this.tt; let mode = this.manual ? this.mode : this.base; this.moving = false;
    let wantH = null;
    if (!this.manual && this.target) {
      const dx = this.target.x - g.position.x, dz = this.target.z - g.position.z, d = Math.hypot(dx, dz);
      if (d > 0.08) { const sp = Math.min(d / dt, 2.2); g.position.x += dx / d * sp * dt; g.position.z += dz / d * sp * dt; wantH = Math.atan2(dx, dz); mode = 'walk'; this.moving = true; } else this.target = null;
    }
    if (wantH === null && this.faceX !== null) wantH = Math.atan2(this.faceX - g.position.x, this.faceZ - g.position.z);
    if (wantH !== null) this.heading += wrap(wantH - this.heading) * Math.min(1, dt * 8);
    g.rotation.y = this.heading;
    const b = this.body, aL = this.armL.rotation, aR = this.armR.rotation, lL = this.legL.rotation, lR = this.legR.rotation;
    b.rotation.set(0, 0, 0); b.position.set(0, 0, 0); aL.set(0, 0, 0); aR.set(0, 0, 0); lL.set(0, 0, 0); lR.set(0, 0, 0);
    const s = Math.sin, sub = this.sub;
    switch (mode) {
      case 'walk': { const w = s(T * 9) * 0.7; lL.x = w; lR.x = -w; aL.x = -w * 0.8; aR.x = w * 0.8; b.position.y = Math.abs(w) * 0.05; break; }
      case 'clap': { const c = 0.45 + 0.25 * s(T * 12); aL.x = aR.x = -1.35; aL.z = c; aR.z = -c; b.position.y = Math.abs(s(T * 6)) * 0.04; break; }
      case 'wave': aR.x = -2.8 + s(T * 10) * 0.35; aR.z = -0.3; aL.x = s(T * 1.5) * 0.05; break;
      case 'cheer': aL.x = aR.x = -2.8 + s(T * 10) * 0.3; b.position.y = Math.abs(s(T * 5)) * 0.12; lL.x = s(T * 5) * 0.2; lR.x = -lL.x; break;
      case 'dance': { const q = s(T * 7); aL.x = -2.4 + q * 0.7; aR.x = -2.4 - q * 0.7; aL.z = -0.35; aR.z = 0.35; lL.x = q * 0.4; lR.x = -q * 0.4; b.position.y = Math.abs(q) * 0.14; b.rotation.y = s(T * 3.5) * 0.5; break; }
      case 'pole': { aR.x = -2.9; aR.z = -0.15; aL.x = -0.8 + s(T * 3) * 0.6; aL.z = 0.5; b.rotation.z = -0.22; b.rotation.y = s(T * 2) * 0.4; lL.x = s(T * 4) * 0.6 - 0.3; lR.x = -s(T * 4) * 0.5; b.position.y = Math.abs(s(T * 2)) * 0.1; break; }
      case 'jacket': { const f = sub ? 11 : 7; b.rotation.z = s(T * f) * 0.14; b.rotation.y = s(T * f * 0.5) * 0.4; if (sub) { aL.x = aR.x = -2.6 + s(T * 8) * 0.4; } else { aL.x = -1.4; aL.z = 0.5; aR.x = -2.3 + s(T * 4) * 0.4; } lL.x = s(T * f) * 0.4; lR.x = -lL.x; b.position.y = Math.abs(s(T * f)) * 0.1; break; }
      case 'bhoj': { const q = s(T * 6); aL.x = -1.7 - 1.2 * q; aR.x = -1.7 + 1.2 * q; aL.z = -0.3; aR.z = 0.3; b.position.y = Math.abs(q) * 0.13; b.rotation.z = s(T * 3) * 0.15; b.rotation.y = q * 0.35; lL.x = Math.max(0, q) * -0.9; lR.x = Math.max(0, -q) * -0.9; break; }
      default: b.position.y = s(T * 2) * 0.01; aL.x = s(T * 1.5) * 0.05; aR.x = -aL.x;
    }
  }
}
