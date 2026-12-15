import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BOTANICAL_VARIANTS, Flower } from '../src/flowers/Flower.js';
import { GROWTH_DURATION, growthProgress, growthWindow } from '../src/flowers/Growth.js';
import { createDahliaFloretGeometry, createDahliaRayGeometry, createFilamentGeometry, createPetalGeometry, createPetalVeins, createRosePetalGeometry, dahliaRayPoint, petalPoint, rosePetalPoint, QUALITY } from '../src/flowers/FlowerGeometry.js';
import { createPetalMaterial } from '../src/flowers/PetalMaterial.js';
import { MouseController } from '../src/interaction/MouseController.js';
import { createScene } from '../src/core/Scene.js';
import { SPECIMENS } from '../src/flowers/Specimens.js';
import { createCamera, fitCamera, fitCameraToObject } from '../src/core/Camera.js';
const spec = {base:'#65173b',middle:'#c63b78',tip:'#ff9cc3',phase:0.5};

test('growth timing is normalized, bounded, and eases deterministically', () => {
  assert.equal(growthProgress(0), 0);
  assert.equal(growthProgress(GROWTH_DURATION / 4), 0.25);
  assert.equal(growthProgress(GROWTH_DURATION), 1);
  assert.equal(growthProgress(GROWTH_DURATION * 2), 1);
  assert.equal(growthProgress(-1), 0);
  assert.equal(growthProgress(0, 0), 1);
  assert.equal(growthWindow(0, 0.1, 0.5), 0);
  assert.equal(growthWindow(0.3, 0.1, 0.5), growthWindow(0.3, 0.1, 0.5));
  assert.equal(growthWindow(1, 0.1, 0.5), 1);
});

test('growth timeline pauses without skipping and resumes from the same normalized point', async () => {
  const { GrowthTimeline } = await import('../src/flowers/Growth.js');
  assert.equal(typeof GrowthTimeline, 'function');
  const timeline = new GrowthTimeline();
  assert.equal(timeline.advance(GROWTH_DURATION / 4), 0.25);
  assert.equal(timeline.advance(5, true), 0.25);
  assert.equal(timeline.advance(GROWTH_DURATION / 4), 0.5);
  assert.equal(timeline.setProgress(1), 1);
  assert.equal(timeline.advance(1), 1);
});

test('surface attributes, indices and vein positions are finite', () => {
  for (const quality of Object.values(QUALITY)) {
    const g=createPetalGeometry(spec,quality);
    const n=(quality.u+1)*(quality.v+1);
    assert.equal(g.userData.surfaceVertexCount,n);
    assert.equal(g.attributes.position.count,n*2+4*(quality.u+quality.v));
    assert.equal(g.attributes.normal.count,n*2+4*(quality.u+quality.v));
    assert.equal(g.attributes.color.count,n*2+4*(quality.u+quality.v));
    assert.equal(g.attributes.petalThickness.count,n*2+4*(quality.u+quality.v));
    assert.equal(g.index.count,quality.u*quality.v*12+12*(quality.u+quality.v));
    for (const a of Object.values(g.attributes)) assert.ok(a.array.every(Number.isFinite));
    assert.ok(g.index.array.every(i=>i<g.attributes.position.count));
    const wallIndexStart=quality.u*quality.v*12;
    assert.ok(g.index.array.slice(wallIndexStart).every(i=>i>=n*2));
    const position=g.attributes.position, wallStart=n*2, wallLength=2*(quality.u+quality.v);
    assert.ok(g.attributes.normal.getZ(wallStart) < 0);
    assert.deepEqual(
      [position.getX(0),position.getY(0),position.getZ(0)],
      [position.getX(wallStart),position.getY(wallStart),position.getZ(wallStart)],
    );
    assert.deepEqual(
      [position.getX(n),position.getY(n),position.getZ(n)],
      [position.getX(wallStart+wallLength),position.getY(wallStart+wallLength),position.getZ(wallStart+wallLength)],
    );
    assert.ok(g.attributes.color.getX(wallStart)>g.attributes.color.getX(0));
    const row=quality.v+1, center=Math.floor(quality.v/2), thickness=g.attributes.petalThickness;
    assert.ok(thickness.getX(center)>thickness.getX(0));
    assert.ok(thickness.getX(0)<thickness.getX(center)*0.2);
    assert.ok(thickness.getX(center)>thickness.getX(quality.u*row+center));
    g.dispose();
  }
  const veins=createPetalVeins(spec); assert.ok(veins.attributes.position.array.every(Number.isFinite)); veins.dispose();
});

