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

## Checkpoint 02: Environmental detail
Added batched waterfront rails, drainage and roof details, warm window materials, distant skyline, optional animated rain, wet asphalt and stylized puddles. Rain density respects graphics quality. Added browser weather-toggle assertions and a rain preview. No external assets or new dependencies. Puddle highlights are not physically accurate reflections. Characters remain procedural placeholders. Physical Android performance is not measured.

## Checkpoint 03: Articulated crew
Switch, Jax and Mina now have distinct procedural body proportions, clothing, facial features and hairstyles, articulated shoulders, elbows, knees and ankles, and blended walking and idle poses. Inspect crew mode follows the chosen character and permits close orbit/zoom; street orders are disabled during inspection to avoid accidental movement. Added profile and inspection assertions plus character preview screenshots. These are original procedural models, not sculpted photorealistic or motion-captured assets; combat and Android performance still require work.

## Checkpoint 04: Tactical encounter
Standalone three-versus-three combat demo: turn-based action points, range, health, ammunition, reloads, cover modifiers, enemy attacks, tracer effects and results summary. Exit restores exploration positions. Rival models reuse civilian assets. Movement during combat currently snaps to the destination; enemy AI attacks/reloads rather than pathfinding; cover is a proximity modifier, not line-of-sight simulation. No campaign integration or persistent casualties. Full combat animation and pathfinding remain future work.

## Checkpoint 05: Headquarters interior
Enter and exit a separate furnished cutaway warehouse interior, with planning table, storage shelves, office and lounge. Crew can visit each station and return to their previous street positions. Interior actions are visual only and do not modify campaign records, stock or funds. Weather, inspection and combat are disabled inside; no free indoor pathfinding yet. Browser checks cover every station and restoration of outdoor state.

## Checkpoint 06: Ambient traffic
Four vehicles circulate on two fixed curb lanes. Traffic stops and hides during combat or headquarters visits; exploration restores it. Existing pedestrians continue their ambient patrol. Browser checks verify movement and mode isolation. This is decorative traffic, not a simulated transport economy or obstacle-aware street system. Vehicles recycle at the lane ends. Next: gameplay integration and mobile packaging.

## Checkpoint 07: Original campaign engine integration
The 3D HQ now uses the original game's createGame, region market, recruiting, stationing, territory upgrade, medical, week closing and choice/report functions. No duplicate economy rules. Experimental campaign saves are stored under a separate key; production saves and billing are never touched. Browser checks exercise purchases, sales, recruiting, upgrades and reload persistence. This is an English-only experimental UI; full localization, connecting the demo encounter to campaign outcomes, real campaign travel and Android packaging remain incomplete.

## Checkpoint 08: First device feedback
Switch introduces the boss role and HQ stations through a first-launch briefing; the guide can be reopened. Squad selection is collapsed outside combat by default, and exploration movement requires explicit squad mode. Vehicles have rounded bodywork, sloped windows and trim, roofs have pitched profiles, and ground textures have cracks and stains. These are incremental improvements to procedural assets, not final art. Further quality requires a licensed authored environment/character asset pipeline and physical device profiling.

## Checkpoint 09: Zero-cost photographic art
Build-time CC0 texture imports from Poly Haven: factory_brick, asphalt_02, concrete_floor_02, corrugated_iron. Each has 1K color, GL normal and roughness maps. Build bundles local JPEG files and a source/license/SHA-256 manifest; no runtime internet required. Browser checks require all twelve maps to load. Geometry remains procedural, and this is not a final visual quality guarantee. No paid assets.

## Checkpoint 10: Mobile HUD and street details
Consolidated HQ entry/exit, moved diagnostics and camera/weather controls into View settings, added Switch's state-based next objective with direct station navigation, and a projected HQ marker when on-screen. Instanced street furniture and markings add density without hundreds of separate draw calls. The 3D geometry is still mostly procedural. This checkpoint does not add campaign combat outcomes or a full city map.

## Checkpoint 11: Authored model integration
Six CC0 Poly Haven glTF assets: covered_car, street_lamp_02, fire_hydrant, security_camera_02, rollershutter_window_01 and metal_trash_can. The build bundles their dependencies locally and generates checksum/license manifests. Shared geometries and materials are reused across fifteen placed instances; placeholder objects are hidden only after their replacements load. Browser checks require six successful model loads and fifteen placements. Building window surrounds, sills and mullions were refined; crew geometry has smoother seams and limb contours. Moving cars, remaining warehouse shells and the animated crew are still procedural. This phase is not a full authored character or city replacement, and on-device FPS, texture memory and visual alignment remain to be checked. No paid assets.

