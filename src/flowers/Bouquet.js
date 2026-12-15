import * as THREE from 'three';
import { SPECIMENS } from './Specimens.js';

export function createBouquet(options = {}) {
  const group = new THREE.Group();
  const flowers = [];

  // All stems at origin; blooms fanned by tilt + 90° rotations
  const arrangement = [
    { yaw: 0, tilt: 0.52, scale: 1.05 },
    { yaw: Math.PI / 2, tilt: 0.48, scale: 1.0 },
    { yaw: Math.PI, tilt: 0.50, scale: 0.95 },
    { yaw: (3 * Math.PI) / 2, tilt: 0.46, scale: 0.9 },
  ];

  SPECIMENS.forEach((specimen, index) => {
    const flower = specimen.create(options);
    const { yaw, tilt, scale } = arrangement[index];
    
    // Stems converge at origin, blooms fan outward
    flower.group.position.set(0, 0, 0);
    flower.group.rotation.order = 'YXZ';
    flower.group.rotation.y = yaw;
    flower.group.rotation.x = tilt;
    flower.group.scale.setScalar(scale);

    group.add(flower.group);
    flowers.push(flower);
  });

  return {
    group,
    flowers,
    setGrowth(progress) {
      flowers.forEach(f => f.setGrowth(progress));
    },
    update(time) {
      flowers.forEach(f => f.update(time));
    },
    dispose() {
      flowers.forEach(f => f.dispose());
      group.clear();
    }
  };
}