test('petals taper to a narrow attachment and carry a nontransparent shader material', () => {
  const base = petalPoint(0.02, 0, spec);
  const shoulder = petalPoint(0.5, 0.8, spec);
  assert.ok(Math.abs(base.x) < Math.abs(shoulder.x));
  assert.ok(shoulder.y > base.y);

  const material = createPetalMaterial();
  const shader = {
    vertexShader: '#include <common>\nvoid main() {\n#include <begin_vertex>\n}',
    fragmentShader: '#include <common>\nvoid main() {\n#include <color_fragment>\n#include <roughnessmap_fragment>\n#include <emissivemap_fragment>\n}',
  };
  material.onBeforeCompile(shader);
  assert.match(shader.vertexShader, /vPetalUv/);
  assert.match(shader.vertexShader, /vPetalThickness/);
  assert.match(shader.fragmentShader, /petalBranch/);
  assert.match(shader.fragmentShader, /vPetalThickness/);
  assert.match(shader.fragmentShader, /tissueTransmission/);
  assert.match(shader.fragmentShader, /petalPigment/);
  assert.match(shader.fragmentShader, /directionalLights/);
  assert.match(shader.fragmentShader, /edgeLight \* 0\.035/);
  assert.equal(material.transparent, false);
  material.dispose();
});

test('Dahlia and Rose use distinct low-gloss material profiles', () => {
  for (const [profile, edgeTint, roughness, sheen] of [
    ['dahlia', /vec3\(0\.56, 0\.2, 0\.32\)/, 0.92, 0.16],
    ['rose', /vec3\(0\.72, 0\.2, 0\.27\)/, 0.82, 0.2],
  ]) {
    const material = createPetalMaterial({ [profile]: true });
    const shader = {
      vertexShader: '#include <common>\nvoid main() {\n#include <begin_vertex>\n}',
      fragmentShader: '#include <common>\nvoid main() {\n#include <color_fragment>\n#include <roughnessmap_fragment>\n#include <emissivemap_fragment>\n}',
    };
    material.onBeforeCompile(shader);
    assert.match(shader.fragmentShader, edgeTint);
    assert.equal(material.roughness, roughness);
    assert.equal(material.sheen, sheen);
    material.dispose();
  }
});

test('flower rotation can be reached and adjusted with keyboard arrows', () => {
  const listeners = {};
  const controller = new MouseController({ addEventListener: (name, callback) => { listeners[name] = callback; } });
  const object = { rotation: { x: 0, y: 0 } };
  let prevented = false;
  listeners.keydown({ key: 'ArrowRight', preventDefault: () => { prevented = true; } });
  controller.update(object, 0.5);
  assert.ok(object.rotation.y > 0);
  assert.equal(prevented, true);
});

test('flower defaults to seeded camellia petals and instanced floral structures',()=>{
  const a=new Flower({seed:33}),b=new Flower({seed:33,mobile:true});
  assert.equal(a.petals.length,BOTANICAL_VARIANTS.camellia.petalCount); assert.equal(b.petals.length,BOTANICAL_VARIANTS.camellia.petalCount);
  assert.ok(a.petals.every(({angle})=>Number.isFinite(angle)));
  assert.deepEqual(a.petals.map(p=>p.angle),b.petals.map(p=>p.angle));
  assert.deepEqual(a.bloom.children.filter(o=>o.isInstancedMesh).map(o=>o.count),[5,72,72,72,3]);
  a.update(2); assert.ok(Number.isFinite(a.petals[0].petal.rotation.x));
  a.dispose(); b.dispose();
});

