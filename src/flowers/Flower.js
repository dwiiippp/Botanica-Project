import * as THREE from 'three';
import { QUALITY, createDahliaFloretGeometry, createDahliaRayGeometry, createFilamentGeometry, createSurface, createPetalGeometry, createRosePetalGeometry, lineGeometry } from './FlowerGeometry.js';
import { createPetalMaterial } from './PetalMaterial.js';
import { GROWTH_WINDOWS, growthWindow } from './Growth.js';

const TAU = Math.PI * 2;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
function rng(seed) { return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }; }
const random = rng;
const smoothLeafRoot = (u) => { const t = Math.max(0, Math.min(1, u / 0.14)); return t * t * (3 - 2 * t); };
const smoothLeafTip = (u) => { const t = Math.max(0, Math.min(1, (u - 0.76) / 0.24)); return t * t * (3 - 2 * t); };
export const BOTANICAL_VARIANTS = Object.freeze({
  peony: {
    petalCount: 32,
    whorls: [
      { count: 12, length: 1.34, width: 0.54, cup: 0.31, lift: -0.08, ruffle: 0.055, angle: -0.42, rootOffset: 0.14, edgeCurl: 0.05, ridge: 0.043, fold: 0.026, tipBias: 0.91, rootTaper: 0.19, edgeWaves: 6, asymmetry: 0.075, angleVariance: 0.14, edgePower: 2.5, base: '#80536b', middle: '#cf91a8', tip: '#f1d1d2' },
      { count: 11, length: 1.18, width: 0.52, cup: 0.36, lift: 0.025, ruffle: 0.07, angle: -0.56, rootOffset: 0.085, edgeCurl: 0.065, ridge: 0.044, fold: 0.03, tipBias: 0.98, rootTaper: 0.17, edgeWaves: 8, asymmetry: 0.08, angleVariance: 0.16, edgePower: 2.4, base: '#914b69', middle: '#dda0b3', tip: '#f8e3dc' },
      { count: 9, length: 0.82, width: 0.35, cup: 0.32, lift: 0.12, ruffle: 0.045, angle: -0.28, rootOffset: 0.035, edgeCurl: 0.04, ridge: 0.036, fold: 0.022, tipBias: 1.02, rootTaper: 0.15, edgeWaves: 7, asymmetry: 0.055, angleVariance: 0.12, edgePower: 2.6, base: '#9c5368', middle: '#df9aa7', tip: '#f4d6ce' },
    ],
  },
  dahlia: {
    petalCount: 53,
    whorls: [
      { growthLayer: 'outer', count: 15, length: 1.12, width: 0.43, cup: 0.16, lift: -0.025, angle: -0.7, angleVariance: 0.04, rootOffset: 0.25, tipWidth: 0.66, tipRound: 0.15, asymmetry: 0.025, thickness: 0.026, base: '#4a0b23', middle: '#81183b', tip: '#bd3c61' },
      { growthLayer: 'middle', count: 17, length: 0.94, width: 0.37, cup: 0.23, lift: 0.015, angle: -0.84, angleVariance: 0.06, rootOffset: 0.2, tipWidth: 0.62, tipRound: 0.14, asymmetry: 0.032, thickness: 0.023, base: '#5b102b', middle: '#98224b', tip: '#d14b73' },
      { growthLayer: 'inner', count: 12, length: 0.7, width: 0.25, cup: 0.3, lift: 0.06, angle: -1.0, angleVariance: 0.06, rootOffset: 0.13, tipWidth: 0.58, tipRound: 0.12, asymmetry: 0.036, thickness: 0.019, base: '#70173c', middle: '#ad315e', tip: '#dc6387' },
      { growthLayer: 'heart', count: 9, length: 0.49, width: 0.19, cup: 0.34, lift: 0.095, angle: -1.12, angleVariance: 0.05, rootOffset: 0.07, tipWidth: 0.54, tipRound: 0.1, asymmetry: 0.03, thickness: 0.016, base: '#821d4a', middle: '#bc3c6e', tip: '#e27898' },
    ],
  },
  rose: {
    petalCount: 38,
    whorls: [
      { growthLayer: 'outer', count: 12, length: 1.08, width: 0.47, cup: 0.34, lift: -0.045, angle: -0.66, angleVariance: 0.08, rootOffset: 0.31, edgeCurl: 0.11, tipWidth: 0.6, tipRound: 0.15, roll: 0.34, thickness: 0.026, base: '#4d0719', middle: '#8f142d', tip: '#c5364b' },
      { growthLayer: 'middle', count: 14, length: 0.88, width: 0.41, cup: 0.44, lift: 0.005, angle: -0.86, angleVariance: 0.1, rootOffset: 0.24, edgeCurl: 0.13, tipWidth: 0.56, tipRound: 0.14, roll: 0.72, thickness: 0.022, base: '#5c0b1e', middle: '#a51b34', tip: '#d94b5c' },
      { growthLayer: 'inner', count: 7, length: 0.5, width: 0.27, cup: 0.48, lift: 0.045, angle: -1.05, angleVariance: 0.09, rootOffset: 0.11, edgeCurl: 0.1, tipWidth: 0.52, tipRound: 0.12, roll: 0.82, thickness: 0.018, base: '#690d22', middle: '#b52a40', tip: '#df5b68' },
      { growthLayer: 'heart', count: 5, length: 0.34, width: 0.21, cup: 0.54, lift: 0.085, angle: -1.18, angleVariance: 0.08, rootOffset: 0.05, edgeCurl: 0.12, tipWidth: 0.48, tipRound: 0.1, roll: 1.02, thickness: 0.016, base: '#741126', middle: '#c53a4b', tip: '#e66c73' },
    ],
  },
  camellia: {
    petalCount: 21,
    whorls: [
      { count: 8, length: 1.45, width: 0.5, cup: 0.27, lift: -0.045, ruffle: 0.009, angle: -0.36, rootOffset: 0.13, edgeCurl: 0.022, ridge: 0.026, fold: 0.012, tipBias: 0.93, rootTaper: 0.22, edgeWaves: 6, asymmetry: 0.032, angleVariance: 0.07, base: '#681c3b', middle: '#bd486e', tip: '#eda0ad' },
      { count: 7, length: 1.14, width: 0.43, cup: 0.31, lift: 0.035, ruffle: 0.012, angle: -0.57, rootOffset: 0.085, edgeCurl: 0.028, ridge: 0.03, fold: 0.014, tipBias: 0.96, rootTaper: 0.19, edgeWaves: 7, asymmetry: 0.034, angleVariance: 0.08, base: '#7f2143', middle: '#d2587a', tip: '#f3b9bd' },
      { count: 6, length: 0.68, width: 0.29, cup: 0.31, lift: 0.12, ruffle: 0.007, angle: -0.2, rootOffset: 0.04, edgeCurl: 0.018, ridge: 0.024, fold: 0.009, tipBias: 0.99, rootTaper: 0.17, edgeWaves: 6, asymmetry: 0.025, angleVariance: 0.07, base: '#972b50', middle: '#e16c8c', tip: '#f7ced0' },
    ],
  },
});

