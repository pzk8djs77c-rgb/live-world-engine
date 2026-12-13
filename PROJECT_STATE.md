# LIVE WORLD ENGINE — shared project state

Updated: 2026-12-13
Latest graphics preview • [WORLD-001B v0.13.2, build 132](https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-002/world-004.html?v=132) • see MASTER-003A at the end.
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

## Original MASTER-001 brief (implemented below)
MASTER-001 — Stylized Rendering Foundation. Audit existing renderer and decide whether to retain or replace it (Three.js/Babylon/WebGL2 etc.) based on mobile compatibility, visual quality and performance. Build and actually render one representative beautiful cozy village scene, validate with real screenshots and browser checks, preserve simulation adapter/save schema. Limit scope to rendering architecture and artistic lighting/materials baseline; full seasons, advanced behavior, additional characters are separate tasks. Keep current main playable until candidate is verified. Next ordinary-chat planned stage ART-005 Character Identity may be deferred until render interface stabilizes.


## MASTER-001 • Ивовый Брод / Willow Ford

Updated 2026-12-12. Candidate **v0.10.0-preview.1**, one authored summer district. A public preview is deployed alongside the v0.9.3 simulation. Approval of the art direction and physical-device performance is pending.

- [Launch Willow Ford](https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-001/)
- [Launch the stable colony](https://pzk8djs77c-rgb.github.io/live-world-engine/?v=093)
- [Development branch](https://github.com/pzk8djs77c-rgb/live-world-engine/tree/master-001-stylized-foundation) • [renderer implementation 803a779](https://github.com/pzk8djs77c-rgb/live-world-engine/commit/803a77969c73f3a31175d37f6da6f105dfbfae06)
- [Additive Pages release 563f52d](https://github.com/pzk8djs77c-rgb/live-world-engine/commit/563f52ddefb5be7afde7a1b54c0f624a48d79d6c) • [browser evidence 92c4e38](https://github.com/pzk8djs77c-rgb/live-world-engine/tree/92c4e38db81f3a1c44e1e93d9c8c9fa002c3ab2b/evidence/master-001)

### Renderer decision

Reviewed VISUAL-001 through VISUAL-007 and ART-001 through ART-004, including the current renderer, routine movement and persistence. The WebGL 1 baseline already implements shadow depth, seasonal tint, a director, CC0 meshes and a working 2D fallback. It builds flat-shaded triangle colors, classifies materials by color, rebuilds dynamic geometry on the CPU and maintains camera, shaders, buffers and lighting together in the application HTML. It remains available at the stable address.

| Option | Decision for this milestone |
| --- | --- |
| Extend native WebGL 1 | Retains the broad fallback. Adding a normal/UV pipeline, authored materials and a reflected camera would substantially expand the custom renderer. |
| Write a new native WebGL 2 renderer | Provides control over instancing and pass scheduling. Requires owning camera transforms, resource lifecycle and shader/material tooling before the art can be assessed. |
| Babylon.js | Viable for instance-heavy scenes. Its additional scene and asset systems offer little immediate benefit for this single authored district. Benchmarking this alternative remains outside this comparison. |
| Three.js r179.1 / WebGL 2 | Implemented and rendered. Instancing, color management, camera transforms and shadow targets support the material and water passes directly. Vendored ES modules run from the project origin with no CDN or build requirement. |
| WebGPU-first | Additional backend and fallback work for an unmeasured mobile benefit. No WebGPU dependency in this milestone. |

[Three.js renderer documentation](https://threejs.org/docs/pages/WebGLRenderer.html) • [Babylon.js scene optimization](https://doc.babylonjs.com/features/featuresDeepDive/scene/optimize_your_scene/) • [WebGL 2](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext)

### Scene and integration

- Authored river valley, stepped grassy banks, an arched stone crossing, watermill with rotating paddle wheel, shingled dormers, market awning, clock tower, orchard, mixed woodland, barley and flower beds. Birds, chimney smoke, surface ripples and residents move in real time. Three camera compositions blend smoothly. Drag or swipe adjusts the camera.
- Hemispheric fill and warm directional light, cached 1024² filtered shadow map, baked ground contact shade, distance fog and ACES color grading. Water projects a 384² reflection with bank color and animated ripples. The constrained profile lowers pixel ratio and reduces reflection refreshes. The fixed summer sun lets the static shadow map be reused. Wheel shadow remains at its initial angle.
- Material roles and the summer profile live in `foundation/paint.js`. Land, buildings, water and people are separate modules. Use the same roles for future seasonal palettes. Snow geometry, particles, tree phenology and seasonal economy are future work.
- The canonical v0.9.3 simulation runs in memory and supplies day, time, resident IDs, actual route coordinates and indoor visibility. The demo projects up to 12 residents onto the authored street. Its fixed buildings, wheel, birds and decorative props describe the art study. Dynamic building placement and one-to-one household geography are pending.
- The preview reads the existing same-origin `lwe-colony-v1` save and suppresses writes in demo mode, including on pagehide. Returning to the original colony restores its normal save behavior. Main's root HTML still has the original blob `6f5d67d6c2bc7865594dc142265c37e6862fb20b`.
- All new architecture, models, scenery placement and shaders are project-authored. ImageGen supplied an original mountain-and-sky background plus painted leaf, grass, masonry and shingle textures. All buildings, land, vegetation and water in the screenshots are rendered geometry. The Three.js distribution and adapted Reflector retain their MIT license in `foundation/vendor/three.LICENSE`. The adaptation uses an 8-bit offscreen target; existing Quaternius files retain their original provenance.

### Actual verification

Portrait viewport 390 × 844 CSS px, emulated DPR 2. Captures used real browser WebGL. The baseline image is v0.9.3 in its default overview, with daylight selected. The candidate image shows its authored summer camera. Both phone images use the full viewport.

| Local browser | Observed throughput over 45 rendered frames | Median / P95 gap |
| --- | --- | --- |
| Chromium 138.0.7204.0, ANGLE/SwiftShader | 3.35 FPS | 295.6 / 603.1 ms |
| Playwright WebKit 26.5, Linux, software GL requested | 15.04 FPS | 63 / 82 ms |

These are cloud software-rendering measurements. The WebKit renderer string is privacy-masked. An iPhone Safari frame-time trace, long-session heat and memory usage still require hardware. Each ordinary frame and each reflected frame can submit different amounts of geometry. The recorded ranges include the extra pass.

Both browsers loaded a real day-two v1 test save, rendered the day, propagated a simulation-day step, cycled camera views in both directions, handled portrait-to-landscape resizing and returned to the original 3D colony. The serialized save matched byte-for-byte across actual pagehide. No uncaught errors, console errors or failed HTTP responses in those runs. Forced loss of WebGL and a missing WebGL 2 context both offered the working baseline link in Chromium.

The first capture exposed a cropped wide-frame tower and overly smooth foliage. The next passes reframed the skyline, added painted surfaces, shaped foliage, introduced grouped flowers and connected the bridge approaches. Shadow caching, adaptive reflection cadence and instanced residents were exercised in the final build. The public Pages URL then returned HTTP 200, matched the exported HTML blob, switched cameras, and returned to live v0.9.3 in Chromium. The public check observed 21 successful resource responses and zero console errors.

[Before / after](https://github.com/pzk8djs77c-rgb/live-world-engine/blob/92c4e38db81f3a1c44e1e93d9c8c9fa002c3ab2b/evidence/master-001/comparison.jpg) • [full browser results](https://github.com/pzk8djs77c-rgb/live-world-engine/blob/92c4e38db81f3a1c44e1e93d9c8c9fa002c3ab2b/evidence/master-001/browser-results.json) • [public check](https://github.com/pzk8djs77c-rgb/live-world-engine/blob/92c4e38db81f3a1c44e1e93d9c8c9fa002c3ab2b/evidence/master-001/pages-check.json)

### Exact continuation and rollback

Continue rendering work from `master-001-stylized-foundation`, implementation `803a779`; the branch root runs the study with `?scene=mill`. The next decision is the owner's visual review on iPhone, covering the panorama, mill and bridge. Record device/model, orientation and Safari frame times before promoting the renderer or starting the full seasons milestone. A URL query of `?metrics=1` on the published preview emits a bubbling `lwe-frame` event after each rendered frame with timestamps, draw calls, triangle submissions and visible resident count. Routine simulation development can continue on main against v0.9.3.

`main/preview/master-001/` is a release snapshot. Export from the development branch with `python foundation/export_preview.py /path/to/main/preview/master-001`. For rollback, revert only the Pages release commit `563f52d` or remove that preview directory in a new commit. The root entry point, prior commits and saves remain available.

### Owner device footage — 2026-12-12

The owner supplied a 13.27-second iPhone portrait screen recording of the published Willow Ford preview, inspected as a sequence of frames in the ordinary chat. Day 83 is visible, the river, red-tiled buildings, mill and bridge render, camera angle changes and panorama/mill views switch. No obvious rendering corruption in sampled frames. This is a physical-phone visual smoke check, not a measured FPS/thermal/long-session test. Exact device model and browser frame timings are unverified. The footage is not an explicit owner sign-off.

Ordinary-chat review: the stylized storybook art direction is substantially closer to target; prioritize fuller foliage silhouettes, richer ground cover and village composition, recognizable residents and visible purposeful activity. Fixed summer district remains a visual prototype; do not confuse it with the fully dynamic colony. Preserve the current preview and baseline. Before spending further Work quota, use ordinary-chat code review and prepare a narrow renderer integration/quality task; avoid restarting MASTER-001. Full seasonal art is still a separate milestone.

### LWE-INTEGRATION-001 — live mode (ordinary chat)

Published optional read-only live colony preview: https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-001/?live=1&v=101 . Release code commit `9f74b975f08dadf3b01490ad9e11fa6d6d7d0b91`, development adapter commit `e1029baf3aa6cc8572a0519c6fdf036b1a0b9a5e` on `master-001-stylized-foundation`. Root v0.9.3 blob remains unchanged. Default summer art study is retained at the original preview URL. Live mode allocates up to 16 authored housing lots according to the actual simulated house count, displays up to 64 actual resident identities with age scaling and indoor visibility, adds local presentation navigation based on home, role and activity, shows actual resources/day/time/weather, and exposes pause/speed/day-step. Save suppression remains unchanged. No persistent changes to live colony saves. Fixed mill, tower, bridge, decorative crops, weather/lighting and summer scenery are not yet driven by economic state. Routes are a new visual approximation, not exact legacy coordinate paths; residents may hide on the original simulation's indoor signal before their new visual path ends. Ground/tree/footprint checks are partial, not full physics collision detection.

Verification: 80 home-to-role/night route cases, 2,023 navigable sampled route points, maximum 70 grid waypoints; JS syntax checks; mock instancing with 64 outside, 44 outside/20 inside, empty population and original 12-resident art study; root blob unchanged. GitHub publication verified, Pages deployment and physical browser rendering/FPS for this revision not independently verified. Intermediate tool call limit and syntax check errors were resolved before final index update. Next: review the actual live mode on iPhone, then integrate real farm count and improve the presentation geography/activities before full seasons. Do not spend Work quota on this step.

### INTEGRATION-002 — agricultural and working districts

Optional live preview v0.10.2: https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-001/?live=1&v=102 . Published code commit `594ae37d926d4d44a14df1fd86ae5d6373d0bc`, development `c03d1a1cb0eafed07c3a70ca461b0fed97fb9141`. Actual farm count (0–10) controls visual field groups; public resource levels control capped decorative crate/log stacks, not separate inventories. New agricultural terraces, builder yard and camera view; farmer and builder destination adapter; basic tool and arm movement while stationary at work; indoor visibility delayed until local route arrival. Old summer preview remains default. Economic logic, save suppression and root v0.9.3 untouched. Full farm growth/harvesting animation, actual storage building mechanics, full collision physics and seasonal rendering are not implemented. 176 route tests, 5,391 sampled farmer waypoints, 40 field corners, 13 mock geometry/instancing/state checks; 6 published modules verified byte-for-byte, root blob unchanged. Real browser/GPU/iPhone FPS and Pages deployment unverified for this revision. Next: iPhone visual review, then targeted MASTER-002 for four-season art when Work quota allows. No Work used for this implementation.

## MASTER-002 • Four Seasons Engine • 2026-12-13

Development branch `master-002-four-seasons` from main `99bbf17`, based on the published INTEGRATION-002 live adapter. New surface in `preview/master-002/`. Keep both existing entry points available. No writes in the seasonal preview.

Checkpoint 1 • v0.11.0-dev.1. Calendar with 90-day quarters, end-of-quarter blending, retargetable manual diagnostics, live day fraction, lighting, fog, terrain displacement, bank-first river ice and renderer counters. WebKit rendered the initial winter pass locally. Node checked 720 calendar samples, year boundaries, interruption and calendar return. Pending seasonal vegetation, architectural snow, particles, visual refinement, stress checks and release.

Checkpoint 2 • v0.11.0-dev.2 follows calendar commit `ee4ad4d`. Seasonal instance binding, orchard, blossom, leaf shedding, active farm colors and snow mantle geometry for roofs, bridge, supported boughs, ledges and ground. Local Playwright WebKit 26.5 rendered all four manual targets at 390 × 844 CSS px with live simulation and a single scene. Early captures show distinct seasons and ice. Winter needs warmer lamps, snowfall and smoother snow lips. Pending wind particles, atmospheric polish, performance and save checks, matched capture set and public URL.

Checkpoint 3 • v0.11.0-dev.3 follows vegetation commit `c5de04a`. One GPU pool of wind-driven petals, pollen, leaves and snow, instanced window and lantern halos, early mist, reflected water and an adaptive shadow/particle budget. Fixed bounds for seasonal meshes and lighter distant details. Local WebKit mobile rendering reached all four seasonal endpoints. Summer frame sample without a reflection refresh dropped from approximately 311k to 210k submitted triangles. Next check alternate cameras, repeated transitions, v1 persistence, WebGL errors and matched public captures before promotion.

Checkpoint 4 • v0.11.0-preview.1 follows weather commit `da56a46`. Roof snow spreads over individual tile panels before reaching full thickness. Added snow to the near conifer ridge and adjusted the residential and farm cameras for the first two houses and single plot. A curved painted horizon fixes a visible edge in the winter mill view. Removed the legacy write path from this preview, including for bookmarks with scene=legacy. The same simulation still loads v1 data.

Local WebKit validation on Linux covered 12 interpolated seasonal changes in one scene, interruption and return to auto. The last two cycles held 37 geometries, 9 textures and 31 shader programs at all endpoints in that run. Local copies crossed days 90, 180, 270 and 360 correctly. A fresh v0.9.3 test save retained the same SHA-256 after advancing three days, switching seasons and leaving the page. Next recheck captures and performance after the horizon change, then publish the new preview path and verify it on Pages.

### MASTER-002 release • v0.11.0-preview.1 • 2026-12-13

[Live four-season preview](https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-002/?v=110) • [Development branch](https://github.com/pzk8djs77c-rgb/live-world-engine/tree/master-002-four-seasons/preview/master-002) • [Screenshots and measurements](https://github.com/pzk8djs77c-rgb/live-world-engine/tree/master-002-four-seasons/evidence/master-002)

Development branch `master-002-four-seasons` from `99bbf17`. Engine `ee4ad4d`, geometry `c5de04a`, lighting and weather `da56a46`, final implementation `08d56583bca7516198c8f56999abc9966b623901`. Pages release `4d3b3ed36c8a45ab97ac6ddd578d52b06c42f06f` on main has the same source tree. Root v0.9.3 and the full `preview/master-001/` v0.10.2 tree are unchanged. GitHub Pages returned HTTP 200 and byte-identical HTML for all three entry points.

#### How the season system works

- The live adapter is on by default. It reads a v1 colony or creates a fresh in-memory one. All simulation changes stay in this tab. The seasonal preview cannot persist a save. Original route planning, resident logic and economic rules are retained. The renderer raises feet slightly on snowy ground.
- `foundation/seasons.js` takes the simulation day and fractional time. Four 90-day quarters wrap each 360 days. The last third of each quarter interpolates into the next. The top selector can target any season in 3.2 seconds or return to the calendar, including from an interrupted blend. A manual selection leaves the date intact. Direct diagnostics accept `?season=spring`, `summer`, `autumn` or `winter`. Add `&still=1` for a fixed camera and `&metrics=1` for bubbling `lwe-frame` samples.
- One Three.js scene. World-independent weights feed the art palette, terrain shader, moisture, haze, sun and ambient light, cached shadows, stable per-instance rest transforms, blossoms, leaf loss, field growth, ground displacement and roof mantle. One bounded particle batch and one window glow batch serve all seasons. Ice grows from the banks and retains open current. Reflection refresh and weather density adapt to rendering load. No new external assets or paid dependencies.

#### Verified results

- WebKit 26.5 and Chromium 138 rendered at 390 × 844 and rotated to 844 × 390 CSS pixels in Playwright on Linux. Sampled WebGL errors were zero and no browser errors were recorded. Public Chromium loaded the live preview, switched to winter and moved to the watermill with 25 successful resource responses. The published screenshot is in `published.jpg`.
- Four matched WebKit captures on the same paused colony share camera coordinates and simulation time. The comparison sheet only arranges those captures. Extra views show spring cottages, summer grain, autumn bridge and winter mill. See `frames.json`.
- Three consecutive manual cycles on a paused colony yielded 12 transitions with 35–48 intermediate frames per change. After warm-up every endpoint in cycles two and three held 37 geometries, 9 textures and 31 shader programs. Interrupted targets returned to the calendar. Short-run renderer counters do not measure heap size, battery or thermal stability.
- A fresh v0.9.3 isolated save (7,570 bytes) kept its SHA-256 after three day steps, a manual winter switch and page exit. The colony advanced from day 1 to 4, food from 80 to 112 and houses from 2 to 3 in memory. Disposable copies at days 76, 90, 180, 270 and 360 verified an intermediate blend and all four calendar boundaries.
- Software rendering only, adaptive pixel ratio 1 after warm-up. WebKit averaged 16.41 FPS in summer and 15.42 in winter across 45 samples each. Chromium SwiftShader averaged 2.72 and 3.93 FPS across 24 samples each. These short Linux measurements cannot establish performance on iPhone Safari.

#### Exact continuation and rollback

Continue from `08d5658` or the development branch tip in `preview/master-002/foundation/`. Profile the live URL on physical iPhone Safari in portrait and landscape with a populated colony, switching between river and district views for at least 10 minutes. Record frame times, memory, heating and any context loss before tuning pixel ratio, geometry or reflection intervals. Check transitions at days 76, 166, 256 and 346. Seasonal weather and crop changes are visual, with no change to simulation yields. Daytime illumination is art-directed, with a morning mist cycle. The existing adapter limits of 16 housing lots, 10 fields and 64 visible residents remain. Keep both prior versions accessible. To roll back the seasonal preview remove just `preview/master-002/` in a new commit and update this status. No save migration is needed.


### Owner iPhone review — 2026-12-13

Owner reports the four-season preview looks promising and development should continue, but it lags and the world is too small for viewing. Supplied 27.5-second portrait iPhone screen recording: sampled frames show summer, autumn, spring and winter in the same panorama, changing foliage, light, snow coverage and river ice; no obvious corruption in sampled frames. Screen recording is 30 fps encoded, not a measured renderer FPS or thermal trace. No formal performance sign-off.

Proposed next milestone (ordinary chat first): PERF-001 — mobile renderer instrumentation and optimization, with real device measurement and adaptive quality; preserve artistic identity, save suppression and existing releases. Then WORLD-001 — expand navigable landscape and camera range with chunked/LOD rendering, culling and bounded simulation presentation. Establish a mobile frame-time budget before adding dense geometry. Further season art refinements follow. No new code or benchmark claimed in this review.


### PERF-001 — mobile adaptive quality candidate (2026-12-13)

Branch `perf-001-mobile`, implementation `893307ec633510720518f4bb5b174bd3f95a8a17`. Additive experimental Pages entry (code commit `1d19d6b2ddab491a3ca2150bf5d4bedc35838839`): https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-002/perf-001.html?metrics=1&v=111 . Original MASTER-002 index and valley.js blobs remain identical; candidate has independent entry, renderer, weather and governor modules. No modification to simulation or save path. Coarse-pointer devices start at DPR cap 1, use non-MSAA context unless high quality requested. Four adaptive tiers with cap 0.65/0.8/1/1.5, reflection interval 2200/1600/950/420 ms, particle fractions .28/.45/.68/1. Governor measures rendered frame intervals in one-second windows; two bad windows after warmup downgrade, twelve good windows upgrade. Reset measurements on visibility change. HUD with `metrics=1` reports recent FPS, P90 gap, DPR, draw calls and triangles. `quality=min|low|balanced|high` locks tier for comparisons. Target 30 FPS, not achieved or verified yet. Seven synthetic governor checks passed, committed governor slow-frame regression passed, candidate module function-body syntax parsed after stripping module declarations and substituting import.meta.url. Seven published paths read back; original HTML and renderer hashes checked. No actual browser/GPU test or physical iPhone FPS yet; Pages HTTP deployment not independently verified. Next: user opens candidate, records HUD on panorama and mill including winter and summer, compare tiers and tune; then geometry LOD/culling and larger world. Do not treat reduced rendering load as measured speedup.


### PERF-002 — clarity-first revision (2026-12-13)

Owner rejected PERF-001 image quality as pixelated. Inspected 29.73-second physical iPhone recording: sampled HUD readings 27.7–30.0 FPS, DPR 1.00, Balanced, around 122–129 draws and 240–266k triangles. These are displayed short-run readings, not an independent FPS benchmark. Previous candidate requested no MSAA on coarse-pointer devices. New additive entry https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-002/perf-002.html?metrics=1&v=112 . Commit f51782d2d7c8d1b861061312cc6eb21aecb16ec6. Requests MSAA for all tiers; mobile starts at 1.5 DPR cap, tier caps 1.5/1.5/1.75/2, subject to native DPR and 2.4M pixel budget. Reflection, particles and seasonal shadow refresh adapt before resolution drops below 1.5 on typical phone viewport; HUD shows actual AA context flag. No changes to geometry or simulation, previous entry preserved. Five synthetic/config checks and four module-body parse checks passed; new HTML read back and baseline hash verified. Actual Pages deployment, GPU rendering, visual clarity and iPhone frame times not yet verified. Next: compare physical phone clarity and FPS, prioritize geometry LOD/culling and scene batching instead of low-resolution rendering. Do not claim performance gain without measurement.


### PERF-002 physical iPhone review — 2026-12-13

Owner reports improved image quality. Inspected sampled frames across 48.27-second screen recording: day 83, 29 residents, 8 houses, 4 fields; HUD Clear, DPR 1.50, AA on. Typical sampled FPS 27–30, lowest observed 24.2, P90 typically 34–47 ms. Four seasonal appearances visible, including winter snow and ice; candidate Pages entry successfully opens on owner device and baseline colony/region map remains accessible. These are short on-screen samples, not controlled benchmark or long-session thermal test. Retain PERF-002 as working visual baseline; do not reduce clarity to PERF-001 levels. Next proposed WORLD-001A: free camera (pan, pinch zoom, wider overview, bounded orbit), followed by spatial chunk/LOD geometry budget and larger terrain linked to existing region data (Colony, Northern Forest, River Valley, Stone Country). Preserve previous release and save semantics. No new code or world expansion claimed in this review.


### WORLD-001A — bounded free camera (2026-12-13)

Additive candidate v0.12.0-dev.1: https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-002/world-001.html?metrics=1&v=120 . Publication commit 1291845eba81a52813fc79fa0b58ffa201fbbcc8. Isolated entry, camera controller and valley renderer modules based on PERF-002; same quality governor, seasonal effects and simulation read-only adapter. One finger orbit or selectable pan; two fingers pan/pinch; wheel zoom; top overview and reset controls. Bounded target x [-30,24], z [-29,13], orbit radius [7,48], pitch [.16,1.24] radians, camera height clamped above sampled ground, not full building/tree collision. Existing terrain remains finite, its edges or skyline seams may become visible at wider or rotated angles. No terrain expansion or LOD yet. Eight synthetic camera checks passed (orbit, pinch, pointer transition, pan, cancellation, bounds, reset, third pointer); two integration module-body syntax parses passed; published HTML read back. Physical gestures, visual appearance, GPU/FPS and Pages deployment not verified. Next owner review, then WORLD-001B spatial terrain extension/chunk LOD; preserve clarity and old releases.


### WORLD-001A.2 — touch-first camera (2026-12-13)

Owner found WORLD-001A movement inconvenient. Physical 35.63-second recording confirms previous Pages candidate opens and changes views; sampled frames show mode switching and accidental selection of interface text. New additive entry https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-002/world-002.html?metrics=1&v=122 . Publication commit ba25c35b1c7f5c149e01888c2af89eadd555d9ee. One finger pans, two fingers pinch/twist/pan, no mode toggle; tilt cycles three angles; home returns to settlement. Corrected vertical drag direction, pitch-adjusted ground-plane sensitivity approximation, bounded offsets without edge dead zones, faster manual camera response, suppress text selection and canvas context menu. Eleven synthetic gesture/bounds checks passed, two integration module-body syntax checks passed, HTML readback matched. Same PERF-002 rendering, prior entry points and read-only simulation preserved. Actual browser gestures, publication HTTP availability, visual comfort and FPS not independently verified. Existing terrain remains finite; world expansion pending. Next owner device review then chunked/LOD terrain expansion.


### WORLD-001B — expanded landscape foundation (2026-12-13)

Owner explicitly accepted WORLD-001A.2 touch controls. Retain them. New additive v0.13.0-dev.1 candidate https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-002/world-003.html?metrics=1&v=130 . Publication commit d4eec1d63fb0fcb2d88e178e8c18887e69cf4716. Existing terrain mesh (112 x 75 parametric units) unchanged; outer grid extends to 232 x 195 units, area ratio 5.3857, 48 tiles, 15,264 outer cells / 30,528 terrain triangles before frustum culling. Core edge attributes copied exactly into outer geometry; color and snow depth blend near edge. Water extends along same river to new north/south limits. Deterministic decorative outer woodland with near three-crown/trunk representation, far single crown, distance cutoff and hysteresis; seasonal tint, shared material, terrain seasonal shader. Outer forest does not have individual snow mantles or deciduous leaf loss. No outer shadow casting. Camera bounds expanded and radius to 72, northern forest and southern valley views, existing gestures and AA/DPR settings retained; sky shifts outside central area to keep surrounding cylinder around the observer. Existing terrain always allocated, frustum culling by tile; not a streaming or infinite world. No new simulated settlement or economic activity, no change to simulation or save semantics. Five grid/LOD synthetic checks and two camera bounds/reset checks passed; five new renderer/module bodies parsed (module imports stripped for syntax check). Eight files read back including previous renderer unchanged. No real GPU/render test, public Pages HTTP verification, measured FPS or visual seam verification. Next physical-device review of new areas/overview, then dedicated Work artistic landscape milestone if needed, with actual browser verification and regional simulation integration. Do not equate terrain area increase with number of simulated entities.


### WORLD-001B startup hotfix — 2026-12-13

Owner screenshot confirmed v130 HTML loads but renderer startup falls back. Identified malformed static import in world-003-valley.js (missing closing quote); prior module-body-only syntax check had stripped the defective line. Fixed commit 46d97fd44f28f287a8da13898f1d891244b1a7ea. Strict import-line validation plus function-body parse passed for corrected renderer; entry body parsed; versioned dynamic imports and metrics-mode error detail added in cd32a979 and e481f7d. Readback verified all three changed files. Candidate URL https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-002/world-003.html?metrics=1&v=131 . Actual browser/GPU startup and Pages deployment not verified. Attempted broader dependency check exceeded connector per-script call limit; no full module graph validation claimed. Previous working v122 remains unchanged. Next verify launch and outer landscape on owner device.


### WORLD-001B blocked — Work handoff (2026-12-13)

Owner confirmed v0.12.2/world-002.html works and accepted its touch controls. Repeated iPhone screenshots of v131 still show generic panorama fallback without the added diagnostic message. The hotfix is present in main, but old Pages/CDN assets or further startup errors are not distinguished. Public HTTP checks unavailable in ordinary chat (DNS/access failures). Do not ask owner to repeatedly reload v131. Last accepted baseline v122; expanded candidate v130/v131 unaccepted. Next Work task: compare deployed HTML and module bytes with main, validate full unmodified JS module syntax/import graph, reproduce startup in actual browser with console/network evidence, repair and verify public release with visible build identifier, then (only if verified) proceed with a narrowly scoped artistic landscape pass on a separate branch. Preserve all earlier releases, touch controls, AA and clarity floor, save suppression and existing simulation. No new code or successful deployment claimed by this handoff.

### MASTER-003A • Recovery checkpoint 1 • 2026-12-13

Branch `master-003a-recovery` from `54c7a65`. Reproduced the generic startup fallback in real WebKit 26.5 from the unmodified Git archive of v130 (`d4eec1d`). All five responses succeeded, then a SyntaxError (Unexpected EOF) prevented the first frame. The missing quote in the terrain import was fixed at `46d97fd`. Fresh GitHub Pages v131 with metrics reached the expanded world in both Chromium and WebKit on Linux, 30 responses, no rejected requests or console errors. v122 also rendered in Chromium with 28 responses. Published resources matched the checkout. The previous iPhone failure on v131 could not be reproduced with a fresh session. The old generic message is consistent with old code, but device cache status remains unknown. Evidence in `evidence/master-003a/` on the recovery branch. Next isolate the release from prior entry and renderer URLs, check the full import graph, add a visible build stamp and inspect actual near and far rendering.

### MASTER-003A • Recovery checkpoint 2 • 2026-12-13

Recovery candidate v0.13.2, build 132 follows diagnostic commit `8b8a000`. New entry `preview/master-002/world-004.html` and content-addressed application bundle. The old world-003 entry and renderer URLs are no longer part of the launch path. Build stamp is in HTML, independent of successful rendering. A failed module load displays a retry link and a direct way back to v122. No changes to the earlier URLs, touch algorithm, graphics governor, simulation or persistence. Rebuild with Node and esbuild 0.25.12 on PATH using `python3 tools/build-world-004.py`. Use `--check` to validate the 22 unmodified source modules, inline scripts, linked bundle and reproducibility. The site itself has no new runtime dependencies.

Local WebKit loaded 11 resources successfully and rendered all seasons, settlement, northern forest, southern valley, overview and landscape orientation with AA and DPR 1.5. Chromium emulated one-finger pan, two-finger pinch and twist, tilt, overview and return. A fresh v0.9.3 test save retained its digest across day advancement and navigation. Next verify actual public bytes, launch and frame samples on Pages. Owner-device validation is pending.

### MASTER-003A • Recovery checkpoint 3 • 2026-12-13

Code commit `405a11f` on the recovery branch, additive Pages commit `52a16ef` on main. Deployment returned the expected build 132 HTML after two initial 404 responses. Reproducible seam test `node evidence/master-003a/check-seams.mjs` on the recovery branch verified all 540 core boundary vertices and 1,260 repeated tile vertices across 48 tiles, including normals, color, UVs and snow. Local fault injection blocked the application module and verified the independent build label, explicit error, and working v122 link. Local results and screenshots are under `evidence/master-003a`. Public end-to-end rendering check follows.

### MASTER-003A • Pages verified • 2026-12-13

[Open build 132](https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-002/world-004.html?v=132) • [With diagnostics](https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-002/world-004.html?metrics=1&v=132) • [Previous accepted v122](https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-002/world-002.html?v=122) • [Browser screenshots, network, frame and gesture results](https://github.com/pzk8djs77c-rgb/live-world-engine/tree/master-003a-recovery/evidence/master-003a)

Status: v0.13.2 is a verified browser recovery candidate. Physical iPhone acceptance is pending. The recovery branch `master-003a-recovery` starts at `54c7a65`. Diagnosis `8b8a000`, build `405a11f`, local tests `ab76833`, Pages release on main `52a16efd9ec7e61b18fb3fed4aff1ef37fbb1709`. All previous release paths are retained. The stable simulation, touch camera, quality tiers and four-season logic are unchanged.

The old generic fallback was reproduced from v130. Clean public v131 also ran on both Linux engines. The exact cause on the owner's phone remains unproven. Build 132 uses a separate HTML URL and one immutable application filename containing the SHA-256 prefix, with Three.js shared locally. The previous application module URLs are absent from its network path. The build identifier is rendered by the HTML shell, even in a deliberate interrupted-download test. Updating the source requires rebuilding the artifact. Never edit the generated bundle directly.

**Public validation.** Chromium 138 opened the normal URL and navigated to overview and the southern valley. WebKit 26.5 opened the metrics URL, rendered the settlement and expanded terrain across all four seasons, and returned to winter at the mill. Both fresh clients loaded 11 of 11 expected responses, HTTP 200, byte-identical to checkout. No console errors, failed requests or sampled WebGL errors. The pre-recovery application used 30 resources. Both reported antialiasing and a 585 × 1266 drawing buffer at 390 × 844 CSS pixels, DPR cap 1.5. Local orientation change to 844 × 390 passed. See `pages-webkit.json`, `pages-chromium.json` and `touch-save.json`. All captures are live browser screenshots. The intentional module-blocking run is labeled separately as `interrupted.json`.

**Measured frame rates.** Short public WebKit samples on Linux, software GL, after each camera/season change. The HUD uses its own one-second sampling window. No inference about iPhone frame rate or thermal behavior.

| View and season | Frames | FPS | P90 gap (ms) | Draw calls |
|---|---:|---:|---:|---:|
| Панорама / spring | 32 | 11.63 | 92 | 73–141 |
| С высоты птичьего полёта / summer | 24 | 10.05 | 162 | 72–138 |
| Южная долина / summer | 22 | 11.55 | 101 | 85–177 |
| Северный лес / autumn | 22 | 27.13 | 52 | 17–31 |
| Панорама / winter | 24 | 11.27 | 108 | 82–162 |

**Visual review and continuation.** No gaps observed on inspected routes. The outer woodland has sparse, faceted crowns, no individual snow caps or ground shadows, and the autumn haze mutes the northern view. The outer height field remains finite. Far edges and arbitrary camera positions were not exhaustively tested. These are visual limits of WORLD-001B. The expansion adds terrain only. Existing village residents and economy still use the read-only preview adapter. The local browser test compared a v0.9.3 test save before and after a day step and page exit with identical SHA-256.

Next verify the visible 132 stamp on physical Safari with the owner's populated save. Compare the settlement, overhead, north and south presets while panning and pinching. Profile the reflection refresh spikes before any optional outer woodland art pass. Preserve the accepted camera and AA/DPR settings. If performance allows, target clustered seasonal foliage, local grounding and smoother LOD changes on a separate branch. No landscape restyling was performed during recovery. Rollback is immediate via v122. To retire 132, remove only the release files added by `52a16ef` and update this status.


### MASTER-003A — physical iPhone launch review (2026-12-13)

Owner supplied a 51.97-second screen recording of public v0.13.2/build 132. Visible build label confirms recovered entry. Sampled frames show settlement, overhead view, camera movement, manual winter/autumn/summer/spring and day 83–85. Sampled HUD readings approximately 26–30 FPS, DPR 1.50, AA on; no obvious rendering failure in inspected frames. This is a short visual smoke test, not a controlled benchmark; north/south presets, full outer perimeter, long-session thermal and memory behavior not demonstrated. Recovery startup accepted as working; retain build 132 as current working candidate and v122 rollback. Next proposed MASTER-003B: narrow artistic outer landscape milestone, prioritize cohesive hills, woodland clusters, seasonal vegetation, river banks, routes and readable landmarks, maintain camera and clarity, profile reflection spikes, and cap geometry/draw cost. New outer landscape is not new simulated settlements/economy. Separate branch, real browser screenshots and public validation before promoting. No new code or benchmark claimed in this review.

### MASTER-003B • Landscape and World Art • 2026-12-13

Development branch `master-003b-landscape` from `15ad2a3`. Build 140 (v0.14.0) is an isolated candidate at `preview/master-002/world-005.html`. Build 132 stays available. First checkpoint includes tiled relief, lake, tributary, trails, three reserved clearings, spatially batched seasonal woodland, rock gate, arched crossing and selective water reflections. No changes to camera input, simulation or persistence. Build via `tools/build-world-005.py`. Local Linux WebKit rendered the first seven summer views. The 132 comparison in `evidence/master-003b/132.json` measured 84–176 draws facing south, with 92 additional offscreen draws on refresh frames. Next refine shores and woodland, compare identical mobile views, check seams and seasons, then publish and verify from Pages. No physical 140 result yet.

Second landscape checkpoint. Added a sheltered island, landing, skiff, reed beds, lily pads, wildflowers, seasonal shrubs, terrain-following rock and tree placement, a separate lake reflection mask, and tighter culling. Verified summer landscape and autumn portrait in WebKit. `node evidence/master-003b/check-geometry.mjs` checked 5,324 shared vertex records, including the 540 distinct core edge vertices. No interior open edges found. Maximum sampled triangle height error below 0.000012, all three 8×8 candidate footprints level. The first implementation commit was `aebd116`. Final framing, timing and live Pages checks remain.

Release candidate v0.14.0 · 140. Previous checkpoint `844e024`. Kept the original input handlers and simulation code. Main-pass instance compaction uses 8-unit cells and preserves the full shadow pass. Oblique town and lake views have separate reflection visibility masks in one reused 384² target. Steep views use the painted water shader. A low-angle SE corner inspection revealed a near slope obscuring the view. Moved the outer ridge back and added terrain clearance at the render stage. The input state and pitch/zoom limits remain unchanged. The reproducible bundle is `world-005-ba9f01f83306.js` (24 linked JS modules). The launch target is `preview/master-002/world-005.html?v=140`. Public verification pending. Use `?view=lake&season=spring&still=1&v=140` to open the island and dock or `?metrics=1&v=140` for telemetry.


### MASTER-003B — physical iPhone launch and navigation blocker (2026-12-13)

Owner's 13.27-second screen recording shows v0.14.0 build 140 rendering the spring overhead settlement/river view on physical iPhone. The embedded ChatGPT browser sheet repeatedly moves vertically, exposing the underlying chat, while the owner attempts navigation. This confirms launch on this device but not acceptance of controls or landscape. Native sheet gesture interception is the leading hypothesis, not a proven renderer regression. First isolate by opening the same release directly in Safari, outside the ChatGPT sheet; if navigation remains poor there, diagnose touch handlers and viewport/overscroll before changing the approved camera algorithm. Preserve build 132 and 140. No FPS measurement, full visual acceptance, code changes or independent public network verification in this review.


### MASTER-003B — standalone Safari review (2026-12-13)

Owner supplied 21.33-second physical iPhone recording in standalone Safari. Visible v0.14.0 / 140 stamp, spring scene, days 1–2. Sampled views show overhead settlement, wooded landscape, lake island and landing, skiff, mountains and close mill view. Camera viewpoint changes substantially without the embedded ChatGPT sheet collapsing in inspected frames. This supports standalone Safari as workaround for the prior sheet interception; owner has not explicitly approved navigation yet. No telemetry HUD: FPS, thermal behavior, all seasons and long session stability remain unverified. Day 1 suggests a fresh preview state, not evidence that the earlier colony save was deleted; browser storage isolation is possible. Keep build 140 as working visual candidate, build 132 rollback. Next proposed ordinary-chat milestone: inspect and extend existing regional simulation with independent neighboring settlements, identities and trade/migration links, preserving save compatibility and preview read-only policy; visual integration separately. Do not edit the generated bundle directly. No code change in this review.


### WORLD LIFE-001 — named regional population (2026-12-13)

Development branch `world-life-001`, model commit `91b50fc`, integration commit `e931e72`. Additive main release commits `4d6f0bc`, `595dfc7`. Candidate v0.15.0/build 150: https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-002/world-life-001.html?metrics=1&v=150 . Retains the exact Build 140 rendering bundle and camera; baseline HTML blob verified unchanged. Adds a regional roster to existing region version 1 in memory: initial 52 named individuals on a fresh world, stable IDs, deterministic ages and specialty-based professions, bounded event histories and death archive. Daily canonical regionDay remains responsible for production, diplomacy, trade and demographic counts; roster reconciles growth as births and losses as famine deaths. Bounded voluntary adult migration between neighboring regions (not colony) every 14 days at most, requires food differential, available territory-derived capacity and non-hostile relations, conserves total population and stocks. Ages follow existing 365-game-day year. Individual professions are descriptive and not yet the source of production; no family links, physical journeys, 3D neighbors or independent settlement buildings yet. New 'Соседние общины' expandable panel within existing 'Поселение' panel shows three rosters, stats and personal histories. Preview remains read-only: reload reconstructs from the existing save and does not persist new lives. Actual JS tests: 11 lifecycle/invariant checks including 999 synthetic daily transitions, then 1000 days using extracted canonical regional functions and stubbed local colony inputs (final populations 56/62/45, births 111, trades 428, deaths/migrations zero in that run; famine/migration separately exercised). Three complete inline scripts parsed. Main HTML and module read back. No live browser, public Pages HTTP or iPhone checks yet. Next owner launch in standalone Safari, open settlement/neighbors panel and day-step; then households, individual production and physical inter-settlement routes, respecting renderer source/bundle workflow. Build 140 remains rollback. No Work used.
