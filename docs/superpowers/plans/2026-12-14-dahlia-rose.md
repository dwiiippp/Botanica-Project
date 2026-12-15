# Velvet Dahlia & Crimson Rose Implementation Plan

**Goal:** Add distinct, budget-safe Dahlia and double-rose specimens to BOTANICA's existing procedural collection.

**Architecture:** Extend the current Flower profile system with species-specific petal layouts, center structures, materials, growth windows, and camera framing. Keep the current renderer, shared volumetric petal mesh builder, registry-driven switching, and deterministic growth transforms.

**Tech Stack:** Three.js, Vite, existing Node test runner and browser capture harness.

**Spec:** User request, "BOTANICA — DUAL SPECIMEN DEVELOPMENT: VELVET DAHLIA & CRIMSON ROSE" (2026-12-14).

## Global Constraints
- Preserve Imperial Camellia and Royal Peony behavior and keep Camellia first/default.
- Do not add dependencies, redesign the site, or instantiate inactive specimens.
- Each active specimen stays below 150 draw calls and 100,000 triangles on desktop and mobile.
- Implement both species and collection integration before running tests, build, or browser verification.
- Save final evidence under `.antislop-pixel/specimens/dahlia-rose/`.

## Files
- `src/flowers/Flower.js`: species profiles, center construction, growth transforms, and cleanup.
- `src/flowers/FlowerGeometry.js`: reusable volumetric rolled-petal and dahlia floret geometry.
- `src/flowers/PetalMaterial.js`: species-tuned velvet, crimson, and translucency response.
- `src/flowers/Specimens.js`: names, numbering, descriptions, and durations.
- `src/core/Camera.js`, `src/main.js`, `index.html`, `src/styles/main.css`: species framing, replay, and registry labels.
- `tests/flower.test.js`, `tests/ui.test.js`: profile, budget, growth, registry, and replay coverage.
- `README.md`: Stage 6.3 implementation and final evidence.

## Work Sequence
1. Add distinct Dahlia and Rose whorl profiles and procedural rolled-petal/floret surface support.
2. Add velvet/crimson materials, Dahlia's tubular floret center, Rose's compact spiral support, and species growth timing.
3. Extend the registry and active specimen metadata; wire numbering, camera fit, and replay into current controls.
4. Add tests and documentation after both implementations are complete, then run one full test suite, production build, and consolidated production-browser verification.

## Review Focus
- Spiral layers overlap without hiding the Rose center: inspect front and macro captures.
- Back faces remain intentional and connected: inspect side and rear views for both new profiles.
- Peak geometry stays below budget across growth: sample desktop/mobile profiles from the isolated renderer harness.
- Collection switching returns focus/state, disposes old resources, and updates species identity: exercise navigation and verify stable renderer counters.
