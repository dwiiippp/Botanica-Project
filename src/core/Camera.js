import * as THREE from 'three';
const FRAMING = {
  camellia: { desktopExtent: 4.8, desktopMin: 8.7, mobileExtent: 4.05, mobileMin: 7, desktopTarget: 1.78, mobileTarget: 1.8 },
  peony: { desktopExtent: 4.8, desktopMin: 8.7, mobileExtent: 4.2, mobileMin: 7.1, desktopTarget: 1.78, mobileTarget: 1.8 },
  dahlia: { desktopExtent: 5.05, desktopMin: 9.05, mobileExtent: 4.4, mobileMin: 7.5, desktopTarget: 1.78, mobileTarget: 1.8 },
  rose: { desktopExtent: 4.45, desktopMin: 8.4, mobileExtent: 3.95, mobileMin: 6.8, desktopTarget: 1.78, mobileTarget: 1.8 },
  bouquet: { desktopExtent: 5.6, desktopMin: 9.8, mobileExtent: 4.8, mobileMin: 8.1, desktopTarget: 1.6, mobileTarget: 1.6 },
};

export function createCamera() {
  return new THREE.PerspectiveCamera(34, 1, 0.1, 100);
}
export function fitCamera(camera,width,height,specimen='camellia') {
  const aspect=width/height;
  const mobile=width<=820;
  const framing=FRAMING[specimen] ?? FRAMING.camellia;
  camera.aspect=aspect;
  const distance=mobile
    ? Math.max(framing.mobileMin, framing.mobileExtent/(2*Math.tan(THREE.MathUtils.degToRad(17))*aspect))
    : Math.max(framing.desktopMin, framing.desktopExtent/(2*Math.tan(THREE.MathUtils.degToRad(17))*aspect));
  // Parallel offset keeps the specimen to the right of the editorial copy.
  const x=mobile ? 0 : -Math.min(1.45,aspect*0.9);
  const y=mobile ? framing.mobileTarget : framing.desktopTarget;
  camera.position.set(x,y+0.45,distance); camera.lookAt(x,y,0);
  camera.updateProjectionMatrix();
}
