import * as THREE from 'three';
const FRAMING = {
  camellia: { desktopExtent: 4.8, desktopMin: 8.7, mobileExtent: 6, mobileMin: 10.5, desktopTarget: 1.78, mobileTarget: 3.25 },
  peony: { desktopExtent: 4.8, desktopMin: 8.7, mobileExtent: 6, mobileMin: 10.5, desktopTarget: 1.78, mobileTarget: 3.25 },
  dahlia: { desktopExtent: 5.05, desktopMin: 9.05, mobileExtent: 6.25, mobileMin: 10.95, desktopTarget: 1.78, mobileTarget: 3.25 },
  rose: { desktopExtent: 4.45, desktopMin: 8.4, mobileExtent: 5.8, mobileMin: 10.2, desktopTarget: 1.78, mobileTarget: 3.25 },
  bouquet: { desktopExtent: 5.6, desktopMin: 9.8, mobileExtent: 6.8, mobileMin: 11.5, desktopTarget: 1.6, mobileTarget: 2.6 },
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
  const y=mobile ? framing.mobileTarget+Math.max(0,distance-framing.mobileMin)*0.10 : framing.desktopTarget;
  camera.position.set(x,y+0.45,distance); camera.lookAt(x,y,0);
  camera.updateProjectionMatrix();
}