## Checkpoint 12: Boss and recruited-squad redesign
Removed permanent Switch/Jax/Mina playable actors, individual selection and inspection mode. Switch remains the written advisor. Civilians wander outdoors; practice combat spawns available unstationed soldiers from the campaign roster, up to 12 per mobile encounter, with whole-squad movement, attacks and reload. Red enemy markers are selectable on the battlefield; the compact battle HUD hides management controls and settings. No changes to production saves. Practice encounters do not apply persistent losses or rewards. Movement still uses simple direct placement. The cap of 12 is a provisional performance limit, not a recruitment cap.

## Checkpoint 13: Traffic mesh replacement
Two free CC0 static vehicle meshes from Mint (1990s Family Sedan and 1990s Minivan) replace four moving procedural cars and one parked sedan. Source GLBs embed textures and are validated and bundled at build time; source URLs and hashes go into the license manifest. The new vehicles share cached geometry/materials; wheels are not separately animated. Existing traffic paths and combat isolation are unchanged. Browser verification expects eight unique imported models and twenty placements. Device appearance, orientation and sustained frame rate require manual testing. Crew and warehouse geometry still needs further work.

## Checkpoint 14: Industrial architecture
Six warehouse facades have additional framing, window bays, personnel entrances, steps, awnings and roof machinery. Customs and Port Authority have distinct raised observation structures. Seven cargo containers have corner frames, hinges and locking rods. Both blocky cranes are replaced by lattice gantries with platforms, ladders, cable assemblies and lifting hardware. New details are batched by material and primitive geometry; they are original procedural art, not imported authored buildings. Browser tests check object counts and batch counts. No new collisions or gameplay changes; visual quality and sustained mobile performance still need device testing.

## Checkpoint 15: Traffic clearance
Moved both traffic routes into a dedicated clear road corridor, placed street lamps on sidewalks, moved all parked cars into separate marked bays, and shifted warehouse rear walls and loading pallets away from the north lane. Vehicle imports normalize their long axis and footprint to the shared road dimensions. The road audit checks swept paths against actual visible mesh bounds (including individual instanced furniture), parked cars, warehouses, cargo and other obstacles at vehicle height, plus traffic spacing. This is a static lane-layout clearance check, not a general vehicle physics or collision system. Traffic remains isolated from practice combat and HQ. Physical-device appearance still requires confirmation.

## Checkpoint 16: Purposeful traffic
Four vehicles now approach assigned businesses, dwell for customer visits, delivery unloading or inspections, and depart. South-side vehicles pull into reserved bays; north-side vehicles stop in their lane with following traffic kept at a safe distance. Business activity is visible in the HUD. The simulation is deterministic, pauses outside street view and remains independent of the campaign economy. This is a first ambient simulation, not persistent inventory transfers, physical cargo handling, city-wide navigation or a full business schedule. Regression checks cover long-run spacing and parking maneuver clearance.

## Checkpoint 17: Street life and business controls
Seven deterministic pedestrians now travel between named district staging points, pause for visits/work, and report rival scouting. The business directory displays ambient visit and rival counters, focuses the camera and opens the existing HQ campaign station. No new economy rules, rival combat, cash changes from ambient activity or production save changes. Routes remain within the central corridor rather than a full pedestrian navigation mesh; actors do not enter buildings. No district expansion or authored character animation in this checkpoint. Unit and browser regression checks added. Device profiling remains required.

## Checkpoint 18: Dismissible operations overlay
Phone QA identified the operations panel obscuring headquarters. Added a Hide panel control, compact Operations reopen button and separate Exit HQ shortcut. Mobile/short screens enter HQ with the panel hidden; opening a specific objective or business station still opens its controls. Expanded panels are limited to 45% of the mobile viewport and scroll internally. Hiding preserves the selected station and campaign state; combat hides both variants. Added mobile browser checks and a clear-HQ screenshot. Increased screenshot timeout to 90 seconds for slower CI software rendering without removing assertions. Physical phone verification still required.
