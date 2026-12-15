# BOTANICA Landing and Orbit Viewer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the specimen-only screen with an editorial collection landing page and add a focused, accessible orbit viewer for the selected flower.

**Architecture:** Keep one Three.js renderer and one active Flower instance. The landing page scrolls around a single featured canvas and a specimen index; selecting a collection entry replaces the active specimen. Orbit mode is an explicit app state that gates the existing flower rotation input and controls a bounded orbit camera around the active bloom.

**Tech Stack:** Existing Vite app, Three.js, native HTML/CSS, Node `node:test`, browser verification through the existing audit harness.

**Spec:** `docs/superpowers/specs/2026-12-14-botanica-landing-orbit-design.md`

## Global Constraints
- Preserve BOTANICA's near-black, rose-accent editorial identity, Manrope and DM Mono typography, and restrained motion.
- Keep exactly one active flower and one renderer; switching specimens disposes the previous flower's unique geometry and materials.
- Orbit mode targets the bloom, not the stem; drag/touch-drag orbits and wheel/pinch zooms with bounded distance.
- Double-click and a keyboard-operable `View in 3D` control enter the same viewer state. `Return to collection` and Escape exit it.
- Preserve specimen growth, replay, pause/resume, reduced motion, pointer/keyboard rotation in landing mode, resource disposal, and responsive behavior.
- Use the existing four specimen records and sourced botanical descriptions; add no specimens, unsourced numeric claims, external images, or dependencies.

## Review Focus
- Double-click follows ordinary click events: test it enters orbit exactly once and does not accidentally select or navigate a specimen.
- Resize while orbiting preserves bloom focus and orbit distance; test desktop-to-mobile resize in the viewer.
- Escape while orbit is active exits and restores focus; Escape in landing mode does not alter app state.
- Specimen selection from the collection while orbit is active exits before disposal and selects the requested specimen.
- Touch drag/pinch orbit only in viewer mode; landing-page vertical scroll remains available and reduced motion still allows manual camera input.

---

### Task 1: Specimen Collection Content and Landing Markup

**Files:**
- Modify: `src/flowers/Specimens.js`
- Modify: `index.html`
- Test: `tests/flower.test.js`

**Interfaces:**
- Produces `SPECIMENS` entries with a concise `description` field while preserving IDs, names, botanical names, numbers, durations, and factories.
- Landing markup exposes `#landing-view`, `#hero`, `#collection`, `#collection-list`, and `#featured-viewer` regions.

- [x] **Step 1: Write failing registry tests** asserting every specimen has a nonempty description and the four existing IDs/order/identity remain unchanged.
- [x] **Step 2: Run** `node --test tests/flower.test.js`; confirm the description assertion fails.
- [x] **Step 3: Add sourced, form-specific descriptions** to the four existing `SPECIMENS` entries. Do not add statistics or alter specimen identities.
- [x] **Step 4: Replace the single-screen markup** with semantic hero and collection sections, retaining the canvas, featured identity, growth controls, and accessible specimen actions.
- [x] **Step 5: Run** `node --test tests/flower.test.js`; confirm registry tests pass.

### Task 2: Scrollable Editorial Landing and Collection Selection

**Files:**
- Modify: `src/styles/main.css`
- Modify: `src/main.js`
- Test: `tests/flower.test.js`

**Interfaces:**
- `renderCollection()` builds four native buttons from `SPECIMENS`, each named with specimen and botanical name and connected to its description.
- `selectSpecimen(index)` owns active specimen replacement and updates the featured identity and selected collection state.

- [ ] **Step 1: Add failing tests** for collection entries matching `SPECIMENS`, selected entry semantics, and preserving Camellia as the initial active specimen.
- [ ] **Step 2: Run** `node --test tests/flower.test.js`; confirm missing landing behavior fails.
- [ ] **Step 3: Implement** the collection index and featured-specimen selection in `src/main.js`, using native buttons and the existing dispose-before-replace lifecycle.
- [ ] **Step 4: Restyle** `src/styles/main.css` as a scrollable editorial landing page. Keep the canvas confined to the hero stage, preserve the dark palette/type system, vary the collection composition by content hierarchy, and add distinct mobile/tablet states.
- [ ] **Step 5: Run** `node --test tests/flower.test.js`; confirm collection identity and selection tests pass.

### Task 3: Bounded Orbit Camera Controller

