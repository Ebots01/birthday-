import * as THREE from 'three';
// Throwable cartoon banknotes (instanced, flutter down to the floor)
export class Money {
  constructor(scene) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d');
    x.fillStyle = '#3f9d5a'; x.fillRect(0, 0, 128, 64); x.strokeStyle = '#d9f5d0'; x.lineWidth = 4; x.strokeRect(5, 5, 118, 54);
    x.fillStyle = '#d9f5d0'; x.beginPath(); x.arc(64, 32, 20, 0, 7); x.fill(); x.fillStyle = '#2d6e41'; x.font = 'bold 26px sans-serif'; x.textAlign = 'center'; x.fillText('₹', 64, 42);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    this.N = 220; this.i = 0; this.d = new THREE.Object3D();
    this.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.26, 0.13), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }), this.N);
    this.mesh.frustumCulled = false; scene.add(this.mesh);
    this.p = Array.from({ length: this.N }, () => ({ pos: new THREE.Vector3(), vel: new THREE.Vector3(), r: new THREE.Vector3(), s: new THREE.Vector3(), life: 0 }));
    this.p.forEach((_, k) => { this.d.scale.setScalar(0); this.d.updateMatrix(); this.mesh.setMatrixAt(k, this.d.matrix); });
    this.t = 0;
  }
  throw(origin, dir) {
    for (let n = 0; n < 16; n++) {
      const q = this.p[this.i++ % this.N];
      q.pos.copy(origin).addScaledVector(dir, 0.5); q.pos.y -= 0.2;
      q.vel.copy(dir).multiplyScalar(3.5 + Math.random() * 2.5); q.vel.x += (Math.random() - 0.5) * 1.6; q.vel.z += (Math.random() - 0.5) * 1.6; q.vel.y += 1.2 + Math.random() * 1.5;
      q.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); q.s.set((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9); q.life = 10;
    }
  }
  update(dt) {
    this.t += dt;
    this.p.forEach((q, k) => {
      if (q.life <= 0) return; q.life -= dt;
      if (q.pos.y > 0.03) {
        q.vel.y = Math.max(q.vel.y - 3.2 * dt, -1.1); q.vel.x *= 1 - 0.7 * dt; q.vel.z *= 1 - 0.7 * dt;
        q.pos.addScaledVector(q.vel, dt); q.pos.x += Math.sin(this.t * 4 + k) * 0.4 * dt; q.r.addScaledVector(q.s, dt);
        if (q.pos.y <= 0.03) { q.pos.y = 0.03; q.r.set(-Math.PI / 2, 0, q.r.z); }
      }
      this.d.position.copy(q.pos); this.d.rotation.set(q.r.x, q.r.y, q.r.z); this.d.scale.setScalar(q.life < 1 ? Math.max(0.001, q.life) : 1);
      this.d.updateMatrix(); this.mesh.setMatrixAt(k, this.d.matrix);
      if (q.life <= 0) { this.d.scale.setScalar(0); this.d.updateMatrix(); this.mesh.setMatrixAt(k, this.d.matrix); }
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
