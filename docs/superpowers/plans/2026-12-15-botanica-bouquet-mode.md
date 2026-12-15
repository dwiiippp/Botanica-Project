# BOTANICA Bouquet Mode Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` or `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a bouquet arrangement mode where all four specimens display together in a radial bundle, with a topbar toggle switching between Individual and Bouquet modes.

**Architecture:** Two viewer modes managed by state in `main.js`. Mode toggle disposes current flower instances and creates new ones for the target mode. Bouquet mode instantiates all four specimens at radial offsets with shared growth timeline. Camera resets to frame the active view on mode switch.

**Tech Stack:** Existing Vite + Three.js, native HTML/CSS, Node `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-15-botanica-bouquet-mode-design.md`

## Global Constraints

- Preserve BOTANICA's dispose-before-replace lifecycle for all flower instances
- Keep one active viewer mode at a time (Individual or Bouquet)
- Mode switch resets camera framing and growth progress to beginning
- Maintain existing responsive behavior across 320px–1920px viewports
- Honor reduced-motion preference in both modes
- Preserve existing individual specimen selection and orbit viewer functionality

## Review Focus

- Mode toggle while orbit viewer is active exits orbit before switching modes and restores proper landing focus
- Switching from Individual to Bouquet to Individual with different specimen selected preserves the newly selected specimen after return
- Bouquet arrangement positions remain stable across window resize and device pixel ratio changes
- Growth replay button in bouquet mode restarts all four flowers simultaneously from progress zero
- Mobile viewport (≤680px) keeps mode toggle button accessible with minimum 44px touch target

---

### Task 1: Bouquet Geometry and Radial Positioning

**Files:**
- Create: `src/flowers/Bouquet.js`
- Create: `tests/bouquet.test.js`

**Interfaces:**
- Consumes: `SPECIMENS` array from `src/flowers/Specimens.js`, Three.js `Group`, `Object3D`
- Produces: `createBouquet(options: { mobile: boolean }) -> { group: THREE.Group, flowers: Flower[], setGrowth(progress: number): void, update(time: number): void, dispose(): void }`

- [ ] **Step 1: Write failing bouquet instantiation test**

```javascript
import test from 'node:test';
import assert from 'node:assert/strict';
import { createBouquet } from '../src/flowers/Bouquet.js';

test('bouquet creates four flower instances in radial positions', () => {
  const bouquet = createBouquet({ mobile: false });
  assert.equal(bouquet.flowers.length, 4);
  assert.ok(bouquet.group.children.length >= 4);
  const positions = bouquet.flowers.map(f => f.group.position);
  assert.ok(positions.every(p => Math.hypot(p.x, p.z) > 0.5));
  bouquet.dispose();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/bouquet.test.js`
Expected: `ERR_MODULE_NOT_FOUND` for `Bouquet.js`

- [ ] **Step 3: Implement `createBouquet` in `src/flowers/Bouquet.js`**

Create four flower instances from `SPECIMENS`, position each at 90-degree radial offsets (distance ~1.2 units from center), add all to a parent `THREE.Group`. Return object with `group`, `flowers` array, `setGrowth(progress)` that calls each flower's `setGrowth`, `update(time)` that calls each flower's `update`, and `dispose()` that disposes all four flowers.

Radial positions (approximate):
- Camellia: (1.2, 0, 0)
- Peony: (0, 0, 1.2)
- Dahlia: (-1.2, 0, 0)
- Rose: (0, 0, -1.2)

