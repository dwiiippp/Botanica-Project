import * as THREE from 'three';
import './styles/main.css';
import { createScene } from './core/Scene.js';
import { createRenderer, getCanvasSize } from './core/Renderer.js';
import { createCamera, fitCamera, fitCameraToObject } from './core/Camera.js';
import { GROWTH_DURATION, GrowthTimeline } from './flowers/Growth.js';
import { SPECIMENS } from './flowers/Specimens.js';
import { createBouquet } from './flowers/Bouquet.js';
import { getNextSpecimenIndex, listCollectionEntries } from './flowers/SpecimenCollection.js';
import { MouseController } from './interaction/MouseController.js';
import { OrbitCameraController } from './interaction/OrbitCameraController.js';

const canvas = document.querySelector('#scene');
const stage = document.querySelector('#scene-stage');
const scene = createScene();
const camera = createCamera();
const renderer = createRenderer(canvas);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let specimenIndex = 0;
const currentSpecimen = () => SPECIMENS[specimenIndex];
let viewerMode = 'individual'; // 'individual' | 'bouquet'
let flower = currentSpecimen().create({ mobile: stage.clientWidth <= 820 });
let bouquet = null;
scene.add(flower.group);
let growth = new GrowthTimeline(currentSpecimen().growthDuration ?? GROWTH_DURATION, reducedMotion.matches ? 1 : 0);
flower.setGrowth(growth.progress);

const mouse = new MouseController(canvas);
let orbitController = null;
let orbitActive = false;
const motionToggle = document.querySelector('#motion-toggle');
const modeToggle = document.querySelector('#mode-toggle');
const mobileMenuToggle = document.querySelector('#mobile-menu-toggle');
const mobileMenu = document.querySelector('#mobile-menu');
const secondaryControls = document.querySelector('#secondary-controls');
const motionControlSlot = document.querySelector('#motion-control-slot');
const replayControlSlot = document.querySelector('#replay-control-slot');
const mobileLayout = window.matchMedia('(max-width: 820px)');
const specimenName = document.querySelector('#specimen-name');
const specimenBotanical = document.querySelector('#specimen-botanical');
const specimenDescription = document.querySelector('#specimen-description');
const specimenNumber = document.querySelector('#specimen-number');
const specimenNumberInline = document.querySelector('#specimen-number-inline');
const specimenNav = document.querySelector('.specimen-nav');
const collectionList = document.querySelector('#collection-list');
const hero = document.querySelector('#hero');
const replayButton = document.querySelector('#growth-replay');
const viewIn3D = document.querySelector('#view-in-3d');
const returnButton = document.querySelector('#return-to-collection');
let motionPaused = reducedMotion.matches;
let reducedMotionActive = reducedMotion.matches;

function syncMobileLayout() {
  const mobile = mobileLayout.matches;
  const wasMobile = !mobileMenuToggle.hidden;
  if (mobile && !wasMobile) mobileMenuToggle.setAttribute('aria-expanded', 'false');
  mobileMenuToggle.hidden = !mobile;
  if (mobile) {
    mobileMenu.hidden = mobileMenuToggle.getAttribute('aria-expanded') !== 'true';
  } else {
    mobileMenuToggle.setAttribute('aria-expanded', 'true');
    mobileMenu.hidden = false;
  }
  if (mobile) {
    secondaryControls.append(motionToggle, replayButton);
  } else {
    motionControlSlot.append(motionToggle);
    replayControlSlot.append(replayButton);
  }
}

function closeMobileMenu({ restoreFocus = false } = {}) {
  mobileMenuToggle.setAttribute('aria-expanded', 'false');
  mobileMenu.hidden = true;
  if (restoreFocus) mobileMenuToggle.focus();
}

const activeObject = () => (viewerMode === 'bouquet' ? bouquet : flower);
const fitForMode = () => fitCamera(camera, stage.clientWidth, stage.clientHeight, viewerMode === 'bouquet' ? 'bouquet' : currentSpecimen().id);

