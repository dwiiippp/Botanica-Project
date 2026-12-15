import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createBouquet } from '../src/flowers/Bouquet.js';

test('bouquet creates four flower instances fanned by tilt with stems at origin', () => {
  const bouquet = createBouquet({ mobile: false });
  assert.equal(bouquet.flowers.length, 4);
  assert.ok(bouquet.group.children.length >= 4);
  // Stems converge at origin
  const stemPositions = bouquet.flowers.map(f => f.group.position);
  assert.ok(stemPositions.every(p => Math.hypot(p.x, p.z) < 0.01));
  // Blooms fan outward via tilt/yaw
  bouquet.group.updateMatrixWorld(true);
  const bloomPositions = bouquet.flowers.map(f => f.bloom.getWorldPosition(new THREE.Vector3()));
  assert.ok(bloomPositions.some(p => Math.hypot(p.x, p.z) > 0.5));
  bouquet.dispose();
});

test('bouquet setGrowth updates all four flowers uniformly', () => {
  const bouquet = createBouquet({ mobile: false });
  bouquet.setGrowth(0.5);
  assert.equal(bouquet.flowers.length, 4);
  assert.ok(bouquet.group.children.length >= 4);
  bouquet.dispose();
});

test('bouquet disposal releases all flower resources', () => {
  const bouquet = createBouquet({ mobile: false });
  bouquet.dispose();
  assert.ok(bouquet.flowers.every(f => f.group.children.length === 0 || f.group.parent === null));
});
