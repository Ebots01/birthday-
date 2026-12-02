// Playlist + special tracks + beat level + sound effects + "singing" (speech synthesis)
export class AudioManager {
  constructor(songs) {
    this.songs = songs; this.i = -1; this.el = new Audio(); this.el.preload = 'auto'; this.playing = false;
    this.special = false; this.onSpecialEnd = null; this.sm = 0; this.level = 0; this.data = null;
    this.el.addEventListener('ended', () => { if (this.special) { if (!this.el.loop) { this.special = false; (this.onSpecialEnd || (() => this.next()))(); } } else this.next(); });
  }
  init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    const src = this.ctx.createMediaElementSource(this.el);
    this.an = this.ctx.createAnalyser(); this.an.fftSize = 256; src.connect(this.an); this.an.connect(this.ctx.destination);
    this.data = new Uint8Array(this.an.frequencyBinCount);
  }
  get title() { return this.special ? (this.specialTitle || '') : (this.songs[this.i]?.title || ''); }
  async _play(url, loop) {
    this.init(); if (this.ctx.state === 'suspended') await this.ctx.resume();
    this.el.loop = loop; this.el.src = url;
    try { await this.el.play(); this.playing = true; } catch (e) { console.warn('Audio failed', e); this.playing = false; }
  }
  async playIndex(i) {
    if (!this.songs.length) return;
    this.special = false; this.i = (i + this.songs.length) % this.songs.length; await this._play(this.songs[this.i].url, false);
  }
  async playSpecial(url, title, loop = true, onEnd = null) {
    if (!url) return; if (!this.special) this.resumeIdx = this.i;
    this.special = true; this.specialTitle = title; this.onSpecialEnd = onEnd; await this._play(url, loop);
  }
  async resumePlaylist() { this.special = false; this.onSpecialEnd = null; await this.playIndex(this.resumeIdx >= 0 ? this.resumeIdx : 0); }
  next() { return this.playIndex(this.i + 1); }
  prev() { return this.playIndex(this.i - 1); }
  pause() { this.el.pause(); this.playing = false; }
  async toggle() { if (this.playing) this.pause(); else if (this.el.src && this.i >= 0 || this.special) { await this.init(); try { await this.el.play(); this.playing = true; } catch (e) {} } else await this.playIndex(0); }
  setVolume(v) { this.el.volume = v; }
  update(dt) {
    let b = 0;
    if (this.playing && this.an) { this.an.getByteFrequencyData(this.data); let s = 0; for (let k = 1; k < 6; k++) s += this.data[k]; b = s / 5 / 255; }
    this.sm += (b - this.sm) * Math.min(1, dt * 8); this.level = Math.min(1, Math.max(0, (this.sm - 0.25) * 2.2));
  }
  tone(f, d, type = 'sine', vol = 0.2, slide = 0, at = 0) {
    const c = this.ctx; if (!c) return; const t0 = c.currentTime + at;
    const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t0 + d);
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + d); o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + d);
  }
  noise(d, vol = 0.2, hp = 2000) {
    const c = this.ctx; if (!c) return;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * d), c.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = buf; f.type = 'highpass'; f.frequency.value = hp; g.gain.value = vol; s.connect(f).connect(g).connect(c.destination); s.start();
  }
  sfx(n) {
    if (n === 'door') { this.tone(120, 1, 'sawtooth', 0.1, -60); this.noise(0.6, 0.05, 600); }
    if (n === 'pop') this.tone(700, 0.12, 'sine', 0.25, -450);
    if (n === 'knife') { this.noise(0.2, 0.3, 3500); this.tone(1000, 0.12, 'triangle', 0.1, -600); }
    if (n === 'cheer') { this.noise(1.6, 0.14, 700); [523, 659, 784, 1047].forEach((f, k) => this.tone(f, 0.5, 'triangle', 0.12, 0, k * 0.1)); }
    if (n === 'click') this.tone(900, 0.05, 'square', 0.05);
    if (n === 'step') this.noise(0.05, 0.05, 900);
    if (n === 'cash') { this.noise(0.25, 0.1, 5000); this.tone(1400, 0.15, 'triangle', 0.06, 400); }
    if (n === 'clap') this.noise(0.08, 0.12, 1500);
  }
  sing(name) {
    try {
      const ss = window.speechSynthesis; if (!ss) return; ss.cancel();
      ['Happy birthday to you', 'Happy birthday to you', `Happy birthday dear ${name}`, 'Happy birthday to you'].forEach(l => {
        const u = new SpeechSynthesisUtterance(l); u.rate = 0.8; u.pitch = 1.5; u.volume = 1; ss.speak(u);
      });
    } catch (e) { /* speech not available */ }
  }
}