function syncMotionToggle() {
  motionToggle.textContent = motionPaused ? 'RESUME MOTION' : 'PAUSE MOTION';
  motionToggle.setAttribute('aria-pressed', String(motionPaused));
}

function syncModeToggle() {
  if (viewerMode === 'individual') {
    modeToggle.textContent = 'VIEW BOUQUET';
    modeToggle.setAttribute('aria-label', 'Switch to bouquet view');
  } else {
    modeToggle.textContent = 'VIEW INDIVIDUAL';
    modeToggle.setAttribute('aria-label', 'Switch to individual view');
  }
}

function showIndividualUI() {
  const specimen = currentSpecimen();
  specimenName.textContent = specimen.name;
  specimenBotanical.textContent = specimen.botanicalName;
  specimenDescription.textContent = specimen.description;
  specimenNumber.textContent = specimen.number;
  specimenNumberInline.textContent = specimen.number;
  document.querySelector('#orbit-specimen-name').textContent = specimen.name;
  document.querySelector('#orbit-specimen-number').textContent = specimen.number;
  canvas.setAttribute('aria-label', `Interactive ${specimen.name} visualization. Use the arrow keys to rotate.`);
  specimenNav.hidden = false;
}

function showBouquetUI() {
  specimenName.textContent = 'The Bouquet';
  specimenBotanical.textContent = 'Camellia · Peony · Dahlia · Rose';
  specimenDescription.textContent = 'Four specimens gathered as one arrangement — layered rosettes, a folded center, and a crimson cup, bound at a single stem.';
  specimenNumber.textContent = '004';
  specimenNumberInline.textContent = '004';
  document.querySelector('#orbit-specimen-name').textContent = 'The Bouquet';
  document.querySelector('#orbit-specimen-number').textContent = '004';
  canvas.setAttribute('aria-label', 'Interactive bouquet visualization. Use the arrow keys to rotate, or choose View in 3D for camera controls.');
  specimenNav.hidden = true;
}

function enterOrbitView() {
  if (orbitActive) return;
  orbitActive = true;
  document.body.classList.add('orbit-mode');
  document.querySelector('#orbit-viewer').removeAttribute('hidden');

  const { width, height } = getCanvasSize(canvas);
  const compactViewport = width <= 820 || (width <= 1000 && height <= 500);
  let target = viewerMode === 'bouquet' ? new THREE.Vector3(0, 1.7, 0) : new THREE.Vector3(0, 1, 0);
  let options = { minDistance: 2, maxDistance: 10 };
  if (compactViewport) {
    const focusedObject = activeObject();
    const growthAtEntry = growth.progress;
    focusedObject.setGrowth(1);
    focusedObject.group.updateWorldMatrix(true, true);
    const frame = fitCameraToObject(camera, focusedObject.group, width, height);
    focusedObject.setGrowth(growthAtEntry);
    if (frame) {
      target = frame.target;
      options = {
        minDistance: Math.max(2, frame.distance * 0.72),
        maxDistance: frame.distance * 2.4,
        maxPanDistance: Math.min(2.5, frame.distance * 0.3),
      };
    }
  }
  orbitController = new OrbitCameraController(camera, canvas, target, options);
  orbitController.onEscape = () => exitOrbitView({ restoreFocus: true });
  handleResize();

  const previousFocus = document.activeElement;
  returnButton.focus();
  returnButton._previousFocus = previousFocus;

  canvas.focus();
}

function exitOrbitView({ restoreFocus = true } = {}) {
  if (!orbitActive) return;
  orbitActive = false;
  document.body.classList.remove('orbit-mode');
  document.querySelector('#orbit-viewer').setAttribute('hidden', '');

  if (orbitController) {
    orbitController.dispose();
    orbitController = null;
  }

  if (restoreFocus && returnButton._previousFocus) {
    returnButton._previousFocus.focus();
  }

  fitForMode();
}

