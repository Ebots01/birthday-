import * as THREE from 'three';
import { CONFIG, SONGS, FACE, DANCE, BIRTHDAY_SONG } from './config.js';
import { Input } from './core/input.js';
import { AudioManager } from './core/audio.js';
import { Confetti } from './core/confetti.js';
import { Money } from './core/money.js';
import { manager, texLoader } from './core/loader.js';
import { buildRoom, resolveCollision, ROOM, world } from './world/room.js';
import { buildExterior } from './world/exterior.js';
import { buildFurniture, SOFA } from './world/furniture.js';
import { buildDecor } from './world/decor.js';
import { Person } from './characters/person.js';
import { FPBody } from './characters/fpbody.js';
import { Cake, CAKE_POS } from './interactables/cake.js';
import { MusicSystem } from './interactables/musicSystem.js';
import { DanceFloor } from './interactables/danceFloor.js';
import { buildFireplace } from './world/fireplace.js';
import { buildRichDecor } from './world/richdecor.js';
import { buildFurniture2 } from './world/furniture2.js';
import { buildBalloons } from './world/balloons.js';
import { Party, lookFor } from './net/party.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wrap = a => ((a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
const distXZ = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const mobile = matchMedia('(pointer:coarse)').matches;
manager.onError = () => {};

// ---------- renderer / scene ----------
const canvas = $('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile });
renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0e1530); scene.fog = new THREE.FogExp2(0x0e1530, 0.01);
const camera = new THREE.PerspectiveCamera(70, 1, 0.08, 120); scene.add(camera);
let composer = null, grade = null, bloom = null;
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 82 : 68; camera.updateProjectionMatrix(); if (composer) { composer.setSize(innerWidth, innerHeight); grade.uniforms.res.value.set(innerWidth, innerHeight); } }
addEventListener('resize', resize); resize();
scene.add(new THREE.HemisphereLight(0xffe2bf, 0x4a3a2a, 0.5));
const key = new THREE.DirectionalLight(0xffcf9a, 1.0); key.position.set(7, 16, 9); key.target.position.set(0, 0, -1); scene.add(key, key.target);
key.castShadow = true; key.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
Object.assign(key.shadow.camera, { left: -15, right: 15, top: 12, bottom: -12, near: 1, far: 45 }); key.shadow.camera.updateProjectionMatrix(); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.04;
(mobile ? [[-6, 3], [6, -1], [0, -4]] : [[-6, 3], [6, 3], [-3, -3], [5, -3]]).forEach(([x, z]) => { const l = new THREE.PointLight(0xffb95a, 22, 14, 1.5); l.position.set(x, ROOM.h - 0.9, z); scene.add(l); });

// ---------- world ----------
buildRoom(scene); buildFurniture(scene);
const { door } = buildExterior(scene);
const decor = buildDecor(scene), cake = new Cake(scene), music = new MusicSystem(scene), confetti = new Confetti(scene), money = new Money(scene);
buildRichDecor(scene); const fireplace = buildFireplace(scene); buildFurniture2(scene); const balloons = buildBalloons(scene);
const faceTex = FACE ? texLoader.load(FACE) : null; if (faceTex) faceTex.colorSpace = THREE.SRGBColorSpace;
const rahul = new Person({ name: CONFIG.rahulName, shirt: 0x2a9d8f, pants: 0x264653, hair: 0x1b1b1b, face: faceTex, jacket: 0xc1121f, shoes: 0x111111 });
const g1 = new Person({ name: 'Anu', skirt: true, long: true, shirt: 0xffb703, skirtColor: 0xe63946, hair: 0x3b2314, shoes: 0xffffff });
const g2 = new Person({ name: 'Mira', skirt: true, long: true, shirt: 0x4cc9f0, skirtColor: 0x7209b7, hair: 0x111111, shoes: 0xffffff });
const g3 = new Person({ name: 'Zoya', skirt: true, long: true, shirt: 0x80ed99, skirtColor: 0xf72585, hair: 0x6b3e1d, shoes: 0xffffff });
const host = new Person({ name: 'Host', skirt: true, long: true, shirt: 0xffffff, skirtColor: 0x2a9d8f, hair: 0x2b1d14, shoes: 0x222222 });
const f1 = new Person({ name: 'Vik', shirt: 0x4361ee, pants: 0x222222, hair: 0x2b1d14 });
const f2 = new Person({ name: 'Sam', shirt: 0xf4a261, pants: 0x3a3a55, hair: 0x5a3a22 });
const crew = [rahul, g1, g2, g3], helpers = [host, f1, f2], everyone = [...crew, ...helpers];
everyone.forEach(p => scene.add(p.group));
const homes = new Map([[host, [0, ROOM.d / 2 - 2.6]], [f1, [3.5, 2.5]], [f2, [-2.5, 4.2]]]);
homes.forEach(([x, z], p) => p.pos.set(x, 0, z));
const floor = new DanceFloor(scene, crew);
const audio = new AudioManager(SONGS), input = new Input(canvas), body = new FPBody(); scene.add(body.group);
const party = new Party({ scene, audio, toast });

