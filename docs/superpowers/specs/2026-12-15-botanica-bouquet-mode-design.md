# BOTANICA Bouquet Mode Design

**Goal:** Add a bouquet arrangement mode where all four specimens display together in a radial bundle, alongside the existing individual specimen viewer.

**Architecture:** Two distinct viewer modes—Individual (current solo-flower view) and Bouquet (all four flowers arranged radially). Mode toggle in topbar. Switching modes disposes the current flower instances and creates new ones for the target mode, resetting camera and growth timeline. Collection section remains visible in both modes for botanical reference.

**Tech Stack:** Existing Vite + Three.js + native HTML/CSS, Node `node:test`.

## Requirements

**Mode toggle:**
- Button in topbar, right side, alongside existing controls
- Label: "VIEW BOUQUET" in Individual mode, "VIEW INDIVIDUAL" in Bouquet mode
- Clicking triggers mode switch with full dispose-and-recreate cycle

**Bouquet arrangement:**
- All four flowers (Camellia, Peony, Dahlia, Rose) positioned radially around shared center
- Each flower offset at 90-degree intervals, slight angle variations for natural look
- Stems converge at base point (y=0)
- Single shared growth timeline governs all four flowers simultaneously

**Camera behavior:**
- Switching modes resets camera to frame new view (individual flower or full bouquet)
- Orbit mode targets individual flower center or bouquet centroid depending on mode
- Responsive framing preserved across viewport sizes

**Growth/animation:**
- Bouquet mode: one timeline controls all four flowers in sync
- Mode switch always resets growth to beginning (progress=0)
- Pause/replay/reduced-motion controls apply to all flowers in bouquet mode

**UI/UX:**
- Landing page hero shows current mode's view (single specimen or bouquet)
- Collection section visible in both modes, showing individual specimen metadata
- Mode indicator in specimen identity display
- Topbar toggle button accessible, min-height 44px
- Focus management: mode toggle receives focus after switch completes

**Non-goals:**
- No individual flower selection within bouquet mode (orbit frames entire arrangement)
- No independent growth timelines per flower in bouquet
- No animated transition between modes (instant dispose/create)
- No specimen selection affecting bouquet composition (always shows all four)

**Constraints:**
- Preserve BOTANICA's dispose-before-replace lifecycle
- Keep existing individual mode unchanged
- One active viewer mode at a time
- Mobile/tablet/desktop responsive behavior maintained
- Reduced-motion preference honored in both modes