function switchViewerMode(targetMode) {
  if (targetMode === viewerMode) return;
  if (orbitActive) exitOrbitView({ restoreFocus: false });

  if (viewerMode === 'individual') {
    flower.dispose();
    flower = null;
  } else {
    bouquet.dispose();
    bouquet = null;
  }
  viewerMode = targetMode;

  const initialProgress = reducedMotionActive ? 1 : 0;
  if (viewerMode === 'bouquet') {
    growth = new GrowthTimeline(GROWTH_DURATION, initialProgress);
    bouquet = createBouquet({ mobile: stage.clientWidth <= 820 });
    scene.add(bouquet.group);
    bouquet.setGrowth(growth.progress);
    showBouquetUI();
  } else {
    growth = new GrowthTimeline(currentSpecimen().growthDuration ?? GROWTH_DURATION, initialProgress);
    flower = currentSpecimen().create({ mobile: stage.clientWidth <= 820 });
    scene.add(flower.group);
    flower.setGrowth(growth.progress);
    showIndividualUI();
  }

  mouse.targetX = mouse.targetY = mouse.currentX = mouse.currentY = 0;
  syncModeToggle();
  syncCollectionSelection();
  fitForMode();
  modeToggle.focus({ preventScroll: true });
}

function renderCollection() {
  collectionList.replaceChildren();
  for (const [index, entry] of listCollectionEntries(SPECIMENS, currentSpecimen().id).entries()) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    const number = document.createElement('span');
    const copy = document.createElement('span');
    const name = document.createElement('span');
    const botanical = document.createElement('span');
    const description = document.createElement('span');
    const action = document.createElement('span');

    button.type = 'button';
    button.className = 'collection-entry';
    button.setAttribute('aria-label', `View ${entry.label}`);
    button.setAttribute('aria-pressed', String(entry.selected));
    button.dataset.specimenId = entry.id;
    number.className = 'collection-number';
    number.textContent = entry.number;
    copy.className = 'collection-copy';
    name.className = 'collection-name';
    name.textContent = entry.name;
    botanical.className = 'collection-botanical';
    botanical.textContent = entry.botanicalName;
    description.className = 'collection-description';
    description.textContent = entry.description;
    action.className = 'collection-action';
    action.textContent = 'VIEW SPECIMEN';

    copy.append(name, botanical, description);
    button.append(number, copy, action);
    button.addEventListener('click', () => {
      if (orbitActive) exitOrbitView({ restoreFocus: false });
      selectSpecimen(index);
      hero.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'start' });
    });
    item.append(button);
    collectionList.append(item);
  }
}

function syncCollectionSelection() {
  for (const button of collectionList.querySelectorAll('.collection-entry')) {
    button.setAttribute('aria-pressed', String(viewerMode === 'individual' && button.dataset.specimenId === currentSpecimen().id));
  }
}

syncMotionToggle();
syncModeToggle();
renderCollection();
syncMobileLayout();
mobileLayout.addEventListener('change', syncMobileLayout);
mobileMenuToggle.addEventListener('click', () => {
  const open = mobileMenuToggle.getAttribute('aria-expanded') !== 'true';
  mobileMenuToggle.setAttribute('aria-expanded', String(open));
  mobileMenu.hidden = !open;
});
mobileMenu.querySelector('a').addEventListener('click', () => closeMobileMenu());
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && mobileMenuToggle.getAttribute('aria-expanded') === 'true') {
    closeMobileMenu({ restoreFocus: true });
  }
});
viewIn3D.addEventListener('click', enterOrbitView);
returnButton.addEventListener('click', () => exitOrbitView({ restoreFocus: true }));
modeToggle.addEventListener('click', () => {
  const menuWasOpen = mobileMenuToggle.getAttribute('aria-expanded') === 'true';
  switchViewerMode(viewerMode === 'individual' ? 'bouquet' : 'individual');
  if (menuWasOpen) closeMobileMenu({ restoreFocus: true });
});