test('specimen registry keeps Camellia first and builds a distinct, layered Peony', () => {
  assert.deepEqual(SPECIMENS.map(({ id }) => id), ['camellia', 'peony', 'dahlia', 'rose']);
  const camellia = SPECIMENS[0].create({ seed: 33 });
  const peony = SPECIMENS[1].create({ seed: 33 });
  assert.equal(camellia.variant, 'camellia');
  assert.equal(peony.variant, 'peony');
  assert.equal(peony.petals.length, 32);
  assert.ok(peony.quality.u < camellia.quality.u);
  assert.ok(peony.whorls[0].width > camellia.whorls[0].width);
  assert.ok(peony.whorls[1].ruffle > camellia.whorls[1].ruffle);
  assert.equal(peony.centerParts.filter((part) => part.isMesh && !part.isInstancedMesh && part.geometry.type === 'SphereGeometry').length, 6);
  camellia.dispose();
  peony.dispose();
});

test('collection specimens expose concise descriptions for the landing index', () => {
  assert.deepEqual(SPECIMENS.map(({ id }) => id), ['camellia', 'peony', 'dahlia', 'rose']);
  assert.ok(SPECIMENS.every(({ description }) => typeof description === 'string' && description.trim().length > 20));
});

test('Dahlia and Rose registry entries carry unique identities and species profiles', () => {
  const dahliaEntry = SPECIMENS.find(({ id }) => id === 'dahlia');
  const roseEntry = SPECIMENS.find(({ id }) => id === 'rose');
  const dahlia = dahliaEntry.create({ seed: 29 });
  const rose = roseEntry.create({ seed: 29 });
  assert.equal(new Set(SPECIMENS.map(({ id }) => id)).size, SPECIMENS.length);
  assert.deepEqual([dahliaEntry.name, dahliaEntry.botanicalName, dahliaEntry.number], ['Velvet Dahlia', 'Dahlia pinnata', '003']);
  assert.deepEqual([roseEntry.name, roseEntry.botanicalName, roseEntry.number], ['Crimson Rose', 'Rosa x hybrida', '004']);
  assert.equal(dahlia.variant, 'dahlia');
  assert.equal(rose.variant, 'rose');
  assert.equal(dahlia.petals.length, 53);
  assert.equal(rose.petals.length, 38);
  assert.equal(dahliaEntry.growthDuration, 16);
  assert.equal(roseEntry.growthDuration, 18);
  assert.ok(rose.petals.filter(({ layer }) => layer === 3).every(({ spec }) => spec.roll > 0.8));
  const spiralRadii = rose.petals
    .filter(({ growthLayer }) => growthLayer === 'inner' || growthLayer === 'heart')
    .map(({ petal }) => Math.hypot(petal.position.x, petal.position.z));
  assert.ok(Math.max(...spiralRadii) - Math.min(...spiralRadii) > 0.07);
  const dahliaFlorets = dahlia.centerParts.find((part) => part.isInstancedMesh);
  assert.equal(dahliaFlorets.count, 48);
  assert.ok(dahliaFlorets.geometry.attributes.normal.array.every(Number.isFinite));
  assert.equal(rose.centerParts.find((part) => part.isInstancedMesh).count, 3);
  assert.equal(dahlia.group.children.filter((child) => child.isMesh && child.geometry.attributes.color).length, 20);
  assert.equal(rose.group.children.filter((child) => child.isMesh && child.geometry.attributes.color).length, 15);
  dahlia.dispose();
  rose.dispose();
});