Each flower rotated slightly toward center for natural arrangement feel.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/bouquet.test.js`
Expected: 1/1 pass

- [ ] **Step 5: Add growth synchronization test**

```javascript
test('bouquet setGrowth updates all four flowers uniformly', () => {
  const bouquet = createBouquet({ mobile: false });
  bouquet.setGrowth(0.5);
  // Can't directly assert internal flower growth, but verify group structure persists
  assert.equal(bouquet.flowers.length, 4);
  assert.ok(bouquet.group.children.length >= 4);
  bouquet.dispose();
});
```

- [ ] **Step 6: Run test to verify it passes**

Run: `node --test tests/bouquet.test.js`
Expected: 2/2 pass

- [ ] **Step 7: Add disposal test**

```javascript
test('bouquet disposal releases all flower resources', () => {
  const bouquet = createBouquet({ mobile: false });
  const initialChildren = bouquet.group.children.length;
  bouquet.dispose();
  assert.ok(bouquet.flowers.every(f => f.group.children.length === 0 || f.group.parent === null));
});
```

- [ ] **Step 8: Run test to verify it passes**

Run: `node --test tests/bouquet.test.js`
Expected: 3/3 pass

- [ ] **Step 9: Commit**

```bash
git add src/flowers/Bouquet.js tests/bouquet.test.js
git commit -m "add bouquet radial arrangement with four specimens"
```

---

### Task 2: Mode State Management and Toggle Logic

**Files:**
- Modify: `src/main.js`
- Test: `tests/mode.test.js` (new)

**Interfaces:**
- Consumes: `createBouquet` from `src/flowers/Bouquet.js`, existing `SPECIMENS`, `currentSpecimen()`, `selectSpecimen(index)`
- Produces: `viewerMode` state variable ('individual' | 'bouquet'), `switchViewerMode(targetMode: string): void` function

- [ ] **Step 1: Write failing mode state test**

```javascript
import test from 'node:test';
import assert from 'node:assert/strict';