function selectSpecimen(index) {
  if (viewerMode === 'bouquet') {
    specimenIndex = index;
    switchViewerMode('individual');
    return;
  }
  const nextIndex = index;
  if (nextIndex === specimenIndex) return;
  specimenIndex = nextIndex;
  const specimen = currentSpecimen();
  const initialProgress = reducedMotionActive ? 1 : motionPaused ? growth.progress : 0;
  flower.dispose();
  flower = specimen.create({ mobile: stage.clientWidth <= 820 });
  scene.add(flower.group);
  growth = new GrowthTimeline(specimen.growthDuration ?? GROWTH_DURATION, initialProgress);
  flower.setGrowth(growth.progress);
  mouse.targetX = mouse.targetY = mouse.currentX = mouse.currentY = 0;
  showIndividualUI();
  syncCollectionSelection();
  fitForMode();
}

document.querySelector('#specimen-previous').addEventListener('click', () => selectSpecimen(getNextSpecimenIndex(specimenIndex, -1, SPECIMENS.length)));
document.querySelector('#specimen-next').addEventListener('click', () => selectSpecimen(getNextSpecimenIndex(specimenIndex, 1, SPECIMENS.length)));
replayButton.addEventListener('click', () => {
  if (reducedMotionActive) return;
  const active = activeObject();
  if (!active) return;
  growth.setProgress(0);
  active.setGrowth(0);
  active.group.rotation.set(0, 0, 0);
  mouse.targetX = mouse.targetY = mouse.currentX = mouse.currentY = 0;
  motionPaused = false;
  syncMotionToggle();
});

motionToggle.addEventListener('click', () => {
  motionPaused = !motionPaused;
  syncMotionToggle();
});

function applyMotionPreference(matches) {
  if (matches === reducedMotionActive) return;
  reducedMotionActive = matches;
  motionPaused = matches;
  if (matches) {
    const active = activeObject();
    growth.setProgress(1);
    active.setGrowth(1);
    active.group.rotation.set(0, 0, 0);
  }
  syncMotionToggle();
}

reducedMotion.addEventListener('change', (event) => applyMotionPreference(event.matches));

const clock = new THREE.Clock();
let frameCount = 0;
let fpsStart = performance.now();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;
  applyMotionPreference(reducedMotion.matches);

  const active = activeObject();
  if (active) {
    if (!reducedMotionActive && !motionPaused) {
      active.setGrowth(growth.advance(delta));
      active.update(elapsed);
      if (!orbitActive) mouse.update(active.group, delta);
    } else if (reducedMotionActive) {
      growth.setProgress(1);
      active.setGrowth(1);
      active.update(0);
      if (!orbitActive) active.group.rotation.set(0, 0, 0);
    }
  }

  if (orbitActive && orbitController) {
    orbitController.update(delta);
  }

  renderer.render(scene, camera);

  frameCount += 1;
  const now = performance.now();
  if (now - fpsStart >= 1000) {
    const fps = Math.round((frameCount * 1000) / (now - fpsStart));
    const fpsElement = document.querySelector('#fps');
    if (fpsElement) fpsElement.textContent = `${fps} FPS`;
    frameCount = 0;
    fpsStart = now;
  }
}

function handleResize() {
  const { width, height } = getCanvasSize(canvas);
  if (!width || !height) return;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, width <= 820 ? 1.5 : 2));
  renderer.setSize(width, height, false);
  if (orbitActive && orbitController) {
    orbitController.resize(width, height);
  } else {
    fitCamera(camera, width, height, viewerMode === 'bouquet' ? 'bouquet' : currentSpecimen().id);
  }
}

const stageResizeObserver = new ResizeObserver(handleResize);
stageResizeObserver.observe(stage);
window.addEventListener('resize', handleResize);
handleResize();
animate();