test('Dahlia ray and core florets use rounded, curved closed surfaces', () => {
  const geometry = createDahliaFloretGeometry();
  const ray = createDahliaRayGeometry({ ...spec, length: 1, width: 0.4, cup: 0.2, tipWidth: 0.6 }, { u: 24, v: 12 });
  const rose = createRosePetalGeometry({ ...spec, length: 0.8, width: 0.42, cup: 0.4, edgeCurl: 0.12, roll: 0.7, tipWidth: 0.5 }, { u: 20, v: 10 });
  for (const mesh of [geometry, ray, rose]) {
    assert.ok(mesh.attributes.position.array.every(Number.isFinite));
    assert.ok(mesh.attributes.normal.array.every(Number.isFinite));
    assert.ok(mesh.attributes.normal.array.some((value) => Math.abs(value) > 0.2));
    mesh.dispose();
  }
  const dahliaTip = dahliaRayPoint(0.99, 0.8, { width: 0.4, tipWidth: 0.6 });
  const roseTip = rosePetalPoint(0.99, 0.8, { width: 0.4, tipWidth: 0.5 });
  assert.ok(Math.abs(dahliaTip.x) > 0.04);
  assert.ok(Math.abs(roseTip.x) > 0.04);
});

test('Rose inner-petal rolling adds finite cross-section curvature', () => {
  const flat = petalPoint(0.62, 0.9, { ...spec, width: 0.32, roll: 0 });
  const rolled = petalPoint(0.62, 0.9, { ...spec, width: 0.32, roll: 1, rollBias: 0.12 });
  const pointed = petalPoint(0.98, 0.9, { ...spec, width: 0.32, tipRound: 0 });
  const rounded = petalPoint(0.98, 0.9, { ...spec, width: 0.32, tipRound: 0.4 });
  assert.ok(Number.isFinite(rolled.x) && Number.isFinite(rolled.y) && Number.isFinite(rolled.z));
  assert.notDeepEqual(rolled.toArray(), flat.toArray());
  assert.ok(Math.abs(rounded.x) > Math.abs(pointed.x));
});

test('Peony carpels stay compact inside the stamen ring', () => {
  const flower = new Flower({ variant: 'peony' });
  const spheres = flower.centerParts.filter((part) => part.isMesh && !part.isInstancedMesh && part.geometry.type === 'SphereGeometry');
  const receptacleRadius = spheres[0].geometry.parameters.radius * spheres[0].scale.x;
  assert.ok(receptacleRadius <= 0.13, `Peony receptacle radius is ${receptacleRadius}`);
  assert.ok(spheres.slice(1).every((ovary) => ovary.scale.y <= 0.05));
  const matureScales = flower.centerParts.map((part) => part.scale.toArray());
  flower.setGrowth(0.8);
  flower.setGrowth(1);
  assert.deepEqual(flower.centerParts.map((part) => part.scale.toArray()), matureScales);
  flower.dispose();
});

test('sepals attach around the receptacle instead of sharing one central root', () => {
  const flower = new Flower({ seed: 12 });
  const sepals = flower.bloom.children.find((child) => child.isInstancedMesh && child.count === 5);
  const first = new THREE.Matrix4(), second = new THREE.Matrix4();
  sepals.getMatrixAt(0, first);
  sepals.getMatrixAt(1, second);
  const a = new THREE.Vector3().setFromMatrixPosition(first);
  const b = new THREE.Vector3().setFromMatrixPosition(second);
  assert.ok(Math.hypot(a.x, a.z) > 0.04);
  assert.ok(a.distanceTo(b) > 0.04);
  flower.dispose();
});

