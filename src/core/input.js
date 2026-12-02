// Keyboard + joystick -> move vector. Canvas drag -> camera look. Taps/swipes -> gestures.
export class Input {
  constructor(canvas) {
    this.keys = new Set(); this.joy = { x: 0, y: 0 };
    this.lookDelta = { x: 0, y: 0 }; this.gestures = []; this.pointer = { x: 0, y: 0, down: false };
    addEventListener('keydown', e => this.keys.add(e.code));
    addEventListener('keyup', e => this.keys.delete(e.code));
    this._joystick(); this._look(canvas);
  }
  get move() {
    const k = this.keys;
    let x = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
    let y = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0);
    x += this.joy.x; y += this.joy.y;
    const len = Math.hypot(x, y);
    return len > 1 ? { x: x / len, y: y / len } : { x, y };
  }
  takeLook() { const d = { ...this.lookDelta }; this.lookDelta.x = this.lookDelta.y = 0; return d; }
  _joystick() {
    const joy = document.getElementById('joy'), knob = document.getElementById('knob'); const R = 45; let id = null;
    const set = e => {
      const r = joy.getBoundingClientRect();
      let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy); if (d > R) { dx *= R / d; dy *= R / d; }
      knob.style.transform = `translate(${dx}px,${dy}px)`; this.joy.x = dx / R; this.joy.y = -dy / R;
    };
    joy.addEventListener('pointerdown', e => { id = e.pointerId; joy.setPointerCapture(id); set(e); });
    joy.addEventListener('pointermove', e => { if (e.pointerId === id) set(e); });
    const end = e => { if (e.pointerId !== id) return; id = null; knob.style.transform = ''; this.joy.x = this.joy.y = 0; };
    joy.addEventListener('pointerup', end); joy.addEventListener('pointercancel', end);
  }
  _look(canvas) {
    let id = null, lx = 0, ly = 0, sx = 0, sy = 0, moved = 0;
    canvas.addEventListener('pointerdown', e => {
      id = e.pointerId; lx = sx = e.clientX; ly = sy = e.clientY; moved = 0;
      this.pointer.down = true; this.pointer.x = sx; this.pointer.y = sy; canvas.setPointerCapture(id);
    });
    canvas.addEventListener('pointermove', e => {
      this.pointer.x = e.clientX; this.pointer.y = e.clientY;
      if (e.pointerId !== id) return;
      this.lookDelta.x += e.clientX - lx; this.lookDelta.y += e.clientY - ly; lx = e.clientX; ly = e.clientY;
      moved = Math.max(moved, Math.hypot(e.clientX - sx, e.clientY - sy));
    });
    const end = e => { if (e.pointerId !== id) return; id = null; this.pointer.down = false; this.gestures.push({ sx, sy, ex: e.clientX, ey: e.clientY, moved }); };
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  }
}
