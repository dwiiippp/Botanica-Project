export const GROWTH_DURATION = 14;

export const GROWTH_WINDOWS = Object.freeze({
  sepals: [0.02, 0.42],
  outer: [0.12, 0.58],
  middle: [0.32, 0.76],
  inner: [0.52, 0.91],
  center: [0.58, 0.82],
});

const clamp = (value) => Math.max(0, Math.min(1, value));

export function growthProgress(elapsed, duration = GROWTH_DURATION) {
  if (!Number.isFinite(elapsed)) return 0;
  if (!Number.isFinite(duration) || duration <= 0) return 1;
  return clamp(elapsed / duration);
}

export function growthWindow(progress, start, end, offset = 0) {
  const from = start + offset;
  const to = end + offset;
  const t = clamp((clamp(progress) - from) / (to - from));
  return t * t * (3 - 2 * t);
}

export class GrowthTimeline {
  constructor(duration = GROWTH_DURATION, progress = 0) {
    this.duration = Number.isFinite(duration) && duration > 0 ? duration : 0;
    this.elapsed = this.duration * (Number.isFinite(progress) ? clamp(progress) : 1);
  }

  advance(delta, paused = false) {
    if (!paused && Number.isFinite(delta) && delta > 0) {
      this.elapsed = Math.min(this.duration, this.elapsed + delta);
    }
    return this.progress;
  }

  setProgress(progress) {
    this.elapsed = this.duration * (Number.isFinite(progress) ? clamp(progress) : 1);
    return this.progress;
  }

  get progress() {
    return growthProgress(this.elapsed, this.duration);
  }
}