// ---------- look & feel: shadows, bloom glow, warm grade, grain, vignette ----------
(function tagShadows() {
  scene.updateMatrixWorld(true); const v = new THREE.Vector3();
  scene.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh) return; const gt = o.geometry; if (!gt.boundingSphere) gt.computeBoundingSphere(); o.receiveShadow = true;
    if (['PlaneGeometry', 'TubeGeometry', 'CircleGeometry'].includes(gt.type)) return;
    o.getWorldPosition(v); if (gt.boundingSphere.radius > 0.12 && v.y < ROOM.h - 0.8 && v.y > -0.5) o.castShadow = true;
  });
})();
const GRADE = { uniforms: { tDiffuse: { value: null }, time: { value: 0 }, res: { value: new THREE.Vector2(innerWidth, innerHeight) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time; uniform vec2 res; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){ vec2 d = vUv - 0.5; float r2 = dot(d, d); vec2 off = d * r2 * 0.02;
      vec3 c = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
      float l = dot(c, vec3(0.299, 0.587, 0.114)); c = mix(vec3(l), c, 1.1); c *= vec3(1.05, 1.0, 0.9);
      c *= 1.0 - smoothstep(0.1, 0.5, r2) * 0.6;
      c += (hash(vUv * res + fract(time) * 100.0) - 0.5) * 0.035;
      gl_FragColor = vec4(c, 1.0); }` };
try {
  const rt = new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, samples: mobile ? 0 : 4 });
  composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(scene, camera));
  bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), mobile ? 0.38 : 0.55, 0.55, 0.85); composer.addPass(bloom);
  grade = new ShaderPass(GRADE); composer.addPass(grade); composer.addPass(new OutputPass()); composer.setSize(innerWidth, innerHeight);
} catch (e) { console.warn('post-processing off', e); composer = null; grade = null; }
const fx = { level: composer ? 2 : 0, t0: performance.now(), frames: 0 };
function setFx(l) {
  fx.level = l; if (bloom) bloom.enabled = l >= 2;
}
function renderFrame() {
  if (grade) grade.uniforms.time.value = Math.floor(time * 20) / 20;
  if (composer && fx.level > 0) composer.render(); else renderer.render(scene, camera);
  fx.frames++; const now = performance.now();
  if (now - fx.t0 > 3500) {
    const fps = fx.frames * 1000 / (now - fx.t0); fx.t0 = now; fx.frames = 0;
    fx.slow = fps < 24 ? (fx.slow || 0) + 1 : 0;
    if (fx.slow >= 2 && fx.level > 0 && state !== 'ask' && document.visibilityState === 'visible') { fx.slow = 0; setFx(fx.level - 1); toast(fx.level ? 'Graphics: medium (smoother play)' : 'Graphics: light (smoother play)', 3000); }
  }
}

// ---------- first-person player ----------
const me = { pos: new THREE.Vector3(0, 0, ROOM.d / 2 + 5), yaw: 0, pitch: -0.05, eye: 1.6, v: 0, bob: 0, dir: new THREE.Vector3(), step: 0 };
let cine = null, state = 'ask', time = 0, modalOpen = false, danceMode = null, cakeDone = false, cakeBusy = false, danceAsked = false, doorOpen = 0;
const fwd = new THREE.Vector3(), right = new THREE.Vector3(), dirv = new THREE.Vector3(), ray = new THREE.Raycaster();

function look(allowYaw = [-9, 9]) {
  const l = input.takeLook(); me.yaw = clamp(me.yaw - l.x * 0.005, allowYaw[0], allowYaw[1]); me.pitch = clamp(me.pitch - l.y * 0.004, -1.35, 1.35);
}
function walk(dt) {
  look(); const m = input.move;
  fwd.set(-Math.sin(me.yaw), 0, -Math.cos(me.yaw)); right.set(Math.cos(me.yaw), 0, -Math.sin(me.yaw));
  dirv.set(0, 0, 0).addScaledVector(fwd, m.y).addScaledVector(right, m.x); const len = Math.min(1, dirv.length());
  if (len > 0.01) me.dir.copy(dirv).normalize();
  me.v += (len * 2.6 - me.v) * Math.min(1, dt * 8);
  if (me.v > 0.02) { me.pos.addScaledVector(me.dir, me.v * dt); resolveCollision(me.pos, 0.3); }
  me.bob += dt * me.v * 3.4;
  me.eye += (1.6 - me.eye) * Math.min(1, dt * 5);
}
function glide(dt) {
  if (!cine) return; const k = 1 - Math.exp(-dt * 3.2);
  me.pos.x += (cine.x - me.pos.x) * k; me.pos.z += (cine.z - me.pos.z) * k; me.yaw += wrap(cine.yaw - me.yaw) * k; me.pitch += (cine.pitch - me.pitch) * k; me.eye += (cine.eye - me.eye) * k; me.v *= 0.9;
}
function applyCamera(dt) {
  const bobY = Math.sin(me.bob) * 0.03 * Math.min(1, me.v / 2.6);
  camera.position.set(me.pos.x, me.eye + bobY, me.pos.z); camera.rotation.set(me.pitch, me.yaw, 0, 'YXZ');
  body.group.position.set(me.pos.x, 0, me.pos.z); body.group.rotation.y = me.yaw + Math.PI; body.update(dt, me.v / 2.6);
}

// ---------- UI helpers ----------
function toast(t, ms = 3800) { const e = $('toast'); e.textContent = t; e.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => e.classList.remove('show'), ms); }
function showModal({ title, text = '', buttons }) {
  $('mTitle').textContent = title; $('mText').textContent = text; const box = $('mBtns'); box.innerHTML = '';
  buttons.forEach(b => { const e = document.createElement('button'); e.textContent = b.label; e.onclick = () => { audio.sfx('click'); closeModal(); if (b.fn) b.fn(); }; box.append(e); });
  $('modal').hidden = false; modalOpen = true;
}
function closeModal() { $('modal').hidden = true; modalOpen = false; }

// ---------- music panel ----------
function openMusic() {
  const ul = $('songList'); ul.innerHTML = '';
  if (!SONGS.length) ul.innerHTML = '<li>No songs yet – add files to the songs/ folder</li>';
  SONGS.forEach((s, i) => { const li = document.createElement('li'); li.textContent = `${i + 1}. ${s.title}`; li.onclick = () => pickSong(i); ul.append(li); });
  $('music').hidden = false; modalOpen = true;
}
function closeMusic() { $('music').hidden = true; modalOpen = false; }
function pickSong(i) { if (danceMode) { floor.setMode(null); danceMode = null; } audio.playIndex(i); }
$('mClose').onclick = closeMusic; $('mPrev').onclick = () => audio.prev(); $('mNext').onclick = () => audio.next(); $('mPlay').onclick = () => audio.toggle();
$('vol').oninput = e => audio.setVolume(+e.target.value);

// ---------- dancing ----------
const DNAMES = { pole: 'Pole Show', jacket: 'Jacket-Toss Dance', bhoj: 'Bhojpuri Dance' };
function askDance() {
  showModal({ title: `${CONFIG.rahulName}'s special dance 🕺`, text: 'Pick a show!', buttons: [
    { label: '🪩 1 · Pole show', fn: () => startDance('pole') }, { label: '🧥 2 · Jacket-toss dance', fn: () => startDance('jacket') },
    { label: '💃 3 · Bhojpuri dance', fn: () => startDance('bhoj') }, { label: 'Not now', fn: () => {} }] });
}
function startDance(mode) {
  danceMode = mode; floor.setMode(mode); audio.playSpecial(DANCE[mode], DNAMES[mode], true);
  rahul.say(mode === 'bhoj' ? 'Ae hae! 🔥' : mode === 'pole' ? 'Watch this! 😎' : 'Showtime! 🎩', 3500); toast(`${CONFIG.rahulName}: ${DNAMES[mode]} 🎉 — tap 💸 to throw money!`, 5000);
}
function stopDance() { floor.setMode(null); danceMode = null; audio.resumePlaylist(); }
$('btnStop').onclick = stopDance;
$('money').onclick = () => { camera.getWorldDirection(dirv); money.throw(camera.position, dirv); audio.sfx('cash'); };