test('botanical variants keep stable, distinct whorl profiles', () => {
  const variants = ['peony', 'dahlia', 'camellia', 'rose'];
  const profiles = variants.map((variant) => {
    const a = new Flower({ seed: 81, variant });
    const b = new Flower({ seed: 81, variant });
    const profile = a.petals.map(({ angle, spec }) => [angle, spec.length, spec.width, spec.cup, spec.ruffle]);
    assert.deepEqual(profile, b.petals.map(({ angle, spec }) => [angle, spec.length, spec.width, spec.cup, spec.ruffle]));
    assert.ok(a.petals.every(({ petal }) => [petal.rotation.x, petal.rotation.y, petal.rotation.z].every(Number.isFinite)));
    assert.equal(a.petals.length, BOTANICAL_VARIANTS[variant].petalCount);
    assert.ok(a.whorls[0].rootOffset > a.whorls[1].rootOffset);
    assert.ok(a.whorls[1].rootOffset > a.whorls[2].rootOffset);
    let offset = 0;
    for (const whorl of a.whorls) {
      const petals = a.petals.slice(offset, offset + whorl.count);
      const angles = petals
        .map(({ petal }) => (petal.rotation.y + Math.PI * 2) % (Math.PI * 2))
        .sort((x, y) => x - y);
      const gaps = angles.map((angle, i) => (angles[(i + 1) % angles.length] + (i === angles.length - 1 ? Math.PI * 2 : 0)) - angle);
      if (!(variant === 'dahlia' || variant === 'rose' && (whorl.growthLayer === 'inner' || whorl.growthLayer === 'heart'))) {
        assert.ok(Math.min(...gaps) > Math.PI * 2 / whorl.count * 0.58);
      }
      const rootRadii = petals.map(({ petal }) => Math.hypot(petal.position.x, petal.position.z));
      assert.ok(Math.max(...rootRadii) - Math.min(...rootRadii) > 0.005);
      offset += whorl.count;
    }
    a.dispose();
    b.dispose();
    return profile;
  });
  assert.notDeepEqual(profiles[0], profiles[1]);
  assert.notDeepEqual(profiles[1], profiles[2]);
  assert.notDeepEqual(profiles[2], profiles[3]);
});

test('every botanical profile remains below the desktop triangle budget', () => {
  for (const variant of ['peony', 'dahlia', 'camellia', 'rose']) {
    const flower = new Flower({ variant });
    let triangles = 0;
    flower.group.traverse((object) => {
      if (!object.isMesh) return;
      const geometryTriangles = object.geometry.index
        ? object.geometry.index.count / 3
        : object.geometry.attributes.position.count / 3;
      triangles += geometryTriangles * (object.isInstancedMesh ? object.count : 1);
    });
    assert.ok(triangles < 100_000, `${variant} uses ${triangles} triangles`);
    flower.dispose();
  }
});

test('mobile profiles preserve topology and stay within the triangle budget through growth', () => {
  for (const variant of ['camellia', 'peony', 'dahlia', 'rose']) {
    const flower = new Flower({ variant, mobile: true });
    const renderables = [];
    let triangles = 0;
    flower.group.traverse((object) => {
      if (!object.isMesh) return;
      const geometryTriangles = object.geometry.index
        ? object.geometry.index.count / 3
        : object.geometry.attributes.position.count / 3;
      triangles += geometryTriangles * (object.isInstancedMesh ? object.count : 1);
      renderables.push([object, object.geometry]);
    });
    assert.ok(triangles < 100_000, `${variant} mobile uses ${triangles} triangles`);

    for (const progress of [0, 0.25, 0.5, 0.75, 1]) {
      flower.setGrowth(progress);
      assert.deepEqual(renderables.map(([object]) => object.geometry), renderables.map(([, geometry]) => geometry));
    }
    flower.dispose();
  }
});

