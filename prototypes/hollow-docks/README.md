# Razor City 2.0 — The Living City
## Checkpoint 01: Hollow Docks
Standalone Three.js / WebGL2 visual and interaction prototype. It is isolated from the existing React/Capacitor game. No production version, signing key, ads, billing, saved progress or localization files have been modified.

Run: `npm install`, `npm test`, `npm run dev` from this folder. Build: `npm run build`. This creates a browser preview (not an Android APK). Run the browser check with `npx playwright install chromium` and `node tests/browser-check.mjs` after building.

## Implemented
- Procedurally textured docks, warehouse buildings, containers, cranes, parked vehicles, pallets, and water.
- Perspective camera, orbit/pinch zoom, reset and rotation buttons.
- Three selectable crew members with walking animation and simple movement inside the clear road corridor.
- Background pedestrian movement, day/night lighting, shadow and resolution toggles, FPS/draw-call readout.
- Unit tests for movement and a browser WebGL smoke test.

## Quality gates before merging
- Review actual screenshots, compare visual fidelity with Empire of Sin; do not describe procedural assets as AAA quality.
- Replace placeholder procedural characters with licensed/original rigged models, realistic materials and authored animations.
- Improve warehouse details, terrain, vehicles, ambient life, weather and lighting; optimize via instancing, LODs, baked textures and mobile performance budgets.
- Add true obstacle-aware navigation, gameplay-driven movement and tactical combat; current movement is visual only.
- Measure frame time on physical Android hardware. Target stable 30 FPS on midrange and 60 on capable phones, subject to measurements.
- Connect existing game state only after visual and performance approval. Preserve 1.12 translations and saves.
- PvP is out of scope.

## Resume
Continue from prototype/2.0-living-city; inspect the latest prototype workflow and screenshot artifact first. The first checkpoint is a rendering experiment, not a complete game or production update.