// ---------- sit on sofa ----------
function sit() { state = 'sit'; cine = { x: SOFA.x, z: SOFA.z, yaw: 0, pitch: -0.05, eye: 1.15 }; me.dir.set(0, 0, 0); toast('Relax on the sofa 🛋 — drag to look around'); }
function stand() { cine = null; me.pos.set(SOFA.x + 2.0, 0, SOFA.z - 0.6); me.eye = 1.15; state = 'play'; }
$('btnSit').onclick = () => { if (state === 'play') sit(); else if (state === 'sit') stand(); };

// ---------- cake ----------
function askCake() { if (cakeDone || cakeBusy) return; startCake(); }   // no popup: tapping 🎂 starts the celebration
const animate = (ms, fn) => new Promise(res => { const t0 = performance.now(); (function f() { const p = Math.min(1, (performance.now() - t0) / ms); fn(p); p < 1 ? requestAnimationFrame(f) : res(); })(); });
const knife = new THREE.Group();
{ const bl = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.05, 0.32), new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.9, roughness: 0.2 })); bl.position.z = -0.16;
  const hd = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 0.12), new THREE.MeshStandardMaterial({ color: 0x5b3a24 })); hd.position.z = 0.05; knife.add(bl, hd); knife.visible = false; camera.add(knife); }
