import * as THREE from 'three';

export const QUALITY = {
  desktop: { u: 36, v: 16 },
  mobile: { u: 24, v: 12 },
  peonyDesktop: { u: 32, v: 14 },
  peonyMobile: { u: 20, v: 10 },
  dahliaDesktop: { u: 26, v: 12 },
  dahliaMobile: { u: 18, v: 9 },
  roseDesktop: { u: 24, v: 12 },
  roseMobile: { u: 16, v: 9 },
};
const clamp = (n) => Math.max(0, Math.min(1, n));
const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// The same parametric surface drives the mesh, veins and edge highlights.
export function petalPoint(u, v, spec = {}) {
  const {
    length = 1.48, width = 0.48, cup = 0.30, lift = 0.02, ruffle = 0.035,
    phase = 0, twist = 0, tipBias = 1, rootTaper = 0.16, edgeCurl = 0.05,
    ridge = 0.028, fold = 0.018, edgeWaves = 8, asymmetry = 0.035, edgePower = 3.6,
    roll = 0, rollBias = 0, tipRound = 0,
  } = spec;
  const profile = Math.sin(Math.PI * Math.pow(u, tipBias));
  const tipExponent = Math.max(0.42, 0.78 - tipRound * 0.8);
  const envelope = Math.pow(Math.max(0, profile), tipExponent) * smoothstep(0, rootTaper, u);
  const edge = Math.abs(v) ** edgePower;
  const wave = Math.sin(u * edgeWaves + phase + v * 2.4) + 0.28 * Math.sin(u * (edgeWaves * 1.65) - phase * 0.7) + 0.13 * Math.sin(u * 17.0 + phase * 1.7 + v * 4.1);
  const ripple = wave * ruffle * edge * envelope;
  const centerDrift = Math.sin(u * 4.8 + phase) * asymmetry * envelope;
  const centerRidge = ridge * Math.exp(-v * v * 32) * envelope;
  const lateralFolds = fold * (Math.exp(-Math.pow((Math.abs(v) - 0.32) / 0.085, 2)) - 0.35) * envelope;
  const curledEdge = edgeCurl * edge * Math.sin(Math.PI * u) * (0.55 + 0.45 * Math.sin(u * 5 + phase));
  const rollAngle = roll * v + rollBias * u;
  const rolledWidth = v * width * envelope * Math.cos(rollAngle * 0.5);
  const rolledLift = roll * width * envelope * (1 - Math.cos(rollAngle));
  return new THREE.Vector3(
    rolledWidth * (1 + 0.055 * Math.sin(u * 6 + phase) * edge) + twist * u * u + centerDrift,
    0.012 + cup * Math.sin(Math.PI * u) + (0.12 * v * v) * envelope + centerRidge + lateralFolds + curledEdge + ripple + rolledLift + lift * u * u + 0.014 * Math.sin(u * 10 + phase + v * 5) * (1 - Math.abs(v)) * envelope,
    0.035 + length * u + roll * width * envelope * Math.sin(rollAngle * 0.5) * 0.12 + 0.022 * Math.sin(u * 5 + phase) * envelope + 0.018 * Math.sin(u * 3.1 + phase * 0.6) * envelope
  );
}

function roundedEnvelope(u, tipWidth) {
  const root = 0.035 + 0.965 * smoothstep(0, 0.18, u);
  const natural = Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.52);
  const tip = smoothstep(0.72, 0.98, u);
  return root * (natural * (1 - tip) + tipWidth * tip);
}

export function dahliaRayPoint(u, v, spec = {}) {
  const {
    length = 1.1, width = 0.42, cup = 0.2, lift = 0, phase = 0,
    asymmetry = 0.025, tipWidth = 0.58, tipRound = 0.075,
  } = spec;
  const envelope = roundedEnvelope(u, tipWidth);
  const edge = Math.abs(v);
  const wave = Math.sin(u * 7 + phase) * 0.35 + Math.sin(u * 13 - phase * 0.6) * 0.12;
  const drift = Math.sin(u * 4 + phase) * asymmetry;
  const tipArc = smoothstep(0.72, 1, u);
  const terminalSweep = tipRound * (1 - Math.sqrt(Math.max(0.12, 1 - v * v)));
  return new THREE.Vector3(
    v * width * envelope + drift * envelope + Math.sign(v) * edge ** 3 * width * 0.04 * tipArc,
    cup * v * v * envelope + 0.06 * Math.sin(Math.PI * u) + 0.026 * Math.sin(u * 6 + phase) * envelope + lift * u * u,
    length * u - terminalSweep * tipArc * length + 0.018 * wave * envelope,
  );
}

