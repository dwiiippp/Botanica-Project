import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { OrbitCameraController } from '../src/interaction/OrbitCameraController.js';

class EventSurface {
  constructor() { 
    this.listeners = new Map(); 
    this.clientWidth = 390;
    this.clientHeight = 844;
  }
  addEventListener(type, listener) {
    const listeners = this.listeners.get(type) ?? new Set();
    listeners.add(listener);
    this.listeners.set(type, listeners);
  }
  removeEventListener(type, listener) { this.listeners.get(type)?.delete(listener); }
  setPointerCapture() {}
  releasePointerCapture() {}
  dispatch(type, event) {
    for (const listener of this.listeners.get(type) ?? []) listener({ preventDefault() {}, ...event });
  }
}

function makeOrbit(options = {}) {
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0, 5);
  const target = new THREE.Vector3(0, 1, 0);
  camera.position.y += target.y;
  camera.lookAt(target);
  const surface = new EventSurface();
  return { camera, target, surface, controller: new OrbitCameraController(camera, surface, target, options) };
}

test('orbit drag changes view direction while staying focused at the same radius', () => {
  const { camera, target, surface, controller } = makeOrbit();
  const initial = camera.position.clone();
  surface.dispatch('pointerdown', { pointerId: 1, button: 0, pointerType: 'mouse', clientX: 120, clientY: 120 });
  surface.dispatch('pointermove', { pointerId: 1, button: 0, pointerType: 'mouse', clientX: 220, clientY: 145 });
  surface.dispatch('pointerup', { pointerId: 1 });
  controller.update();
  assert.ok(camera.position.distanceTo(initial) > 0.1);
  assert.ok(Math.abs(camera.position.distanceTo(target) - 5) < 1e-8);
  controller.dispose();
});

test('wheel and pinch zoom stay inside configured distance limits', () => {
  const { camera, surface, controller } = makeOrbit({ minDistance: 2, maxDistance: 8 });
  const initialDist = camera.position.distanceTo(controller.target);
  surface.dispatch('wheel', { deltaY: 1000 });
  controller.update();
  const afterZoomIn = camera.position.distanceTo(controller.target);
  assert.ok(afterZoomIn < initialDist);
  assert.ok(afterZoomIn >= 2);
  surface.dispatch('wheel', { deltaY: -1000 });
  controller.update();
  const afterZoomOut = camera.position.distanceTo(controller.target);
  assert.ok(afterZoomOut > afterZoomIn);
  assert.ok(afterZoomOut <= 8);
  surface.dispatch('pointerdown', { pointerId: 1, button: 0, pointerType: 'touch', clientX: 0, clientY: 0 });
  surface.dispatch('pointerdown', { pointerId: 2, button: 0, pointerType: 'touch', clientX: 100, clientY: 0 });
  surface.dispatch('pointermove', { pointerId: 2, pointerType: 'touch', clientX: 200, clientY: 0 });
  controller.update();
  assert.ok(camera.position.distanceTo(controller.target) < afterZoomOut);
  controller.dispose();
});

test('resize preserves orbit pose and disposal removes input listeners', () => {
  const { camera, surface, controller } = makeOrbit();
  const position = camera.position.clone();
  controller.resize(390, 844);
  assert.equal(camera.aspect, 390 / 844);
  assert.ok(camera.position.distanceTo(position) < 1e-8);
  controller.dispose();
  assert.equal([...surface.listeners.values()].reduce((count, listeners) => count + listeners.size, 0), 0);
});

test('WASD keys move the orbit target and Escape invokes the exit callback', () => {
  const { controller } = makeOrbit();
  const before = controller.target.clone();
  controller.onKeyDown({ key: 'd' });
  controller.update(0.5);
  assert.ok(controller.target.distanceTo(before) > 0.01);
  controller.onKeyUp({ key: 'd' });
  let escaped = false;
  controller.onEscape = () => { escaped = true; };
  controller.onKeyDown({ key: 'Escape' });
  assert.equal(escaped, true);
  controller.dispose();
});