async function startCake() {
  if (cakeBusy || cakeDone) return; cakeBusy = true; state = 'cake'; $('hud').hidden = true;
  if (danceMode) stopDance(); floor.hold = true; crew.forEach(p => { p.manual = false; });
  cine = { x: CAKE_POS.x, z: CAKE_POS.z + 1.6, yaw: 0, pitch: -0.45, eye: 1.6 };
  const order = [f1, g1, host, rahul, g2, f2, g3];
  order.forEach((p, i) => { const a = (-72 + i * 24) * Math.PI / 180; p.target = { x: CAKE_POS.x + Math.sin(a) * 2.7, z: CAKE_POS.z - Math.cos(a) * 2.3 }; p.faceX = CAKE_POS.x; p.faceZ = CAKE_POS.z + 3; p.base = 'idle'; });
  await sleep(5000);
  rahul.say('Make a wish! 🌟', 2600); host.say('Blow the candles! 🕯️', 2600); await sleep(2800); cutCake();
}
async function cutCake() {
  cake.blow(); audio.sfx('pop'); await sleep(1000);
  knife.visible = true; knife.position.set(0.25, -0.25, -0.5); knife.rotation.set(-0.3, 0, 0);
  await animate(500, p => { knife.position.set(0.25 - 0.25 * p, -0.25 + 0.05 * p, -0.5 - 0.15 * p); knife.rotation.x = -0.3 - 0.1 * p; });
  audio.sfx('knife'); const cutting = cake.cut(0);
  await animate(300, p => { knife.position.y = -0.2 - 0.17 * p; knife.rotation.x = -0.4 - 0.6 * p; });
  await animate(400, p => { knife.position.set(-0.0 + 0.25 * p, -0.37 + 0.12 * p, -0.65 + 0.15 * p); knife.rotation.x = -1.0 + 0.7 * p; });
  knife.visible = false; await cutting; audio.sfx('pop');
  // celebration
  confetti.burst(new THREE.Vector3(CAKE_POS.x, 1.5, CAKE_POS.z)); audio.sfx('cheer');
  [f1, g1, host, rahul, g2, f2, g3].forEach((p, i) => { p.base = i % 2 ? 'clap' : 'cheer'; });
  host.say('Happy Birthday!! 🎉', 5000); rahul.say(`Happy Birthday ${CONFIG.name}! 🥳`, 5000);
  const clapTimer = setInterval(() => audio.sfx('clap'), 230);
  audio.sing(CONFIG.name);
  await audio.playSpecial(BIRTHDAY_SONG, 'Happy Birthday', false, () => audio.resumePlaylist());
  toast(`🎶 Happy Birthday, ${CONFIG.name}! 🎶`, 9000);
  await sleep(BIRTHDAY_SONG ? 20000 : 12000); clearInterval(clapTimer); host.say(CONFIG.message, 6000);
  await sleep(4000);
  // back to normal mode
  crew.forEach((p, i) => { p.target = { x: floor.c.x + floor.slots[i][0], z: floor.c.z + floor.slots[i][1] }; p.base = 'idle'; });
  helpers.forEach(p => { const [x, z] = homes.get(p); p.target = { x, z }; p.base = 'idle'; });
  cine = null; state = 'play'; $('hud').hidden = false; cakeDone = true; cakeBusy = false;
  toast('Back to the party! 🛋 sit · 🕺 dance floor · 💸 throw money', 6500);
  await sleep(5000); floor.hold = false;
}