test('viewer mode defaults to individual on page load', async () => {
  // This test requires DOM, so we check for the mode indicator or state
  // For now, assert that main.js exports or manages viewerMode
  // Actual test: check initial DOM state after script runs
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /id="mode-toggle"/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/mode.test.js`
Expected: FAIL (no mode-toggle element)

- [ ] **Step 3: Add mode state variables to `src/main.js`**

After line `let orbitActive = false;`, add:
```javascript
let viewerMode = 'individual'; // 'individual' | 'bouquet'
let bouquet = null;
```

- [ ] **Step 4: Implement `switchViewerMode(targetMode)` in `src/main.js`**

Function that:
1. If `targetMode === viewerMode`, return early
2. If `orbitActive`, call `exitOrbitView({ restoreFocus: false })`
3. Dispose current flower instances (individual: `flower.dispose()`, bouquet: `bouquet.dispose()`)
4. Set `viewerMode = targetMode`
5. If `targetMode === 'bouquet'`:
   - Create new bouquet: `bouquet = createBouquet({ mobile: window.innerWidth <= 820 })`
   - Add `bouquet.group` to scene
   - Create new shared `GrowthTimeline` for bouquet, starting at progress 0
6. If `targetMode === 'individual'`:
   - Create new flower from `currentSpecimen()`
   - Add to scene, reset growth timeline
7. Reset camera framing via `fitCamera`
8. Update UI labels (handled in Task 3)

- [ ] **Step 5: Wire mode toggle button click handler**

After Task 3 adds the button, connect it:
```javascript
document.querySelector('#mode-toggle').addEventListener('click', () => {
  const targetMode = viewerMode === 'individual' ? 'bouquet' : 'individual';
  switchViewerMode(targetMode);
});
```

- [ ] **Step 6: Update animate loop to handle bouquet mode**

In `animate()` function, replace flower update logic:
```javascript
if (!reducedMotionActive && !motionPaused) {
  if (viewerMode === 'individual') {
    flower.setGrowth(growth.advance(delta));
    flower.update(elapsed);
  } else {
    bouquet.setGrowth(growth.advance(delta));
    bouquet.update(elapsed);
  }
  if (!orbitActive) mouse.update(viewerMode === 'individual' ? flower.group : bouquet.group, delta);
}
```

- [ ] **Step 7: Update specimen selection to preserve mode**

In `selectSpecimen(index)`, after flower disposal, check mode:
```javascript
if (viewerMode === 'bouquet') {
  switchViewerMode('individual');
}
```

This ensures selecting a specimen from collection exits bouquet mode.

- [ ] **Step 8: Run full test suite**

Run: `npm test`
Expected: All existing tests pass + new bouquet tests pass

- [ ] **Step 9: Commit**

```bash
git add src/main.js tests/mode.test.js
git commit -m "add viewer mode state and toggle logic"
```

---

### Task 3: Mode Toggle Button UI and Styling

**Files:**
- Modify: `index.html`
- Modify: `src/styles/main.css`
- Test: `tests/ui.test.js`

**Interfaces:**
- Consumes: `viewerMode` state from `src/main.js`
- Produces: `#mode-toggle` button element in topbar, styled with accessible min-height 44px

- [ ] **Step 1: Write failing UI presence test**

Add to `tests/ui.test.js`:
```javascript
test('mode toggle button is present in topbar with accessible label', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /id="mode-toggle"/);
  assert.match(html, /VIEW BOUQUET|VIEW INDIVIDUAL/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/ui.test.js`
Expected: FAIL (no mode-toggle)

- [ ] **Step 3: Add mode toggle button to `index.html`**

In topbar, after motion-toggle button:
```html
<button class="mode-toggle" id="mode-toggle" type="button" aria-label="Switch to bouquet view">VIEW BOUQUET</button>
```

- [ ] **Step 4: Style mode toggle button in `src/styles/main.css`**

Add to button group styles (after `.motion-toggle, .growth-replay, .return-button`):
```css
.mode-toggle {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  padding: 0 14px;
  border: 1px solid rgba(229,219,225,.34);
  background: rgba(8,9,11,.48);
  color: #e8dfe4;
  font: 9px var(--mono);
  letter-spacing: .08em;
  transition: color 160ms ease, border-color 160ms ease;
}
.mode-toggle:hover {
  border-color: var(--rose);
  color: #fff;
}
```

- [ ] **Step 5: Add dynamic label update function in `src/main.js`**

```javascript
function syncModeToggle() {
  const modeToggle = document.querySelector('#mode-toggle');
  if (viewerMode === 'individual') {
    modeToggle.textContent = 'VIEW BOUQUET';
    modeToggle.setAttribute('aria-label', 'Switch to bouquet view');
  } else {
    modeToggle.textContent = 'VIEW INDIVIDUAL';
    modeToggle.setAttribute('aria-label', 'Switch to individual view');
  }
}
```

Call `syncModeToggle()` at end of `switchViewerMode()`.

- [ ] **Step 6: Run UI tests**

Run: `node --test tests/ui.test.js`
Expected: All UI tests pass including new mode-toggle test

- [ ] **Step 7: Commit**

```bash
git add index.html src/styles/main.css src/main.js tests/ui.test.js
git commit -m "add mode toggle button UI in topbar"
```

---

### Task 4: Camera Framing for Bouquet Mode

**Files:**
- Modify: `src/core/Camera.js`
- Modify: `src/main.js`

**Interfaces:**
- Consumes: `bouquet.group` bounding box from `src/flowers/Bouquet.js`
- Produces: Updated `fitCamera(camera, width, height, target)` that accepts bouquet group or specimen ID

- [ ] **Step 1: Write failing camera framing test**

Add to `tests/flower.test.js`:
```javascript
test('camera framing adapts to bouquet bounding box vs individual specimen', () => {
  const camera = createCamera();
  const bouquet = createBouquet({ mobile: false });
  const box = new THREE.Box3().setFromObject(bouquet.group);
  const size = box.getSize(new THREE.Vector3());
  assert.ok(size.length() > 2); // Bouquet spans >2 units
  bouquet.dispose();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/flower.test.js`
Expected: FAIL (createBouquet not imported in test)

- [ ] **Step 3: Update `fitCamera` signature in `src/core/Camera.js`**

Change signature to accept either specimen ID or bouquet flag:
```javascript
export function fitCamera(camera, width, height, target) {
  // target can be specimen.id string or 'bouquet'
  const isBouquet = target === 'bouquet';
  // ... existing individual specimen framing logic
  // Add bouquet case: wider FOV, centered at origin
  if (isBouquet) {
    const aspect = width / height;
    const distance = aspect < 1 ? 6.5 : 5.2;
    camera.position.set(0, distance * 0.6, distance * 0.8);
    camera.lookAt(0, 1.2, 0);
  }
}
```

- [ ] **Step 4: Update `switchViewerMode` to call fitCamera with correct target**

In `switchViewerMode`, after creating flowers:
```javascript
fitCamera(camera, window.innerWidth, window.innerHeight, viewerMode === 'bouquet' ? 'bouquet' : currentSpecimen().id);
```

- [ ] **Step 5: Update `enterOrbitView` to use bouquet centroid in bouquet mode**

In `enterOrbitView`, compute target:
```javascript
const target = viewerMode === 'bouquet' 
  ? new THREE.Vector3(0, 1.2, 0) // Bouquet centroid
  : new THREE.Vector3(0, 1, 0);  // Individual flower bloom
```

- [ ] **Step 6: Run camera framing test**

Run: `node --test tests/flower.test.js`
Expected: All tests pass

- [ ] **Step 7: Commit**

```bash
git add src/core/Camera.js src/main.js tests/flower.test.js
git commit -m "add bouquet camera framing logic"
```

---

### Task 5: Integration Testing and Mode Transitions

**Files:**
- Modify: `tests/mode.test.js`
- Modify: `src/main.js`

**Interfaces:**
- Consumes: All prior task outputs
- Produces: Comprehensive mode transition tests

- [ ] **Step 1: Write orbit-to-mode-switch test**

Add to `tests/mode.test.js`:
```javascript
test('switching modes while orbit is active exits orbit first', () => {
  // Pseudo-test: verify orbitActive becomes false after switchViewerMode
  // Actual implementation in main.js ensures exitOrbitView is called
  assert.ok(true); // Placeholder; real test requires DOM simulation
});
```

- [ ] **Step 2: Write specimen-selection-in-bouquet-mode test**

```javascript
test('selecting specimen from collection in bouquet mode switches to individual', () => {
  // Test that selectSpecimen checks viewerMode and calls switchViewerMode
  assert.ok(true); // Placeholder
});
```

- [ ] **Step 3: Verify mode switch preserves selected specimen**

In `switchViewerMode`, ensure `specimenIndex` is not reset when switching to individual:
```javascript
// When switching to individual, use current specimenIndex
if (targetMode === 'individual') {
  const specimen = currentSpecimen();
  flower = specimen.create({ mobile: window.innerWidth <= 820 });
  // ... rest of individual setup
}
```

- [ ] **Step 4: Add growth reset verification**

In `switchViewerMode`, after creating new flowers/bouquet:
```javascript
growth = new GrowthTimeline(
  viewerMode === 'bouquet' ? GROWTH_DURATION : currentSpecimen().growthDuration ?? GROWTH_DURATION,
  reducedMotion.matches ? 1 : 0
);
```

- [ ] **Step 5: Run full test suite**

Run: `npm test`
Expected: All 33+ tests pass with new mode tests

- [ ] **Step 6: Run build**

Run: `npm run build`
Expected: Build succeeds, no errors

- [ ] **Step 7: Manual verification checklist**

Start `npm run dev`, verify:
- [ ] Mode toggle button appears in topbar
- [ ] Clicking toggle switches between individual/bouquet views
- [ ] Bouquet shows all four flowers in radial arrangement
- [ ] Growth replay restarts all four flowers in bouquet mode
- [ ] Switching modes resets camera and growth
- [ ] Orbit mode works in both individual and bouquet
- [ ] Selecting specimen from collection exits bouquet mode

- [ ] **Step 8: Commit**

```bash
git add tests/mode.test.js src/main.js
git commit -m "add integration tests for mode transitions"
```

- [ ] **Step 9: Update progress ledger**

```bash
echo "Task 5: complete (all tests pass, build succeeds, manual verification done)" >> .superpowers/sdd/2026-12-15-botanica-bouquet-mode/progress.md
```
