# BOTANICA Final Stages Implementation Plan

**Goal:** Complete optical refinement, procedural growth, and production QA while preserving BOTANICA's mature Camellia artwork and interaction model.

**Architecture:** Fix the proven rear-light path in the existing Three.js materials and lights. Add a deterministic normalized growth timeline that updates existing groups and instanced transforms without rebuilding meshes. Validate the existing app and capture harness across view angles, profiles, and target viewports.

**Tech Stack:** Three.js 0.182, Vite 7, GLSL, Node test runner, Chrome DevTools Protocol capture harness.

**Spec:** User request, “BOTANICA — FINAL COMPLETION” (2026-12-14).

## Global Constraints

- Imperial Camellia remains default; Peony and Dahlia remain internal profiles.
- No public species selector, dependencies, geometry rebuild per frame, or change to the 72-stamen architecture.
- Each profile remains below 150 draw calls and 100,000 triangles on desktop and mobile.
- Reduced motion starts at the stable mature flower; pause/resume pauses growth and sway.
- Preserve keyboard/pointer/touch interaction, responsive overlays, and prior evidence.

## Review Focus

- Backside normal/light space: verify view-space alignment, front contrast, and rear structure in matched captures.
- Growth timing: verify exact endpoints and deterministic progress at 0, 25, 50, 75, and 100 percent.
- Reduced motion and pause: verify stable mature state and frozen normalized progress.
- Instanced animation: verify stable draw calls/triangles and no per-frame geometry or material creation.
- Viewport fit: verify all six requested viewports, overflow, controls, focus, and browser errors.

## Stage 3.6.1: Optical & Botanical Refinement

- `src/flowers/PetalMaterial.js`, `src/core/Scene.js`, `src/flowers/FlowerGeometry.js`: isolate rear lighting, correct only confirmed normal/material issues, preserve front appearance.
- `tests/flower.test.js`: assert shader/light expectations and stable geometry/resource properties.
- `.antislop-pixel/final/`: save the matched before/after rear comparison plus front, macro, side, and three-quarter captures.
- Gate: rear structure readable, front contrast preserved, macro defects reviewed, tests pass, profiles within limits.

## Stage 4: Procedural Growth Animation

- `src/flowers/Growth.js`: pure clamped normalized timeline and deterministic eased layer progress.
- `src/flowers/Flower.js`: save mature transforms once; animate petal, sepal, and center transforms in place; mature endpoint exactly restores original transforms.
- `src/main.js`: drive growth from elapsed time, pause with existing motion control, and bypass forced growth for reduced-motion users.
- `tests/flower.test.js`: endpoint, determinism, progression, mature-state, and resource invariance checks.
- Gate: all five growth checkpoints render cleanly with unchanged topology and within budgets.

## Stage 5: Final Experience & Production QA

- `index.html`, `src/styles/main.css`, `src/main.js`, and existing controls: only fix verified accessibility, layout, interaction, or lifecycle defects; preserve established editorial design.
- `README.md`: document final architecture, controls, animation and actual verification results.
- Existing audit harness and `.antislop-pixel/final/`: capture six requested viewports, all views, profile statistics, growth checkpoints, and matched rear comparison.
- Gate: all tests/build pass, console clean, controls verified, no overflow, renderer budgets met, and final evidence inspected.

## Progress

- [x] Stage 3.6.1 optical diagnosis, fixes, evidence, and gate. Kept hemisphere fill at 0.62; strengthened/re-aimed the rose rear directional fill. Captured fresh hero/rear and all requested specimen angles. Tests pass; desktop metrics remain 35/83,636 Camellia, 37/88,660 Peony, 43/88,188 Dahlia.
- [x] Stage 4 deterministic growth, interaction integration, checkpoint evidence, and gate. Added a pausable 14-second normalized timeline; per-whorl eased petal unfolding, sepal separation, and center reveal transform existing objects only. Compensated instanced-center translation to keep filament bases attached as the center reveals, and skip repeated full-growth matrix uploads. Thirteen tests pass; mobile/desktop geometry budgets and exact full-growth transforms are covered. Captured 0/25/50/75/100 percent; 35 calls / 83,636 triangles throughout Camellia checkpoints.
- [x] Stage 5 responsive/accessibility/performance QA, documentation, and final evidence. Verified six viewports, a 160 CSS px zoom-equivalent viewport, keyboard focus, controls, reduced motion, production preview, console, profile statistics, and growth frame samples. Removed production renderer data attributes; retained the visible Vite chunk warning rather than introducing an unverified startup split.
- [x] Final `npm test` (15/15), `npm run build` (exit 0 with the recorded Vite chunk warning), production browser review, and screenshot inspection.

## Execution Note

The workspace is not a Git repository, so branch, commit, and Git-based diff checks cannot be performed. Keep changes additive and avoid overwriting existing user artifacts.

## Final Review

Author self-review completed because this workspace has no Git diff baseline and the execution policy does not permit an unrequested reviewer subagent. The review caught a seeded-angle test that had become vacuous when its fixture field was omitted; the field was restored and a finite-value assertion added. Follow-up checks added hover/active feedback for the home link and a narrow-zoom reflow. The full suite passes after those fixes.