// ---------- door / greeting ----------
function openDoor() {
  if (world.doorOpen) return; world.doorOpen = true; if (state === 'outside') state = 'play'; audio.sfx('door');
  setTimeout(() => { host.base = 'wave'; host.say(`Welcome, ${CONFIG.name}! 🎉 Happy Birthday!`, 5000); confetti.burst(new THREE.Vector3(0, 2, ROOM.d / 2 - 2)); audio.sfx('cheer'); audio.playIndex(0); toast('The party is on! 🎶 Walk around the house', 5000); }, 1200);
  setTimeout(() => { host.base = 'idle'; }, 6000);
}

// ---------- contextual action button ----------
let actFn = null;
function updateAct() {
  let a = null; const p = me.pos;
  if (state === 'outside' && !world.doorOpen && distXZ(p, { x: 0, z: ROOM.d / 2 + 0.8 }) < 3.2) a = { label: '🚪 Open the door', fn: openDoor };
  else if (state === 'play' && !modalOpen) {
    if (!cakeDone && !cakeBusy && distXZ(p, CAKE_POS) < 3) a = { label: '🎂 Cut the cake', fn: askCake };
    else if (distXZ(p, music.pos) < 3) a = { label: '🎶 Music system', fn: openMusic };
    else if (distXZ(p, floor.c) < 4.5) a = { label: `🕺 ${CONFIG.rahulName}'s special dance`, fn: askDance };
  }
  actFn = a ? a.fn : null; $('act').hidden = !a || modalOpen; if (a) $('act').textContent = a.label;
}
$('act').onclick = () => { audio.sfx('click'); if (actFn) actFn(); };
addEventListener('keydown', e => { if (e.repeat) return; if (e.code === 'KeyE' && actFn && !modalOpen) actFn(); if (e.code === 'Escape') { if (!$('lightbox').hidden) $('lightbox').hidden = true; else if (!$('music').hidden) closeMusic(); } });
$('btnMusic').onclick = () => { audio.sfx('click'); if (!modalOpen) openMusic(); };
$('btnDance').onclick = () => { audio.sfx('click'); if (!modalOpen) askDance(); };
$('btnCake').onclick = () => { audio.sfx('click'); if (modalOpen) return; if (cakeDone) toast('The cake is already cut 🎂'); else askCake(); };
$('btnFx').onclick = () => { if (!composer) { toast('Effects not supported on this device'); return; } setFx((fx.level + 2) % 3); toast(['Graphics: light', 'Graphics: medium', 'Graphics: high ✨'][fx.level], 2500); };

// ---------- photo tap ----------
function photoTap(g) {
  if (g.moved > 8 || modalOpen) return;
  ray.setFromCamera(new THREE.Vector2(g.ex / innerWidth * 2 - 1, -(g.ey / innerHeight) * 2 + 1), camera);
  const hit = ray.intersectObjects(decor.photoMeshes, false)[0];
  if (hit && hit.distance < 14) { $('lbImg').src = hit.object.userData.src; $('lbCap').textContent = hit.object.userData.caption; $('lightbox').hidden = false; }
}
$('lightbox').onclick = () => { $('lightbox').hidden = true; };