export function rosePetalPoint(u, v, spec = {}) {
  const {
    length = 0.9, width = 0.4, cup = 0.36, lift = 0,
    phase = 0, asymmetry = 0.04, roll = 0, edgeCurl = 0.1,
    tipWidth = 0.48, tipRound = 0.06,
  } = spec;
  const envelope = roundedEnvelope(u, tipWidth);
  const edge = Math.abs(v);
  const margin = edge ** 2.4;
  const curl = smoothstep(0.48, 1, u) * margin;
  const lobe = (Math.sin(u * 8 + phase) + 0.32 * Math.sin(u * 15 - phase)) * 0.018 * margin;
  const inwardRoll = roll * smoothstep(0.28, 0.96, u);
  const tipArc = smoothstep(0.76, 1, u);
  const terminalSweep = tipRound * (1 - Math.sqrt(Math.max(0.12, 1 - v * v)));
  return new THREE.Vector3(
    v * width * envelope * (1 - inwardRoll * 0.22) + Math.sin(u * 4 + phase) * asymmetry * envelope,
    cup * (0.18 * Math.sin(Math.PI * u) + 0.48 * margin) + edgeCurl * curl + lobe + lift * u * u,
    length * u - terminalSweep * tipArc * length + 0.045 * inwardRoll * margin + 0.022 * Math.sin(u * 5 + phase) * envelope,
  );
}

export function createDahliaFloretGeometry(quality = { u: 10, v: 6 }) {
  const spec = { length: 0.22, width: 0.12, cup: 0.13, tipWidth: 0.72, tipRound: 0.05 };
  return createDahliaRayGeometry(spec, quality);
}

export function createFilamentGeometry(bend = 0.04) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(bend * 0.36, 0.28, bend * 0.1),
    new THREE.Vector3(bend, 0.68, -bend * 0.08),
    new THREE.Vector3(bend * 0.64, 1, 0),
  ]);
  const segments = 12;
  const geometry = new THREE.TubeGeometry(curve, segments, 0.009, 5, false);
  const positions = geometry.attributes.position;
  for (let i = 0; i <= segments; i++) {
    const center = curve.getPointAt(i / segments);
    const taper = 1 - 0.72 * (i / segments);
    for (let j = 0; j <= 5; j++) {
      const index = i * 6 + j;
      const point = new THREE.Vector3().fromBufferAttribute(positions, index);
      positions.setXYZ(index,
        center.x + (point.x - center.x) * taper,
        center.y + (point.y - center.y) * taper,
        center.z + (point.z - center.z) * taper,
      );
    }
  }
  positions.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

export function createSurface(sample, colorAt, uSegments, vSegments) {
  const positions = [], colors = [], uv = [], indices = [];
  for (let i = 0; i <= uSegments; i++) {
    const u = i / uSegments;
    for (let j = 0; j <= vSegments; j++) {
      const v = j / vSegments * 2 - 1;
      const p = sample(u, v), color = colorAt(u, v);
      positions.push(p.x, p.y, p.z); colors.push(color.r, color.g, color.b); uv.push(j / vSegments, u);
    }
  }
  const row = vSegments + 1;
  for (let i = 0; i < uSegments; i++) for (let j = 0; j < vSegments; j++) {
    const a = i * row + j, b = a + row;
    indices.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices); geometry.computeVertexNormals(); geometry.computeBoundingSphere();
  return geometry;
}

