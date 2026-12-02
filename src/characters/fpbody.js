import * as THREE from 'three';
// What the player sees of herself in first person: top, skirt, legs, shoes, hands.
export class FPBody {
  constructor() {
    const g = this.group = new THREE.Group(); const M = (c, r = 0.7) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
    const skin = M(0xffd2a8), top = M(0xff6f91), skirt = new THREE.MeshStandardMaterial({ color: 0x8338ec, side: THREE.DoubleSide, roughness: 0.8 }), shoe = M(0xd62839, 0.5), sole = M(0xffffff, 0.8);
    const mk = (geo, m, x, y, z, p = g) => { const s = new THREE.Mesh(geo, m); s.position.set(x, y, z); p.add(s); return s; };
    mk(new THREE.BoxGeometry(0.5, 0.6, 0.28), top, 0, 1.15, -0.14);
    mk(new THREE.CylinderGeometry(0.2, 0.4, 0.42, 20, 1, true), skirt, 0, 0.64, -0.06);
    mk(new THREE.TorusGeometry(0.2, 0.012, 6, 24), M(0xffffff), 0, 0.84, -0.06).rotation.x = Math.PI / 2;
    const limb = (x, y, drop, geo, m) => { const p = new THREE.Group(); p.position.set(x, y, -0.06); g.add(p); mk(geo, m, 0, -drop, 0, p); return p; };
    this.legL = limb(-0.1, 0.46, 0.2, new THREE.CylinderGeometry(0.05, 0.045, 0.42, 8), skin); this.legR = limb(0.1, 0.46, 0.2, new THREE.CylinderGeometry(0.05, 0.045, 0.42, 8), skin);
    [this.legL, this.legR].forEach(l => { mk(new THREE.BoxGeometry(0.13, 0.08, 0.28), shoe, 0, -0.43, 0.06, l); mk(new THREE.BoxGeometry(0.135, 0.025, 0.285), sole, 0, -0.47, 0.06, l); });
    this.armL = limb(-0.32, 1.38, 0.27, new THREE.BoxGeometry(0.1, 0.55, 0.1), skin); this.armR = limb(0.32, 1.38, 0.27, new THREE.BoxGeometry(0.1, 0.55, 0.1), skin);
    this.armL.position.z = this.armR.position.z = -0.12;
    [this.armL, this.armR].forEach(a => mk(new THREE.BoxGeometry(0.13, 0.16, 0.13), top, 0, -0.06, 0, a));
    this.phase = 0;
  }
  update(dt, speed) {
    this.phase += dt * 8 * speed; const s = Math.sin(this.phase) * 0.55 * Math.min(1, speed);
    this.legL.rotation.x = s; this.legR.rotation.x = -s; this.armL.rotation.x = -s * 0.8; this.armR.rotation.x = s * 0.8;
  }
}