**Files:**
- Create: `src/interaction/OrbitCameraController.js`
- Create: `tests/orbit-camera.test.js`
- Modify: `src/core/Camera.js`

**Interfaces:**
- `getBloomFocus(flower: Flower) -> THREE.Vector3` returns the bloom center in world coordinates.
- `OrbitCameraController(camera, element, target, options)` exposes `updateTarget(target)`, `resize(aspect)`, and `dispose()`; it owns pointer capture, wheel zoom, two-pointer pinch, polar/distance bounds, and camera pose only.

- [ ] **Step 1: Write failing controller tests** for orbit angle/distance clamps, target updates, resize preserving pose, wheel zoom bounds, and disposal removing registered listeners.
- [ ] **Step 2: Run** `node --test tests/orbit-camera.test.js`; confirm the module/tests fail before implementation.
- [ ] **Step 3: Implement** the controller with pointer events (one-pointer orbit, two-pointer pinch), non-passive wheel handling, bounded spherical coordinates, and no allocation in the render loop.
- [ ] **Step 4: Add** `getBloomFocus` in `src/core/Camera.js`; use `flower.bloom.localToWorld` so the camera focuses on the flower head rather than the stem.
- [ ] **Step 5: Run** `node --test tests/orbit-camera.test.js`; confirm all controller tests pass.

### Task 4: Accessible Viewer State and Camera Lifecycle

**Files:**
- Modify: `index.html`
- Modify: `src/main.js`
- Modify: `src/interaction/MouseController.js`
- Modify: `src/styles/main.css`
- Test: `tests/flower.test.js`

**Interfaces:**
- `enterOrbitView(trigger)` saves landing camera/scroll/focus, disables flower rotation input, hides landing content from interaction, and creates one `OrbitCameraController` for the active bloom.
- `exitOrbitView({ restoreFocus = true })` disposes orbit input, restores landing camera/scroll/focus, and re-enables flower rotation.
- Canvas double-click and the named `#view-in-3d` button call `enterOrbitView`; `#return-to-collection` and Escape call `exitOrbitView`.

- [ ] **Step 1: Add a failing `MouseController` test** asserting `setEnabled(false)` ignores pointer and arrow input, then re-enabling resumes the existing rotation behavior.
- [ ] **Step 2: Run** `node --test tests/flower.test.js`; confirm the new enabled-state assertion fails.
- [ ] **Step 3: Add `MouseController.setEnabled(enabled)`** so orbit mode disables flower rotation without removing its listeners; clear stale targets on both transitions.
- [ ] **Step 4: Implement** the explicit viewer state in `src/main.js`; preserve/restore the landing camera pose, scroll position, and invoking control; update orbit projection on resize; exit before specimen disposal; keep pause/replay visible in viewer mode.
- [ ] **Step 5: Add viewer controls** as named native buttons. Handle Escape only while viewer mode is active. Prevent default double-click selection behavior and expose viewer state to assistive technology.
- [ ] **Step 6: Style** the full-viewport orbit state and responsive controls in `src/styles/main.css`; use transition-free state changes under reduced motion.
- [ ] **Step 7: Run** `node --test tests/flower.test.js tests/orbit-camera.test.js`; confirm unit tests pass. Cover double-click/button entry, selection, Escape/return, focus, and reduced motion in the final production-browser pass.

### Task 5: Final Production Verification and Capture

**Files:**
- Modify: `README.md`
- Capture: `.antislop-pixel/specimens/dahlia-rose-final/`

- [ ] **Step 1: Run** `npm test`; require all tests to pass.
- [ ] **Step 2: Run** `npm run build`; record the actual result and any existing chunk warning.
- [ ] **Step 3: Run one production-browser pass** covering collection selection, double-click and button orbit entry, drag/zoom/pinch, Escape/return, resize, growth pause/replay, reduced motion, keyboard focus, and console errors.
- [ ] **Step 4: Check** 320x568, 390x844, 768x1024, 1024x768, 1440x900, 1920x1080, and 160x284 for overflow and clipped controls.
- [ ] **Step 5: Record actual renderer budgets** and capture the landing page, each specimen's focused viewer, and representative mobile rendering under `.antislop-pixel/specimens/dahlia-rose-final/`.
- [ ] **Step 6: Update** README behavior, test/build result, and measured budgets without claiming unmeasured performance.
