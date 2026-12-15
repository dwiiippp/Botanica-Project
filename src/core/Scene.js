import * as THREE from 'three';
export function createScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#08090b');
  scene.add(new THREE.HemisphereLight(0xffe5ee, 0x4b5748, 0.62));
  const add = (color, intensity, x,y,z) => {
    const light = new THREE.DirectionalLight(color,intensity);
    light.position.set(x,y,z); scene.add(light);
  };
  add(0xffe6dc, 1.65, -3, 6, 5);
  add(0xf3a0c1, 1.5, -2, 5, -6);
  add(0xffd4b8, 0.36, 4, 1, 4);
  return scene;
}