// ---------- page 1: the questions ----------
const STEPS = {
  q1: { q: 'Hey, are you the birthday girl? 🎂', s: '', y: ['Yes! 🎉', () => enter()], n: ['No', () => step('q2')] },
  q2: { q: 'Hey, are you sure? 🤨', s: 'Really not the birthday girl?', y: ["Yes, I'm sure", () => step('q3')], n: ["No, it's me! 🙋‍♀️", () => enter()] },
  q3: { q: "I'm asking one more time… 😏", s: 'Are you the birthday girl? Yes or no?', y: ['Yes 🎉', () => enter()], n: ['No', () => liar()] }
};
STEPS.back = { q: 'Welcome back! 🎂', s: 'Tap to continue the party', y: ['Continue 🎉', () => enter(true)] };
function step(k) { const s = STEPS[k]; $('askYes').hidden = false; $('askNo').hidden = !s.n; $('askQ').textContent = s.q; $('askSub').textContent = s.s; $('askYes').textContent = s.y[0]; if (s.n) $('askNo').textContent = s.n[0]; $('askYes').onclick = s.y[1]; if (s.n) $('askNo').onclick = s.n[1]; }
function liar() { $('ask').classList.add('shake'); $('askQ').textContent = "Hey, don't lie! 😠"; $('askSub').textContent = 'I know it is you…'; $('askYes').hidden = $('askNo').hidden = true; setTimeout(enter, 2000); }
const hostLook = { skirt: true, long: true, shirt: 0xff6f91, skirtColor: 0x8338ec, hair: 0x2b1d14, shoes: 0xd62839 };
let entered = false;
function enter(resume = false) {
  audio.init(); if (audio.ctx.state === 'suspended') audio.ctx.resume();
  $('ask').hidden = true; $('hud').hidden = false; state = 'outside'; me.yaw = 0; me.pitch = -0.05; localStorage.setItem('passTs', String(Date.now()));
  if (resume) { if (localStorage.getItem('hostOn')) party.ensureHost(CONFIG.name, hostLook); autoWalkIn(); return; }
  showModal({ title: 'Invite friends? 🎉', text: 'They join live with their own character, name and voice chat. We send them a WhatsApp link!', buttons: [
    { label: '📲 Invite on WhatsApp', fn: openInvite }, { label: 'No, just me', fn: autoWalkIn }] });
}
// after the invite step (sent or skipped) she walks to the door, it opens, the host welcomes her, and she is inside the world
function autoWalkIn() {
  if (entered) return; entered = true; state = 'intro'; $('hud').hidden = false;
  cine = { x: 0, z: ROOM.d / 2 + 1.8, yaw: 0, pitch: -0.05, eye: 1.6 }; toast(`Welcome ${CONFIG.name}! 🚪`, 3000);
  setTimeout(() => { openDoor(); cine = { x: 0, z: ROOM.d / 2 - 2.8, yaw: 0, pitch: -0.05, eye: 1.6 }; }, 2800);
  setTimeout(() => { cine = null; state = 'play'; }, 6500);
}

