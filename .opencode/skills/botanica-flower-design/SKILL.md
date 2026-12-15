---
name: botanica-flower-design
description: Improve BOTANICA's procedural Three.js flower geometry, botanical detail, shading, lighting, organic animation, responsive composition, and rendering performance. Use for flower visual upgrades and generative botanical art.
---

# BOTANICA flower design

## Goal
Create a refined, believable botanical digital sculpture while preserving the dark editorial aesthetic, pink palette, mathematical geometry and pointer interaction. Do not replace the 3D specimen with a static image or external model. Treat botanical realism as an artistic reference, not a claim of species identification.

## Inspect first
- Read `README.md`, `src/flowers/FlowerGeometry.js`, `src/flowers/Flower.js`, `src/core/{Scene,Camera,Renderer}.js`, `src/main.js`, and the overlay CSS.
- Inspect existing code, current screenshots if available, and baseline rendering stats. Do not claim to have rendered or tested anything that you have not actually run.
- Keep the existing Vite/Three.js setup unless the user explicitly requests a migration.

## Design workflow
1. Establish a silhouette and camera composition before adding fine detail. Make the bloom readable at desktop and mobile sizes.
2. Improve parametric surfaces: smooth tapered widths, variable curvature, asymmetric twists, edge ruffles and layered radial whorls. Preserve deterministic seeded variation and smooth vertex normals.
3. Derive veins and edge highlights from the exact surface sampler; avoid floating lines, z-fighting and dense artificial grid patterns. Offset lines minimally and keep depth testing enabled.
4. Use vertex-color gradients from deeper bases to luminous edges. Prefer physically shaded materials and restrained soft highlights; do not flatten the scene with unlit materials or excessive bloom.
5. Refine the flower center with filament, anther and pistil shapes; use instancing for repeated microgeometry. Add leaf surfaces, branching veins, and connected stems.
6. Keep motion subtle, independent of frame rate, and honor reduced-motion preferences. Do not allocate geometries or materials in the animation loop.
7. Preserve readable overlays and responsive camera fitting. Check 390x844, 768x1024 and 1440x900, plus pointer interaction.

## Performance and validation
- Prefer shared materials, batched line geometry, instancing and device-appropriate tessellation. Keep the desktop default below 150 draw calls and 100k triangles; measure rather than promise FPS.
- Run `npm install` if needed, `npm test`, and `npm run build`. Start `npm run dev` and capture screenshots if a browser is available. Inspect the front view and rotated views, clipping, layer intersections, vein alignment and the center silhouette.
- Report what passed, what failed, and what could not be checked; never fabricate screenshots or performance results.
- Make incremental, reversible edits, document key aesthetic choices, and preserve the original project functionality. Do not add dependencies without a concrete reason.

## Next refinement
If requested, investigate additional flower morphology presets, petal translucency using a tested shader, subtle pollen particles, macro inspection controls, and adaptive quality. Add only what improves the composition and validate each increment.
