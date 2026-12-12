# LIVE WORLD ENGINE — shared project state

Updated: 2026-12-12
Stable application baseline: v0.9.3 (ART-004), index.html blob 6f5d67d6c2bc7865594dc142265c37e6862fb20b.
Application commit: ab614d1beff23898100b3d83ac791a5c0171ead7.
Launch: https://pzk8djs77c-rgb.github.io/live-world-engine/?v=093

## Goal
Universal autonomous living-world engine, first world COLONY: a medieval settlement with emergent lives, families, economy and social events, eventually suitable for continuous viewing/live streams. Existing simulation must be preserved. Livestream deployment is not implemented.

## Owner-approved artistic direction (2026-12-12)
Cozy stylized 3D storybook / animated medieval village. Foundation-like readability, soft rounded silhouettes, painterly colors, expressive atmosphere. NOT photorealistic, gritty realism, pixel art, or bare primitive low-poly geometry. The owner's four seasonal reference images communicate mood, not exact assets or a demand to copy their different rendering styles.
- Spring: fresh green, pink and white flowering trees, petals, soft morning light.
- Summer: lush rounded trees, bright blue/turquoise river, warm red roofs, golden fields, colorful vegetation.
- Autumn: amber, gold, orange, red foliage, falling leaves, cozy warm lamps.
- Winter: thick snow, blue/violet twilight, warm amber windows, snowflakes and cold air.
Same cohesive world and architecture across seasons. Strong readability on iPhone, beauty before photorealism. Use only original or appropriately licensed assets.

## Baseline
- Browser-native WebGL renderer, 2D fallback, original procedural geometry plus 9 Quaternius architectural/nature assets.
- Worker_Male CC0 mesh: 23 bones, 2,524 triangles; 5 source clips sampled at ~12 Hz, CPU skinning. One artistic resident in overview, up to three in close-up; others procedural.
- Day/night, seasonal visuals (90 game days), director camera, ambient procedural audio, daily routines, visual route planning and housing; simulated families, relationships, decisions, economy, neighboring settlements.
- Current code is largely single HTML plus assets/worker-v093.js; asset provenance in assets/ART-002-provenance.json through ART-004-provenance.json.
- ART-004: 18 programmatic checks passed. Real browser/GPU shader compilation, visual appearance, iPhone FPS and Pages deployment not independently verified. Seasons do not yet affect economy; many activities are presentation-only. Do not equate mock tests with visual validation.

## Workflow / resource constraints
Budget $0; owner uses iPhone; one launch link; no recurring manual transfers. Ordinary chat handles routine changes, planning and reviews. Work / highest reasoning reserved for difficult rendering architecture, light/shadows/atmosphere, seasonal transformation, complex character behavior and real browser visual validation. Do not spend scarce Work resources on small UI or economic tweaks.
Use one repository. Read this file and inspect actual latest branch/commits before changing anything. If another task has changed main, reconcile rather than overwrite. Experiments on separate branch, preserve v0.9.3 and saves; merge only after justified tests. Update this file at every completed milestone or partial handoff with commit, branch, version, tested vs untested, actual launch link (if deployed), blockers and next action. Do not claim automatic cross-chat synchronization.

## Next milestone
MASTER-001 — Stylized Rendering Foundation. Audit existing renderer and decide whether to retain or replace it (Three.js/Babylon/WebGL2 etc.) based on mobile compatibility, visual quality and performance. Build and actually render one representative beautiful cozy village scene, validate with real screenshots and browser checks, preserve simulation adapter/save schema. Limit scope to rendering architecture and artistic lighting/materials baseline; full seasons, advanced behavior, additional characters are separate tasks. Keep current main playable until candidate is verified. Next ordinary-chat planned stage ART-005 Character Identity may be deferred until render interface stabilizes.