function createClosedPetalGeometry(spec, quality, pointAt) {
  const base = new THREE.Color(spec.base), middle = new THREE.Color(spec.middle), tip = new THREE.Color(spec.tip);
  const surface = createSurface((u,v) => pointAt(u,v,spec), (u,v) => {
    const c = base.clone().lerp(middle, clamp(u * 2.5));
    c.lerp(tip, clamp((u - 0.42) * 1.5 + Math.abs(v) ** 3 * 0.28));
    return c.multiplyScalar(0.96 + 0.045 * Math.sin(v * 36 + u * 11 + (spec.phase ?? 0)));
  }, quality.u, quality.v);
  const rows = quality.v + 1;
  const surfaceCount = (quality.u + 1) * rows;
  const sourcePositions = surface.attributes.position;
  const sourceNormals = surface.attributes.normal;
  const sourceColors = surface.attributes.color;
  const sourceUvs = surface.attributes.uv;
  const positions = new Float32Array(surfaceCount * 2 * 3);
  const colors = new Float32Array(surfaceCount * 2 * 3);
  const uvs = new Float32Array(surfaceCount * 2 * 2);
  const thicknesses = new Float32Array(surfaceCount * 2);
  const thickness = spec.thickness ?? 0.035;

  for (let i = 0; i < surfaceCount; i++) {
    const u = sourceUvs.getY(i);
    const v = sourceUvs.getX(i) * 2 - 1;
    const rootFullness = 0.18 + 0.82 * (1 - smoothstep(0.05, 0.78, u));
    const edgeThinness = 1 - 0.9 * smoothstep(0.35, 0.95, Math.abs(v));
    const localThickness = thickness * rootFullness * edgeThinness;
    const px = sourcePositions.getX(i), py = sourcePositions.getY(i), pz = sourcePositions.getZ(i);
    const nx = sourceNormals.getX(i), ny = sourceNormals.getY(i), nz = sourceNormals.getZ(i);
    const red = sourceColors.getX(i), green = sourceColors.getY(i), blue = sourceColors.getZ(i);
    const uCoord = sourceUvs.getX(i), vCoord = sourceUvs.getY(i);

    for (let side = 0; side < 2; side++) {
      const vertex = i + side * surfaceCount;
      const direction = side === 0 ? 1 : -1;
      const offset = vertex * 3;
      positions[offset] = px + nx * localThickness * 0.5 * direction;
      positions[offset + 1] = py + ny * localThickness * 0.5 * direction;
      positions[offset + 2] = pz + nz * localThickness * 0.5 * direction;
      const pigment = side === 0 ? 1 : 0.97;
      colors[offset] = red * pigment;
      colors[offset + 1] = green * pigment;
      colors[offset + 2] = blue * pigment;
      uvs[vertex * 2] = uCoord;
      uvs[vertex * 2 + 1] = vCoord;
      thicknesses[vertex] = localThickness;
    }
  }

  const indices = [];
  const sourceIndices = surface.index.array;
  for (let i = 0; i < sourceIndices.length; i += 3) {
    const a = sourceIndices[i], b = sourceIndices[i + 1], c = sourceIndices[i + 2];
    indices.push(a, b, c, a + surfaceCount, c + surfaceCount, b + surfaceCount);
  }

  const boundary = [];
  for (let j = 0; j <= quality.v; j++) boundary.push(j);
  for (let i = 1; i <= quality.u; i++) boundary.push(i * rows + quality.v);
  for (let j = quality.v - 1; j >= 0; j--) boundary.push(quality.u * rows + j);
  for (let i = quality.u - 1; i > 0; i--) boundary.push(i * rows);
  const wallStart = surfaceCount * 2;
  const wallVertexCount = boundary.length * 2;
  const wallPositions = new Float32Array(positions.length + wallVertexCount * 3);
  const wallColors = new Float32Array(colors.length + wallVertexCount * 3);
  const wallUvs = new Float32Array(uvs.length + wallVertexCount * 2);
  const wallThicknesses = new Float32Array(thicknesses.length + wallVertexCount);
  wallPositions.set(positions);
  wallColors.set(colors);
  wallUvs.set(uvs);
  wallThicknesses.set(thicknesses);

  for (let i = 0; i < boundary.length; i++) {
    for (let side = 0; side < 2; side++) {
      const sourceVertex = boundary[i] + side * surfaceCount;
      const wallVertex = wallStart + side * boundary.length + i;
      const sourcePosition = sourceVertex * 3, wallPosition = wallVertex * 3;
      const sourceUv = sourceVertex * 2, wallUv = wallVertex * 2;
      wallPositions[wallPosition] = positions[sourcePosition];
      wallPositions[wallPosition + 1] = positions[sourcePosition + 1];
      wallPositions[wallPosition + 2] = positions[sourcePosition + 2];
      wallColors[wallPosition] = Math.min(1, colors[sourcePosition] * 1.045 + 0.012);
      wallColors[wallPosition + 1] = Math.min(1, colors[sourcePosition + 1] * 1.025 + 0.006);
      wallColors[wallPosition + 2] = Math.min(1, colors[sourcePosition + 2] * 1.025 + 0.006);
      wallUvs[wallUv] = uvs[sourceUv];
      wallUvs[wallUv + 1] = uvs[sourceUv + 1];
      wallThicknesses[wallVertex] = thicknesses[sourceVertex];
    }
  }

  for (let i = 0; i < boundary.length; i++) {
    const a = wallStart + i, b = wallStart + (i + 1) % boundary.length;
    const lowerA = a + boundary.length, lowerB = b + boundary.length;
    indices.push(a, b, lowerA, b, lowerB, lowerA);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(wallPositions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(wallColors, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(wallUvs, 2));
  geometry.setAttribute('petalThickness', new THREE.BufferAttribute(wallThicknesses, 1));
  geometry.setIndex(indices);
  const normals = new Float32Array(wallPositions.length);
  const normalAttribute = surface.attributes.normal;
  for (let i = 0; i < surfaceCount; i++) {
    const nx = normalAttribute.getX(i), ny = normalAttribute.getY(i), nz = normalAttribute.getZ(i);
    const source = i * 3;
    normals[source] = nx; normals[source + 1] = ny; normals[source + 2] = nz;
    const lower = (i + surfaceCount) * 3;
    normals[lower] = -nx; normals[lower + 1] = -ny; normals[lower + 2] = -nz;
  }
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  const wallGeometry = new THREE.BufferGeometry();
  wallGeometry.setAttribute('position', new THREE.BufferAttribute(wallPositions.slice(wallStart * 3), 3));
  wallGeometry.setIndex(indices.filter((index) => index >= wallStart).map((index) => index - wallStart));
  wallGeometry.computeVertexNormals();
  normals.set(wallGeometry.attributes.normal.array, wallStart * 3);
  wallGeometry.dispose();
  geometry.computeBoundingSphere();
  geometry.userData.surfaceVertexCount = surfaceCount;
  geometry.userData.wallVertexCount = wallVertexCount;
  surface.dispose();
  return geometry;
}

export function createPetalGeometry(spec, quality) {
  return createClosedPetalGeometry(spec, quality, petalPoint);
}

export function createDahliaRayGeometry(spec, quality) {
  return createClosedPetalGeometry(spec, quality, dahliaRayPoint);
}

export function createRosePetalGeometry(spec, quality) {
  return createClosedPetalGeometry(spec, quality, rosePetalPoint);
}

// Collect line segments in one buffer to avoid a draw call for every vein.
export function lineGeometry(paths, steps = 24) {
  const vertices = [];
  for (const path of paths) {
    let previous = path(0);
    for (let i = 1; i <= steps; i++) {
      const p = path(i / steps);
      vertices.push(previous.x, previous.y, previous.z, p.x, p.y, p.z); previous = p;
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  return geometry;
}

export function createPetalVeins(spec) {
  const point = (u,v) => petalPoint(u,v,spec).add(new THREE.Vector3(0, 0.005, 0));
  const paths = [t => point(0.04 + 0.91*t, 0)];
  for (const side of [-1, 1]) for (let i = 1; i <= 5; i++) {
    paths.push(t => point(0.04 + i*0.045 + t*(0.85 - i*0.045), side * i/6 * Math.sin(t*Math.PI/2)));
  }
  return lineGeometry(paths);
}

export function createPetalEdge(spec) {
  return lineGeometry([-1,1].map(v => t => petalPoint(t,v,spec).add(new THREE.Vector3(0,0.004,0))), 48);
}
