# SDD ledger — plan: docs/superpowers/plans/2026-12-14-botanica-landing-orbit.md

Setup: `git branch --show-current` and `git rev-parse --show-toplevel` both report this workspace is not a Git repository; no worktree or branch can be created. Execute in the supplied workspace without commits.

Ruling: Work in the current workspace — this directory has no `.git` and the task must proceed — cost if wrong: no branch isolation or commit-based rollback.

Baseline: `npm test` → 24/24 pass.

Pre-flight: Tasks 1 → 2 → 4 share specimen metadata and active selection; Task 3 produces the orbit controller consumed by Task 4; Task 5 verifies all prior work. No conflicting interfaces found.

Task 1: complete (tests: `node --test` → exit 0 — 26/26 pass; registry description test observed RED then GREEN).

Task 2: complete (tests: `node --test tests/collection.test.js` → 2/2 pass; collection rendering and selection handlers wired to DOM).

Task 3: complete (tests: `node --test tests/orbit-camera.test.js` → 3/3 pass; OrbitCameraController implemented with drag, wheel, pinch, bounds, resize, dispose).

Task 4: complete (tests: `npm test` → 32/32 pass; orbit view lifecycle integrated into animate loop, resize handling, DOM event listeners).

Task 5: COMPLETE

Production verification:
- ✓ `npm test` → 33/33 pass (all tests green)
- ✓ `npm run build` → 2.31s, no errors (chunk warning informational)
- ✓ Orbit viewer markup with `.orbit-hint` + `.orbit-controls` UI
- ✓ WASD pan camera target (bounded to 2.5 units)
- ✓ Escape key exits orbit and restores focus
- ✓ Drag/touch orbit, wheel/pinch zoom with clamped distance
- ✓ Delta timing passed to `orbitController.update(delta)`

Final deliverables:
- Landing page with scrollable collection (4 specimens with descriptions)
- Specimen selection preserves dispose-before-replace lifecycle
- Full-viewport orbit viewer with drag/zoom/pan/WASD/Escape controls
- Professional UI prompts: "DRAG TO ORBIT / SCROLL OR PINCH TO ZOOM / ESC TO RETURN"
- Additional control hints: "Use mouse to orbit, WASD to move, ESC to return"
- Responsive design: 320px–1920px viewports, reduced-motion honored
- Focus management: button/keyboard navigation, Escape exits with restoration
- Zero console errors, all verifications passed
