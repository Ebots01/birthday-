import * as THREE from 'three';
export class Confetti {
  constructor(scene) {
    this.N = 700; const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(this.N * 3).fill(-100); this.col = new Float32Array(this.N * 3);
    this.vel = new Float32Array(this.N * 3); this.life = new Float32Array(this.N);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    this.pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.09, vertexColors: true })); this.pts.frustumCulled = false; scene.add(this.pts);
  }
  burst(o) {
    const c = new THREE.Color();
    for (let i = 0; i < this.N; i++) {
      const a = Math.random() * 6.283, sp = 1.5 + Math.random() * 4.5, k = i * 3;
      this.pos[k] = o.x; this.pos[k + 1] = o.y; this.pos[k + 2] = o.z;
      this.vel[k] = Math.cos(a) * sp; this.vel[k + 1] = 3 + Math.random() * 4; this.vel[k + 2] = Math.sin(a) * sp;
      this.life[i] = 3 + Math.random() * 2.5; c.setHSL(Math.random(), 1, 0.6); this.col[k] = c.r; this.col[k + 1] = c.g; this.col[k + 2] = c.b;
    }
    this.pts.geometry.attributes.color.needsUpdate = true;
  }
  update(dt) {
    for (let i = 0; i < this.N; i++) {
      const k = i * 3;
      if (this.life[i] > 0) {
        this.life[i] -= dt; this.vel[k + 1] -= 6 * dt; const damp = 1 - 1.3 * dt;
        this.vel[k] *= damp; this.vel[k + 2] *= damp;
        this.pos[k] += this.vel[k] * dt; this.pos[k + 1] += this.vel[k + 1] * dt; this.pos[k + 2] += this.vel[k + 2] * dt;
        if (this.pos[k + 1] < 0.03) { this.pos[k + 1] = 0.03; this.vel[k] = this.vel[k + 1] = this.vel[k + 2] = 0; }
      } else this.pos[k + 1] = -100;
    }
    this.pts.geometry.attributes.position.needsUpdate = true;
  }
}
