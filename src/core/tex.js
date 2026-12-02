import * as THREE from 'three';
import { texLoader } from './loader.js';
// load a generated texture from src/assets/tex with repeat
export function tex(name, rx = 1, ry = 1, srgb = true) {
  const t = texLoader.load(new URL(`../assets/tex/${name}`, import.meta.url).href);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