// ---------- WhatsApp invite ----------
const isLocal = /^(localhost|127\.|0\.0\.0\.0|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname);
let invNums = []; try { invNums = JSON.parse(localStorage.getItem('invNums') || '[]'); } catch (e) { invNums = []; }
const saveNums = () => localStorage.setItem('invNums', JSON.stringify(invNums));
const waUrl = (num, text) => `https://wa.me/${(num || '').replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
function inviteLink() {
  let base = (localStorage.getItem('pubUrl') || '').trim(); if (!base && !isLocal) base = location.origin + location.pathname;
  if (!base || !party.roomId) return null; if (!/^https?:\/\//i.test(base)) base = 'https://' + base;
  return base.split('#')[0].split('?')[0] + '?room=' + party.roomId;
}
const inviteText = () => `🎉 You're invited to ${CONFIG.name}'s birthday party!\nJoin live with your own character and voice 🎤\n${inviteLink()}`;
function inviteStatus() {
  const link = inviteLink();
  $('invStatus').textContent = !party.roomId ? 'Setting up your party room…' : !link ? '⚠️ Paste your game’s public address below (see README). Friends can’t open a localhost link.' : party.status === 'open' ? `✅ Party room is ONLINE — ${party.remoteCount} friend(s) inside. Keep this game open while friends join.` : '⏳ Connecting your party room… keep this page open (you can still send the link).';
}
function renderInvite() {
  inviteStatus(); const link = inviteLink(); $('invUrlRow').hidden = !isLocal;
  const ul = $('invList'); ul.innerHTML = '';
  invNums.forEach((n, i) => {
    const li = document.createElement('li'), sp = document.createElement('span'), b = document.createElement('button'), x = document.createElement('button'); sp.textContent = '+' + n; b.textContent = '📲 Send'; x.textContent = '✕';
    b.onclick = () => { if (!inviteLink()) { toast('Add the public game address first'); return; } window.open(waUrl(n, inviteText()), '_blank'); };
    x.onclick = () => { invNums.splice(i, 1); saveNums(); renderInvite(); }; li.append(sp, b, x); ul.append(li);
  });
  $('invShare').disabled = $('invCopy').disabled = !link;
}
async function openInvite() {
  localStorage.setItem('hostOn', '1'); $('invite').hidden = false; modalOpen = true; $('invUrl').value = localStorage.getItem('pubUrl') || ''; renderInvite();
  try { await party.ensureHost(CONFIG.name, hostLook); } catch (e) { $('invStatus').textContent = 'Could not open the party room (' + (e.message || e) + '). Check the internet and try again.'; return; }
  renderInvite();
}
$('invAdd').onclick = () => { const n = $('invPhone').value.replace(/\D/g, ''); if (n.length < 8) { toast('Type the number with country code, e.g. 919876543210', 4000); return; } invNums.push(n); $('invPhone').value = ''; saveNums(); renderInvite(); };
$('invUrl').oninput = e => { localStorage.setItem('pubUrl', e.target.value.trim()); renderInvite(); };
$('invShare').onclick = () => window.open(waUrl('', inviteText()), '_blank');
$('invCopy').onclick = async () => { try { await navigator.clipboard.writeText(inviteLink()); toast('Link copied 🔗'); } catch (e) { window.prompt('Copy this link', inviteLink()); } };
$('invClose').onclick = () => { $('invite').hidden = true; modalOpen = false; autoWalkIn(); };
setInterval(() => { if (!$('invite').hidden && party.roomId) inviteStatus(); }, 2000);
$('btnInvite').onclick = () => { audio.sfx('click'); if (!modalOpen) openInvite(); };
$('btnMic').onclick = async () => { const on = await party.toggleMic(); toast(on ? 'Mic on 🎤' : 'Mic muted 🔇', 1800); };
$('btnHi').onclick = () => {
  if (modalOpen) return; const btns = party.list().map(p => ({ label: `👋 Say hi to ${p.name}`, fn: () => party.sayHi(p.id) }));
  btns.push({ label: '👋 Hi everyone', fn: () => party.sayHi(null) }, { label: 'Cancel', fn: () => {} }); showModal({ title: 'Say hi 👋', text: 'Pick who to greet', buttons: btns });
};

// ---------- invited friends: enter name -> spawn inside the house ----------
const roomParam = new URLSearchParams(location.search).get('room');
async function joinParty() {
  const name = $('joinName').value.trim().slice(0, 14); if (!name) { $('joinMsg').textContent = 'Please type your name 🙂'; return; }
  localStorage.setItem('guestName', name); $('joinBtn').disabled = true; $('joinMsg').textContent = 'Joining the party…';
  audio.init(); if (audio.ctx.state === 'suspended') audio.ctx.resume();
  try { await party.join(roomParam, name, lookFor(name), n => { $('joinMsg').textContent = n === 1 ? 'Joining the party…' : `Still trying to reach the party… (try ${n})`; }); }
  catch (e) { $('joinMsg').textContent = (e.message === 'peer-unavailable' || e.message === 'timeout') ? 'Could not reach the party 😕 Ask the birthday girl to keep the game open (don’t close it or switch apps for long), then tap Join again.' : 'Could not join (' + (e.message || e) + '). Try again.'; $('joinBtn').disabled = false; return; }
  entered = true;
  $('join').hidden = true; $('hud').hidden = false; world.doorOpen = true; doorOpen = 1; state = 'play'; me.pos.set((Math.random() - 0.5) * 2, 0, ROOM.d / 2 - 2.4); me.yaw = 0; me.pitch = -0.05;
  audio.playIndex(0); host.base = 'wave'; host.say(`Welcome ${name}! 🎉`, 4000); setTimeout(() => { host.base = 'idle'; }, 4500);
  toast(`You joined ${CONFIG.name}'s party! 🎶 Tap 👋 to say hi`, 6000);
}
if (roomParam) { $('ask').hidden = true; $('join').hidden = false; $('joinTitle').textContent = `You're invited to ${CONFIG.name}'s birthday! 🎂`; $('joinName').value = localStorage.getItem('guestName') || ''; $('joinBtn').onclick = joinParty; }
else if (Date.now() - (+localStorage.getItem('passTs') || 0) < 3 * 3600e3) step('back');
else step('q1');

