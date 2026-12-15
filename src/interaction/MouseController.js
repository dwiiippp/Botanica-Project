export class MouseController {
  constructor(element) {
    this.targetX = 0;
    this.targetY = 0;
    this.currentX = 0;
    this.currentY = 0;

    element.addEventListener('pointermove', (event) => {
      const bounds = element.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      this.targetY = (x - 0.5) * 0.42;
      this.targetX = (y - 0.5) * 0.16;
    });

    element.addEventListener('pointerleave', () => {
      this.targetX = 0;
      this.targetY = 0;
    });

    element.addEventListener('keydown', (event) => {
      const step = 0.055;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        this.targetY = Math.max(-0.42, Math.min(0.42, this.targetY + (event.key === 'ArrowRight' ? step : -step)));
        event.preventDefault();
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        this.targetX = Math.max(-0.16, Math.min(0.16, this.targetX + (event.key === 'ArrowDown' ? step : -step)));
        event.preventDefault();
      }
    });
  }

  update(object, delta) {
    const smoothing = 1 - Math.exp(-4 * delta);
    this.currentX += (this.targetX - this.currentX) * smoothing;
    this.currentY += (this.targetY - this.currentY) * smoothing;

    object.rotation.x = this.currentX;
    object.rotation.y = this.currentY;
  }
}