export class Flower {
  constructor({ mobile = false, seed = 33, variant = 'camellia' } = {}) {
    this.group = new THREE.Group();
    this.bloom = new THREE.Group(); this.bloom.position.set(0.02, 2.35, 0); this.bloom.rotation.x = 0.79;
    this.group.add(this.bloom);
    this.rand = random(seed);
    this.variant = BOTANICAL_VARIANTS[variant] ? variant : 'camellia';
    this.bloomTilt = 0.79;
    this.bloom.rotation.x = this.bloomTilt;
    this.whorls = BOTANICAL_VARIANTS[this.variant].whorls;
    this.petals = [];
    this.sepalStates = [];
    this.centerParts = [];
    this.growth = 1;
    this.quality = this.variant === 'peony'
      ? (mobile ? QUALITY.peonyMobile : QUALITY.peonyDesktop)
      : this.variant === 'dahlia'
        ? (mobile ? QUALITY.dahliaMobile : QUALITY.dahliaDesktop)
        : this.variant === 'rose'
          ? (mobile ? QUALITY.roseMobile : QUALITY.roseDesktop)
          : (mobile ? QUALITY.mobile : QUALITY.desktop);
    this.growthWindows = {
      ...GROWTH_WINDOWS,
      ...(this.variant === 'peony' && { outer: [0.08, 0.62], middle: [0.26, 0.78], inner: [0.49, 0.92], sepals: [0.02, 0.48], center: [0.64, 0.9] }),
      ...(this.variant === 'dahlia' && { outer: [0.1, 0.68], middle: [0.18, 0.76], inner: [0.26, 0.84], heart: [0.34, 0.92], sepals: [0.02, 0.36], center: [0.38, 0.9] }),
      ...(this.variant === 'rose' && { outer: [0.08, 0.58], middle: [0.18, 0.76], inner: [0.3, 0.88], heart: [0.42, 0.96], sepals: [0.02, 0.38], center: [0.52, 0.98] }),
    };
    this.petalMaterial = createPetalMaterial({
      peony: this.variant === 'peony',
      dahlia: this.variant === 'dahlia',
      rose: this.variant === 'rose',
    });
    this.leafMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.76 });
    this.leafVein = new THREE.LineBasicMaterial({ color: 0x9fbd83, transparent: true, opacity: 0.52, depthWrite: false });
    this.createStem(); this.createLeaves(); this.createBloom(); this.createSepals(); this.createCenter();
  }

  createStem() {
    this.stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0,0,0), new THREE.Vector3(0.08,0.8,0.02), new THREE.Vector3(-0.04,1.65,0), new THREE.Vector3(0.02,2.35,0),
    ]);
    const geometry = new THREE.TubeGeometry(this.stemCurve, 64, 0.026, 10, false);
    this.group.add(new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: 0x597f4c, roughness: 0.8 })));
  }

  createLeaves() {
    const isDahlia = this.variant === 'dahlia';
    const isRose = this.variant === 'rose';
    const dark = new THREE.Color(isRose ? '#20372a' : '#1b3526');
    const light = new THREE.Color(isRose ? '#78956c' : '#789d63');
    const veins = [];
    const rachises = [];
    const axisZ = new THREE.Vector3(0, 0, 1);
    const addLeaflet = (root, direction, length, width, phase, serration) => {
      const rotation = new THREE.Quaternion().setFromUnitVectors(axisZ, direction.clone().normalize());
      const sample = (u, v) => {
        const body = Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.72);
        const envelope = smoothLeafRoot(u) * body * (1 - 0.36 * smoothLeafTip(u));
        const tooth = 1 + serration * Math.sin(u * 72 + phase) * Math.abs(v) ** 6;
        return new THREE.Vector3(
          v * width * envelope * tooth,
          0.075 * Math.sin(Math.PI * u) * (1 - v * v) + 0.022 * v * v,
          length * u,
        );
      };
      const geometry = createSurface(sample, (u, v) => dark.clone().lerp(light, 0.2 + 0.5 * Math.sin(Math.PI * u) + 0.12 * (1 - Math.abs(v))), 18, 8);
      const leaflet = new THREE.Mesh(geometry, this.leafMaterial);
      leaflet.position.copy(root);
      leaflet.quaternion.copy(rotation);
      this.group.add(leaflet);
      const point = (u, v) => sample(u, v).applyQuaternion(rotation).add(root).add(new THREE.Vector3(0, 0.0025, 0));
      veins.push((t) => point(0.05 + t * 0.88, 0));
      for (const side of [-1, 1]) {
        for (let i = 1; i <= 3; i++) {
          const u = i * 0.19;
          veins.push((t) => point(u + t * 0.14, side * t * 0.84));
        }
      }
    };
    const rachisLine = (start, axis, length) => {
      const direction = axis.clone().normalize();
      rachises.push((t) => start.clone().addScaledVector(direction, length * t));
    };

    if (isDahlia) {
      for (const t of [0.36, 0.62]) {
        const node = this.stemCurve.getPoint(t);
        for (const side of [-1, 1]) {
          const rachis = new THREE.Vector3(side * 0.82, 0.34, 0.42).normalize();
          const length = t < 0.5 ? 0.56 : 0.48;
          rachisLine(node, rachis, length);
          for (const [index, along] of [0.25, 0.47].entries()) {
            const anchor = node.clone().addScaledVector(rachis, length * along);
            for (const flank of [-1, 1]) {
              const leafletDirection = rachis.clone().multiplyScalar(0.18).add(new THREE.Vector3(side * 0.24, 0.16, flank * 0.76));
              addLeaflet(anchor, leafletDirection, 0.34 - along * 0.08, 0.12, t * 9 + side + index + flank, 0.045);
            }
          }
          addLeaflet(node.clone().addScaledVector(rachis, length * 0.55), rachis, 0.42, 0.15, t * 7 + side, 0.045);
        }
      }
    } else if (isRose) {
      for (const [index, t] of [0.32, 0.51, 0.69].entries()) {
        const node = this.stemCurve.getPoint(t);
        const side = index % 2 ? -1 : 1;
        const rachis = new THREE.Vector3(side * 0.55, 0.34, 0.76).normalize();
        const length = 0.42 - index * 0.045;
        rachisLine(node, rachis, length);
        for (const [pair, along] of [0.3, 0.58].entries()) {
          const anchor = node.clone().addScaledVector(rachis, length * along);
          for (const flank of [-1, 1]) {
            const direction = rachis.clone().multiplyScalar(0.48).add(new THREE.Vector3(flank * side * 0.8, 0.12, 0));
            addLeaflet(anchor, direction, 0.34 - pair * 0.055, 0.115, index * 4 + pair * 2 + flank, 0.032);
          }
        }
        addLeaflet(node.clone().addScaledVector(rachis, length * 0.58), rachis, 0.39, 0.135, index * 3, 0.032);
      }
    } else {
      for (const { t, side, length, width, rise } of [
        { t: 0.34, side: -1, length: 1.25, width: 0.25, rise: 0.38 },
        { t: 0.55, side: 1, length: 1.06, width: 0.22, rise: 0.54 },
        { t: 0.72, side: -1, length: 0.65, width: 0.14, rise: 0.31 },
      ]) {
        const root = this.stemCurve.getPoint(t);
        const direction = new THREE.Vector3(side * length, rise, 0.15);
        addLeaflet(root, direction, length, width, t * 6, 0.025);
      }
    }
    this.group.add(new THREE.LineSegments(lineGeometry([...rachises, ...veins], 10), this.leafVein));
  }

  createBloom() {
    let roseSpiralIndex = 0;
    const roseSpiralCount = this.variant === 'rose'
      ? this.whorls.filter((ring) => ring.growthLayer === 'inner' || ring.growthLayer === 'heart').reduce((sum, ring) => sum + ring.count, 0)
      : 0;
    this.whorls.forEach((ring, r) => {
      for (let i=0;i<ring.count;i++) {
        const roseCore = this.variant === 'rose' && (ring.growthLayer === 'inner' || ring.growthLayer === 'heart');
        const spiralProgress = roseCore ? (roseSpiralIndex + 0.5) / roseSpiralCount : 0;
        const spiralAngle = roseCore ? roseSpiralIndex * 0.91 + spiralProgress * TAU * 1.35 : 0;
        if (roseCore) roseSpiralIndex++;
        const spec = {
          ...ring,
          length: ring.length * (0.96 + this.rand() * 0.08),
          width: ring.width * (0.94 + this.rand() * 0.12),
          cup: ring.cup + (this.rand() - 0.5) * 0.05,
          tipBias: ring.tipBias + (this.rand() - 0.5) * 0.07,
          phase: this.rand() * TAU,
          twist: (this.rand() - 0.5) * (this.variant === 'peony' || this.variant === 'rose' ? 0.14 : 0.075),
          roll: ring.roll ? ring.roll + (this.rand() - 0.5) * (ring.rollVariance ?? 0) : 0,
          rollBias: ring.rollVariance ? (this.rand() - 0.5) * ring.rollVariance : 0,
        };
        if (this.variant === 'peony' || this.variant === 'dahlia' || this.variant === 'rose') {
          const hueShift = (this.rand() - 0.5) * (this.variant === 'peony' ? 0.025 : 0.018);
          const lightnessRange = this.variant === 'rose' ? 0.045 : 0.08;
          for (const key of ['base', 'middle', 'tip']) {
            const pigment = new THREE.Color(spec[key]);
            pigment.offsetHSL(hueShift, 0, (this.rand() - 0.5) * lightnessRange);
            spec[key] = `#${pigment.getHexString()}`;
          }
        }
        const petal = new THREE.Group();
        petal.rotation.order = 'YXZ';
        const ringPhase = this.variant === 'dahlia' ? r * 0.72 : this.variant === 'rose' ? r * GOLDEN_ANGLE : r * 0.31;
        const angleJitter = this.variant === 'rose' ? 0.18 : this.variant === 'dahlia' ? 0.14 : 0.09;
        const radialAngle = this.variant === 'dahlia'
          ? i * GOLDEN_ANGLE + ringPhase + (this.rand() - 0.5) * 0.1
          : i / ring.count * TAU + ringPhase + (this.rand() - 0.5) * angleJitter;
        petal.rotation.y = roseCore ? spiralAngle + 0.56 + spiralProgress * 0.22 : radialAngle;
        petal.rotation.x = ring.angle + (this.rand() - 0.5) * (ring.angleVariance ?? 0);
        const rollJitter = this.variant === 'peony' || this.variant === 'rose' ? 0.2 : this.variant === 'dahlia' ? 0.12 : 0.08;
        petal.rotation.z = (this.rand() - 0.5) * rollJitter;
        const rootOffset = roseCore
          ? 0.07 + spiralProgress * 0.14
          : ring.rootOffset + (this.rand() - 0.5) * 0.024;
        const layerRise = this.variant === 'dahlia' ? 0.045 : this.variant === 'rose' ? 0.065 : 0.045;
        const roseCoreRise = roseCore ? 0.075 + spiralProgress * 0.07 : 0;
        petal.position.set(
          Math.sin(petal.rotation.y) * rootOffset,
          r * layerRise + roseCoreRise + (this.rand() - 0.5) * 0.008,
          Math.cos(petal.rotation.y) * rootOffset,
        );
        const detail = this.variant === 'dahlia'
          ? [{ u: 28, v: 14 }, { u: 24, v: 12 }, { u: 18, v: 10 }, { u: 14, v: 8 }][r]
          : this.variant === 'rose'
            ? [{ u: 26, v: 12 }, { u: 22, v: 11 }, { u: 18, v: 9 }, { u: 14, v: 8 }][r]
            : this.quality;
        const quality = this.variant === 'dahlia' || this.variant === 'rose'
          ? { u: Math.max(10, Math.round(detail.u * this.quality.u / (this.variant === 'rose' ? 24 : 26))), v: Math.max(6, Math.round(detail.v * this.quality.v / 12)) }
          : this.quality;
        const petalGeometry = this.variant === 'dahlia'
          ? createDahliaRayGeometry(spec, quality)
          : this.variant === 'rose'
            ? createRosePetalGeometry(spec, quality)
            : createPetalGeometry(spec, quality);
        petal.add(new THREE.Mesh(petalGeometry, this.petalMaterial));
        this.bloom.add(petal);
        this.petals.push({
          petal,
          angle: petal.rotation.x,
          phase: spec.phase,
          spec,
          layer: r,
          growthLayer: ring.growthLayer,
          growthOffset: Math.sin(spec.phase) * 0.012,
          maturePosition: petal.position.clone(),
          matureRotation: petal.rotation.clone(),
          grownRotationX: petal.rotation.x,
          grownRotationZ: petal.rotation.z,
        });
      }
    });
  }

  createSepals() {
    const count = 5;
    const geometry = createPetalGeometry({
      length: 0.32, width: 0.11, cup: 0.055, lift: -0.06, ruffle: 0.005,
      edgeCurl: 0.012, ridge: 0.014, fold: 0.007, tipBias: 1.08, rootTaper: 0.17,
      edgeWaves: 5, phase: 0.7, twist: 0, thickness: 0.028, base: '#35523d', middle: '#62835d', tip: '#9aaf7b',
    }, { u: 28, v: 12 });
    const sepals = new THREE.InstancedMesh(geometry, this.leafMaterial, count);
    const dummy = new THREE.Object3D();
    this.sepalMesh = sepals;
    this.sepalDummy = dummy;
    for (let i = 0; i < count; i++) {
      const angle = i / count * TAU + (this.rand() - 0.5) * 0.12;
      const rotationX = -0.38 + (this.rand() - 0.5) * 0.12;
      const rotationZ = (this.rand() - 0.5) * 0.12;
      const scale = 0.9 + this.rand() * 0.16;
      const x = Math.sin(angle) * 0.055;
      const z = Math.cos(angle) * 0.055;
      dummy.position.set(x, -0.07, z);
      dummy.rotation.set(rotationX, angle, rotationZ);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      sepals.setMatrixAt(i, dummy.matrix);
      this.sepalStates.push({ angle, rotationX, rotationZ, scale, x, z, offset: Math.sin(angle * 3) * 0.01 });
    }
    sepals.instanceMatrix.needsUpdate = true;
    this.bloom.add(sepals);
  }

  createCenter() {
    if (this.variant === 'dahlia') {
      this.createDahliaCenter();
      return;
    }
    if (this.variant === 'rose') {
      this.createRoseCenter();
      return;
    }
    const isPeony = this.variant === 'peony';
    const centerRadius = isPeony ? 0.12 : 0.19;
    const disk = new THREE.Mesh(
      new THREE.SphereGeometry(centerRadius, 24, 14),
      new THREE.MeshStandardMaterial({ color: 0x75402a, roughness: 0.86 }),
    );
    disk.scale.y = 0.56;
    disk.position.y = 0.17;
    this.bloom.add(disk);
    this.centerParts.push(disk);
    const count = 72, up = new THREE.Vector3(0,1,0), dummy = new THREE.Object3D();
    const filamentMaterial = new THREE.MeshStandardMaterial({ color: 0xf2c181, roughness: 0.74 });
    const antherMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72 });
    const pollenMaterial = new THREE.MeshStandardMaterial({ color: 0xe9ad55, roughness: 0.78 });
    const pollenGeometry = new THREE.SphereGeometry(1, 7, 5);
    const antherGeometry = new THREE.LatheGeometry([
      new THREE.Vector2(0, 0), new THREE.Vector2(0.006, 0.006),
      new THREE.Vector2(0.01, 0.02), new THREE.Vector2(0.008, 0.045),
      new THREE.Vector2(0.003, 0.054), new THREE.Vector2(0, 0.056),
    ], 8);
    const filaments = new THREE.InstancedMesh(createFilamentGeometry(), filamentMaterial, count);
    const anthers = new THREE.InstancedMesh(antherGeometry, antherMaterial, count);
    const pollen = new THREE.InstancedMesh(pollenGeometry, pollenMaterial, 72);
    for (let i=0;i<count;i++) {
      const a = i * GOLDEN_ANGLE + Math.sin(i * 2.31) * 0.028;
      const radius = centerRadius * Math.sqrt((i + 0.5) / count) * (0.98 + 0.04 * Math.sin(i * 1.7));
      const start = new THREE.Vector3(Math.cos(a) * radius, 0.2 + Math.sin(i * 1.43) * 0.008, Math.sin(a) * radius);
      const end = new THREE.Vector3(Math.cos(a) * radius * 1.4, 0.3 + 0.1 * this.rand(), Math.sin(a) * radius * 1.4);
      const direction = end.clone().sub(start);
      dummy.position.copy(start);
      dummy.quaternion.setFromUnitVectors(up, direction.clone().normalize());
      dummy.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(up, this.rand() * TAU));
      const filamentScale = 0.78 + this.rand() * 0.38;
      dummy.scale.set(filamentScale, direction.length(), filamentScale);
      dummy.updateMatrix();
      filaments.setMatrixAt(i, dummy.matrix);
      dummy.position.copy(end);
      dummy.scale.set(0.82 + this.rand() * 0.34, 0.84 + this.rand() * 0.32, 0.82 + this.rand() * 0.34);
      dummy.updateMatrix();
      anthers.setMatrixAt(i, dummy.matrix);
      anthers.setColorAt(i, new THREE.Color().setHSL(0.09 + 0.045 * this.rand(), 0.62 + 0.18 * this.rand(), 0.48 + 0.16 * this.rand()));
    }
    for (let i = 0; i < pollen.count; i++) {
      const a = i * GOLDEN_ANGLE * 1.73;
      const radius = isPeony
        ? 0.025 + 0.07 * Math.sqrt((i + 0.5) / pollen.count)
        : 0.035 + 0.11 * Math.sqrt((i + 0.5) / pollen.count);
      dummy.position.set(Math.cos(a) * radius, 0.27 + this.rand() * 0.012, Math.sin(a) * radius);
      dummy.rotation.set(this.rand() * TAU, this.rand() * TAU, 0);
      const size = 0.006 + this.rand() * 0.009;
      dummy.scale.set(size * 1.35, size, size);
      dummy.updateMatrix();
      pollen.setMatrixAt(i, dummy.matrix);
      pollen.setColorAt(i, new THREE.Color().setHSL(0.09 + this.rand() * 0.055, 0.75, 0.48 + this.rand() * 0.18));
    }
    filaments.instanceMatrix.needsUpdate=true; anthers.instanceMatrix.needsUpdate=true; anthers.instanceColor.needsUpdate=true;
    pollen.instanceMatrix.needsUpdate = true; pollen.instanceColor.needsUpdate = true;
    this.bloom.add(filaments,anthers,pollen);
    const pistil = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0, 0), new THREE.Vector2(0.009, 0.03),
        new THREE.Vector2(0.011, 0.1), new THREE.Vector2(0.012, 0.16),
        new THREE.Vector2(0.006, 0.175), new THREE.Vector2(0, 0.18),
      ], 10),
      new THREE.MeshStandardMaterial({ color: 0xf2d29a, roughness: 0.62 }),
    );
    pistil.position.y = 0.2;
    this.bloom.add(pistil);
    this.centerParts.push(filaments, anthers, pollen, pistil);
    if (this.variant === 'peony') {
      const ovaryGeometry = new THREE.SphereGeometry(1, 10, 8);
      const ovaryMaterial = new THREE.MeshStandardMaterial({ color: '#b87878', roughness: 0.62 });
      for (let i = 0; i < 5; i++) {
        const angle = i * TAU / 5 + 0.24;
        const ovary = new THREE.Mesh(ovaryGeometry, ovaryMaterial);
        ovary.position.set(Math.cos(angle) * 0.05, 0.3, Math.sin(angle) * 0.05);
        ovary.scale.set(0.024, 0.048, 0.026);
        ovary.rotation.z = -Math.cos(angle) * 0.13;
        ovary.rotation.x = Math.sin(angle) * 0.13;
        this.bloom.add(ovary);
        this.centerParts.push(ovary);
      }
    }
    const stigma = new THREE.InstancedMesh(
      antherGeometry,
      new THREE.MeshStandardMaterial({ color: 0xe9c58f, roughness: 0.66 }),
      3,
    );
    for (let i = 0; i < stigma.count; i++) {
      const a = i * TAU / stigma.count + 0.18;
      dummy.position.set(Math.cos(a) * 0.012, 0.36 + (i % 2) * 0.003, Math.sin(a) * 0.012);
      dummy.rotation.set(0, a, (i - 1) * 0.08);
      dummy.scale.set(0.68 + i * 0.04, 0.58 + i * 0.05, 0.68 + i * 0.04);
      dummy.updateMatrix();
      stigma.setMatrixAt(i, dummy.matrix);
      stigma.setColorAt(i, new THREE.Color().setHSL(0.105 + i * 0.008, 0.48, 0.69 + i * 0.025));
    }
    stigma.instanceMatrix.needsUpdate = true;
    stigma.instanceColor.needsUpdate = true;
    this.bloom.add(stigma);
    this.centerParts.push(stigma);
    this.captureCenterState();
  }

  createDahliaCenter() {
    const disk = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 16, 10),
      new THREE.MeshStandardMaterial({ color: '#762341', roughness: 0.92 }),
    );
    disk.scale.set(1, 0.72, 1);
    disk.position.y = 0.13;
    this.bloom.add(disk);
    this.centerParts.push(disk);

    const count = 48;
    const florets = new THREE.InstancedMesh(
      createDahliaFloretGeometry(),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.84 }),
      count,
    );
    const dummy = new THREE.Object3D();
    const axis = new THREE.Vector3(0, 0, 1);
    for (let i = 0; i < count; i++) {
      const angle = i * GOLDEN_ANGLE;
      const radius = 0.16 * Math.sqrt((i + 0.5) / count);
      const direction = new THREE.Vector3(Math.cos(angle) * 0.18, 0.96, Math.sin(angle) * 0.18).normalize();
      dummy.position.set(Math.cos(angle) * radius, 0.43 + 0.04 * (1 - radius / 0.18), Math.sin(angle) * radius);
      dummy.quaternion.setFromUnitVectors(axis, direction);
      const size = 0.84 + this.rand() * 0.18;
      dummy.scale.set(size, size * (0.85 + this.rand() * 0.24), size);
      dummy.updateMatrix();
      florets.setMatrixAt(i, dummy.matrix);
      florets.setColorAt(i, new THREE.Color().setHSL(0.94 + this.rand() * 0.035, 0.48 + this.rand() * 0.18, 0.48 + this.rand() * 0.12));
    }
    florets.instanceMatrix.needsUpdate = true;
    florets.instanceColor.needsUpdate = true;
    this.bloom.add(florets);
    this.centerParts.push(florets);
    this.captureCenterState();
  }

  createRoseCenter() {
    const receptacle = new THREE.Mesh(
      new THREE.SphereGeometry(0.072, 14, 8),
      new THREE.MeshStandardMaterial({ color: '#6f1b2b', roughness: 0.82 }),
    );
    receptacle.scale.y = 0.62;
    receptacle.position.y = 0.115;
    this.bloom.add(receptacle);
    this.centerParts.push(receptacle);

    const count = 3;
    const up = new THREE.Vector3(0, 1, 0);
    const dummy = new THREE.Object3D();
    const filaments = new THREE.InstancedMesh(
      createFilamentGeometry(0.009),
      new THREE.MeshStandardMaterial({ color: '#a96a49', roughness: 0.84 }),
      count,
    );
    const antherGeometry = new THREE.SphereGeometry(0.008, 6, 5);
    const anthers = new THREE.InstancedMesh(
      antherGeometry,
      new THREE.MeshStandardMaterial({ color: '#e6a455', roughness: 0.74 }),
      count,
    );
    for (let i = 0; i < count; i++) {
      const angle = i * TAU / count + 0.28;
      const radius = 0.024 + (i % 2) * 0.006;
      const start = new THREE.Vector3(Math.cos(angle) * radius, 0.17, Math.sin(angle) * radius);
      const end = new THREE.Vector3(Math.cos(angle) * (radius + 0.008), 0.2 + this.rand() * 0.006, Math.sin(angle) * (radius + 0.008));
      const direction = end.clone().sub(start);
      dummy.position.copy(start);
      dummy.quaternion.setFromUnitVectors(up, direction.clone().normalize());
      dummy.scale.set(0.42, direction.length() * 0.68, 0.42);
      dummy.updateMatrix();
      filaments.setMatrixAt(i, dummy.matrix);
      dummy.position.copy(end);
      dummy.scale.setScalar(0.58 + this.rand() * 0.12);
      dummy.updateMatrix();
      anthers.setMatrixAt(i, dummy.matrix);
      anthers.setColorAt(i, new THREE.Color().setHSL(0.02 + this.rand() * 0.08, 0.58, 0.42 + this.rand() * 0.18));
    }
    filaments.instanceMatrix.needsUpdate = true;
    anthers.instanceMatrix.needsUpdate = true;
    anthers.instanceColor.needsUpdate = true;
    this.bloom.add(filaments, anthers);
    const budGeometry = createRosePetalGeometry({
      length: 0.32, width: 0.2, cup: 0.58, lift: 0.045, edgeCurl: 0.15,
      roll: 1.05, tipWidth: 0.44, tipRound: 0.04, phase: 0.7,
      base: '#650b1e', middle: '#a82034', tip: '#d24a58', thickness: 0.016,
    }, { u: 16, v: 10 });
    const budPetals = new THREE.InstancedMesh(budGeometry, this.petalMaterial, 5);
    for (let i = 0; i < budPetals.count; i++) {
      const angle = i * TAU / budPetals.count + 0.2;
      dummy.rotation.order = 'YXZ';
      dummy.position.set(Math.cos(angle) * 0.026, 0.29 + (i % 2) * 0.014, Math.sin(angle) * 0.026);
      dummy.rotation.set(-1.08, angle + 0.32, (i % 2 ? 1 : -1) * 0.08);
      dummy.scale.setScalar(0.72 + (i % 3) * 0.08);
      dummy.updateMatrix();
      budPetals.setMatrixAt(i, dummy.matrix);
    }
    budPetals.instanceMatrix.needsUpdate = true;
    this.bloom.add(budPetals);
    this.centerParts.push(filaments, anthers, budPetals);
    this.captureCenterState();
  }

  captureCenterState() {
    this.centerPartStates = this.centerParts.map((part) => {
      let anchorY = 0;
      if (part.isInstancedMesh && part.count) {
        const matrix = new THREE.Matrix4();
        part.getMatrixAt(0, matrix);
        anchorY = new THREE.Vector3().setFromMatrixPosition(matrix).y;
      }
      return { part, scale: part.scale.clone(), position: part.position.clone(), anchorY };
    });
  }

  setGrowth(progress) {
    const value = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 1;
    if (value === this.growth) return value;
    this.growth = value;

    for (const item of this.petals) {
      const layer = item.growthLayer ?? (item.layer === 0 ? 'outer' : item.layer === 1 ? 'middle' : 'inner');
      const [start, end] = this.growthWindows[layer];
      const opening = growthWindow(value, start, end, item.growthOffset);
      const { petal, maturePosition, matureRotation } = item;
      const radial = 0.08 + opening * 0.92;
      petal.position.set(maturePosition.x * radial, maturePosition.y * (0.46 + opening * 0.54), maturePosition.z * radial);
      const closedRotation = (this.variant === 'rose' ? -1.12 : this.variant === 'dahlia' ? -0.9 : this.variant === 'peony' ? -0.94 : -0.78) + item.layer * 0.04;
      item.grownRotationX = opening === 1 ? matureRotation.x : closedRotation + (matureRotation.x - closedRotation) * opening;
      item.grownRotationZ = matureRotation.z * opening;
      petal.rotation.set(item.grownRotationX, matureRotation.y, item.grownRotationZ);
      petal.scale.set(0.12 + opening * 0.88, 0.12 + opening * 0.88, 0.08 + opening * 0.92);
      item.opening = opening;
    }

    const dummy = this.sepalDummy;
    for (let i = 0; i < this.sepalStates.length; i++) {
      const state = this.sepalStates[i];
      const opening = growthWindow(value, ...this.growthWindows.sepals, state.offset);
      const radial = 0.64 + opening * 0.36;
      dummy.position.set(state.x * radial, -0.025 - 0.045 * opening, state.z * radial);
      dummy.rotation.set(state.rotationX + (0.48 - state.rotationX) * (1 - opening), state.angle, state.rotationZ * opening);
      dummy.scale.set(state.scale * (0.58 + opening * 0.42), state.scale * (0.82 + opening * 0.18), state.scale * (0.62 + opening * 0.38));
      dummy.updateMatrix();
      this.sepalMesh.setMatrixAt(i, dummy.matrix);
    }
    this.sepalMesh.instanceMatrix.needsUpdate = true;

    const centerReveal = 0.015 + growthWindow(value, ...this.growthWindows.center) * 0.985;
    for (const { part, scale, position, anchorY } of this.centerPartStates) {
      part.scale.copy(scale).multiplyScalar(centerReveal);
      if (part.isInstancedMesh) {
        part.position.set(position.x, position.y + anchorY * (1 - centerReveal), position.z);
      }
    }
    return value;
  }

  update(elapsed) {
    for (const {petal,phase,opening=1,grownRotationX,grownRotationZ} of this.petals) {
      petal.rotation.x = grownRotationX + Math.sin(elapsed*0.65+phase)*0.014*opening;
      petal.rotation.z = grownRotationZ + Math.cos(elapsed*0.46+phase)*0.009*opening;
    }
    this.group.position.y = Math.sin(elapsed*0.8)*0.025;
    this.bloom.rotation.x = this.bloomTilt + Math.sin(elapsed*0.45)*0.018;
  }

  dispose() {
    const geometries=new Set(), materials=new Set();
    this.group.traverse(o=>{ if(o.geometry)geometries.add(o.geometry); if(o.material)materials.add(o.material); if(o.isInstancedMesh)o.dispose(); });
    geometries.forEach(g=>g.dispose()); materials.forEach(m=>m.dispose());
    this.group.removeFromParent();
  }
}