// ---------- main loop ----------
const clock = new THREE.Clock();
function loop() {
  const dt = Math.min(clock.getDelta(), 0.05); time += dt;
  audio.update(dt); const gestures = input.gestures.splice(0);
  doorOpen += ((world.doorOpen ? 1 : 0) - doorOpen) * Math.min(1, dt * 3); door.rotation.y = doorOpen * 1.45;

  if (state === 'ask') { input.takeLook(); camera.position.set(Math.sin(time * 0.1) * 18, 6, 18 * Math.cos(time * 0.1)); camera.lookAt(0, 2.2, 0); }
  else {
    if ((state === 'outside' || state === 'play') && !modalOpen) walk(dt); else if (state === 'sit') { look([-1.3, 1.3]); glide(dt); } else { input.takeLook(); glide(dt); me.v *= 0.9; }
    if (state === 'cake') glide(dt);
    applyCamera(dt); body.group.visible = state !== 'sit';
    if (state === 'play' || state === 'sit') gestures.forEach(photoTap);
  }
  // who looks at whom
  if (state !== 'cake') helpers.forEach(p => { if (!p.target) { p.faceX = me.pos.x; p.faceZ = me.pos.z; } });
  everyone.forEach(p => p.update(dt)); floor.update(dt, time, audio, me.pos); cake.update(dt, time); music.update(dt, time, audio); decor.update(time); fireplace.update(time); balloons.update(time); confetti.update(dt); money.update(dt);

  party.update(dt, me, me.v > 0.4 ? 'walk' : (floor.inside(me.pos) && audio.playing ? 'dance' : 'idle'));
  // timed popups & triggers
  if (state === 'play' && !modalOpen) {
    if (!danceAsked && cakeDone === false && distXZ(me.pos, floor.c) < 4.2 && world.doorOpen) { danceAsked = true; askDance(); }
  }
  updateAct();
  const inGame = state === 'play' || state === 'sit'; ['btnMusic', 'btnDance', 'btnCake', 'btnSit', 'btnInvite'].forEach(id => { $(id).hidden = !inGame; });
  $('btnMic').hidden = !(inGame && party.active); $('btnMic').textContent = party.micOn ? '🎤' : '🔇'; $('btnHi').hidden = !(inGame && party.remoteCount > 0); $('partyChip').hidden = !(party.active && inGame); $('partyChip').textContent = `${party.status === 'open' ? '🟢' : '🟠'} 👥 ${party.count} in the party`; $('btnSit').textContent = state === 'sit' ? '🧍' : '🛋';
  $('btnStop').hidden = !danceMode; $('money').hidden = !((state === 'play' || state === 'sit') && !modalOpen && audio.playing && distXZ(me.pos, floor.c) < 12);
  if (!$('music').hidden) { $('nowPlaying').textContent = (audio.playing ? '♪ ' : '■ ') + (audio.title || 'Pick a song'); [...$('songList').children].forEach((li, i) => li.classList.toggle('on', !audio.special && i === audio.i)); }
  renderFrame(); requestAnimationFrame(loop);
}
loop();
// pre-upload every texture/shader once so walking into the house doesn't hitch or blink
let warmed = false;
function warmup() {
  if (warmed) return; warmed = true; const p = camera.position.clone(), r = camera.rotation.clone(); renderer.compile(scene, camera);
  [[0, 1.6, 5, 0], [0, 1.6, 2, Math.PI / 2], [0, 1.6, 0, Math.PI], [0, 1.6, -2, -Math.PI / 2], [-6, 1.6, -1, 1.2], [6, 1.6, 2, -1.2], [-4, 1.6, 3, 2.6]].forEach(([x, y, z, yaw]) => { camera.position.set(x, y, z); camera.rotation.set(0, yaw, 0, 'YXZ'); renderer.render(scene, camera); });
  camera.position.copy(p); camera.rotation.copy(r);
}
manager.onLoad = () => setTimeout(warmup, 150); setTimeout(warmup, 3000);