test('growth opens whorls in order and restores the exact mature transforms', () => {
  for (const variant of ['camellia', 'peony', 'dahlia', 'rose']) {
    const flower = new Flower({ seed: 47, variant });
    const mature = flower.petals.map(({ petal }) => [
      ...petal.position.toArray(), ...petal.rotation.toArray(), ...petal.scale.toArray(),
    ]);
    const sepals = flower.bloom.children.find((child) => child.isInstancedMesh && child.count === 5);
    const matureSepals = Array.from({ length: sepals.count }, (_, i) => {
      const matrix = new THREE.Matrix4();
      sepals.getMatrixAt(i, matrix);
      return matrix.toArray();
    });
    const matureCenterScales = flower.centerParts.map((part) => part.scale.toArray());

    assert.equal(flower.setGrowth(0), 0);
    assert.ok(flower.petals[0].petal.scale.z < 1);
    assert.ok(flower.petals[0].petal.scale.y < 0.2);
    assert.ok(flower.petals[0].petal.position.length() < Math.hypot(mature[0][0], mature[0][2]) + 0.02);
    assert.equal(flower.setGrowth(0.25), 0.25);
    flower.setGrowth(0.5);
    const earlyWhorlScales = [0, 1, 2].map((whorl) => flower.petals[flower.whorls.slice(0, whorl).reduce((sum, ring) => sum + ring.count, 0)].petal.scale.z);
    assert.ok(earlyWhorlScales[0] > earlyWhorlScales[1]);
    assert.ok(earlyWhorlScales[1] > earlyWhorlScales[2]);

    flower.setGrowth(0.5);
    const midpoint = flower.petals.map(({ petal }) => [
      ...petal.position.toArray(), ...petal.rotation.toArray(), ...petal.scale.toArray(),
    ]);
    flower.setGrowth(0.5);
    assert.deepEqual(flower.petals.map(({ petal }) => [
      ...petal.position.toArray(), ...petal.rotation.toArray(), ...petal.scale.toArray(),
    ]), midpoint);
    flower.setGrowth(0.75);
    const centerCount = variant === 'dahlia' ? 48 : variant === 'rose' ? 3 : 72;
    const filaments = flower.centerParts.find((part) => part.isInstancedMesh && part.count === centerCount);
    assert.ok(filaments.scale.x >= (variant === 'peony' ? 0.35 : variant === 'dahlia' ? 0.3 : variant === 'rose' ? 0.25 : 0.75));
    const filamentMatrix = new THREE.Matrix4();
    filaments.getMatrixAt(0, filamentMatrix);
    const filamentBase = new THREE.Vector3().setFromMatrixPosition(filamentMatrix).y;
    assert.ok(Math.abs(filaments.position.y + filaments.scale.y * filamentBase - filamentBase) < 0.015);
    flower.setGrowth(1);
    assert.deepEqual(flower.petals.map(({ petal }) => [
      ...petal.position.toArray(), ...petal.rotation.toArray(), ...petal.scale.toArray(),
    ]), mature);
    assert.deepEqual(Array.from({ length: sepals.count }, (_, i) => {
      const matrix = new THREE.Matrix4();
      sepals.getMatrixAt(i, matrix);
      return matrix.toArray();
    }), matureSepals);
    assert.deepEqual(flower.centerParts.map((part) => part.scale.toArray()), matureCenterScales);
    const instanceVersion = sepals.instanceMatrix.version;
    flower.setGrowth(1);
    assert.equal(sepals.instanceMatrix.version, instanceVersion);
    flower.dispose();
  }
});

test('stamen filament geometry carries a smooth bend and finite tapered sections', () => {
  const geometry = createFilamentGeometry(0.04);
  const positions = geometry.attributes.position.array;
  assert.ok(positions.every(Number.isFinite));
  assert.ok(Math.max(...positions.filter((_, i) => i % 3 === 0)) > 0.02);
  geometry.dispose();
});

test('lighting prioritizes a warm key with a restrained rose rim and warm fill', () => {
  const scene = createScene();
  const lights = scene.children.filter((child) => child.isDirectionalLight);
  const ambient = scene.children.find((child) => child.isHemisphereLight);
  assert.equal(lights.length, 3);
  assert.equal(ambient.intensity, 0.62);
  assert.ok(lights[0].intensity > lights[1].intensity);
  assert.ok(lights[1].intensity >= 1.45);
  assert.ok(lights[1].position.z < 0);
  assert.ok(lights[1].intensity > lights[2].intensity);
  assert.equal(lights[2].color.getHex(), 0xffd4b8);
});

