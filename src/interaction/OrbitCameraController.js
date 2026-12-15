import * as THREE from 'three';

export class OrbitCameraController {
  constructor(camera, domElement, target = new THREE.Vector3(0, 0, 0), options = {}) {
    this.camera = camera;
    this.domElement = domElement;
    this.target = target.clone();
    this.minDistance = options.minDistance ?? 1.5;
    this.maxDistance = options.maxDistance ?? 12;
    this.autoRotateEnabled = options.autoRotate ?? false;
    this.autoRotateSpeed = options.autoRotateSpeed ?? 2;

    const offset = camera.position.clone().sub(this.target);
    this.radius = offset.length();
    this.phi = Math.acos(THREE.MathUtils.clamp(offset.y / (this.radius || 1), -1, 1));
    this.theta = Math.atan2(offset.x, offset.z);
    this.homeTarget = this.target.clone();
    this.maxPanDistance = options.maxPanDistance ?? 2.5;
    this.keys = new Set();
    this._forward = new THREE.Vector3();
    this._right = new THREE.Vector3();
    this._up = new THREE.Vector3(0, 1, 0);
    this._move = new THREE.Vector3();

    this.isPointerDown = false;
    this.pointerLast = new THREE.Vector2();
    this.touchDistance = 0;

    this.onPointerDown = this.onPointerDown.bind(this);
    this.onPointerMove = this.onPointerMove.bind(this);
    this.onPointerUp = this.onPointerUp.bind(this);
    this.onWheel = this.onWheel.bind(this);
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onKeyUp = this.onKeyUp.bind(this);

    this.domElement.addEventListener('pointerdown', this.onPointerDown, false);
    this.domElement.addEventListener('pointermove', this.onPointerMove, false);
    this.domElement.addEventListener('pointerup', this.onPointerUp, false);
    this.domElement.addEventListener('wheel', this.onWheel, { passive: false });
    if (typeof document !== 'undefined') {
      document.addEventListener('keydown', this.onKeyDown, false);
      document.addEventListener('keyup', this.onKeyUp, false);
    }

    this.pointers = new Map();
  }

  onPointerDown(event) {
    if (event.pointerType === 'touch') {
      this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (this.pointers.size === 2) {
        const points = Array.from(this.pointers.values());
        this.touchDistance = Math.hypot(points[1].x - points[0].x, points[1].y - points[0].y);
      }
    } else if (event.button === 0) {
      this.isPointerDown = true;
      this.pointerLast.set(event.clientX, event.clientY);
      this.domElement.setPointerCapture(event.pointerId);
    }
  }

  onPointerMove(event) {
    if (event.pointerType === 'touch') {
      if (this.pointers.has(event.pointerId)) {
        this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (this.pointers.size === 2) {
          const points = Array.from(this.pointers.values());
          const newDistance = Math.hypot(points[1].x - points[0].x, points[1].y - points[0].y);
          const scale = newDistance / (this.touchDistance || newDistance);
          this.radius /= scale;
          this.touchDistance = newDistance;
        }
      }
    } else if (this.isPointerDown) {
      const dx = event.clientX - this.pointerLast.x;
      const dy = event.clientY - this.pointerLast.y;
      const speedX = (dx / this.domElement.clientWidth) * Math.PI;
      const speedY = (dy / this.domElement.clientHeight) * Math.PI;
      this.theta -= speedX;
      this.phi -= speedY;
      this.pointerLast.set(event.clientX, event.clientY);
    }
  }

  onPointerUp(event) {
    if (event.pointerType === 'touch') {
      this.pointers.delete(event.pointerId);
      if (this.pointers.size < 2) this.touchDistance = 0;
    } else {
      this.isPointerDown = false;
      this.domElement.releasePointerCapture(event.pointerId);
    }
  }

  onWheel(event) {
    event.preventDefault();
    const factor = Math.exp(-event.deltaY * 0.001);
    this.radius *= factor;
  }

  onKeyDown(event) {
    if (event.key === 'Escape') {
      this.onEscape?.();
    } else if (event.key.toLowerCase() === 'w' || event.key.toLowerCase() === 'a' || 
               event.key.toLowerCase() === 's' || event.key.toLowerCase() === 'd') {
      this.keys.add(event.key.toLowerCase());
    }
  }

  onKeyUp(event) {
    this.keys.delete(event.key.toLowerCase());
  }

  update(delta = 0.016) {
    this.phi = Math.max(0.1, Math.min(Math.PI - 0.1, this.phi));
    this.radius = Math.max(this.minDistance, Math.min(this.maxDistance, this.radius));

    const x = this.target.x + this.radius * Math.sin(this.phi) * Math.sin(this.theta);
    const y = this.target.y + this.radius * Math.cos(this.phi);
    const z = this.target.z + this.radius * Math.sin(this.phi) * Math.cos(this.theta);

    this.camera.position.set(x, y, z);
    this.camera.lookAt(this.target);

    // Handle WASD movement
    if (this.keys.size > 0) {
      this._move.set(0, 0, 0);
      const speed = 2.5 * (delta || 0.016);
      
      this._forward.copy(this.camera.position).sub(this.target).normalize();
      this._right.copy(this._forward).cross(this._up).normalize();
      this._forward.copy(this._up).cross(this._right);

      if (this.keys.has('w')) this._move.sub(this._forward.multiplyScalar(speed));
      if (this.keys.has('s')) this._move.add(this._forward.multiplyScalar(speed));
      if (this.keys.has('a')) this._move.sub(this._right.multiplyScalar(speed));
      if (this.keys.has('d')) this._move.add(this._right.multiplyScalar(speed));

      this.target.add(this._move);
      const panDist = this.target.distanceTo(this.homeTarget);
      if (panDist > this.maxPanDistance) {
        this.target.copy(this.homeTarget).addScaledVector(this.target.clone().sub(this.homeTarget).normalize(), this.maxPanDistance);
      }
    }
  }

  resize(width, height) {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  dispose() {
    this.domElement.removeEventListener('pointerdown', this.onPointerDown);
    this.domElement.removeEventListener('pointermove', this.onPointerMove);
    this.domElement.removeEventListener('pointerup', this.onPointerUp);
    this.domElement.removeEventListener('wheel', this.onWheel);
    if (typeof document !== 'undefined') {
      document.removeEventListener('keydown', this.onKeyDown);
      document.removeEventListener('keyup', this.onKeyUp);
    }
  }
}
