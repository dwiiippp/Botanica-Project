# BOTANICA Landing and Orbit Viewer

## Intent
Turn the single-specimen screen into a polished editorial landing page that explains the current collection and gives visitors a clear path into an individual live specimen. Preserve BOTANICA's near-black canvas, rose accent, Manrope and DM Mono typography, and restrained botanical-study tone.

## Goals
- Present the four registered flowers with their existing display names and botanical names, plus concise morphology-led descriptions.
- Keep one active Three.js flower and one renderer. Selecting a collection entry replaces and disposes the active specimen.
- Let a user double-click the active flower to enter a focused orbit view, with drag-to-orbit, wheel/pinch zoom, a visible return control, and Escape to exit.
- Provide an equivalently named keyboard-operable control to enter orbit view, because double-click alone is not accessible.
- Give each collection entry a real “View specimen” action that selects it in the featured stage.
- Preserve growth, replay, pause/resume, reduced motion, keyboard rotation, pointer interaction, and mobile behavior.

## Non-goals
- No additional specimens, external flower imagery, extra WebGL contexts, third-party camera controls, or full-fly/WASD navigation.
- No change to the flower geometry or specimen registry beyond any presentation metadata needed for accurate collection copy.

## Direction and constraints
- Existing product direction: restrained dark editorial interface, botanical specimens as the visual focal point, rose-pink accent, quiet interface motion (ENERGY 2 / RHYTHM 2 / MOTION 2).
- The landing page becomes scrollable. The current specimen remains the single live hero visualization; the collection section uses text and native controls rather than four simultaneous 3D previews.
- Orbit mode is a focused full-viewport state that replaces the landing content but keeps the selected flower, name, pause/replay, and an always-visible “Return to collection” control. It uses the existing camera and renderer, targets the bloom rather than the whole stem, clamps distance to prevent clipping, and restores landing scroll and camera state on exit.
- Touch drag and pinch provide orbit/zoom equivalents. Reduced-motion preference disables nonessential transitions; no pointer lock is required. Orbit input takes precedence over the current flower-rotation pointer input; existing keyboard rotation remains available in landing mode.
- Escape exits orbit only while the viewer is active, then restores focus to the entry control or canvas. Resizing in orbit preserves the selected flower target and orbit distance. Selecting another specimen exits orbit before disposing the active flower.
- Collection descriptions use sourced, form-specific botanical wording; avoid unsourced numerical claims.
- Keep controls named, keyboard reachable, visibly focused, and at least 44px where practical. Preserve the existing visual language rather than introducing a new theme.

## Approaches considered
1. **Single-scene landing plus orbit mode (chosen):** one scrollable page, one active flower, a collection index that selects the hero specimen, and a focused orbit camera state. This keeps resource use and interaction consistent with the existing architecture.
2. **Separate catalog and viewer route:** cleaner separation, but adds route/state synchronization and duplicates navigation for a small collection.
3. **Four live flower previews:** visually rich, but creates several simultaneous high-detail specimens and conflicts with the current dispose-on-switch performance model.

## Interaction outline
- Landing: editorial introduction, a featured live specimen with its identity and growth controls, followed by a four-entry collection section. “View specimen” selects an entry, updates the featured identity, and returns to the hero stage.
- Viewer: double-clicking the featured flower or activating “View in 3D” enters the focused full-viewport state. Drag or touch-drag orbits; wheel or pinch zooms. “Return to collection” and Escape restore the landing camera, scroll position, and focus.
- Pause/replay remains visible and functional in the viewer; reduced motion keeps a stable mature specimen and still allows manual orbit/zoom.

## Acceptance
- No more than one flower is active at a time; switching still disposes its geometry/materials.
- Double-click and keyboard-accessible entry both open the same focused orbit state; return button and Escape both exit it.
- The catalog accurately describes the four existing specimens without unsupported numeric claims.
- Desktop, tablet, phone, narrow viewport, reduced-motion, keyboard, and touch interactions remain usable with no horizontal overflow.
- `npm test`, `npm run build`, and production-browser interaction/console checks pass.