test('specimen camera framing gives the broad Dahlia more room than the compact Rose', () => {
  const camera = createCamera();
  fitCamera(camera, 1440, 900, 'dahlia');
  const dahliaDistance = camera.position.z;
  fitCamera(camera, 1440, 900, 'rose');
  assert.ok(camera.position.z < dahliaDistance);
});

test('portrait camera framing keeps the complete specimen near the visual center', () => {
  const camera = createCamera();
  fitCamera(camera, 390, 410, 'camellia');
  assert.ok(camera.position.z < 9.5, `portrait distance was ${camera.position.z}`);
  assert.ok(camera.position.y - 0.45 >= 1.45 && camera.position.y - 0.45 <= 1.9);
  assert.equal(camera.aspect, 390 / 410);
});

test('mobile camera uses the dedicated portrait stage to give the bloom more of the frame', () => {
  for (const [width, height] of [[320, 280], [375, 308], [390, 320], [430, 353], [768, 520]]) {
    const camera = createCamera();
    fitCamera(camera, width, height, 'camellia');
    assert.ok(camera.position.z <= 7.2, `${width}x${height} distance was ${camera.position.z}`);
    assert.ok(camera.position.y - 0.45 >= 1.6 && camera.position.y - 0.45 <= 2);
    assert.equal(camera.aspect, width / height);
  }
});

test('focused camera fits the complete flower bounds in portrait and landscape stages', () => {
  for (const specimen of SPECIMENS) {
    const flower = specimen.create({ mobile: true });
    flower.setGrowth(1);
    flower.group.updateWorldMatrix(true, true);
    const bounds = new THREE.Box3().setFromObject(flower.group);

    for (const [width, height] of [[320, 410], [375, 481], [390, 500], [430, 551], [844, 250]]) {
      const camera = createCamera();
      const frame = fitCameraToObject(camera, flower.group, width, height);
      camera.updateMatrixWorld(true);
      const corners = [];
      for (const x of [bounds.min.x, bounds.max.x]) {
        for (const y of [bounds.min.y, bounds.max.y]) {
          for (const z of [bounds.min.z, bounds.max.z]) corners.push(new THREE.Vector3(x, y, z).project(camera));
        }
      }
      assert.ok(corners.every(({ x, y }) => Math.abs(x) < 1 && Math.abs(y) < 1), `${specimen.id} clips at ${width}x${height}`);
      const verticalFill = Math.max(...corners.map(({ y }) => Math.abs(y)));
      assert.ok(verticalFill >= 0.65 && verticalFill <= 0.75, `${specimen.id} fill at ${width}x${height} was ${verticalFill}`);
      assert.ok(frame.distance > 0);
      assert.ok(Math.abs(frame.target.distanceTo(bounds.getCenter(new THREE.Vector3()))) < 1e-8);
      assert.equal(camera.aspect, width / height);
      assert.equal(camera.fov, 42);
    }
    flower.dispose();
  }
});

test('desktop camera retains the editorial side offset and original distance', () => {
  const camera = createCamera();
  fitCamera(camera, 1380, 768, 'camellia');
  assert.equal(camera.position.z, 8.7);
  assert.ok(camera.position.x < 0);
  assert.equal(camera.position.y - 0.45, 1.78);
});

test('switching specimens can release their unique geometry and material resources', () => {
  const flower = SPECIMENS.find(({ id }) => id === 'rose').create();
  const petalMesh = flower.petals[0].petal.children[0];
  let geometryDisposed = false;
  let materialDisposed = false;
  petalMesh.geometry.addEventListener('dispose', () => { geometryDisposed = true; });
  petalMesh.material.addEventListener('dispose', () => { materialDisposed = true; });
  flower.dispose();
  assert.equal(flower.group.parent, null);
  assert.equal(geometryDisposed, true);
  assert.equal(materialDisposed, true);
});
