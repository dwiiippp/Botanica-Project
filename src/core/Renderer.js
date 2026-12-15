import * as THREE from 'three';

export function getCanvasSize(canvas) {
  const bounds = canvas.getBoundingClientRect();
  return {
    width: bounds.width || canvas.clientWidth,
    height: bounds.height || canvas.clientHeight,
  };
}

export function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });

  const { width, height } = getCanvasSize(canvas);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, width <= 820 ? 1.5 : 2));
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;

  return renderer;
}
