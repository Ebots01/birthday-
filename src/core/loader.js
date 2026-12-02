import * as THREE from 'three';
export const manager = new THREE.LoadingManager();
export const texLoader = new THREE.TextureLoader(manager);
