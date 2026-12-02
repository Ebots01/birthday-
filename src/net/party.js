import Peer from 'peerjs';
import { Person } from '../characters/person.js';
import { ROOM } from '../world/room.js';
import { ICE_EXTRA } from '../config.js';

// Free STUN + public TURN relay (TURN helps phones on mobile data connect to each other)
const ICE = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }, { urls: 'turn:freestun.net:3478', username: 'free', credential: 'free' }, { urls: 'stun:global.stun.twilio.com:3478' },
  { urls: 'turn:openrelay.metered.ca:80', username: 'openrelayproject', credential: 'openrelayproject' },
  { urls: 'turn:openrelay.metered.ca:443', username: 'openrelayproject', credential: 'openrelayproject' },
  { urls: 'turn:openrelay.metered.ca:443?transport=tcp', username: 'openrelayproject', credential: 'openrelayproject' }];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const wrap = a => ((a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
const rand = () => Math.random().toString(36).slice(2, 8);
const SHIRTS = [0xe63946, 0x2a9d8f, 0x4361ee, 0xf4a261, 0x7209b7, 0x06d6a0, 0xff9f1c, 0x4cc9f0], HAIRS = [0x1b1b1b, 0x3b2314, 0x6b3e1d, 0x111111, 0x5a3a22];
const PANTS = [0x264653, 0x222222, 0x3a3a55, 0x4a3b2a], SKIRTS = [0xf72585, 0x7209b7, 0x2a9d8f, 0xe63946], SKINS = [0xf0c09a, 0xe0ac82, 0xc68863, 0xf5d0b0];
export function lookFor(name) {            // a stable look for every guest, made from the name
  let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0; const girl = h % 2 === 0;
  return { skirt: girl, long: girl, shirt: SHIRTS[h % 8], hair: HAIRS[(h >> 3) % 5], pants: PANTS[(h >> 5) % 4], skirtColor: SKIRTS[(h >> 4) % 4], shoes: 0x222222, skin: SKINS[(h >> 6) % 4] };
}

// Realtime party: WebRTC mesh (PeerJS cloud only introduces people) — movement, names, hi-messages and voice.
export class Party {
  constructor({ scene, audio, toast }) {
    Object.assign(this, { scene, audio, toast, remotes: new Map(), conns: new Map(), calls: new Set(), audioEls: new Map(), streams: new Map(), peer: null, stream: null, micOn: false, sendT: 0, name: '', look: null, roomId: null, isHost: false, id: null, silentStream: null, status: 'connecting', _busy: false, _ka: null });
  }
  get active() { return !!this.roomId; }
  get count() { return this.remotes.size + 1; }
  get remoteCount() { return this.remotes.size; }
  list() { return [...this.remotes].map(([id, r]) => ({ id, name: r.name })); }
  _silent() {
    if (!this.silentStream) { const c = new (window.AudioContext || window.webkitAudioContext)(); this.silentStream = c.createMediaStreamDestination().stream; }
    return this.silentStream;
  }
  async enableMic() {
    if (this.stream) return true;
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('no-mic-api');
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); this.micOn = true; return true;
    } catch (e) { this.toast('Mic is off (it needs permission and an https link). You can still see and wave 👋', 6000); return false; }
  }
  async toggleMic() {
    if (!this.stream) { const ok = await this.enableMic(); if (ok) this._publishMic(); return this.micOn; }
    const t = this.stream.getAudioTracks()[0]; if (t) { t.enabled = !t.enabled; this.micOn = t.enabled; } return this.micOn;
  }
  _publishMic() {
    const tr = this.stream && this.stream.getAudioTracks()[0]; if (!tr) return;
    this.calls.forEach(c => { const pc = c.peerConnection; const s = pc && pc.getSenders().find(x => x.track && x.track.kind === 'audio'); if (s) s.replaceTrack(tr).catch(() => {}); });
  }
  // The room opens in the background and KEEPS itself open (reconnects when the phone sleeps / WhatsApp is opened).
  async ensureHost(name, look) {
    if (this.roomId) return this.roomId; this.name = name; this.look = look; this.isHost = true;
    this.roomId = localStorage.getItem('roomId') || rand(); localStorage.setItem('roomId', this.roomId);
    this._startKeepAlive(); this._tick(); this.enableMic().then(ok => { if (ok) this._publishMic(); });
    return this.roomId;
  }
  async join(roomId, name, look, progress) {
    this.name = name; this.look = look; this.roomId = roomId; this.isHost = false; const t0 = Date.now(); let last = null;
    for (let n = 1; n <= 8 && Date.now() - t0 < 80000; n++) {
      if (progress) progress(n);
      try { await this._open(null, false); last = null; break; } catch (e) { last = e; await sleep(e.message === 'peer-unavailable' || e.message === 'timeout' ? 3000 : 1500); }
    }
    if (last) { this.roomId = null; throw last; }
    this.status = 'open'; this._startKeepAlive(); this.enableMic().then(ok => { if (ok) this._publishMic(); });
  }
  _startKeepAlive() {
    if (this._ka) return; this._ka = setInterval(() => this._tick(), 3000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') this._tick(); });
    addEventListener('online', () => this._tick()); addEventListener('pageshow', () => this._tick());
  }
  async _tick() {
    if (!this.roomId || this._busy) return; this._busy = true;
    try {
      const p = this.peer;
      if (!p || p.destroyed) { this.status = 'reconnecting'; try { await this._open(this.isHost ? 'bday-' + this.roomId : null, this.isHost); this.status = 'open'; } catch (e) { /* retry on next tick */ } }
      else if (p.disconnected) { this.status = 'reconnecting'; try { p.reconnect(); } catch (_) { /* ignore */ } }
      else { this.status = 'open'; if (!this.isHost) { const hid = 'bday-' + this.roomId; if (!this.conns.has(hid)) this._connect(hid); } }
    } finally { this._busy = false; }
  }
  _open(id, isHost) {
    return new Promise((res, rej) => {
      const peer = new Peer(id || undefined, { config: { iceServers: [...ICE, ...ICE_EXTRA] } }); let done = false, to = null;
      const fail = e => { if (done) return; done = true; clearTimeout(to); if (this.peer === peer) this.peer = null; try { peer.destroy(); } catch (_) { /* ignore */ } rej(e instanceof Error ? e : new Error(e)); };
      to = setTimeout(() => fail(new Error('timeout')), 20000);
      peer.on('error', e => { if (!done) fail(new Error(e.type)); else console.warn('peer', e.type); });
      peer.on('open', myId => {
        this.peer = peer; this.id = myId;
        if (isHost) { done = true; clearTimeout(to); res(); } else this._connect('bday-' + this.roomId, () => { if (!done) { done = true; clearTimeout(to); res(); } });
      });
      peer.on('connection', conn => this._setup(conn, false));
      peer.on('call', call => { call.answer(this.stream || this._silent()); this._call(call); });
      peer.on('disconnected', () => { this.status = 'reconnecting'; try { peer.reconnect(); } catch (_) { /* ignore */ } });
      peer.on('close', () => { if (this.peer === peer) this.peer = null; });
    });
  }
  _connect(id, onOpen) {
    if (this.conns.has(id) || id === this.id) return;
    const conn = this.peer.connect(id, { reliable: true }); this._setup(conn, true, onOpen);
    this._call(this.peer.call(id, this.stream || this._silent()));
  }
  _setup(conn, initiator, onOpen) {
    this.conns.set(conn.peer, conn); setTimeout(() => { if (!conn.open && this.conns.get(conn.peer) === conn) { try { conn.close(); } catch (_) { /* ignore */ } this._gone(conn.peer); } }, 20000);
    conn.on('open', () => {
      conn.send({ t: 'hello', name: this.name, look: this.look, host: this.isHost });
      if (this.isHost && !initiator) conn.send({ t: 'peers', list: [...this.conns].filter(([k, c]) => k !== conn.peer && c.open).map(([k]) => k) });
      if (onOpen) onOpen();
    });
    conn.on('data', m => this._data(conn.peer, m)); conn.on('close', () => this._gone(conn.peer)); conn.on('error', () => this._gone(conn.peer));
  }
  _call(call) { this.calls.add(call); call.on('stream', s => this._stream(call.peer, s)); call.on('close', () => this.calls.delete(call)); }
  _stream(id, s) {
    this.streams.set(id, s); let a = this.audioEls.get(id);
    if (!a) { a = document.createElement('audio'); a.autoplay = true; a.playsInline = true; document.body.append(a); this.audioEls.set(id, a); }
    if (a.srcObject !== s) { a.srcObject = s; const p = a.play(); if (p && p.catch) p.catch(() => {}); }
  }
  _data(id, m) {
    if (m.t === 'hello') this._spawn(id, m);
    else if (m.t === 'peers') m.list.forEach(p => this._connect(p));
    else if (m.t === 's') { const r = this.remotes.get(id); if (r) { r.tx = m.x; r.tz = m.z; r.ty = m.y; r.a = m.a; if (r.fresh) { r.fresh = false; r.p.pos.set(m.x, 0, m.z); r.p.heading = m.y + Math.PI; } } }
    else if (m.t === 'hi') { const r = this.remotes.get(id); if (r) { r.p.say(m.text, 4500); r.wave = 3.5; if (m.to === this.id) this.toast(`${r.name}: ${m.text}`, 4500); } }
  }
  _spawn(id, m) {
    if (this.remotes.has(id)) return;
    const p = new Person({ ...m.look, name: m.name }); p.manual = true; p.pos.set(0, 0, ROOM.d / 2 - 1.6); p.setLabel((m.host ? '🎂 ' : '') + m.name);
    p.group.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); this.scene.add(p.group);
    this.remotes.set(id, { p, name: m.name, tx: 0, tz: ROOM.d / 2 - 1.6, ty: 0, a: 'idle', wave: 3, fresh: true });
    p.say('Hi everyone! 👋', 4000); this.toast(`${m.name} joined the party 🎉`, 4000);
    const s = this.streams.get(id); if (s) this._stream(id, s);
  }
  _gone(id) {
    const r = this.remotes.get(id); if (r) { this.scene.remove(r.p.group); this.remotes.delete(id); this.toast(`${r.name} left`, 3000); }
    this.conns.delete(id); const a = this.audioEls.get(id); if (a) { a.srcObject = null; a.remove(); this.audioEls.delete(id); } this.streams.delete(id);
  }
  sayHi(toId) {
    const r = toId ? this.remotes.get(toId) : null, w = ['Hi', 'Hello', 'Hey'][Math.floor(Math.random() * 3)];
    const text = r ? `${w} ${r.name}! 👋` : `${w} everyone! 👋`;
    this.conns.forEach(c => { if (c.open) c.send({ t: 'hi', to: toId || null, text }); }); this.toast(`You: ${text}`, 2500);
  }
  update(dt, me, anim) {
    if (!this.peer) return;
    this.sendT += dt;
    if (this.sendT > 0.08) { this.sendT = 0; const m = { t: 's', x: +me.pos.x.toFixed(2), z: +me.pos.z.toFixed(2), y: +me.yaw.toFixed(2), a: anim }; this.conns.forEach(c => { if (c.open) c.send(m); }); }
    const k = 1 - Math.exp(-dt * 10);
    this.remotes.forEach(r => {
      const p = r.p, ox = p.pos.x, oz = p.pos.z; p.pos.x += (r.tx - ox) * k; p.pos.z += (r.tz - oz) * k;
      const sp = Math.hypot(p.pos.x - ox, p.pos.z - oz) / Math.max(dt, 1e-3); p.heading += wrap(r.ty + Math.PI - p.heading) * Math.min(1, dt * 10);
      r.wave = Math.max(0, r.wave - dt); p.mode = r.wave > 0 ? 'wave' : (sp > 0.4 ? 'walk' : (r.a === 'dance' ? 'dance' : 'idle')); p.update(dt);
    });
  }
}
