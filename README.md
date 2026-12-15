# BOTANICA

Generative botanical art experiment built with Vite and Three.js.

## Requirements
- Node.js LTS
- npm
- A modern browser with WebGL support

## Install
```powershell
npm install
```

## Development
```powershell
npm run dev
```
Open the local URL printed by Vite (normally http://127.0.0.1:5173).

## Production build
```powershell
npm run build
npm run preview
```

## Current milestone
- Three.js scene, camera, and renderer
- Procedural petal surface geometry
- Point and line rendering
- Procedural stem and leaf linework
- Subtle organic animation
- Pointer-driven plant rotation
- Responsive editorial overlay

This is the first implementation milestone, not the completed full experience.

## Stage 2 — Botanical Digital Sculpture
- 21 seeded procedural petals in three whorls, with asymmetric curvature, ruffled edges, color gradients and surface-following veins.
- Instanced filament/anther pairs, pollen, a central pistil, and three shaded leaves with branching veins.
- Shaded materials, warm key light, rose rim light and cool fill light; responsive camera composition and reduced-motion handling.
- Mobile tessellation is chosen on initial load; reload after switching device classes to use its mesh density.

## Stage 3 — Advanced Botanical Rendering
- Petals use a shared opaque MeshStandardMaterial shader with procedural branching veins, fine grain, roughness variation, edge color and restrained backlight response.
- Petal surfaces add tapered attachments, asymmetric folds and layered curvature. Sepals and instanced pollen grains refine the flower center without adding per-petal line draw calls.
- The specimen can be rotated with arrow keys, pointer motion can be paused, and reduced-motion preferences disable the animation.
- The isolated capture harness reports WebGL draw calls and triangle counts without exposing renderer debug attributes in the production page.

## Stage 3.5: Botanical Masterpiece
- Three deterministic whorl profiles were developed for Peony, Dahlia, and Camellia studies. The Imperial Camellia profile remains the default.
- Camellia petals use distinct rounded whorls, low-frequency asymmetric folds, staggered attachment points, and thinner outer edges. The shared physical shader adds fine branching veins, pigment drift, roughness variation, sheen, and thickness-shaped backlighting.
- The center uses 72 instanced curved filaments and anthers, pollen grains, a slender pistil, and a three-lobed stigma. The final desktop capture measured 35 draw calls and 71,076 triangles.

## Stage 3.6.1: Optical & Botanical Refinement
- Petals retain closed volumetric surfaces, variable thickness, perimeter walls, and thickness-aware backscatter. A targeted rose directional fill from behind reveals the rear folds without raising global ambient light.
- Camellia remains the default profile. Peony and Dahlia remain internal procedural studies.

## Stage 4: Procedural Growth
- The flower unfolds over a deterministic 14-second timeline: sepals separate first, followed by outer, intermediate, and inner petal whorls, then the stamens and pistil.
- Growth reuses the mature procedural meshes, materials, and instanced center; normalized easing changes transforms only. The full-growth pose restores the authored mature transforms.
- The existing pause control stops both growth and sway. Reduced-motion preference starts with a stable mature flower and disables forced motion.

## Stage 5: Experience & Controls
- Move or touch-drag over the canvas to rotate the specimen. Focus the canvas and use the arrow keys for keyboard rotation.
- Use the pause/resume control to hold or continue growth and organic settling. The control follows system reduced-motion preference changes.
- Desktop and mobile tessellation are selected at initialization, with pixel ratio capped at 2 on desktop and 1.5 on narrow screens.
- Rendering statistics are kept in the isolated capture harness rather than exposed as production canvas data attributes.

## Final Verification (2026-12-14)
- Design direction: restrained dark editorial composition, rose and burgundy petals against a near-black field. ENERGY 2, RHYTHM 1, MOTION 2. Motion belongs to the specimen; the overlay remains still.
- Browser layout checked at 320x568, 390x844, 768x1024, 1024x768, 1440x900, and 1920x1080. All had zero horizontal overflow. Production preview rendered at desktop and mobile sizes with no console errors.
- A 160 CSS pixel viewport (equivalent to 200% zoom on a 320px-wide device) reflowed the header and copy without clipping or horizontal overflow.
- Keyboard focus order reached the canvas, home link, and motion control, each with a visible 2px focus outline. Arrow rotation, pointer/touch pointer events, pause/resume, and reduced-motion changes were exercised in the browser.
- Peak renderer measurements across 0%, 25%, 50%, 75%, and 100% growth:

| Profile | Desktop draw calls / triangles | Mobile draw calls / triangles |
| --- | ---: | ---: |
| Camellia | 35 / 83,636 | 34 / 56,804 |
| Peony | 51 / 94,816 | 51 / 61,024 |
| Dahlia | 43 / 88,188 | 40 / 55,484 |

- All measured profiles stayed below 150 draw calls and 100,000 triangles. The 72-stamen structure is unchanged. Geometry and materials are not rebuilt during growth.
- In headless Chrome on this machine, sampled desktop and emulated mobile frame intervals averaged 6.94 ms with a 7.0 ms p95 during both growth and mature rendering. These are local measurements, not a device-independent performance claim.
- `npm test`: 15 tests passed. `npm run build`: succeeded. Vite reports a 536.62 kB minified JavaScript chunk (138.86 kB gzip); the warning remains visible.
- Captures, viewport evidence, growth checkpoints, and the matched rear comparison are stored in `.antislop-pixel/final/`.

## Stage 6.2: Royal Peony
- Imperial Camellia remains the default. A reusable specimen registry now supplies Camellia and Royal Peony to the compact previous/next controls; adding another specimen requires a registry entry and a flower profile.
- Royal Peony has 32 broad, independently varied petals across three dense whorls, irregular ruffling, folded surfaces, blush/ivory/dusty-rose pigment, stronger thickness-shaped backscatter, and five visible carpels nested within its 72-stamen center.
- Peony uses its own staggered growth windows and lower, mobile-aware tessellation. Switching specimens disposes inactive geometry and materials, reuses the renderer, and retains pause/reduced-motion behavior.
- Final browser verification: no console errors; next/previous, pause/resume, keyboard and pointer rotation, reduced motion, and seven viewport widths (including 160 CSS px) checked. All layouts had zero horizontal overflow.
- Peak Stage 6.2 renderer measurements: Peony desktop 51 draw calls / 94,816 triangles; mobile 51 / 61,024. Both remain below the 150 / 100,000 budgets.
- Mature production captures and front, three-quarter, center, side, rear, and growth views are stored in `.antislop-pixel/final/stage6.2-*`.
- `npm test`: 17 tests passed. `npm run build`: succeeded with the existing Vite large-chunk warning (538.95 kB minified, 139.73 kB gzip).

## Stage 6.3: Velvet Dahlia & Crimson Rose
- Collection order preserves Imperial Camellia as default, followed by Royal Peony, Velvet Dahlia, and Crimson Rose. Each entry owns its display number, botanical name, camera framing, and growth duration.
- Velvet Dahlia uses dedicated rounded ray-floret surfaces, four progressively smaller phyllotactic layers, and a compact domed core of miniature ray florets. Its opposite leaves are pinnately divided.
- Crimson Rose uses separate spoon-curved petal surfaces, overlapping guard and middle whorls, and a coordinated elevated spiral of inner petals. Alternate compound foliage carries five serrated leaflets; reproductive structures remain tucked beneath the center.
- Both specimens retain deterministic transform-only growth, the shared shell and resource lifecycle, and specimen disposal. Species-specific tessellation concentrates detail on larger silhouette petals.
- Peak renderer measurements (draw calls / triangles): Dahlia desktop `78 / 92,320`, mobile `68 / 60,040`; Rose desktop `60 / 57,712`, mobile `53 / 35,244`. Both stay under the `150 / 100,000` budgets.
- Production-browser captures, monochromatic views, six specimen angles, and mobile compositions are stored in `.antislop-pixel/specimens/dahlia-rose-final/`.
- Botanical references: American Dahlia Society form descriptions, David Austin rose bloom shapes, and NC State Extension's Rosa identification notes.
- `npm test`: 24 passed. `npm run build`: succeeded with Vite's existing large-chunk warning (549.46 kB minified, 142.86 kB gzip).

## OpenCode agent skill
Open a terminal at the project root and launch `opencode` (install/configure OpenCode separately if needed). The project includes `AGENTS.md` and `.opencode/skills/botanica-flower-design/SKILL.md`.

Example prompt:
> Load the botanica-flower-design skill. Inspect Stage 3 and refine the procedural flower while preserving BOTANICA's dark editorial composition. Run tests and build, inspect desktop/mobile screenshots if available, and report actual results.

Docs: https://opencode.ai/docs/skills/

## Validation
```sh
npm install
npm test
npm run build
npm run dev
```
WebGL draw-call and triangle measurements are collected with the isolated capture harness; frame rate depends on the browser and GPU.
