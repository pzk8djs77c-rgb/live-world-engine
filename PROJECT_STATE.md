# LIVE WORLD ENGINE — shared project state

Updated: 2026-12-31

**MASTER-021C** · master-021c-world-continuity · [Checkpoints](#master-021c--p0--baseline) · [Rollback](https://github.com/pzk8djs77c-rgb/live-world-engine/tree/backup-021c-before-continuity)

**MASTER-021B** · [Full world](https://master-021b-living-castle.live-world-engine.pages.dev/preview/master-002/hearth-256?view=world-home&world019=1&society019=1&creatures019=1&creatureart019=1&lair021=1&castle021=1) · [Castle and lair gallery](https://master-021b-living-castle.live-world-engine.pages.dev/evidence/master-021b/) · [Verification and rollback](MASTER_021B_HANDOFF.md)

## Archived previews · 2026-12-17

**Historical preview** · [MASTER-013A · Дом ведьмы · 250](https://master-013a-golden.live-world-engine.pages.dev/preview/master-002/hearth-250?view=witch&season=summer&start=trade&v=250) · [Ночь](https://master-013a-golden.live-world-engine.pages.dev/preview/master-002/hearth-250?view=witch&season=summer&start=night&v=250) · [Сравнение и видео](https://master-013a-golden.live-world-engine.pages.dev/evidence/master-013a/) · [Замеры](evidence/master-013a/README.md) · master-013a-golden. Runtime d561d6f. One slice only. [Conditional owner review](MASTER_013A_OWNER_REVIEW.md). Confirm D/E on device, spatial layout and scale before acceptance. Keep 249 frozen.

**Previous preview** · [MASTER-012.2 · Дом ведьмы · 242](https://master-012-premium.live-world-engine.pages.dev/preview/master-002/hearth-242?view=witch&season=summer&start=trade&v=242.2) · [Ночь](https://master-012-premium.live-world-engine.pages.dev/preview/master-002/hearth-242?view=witch&season=summer&start=night&v=242.2) · [Кадры, движение и звук](https://master-012-premium.live-world-engine.pages.dev/evidence/master-012-2/) · [Тесты](evidence/master-012-2/README.md) · master-012-premium. One local pilot only. Sustained iPhone frame rate pending.

**Previous NPC pilot** · [MASTER-010 build 220, Северный лес](https://master-010-villagers.live-world-engine.pages.dev/preview/master-002/hearth-220.html?view=hearth&start=morning&v=220) · branch master-010-villagers. See the last section for scope and verification. Previous device milestones follow.

Latest graphics preview and physical iPhone visual smoke-check • [MASTER-004A v0.16.1, build 161](https://live-world-engine.pages.dev/preview/master-002/north-161.html?view=forest-village&metrics=1&v=161). Cloudflare Pages is the primary preview host; GitHub remains the canonical repository. [Build 152](https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-002/world-life-003.html?v=152) remains a historical device-confirmed rollback (current GitHub Pages availability not verified). Next: MASTER-005 — World Visual Overhaul (see final section).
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


### WORLD LIFE-002 — households and individual production (2026-12-13)

Branch `world-life-002`: model `ccc4aaf`, integration `4152295`. Additive main release commits `a101491`, `05d8cd0`. Candidate v0.15.1/build 151: https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-002/world-life-002.html?metrics=1&v=151 . Build 140 HTML verified unchanged; renderer bundle and camera reused without modification. Fresh neighbor population starts with 52 founders in 26 modeled households. Adds reciprocal partners, parents for newly born children in partnered households, guardians, age-based work eligibility, bounded family histories, re-partnering of eligible adult singleton households, whole-household migration, and individual food/wood work contributions. Canonical regional production now uses actual adult role output, deterministic variability and original terrain caps; exact integer allocation reconciles with daily regional output, children produce zero. Existing regional growth, food needs, trade, diplomacy and territorial rules remain in force. Production is credited once to common regional stock, not separate private inventories; household pairings are simplified modeled relationships, not reconstructed historical genealogy. UI groups neighbor residents into households, exposes family links, work output and retains expanded rows. No 3D neighbor buildings/people, physical routes, persistent saves, or independent household markets yet. Ten model checks passed including 1000 synthetic transitions; separate 1000-day test of patched canonical region functions with stubbed local-colony inputs completed with 45 births, 17 deaths, 9 migrating people, 607 trades, final populations 14/45/21, no negative stocks or roster invariant errors. Three complete inline scripts parsed and model parsed. Main HTML and module read back. These are JS/model tests, not browser/GPU tests; builds 150 and 151 remain unverified on iPhone and public Pages HTTP not independently checked. Next verify build 151 on Safari (household and day-step panel), then prioritize visible neighboring settlements and movement before further invisible model complexity. Preserve build 140 rollback and read-only previews. Work not used.


### WORLD LIFE-003 — first visible neighboring villages (2026-12-13)

Branch `world-life-003`; village source `8d0dd6f` plus caching/mock validation `0a0f7ac`; renderer/entry `fd8e070`, `1af6dd9`; integration `5141d13`. Additive main release commits `9508c68`, `514294a`, `c4d0b03`, `cd77742`. Candidate v0.15.2/build 152: https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-002/world-life-003.html?metrics=1&v=152 . Uses original MASTER-003B source modules with an isolated village layer and new entry; generated Build 140 bundle is not edited. Build 140 HTML hash verified unchanged. This is a source-module preview, not a rebuilt content-addressed bundle: local container cannot resolve github.com and esbuild is unavailable; complete browser/module-graph and public Pages verification remain pending. Three MASTER-003B clearings mapped to Northern Forest (38,-62), River Valley (-26,54), Stone Country (81,-10). Up to four simplified house proxies per site (one per three households, capped); up to 16 actual named resident identities per nearby site, deterministic cross-lane presentation walking driven by day fraction, not true job routes. Winter roof cover, bounded site distance culling, cached daily roster projections, three camera presets and 'Деревни' selector. Initial model populations 16/22/14, house proxies 3/4/3. No new economic rules, persistence, real housing inventory, trade caravans, physical inter-settlement routes or full collision/visual art yet. Six pure layout/path checks (6464 path samples), four mock Three instance update checks and function-body syntax/import-line validation for renderer/entry, three complete inline script parses; four published files read back. No live browser, GPU, actual FPS or physical iPhone test. Next verify launch and visit each village in standalone Safari before adding caravans or architectural detail; if unavailable use build 140 rollback. Rebuild immutable bundle when tooling permits. Work not used.


### WORLD LIFE-003 — physical iPhone review (2026-12-13)

Owner supplied 27.33-second standalone Safari recording, visibly v0.15.2 build 152, spring/day 2. Sampled frames show all three villages (Northern Forest, Stone Country, River Valley), working village selector, transitions, simplified houses and resident proxies, and return toward central settlement. HUD samples roughly 27–30 FPS, DPR 1.5, AA on; no obvious rendering failures in inspected frames. This is a short visual smoke test, not long-session benchmark; winter, household UI, demographic changes and persistence not verified by this recording. Build 152 physical launch and village views confirmed, not explicit owner art acceptance. New villages visibly simpler than central settlement. Next proposed WORLD LIFE-004: connect actual existing interregional trade records to bounded visual caravan journeys, with route validation, no double-credit of resources, then improve architecture and working routines. Preserve prior releases and read-only previews. No code change in this review.


### WORLD LIFE-004 — trade-linked visual caravans (2026-12-13)

Development branch `world-life-004`; event ledger `a4b524a`, route and cart source `db5fa30`, renderer/entry `fb141be`, `2b2d256`, shell integration `ba27167`. Additive main release final commit `20d9374`. Candidate v0.15.3/build 153: https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-002/world-life-004.html?metrics=1&v=153 . Build 152 remains available and untouched. Adds bounded 48-event trade log written only after canonical exchange commits; no fictional historical events on loading legacy saves. Visual playback sends food in one direction on the trade day, wood back on the next day; the trade itself remains instantaneous in the canonical economy. Playback never changes inventories, trade amounts or household state. Routes connect central settlement and three neighbors via the existing stone bridge and dry terrain paths; portions are not painted roads, and full vegetation/building collision clearance is unverified. Sampled actual terrain and bridge profile for all 12 directed routes: 8252 samples, minimum non-bridge shore clearance 2.79 units, maximum sampled dry grade 0.449. Up to 3 nearest visible instanced handcarts, generic accompanying merchant proxies, two-day replay, panel status and 'К каравану' follow control. No horses, independently simulated travelers, actual cargo in transit, transport costs or persistent journey saves. Five event-log checks, route and replay checks, three complete inline script parses and renderer/entry function-body syntax/import-line validation passed. Integrated 1000-day test with stubbed central-colony inputs matched prior economic/region state byte-for-byte excluding the new ledger, 607 actual trades and 607 recorded events; first trade day 7 in that test, not guaranteed for every world. Five published files read back. No live browser/GPU or iPhone checks, actual visual quality/FPS and public Pages HTTP pending; source-module preview, no rebuilt bundle. Next verify launch and day-step to actual trade in standalone Safari, open settlement panel and follow caravan. Prioritize architecture and working routines after acceptance. Work not used.


### WORLD LIFE-005 — household-linked daily life (2026-12-13)

Branch `world-life-005`; resident routines `e6d9dd9`, renderer `fe26c14`, entry `53dde45`, shell `a1d4825`. Additive main release final commit `4b6a8ce`. Candidate v0.15.4/build 154: https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-002/world-life-005.html?metrics=1&v=154 . Build 153 HTML blob verified unchanged. Keeps canonical economy, caravan replay, read-only saves, camera and AA unchanged. Neighbor resident proxies now map household membership to displayed houses, go from exterior door approach via cross lanes to occupation-specific work stations, return via central meeting point, and disappear indoors at night. Children play rather than work. Simple procedural limb motion, tools, small work station props, nearby tracked resident activity counts and telemetry. This is schedule-based presentation of existing occupations, not new production accounting or autonomous social decisions. Fishers use a village fish-processing station, not actual fishing at water. House proxies remain shared, work props simplified, overlap among people and all terrain/vegetation collisions unverified. Six pure checks including 24,024 sampled poses within clearing and outside house wall rectangles, five mock instance checks, two renderer/entry function-body syntax/import-line checks and three complete inline script parses passed; four published files read back. No live browser, public Pages HTTP, GPU, actual FPS or iPhone checks. Build 153 also still unverified on device. Next verify Build 154 in standalone Safari, observe day/night cycles and caravan, then prioritize richer village architecture, credible profession-specific work and social behavior; preserve Build 152 as device-confirmed rollback. Work not used.


### WORLD ART-001A — Northern Forest architectural checkpoint (2026-12-13)

Owner reported Work quota restored; ordinary chat used for small recoverable checkpoint. Additive main commits `6df5242` village source, `8c83adf` renderer, `9beeb9c` entry, `7dfa3bc` HTML. Candidate v0.15.5/build 155: https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-002/world-art-001a.html?metrics=1&view=forest-village&v=155 . Northern Forest only: four cottage eave/rise variations, timber facade courses, corner trim, shutters, stone foundation accents and seasonal snow retained. Up to 152 additional box instances in one distance-culled mesh; other villages unchanged in intent. Five pure checks passed (silhouettes, instance budget, finite positive geometry, horizontal trim footprint, unchanged routine and household mapping); renderer/entry function-body syntax/import-line validation and three inline script parses passed. No live browser, GPU, actual FPS or device test, no public Pages HTTP verification. Build 154 unchanged; latest device-confirmed rollback remains 152. No new economy, save, camera or caravan rules. Next verify actual visual result and then improve other two villages, ideally use Work for substantial art and browser validation. Keep checkpoints small after request timeout. Work not used.


### MASTER-004A — open asset pilot handoff (2026-12-13)

Owner approved using restored Work quota for advanced visual engine and reuse of open assets. Start from candidate build 155 (not yet device verified); build 152 is the last device-confirmed rollback. First verify build 155 launch, then make an isolated small pilot in Northern Forest: one licensed stylized cottage asset family and one animated humanoid, with at most 16 nearby roster-linked residents. Candidate primary sources: Quaternius Medieval Village MegaKit Standard, Ultimate Animated Character Pack / Universal Animation Library; glTF Transform for offline optimization. Evaluate InstancedMesh2 only if compatible with vendored Three.js and measurably beneficial; defer navigation, Yuka, animals and vegetation to later milestones. Verify actual per-file licenses and redistribution terms before importing; prefer CC0, pin versions/URLs and record asset attribution and hashes. No paid services, runtime CDN, engine replacement, or changes to canonical economy, identity, saves, camera gestures or clarity. Work must save small commits, capture real browser evidence and comparative metrics, publish a separate build only after startup validation. No external assets imported or runtime performance claims at handoff.

### MASTER-004A • North visual pilot • 2026-12-13

Branch `master-004a-north` from `9d7d2dd`. Build 155 opened from GitHub Pages at the forest-village preset in Linux WebKit 26.5 and Chromium 138. Both reported ready, 585×1266 backing canvas in a 390×844 mobile viewport, AA on, 36 matching responses and no failed requests. Local WebKit software rendering with fixed summer camera sampled 28.50 and 29.78 FPS (36 and 32 frames). Raw captures and comparison harness are under `evidence/master-004a` on this branch. Device-confirmed rollback remains 152. Next integrate licensed Northern Forest assets, verify identity and seasonal rendering and publish a new page after validation.

Baseline commit `9cf789b`. Asset checkpoint on master-004a-north. Packed 11 CC0 models from the Quaternius Medieval Village, MegaKit Standard and Ultimate Modular Men packs. The local geometry totals 600,360 bytes across two GLBs. See foundation/north/SOURCES.md, input hashes and tools/north/pack.mjs. InstancedMesh2 0.3.16 CPU construction passed with vendored r179 and matching SortUtils. Retain native instancing pending measured benefit. Next render the village and drive the reduced Farmer rig from existing routines.

Asset checkpoint `b09adac`. Northern architecture rendered locally in WebKit. See architecture-only.jpg (actors disabled for this inspection), including the differentiated half-timber façades, workshop, dormers, courtyard, local props and vertex-painted roofs. Next integrate actor rig and align footsteps with actual new door locations. No new public entry at this intermediate stage.

Architecture checkpoint `476fc26`. First integrated local 160 run showed 16 distinct roster-linked walkers on the square in WebKit. All share one skinned instance draw (15 joint matrices per palette, two influences per vertex, 16 palettes). Existing residentRoutine still chooses home, walk, work, play and social time slots. Lane and job offsets are visual only. New square and craft views use the original camera controller. Build with `python tools/build-north-160.py`. Next inspect winter and workstation visibility, measure and verify the live branch candidate, then publish. This remains a development build.

Release candidate v0.16.0 • 160. Integration checkpoint `073a96f`. Refined work sites and camera sight lines, added chimney plumes, amber window light and a second 343-triangle character LOD (1,282 up close). The GLBs now total 609,856 bytes. One compact rig draw handles at most 16 nearby northern residents, updating at full, 15 or 8 simulation Hz by distance. The workshop and square are new presets. Camera gestures remain unchanged. The other villages and the distant fallback use the prior renderer.

The branch contains matched 60-frame Linux WebKit 26.5 runs with 16 workers in summer, fixed forest-village view, 390×844, DPR 1.50, AA on. Build 155 measured 29.09 FPS, P90 38 ms and 40 draws. Build 160 measured 23.81 FPS, P90 46 ms and 46 draws, 78,597–78,645 triangles versus 93,609–93,669 before character LOD. These are short software-rendered samples. Target 30 FPS on iPhone remains unconfirmed. Both local networks matched (36 and 43 responses). 32,032 schedule samples checked against the existing phase function, including a child test case, with identity, household and immutability checks. Simulation and gesture source comparisons passed. Separate release at preview/master-002/north-160.html. See public checks below.

### MASTER-004A • Published build 160 • 2026-12-13

[Open Northern Forest](https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-002/north-160.html?view=forest-village&v=160) · [Square](https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-002/north-160.html?view=square&still=1&season=spring&v=160) · [Workshop](https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-002/north-160.html?view=craft&v=160) · [Asset versions and licensing](preview/master-002/foundation/north/SOURCES.md) · [Screenshots, logs and reproduction](https://github.com/pzk8djs77c-rgb/live-world-engine/tree/master-004a-north/evidence/master-004a)

- Release candidate commit `9e97ad8` on `master-004a-north`. Published via additive main commit `b62a83c`. Both 152 and 155 HTML and the two new GLBs returned HTTP 200 on Pages with matching content. Earlier builds were left in place.
- Public WebKit 26.5 direct launch and schedule run, WebKit season run and Chromium 138 touch run each returned 43/43 HTTP 200 responses identical to the checkout. No console errors, failed requests or WebGL errors observed. Mobile layout 390×844, 585×1266 backing canvas, antialiasing on. Drag, pinch, rotation and return exercised with emulated touch. All four seasons and automatic mode settled on the same square view. Checked workshop, forest, river and stone presets.
- Observed 16 northern residents walking, working, resting and then indoors. The existing trade system produced a visible caravan on day 7 in this run. Following caravan 1 and returning to panorama worked. Clean Pages run left the colony save absent. Separate local WebKit test stepped from day 1 to 2 with a disposable 7,570-byte v0.9.3 save. SHA-256 stayed identical through exit.
- Scope limited to Northern Forest. Clothing variations share one adapted Farmer skeleton and procedural gestures. No third-party motion clips. People can still intersect in the square. The matched software-rendered frame rate regressed from 29.09 to 23.81 FPS. No device or sustained thermal measurements for 160.
- Resume with [device metrics](https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-002/north-160.html?view=forest-village&metrics=1&v=160) on physical iPhone Safari. Compare the working shift in forest and close-up presets against 155 over a sustained session, check thermal stability, memory, camera and worst frame times. Profile the six additional draws and skinned vertex cost before expanding to other regions. Keep AA and resolution, stagger crowded crossings at the presentation layer only. Rollback by URL to 152.


### MASTER-004A — iPhone import hotfix (2026-12-13)

Physical Safari screenshot of Build 160 with diagnostics shows `Importing binding name 'library' is not found.` The shell launches but 3D startup fails. Current repository `north/assets.js` exports `library` correctly; stale or mismatched module response is plausible, not proven. Isolated v0.16.1/build 161 removes the named module dependency by incorporating the unchanged loader body into `north/pilot-161.js`, with new valley/entry/HTML filenames and always-on startup error detail. Original GLBs, actor/architecture code, simulation, controls and read-only saves retained. Main commits `0501fc1`, `ff4c380`, `ab347e2`, `7aa92bb`. Function-body syntax checks for three modules and three inline scripts passed; local loader binding and main HTML/pilot readback verified. No browser/GPU/public HTTP or physical device verification of 161 yet. Retry https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-002/north-161.html?view=forest-village&metrics=1&v=161 . Preserve Build 160 and device-confirmed rollback 152. Work not used.


### Build 161 • Cloudflare deployment and physical device checkpoint (2026-12-14)

GitHub Pages workflow #127 (`49151762454`, commit `57d2091`) built successfully but deployment timed out; its retry remained queued and the owner could not cancel it in the app or web UI. Exact service-side cause unconfirmed. Owner connected Cloudflare Workers and Pages to the selected `live-world-engine` repository and created a Pages project with production branch `main`, framework None, instructed build command `exit 0`, output `.`. Dashboard reported successful deployment at `live-world-engine.pages.dev`. Keep both hosts; do not delete GitHub Pages. New automatic deployments from main are configured through the Git integration; subsequent deployment success still needs verification. Browser local storage is origin-specific; existing GitHub Pages saves are not automatically transferred.

Owner footage `ScreenRecording_12-14-2026 00-02-17_1.mp4` (~60 seconds) visibly shows Cloudflare domain and v0.16.1/161, live 3D rendering, village/camera selection, Northern Forest square and workshop with residents, day 2 to 3, spring and winter. Sampled HUD readings 10.3–29.9 FPS, mostly 24.6–29.9; P90 34–187 ms, DPR 1.50, AA on; winter sample 26.0 FPS / 257k triangles. These are displayed snapshots, not a continuous benchmark or proof of thermal/save stability. Startup import failure not observed in the recording. Build 161 is accepted as a working visual checkpoint, not a final art-quality sign-off. Stone Edge primitive houses, vacant terrain, repetitive trees, uneven architectural quality and intrusive UI remain visible weaknesses. No code change in this checkpoint.

## MASTER-005 — World Visual Overhaul • owner approved next direction

Create a cohesive, substantially more beautiful stylized medieval world, not a series of minor prop tweaks. Preserve the simulation, canonical save schema, read-only preview behavior, Build 161 entry and earlier versions. Develop in an isolated branch from current main, with an additive candidate launch path. Use Work/high reasoning for the demanding art and rendering integration; do not spend Work on routine publishing. Study The Wandering House as a visual/technical reference, not a mandate to clone its assets/code; verify licenses first. Use existing CC0 resources and original geometry/materials; no paid services or runtime CDN. Retain all three settlement identities, connected geography, four seasons, existing camera gestures and mobile readability. Prioritize a complete representative district and then coherent improvements across all three villages within a measured budget; avoid claiming full completion if only a district is finished. Include roads/paths, gardens, fences, wells, markets/workshops, layered forests and ground cover, terrain/river banks, expressive light and shadows, purposeful roster-linked residents and (where feasible) decorative animals clearly distinguished from simulated entities. Design a minimal observer UI. Target approximately 30 FPS on iPhone without hiding quality regressions; profile against 161 and document tradeoffs. Actual WebKit/Chromium screenshots and runtime checks required before publishing; physical iPhone confirmation remains a separate gate. No fake tests, no replacing live 3D with a static generated image, no new canonical economic mechanics. Save checkpoints and report unfinished scope honestly. Update PROJECT_STATE.md and publish candidate through Cloudflare after verifying assets and paths. Keep 161 unchanged and accessible throughout.

### MASTER-005 • Valley art pass • 2026-12-14

Branch `master-005-valley` from `9fa52a4`. Public Cloudflare 161 boots in Chromium. Redirect from .html to the clean URL, HTML compared separately to main. Baseline fixed summer work shift, Linux WebKit 26.5, 390×844, DPR 1.5, AA, 60 frames, 23.28 FPS, P90 49 ms, 46 draws. See evidence/master-005. Reviewed [The Wandering House](https://patch.gg/blendi/the-wandering-house) public description and preview for grouped planting, silhouette, foreground layering and height sampling. Patch licence, no content or code imported. Keep the existing [CC0 asset manifest](preview/master-002/foundation/north/SOURCES.md). Next build and inspect the northern district first.

Baseline `cd56dfd`. Northern district first pass ran locally in WebKit. New observer controls, clock lodge, gardens, blossom and fir clusters, paths, local diffuse shadow mask, hand-painted roofs, market, lanterns and seasonal brush batches. First render exposed a foreground pine obscuring the tower and an incorrect pale spring mix. Both adjusted and rechecked (first-north.jpg and first-snow.jpg). Only region 1 enabled in this checkpoint. Next apply the style to the other two regions, vary landmark and home silhouettes, test on mobile and profile.

Northern pass `1f4171c`. Enabled three regional plans and palettes, rotating mill and towers, reduced local street clutter, active shadow focus, clipped river and terrain indices, roster pose spacing, chickens and birds (visual only). All three presets inspected locally in WebKit. Initial summer north run at matched work shift regressed to 15.26 FPS and 75 ms P90 on software GL, despite 41 draws and fewer offscreen submissions. See pre-opt.json. Next reduce overdraw, refine banks and hillside scenes, verify saves and public launch before release.


### Build 170 • owner device review and living-world direction (2026-12-14)

Owner supplied an 89.3-second physical iPhone recording `ScreenRecording_12-14-2026 01-15-39_1.mp4` of Build 170, after Work quota was exhausted. Sampled frames show 3D startup, multiple settlements and camera views, spring blossom palette and winter snow/amber windows; HUD generally around 26–30 FPS in sampled frames, DPR 1.5, AA on. This is a visual smoke check, not a sustained FPS/thermal test, and does not invalidate the earlier software-WebKit regression. No autumn/summer device sign-off, full save test or long-session verification. Cloudflare branch preview for code checkpoint `4cf4bd4` was reported deployed successfully: https://3b4012d1.live-world-engine.pages.dev/preview/master-002/valley-170.html?view=forest-village&metrics=1&v=170 . Main and Build 161 remain unchanged.

Owner feedback: more atmospheric, characterful little details; NPCs feel dead, appear simply to walk without meaningful visible life; intensify seasonal identity, especially winter with a festive/New Year feeling, and give every other season its own equally recognizable mood. This is not an art-quality sign-off. Source inspection confirms `valley170/schedule.js` projects the existing clock to fixed work positions and social gathering spots; `actors.js` has procedural walk/work/play/social loops and simple tools, but no rich multi-step interactions. Existing fauna is decorative.

Proposed continuation MASTER-005B — Living Seasons & Village Life (design direction, not implemented): seasonal environmental storytelling and budgeted props; spring planting/rain/blossoms, summer river and market activity, autumn harvest/storage/leaf fall, winter festive evergreen/lanterns/wreaths and snow play; distinct day/night mood and restrained particles. First implement one complete, visibly readable NPC work loop (approach, interact with actual object, carry or place it, finish, leave), then paired social behavior, household/child routines and seasonal variants. Tie actions to existing roster and canonical simulation states; do not fabricate economic effects or double count resources. Use deterministic bounded task phases, safe paths, persistent identity, idempotent visual transitions and pause support. Keep decoration separate from simulation; explicitly label any future presentation-only actions. Avoid adding geometry indiscriminately; profile instancing/overdraw and LOD against 170, preserve camera gestures, four-season transitions, read-only previews and 161 rollback. Ordinary chat can work on bounded behavior and seasonal detail modules while Work quota is exhausted. No runtime changes in this documentation checkpoint.


### MASTER-005B.1 • Woodworker life pilot • 2026-12-14

Isolated branch master-005b-life from 49a8587; 170 and main unchanged. Development checkpoint 171 uses the existing valley-170.html entry on the new branch, with runtime badge 171. One central adult woodworker per visible district, if present, now follows a six-stage work cycle: chop, pick, carry along a short yard route, place, return, settle. During the original work phase only; roster, canonical activity, economy, saves, and other residents remain unchanged. Decorative load and delivered log reuse the existing instance batch. The delivered log is a visual indicator, not actual production; resets at end of work phase. No persistent inventory, tree felling or household behavior added. Pure JS checks ran on the exact exported woodCycle function (32032 sampled poses: finite coordinates, bounded yard, position continuity, all stages, work classification, carry flag, monotonic delivery and reset). No full integration/browser/GPU/iPhone tests yet; path collision, visual readability, animation alignment and performance remain unverified. Next test actual branch deployment and film a work shift in the western yard; then adjust and expand to farmers, social pairs and seasonal decoration. Do not merge before verification.

### MASTER-006 • Living World & Seasonal Atmosphere • 2026-12-14

New isolated branch master-006-hearth from master-005b-life at 89af55f48fc55970cc810c54b189c795a50d4740. Rollbacks [171](https://d00da288.live-world-engine.pages.dev/preview/master-002/valley-170.html?view=forest-village&metrics=1&v=171) and [170](https://3b4012d1.live-world-engine.pages.dev/preview/master-002/valley-170.html?view=forest-village&metrics=1&v=170) stay separate.

Baseline • Public 171 WebKit Linux software GL mobile viewport 390×844, native canvas 585×1266 with AA. 51/51 assets matched, 50 frames at 13.16 fps, P90 92 ms. This is not device performance. See evidence/master-006/host-171.json. Timber pose test passed 32,032 samples. Local WebKit shots wood171* use only a camera override to inspect the west yard. Foreground foliage obscures part of the view. Readback of the cycle shows a single carrier, a log placed at the worker's feet and cleared at shift end. No stock transfer in the visual cycle. Next implement an isolated 180 entry, persistent delivery for the day and a shared market encounter.

180 pilot • baseline 2647056. Separate preview/master-002/hearth-180.html?view=hearth&v=180 generated with tools/build-hearth-180.py on 171. Reuses local Three and the previously licensed Quaternius GLBs (foundation/north/SOURCES.md). Daily market roles and a single food basket, visitor and seller take turns, carry it, sit down and go home. Independent from economic postings. New logs view and timber rack until day rollover. Local WebKit launch passed with AA. Ray inspection identified legacy pines obscuring the camera. Cleared the approach and re-ran. See evidence/master-006/pilot-exchange.jpg and pilot-bench.jpg (local summer, accelerated clock). Day 1 R9 → R7 possession changed between .3435 and .3622. Next extend families, daily work and season-specific atmosphere, then validate the branch host.


### MASTER-006B.1 • Smart canopy pilot • 2026-12-14

Owner's physical iPhone recording of 180 showed the scene launching, hearth details, and several near-camera canopy occlusions during navigation. HUD snapshots around 28–30 FPS are not a sustained benchmark. Basket handover not confirmed from footage. Preserve immutable 180 deployment. Isolated branch master-006b-camera from 66a30dc, checkpoint 181 uses existing hearth-180.html shell with new runtime badge and isolated renderer. Added camera-relative dithered vegetation cutaway for close views: near-eye clearance plus tapered sightline corridor, original depth writes, no extra geometry or draw passes, focus protected, wide views unchanged, mirror camera excluded by eye comparison. Local painted crowns/firs, woodland shaders and legacy leaf/spray materials targeted; shadows, trunks in local batches and snow overlays may still occlude. Existing terrain clearance and navigation untouched; building collision not added. CPU reference tested 3232 samples over 32 orbit angles plus explicit near/far/focus/wide/degenerate assertions in JS. Actual GLSL compile, rendering, reflections, FPS and physical device checks still pending. No claim of solved occlusion until browser/device validation. Next: verify this branch on Safari, then add seasonal identity and richer resident events. Main and 180 unchanged.


### MASTER-006C.1 • Winter festival pilot • 2026-12-14

181 Cloudflare deployment succeeded at https://d2ba1622.live-world-engine.pages.dev (device/GLSL test pending). Isolated master-006c-winter from 85b1b25, candidate 182 on same HTML shell with runtime badge 182. New winter-only seasonal batch per active district: five-tier decorated evergreen with star, gifts, snowman, colored bulbs on existing cord and wreaths on lamp posts. Dithered season/distance transition, warm-colored animated accents (not real light sources), no extra textures, particles, point lights or simulation mutations; one additional draw per visible district, not measured. Tree canopy is eligible for camera cutaway. Placement chosen to the sides of the known social routes; visual alignment and collisions not verified. 8181 pure JS strength samples checked boundedness, monotonic seasonal/distance fade and zero outside range. No browser/GPU/iPhone test performed; shader compile, appearance, performance, actual paths and season switches pending. No new NPC seasonal behavior. Next verify winter and summer on device before expanding to spring, summer and autumn. 180 and 181 branch checkpoints preserved.


### MASTER-006D.1 • Four seasonal courtyards • 2026-12-14

182 deployment succeeded at https://fb0a555c.live-world-engine.pages.dev (device check pending). Isolated master-006d-seasons from ebec357; candidate 183 keeps winter festival and camera cutaway and adds distinct spring seedling beds/flowers/pots/watering can/butterflies, summer refreshment table/honey stands/sunflowers/moving golden insects, autumn pumpkins/fruit crates/bundles/ground leaves and swaying airborne leaves, in each of the three districts. Props are decorative only, with deterministic placement off central hearth routes; no actual new harvest, trade or resident events. Seasonal groups are independent prebuilt indexed meshes, visibility fades by season weight and distance; one extra visible batch per dominant nonwinter season and district, potentially more during transitions. No extra light sources or textures. 8181 pure JS visibility samples plus nine executions of the exact prop generator against a validating brush stub (finite coordinates, positive scale, known primitives, positions outside central corridor, animation accent and primitive budget). Counts per district: {"spring":{"put":166,"tri":12,"beam":1,"animated":12},"summer":{"put":88,"tri":0,"beam":0,"animated":7},"autumn":{"put":74,"tri":40,"beam":0,"animated":12}}. Not a real GPU benchmark; shader compile, actual scenery overlaps, camera occlusion, Safari and FPS still require verification. 180–182 saved unchanged in earlier branches; 183 uses same HTML shell with separate renderer and runtime badge. Next run mobile four-season and camera review, then expand household and work events rather than adding unbounded scenery.


### MASTER-007.1 • Household visit pilot • 2026-12-14

183 deployed successfully at https://6db4bd12.live-world-engine.pages.dev (four-season device review pending). Isolated master-007-family from 44f2fe2; candidate 190 uses same HTML shell with isolated renderer and runtime badge. One household pair per district per day, when two actual visible members of the same household are available and not reserved by market. Prioritize adult and child, fallback to two adults without inferring marriage or parentage. Stable day/region selection, daily plan refresh on day rollover even with stable snapshot, bounded afternoon visit from existing routine position to east side of hearth, conversation or seasonal child play (distinct arm/jump parameters and movement), walk home, hidden when indoors. Market event unchanged; no new residents, canonical work, family relationships or resources created. Existing collision clearance applied; path/prop overlaps and animation quality not verified. UI world panel reports visit phase; metrics include occasion. No additional mesh batches. Pure JS checks ran on exact familyPair/familyScene functions with synthetic 16-resident fixtures: 96 pair selections and 218880 time/season event samples, finite poses, continuity of visible motion, reservation/household consistency, deterministic selection, empty/all reserved/stranger cases and adult fallback. Does not prove actual roster participation or GPU/browser performance. Seasonal shader and camera tests remain pending. 180–183 preserved; no merge to main. Next physical iPhone test of 183 then 190, observe afternoon scene at hearth; expand professions only after visual confirmation.


### MASTER-007.2 • Farmer work pilot • 2026-12-14

190 Cloudflare deployment succeeded at https://a334987b.live-world-engine.pages.dev (device check pending). Isolated master-007b-farm from 9361be2; 191 uses same HTML shell with isolated renderer and runtime badge. Select at most one actual adult farmer at the central crop station per district (skip if none eligible). Within original work window approach existing garden bed, plant/tend/tidy, collect, carry seasonal basket, place at crate, return to original work position. Decorative crate retains contents until day rollover, no actual harvest/inventory/economic mutation. Spring seedlings, summer vegetables, autumn harvest and winter supplies; winter no crop harvest. Existing actor instance batch reused, no new mesh batches. Family and market scenarios retained; no additional characters. UI and metrics report farm phase. Exact pure JS functions exercised on seven synthetic positions across four seasons: 28028 sampled time/season states, selection, finite position, route bounds, continuity, item and delivery/reset invariants. Does not verify scene collisions (including existing lamp and bed), shader/animation or actual roster availability. Renderer/iPhone FPS and 181–190 visual checks remain outstanding. Stop adding unverified candidates; validate 191 on physical device before expanding to fisher/craft. Prior branches unchanged.


### Build 191 • owner iPhone review • 2026-12-14

Owner recording ScreenRecording_12-14-2026 12-24-13_1.mp4, 153.27 seconds, 512×1108 at 30 fps. Runtime badge v0.19.1-dev · 191 visible. Immutable Cloudflare deployment https://63ce7e55.live-world-engine.pages.dev/preview/master-002/hearth-180.html?view=hearth&metrics=1&v=191 confirmed by recorded launch and navigation. Sampled HUD mostly 27–30 fps, wider inspected samples 25.1–30.1 fps, P90 34–55 ms, DPR 1.50, AA on; not continuous benchmark or thermal/save verification. Multiple villages and camera angles shown, day 1 through day 6, spring, winter and autumn visible; summer not independently confirmed. Winter decorations confirmed (decorated evergreen, garlands, wreaths), snow and warm window glow; spring flower/seedling displays and autumn palette visible. Near-camera dithered foliage cutaway visibly active (around 19 s), but trunk/roof/other vegetation occlusion persists (5, 93, 150 s). Camera collision with buildings remains unimplemented. NPC groups visible near central square around 75 and 97–100 s; family encounter, crop basket handoff and completed farmer cycle not independently identified from recording. Accept as device startup/visual smoke checkpoint, not full behavior/art/performance sign-off. Recommend next targeted stage: reliable camera obstruction handling plus close observation mode and activity labels for actual roster members, then validate full work and family cycles before adding more professions. Keep 191 and previous deployments intact; no runtime modifications in this review.


### MASTER-008.1 • Resident observer • 2026-12-14

Isolated master-008-observer from owner-review 9d86b9f; candidate 200 on existing hearth HTML shell, new runtime badge. In World panel, choose an actual visible roster member (grouped by settlement, name and profession); region+resident ID selection survives daily roster refresh when still present; if absent exits to free camera with message. Selected pose comes from same daily plan sample as actor renderer, cached for same frame/season object. Camera tracks character at closer FOV, elevated angle, no pan drift, pinch zoom and orbit preserved; selected indoor poses shown as exterior target only, status says at home. No invented indoor scenes, new residents or simulation writes. Existing view/ caravan selections leave resident follow. Camera collision with roofs/trunks remains unresolved, no full new occlusion algorithm. 4848 synthetic observer coordinate/identity/activity samples checked in pure JS, plus invalid pose and region collision. No DOM/browser/GPU/iPhone test; roster control layout, real activity mapping and camera motion require actual device verification. Prior 191 deployment unchanged. Next verify selecting farmer/woodworker/family member and full-day tracking before extending collision handling/night lighting.


### MASTER-008.2 • Cinematic daily lighting pilot • 2026-12-14

200 deployment succeeded at https://2a2c32c6.live-world-engine.pages.dev (device check pending). Isolated master-008b-light from 40c4ce0; candidate 201. Existing simulation clock maps fraction zero to 06:00. New daylight curve modifies original seasonal sun, hemisphere, fog, sky tint, water, painted props and existing window/lantern glow; dusk warm and night cool, minimum ambient remains to preserve visibility. Existing directional shadow centre and map reused; sun rotates in half-hour buckets, refresh on bucket change. No new point lights, meshes or postprocessing. Manual light cycle in camera menu (auto/dawn/day/evening/night) and query light=night etc changes lighting only, not NPC schedule. 14401 pure JS daily curve samples checked bounds, continuity, clock offset and mode endpoints. No shader compile, GPU, Safari or actual FPS checks; shadows may refresh more often at accelerated time, color balance/lighting and new observer need visual validation. No guarantee of softer shadows, stars or moon; those are not implemented. 191 and 200 unchanged. Next device validation before further visual changes.


### MASTER-008.3 • Environmental life pilot • 2026-12-14

201 deployment succeeded at https://068eee8b.live-world-engine.pages.dev (device check pending). Isolated master-008c-nature from 364dbfc; candidate 202 on existing hearth HTML shell with isolated renderer. Two small original low-poly decorative pets per active village (cat/dog), regional coat palette, bounded paths with periodic stops and night rest based on actual game clock, terrain-sampled ground elevation and snow offset, procedural leg and tail movement. Two additional meshes per close village, culled at 26 units; no new textures or simulation writes. Existing woodland foliage sways subtly in vertex shader, trunks unchanged; composed before canopy cutaway, no extra draws for trees. Actual shadow geometry not deformed. Existing NPC, seasons, lighting retained. Pure JS checks on exact pose and model generator: 8646 state samples plus six brush-stub model runs, bounds, deterministic replay, midnight rest, finite parts and primitive counts. No GPU/browser/device test, terrain collision and pet silhouette/gait/day-night lighting not verified; night rest is reduced motion, not sleeping animation. Do not equate decorative routes with autonomous needs-based animals. 191, 200, 201 preserved. Next physical mobile review of combined 202, then address verified visual issues before further feature development.


### Build 202 • owner iPhone review • 2026-12-14

Owner recording ScreenRecording_12-14-2026 13-57-40_1.mp4, 77.97 seconds, 512×1108 at 30 fps. Runtime badge v0.20.2-dev · 202 visible. Published preview https://c2a9e428.live-world-engine.pages.dev/preview/master-002/hearth-180.html?view=hearth&metrics=1&v=202 confirmed by recording. Inspected contact sheet at 3-second intervals and selected full-size frames. HUD typically 27–30 FPS, sampled low 15.3 FPS with P90 56 ms and 178k triangles/96 draws around 57 s; recovery to 29 FPS at next sample (180k triangles/111 draws). P90 sampled 34–56 ms, DPR 1.50, AA on; not continuous benchmark or thermal/save verification. Day 1–3, spring and winter, auto and manual daylight/ sunset control visible; day-to-dark visual shift, warm windows, snow and decorated evergreen confirmed. Winter twilight around 75 s visually stronger. Water remains disproportionately bright cyan in dark scenes; terrain and some building/forest silhouettes too dark, roof/land/vegetation obstruction remains in low/transition views. Dedicated night mode, actual resident tracking, pet movement and canopy sway not independently confirmed in sampled recording. Accept as device startup and lighting smoke checkpoint, not full acceptance of all features. Prioritize coherent dusk/night palette (water, ambient readability, local fire/window halos), camera obstruction handling and transition profiling, then verify resident observer and animal visibility before adding more features. No runtime change during this review; preserve immutable 202 and working 191.


### MASTER-009.1 • Coherent night water • 2026-12-14

Isolated master-009-water from 6d812b8; candidate 210 keeps 202's simulation, camera, animals, seasons and controls. Owner recording revealed excessive cyan river at dusk; original shader contained constant bright fallback sky and shore/stroke pigments plus ice/rim independent of daily palette. Separate water-210 module now uses daily night/twilight uniforms for fallback sky, reflection mix, glint strength/tint, ice brightness and rim. Night reflection blend attenuated rather than extra render pass. Reflection cache responds to quantized lighting change under existing interval; no increased texture resolution. Daily ambient minimum raised from .34 to .44, painted non-emissive surfaces brightened modestly at night, day endpoint unchanged. Existing water geometry, reflection distance/angle culling and fog retained; existing point-light count unchanged. 10201 pure JS waterLight samples tested finite bounds, monotonic night attenuation, day/night endpoints and invalid inputs. No shader compile, render, physical-device or FPS test; reflected texture may still be stale for up to existing interval. Visual color choices are provisional. No new fire pools, soft shadows, stars/moon or collision solution in this checkpoint. 202 immutable deployment preserved. Next compare river at same camera in day, dusk and night before further changes.


### MASTER-009.2 • Celestial atmosphere pilot • 2026-12-14

210 Cloudflare published successfully at https://354e8b19.live-world-engine.pages.dev (device check pending). Isolated master-009b-celestial from 03947f7; candidate 211 on existing shell. Adds procedural stars and stylized moon disk/halo to existing painted sky material after seasonal shader; visibility fades with night and seasonal mist, moon moves with visual hour. No actual astronomical accuracy, moonlight source or extra sky render pass. Subtle night fog increment. One five-instance additive halo batch per near visible village for existing hearth and four lamps; terrain sampled center, snow offset for hearth, flicker, night/distance culling. Halos are screen-facing glow, not ground illumination or additional shadow-casting lights. 10201 synthetic state samples verified finite bounds, unit direction, day suppression, night/distance endpoints, monotonic stars, haze and clock wrap. Shader compile, appearance, depth occlusion and iPhone performance not tested. No new stars mesh/texture or shadow pass, at most one extra draw per glowing district, not measured. Previous branches unchanged. Next device check 210/211 at matching day/dusk/night camera; then tackle camera collision and visual quality before more features.


### MASTER-009.3 • Local camera obstacle pilot • 2026-12-14

211 Cloudflare published successfully at https://55a43ba8.live-world-engine.pages.dev (device check pending). Isolated master-009c-camera from 90f4724; candidate 212 on existing HTML shell. Actual local transformed AABBs from current house GLB meshes and landmark mesh, padded .24, plus garden trunk approximations from original tree generator. Only existing houses counted. Cache per district/house count, near village target (<19), camera radius <26, bounded set of 15 orbit alternatives with small lifts and rotations, sampled terrain elevation, avoid eye penetration and sightline intersections; target's containing box excluded from sightline test intentionally for house/indoor targets. Post interpolation check guards rendered eye; unresolved occlusions reported in metrics. No mutation of touch state, resident schedule or vegetation. Existing canopy cutaway retained. 2160 synthetic orbit cases over three boxes passed bounded search, finite coordinates, no inside eye and clear line for that fixture; 516 needed adjustment. Additional slab, unobstructed, indoor and slope tests. Not full collision detection: AABBs conservative, only nearby three upgraded villages, no outer woodland trunks, main village buildings, dynamic obstacles or mesh-level occlusion. Correction can jump if alternate angles change; actual camera smoothness/visibility, GPU and FPS not verified. 210/211 night visuals also still unverified. Next physical iPhone review of 212 including night and observation camera; preserve 202 as last device smoke checkpoint.


### Build 212 • owner review / qualitative rejection • 2026-12-15

Recording ScreenRecording_12-15-2026 11-15-15_1.mp4, 77.5 s, 512×1108 at 30 fps. Sampled video frames show spring and winter, camera changes among settlements, snow, seasonal lights, similar timber houses and open central squares; no visible moon or stars confirmed. Most views aim downward, so absence in frame does not establish a shader failure. Camera changes sometimes abruptly, wide/low views can lose the intended subject. Owner explicitly rejects camera smoothness/usability, repetitive villages, visibly pixelated/rough textures, nearly identical clothing, shallow/synchronized NPC actions (group chopping). Not an art or behavior acceptance. Keep 212 as a runnable candidate only, 202/191 immutable device smoke checkpoints.

Source review: world-art-001a-villages.js residentRoutine uses same phase boundaries .08/.19/.45/.54/.61/.72 with only +/- .015 day offset; valley170/schedule.js arranges workers in rows and generic work animation remains in life200/actors.js, apart from one wood pilot and other explicit events. Residents use one Farmer rig/mesh plus LOD and eight coat colors. life212/homes.js repeats four GLB archetypes and shared lots; shared courtyard is reused. world-003-camera.js pans even on one finger; 212 collision solver accepts first clear candidate and can switch orbit angles abruptly, without temporal hysteresis. Governor caps common mobile profile DPR at 1.5; footage alone cannot isolate textures vs render scale, shader, compression or LOD. Celestial shader exists but visibility has not been validated; no evidence of working moon/stars in owner recording.

### MASTER-010 — Living World Foundation Rework (priority reset)

Freeze additional decorative features and micro-build churn. First deliver a genuinely improved NPC vertical slice in a single village, using Work for complex implementation/browser inspection only if owner has quota; maintain budget $0, iPhone, no external paid services. Branch from 65af927, preserve 212. First inspect actual roster, age/profession/household data, routines, schedules, wood/farm/market/family interactions and rendering. Replace synchronized generic work with deterministic per-person daily decision/task selection using age, role, time, household, simple needs (hunger/rest/social), interruptions and reserved finite workplaces. Keep visual actions separate from canonical economy unless real ledger integration tested. Use occupation-specific work steps, alternating individual chores, idle, rest, conversations, walking, and capacity-limited stations; no generic chopping for non-choppers. Introduce persistent appearance profiles with distinguishable silhouette, hairstyle/headwear, clothing layers, age and profession, regional palette, not mere color swaps. Reuse shared rig/instancing where practical; use licensed assets only, record sources. Demonstrate in actual browser with named NPC traces over at least two simulated days, task/slot reservation invariants, before/after same-view screenshots and short motion evidence; report device versus software FPS separately. Owner iPhone visual acceptance required. Only then extend to other settlements. Subsequent separate stages: game-like touch orbit/pan/pinch/inertia, stable obstacle avoidance with hysteresis and no abrupt orbit switches; visual resolution diagnosis at matched camera/DPR/LOD and texture sampling, not blind upscaling; distinct settlement layouts, architecture and professions (forest, river, stone) with authentic local character; moon/stars verify with horizon-facing view. No new features claimed complete before actual visual evidence. Current 212 code not changed during owner review.

### MASTER-010 · Living World Foundation Rework · 220 · 2026-12-17

Branched from master-009c-camera at 9fe0342 (owner review on top of 212).
New entry preview/master-002/hearth-220.html. The 212 entry and dependencies,
prior branches, main, colony economy and save schema remain unchanged.
Run python3 tools/master-010/assemble.py to regenerate the four derived files.

- **Северный лес only.** Uses the canonical visible roster, household, partner,
  guardian, age, regional food and wood, weather and day. Up to 16 residents.
  Each resident chooses between available tasks at individual decision times.
  Hunger, fatigue and desire for company evolve during the plan. Habit, age,
  walking speed, shifts and bedtimes vary. Prior encounters bias later meetings
  within the session. A storm can cancel outdoor tasks, send residents home,
  and limit full storm days to a rotating watch. Neighbours can look toward
  an axe strike, a carrier or a relative. The day plan is deterministic and
  independent of camera culling. This is a read-only projection of life.
  No second ledger, saved friendship records, or economic credit for props.
- One chopping block, wagon, plane bench, repair table, field, water point
  and stall. Exclusive reservation intervals cover approach through delivery.
  Two fire seats, two simultaneous conversations, at most three meal breaks.
  Only an adult woodcutter can swing an axe. Paired exchanges use one basket.
  Children can play, visit and eat. The founding roster has no children.
- New generated bodies, faces, hair, braids, beards, layers, belts, work gear,
  seasonal wraps and headwear. Eleven animated bones per person in a shared
  texture. One batched body mesh with near and reduced geometry. Work and
  carrying use hand transforms. Motion blends include yaw and distance-based
  stride. See [asset notes](preview/master-002/foundation/life220/SOURCES.md).
- **Use** the Жители selector for close follow, Вернуться к виду to leave,
  Мир for time controls and the existing all-village roster. The 220 preview
  stretches the 30-second day to 60 seconds at ×1 for legible work and travel.
  The optional start=morning launch link begins at 10.4% of the day.
  Selectors and previous views remain available. River and stone still use
  the 212 character system. No new terrain, sky, camera solver or scenery.
- **Verification** Local WebKitGTK 2.54.3 with software WebGL 2, portrait
  390×844, actual Three scene. Tested normal clock advancement via ×4 and
  pause across three day changes and separately inspected locked captures.
  Run node tools/master-010/verify.mjs for the distinct 32-day fixed-roster
  stress test. 19,200 time samples, 2,972 intervals, no overlapping leases,
  one maximum chopper. See evidence/master-010. Physical iPhone performance,
  touch comfort and owner art acceptance remain open. Crossings can still
  brush, props and garments can intersect, and legacy camera occlusion can
  hide a follower. No general navigation mesh or per-finger IK. Keep the
  changes in the north pending device feedback.

[Visual comparison, motion and release check](https://master-010-villagers.live-world-engine.pages.dev/evidence/master-010/)
for the runtime at f64b07a. Matched WebKit WebGL captures, day 1, locked
summer, daylight, still camera, low quality, 390×844, DPR 1. Yard at .349
and hearth at .365. The hearth changed from 50 calls and 104,851 triangles
to 51 and 133,343. Geometry cost increased. The 12.8 s MP4 is a separate
fixed time step capture of two 96-frame sequences. It is not a benchmark.

The final running WebKit clock test covered day 1 fraction .00602 through
day 4 fraction .06168 at ×4. 738 rendered frames, 972 recorded starts or
stage changes, no observed slot conflicts or invalid choppers, stable
localStorage and pause. Median of 45 reported FPS windows was 15.86 on
Linux software rendering only. R13 → R5 → R0 used the axe on day 1,
R13 → R3 → R4 on day 2. A separate controls run switched between all
three districts, all four seasons, followed R13, returned to the square,
triggered shelter mid-day and advanced into a storm watch. See
[evidence/master-010](evidence/master-010/README.md).


### MASTER-010.2 · Profession diversification pilot · 221 · 2026-12-17

Owner 220 iPhone recording: northern profession imbalance (6 woodcutters, 6 carpenters, 3 merchants, 1 farmer); 75% wood trades. Branch master-010b-professions from e7506e7; isolated hearth-221.html, world-life-221.js and life221 modules. North founding distribution: {"лесоруб":3,"плотник":2,"фермер":3,"торговец":2,"травник":2,"пекарь":2,"портной":2}. Deterministic one-time north adult balancing in preview memory, keeping existing IDs/households and as many existing jobs as quota allows; adulthood selects least-filled proportional occupation. Prior runtime and localStorage persistence unchanged. Three actual new visual task cycles with exclusive stations, original procedural fixtures/tools/props and gestures: herbalist harvests herbs, baker uses oven/paddle and carries bread, tailor uses workbench/needle and carries cloth. Food/wood yield coefficients use provisional abstract existing production system; no real herb/bread/cloth inventory, recipes, prices, supply chains or trade ledger. Other settlements use old occupations and renderers; migrants with new jobs outside north can use legacy generic animation. 19200 actual planner samples over 32 days, 2852 exclusive intervals, peak 1 chopper, all new stages exercised ({"gather":64,"bake":57,"sew":64}). Tested canonical fresh roster/production and syntax of changed JS. No real GPU/browser or mobile check, visual collisions and tool contacts remain unverified. Next inspect 221 on iPhone before expanding jobs. No hunting without wildlife integration. Existing 220 untouched.


### MASTER-011 · Browser baseline for 221 · 2026-12-17

Isolated master-011-roads from 967b17c. Chrome software WebGL baseline requested. Runtime unchanged.


### MASTER-011 · 230 roads and travel · 2026-12-17

Branch master-011-roads. Cloudflare preview https://master-011-roads.live-world-engine.pages.dev/preview/master-002/hearth-230.html?view=road&start=morning&v=230 . Existing trade graph extended with southern crossing, weighted detours, planks, signs, tent stops, travellers and pauses. Preserves 221 occupations and all historical entries. Baseline 221 Chrome run 50025985742 passed. New views pending render check.


### MASTER-011 · 231 Forest apothecary and northern herb exchange · 2026-12-17

New witch view, garden, cauldron, cat. North planner schedules one adult courier on calm odd days with a basket return. Browser check queued.


### MASTER-011 · 232 Forest food and predator behaviour · 2026-12-17

24 animals, eight species. Local food, rest, pursuit, escape, storm, daily and snow response in 50 ms simulation steps. Rendering limited to 23 units. First browser captures confirmed the crossing and exposed obstructed views. Widened sight lines.


### MASTER-011 · 233 Ravine and night hunter · 2026-12-17

Night-only werewolf emerges near cave, tracks prey, scatters wolves and deer. Start at midnight with start=night.


### MASTER-011 · 234 The keeper of the crypt · 2026-12-17

Estate, cemetery, nocturnal keeper with grave vigil and visits toward Stone, bats. Reuse one light for the nearest fire or haunt. Previous den capture showed the pursuit but poor contrast. Relocate conflicting legacy trees.


### MASTER-011 · 235 Travellers, patrols and alerts · 2026-12-17

Session events with cooldown and route decisions fixed at departure. Hunters, guards, missing traveller search, rest stops, wolf pursuit, ruins, wisps. Existing regional trade remains authoritative. No new third-party content.


### MASTER-011 · 236 Moon over the northern road · 2026-12-17

Camera-relative sky rays on the existing horizon, increased disc and star size, drifting low mist. Added stars preset. Visual confirmation pending.


### MASTER-011 · 237 Visual refinement and eight-day browser probe · 2026-12-17

Chrome 390x844 verified moon, stars, den, fog, hearth and Pages entry (200). Vary stars, replace moon bands, adjust portraits and werewolf silhouette. Test harness samples simulation separately from visual captures.


### MASTER-011 · 238 Courier handoff and Pages checks · 2026-12-17

Trade animation now reads the actual northern resident stage. Return with a visible vial, use it to relieve fatigue. More selective terrain clearance and patrol tracking. Probe 50028528992 reported five animal states and 7234 route samples. Browser suite now targets the deployed branch and verifies the world module before capture.


### MASTER-011 · 239 Gentler southern route and forest lodge · 2026-12-17

Published run 50028819933 confirmed eight views and actual exchange stage on Cloudflare. Adjusted handoff position for visibility. Added hunter shelter. Rerouted southeast approach and graded bridge banks. 7336 samples, maximum sampled absolute grade 0.497 vs 1.292. Rechecking on Pages.


### MASTER-011 · 240 Clear the lodge entrance · 2026-12-17

Pages verification 50029354201 confirmed the bridge, full exchange, lower grade, loss and rescue. Offset tent from door, attach arrow tips in local coordinates and move shrine camera. Simulation unchanged.


### MASTER-011 owner review — REJECTED art/world layout — 2026-12-17

Physical iPhone recording ScreenRecording_12-17-2026 13-08-49_1.mp4, 77.6 s, 512x1108, 30 fps recording. Reviewed actual contact sheet and 17 HUD samples at seconds 2–75. Runtime UI v0.23.0 / 230 (shared 234 shell; exact runtime commit not proven from UI). Sample FPS 21.6–29.5, P90 34–58 ms, DPR 1.50 AA on; at 23 s 21.6 FPS, P90 58 ms, 92 draws, 220k tris; at 45 s 28.1 FPS, 113 draws, 181k tris. User rejects witch/estate proximity to settlements, crude roadside tent directly on route, dead-looking roads, cave on route, flickering/bright surface in town, stutters and insufficient forest depth/scale. Contact sheet confirms cramped placement, primitive silhouettes, road crossings through props and dense foliage/camera obstruction; exact flicker cause not established. Do not equate 30 FPS screen recording with render performance. User wants substantial world, coherent geography and quality, not checklist props.

Source inspection at 7a26e01 (later 237 checkpoint, not proven same build as recording): witch at (20,-62) only 18 units from North (38,-62); estate (66,-38) ~31.8 from Stone (81,-10); den (55,-55) on spur. routes230 and wilds230 layer strip roads above existing terrain path tint, intersect at branches; possible depth overlap, must reproduce before identifying town flicker as z-fighting. world.js calls art.begin/end per frame and rebuilds static roadside and haunt instance transforms via palette; repeated terrain surface calls, instanced buffer uploads, no static/dynamic split. Actual CPU/GPU bottleneck unprofiled. Camera world bounds fixed in world-003-camera.js. Existing terrain outer mesh already extends beyond current camera bounds; expansion requires coordinated terrain/woodland/water/route/camera/culling changes. Later 235–237 saved by Work, not owner accepted; do not overwrite or restart active master-011-roads. This review branch is documentation only, runtime unchanged.

### MASTER-012 — World Geography & Performance Rebuild (priority reset)

Freeze new monster/feature count. First isolate performance and flicker in matched iPhone/browser views; capture actual frames, P90/P99, CPU update vs GPU rendering, draw calls, geometry, instance uploads, memory, frame-time traces. Preserve 220/221 as baselines, 230–237 as experimental references. Static geometry/cached regional batches, dynamic actors separate, spatial chunks, LOD, frustum/distance culling; simulate unloaded actors coarsely, not by camera. Fix measured surface conflict, not blind material or resolution changes. Then design and implement a larger contiguous explorable world, with broad natural forest belts, terrain barriers, river crossings, distinct settlement catchments, no artificial empty scaling. Establish geography plan with minimum distance from settlement boundary and safe road footprint; initial proposed 2–3x explorable area subject to measured budget, not final requirement. Witch isolated beyond several forest bends on a narrow trail, no camp in view of hut; vampire estate remote in separate dark woodland/hills, abandoned access road; werewolf cave in a rocky ravine reached on foot off main road, cave integrated in terrain. Safe routes link settlements, minor footpaths connect secluded sites. Camps on level clearings beside, never in road; improve tents, ropes, poles, fabric, storage/fire, use coherent materials and believable geometry; avoid uniform primitive shapes. Roads follow terrain, organic widths/edges, surface texture, wheel ruts, grass shoulders, drainage, bridges; no duplicated overdraw surfaces or intersections through buildings. First prototype one finished forest corridor/witch location, compare to prior in actual browser and iPhone before extending. Preserve 221 NPC behavior, existing world systems. Quality gates: no road/footprint intersection; hidden sites not visible from settlement and main road in intended views; no confirmed texture flicker; frame pacing improved relative to same-view baseline, target stable 30 FPS minimum before aiming 60, actual device acceptance mandatory. Budget $0; no further Work run until current task status and quota understood. Save checkpoints in git; no new runtime in this review.


### MASTER-012.1 · Static instance prefix and timing · 241 · 2026-12-17

Isolated branch master-012-performance from b64dc40 (Work's 240 checkpoint), preserving all earlier code and owner review. Static geometry (bridge planks, signs, tents and camp stones, witch house/plant beds/cauldron, den, estate and graves, ruins, hunter lodge) now occupies cached prefix of same five instanced meshes. Visibility mask and night switch invalidate cache; dynamic actors, effects, smoke and interactions append each frame. Upload ranges skip unchanged static prefix; no extra draw batches. Metrics: staticRebuilt, staticParts, requested attribute uploadBytes (not measured bus transfer), frontierCpuMs and renderSubmitMs (CPU submission, not GPU elapsed). 480 exact primitive-call multiset comparisons for witch/estate split across clock, day/night and visit states, 5000 cache range samples (162 rebuilds); changed module syntax checked with import stubs. No browser/GPU or iPhone test, no measured FPS gain, no geometry/road placement fixes yet. Visibility boundary changes may still cause rebuild bursts; static cache does not fix known map-scale/road depth issues. Next matched browser/device profiling and world geography redesign. No changes to canonical economy.


### Owner visual benchmark — Cats & Soup reference — 2026-12-17

Owner recording ScreenRecording_12-17-2026 13-23-23_1.mp4, 11.73 s, 512x1108, 30 fps capture, AAC audio present. Cats&Soup name visible in iOS control overlay. Reviewed actual contact sheet and frame at 4 s: hand-drawn-looking layered forest, overlapping soft silhouettes, coherent subdued night palette, grass tufts, irregular clearing edges, small props at workstations, warm lantern glows and fireflies, legible scale during wide/close zoom, panning and character room UI transition. Owner specifically requests comparable clarity, graphic cohesion, dense forest, grass, comfortable smooth motion and controls, pleasing audio, and detail. Capture is not proof of game frame rate or exact rendering architecture; audio stream verified but listening/mix not independently evaluated. Reference is a quality benchmark only, not a request to copy assets, cats, UI or convert existing 3D engine into 2D. Keep original stylized medieval fantasy and autonomous inhabitants. No copyrighted game assets imported.

### MASTER-012 updated quality gates

Before further content: build one polished forest corridor/clearing as a coherent art vertical slice, with deliberate composition, layered forest canopy (clear ground-to-understory-to-canopy depth), varied handmade-looking vegetation silhouettes, smooth organic grass and clearing transitions, restrained palette, warm local lights, coherent ground/wood/stone materials and crisp antialiased presentation at mobile zoom levels. Avoid isolated primitive placeholders, repetitive empty surfaces, excessive saturation and noisy procedural texture. Preserve free 3D exploration and the existing social simulation; evaluate optional isometric observer preset without deleting current controls. Touch navigation requires responsive one-finger pan/orbit behavior, pinch anchored to focus, frame-rate-independent damping and stable obstacle handling without jumps; inspect touch-to-motion and frame pacing at matched views on iPhone. Stable 30 FPS first; aspirational 60 only if sustainable, measure p90/p99 and thermal behavior, not capture frame rate. Audio direction: original or license-compatible ambient forest layers, wind/leaves, birds/insects, localized fire/steps/woodwork/water, restrained optional music, independent volume/mute controls, pause/visibility handling and iOS user-gesture audio unlock; no external copyrighted game audio. Verify actual playback and absence of repetitive simultaneous sounds. Compare screenshots and motion against user-supplied reference qualitatively (not identical imagery). First isolate performance and flicker in 241; art/camera/audio are independent staged work with real browser and device acceptance. No claim of completed visual/audio change in this checkpoint.


### MASTER-012.2 · 242 Isolate the existing apothecary clearing · 2026-12-17

Forked 7a411a7 on master-012-premium. Moved existing cabin to (16,-70), clear of trunk road and camp, retargeted north courier. Isolated terrain edits, dropped unused secondary legacy renderer payload in this preview. 241 and 242 smoke captured on WebKitGTK software WebGL. Original owner video reviewed at one-second intervals. No reference content included.


### MASTER-012.2 · 242 Layered woodland and painted trail · 2026-12-17

WebKitGTK captures confirmed shaded winding path, understory and a forest frame in daylight. Seasonal ground tint, mipmapping, vertex wind, canopy clearance, baked contact shadows. Night capture exposed insufficient fill light and the model needs a new roof. No change to other settlements.


### MASTER-012.2 · 242 Shingled roof, carved facade and lantern lighting · 2026-12-17

WebKit daylight and night checks on the cabin at the new location. Tile strips and trim are original 3D geometry. Point-light origin selected by target, additive lamp halos, firefly motes. No texture or audio extraction from the reference.


### MASTER-012.2 · 242 Touch, close-up culling and woodland detail · 2026-12-17

Independent free camera, anchored pinch, orbit and release decay, continuous roof envelope. Removed 32 ms floor. Crop distant props by frustum, skip underwater reflection work and shadow refresh for the high clearing view. Extra fronds, bloom and bark. WebKitGTK synthetic gesture trace with software GL. Frame-time tails still variable, no iPhone claim.


### MASTER-012.2 · 242 Positional ambience and original music · 2026-12-17

User gesture unlock, spatial stereo wind, foliage, river, fires, steps, craft impacts, bird calls, soft generative music, three volume sliders, mute, pause and visibility handling. Browser automation checks the deployed renderer, pinch and real Web Audio output via analyser. No external samples.


### Owner review of Build 242 — 2026-12-17

Physical iPhone recording ScreenRecording_12-17-2026 17-27-51_1.mp4, 16.38 s, 512x1108, 30 fps capture. Three contact frames inspected: HUD v0.24.2 / 242, DPR 1.50 AA on, sampled FPS 27.6–29.5, P90 34–45 ms. New local woodland/lighting visibly richer, owner acknowledges improvement but rejects remaining proximity of witch hut to village and crude red tent on road junction (visible in recording). Wider view reveals discontinuity between polished grove and legacy sparse terrain/roads. Not a completed art acceptance, no matched benchmark or audio evaluation. Prioritize MASTER-012.3 geography/scale and route/footprint separation before propagating art to the whole map; propose 2–3x explorable area contingent on profiling and chunk streaming, keep coherent landscape not empty scaling. Establish minimum clearance from settlement perimeter and trade road for secret locations, verify line of sight/route intersections, relocate camp to side clearing and replace primitive tent. Then MASTER-012.4 continuous layered forest/roads and coherent assets, 012.5 touch camera/frame pacing and flicker, 012.6 distinct settlement/haunt architecture, 012.7 ambient/spatial audio and integrated device acceptance. Preserve prior simulation; no new content until foundations accepted. No runtime edits in this feedback note. Camera work and performance profiling may run earlier in parallel with geography where necessary.


### MASTER-012.2 · 242 Keep the clearing in view and soften forest silhouettes · 2026-12-17

Closed moss and canopy caps, softened foreground shrubs and drifting smoke, edged the herb bed, tied footsteps to the witch, bridged the terrain paint to the existing road. Framing now retains the cabin beyond the old visibility cutoff. WebKitGTK zoom-out check at radius 68.42 plus day and night captures. Prior deployed Chrome run 50076071491 passed pinch and audio/mute. Extended Pages QA with three calendar steps and a recording from the game bus.


### MASTER-012.2 · 242 Shelter the hut above the bend and clear the junction · 2026-12-17

Local correction after owner review. Existing witch moved to (16,-87), 33.30 units from the North settlement centre instead of 23.41. The approach shares control points with the courier. Preserved the scheduled offer. Retained the original seeded woodland outside the clearing, extended the fir screen towards the road. Moved the existing north camp to (15.3,-60.65) with its own footpath, fabric mesh, lamp, bedroll, fire and rest target. No new location or world rescale. Verified trade and camp in WebKit. Rerunning the Pages check with per-file deployment polling after run 50077397922 reported a world.js mismatch.


### MASTER-012.2 · 242 Balance the mobile mix and check control targets · 2026-12-17

Inspected the deployed open, zoom and night Chrome screenshots on 553ab88. Browser mix recording measured mean −35.9 dBFS and peak −19.5 dBFS over 10.8 s. Increased output with compression for coincident peaks. The calendar check in 50078740323 selected two summaries, so scope it to the outer details element and also verify the old road view. No simulator edits.


### MASTER-012.2 · 242 Publish captures, measurements and the mobile gallery · 2026-12-17

[Cloudflare test](https://github.com/pzk8djs77c-rgb/live-world-engine/actions/runs/50079187530) passed in Chrome. Checked loaded modules, gesture audio, mute to zero, resume, real pinch events (20.608 to 11.374), night, calendar button D1 to D4, old road. Real WebKitGTK canvas captures with software GL at 390 × 844 plus 100-frame motion clip and a separate Chrome mix recording. One pair of short gesture traces, 241 to 242, 14.48 to 17.06 fps, p90 88 to 72 ms, p99 132.1 to 113.1 ms. Different compositions. Not a phone benchmark. Owner's 27.6–29.5 FPS was from an earlier 242 revision. Physical device retest, sustained FPS, heat, speaker balance and wider-world tree/road transitions remain open. No world expansion. Updated module URL revisions against mixed caches, verified the local WebKit trade frame remained byte-identical. No original video or third-party assets included.


### MASTER-012.3a · Expanded exploration and secluded sites · Build 243 · 2026-12-17

Isolated master-012c-expansion from 537cea2, latest completed 242 including Work's touch/audio, revised witch at (16,-87) and fabric north camp. Camera focus envelope {"minX":-143,"maxX":145,"minZ":-132,"maxZ":105} vs [-95,99]×[-98,65], area 31622→68256 units² (2.16×). Uses existing outer terrain mesh and spatial woodland pools, no global rescale or new settlements. Den relocated to [76,-110], manor to [122,-53]; old site spurs removed from visible road mesh and terrain path list, new winding narrow access trails with graded terrain and clearing pads. Shared site coordinates drive camera views, static models, local light, werewolf/bats/deer habitats and vampire's local patrol; previous ungrounded Stone visit alert removed. Existing north courier, cabin, camp, main trade graph and social/economy unchanged. Woodland preserves old RNG sequence, filters/reprojects trees around altered terrain, adds up to 220 independently seeded trees across four forest belts in existing instanced pools. Terrain and route numeric checks {"areaBefore":31622,"areaAfter":68256,"sites":[{"name":"den","center":[76,-110],"distanceToSettlement":61.220911460055866,"distanceToTradeRoad":55.072679252057455,"footprintHeightRange":0.00031470445745984676,"centerHeight":6.4},{"name":"manor","center":[122,-53],"distanceToSettlement":59.413803110051795,"distanceToTradeRoad":48.75448697299563,"footprintHeightRange":2.6645352591003757e-15,"centerHeight":6}],"trailSamples":277,"terrainSamples":3410,"coreSamples":816,"maxTrailGrade":0.6913709334478396,"maxUnchangedError":0}. Syntax and camera preset bounds checked. No GPU/browser/physical device run; no proof of visual isolation, full route traversal, grade acceptability, or FPS. Max sampled grade reported, not asserted acceptable. Geography pilot, not completed art: cave/estate models retained, new regions need layered grove-quality detail and visual verification. Witch remains at Work's last position; other tents still require replacement. Actual continuous explorable terrain uses pre-existing outer mesh; not new streaming system.


### MASTER-012.4a · Road ribbons and roadside camps · Build 244 · 2026-12-17

Isolated master-012d-landscape from 0c72b6f (243 published). Replaced frontier strip generation with continuous variable-width cross sections, shaded wheel tracks/edges, omitted deck and wet portions, polygon offset to reduce ground conflict; not a proven fix for the owner's city flicker or every junction. Road graph and routes unchanged. Close-range grass blades built once into 12-unit cells, at most five visible cells, no new shadow pass. Both former primitive camps moved to [[27,-27],[-32.25,31.6]], clear of visible roads, local terrain pads where outer terrain permits and tree exclusion, shared bowed canvas geometry with individual palette, supports, bedroll, crates, fire and aligned audio positions. Existing northern camp preserved. Pure numeric checks {"roadRows":1245,"runs":14,"bridgeSkips":88,"camps":[{"center":[27,-27],"minRoadEdgeClearance":2.933110991541958,"footprintHeightRange":0.728229684401591},{"center":[-32.25,31.6],"minRoadEdgeClearance":3.5130343797909305,"footprintHeightRange":0.7678226870319733}],"terrainSamples":3066}; syntax checked; no actual browser/GPU/iPhone test and no measured FPS gain. This is a bounded first landscape step, not full global art overhaul. Other woodland ground remains legacy; new dense high-quality forest outside grove still to do. Road joins, wet transitions, tent contact, grass density and visual appearance need actual render verification. Existing encounters, jobs and canonical economy unchanged.


### MASTER-012.4b · Local forest floor detail · Build 245 · 2026-12-17

Isolated master-012e-forest from 3f9b6a0 (244 published). Reuses actual deterministic woodland anchors; original trunks/canopy, terrain geometry, simulation and roads unchanged. New near-field procedural undergrowth: individual curved grass blades, fern fronds, layered shrubs, moss, flowers, surface-following root ridges. Excludes road margins, water, steep ground, towns, old grove, camps, landmark and secret-site footprints. Seasonal and night vertex colors, wind deformation in one shared material. Cell candidates from actual trees, 12-unit cells, lazy one build per 90ms, LRU cap 24 cached cells, 3/4/6 visible according to governor, 1440 triangle cap per cell, disabled in panoramas (radius>34) and around old witch grove. No new shadow or reflection pass, no external assets. {"fixtures":221,"vertices":372152,"counts":{"grass":2988,"fern":996,"shrub":607,"moss":1679,"root":3978,"flower":227},"maxTriangles":1394,"selectionChecks":150,"maxVisibleChunks":6,"maxCachedChunks":24,"theoreticalMaxVisibleTriangles":8640,"browser":false,"device":false}. Tests exercise actual pure geometry generator on synthetic sloping terrain/road exclusion, index/attribute bounds, repeatability and selection limits; integration syntax checked, not browser/GPU. Actual forest density, placement, visual quality, shader compile, cache build spikes and phone FPS unverified. Root ridges are approximation; grass/shrubs do not replace all existing distant vegetation. This is local detail extension, not full global art acceptance. Next consolidated mobile preview and camera/frame pacing diagnosis before more content.


### MASTER-012.5a · Camera stability and frame pacing · Build 246 · 2026-12-17

Isolated master-012f-camera-perf from 408d8dd (245 published). Replaces two alternate-orbit collision solves per frame with one vertical clearance envelope on the interpolated rendered eye; preserves requested azimuth, bounds extra sightline lift to six units, reports remaining obstructions instead of forcing a lateral jump, physically clears known local AABBs. Existing terrain and cabin safety retained, no full mesh collision. Touch projection uses current base pitch/radius/angle, same anchor math for pinch; modest inertia increase. Frame gate uses phase-aware 60 FPS target (optional fps=30), not a claim of display refresh; old main renderer already had ~60 cap. Governor now targets selected rate instead of increasing quality at ~30 while aiming 60; longer quality-up hysteresis, lower reflection/shadow frequency, same minimum DPR cap 1.5 and AA. High-performance WebGL hint (not guarantee). HUD P99 and CPU frame time, per-frame diagnostic fields camera/vegetation/villages/frontier/render submission, raw rAF callback estimate; CPU timings not GPU timings. {"cadence":[{"hz":30,"goal":30,"frames":300},{"hz":30,"goal":60,"frames":300},{"hz":60,"goal":30,"frames":300},{"hz":60,"goal":60,"frames":600},{"hz":90,"goal":30,"frames":300},{"hz":90,"goal":60,"frames":600},{"hz":120,"goal":30,"frames":300},{"hz":120,"goal":60,"frames":600}],"govResults":[{"fps":30,"goal":60,"locked":false,"final":0},{"fps":60,"goal":60,"locked":false,"final":3},{"fps":30,"goal":30,"locked":false,"final":3},{"fps":20,"goal":60,"locked":true,"final":1}],"collisionCases":2160,"remaining":196,"peakLift":6.000000000000001,"anchorCases":4800,"browser":false,"device":false,"gpuTiming":false}. Tests pure cadence at fixed intervals, governor, synthetic camera boxes and touch anchor finite checks, syntax. Remaining synthetic sightline obstructions allowed by bounded lift. No real touch, browser, WebGL or device verification; 60 FPS not confirmed. City flicker not reproduced or fixed. No visual content changes. Next consolidate 245/246 iPhone matched views before further art, use fps=30 only for explicit comparison or preference.


### MASTER-012.6a · Original static architecture pilot · Build 247 · 2026-12-17

Isolated master-012g-architecture from 71153f6 (246 published). Replaces old primitive ravine ring and fake dark sphere with a faceted arched rock mass, open recessed tunnel and dark back chamber; no excavation of terrain or playable interior. Replaces old box manor with original static mesh: gabled roof, polygonal spires, cornices, recessed doorway, window tracery, masonry relief, steps and graves. Night window accents remain in cached palette; original nocturnal vampire route, werewolf habitat, roads, geography, forest and controls retained. Two independent static meshes share a material, proximity visibility; no added shadow pass. {"meshes":[{"name":"cave","triangles":286,"min":[-4.904382482101219,-0.08,-4.539981581815384],"max":[4.970034634888957,5.03910242664459,1.7899502960342406],"degenerate":0},{"name":"estate","triangles":2156,"min":[-3.8293123044619644,-0.045,-2.9899999999999998],"max":[3.829312304461964,7.94,5.8100000000000005],"degenerate":0}],"browser":false,"device":false,"openingRays":9}. Pure geometry checks and 9 ray probes of cave aperture, syntax checked; no real browser/GPU or iPhone visual validation. No assurance of polished art, rock-landscape continuity or roof clipping. Settlement architecture unchanged, no copyrighted assets. Next real render and owner acceptance before wider architecture work.


### MASTER-012.6b · Regional house architecture · Build 248 · 2026-12-17

Isolated master-012h-settlements from 4c8163c (247 published). North retains its previously improved original GLB houses. River Valley has four original low clay-tile-roof timber/plaster cottage variants with shutters, projecting eaves, window boxes and rail fencing. Stone Edge has four original masonry variants with steeper/varied gables, stepped ends, stone joints, buttresses and low stone boundary walls. New static procedural meshes use the same material, role attributes for roof snow/window emission, same original per-lot transforms, fitted exactly to original geometry bounds, and real chimney anchors for existing smoke. No extra house draw calls. Fences use existing positions, scale, instancing and fitted source bounds. Existing court, windmill, gateway, residents, navigation, house count and economy untouched; distant legacy representations and central settlement unchanged. {"houses":[{"region":2,"variant":0,"triangles":698,"degenerate":0},{"region":2,"variant":1,"triangles":782,"degenerate":0},{"region":2,"variant":2,"triangles":710,"degenerate":0},{"region":2,"variant":3,"triangles":698,"degenerate":0},{"region":3,"variant":0,"triangles":1458,"degenerate":0},{"region":3,"variant":1,"triangles":1578,"degenerate":0},{"region":3,"variant":2,"triangles":1278,"degenerate":0},{"region":3,"variant":3,"triangles":1458,"degenerate":0}],"fences":[{"region":2,"triangles":84,"degenerate":0},{"region":3,"triangles":192,"degenerate":0}],"browser":false,"device":false}. Pure mesh attribute, finite, degeneracy and determinism checks, syntax only; browser/GLB fit/actual shader/door alignment/device performance and artistic quality not independently verified. Existing old northern house design retained intentionally. No Work usage. Next consolidate visual tests before further architecture/atmosphere expansion.


### MASTER-012.7a · Integrated seasonal weather and audio · Build 249 · 2026-12-17

Isolated master-012i-atmosphere from 168346e (248 published). Existing simulation storm now drives smooth cloud/ambient/fog modulation, suppressed moon/star visibility, wind and rain/snow appearance through the existing weather particle batch. No new particle pass. Spatial sound: weather-linked rain and wind, season/night insect bed, less birds in storms/winter, attenuated frozen river, quieter master and music defaults, disconnect transient audio graph nodes at end; stereo panner fallback. No original game assets used. 1323 numerical weather-state fixtures and module syntax checks. No independent WebGL/device/audio listening tests yet. Added GitHub Actions smoke workflow for six cumulative scenes, screenshot artifacts and console errors; result pending, software-rendered Chrome is not a physical iPhone test. No city flicker resolution claim, no new seasonal decorations; previous seasonal art retained. Next inspect browser output, repair failures and get one consolidated physical device review, not new content.


### MASTER-012.8a · Browser smoke evidence / 249 favicon fix · 2026-12-17

Cloudflare deployment c33dfaa7 succeeded. GitHub Actions run 50099002835, job 154465286534: all six requested views reached ready state, produced at least eight frames and screenshot artifacts. Exact server logs show the only 404 was GET /favicon.ico, corresponding to the sole browser console error in witch scene; five remaining views had empty error arrays. Draw calls/triangles: witch 48/138678, road 47/175403, den 39/50438, manor 41/54172, river-village 47/112954, stone-village 65/124529. No reported JS or shader failures. The workflow formally failed because it treats all console errors as failures. Add a self-contained SVG favicon and correct stale initial page title; no renderer/simulation changes. Strict CI retained and will run on this commit. Screenshot contents not independently examined; brief software-rendered smoke only, no storm coverage, no listening or physical iPhone test, no verified FPS improvement. No further content before owner review. Existing 249 deployment is playable for review despite favicon 404.


### Owner rejection / MASTER-013 quality reset — 2026-12-17

Build 249 is NOT accepted after physical iPhone review. Freeze feature accumulation and ordinary cosmetic patches. See [MASTER_013_QUALITY_RESET.md](MASTER_013_QUALITY_RESET.md) for recording evidence, verified root causes (witch trail sampled max 62.05°, hard understory cutoff, wolf-human pursuit), unresolved clipping/camera/visual animation issues, required architecture and acceptance gates. Preserve 249 as baseline and earlier versions. New isolated branch master-013-quality-reset is documentation-only, no runtime changes. No Work launch or quota used. Actual Work visual prototype requires owner's reference recording and browser/device verification.


### Independent Gemini review / revised MASTER-013 — 2026-12-17

Gemini reviewed video but had no source/live access. Adopt retained Three.js, coherent licensed GLB asset pipeline, incremental visual adapter and Golden Slice. Preserve existing utility-like resident planner and custom rig; investigate measured frame stalls, rather than assuming GC/GPU cause. See [MASTER_013_GOLDEN_SLICE.md](MASTER_013_GOLDEN_SLICE.md) for reconciled decisions, verified candidate publisher pages and Work checkpoints. No models acquired or rendered yet; documentation only, no Work run.


### MASTER-013A · A · Asset shortlist, live GLB sheet and 249 profile · 2026-12-17

Branch master-013a-golden based on a1e6617. See tools/013a/README.md for the v1 adapter contract, CC0 sources and reproducible model study. WebKitGTK rendered all 16 candidates. Build 249 is frozen. No visual acceptance yet.


### MASTER-013A · B · Frame the witch cottage and graded approach in Three r179 · 2026-12-17

Build 250 environment checkpoint. Open preview/master-002/hearth-250?view=witch&start=trade&season=summer. Same read-only simulation shell with a separate renderer. Local terrain mesh and road use the same height interpolation. Fixed buffers, depth-grouped brush clusters with continuous scale, fitted CC0 houses and fittings, camera damping and terrain clearance. WebKitGTK portrait captures B and B2. Actors are next. No owner acceptance.


### MASTER-013A · C · Bind imported actors and hand props to the northern plan · 2026-12-17

[Play 250](https://master-013a-golden.live-world-engine.pages.dev/preview/master-002/hearth-250?view=witch&start=trade&season=summer&v=250). Version 1 read-only pose adapter, four northern residents, witch on lodge schedule, existing deer 0 shown in a scaled visual range on an open verge. No edits to saves, economy or maps. WebKitGTK hand-f0 through f3 show the exchange cycle, props follow KayKit hand slots. WebKitGTK edge capture exceeded provisional triangle target. Follow-up profiling and mobile acceptance pending. Baseline capture fraction corrected to actual 0.282 (start=trade overrode probe).


### MASTER-013A · D · Cull terrain tiles, batch skins and refine the cottage light · 2026-12-17

Chrome on Pages passed open, touch motion, pause, season and landscape on 2a1b6ad, but measured peaks of 63 draws and 122643 triangles. This revision splits the terrain into four identical surface tiles with shared edge normals, separates props from trunks, batches the six compatible parts per skin, introduces an optional GPU timer in instrumented runs, restores the familiar via a reshaped CC0 Fox rig and uses Quaternius windows. WebKitGTK edge at frame 5 dropped from 115266 to 81279 triangles. Median calls on gesture trace dropped from 38 to 29. No iPhone performance claim.


### MASTER-013A · E · Record WebKit seasons, three days, live Pages and motion · 2026-12-17

[Deployment check](https://github.com/pzk8djs77c-rgb/live-world-engine/actions/runs/50151977062) passed on d561d6f. Chrome SwiftShader 390 × 844 plus landscape, touch input, season and audio RMS. Peaks 52 draws and 125791 triangles across views. Local WebKitGTK software GL, 24 frames at three zoom levels × four seasons × two lights. Gesture test 92 samples, 91 intervals each, 249 vs 250 P50 60 → 50 ms, P90 79 → 63, P99 159.2 → 85.5, worst 233 → 99. Median CPU submission regressed 15 → 34.5 ms. Day startup gap 527 ms. Three days ×4, 828 frames, unchanged storage. The initial QA run had a negative first array index from rounding in the test driver (live-report); corrected and repeated (three-report). See evidence/master-013a/performance.json. Device and owner approval remain open.


### MASTER-013A · Owner review — conditional positive direction · 2026-12-17

Owner approves improved cottage, forest, path appearance, characters, vegetation, animal density and camera feel in Build 250. Remaining concerns: direct trail-to-hamlet layout and tiny village/character proportions. See [MASTER_013A_OWNER_REVIEW.md](MASTER_013A_OWNER_REVIEW.md). Freeze approved scene as regression benchmark, next spatial composition/scale, no global migration or final acceptance. Documentation only.


### MASTER-013A · F · Publish the mobile comparison gallery alongside the owner review · 2026-12-17

[Play 250](https://master-013a-golden.live-world-engine.pages.dev/preview/master-002/hearth-250?view=witch&season=summer&start=trade&v=250) · [Gallery](https://master-013a-golden.live-world-engine.pages.dev/evidence/master-013a/) · [Evidence](evidence/master-013a/README.md). UI comparison, silent real-time capture, season and zoom controls. [Conditional review](MASTER_013A_OWNER_REVIEW.md) retained. No runtime edits after D. No expansion or merge. Pending layout and scale review in a separate phase.


### MASTER-013B · Spatial composition and scale · Build 251 · 2026-12-17

Isolated master-013b-spatial from 706626b. Original 250 files retained. Visual-only continuous invertible projection stretches the forest corridor and expands the village lots; canonical positions, identities, planner, economy and saves unchanged. Existing witch trail ends at the existing north tract junction; separate painted main road and village cross-lane. Resident poses projected using the same coordinate mapping, no fake new courier. Houses grow from source 3.93 to 5.59 units height, village footprint spacing increased, close witch architecture and canopy shader retained. Terrain uses 16 frustum-cullable tiles, identical near-cottage samples, added bounded forest fill. Approximate camera building envelope updated, audio listener mapped back to canonical space. {"projectionSamples":16637,"maxError":7.105427357601002e-15,"nearError":1.7763568394002505e-15,"grades":[{"name":"spur","max":0.04262393287880295,"k":333},{"name":"tract","max":6.013708050052931e-15,"k":327},{"name":"lane0","max":0.03034224876990849,"k":154}],"house":[{"center":[18.560000000000002,33.36],"height":5.5935060654,"width":3.75186525,"depth":3.8552977,"floorRange":0.014846277236939098},{"center":[25.439999999999998,33.36],"height":5.5935060654,"width":3.75186525,"depth":3.8552977,"floorRange":0.014846277236939098},{"center":[18.560000000000002,40.239999999999995],"height":5.5935060654,"width":3.75186525,"depth":3.8552977,"floorRange":4.440892098500626e-16},{"center":[25.439999999999998,40.239999999999995],"height":5.5935060654,"width":3.75186525,"depth":3.8552977,"floorRange":8.881784197001252e-16}],"oldCenterDistance":33.30165161069342,"newCenterDistance":42.874701165139335,"canonicalSimulationChanged":false,"browser":false,"device":false}. Numeric checks only; no actual actor/door/roof clearance, wide composition, visual regression or physical FPS acceptance. Still four houses, not full village. Browser verification required before acceptance; no Work use.

Build 251 QA: separate Pages workflow checks source match, opening, touch pinch/pan, winter, settlement and junction presets, pause/audio, landscape and night; screenshots and trace artifacts. Results pending. No device claim.


### MASTER-013C · Northern workyards / Build 252 · 2026-12-17

251 deployed at 37ed9879, smoke 50155382984 passed: 120 frames, max 59 calls/110557 triangles, positive camera clearance in tested gestures, audio RMS .026, storage 0. Inspected open/settlement/junction/night captures; four houses now better proportioned but identical and sparse. 252 isolated from 68700fb; no main merge. Four original homes retained, individual palettes, no new household count. Removed wide dead-end road through craft work target; painted common and market ground, fit existing licensed GLB props to safe footprints adjacent to actual existing planner job targets. Separate cullable house/workyard meshes; four existing rendered residents unchanged. {"fixtures":21,"counts":{"wood":2,"craft":2,"repair":2,"haul":2,"herb":3,"field":4,"market":3,"bake":1,"sew":1,"water":1},"propTriangles":12202,"nearSamples":5913,"nearError":0,"maxGroundRange":0.012175739728487844,"oldActorCount":4,"newActorCount":4,"canonicalSimulationChanged":false,"browser":false,"device":false}. Near-witch terrain exact regression; no new animals or simulation write. Stations are visual work areas, not new production or exact hand-contact animation. Existing vegetation and actor presentation still use 251 surface near unchanged village pads; no global collision/traversal claim. Actual browser visuals, actor collisions, frame pacing and owner review pending. Work quota unused. QA source match, open/pinch/winter/settlement/market/work/junction/night screenshots.


### MASTER-013D · Resident work animation pilot · Build 253 · 2026-12-18

252 deployment e21be2a3, smoke 50156659001 succeeded (157 frames; 61 calls /104229 tris peak; storage unchanged). Inspected summer market/work and winter settlement images: coherent art but sparse workyards and no proven contact. 253 isolated from 8935068; no main merge. Select up to six distinct existing adults by actual professions (herb courier retained first; wood/craft/field/market/bake/sew priority); no new roster or simulation writes. Existing GLB rigs and clips, stage-specific mapping, hide duplicate carried native weapons, stop finished fading actions. One experimental chop cycle using existing imported axe plus arm/wrist joint correction toward estimated stump cut surface derived from actual GLB bounds. Bounded local pose approach, no authoritative route mutation. WorkContact telemetry records actual blade-to-target error; not claimed exact contact until rendered and measured, and other occupations still generic clips. More visible characters can increase GPU cost. {"selectionCases":16,"cycleSamples":1000,"maxDelta":0.028924615889215133,"visibleResidentBudget":6,"additionalResidentMeshes":2,"contactTarget":"TreeStump LightWood face estimate from accessor","browser":false,"device":false,"handContactValidated":false}. Browser QA source-match and cumulative gestures, observe actual planner chop with contact sampling; optional timeout reported as missing coverage, no acceptance implied. Original witch scene, houses, landscape retained; no Work quota. Next inspect QA and physical recording; do not extend global map until owner accepts.


### MASTER-013E · Woodcutting contact refinement / Build 254 · 2026-12-18

253 published at 6441bd73; browser run 50162505192 passed overall (253 frames, 61 calls /108236 tris peak). Viewed witch/market/work/night work screenshots: art preserved; only one recorded contact sample, miss .334296, zero strike samples. This is insufficient to validate work animation. 254 isolated from 16b57cc; no main merge. Chop phase now deterministic from actual planner progress, three cycles per reserved stage, slightly closer bounded visual stance, seven iterations of bounded arm correction with per-joint deviation limit and entry/exit blend. Actual pose error before/after and strike phase recorded; clear stale telemetry. No new jobs, residents, simulation, model or landscape changes. {"phaseSamples":3000,"maxDelta":0.0071426411834597525,"activeStrike":810,"maxLift":1,"browser":false,"contactValidated":false,"device":false,"previous253":{"smokePassed":true,"contactSamples":1,"closestMiss":0.33429621741798915,"strikeSamples":0}}. New strict browser contact test runs a separate morning observation of real planner work, requires at least eight strike samples and >=70% within provisional .12 world units; a failed test is a real unresolved quality gate, not erased by general UI success. Screenshot at end of observation may not show strike phase; no claim exact blade/wood contact or acceptable appearance. Work quota unused. Next check result, repair or escalate to Work, then owner review before broader work or world expansion.


### MASTER-013E · Browser acceptance gate result · 2026-12-18

Build 254 runtime b3289e134936b9d8c6d20641ef84a3fdcd98e2bc. [Cloudflare browser run 50163421060](https://github.com/pzk8djs77c-rgb/live-world-engine/actions/runs/50163421060) completed successfully; job 154692160974. Actual planner observation: 20 contact samples, 8 strike samples, all 8 within .12 world units and improved by correction; best .00963768, median .01391849, coverage true. General browser report 160 frames, max 61 calls /108236 triangles, positive camera clearance, storage unchanged. Software browser timings are not iPhone FPS. [Artifact](https://github.com/pzk8djs77c-rgb/live-world-engine/actions/runs/50163421060/artifacts/17165519781) contains captures; not visually inspected in this review. [Play 254](https://master-013e-contact.live-world-engine.pages.dev/preview/master-002/hearth-254?view=witch&metrics=1&season=summer&start=trade&v=254). Strict numerical contact gate passed at minimum strike coverage, not artistic/device acceptance. Preserve 254; next owner consolidated visual review of northern workyards, resident movement and contact before extending occupations or world. No new runtime changes, no Work quota used.


### Owner rejection / MASTER-013F living village recovery · 2026-12-18

Build 254 fails qualitative owner review despite its narrow contact gate: identical four houses, apparent aimless movement/night activity, unclear occupations, reduced emotional life. Preserve approved forest/witch cottage/trail/camera and improved spatial scale. Source review confirms same House_1 mesh for all homes, loosely aligned daylight and planner bedtime with return-route overruns, witch has no sleep cycle, limited generic clips/props. See [MASTER_013F_LIVING_VILLAGE.md](MASTER_013F_LIVING_VILLAGE.md) for precise observations and integrated acceptance gates. Do not expand territories or promote 254. Next isolated coherent village implementation with full day/night and occupational visual evidence; Work appropriate if available. Documentation only; no new runtime, no device reproduction, no Work run.


### MASTER-014 · Owner-approved integrated world direction · 2026-12-18

Owner explicitly approves bringing the entire legacy world up to the artistic level of the new northern slice, with village life recovery, moon/stars and graveyard/undead at night. [MASTER_014_WORLD_REINTEGRATION.md](MASTER_014_WORLD_REINTEGRATION.md) is the authoritative next task, incorporating MASTER_013F requirements in a single integrated implementation. Isolated branch master-014-world-reintegration from master-013e-contact; 249/250/254 retained, no main merge. Source baselines verified by branch-head lookup. Specification only, no runtime changes, no new deployment or Work execution yet. Next Work implementation stage A: inventory and map the original world against the new renderer; checkpoint before larger changes.


### MASTER-014 · A0 · Inventory and reversible geographic mapping · 2026-12-18

[Inventory](tools/014/MIGRATION.md) · [Numeric check](evidence/master-014/map.json). 54804 round trips across the world bounds and 24 safe/normal directed routes. Not yet rendered. Next substitute continuous terrain and bind architecture. Branch only, $0, physical iPhone untested.


### MASTER-014 · A1 · Stage the licensed district and actor library · 2026-12-18

[Additional CC0 assets, URLs and hashes](preview/master-002/golden/additions255.json). Quaternius and KayKit, license records under tools/013a. Same local loader as 250. Headless preprocessing only. Next connect world cells, routes and destinations and check actual WebKit frames. No new preview or device claim yet.


### COLONY · Independent design review synthesis · 2026-12-18

Gemini reviewed concept only, no source access. [COLONY_DESIGN_SYNTHESIS.md](COLONY_DESIGN_SYNTHESIS.md) records recommended cozy gothic direction, shared day/night life, bounded physical evidence/rumor system, geographic separation and candidate events. Keep all owner-requested expansions; new Gemini features and numerical targets are proposals, not accepted implementation. No restart, no new vertical slice. Current technical checkpoint remains A1; next A2 continuous terrain/world cells and route/destination binding, real render evidence. MASTER-014 unchanged; no runtime or dependency changes, no Work use, no new preview.


### MASTER-014 · A2a · Full-world terrain adapter · 2026-12-18

Added `golden/terrain255.js` (db5933d): shared nonuniform tiled height lattice in projected full-world coordinates, preserves fine northern lattice with dry-area blend to legacy terrain; triangle-consistent floor, per-cell terrain and clipped water geometry, path tint, explicit legacy bridge datum. Added `tools/014/check-terrain.mjs` and isolated CI `terrain255.yml` (9a2d571). Test checks protected dry northern height, mesh/sampler agreement, wet triangles and route samples; bridge joins, steep grades and wet road samples are diagnostics, not acceptance. Not wired to renderer or camera; no visual acceptance, no playable 255, no claim of tests passed until CI result. Next read CI evidence, repair as needed, then connect world cells, water, bridge meshes, camera and destinations while retaining approved northern texture/forest and old baselines. No simulation/save changes or Work use.


### MASTER-014 · A2a validation / A2b integrated terrain preview · 2026-12-18

Terrain CI 50173050129 job 154725899972 passed: 12376 protected northern samples, height difference 1.78e-14; 11504 route samples, wetRoadSamples=0; 88 deck segments, max dry grade .4051, deck join delta .1802; 14 cells sampled, 16128 terrain triangles, 1744 clipped water triangles, mesh error 6.87e-6, water error 5.77e-6. Route alignment not yet accepted. A2b adds camera255 (full geographic bounds), surface255 (streamed terrain, old northern texture blend, water, provisional bridge decks), art255/wood255/life255 grounded against new height sampler, entry255 and isolated hearth-255.html. All fifteen legacy geographic presets now present in source. Old 249/250/254 files retained; no canonical save/simulation changes. Outside the north this is terrain-only: buildings, vegetation, cave, estate and residents still need recovery, no final artistic claim. Browser smoke workflow preview255.yml at a2ee310, tests local runtime over 17 destination views plus winter and landscape; no result/deployment acceptance yet. Next inspect browser logs/captures, resolve defects, then bind existing landmarks and regional architecture/actors. No Work used.


### MASTER-014 · A2b CI repair / A3a architecture staging · 2026-12-18

Browser workflow 50188056403 failed before launching Chrome because default runner Node rejected --experimental-default-type=module. Explicit Node 22 setup committed 4f42d7b; rerun 50188203457 pending at time of checkpoint. No browser/runtime failure inferred from first CI. A3a `golden/regions255.mjs` (84d4b91) stages preserved cave and estate meshes (including eight existing grave markers), original core house lots, original river/stone house silhouettes, population-driven visible house counts, and fitted licensed regional landmark/yard models at original anchors. Not yet mounted; no art, collision, actor, license re-audit, or visual acceptance claim. Next inspect A2b rerun, fix any actual runtime issues, then mount staged regions and check actual renders/doors/terrain. No main merge, canonical simulation/save change, or Work usage.


### MASTER-014 · A2b browser pass / A3a architecture mounted · 2026-12-18

A2b repaired workflow 50188203457 (job 154778414352) succeeded on 4f42d7b: all 17 geographic/north destination captures completed with no console/page/HTTP errors, positive reported camera clearance, no pending terrain cells at observed views, unchanged localStorage, winter and landscape captures. See artifact 17178452957. These are software-rendered Chrome smoke checks, not aesthetic, touch-navigation or physical-iPhone FPS acceptance. A3a mounted in entry255 at cd04f47; old core home lots, river/stone houses with count tied to actual simulation, legacy cave and estate meshes, fitted regional amenities now included in preview source. No claim that all old landmarks or living behavior are restored. Architecture pass requires real browser renders, scale/door/terrain and camera clearance review; further art, landscape vegetation, residents, night and cemetery remain open. No Work used. Next verify cd04f47 browser run, then address remaining geographic features before owner visual review.


### MASTER-014 · Owner map-size requirement · 2026-12-18

Owner requires at least a twofold increase in map size to separate future districts. Added binding A+ requirement in MASTER_014_WORLD_REINTEGRATION.md (fccb481): baseline 288 × 237 canonical units, minimum 136512 usable square units (2× baseline bounding area), proposed longer-term design envelope 576 × 474 (4× bounding area), staged expansion. Preserve all old site coordinates, local scale, approved northern composition and saves; extend real accessible terrain and routes, not camera zoom or decorative margins. Castle, wizard tower, dragon approach, forest and dark district receive room for natural separation. Exact placement and linear size target remain design proposals. This checkpoint is documentation only; map not expanded yet. A3 legacy recovery and browser gate remain next; no Work used.


### COLONY · Owner approves ancient magical forest · 2026-12-18

Owner approves distinct enchanted forest inspired by the atmosphere of Harry Potter's Forbidden Forest, with original assets/design. Added approved forest concept and provisional enlarged world zoning in COLONY_DESIGN_SYNTHESIS.md (eb13fd4). Keep old witch/ordinary forests, legacy sites, same scale; deep magical biome on expanded territory linked via natural routes, rare mysteries and physical event memory. Detailed placement and optional creatures/events are proposals only. No runtime edits or Work usage. Current A3 legacy recovery remains next; map expansion foundation before future biome content.


### MASTER-014 · A3a smoke pass / A3b regional nature and landmarks · 2026-12-18

A3a browser CI 50188628896, job 154779864422, succeeded on cd04f47. All 17 views, winter and landscape; zero reported browser/HTTP errors, storage unchanged. Runtime telemetry confirms core/river/stone occupied-house counts 2/4/3 for this snapshot, cave and estate groups activated; visual captures artifact 17179085465 not inspected by this review. A3b adds forest255.js (c53e515) using deterministic geographic cells and the northern brush shader, protected road/shore/settlement/lot areas, camera-local loading; wood255 attaches outer update without modifying existing north generation. landmarks255.js (3ea7950/d195d06) restores selected legacy anchors: east stone arch, sanctuary ruins, three original tent meshes, hunting lodge, lake landing and core farm plots with actual farm count. Entry mounted 3ee1ce6. Strengthened browser smoke 64ecfda checks landmark/region activation and woodland coverage/pending cells. New A3b runtime not yet verified; crops are static depiction, not growth/harvest, lake boat/island tree/remaining old details, dynamic actors, night/undead and expanded map still outstanding. No claim of full recovery, art acceptance or physical iPhone performance. Next check A3b CI and captures, resolve geometry/camera/streaming issues, complete legacy migration before expansion foundation. No Work use or canonical state writes.


### MASTER-014 · A3b verification / A+ expanded territory · 2026-12-18

A3b browser CI 50190192488, job 154785241553, passed all 17 views; up to 490 active regional trees and 78 draw calls in sampled views; captures artifact 17178788287, not visually inspected by this review. A+ first expansion implemented: expanse255.js (1bfdb24/3528e67), world255.js (fbbc6a7), terrain255.js (91c1582), forest255.js (0fe9c2b). Canonical legacy bounds 288×237 retained in simulation; exploration presentation bounds 448×377 (168896 square units vs 68256, ratio 2.4744). New terrain/woods and six provisional connecting trails/destination presets, proposed site reservations for future castle/enchanted forest/dragon/mages. No new architecture/inhabitants/magic, no canonical state mutation. Existing coordinate transform unchanged; old terrain sample lattice retained, extension height uses old surface within 5 units of boundary, new wilderness blends beyond. New trail clearance can alter selected old woodland rows near corridors. Bounds are not proof of usable area: test check-expanse.mjs a8f40ad estimates dry and low-grade surface area, route grade and wet samples, coordinates and woodland; no NPC navigation acceptance. Workflow 2e0f33d includes numerical and 23-view browser verification. Results pending; no claim of expanded map acceptance, visual review, public preview or physical iPhone performance. Next check expanded-world workflow, fix any terrain/route/streaming issues, confirm usable geography against owner minimum and complete outstanding old-world life/night work. Work usage zero.


### MASTER-014 · A+ expanded map verification / B1 real home-return planning · 2026-12-18

A+ initial CI 50251459041 failed in forest generator due to loop-index shadowing; fixed 3b01eb8. CI 50251642013 job 154988185746 succeeded on corrected runtime: 23 browser views, zero reported console/page/HTTP errors, unchanged storage, captures artifact 17206702847; no physical iPhone or artistic approval. EXPANSION255: canonical rectangle 168896 vs 68256 (2.47445×), 42112 sampled positions, old raw height error 0, old protected north sampler error 1.78e-14; sampled dry surface 164652, low-grade dry area estimate 140060 (new 88392); 6915 regional trees generated (4626 new). New trail extension samples wet=0, but max grades on several corridors 1.179/.804/.658/.528 need repair before resident navigation accepted. Camera exploration passes, NPC expansion not implemented. B1: golden/village255.js 144e674/66eb86f preserves original planner and adds actual homeward travel budgeting before day fraction .66, bounded individual bedtime, complete-action acceptance with rollback of rejected actions/reservations/social pairs, courier and storm-watch return budgets. life255.js 0b7011d mounts it in northern actors and exposes peer/slot/needs/homeLot telemetry. Synthetic roster test tools/014/check-life.mjs 83664dc, workflow e994825 tests 180 full day plans and regression browser runtime; not yet passed at checkpoint. Current life pass applies to northern residents only, not witch/cat or remote districts; weather interruption and actual door/visual quality require additional checks. No change to canonical simulation/save, old build files retained, no Work usage. Next inspect B1 results, repair if needed, restore purposeful regional actors and coherent night/sky, continue outstanding migration/expansion route quality.


### MASTER-014 · B1 verified / B2 regional village life · 2026-12-18

B1 CI 50252020429 job 154989440309 passed, including 180 synthetic day plans / 232320 sampled poses, 904 planned deliveries, 546 planned social events, latest home arrival 39.5941/60 sec before deep-night .66; all 23 browser views passed, artifact 17206885893. Not a full-day browser capture or actual iPhone test. B2 adds regional-layout255.js c1335e2 (shared house footprints and door approaches, work stations, padded obstacle visibility-graph routes), regional-life255.js df5f783 (real roster/homeLot, staggered work, carry/drop, paired conversation, home deadlines, camera-independent plans for regions 2 and 3), regions255.mjs 5c1dd10 (matching architecture/props), life255.js a5d1904 (six extra reused animated actors near closest remote village, regional positions/events, no use of north-specific chop correction in remote villages). Tool and cargo models are provisional stand-ins; remote work contact and actual door alignment not visually accepted, schedules synthetic tests pending, weather change mid-day can replan discontinuously, core Willow Ford residents still absent, population visual cap and path slope/actor collision need further work. No canonical state writes. Added synthetic full-day route gate check-regional.mjs f2b58b3 and workflow 814b554. Next check results and resolve blockers; then core residents and coherent sky/night. Work usage zero.


### MASTER-014 · B2 verified / B3 core colony resident integration · 2026-12-18

B2 CI 50252688980 job 154991681179 passed: 192 synthetic regional plans, 174240 sampled poses, 3122 obstacle-clear path records, 126 social events, 1716 work stages, latest home arrival 38.1397/60 sec, all 23 browser views passed, artifact 17207370088. B3 uses existing read().people and actual routine home assignment in region 0, shared coreLayout of original liveHomes/farm lots and work props (00932a4, b1bcb66, 0d51771, ff09c9b), reuses bounded local animated actor pool across core/river/stone. No changes to canonical economy/save. Added 64 synthetic core plans (2/4/8/16 occupied homes, clear/major storm) in check-regional.mjs 37a4eab. Current build B3 pending validation: actual home/path slope and water clearance, population cap, work tool stand-ins and visual contact, weather changes mid-day, performance and actual iPhone remain unaccepted. Next verify CI, fix any failed core routes and improve role visibility; then shared night sky/celestial atmosphere. Work usage zero.


### MASTER-014 · B3 verified / C1 celestial atmosphere · 2026-12-18

B3 CI 50253155058 job 154993205278 passed: 64 synthetic core plans, 741 work stages, all 23 browser views, artifact 17207715134. C1 adds night255.js ea6ddf1: shared day fraction, procedural sky gradient, twilight, deterministic stars, moving moon and weather attenuation; instanced lantern bulbs and one pooled regional light plus existing witch hearth. Entry255 updates 8052edc/7259776/593d152: actual clock lighting, horizon sky preset, moon projection telemetry, moon-oriented directional light with bounded shadow refresh. hearth-255 ffbd5f5 adds paused actual dawn/dusk/night starts, no canonical state writes. Browser gate d496114 adds sunrise/sunset/midnight screenshots, correct phase, visible projected moon and ordinary resident indoor check. C1 browser and visual acceptance pending; sky is stylized, not astronomical; local lantern placement and cast shadows need review, ground-level morning mist and full night creature life/undead remain unfinished. No physical iPhone test or public deployment claim. Next read C1 test output, fix defects, review screenshots, then restore night creatures and cemetery. Work usage zero.


### MASTER-014 · C1 verified / C2 cemetery and nocturnal creatures · 2026-12-18

C1 CI 50253755065 job 154995137729 passed: 23 world views plus real paused dawn .015, dusk .51, midnight .75; SKY255 midnight stars=1, moon=1, moonInView=true, ordinary residents indoor assertion passed; artifact 17207562121. No pixel-level or physical iPhone acceptance. C2 cemetery255.js 6e1dda9/10ad9c7 adds four grave plots beyond the original eight markers, independent deterministic rise/wander/retreat windows, local closed walking loops and procedural stylized undead, plus bounded legacy vampire patrol. Mounted in entry255 856b169/95f45a1; cemetery preset. life255 c230f9e/b6cbbbb restores vampire via existing animated hooded model and old werewolf habitat via staged Wolf model. The latter is a provisional quadruped stand-in, not the approved human-to-werewolf transformation or moon howl. Vampire exterior patrol currently limited to estate; no world-memory system yet. No grave destruction, canonical economy or save changes. Paused graveRise/Return starts 94b20d6; numeric check-cemetery.mjs 1feb337 and browser captures/assertions 8fff780, workflow d24f87e. C2 test pending, actual emergence/terrain fit and character aesthetics need visual review. Next verify C2 and remaining gates, assess publication of a single owner-review build, then artistic polish and physical iPhone validation; do not mark MASTER-014 complete yet. Work usage zero.


### MASTER-014 · C2 verification / consolidated owner review preparation · 2026-12-18

C2 CI 50254508882 job 154997638022 completed successfully. CEMETERY255: 120120 samples across 30 days, 3534 rise, 25253 wander, 3906 retreat, vampire 11700 patrol samples, max grave drift 1.46, min sampled ground 6. Browser observed dawn buried=4, .60 rise=1, midnight wander=3, .93 retreat=3; vampire/werewolf night active, daytime inactive. All earlier regression checks also passed. Artifact 17207317234 (captures, not independently visually accepted). Created tools/014/check-deployment255.cjs 33163ff and .github/workflows/owner-preview255.yml b0811a2 to compare public branch content hashes against checkout and smoke five actual deployed views (cottage, settlement, new forest, night sky, cemetery). Run 50254948942 pending. Candidate URL https://master-014-world-reintegration.live-world-engine.pages.dev/preview/master-002/hearth-255?view=witch&season=summer&start=trade&v=255 is inferred from established branch preview scheme, not yet verified by public browser; direct web access unavailable in this turn. Do not mark published/accepted until exact source and public browser pass. No further runtime additions before owner review. Remaining gaps: art, terrain/path grades and visual collisions, occupation props/contact, full creature design, additional legacy details, world memory, physical iPhone performance. No main merge or Work use.


### MASTER-014 · Owner preview URL correction · 2026-12-18

Owner screenshot confirmed deployment gate 50254948942 failed. Job 154999094056 logs: all fourteen expected files returned HTTP 404 in six attempts against the 30-character full branch alias. No public browser launched; local C2 pass is unchanged. Cloudflare Pages branch aliases have a reported 28-character cap (Cloudflare workers-sdk discussion 13547); corrected PREVIEW_ORIGIN to https://master-014-world-reintegrati.live-world-engine.pages.dev in aed652b, rerun 50255411132 pending. This is a plausible URL correction, not yet proof that deployment exists. No runtime edits or Work use; do not merge main. Next verify exact source hashes and public browser, if still 404 inspect Cloudflare deployment status/branch controls and build quotas before another release attempt.


### MASTER-014D · D0 · Survey Build 255 across the expanded map · 2026-12-18

Isolated branch master-014-art from cd9413c. Build 255 remains unchanged. [Baseline survey](evidence/master-014-art/before-metrics.json) and 27 matching before-*.jpg frames captured from one summer trip using WebKitGTK software GL and the actual focus selector. The approved cottage has terrain paint and silhouettes absent on outer ground. Several distant views render black ground on this driver. The other villages repeat facades and the estate camera misses its new graves. Next apply continuous paint, fix black fragments and add a view-local forest floor. No device claim or promotion; no new dependencies.


### MASTER-014D · D1 · Continuous tracks, soil washes, shoals and canopy shade · 2026-12-18

[WebKit pass](evidence/master-014-art/floor-metrics.json) of the Build 256 fork. Tested seven viewpoints. Previously black soil now rendered in the same software WebKit at fields and far valley. New depth interpolation retains 255 triangles and clipped shoreline, separate material outside painted northern bounds. Shared coverage raster for projected paths. First visual pass still grainy, bridge untrimmed, grass missing. Next tune brush intensity, replace hovering crowns with trunks, build undergrowth and regional plant mixes. No original runtime changes, no device or deployment claim.


### MASTER-014D · D2 · Bounded forest floor, root systems and regional planting · 2026-12-18

[13 browser views](evidence/master-014-art/green-metrics.json) under WebKitGTK portrait. Added camera-local 14 m chunks, deterministic branch/trunk and rock batches, seasonal grass, ferns, blossoms and shore plants from approved atlas. Trunks follow the same sightline mask. Max 56 garden chunks, 128 forest cache entries, distance-based instance count. Verified D1 HTML identical to live branch alias. Next strengthen six ecoregions, improve houses and workshops, trim bridges, frame known landmarks, renew shadows and night. Device performance unverified.


### MASTER-014D · D3 · District architecture, lit porches and camera-relative shadows · 2026-12-18

[WebKit test](evidence/master-014-art/town-metrics.json) of the four villages, farms, graveyard, bridge, work, cottage and lake. District buildings use the existing House_1, House_2, Inn and Blacksmith meshes with styled roofs, additions, garden borders and props. Reframed views and added camp presets. Sun shadow cache now follows the observer. Visual findings: one northern lot needs the original fourth shell restored independent of household counts, farm rows and decks still bare, sky edge fog mismatch. Next finish district anchors and outlying geography. No changes to canonical homes, routing or clock.


### MASTER-014D · D4 · Fit bridges, grounds and outlying landscapes to the existing map · 2026-12-18

[29-stop WebKit survey](evidence/master-014-art/all-metrics.json) of one continuous world, with representative all-*.jpg frames. Three decks profiled on the original samples. Retained all three camp shelters, four northern lots (housing assignment is still simulation-owned), old sanctuary, cave, graves, farm count and expansion. Added local planting, tools, farm rows, island willow, ward gate, stonework and six regional compositions. No economy write. Review found stepped handrails, abrupt horizon, stone caps and trees to revise. Next finish atmosphere, artistic corrections, four-season and deployment checks. No physical iPhone test or approval.


### MASTER-014D · D5 · Seasonal light, horizon, dawn ribbons and moon over the forest · 2026-12-18

Twelve real WebKitGTK portrait captures, including [spring at dawn](evidence/master-014-art/buds-witch.jpg), [summer night](evidence/master-014-art/moon-sky.jpg), [autumn](evidence/master-014-art/ember-trail.jpg), [winter dusk](evidence/master-014-art/snow-world-lodge.jpg). Sky fades to the actual scene haze. Added bounded near-ground mist, snow, fireflies, warm nearest hearth, twilight and moon colour. Asset SHA and Chrome touch/deployment CI added, pending; candidate https://master-014-art.live-world-engine.pages.dev/preview/master-002/hearth-256?view=witch&season=summer&start=trade&v=256. Remaining visual work: shoreline foundation, stepped rails, mountain and grove silhouettes, warm window spill, far occlusion; rerun validation. Do not promote.


### MASTER-014D · D6 · Profile the rails, shore foundations and silhouettes · 2026-12-18

Read back D4 b2118ac and D5 02bcdb6. [Bridge](evidence/master-014-art/last-world-bridge.jpg) rails follow individual segment grades. Lowered waterside foundation and added supports. Replaced rigid planted tree canopies with layered cottage brush clusters; fuller grasses, reduced scattered rocks and scalloped snow peaks on the [ridge](evidence/master-014-art/last-world-ridge.jpg). Verify full WebKit trip and live Chrome SHA, update owner gallery/remaining work. Four actual northern building shells preserved independently of occupancy. Preview only.


### MASTER-014D · D7 · Review atlas and mechanical regression record · 2026-12-18

[Mobile atlas](evidence/master-014-art/index.html) with WebKitGTK portrait review, 27 district comparisons vs Build 255 (some revised compositions), 2 additional camp views, 12 light and season views. [Final D6 trip](evidence/master-014-art/last-metrics.json) of 29 stops, min eye clearance 4.589, up to 108 draws and 196243 triangles at sampled stops. Clock paused during trip. [Mechanical checks](evidence/master-014-art/invariants.json) via node tools/014D/invariants.mjs passed, includes unchanged simulation HTML apart from release references and original synthetic planner tests. D5 public Chrome CI passed #50260704084. Next confirm exact D6 release on Cloudflare, verify gallery and handover. No physical iPhone measurement or merge.


### MASTER-015 • Interaction pilot 256i • 2026-12-19
Branch master-015-touch from D7 03818d6, runtime ea14ca7. Owner wants basic interactions on top of autonomous world for potential future gameplay. Tap an actor for live activity and follow, a district home to focus, land/water/bridge to bookmark one camera target for this session. Drag cancels follow. No writes to simulation or storage. Actor proximity picking is approximate and ignores foliage. Special buildings including witch cottage excluded. 9 synthetic interaction assertions passed in Node with mocked geometry and DOM, plus syntax checks and GitHub readback. Branch preview initially showed 256 while deploying. Verify 256i, model picking and physical iPhone gestures before promotion. Original master-014-art unchanged. Preview https://master-015-touch.live-world-engine.pages.dev/preview/master-002/hearth-256?view=world-home&season=summer&start=trade&v=256i


### MASTER-015 • First greeting • 257 • 2026-12-19
Branch master-015-touch. Runtime 50a676c. Tap an outdoor villager or witch and choose Поздороваться. A speech bubble tracks the actor. Replies depend on activity and previous greetings this session. No persistent saves, AI dialogue or schedule changes. The main and art branches remain separate.
[GitHub Actions 50483695194](https://github.com/pzk8djs77c-rgb/live-world-engine/actions/runs/50483695194) passed with checkout served locally, Chrome SwiftShader 390×844 touch. Witch tap, first greeting reply, follow on/off, home focus and bookmark creation passed. Physical iPhone, repeated greeting, return to bookmark and public asset parity remain unverified. [Branch preview](https://master-015-touch.live-world-engine.pages.dev/preview/master-002/hearth-256?view=witch&season=summer&start=trade&v=257). Next proposal is a house knock with a response based on actual occupancy.


### MASTER-015 • Door visits • 258 • 2026-12-19
master-015-touch runtime 69c0bb9, test 53eee24. Tap a district home then Постучать. After 650 ms, check the current resident plan by region and home lot including the full northern cast. Paused core startup now allocates homes even when movement is suspended. Replies only, no door animation, schedule or save writes. 16 synthetic cases. [Chrome touch run 50493117503](https://github.com/pzk8djs77c-rgb/live-world-engine/actions/runs/50493117503) passed with local checkout. House 2 silent during trade, Kai whispered at night and replied at dawn. Witch greeting, follow, focus and bookmark passed. [Branch preview](https://master-015-touch.live-world-engine.pages.dev/preview/master-002/hearth-256?view=world-home&season=summer&start=dawn&v=258) public parity and physical iPhone unverified. Next consider a resident approaching the door.

### MASTER-016 • Unified preview • 259 • 2026-12-19

Branch master-016-unified from master-015-touch a87e25e. Runtime 0eb3b9e. [Open all three features at dawn (paused)](https://master-016-unified.live-world-engine.pages.dev/preview/master-002/hearth-256?view=world-home&season=summer&start=dawn&env259=1&npc259=1&events259=1&v=259) · [Cloudflare asset parity](https://github.com/pzk8djs77c-rgb/live-world-engine/actions/runs/50522364858). Use the play button to advance time. Optional query flags, all default off:

* env259=1 enables replacement arches, rock formations, landmark pines and horizon. Use env259=gates,rocks,pines,horizon or a subset for comparison.
* npc259=1 enables session-only player relationships and speech. Only confirmed door responses count. A witch retains bespoke dialogue. No NPC save writes.
* events259=1 adds Мир → Хроника. 28 event definitions, 12 multistage chains. Choices affect the chronicle only. Economy proposals remain unapplied and the dragon cave remains disabled. Reload clears player decisions. Catch-up reuses the supplied weather and population. No new 3D actors.

Review note: winter landmark pines render as nearly solid white silhouettes, so use env259=1&env259_pines=0 for owner review pending changes. Six paired views (Chrome SwiftShader 390×844, first frame only) had 43–87 draw calls with all features enabled, with gate +13 and stone +9 versus flags off. These are not iPhone performance measurements.
[Mobile CI 50522796045](https://github.com/pzk8djs77c-rgb/live-world-engine/actions/runs/50522796045) passed on 20af730. Node 27 tests, Chrome touch with WebGL, six screenshot pairs, greetings, follow, focus, bookmark, empty house, night, sleeping at dawn, repeated knocks and opening the chronicle. Test the public build on physical iPhone before promoting.

## MASTER-018 • 2026-12-20 • P0
Branch master-018-world-rebuild from master-017-dracula at b2a310e. No changes to main, previous preview branches, clock or saved population. The active runtime is hearth-256.html → golden/entry256.js. In 161 foundation/buildings.js assembled the wheel, mooring and clock with the settlement. The 254 clearing concentrated on the northern cast. In 256–268 cottages independently fitted entire GLBs to lot extents, shrinking their built-in entrances. The clock became a bell tower and two households showed just two buildings. In 269 a second entrance was added in front of House_1 and one repeating shell replaced all 28 houses. Removed both substitutions, retained isolated wheel code, workshop exclusion, longer door reach, corrected work points and cart removal. Five layout tests passed. Captured 268 and 269 from the same camera in Chromium WebGL. Sampled standing adults around 1.4–1.5 m, witch 1.61 m including hat. House_1 boards spanned local Y .117–.641 at scale 1.76. Next rebuild the lower storeys, wheel contact and river quarter. Mobile device performance pending.

### P1a • Witch entrance and model measurements
House_1 now imports only the upper timbers, plaster and roof. The lower walls, arch reveals, threshold and single panel are built from the same ellipse. No resident rescaling. Preserved the cottage garden and raised the upper window lights, vines and crescent with the original roof. tools/018/measure.mjs sampled actual skinned vertices with visible clothes and hat in 288 poses across four model/size pairs. Max height 1.649, max idle/walk width 1.241 m. Opening 1.40 × 2.33 m at crown, 1.86 to spring line. Reviewed day front, oblique, high and side WebGL views. Pending final night and village matrix.

### P1b • Willow Ford • Build 270
The same hearth-256 page now opens the integrated world. Restored a mill, a transverse-roof house and a working third lot without creating people. Retained uniformly scaled upper meshes from the approved house set. Clock, quay, moored boat, wider market and real wheel. Test tools/018/mill.mjs evaluated transformed paddle vertices for 48 angles. Minimum clearance above riverbed 0.521 m, blade tips 0.334–0.382 m below the water plane. Layout tests 5/5. Reviewed close, front, reverse, dock and wheel views. [WebGL comparison, 268 and 269 above, 270 below](evidence/master-018/river-quarter.jpg). 259–268 features on by default, using the existing forest pines while the experimental white winter shader is pending. Next regional silhouettes, roads, physical siting, touch and render checks.

### P2 • Regional buildings and dress
Three or more silhouettes per region. The four plans retain their original populations and lot IDs. Ground walls and paired paper screens, stepped log gables and fretwork, sandstone terraces, swept multi-tier roofs, bath, crane well, cherry and bamboo garden, pond footbridge, fountain, palms and orchard. Attire is attached to the chest and head bones, refreshed when a pooled actor changes region. Dressed model sample maximum 1.716 m, measured 28 residential panels plus witch, 5/5 layout tests. Day WebGL survey caught a transient missing terrain tile on fast jumps. Prioritised loading within 21 m and reran. Pending network survey, interaction tests, frame budget and final image review.

### P3 • Connected streets, slopes and placement
Paths share the presented height lattice. Added switchbacks, graded shoulders, signposts, landing ramps, graph-derived door approaches, obstacle-aware scatter and a search for clear camp sites. Revised regional market/work offsets and steering approaches. tools/018/paths.mjs verifies 28 linked entrance paths, work and storage points, non-overlapping padded lots in core/river/stone, six physical bridge ends within .026 m, 2,549 dry trail samples and 7,200 swept wagon samples against core and river blockers. Maximum rise/run in this survey .538 on a short northern spur and .434 in the six outer routes. These are sample bounds, not exhaustive collision guarantees. North uses a separate schedule. The old routeHeight function reads the previous deck datum; the displayed rails and decks use corrected deckSegments. Next final camera QA, controls, performance and evidence.

## MASTER-020 · 2026-12-21 · P0
Isolated master-020-integration from frozen 018 P3 49ff5560c4b524de800d4f7f9e75100969b4bfd4. No entry changes. Raw A.1/C.1 from full source transfers in MASTER_020_INPUTS, B.2/D verified against the separate archives. Node 24.24 A 23/28, C 38/48. B/D math suites pass. Next repair logic before binding.

### MASTER-020 · P1 Resident logic and replay
Parent ba37605458628d85e2b23f5ed326d49155b0a9b1. A 31/31 Node pass including typed identity, family checks, spam and mid-batch replay. 40-agent 30-day run completed, no spontaneous stories. Planner binding pending. Next C.

### MASTER-020 · P2 Creature movement, regional events and callbacks
Parent f2f082662e4617fa32e177c8931ce38df5b28a8f. Node C 50/50. 60 creatures, 30 days, 15 distinct event IDs, including two flights. Authored movement corridors still need site binding. Next actual terrain.

### MASTER-020 · P3 Outer terrain and site coordinates
Parent ad2ef166ae03f39b326d6c2598e562012900a55d. B.2 and live Three scene checks passed. Measured 542.75 × 619.45 → 1170 × 1300. Preserved boundary samples via fixed shared triangles instead of dynamic edge masks, max two chunks/frame. Max sampled rise/run .385, seven waystations. Roads meet the protected border or another spur, no legacy street edits. Pending camera and site binding. Next art.

### MASTER-020 · P4 Model lifecycle and state mapping
Parent a4d6e74f942bb09cc9f142210048c0495337eb67. D pure tests plus r179 scene tests PASS, all ten kind snapshots, 40 add/remove cycles. Corrected import depth, inside cave visibility, reverse morph, actual state names, bounded inactive cache, voice triggers. Next single runtime and browser verification.

### MASTER-020 · P5 Bind calendar, residents, outer camera, creatures and renderer
Parent ffb0420faff669b89e0a0045e8a3d22a670fc9fe. Shared preview runtime on four default-off flags. Preserves planner and confirmed door answer. Local Chromium/SwiftShader hoard and castle rendered, 54 planner residents and 36 creatures. 33/33 tools/016, 3 tools/018 and 12 tools/test-* passed. Next replay, load, framing and deployed preview checks.

### MASTER-020 · P6 Connect old junctions, anchor habitats and exercise integration
Parent ade7ae5a1741014f061eab4c1c465fa2e93efc42. Node 30-day integrated clock, 12 planner residents with 36 creatures. 259200 height and speed samples. 17 events ended, 2 flights, 4 story log entries, byte-identical replay from tick 3271. 8016 approach samples, max grade .471. Load checks 50/100/250/500. WebGL mobile emulation 13 flagged views and old home without flags, tap on dragon and same-time restore. Forest canopy obscures one preset. Next clipping, old touch flow and final verification.

### MASTER-020 · P7 Share one clock, clear forest view and verify mobile controls
Parent ccf59f794c39139f1e216055f27e41efc48322f9. Parsed 55 modules. Node 114/114, B and D including Three r179 teardown, tools 014 (6), 018 (3), test-* (12) passed. Local mobile Chromium software WebGL 13 integrated views and old home, 10 demo kinds, dragon tap and restore. Legacy touch flow passed both variants. Same replay statistics as P6. No physical device profiling. Next deployed checks and handoff.

### MASTER-020 · P8 Keep dragon flight active up to return and correct demo morph
Parent ad8279e56aa3dc100409946fa8174f7c267fe8a0. Verified both dragon landings at the exact hoard coordinates. Held storm lock until return. Full verify.sh passed, 55 parsed and 114/114, 17 complete integrated events, 74177-character test snapshot and identical replay. Next verify preview delivery and record handoff.

### MASTER-020 · P9 Verified preview and technical handoff
Parent 8ba897f78920509232ae6becd625252ba81feee4. Checkpoint MASTER-020, preview branch, default flags OFF. Gameplay tree P8. Remote Chromium reported 54 residents, 36 creatures and a visible dragon. Eight HTTP payloads match the source, local rerun including WebAudio range, six-voice cap and teardown passed. See MASTER_020_HANDOFF.md for reproduction, rollback, persistence limits, remaining artwork, path coverage and physical Safari QA. No MASTER-021 changes.

## MASTER-021A · 27 December 2026 · P0
Branch master-021a-dragon-lair created from verified 576d77ea0800e6016e655e6150163084fa22d680. Read MASTER_020_HANDOFF.md. Captured the stock four-flag scene in Chromium WebGL at dawn. 54 residents and 36 creatures. [Inside](evidence/master-021a/old.jpg) · [outside](evidence/master-021a/oldext.jpg). The old batch combines two flat yellow prisms with a straight vault. Keep its source as fallback. Target only the mountain at (485, −405), using one optional lair021=1 switch alongside world019, creatures019 and creatureart019. Retain manager, schema and colony clock. Next build shell, route and surface library.

### MASTER-021A · P1 · Stone pass
Single-scene rock vault, mouth and continuous reversible camera path are behind lair021=1. The original 019 site remains registered for placement. Its old geometry and dragon art are bypassed only with the flag and all three prerequisites. CPU-built tiled stone normal, albedo and roughness channels, calcite, lamps and local shade. Inspected six real WebGL views and lowered isolated green shelves. Temporary stage without the new creature. Next treasure bed, rig, flight and interactions. No change to save schema.

### MASTER-021A · P2 · Treasury
Inspected exterior, passage, wide, close and overhead renders in Chromium. A deterministic undulating bed of individual nuggets supports 4,360 instanced coins with tiered piles, patina, silver, gold, cut gems, four hinged chests, a pearl loop, a crown, three cups, bars and twin astrolabes. One instanced draw for the coin layer. Reduced highlights after the first render. Next shape the sleeping creature against this surface, integrate its pose with 019 and check the triangle budget.

### MASTER-021A · P3 · Vesper
Original indexed mesh assemblies for the emerald dragon. Sculpted nostrils, eyelids and pupils, horns with growth rings, jaw and teeth, four articulated legs with talons, overlapping scutes, two ribbed membranes and a tapering tail. Sleep, breathing and wake deformation. Chromium views of face, profile, wing, sleep and alert reviewed. Increased the tail height, staggered the two wrists and softened scale lines after first review. No imported artwork. Next bind travel and re-entry to existing manager transitions, implement audio, lighting, staged load and end-to-end testing.

### MASTER-021A · P4 · Calendar, audio and camera
The 019 snapshot now drives a curved projection of the 17.5 m simulation leg, including takeoff, flight, banking, descent and return. Local wake on close approach or hit-test. No duplicate dragon or private RAF. The original sound toggle unlocks the existing WebAudio context and voice budget. Filtered breath, wing strokes, rare growl, coins and feedback delay. Local shafts and suspended dust. Staged shell, treasure and character load. Detailed resources are released on exit and the remaining shell is released outside the region. Original 114 Node tests passed. Next review the exterior, exercise touch through the full transition, check motion geometry and compare the published scene.

### MASTER-021B · P0 Preserve 021A baseline
Parent 3bf395d4901a83033ab03bc0b113aec96f08210f. Verified the source branch and the complete tree e9aa3ccd7032d4ef33790602b5c7ea8b4cb17937, history and P0–P4. The unmodified parent remains the rollback point. Next finish lair framing, validate motion, then build only castle_highlands behind castle021=1.

### MASTER-021B · P1 Finish lair travel and frame Vesper
Parent 82e626a4ff6a4028f969a2c0c60e5c32a0818991. Retained Vesper. Increased portrait distance, bounded the upper orbit, blended approach speed, widened the bend, lowered descent speed, added stereo panning and stone/metal detail. tools/021b/lair.mjs ran 2400 motion steps from manager through eight states and return. Zero contacts in 3178500 wing vertex samples and 2670 static camera samples after corrections. Chromium exercised touch entry and stop. Browser lifecycle test entered and exited twice, released 35 tracked detailed geometries, 42 including the shell and zero nodes remained. Offline audio used six voices and asymmetric stereo power. Samples are not an exhaustive continuous collision proof. Next castle_highlands only.

### MASTER-021B · P2 · Kestrel crag, rising road and citadel
Parent 27d3bcfc1902fa36f3dfd9148a95a982b1d1679d. Independent castle021=1 with world019, creatures019, creatureart019. The old west road meets one continuous curve (max measured centre grade 0.304 over 1000 samples). Terraces, lookout and camp, drawbridge, gate with portcullis, curtains, tower gallery, heraldry, local surface atlas and seasonal shader. Reviewed Chromium WebGL day, night and winter. Reworked the retaining face after the first pass. Next P3 furnish the courtyard and keep a clear gate axis.

### MASTER-021B · P3 · Working court and garden
Parent 5c4ffebf1686f1f6c234471a7d94d2f2f273a479. West stair and barracks, horses and stalls, workshops, smith hearth, weapons and range, mess table, well, garden, cart and instanced barrels. Added local contact shading and shifted the forge camera after a tree occluded the first WebGL inspection. Next P4 equip the original four knights.

### MASTER-021B · P4 · Four articulated harnesses
Parent 5cb9fd3f61bc81ac58b8b584f2c812bbf50ad070. Commander, lancer, patrol and bowman bind to knight0–3. Curved plate, mail, brass fittings, coats of arms, layered gait and job channels. Dry run exercised all four rigs for 450 frames, 18,236 triangles in total. Original art stays in the flag-off path. Next P5 route those IDs on existing simulation ticks.

### MASTER-021B · P5 · Single-clock guard rotations and station paths
Parent 260fa05805b2fbfe0b9b82cfb3998fc7a9db4b8c. Optional knight routine runs inside creatures019, route cursors stored with the original four creatures. Ten simulated days, 9600 actor samples, 11 states, maximum step 0.453 m, exact roundtrip. Corrected the well bypass and sentry wait. Sampled checks cover the arch, principal buildings, well and targets, not all prop or actor collisions. Next P6 camera, seasons and local audio.

### MASTER-021B · P6 · Eight views, knight tracking, seasons and local sound
Parent 8494d47869dbd32aac67287f94b92a5bd3d7b9bb. Eased routes, orbit, pinch, tap or cycle knights, snow and blossom, torchlight, birds, drifting smoke, gate and work cues on the shared 019D mixer. Adjusted forge endpoint after the camera test caught 14 intersections. All 8960 preset sweeps now pass against proxies. Two Chromium controller cycles released 108/108 geometry objects. Stereo OfflineAudioContext rendered both channels at a peak of six voices. Next P7 verify revised tracking and fog in real WebGL, optimise, publish gallery and launch URLs.

### MASTER-021B · P7 · Ship the highlands and WebGL gallery
Parent 63331b061645dc936e9f97c53116f5f4d1d4b083. Reviewed 29 engine captures. Distance culling and courtyard occlusion, textured flames, layered mountains, camp dressing, revised camera and snapshot migration. Reran controller disposal (112/112), touch, mixed audio, guard and dragon tests. 020 verification passed, 114 tests. See MASTER_021B_HANDOFF.md for evidence and rollback. Next validation within 021B is real iPhone Safari profiling and acceptance of the artwork. No hardware FPS claim. No work on 021C.

### MASTER-021B · P8 · Free-roam entry and wider camera
Parent a10bc0e18f6a6d124911e674260345f5a6071da2. Follow-up to iPhone field report on a10bc0e. Keep the existing one-finger pan. Raise wide radius 40 to 144 for the expanded build, retain pivot under pinch and twist, add overview and near-site actions even without a menu selection. Range test reached 144 with stable centre. Integration runs are in progress. Next fix dragon articulation and liftoff.

### MASTER-021B · P9 · Rebuild forward neck pose and flight
Parent 7300001e539666f331951e5287c39ead2d17b513. Restored after interruption from P8. Separate neck pose, matching skull, bilateral wings, ground clearance, takeoff impulse and tangent-driven bank on the existing clock. 2400 frames and 3178500 wing vertex checks with zero shell contacts. Next dress approaches and address vampire manor.

### MASTER-021B · P10 · Highlands roads and gothic estate
Parent b7669a8f21e85e978e0847fdcb3ce363b0600d5f. Add streamed roadside groves, rocky outcrops, wildflowers, seasonal ground and trail shading. Rebuild vampire_manor with masonry, tracery, wrought iron, garden and windows. Keep legacy fallback paths021=0. Verified approach and return with emulated touch, 114 tests passed. Next review culling, daytime and night frames and publish updated WebGL evidence.

### MASTER-021B · P11 · Clear the west road and blend thresholds
Parent 5d1f8055926f6067a02806a4b2be705c3eaba4f3. Exclude meadow256 growth within outer carriageways. Grade the approach to the cave, lower the camera target on the apron and pave the estate gate. Range 144 and 3178500 wing checks passed again. Next publish the screenshot review, then verify on hardware.

### MASTER-021B · P12 · WebGL review of the highlands
Parent 5b5739560606d20b38da5e76e72f7577c4d562c9. 12 real WebGL captures at evidence/master-021b/updates/. Verified cleared west road and paved entrance after P11, reviewed mobile entry, day and night estate and 6 sampled flight poses. Chromium touch replay reached hoard, paused and returned. External test runs do not establish iPhone frame times, real Safari gestures, physical dynamics or subjective audio quality. Next device check on iOS, no 021C.

### MASTER-021C · P0 · Baseline
Parent 192120f80b5ec5c624f1a4da3d3a37ff308c5e8a. Verified 021B P12 tip at 192120f. No later changes on source. Backup branch backup-021c-before-continuity points to this untouched commit. Isolated reference checkout for WebGL comparisons. Keep hearth-256, runtime020, shared clock, saves, colony and local Three.js. Next P1 survey the expanded lattice and routes.

### MASTER-021C · P1 · Survey the routes
Parent 8f2b3e946f4735146c1e149b59f23b641871f214. 25 Chromium WebGL views at 640 × 402 of untouched 021B in evidence/master-021c/before. Survey reached all outer destinations and the four compass sectors, with mobile tests reserved for P9. Bare southern and northwestern ground, hovering tufts at the margins, geometric crowns, a hard road end at the graves and heavy dawn fog in overview. Camera and simulation share the original hearth-256 entry. Next P2 replace selective ring masks and fix placement.

### MASTER-021C · P2 · Layered woods and heath
Parent 5d14510b8168abdf89b5ac8e1a8defb50103f76d. Shared painted canopy atlas, rooted trunks in five species, low herbs and deadwood, eroded rock clusters, local CC0 albedo and tangent normals, seasonal weathering. Use nature021c=0 for the prior surface. tools/021c/nature.mjs surveyed 2021 plots including exclusions and core. 42179 tree roots lay on the lattice, minimum edge clearance 2.26 m. Next P3 finish and inspect the road network.

### MASTER-021C · P3 WIP · Protect links and wire road weather
Parent 6d7ede3eb4b861fc877e8169d1e512eaa86495dd. Resumed on verified P2. Added roads021c and rain routing, a fast rejection for the inner part of the valley and a reproducible clearance and grade test. 10445 centre samples on the 019 links, max grade 0.471. Legacy paths passed 28 doors, six bridge ends and two journeys. Next P3 finish paving, verges and approach props, then verify the rendered connections.

### MASTER-021C · P3 WIP · Roads, turnouts and basalt ridge
Parent 4dd2b814d879a69d89158ad227016328f501f2df. Node loaded all 29 route lines, 7 roadside stations and 7 signs. Added terrain-following shoulders to the lair and open branch fans on the outer approach. 2670 camera checks and 3173610 wing probes passed against the cave shell. Next finish individual approaches and inspect full WebGL views.

### MASTER-021C · P3 · Highlands, turnouts and station approaches
Parent 99f98b1c6c7286e51a875202d553a8a9eb760b33. Two actual WebGL passes covering the pass, highlands, west road, estate, spire and graves revealed a sharp castle join and exposed ridge edges. Extended the basalt foothills and paved the bend. tools/021c/roads.mjs reports 28 lines, 3235 links, 101 props, minimum tested clearance 0.122 m, 158 sector loads and zero remaining tracked geometries. Height gap at the ascent now 0.000534 m. Next P4 navigation on the same roads.

### MASTER-021C · P4.1 · The illustrated valley
Parent 87618c64012bcb7d5adac7de0e32e30537f4021f. Atlas at atlas=1. The paper layer is built from terrain, water, bridge decks, districts, connecting roads and the castle spline. Landmarks use the picker and actual presentation coordinates. Chromium layout fixture checked 25 places at 390 × 844, 320 × 640 and 844 × 390. Round trip error < 3e-13 m. Adjusted blank margins and central labels after inspection. Next P4.2 touch navigation, selection and live positions.

### MASTER-021C · P4.2 · Interact with the world atlas
Parent 76c499d10e8622e1027214eb1dfd3a76b06f084e. Map supports drag, pinch, tap to choose sites or terrain, recenter, three ranges and optional live simulation markers. Local WebP ink layer with procedural fallback. chart.cjs passed touch selection, zoom, marker toggle and roundtrip for 25 sites at 390×844, 320×640 and 844×390. Next P4.3 camera and flights.

### MASTER-021C · P4.3 · Orbit, regional labels and cancellable atlas flights
Parent 91a325e0ea9ab65650b8e361a82789a3cefeb7e9. camera021c=0 restores range 144. New limit 184, absolute pinch radius, terrain and building checks, destination prefetch, focus-based terrain streaming and handoffs for castle and cave views. node tools/021c/navigation.mjs passed a half-turn, pinch and 3,600 flight samples over five destinations, minimum measured eye clearance 10.39 m on that course. Full render inspection at P9. Next P4.4 tracking.

### MASTER-021C · P4.4a · Select residents and creatures on the atlas and in the world
Parent b3c086ab136901a5d5ada4cda55bde6f27ee3a4e. cards021c=0 rolls back portrait selection. Descriptions use runtime roles, professions, activities and known homes. tools/021c/cards.mjs verified 38 distinct IDs and an unchanged simulation snapshot. Next P4.4b persistent observation.

### MASTER-021C · P4.4b · Track stable actor IDs and garrison roles
Parent 5583d340ed3db0f6bbf3b941a4c108f2294de577. follow021c=resident or merchant268, follow021c=0 disables. Prediction, braking, shelter stop and reacquisition passed tracking.mjs. Navigation regression 3600 samples, minimum clearance 10.39 m. Next P4.4c continuous dragon views.

### MASTER-021C · P4.4c · Five dragon viewpoints and cave handoff
Parent 965c03d7a8a9c6091e2af1fd9298122d5cc729de. follow021c=dragon selects the lair rail and a chase orbit driven by the rendered animal. Five angles, two aspect ratios, 2430 samples, minimum camera-to-aim distance 12.00 m on chase.mjs. Next P5.1 rig and gait.

### MASTER-021C · P5.1 · Emerald dragon articulation and planted gait
Parent baf6a6fb386f44c58ccff2a1b2a731b92369d24b. Original mesh, joint-limited motion, planted feet, weight shift, eye and sleep animation. motion021c=0 restores previous motion. gait.mjs reported 254/254 supported walking frames, all four feet, planted displacement below 1e-6 m. lair.mjs 2670 camera samples, 3173610 wing probes without shell contact. Next P5.2a launch.

### MASTER-021C · P5.2a · Weight transfer, downstroke and ground response
Parent 0a43c878afc5ee2bfce49dce0bc46f983cb4ab38. launch021c=0 disables. takeoff.mjs detected wing opening, squat, downstroke and lift on frames 5/12/23/27 at 24 Hz, lift-off at z=26.99. Updated gait 213/213 supported, no cave shell contact. Next P5.2b flight dynamics.

### MASTER-021C · P5.2b · Integrate wind, lift, drag and momentum on the flight corridor
Parent 01e8841e7e10eae188971fbb5f4c97a658089b77. flight021c=0 disables. forces.mjs on continuous creatures019 data, 5.49–14.27 m/s, 0.43–0.96 Hz, 149 gliding samples, minimum centre clearance 2.24 m, lair.mjs no shell contact in 3173610 wing probes. Next P5.3 landing and return.

### MASTER-021C · P5.3 · Cushion landings, fold wings and settle the hoard
Parent 6614b6f3a9cd4ae8125d39817623f4f8ef25124b. landing021c=0 disables. motion.mjs completed five full returns to sleep over 19986 ticks (15604 asleep), six strides on the return, 149 coin updates with matrix restoration. gait.mjs 277/277 support frames. Next P5.4 repeat visits.

### MASTER-021C · P5.4 · Repeated entry, interruption and release
Parent 4387697cc326a5b97dedbfdd6c0b7fd9649db6a6. cave021c controls arrival timing and reactivation. Chromium mobile fixture visits.cjs passed 10 consecutive entrances and exits over 8037 camera updates via picker, atlas, manual button and dragon tracking, including mid-journey pause, flight, zoom changes, touch and release. 470 disposal notifications, zero remaining scene nodes. Frame evidence follows at P9. Next P6.1 travellers.

### MASTER-021C · P6.1 · Horse cart, market deliveries and seven travellers
Parent 0c47f529d6c24321642cb6fd9ace91b7a54cd9e2. life021c=0 disables. Reused the colony calendar and local GLB models. wayside.mjs passed 10 days, 20 delivery checks, 190 conversation steps, 16793 road samples and both scouts returning to the keep. Next P6.2 habitat.

### MASTER-021C · P6.2 · Wildlife clearings, waterfowl and flocks
Parent 85a5381669b94dc13d121c954cd539d7371467fd. Existing habitat samples drive deer, foxes, wolves, hares, squirrels and birds. wayside-glades.mjs passed 960 seasonal samples, land at least 0.321 m above water, 1.2 m road clearance and zero residual nodes. Next P6.3 reactions.

### MASTER-021C · P6.3a WIP · Rare long flight over inhabited country
Parent d25c6df7a7414c808c4515fa56f31eb1c05c545f. Verified P6.2 at d25c6df. Every third sortie starting with the second now passes the Brod and the keep, patrol021c=1 selects the long corridor on the next flight and 0 disables. range.mjs recorded 664 flying ticks, minimum ground clearance 2.63 m, maximum step 3.79 m, minimum height 65.53 m within 32 m of the keep and return to sleep. Next P6.3a individual reactions.

### MASTER-021C · P6.3a · Individual responses to the dragon
Parent 391c79984d4d09aedf7afb59c926f4ecc8275e65. reactions021c=0 disables. Transient gestures, bounded shelter steps, animal flight and cart delay use the 019 flight and game clock. response.mjs verified ten distinct recipients along the long route including six villagers, bird, merchant, deer and commander, staggered starts and full recovery. Baseline 120095 ms in SwiftShader, 175 frames at 1.46 FPS. Next P6.3b environment.

### MASTER-021C · P6.3b · Yield, greet and shelter
Parent ac2f314123629ce03fbcdca2232b40bb9ac9475d. neighbours021c=0 disables. neighbours.mjs checked shelter, yielding, warming at a registered campfire, conversation and a return to the schedule after each response. Next P7.1 lighting.

### MASTER-021C · P7.1 · Golden light and canopy shade
Parent 9aa2aab5fb3717f8d8922243df6ec1f725fb209f. light021c=0 disables. light.mjs checked 1920 lighting states, 12 low mist cases, 16 KiB shadow mask. Next P7.2 water and weather.

### MASTER-021C · P7.2 · Moving weather, damp ground and river light
Parent f7d5e2291fe539ff82a8b9f592735f801046a983. weather021c=0 disables. showers.mjs and light.mjs passed, moisture rose to 0.884 and dried to 0.000045, zero remaining smoke nodes. Next P7.3a seasonal materials.

### MASTER-021C · P7.3a · Petals, summer greens and autumn leaves
Parent 8206a5627c66df8b293edb0f10941cd984059dac. seasons021c=0 disables. seasonal.mjs checked four seasons, 56 lights at shelters, 77 shrubs clear of roads, zero residual nodes. Next P7.3b winter festivities.

### MASTER-021C · P7.3b · Winter markets, trim, drifts and tracks
Parent 7a251dfb91046c0ae88fd8562946be5c1d1d34b7. winter021c=0 disables. winter.mjs tested 29 facade anchors, three markets, 960 samples with at most 232 tracks and no residual nodes. Next P7.4 spatial sound.

### MASTER-021C · P7.4 · Directional soundscape
Parent e440297b3ea6cf6cb1950e91c35b5b88db475a2e. sound021c=0 disables. OfflineAudioContext 44.1 kHz 3s measured stereo pan change +0.94 to -0.94, silence out of range and on mute, zero voices after disposal. Next P8.1 diagnostic tour.

### MASTER-021C · P8.1a · Foreground frame and subsystem instrumentation
Parent 1b99a2c8bdd767a10bbb66d289c0edd45558f76d. Backup branch backup-021c-p74-1b99a2c pinned at verified P7.4. diagnostics021c=1 enables panel. profile.mjs passed all five frame thresholds, percentiles and absent GPU data. CPU stages measure work on the main thread including shadow setup and draw submission. GPU is asynchronous and optional. Next P8.1b one-tap tour.

### MASTER-021C · P8.1b · One-tap 120 second Safari tour and export
Parent e3b8a6e200235dbb3870fb782fefc168f5e395e1. test021c=1 opens the start control. 11 active-time segments, 7 optional stress scenarios, explicit missed arrivals, local report, text copy with manual fallback and JSON. tour.mjs passed a 1200-sample timeline with exact phase durations and stall labels. Full WebGL run started separately. Next P8.2a graphics.

### MASTER-021C · P8.2a · Share river vertices and cull distant groves
Parent 9ae89b4cd7622355cce94ca5fd0b774da148f83c. graphics021c=0 disables. graphics.mjs verified identical positions, normals and depths within 1e-5, river vertex count 2988 to 669, visible grove objects 251 to 92 over four views, form instances 589 to 247, billboards 11131 to 11471. Original P7.4 measured 120045 ms 353 frames SwiftShader 2.94 FPS. Next P8.2b streaming.

### MASTER-021C · P8.2b · Predict and recycle terrain along camera routes
Parent f63420ef65447ff12db5ad79f1de540c6bb40586. stream021c=0 disables. streaming.mjs covered 184 frames with 6 cancellations, 4 restorations, 36 interim covers, peak cache 4 of 10, drained queue. 21 tile samples checked against source heights and normals. Next P8.2c animation and neighbourhood queries.

### MASTER-021C · P8.2c · Separate pose cadence and index nearby residents
Parent 850237e5adfa086c2b3b44019d1299f53574e149. actors021c=0 keeps per-frame posing. 10 s simulation.mjs: 600/240/120 skeletal samples by distance, 20528 candidates versus 500000, identical neighbourhoods. Cart peak centre drift 0.76 to 0.025; driver 2.61 to 1.03. neighbours, response, cart and wayside passed (20 deliveries). P8.1b first WebGL test completed 120s including local report, JSON, copy fallback, 4 layouts; 4 late transitions retained in initial report. Next P8.2d lifetime checks.

### MASTER-021C · P8.2d.1 WIP · Archive the physical iPhone baseline
Parent 0fb573ab4330542d716bde241e08d76e54b1302d. User-provided 120.01 s report in evidence/master-021c/iphone-a06655de.json. 52.45 FPS, p95 27, p99 35, worst 491 ms, 22 over 50 ms. 8/11 arrived. Prior software run missed those same three plus exit. The three longest frames were attributed to WebGL submission with medium confidence. No GPU cause proven. Next P8.2d.1 resource counters and lifecycle stress.

### MASTER-021C · P8.2d.1 · Trace uploads and audit resource lifetimes
Parent beaefc9bcc1b72482cbbecf5584c1ae450adaa65. 20 cave and castle cycles, 40 map visits, 60 flights, 20 follow, sound and season changes. Baseline retained one unloaded scene node after forced GC. No increase from cycle 1 to 20. Prior tour on this SwiftShader host also saved, 103 frames, 0.856 FPS under shared load, not a phone measurement. GL counters cover shader setup, buffer bytes and texture API calls without synchronous readback. uploads.mjs and tour.mjs passed. Next P8.2d.2 restore context, release retained references, address travel timing and drawing.

### MASTER-021C · P8.2d.2 · Recover the renderer, pace uploads and finish mountain crossings
Parent d940f5d26306a0693de28a0bd29d818b6ecd1ae1. Recovery.cjs forced context loss, changed orientation, restored the same runtime and WebGL draws, 0 JS errors. Cleared retained cave shell, first GC sample now zero. 20-cycle retest with graphics controls follows. New warm021c destination preparation, one scheduled GL job per frame, trace021c=0 disables extra counters. Gold batches 11 to 3 with all 4360 coin placements preserved. First vault021c WebGL interior test 57 to 32 calls before additional conservative rear clipping. Camera travel used to require 14.05 s in a 10 s window. Unchanged 120 s logical integration 8/11 to 11/11 using 100 ms clocks. No new iPhone result. Next P8.3a.

### MASTER-021C · P8.3a · Russian graphics and sound controls
Parent aecdcb64a7a5cce102bb74c52b084bb794f0c74a. Quality browser test passed 12 mode changes, 13 persisted settings, reset and four viewports. Settings open with settings021c=1. The test021c route keeps the P8.2c rendering budget, no cap. quality021c=0 disables. Next P8.3b sustained load control.

### MASTER-021C · P8.3b · Adapt secondary effects under sustained pressure
Parent 43d0dd0b53aac3e5b55b1d1dbf8ccb6f2b12eb6c. Single 544 ms spike ignored. Secondary changes after 9 and 18 sustained seconds, resolution 1.70 to 1.65 only after 27 s. Restore after 21 s per step. No adaptive changes in the original benchmark. Chromium module stress 14840 updates, 20 cave entries and exits, 20 castles, 40 map visits, 60 flights and 20 quality, season, follow, audio cycles. After GC 0 retained unloaded roots, 0 geometries, 0 voices, 95 listeners stable. Render target disposal was not exercised in this test. Next P9.1 regression and WebGL retest.

### MASTER-021C · P9.1a WIP · Verify real shadow targets and replay 30 days
Parent 955254182816bb83987eca1f277622f16f3ec7ce. Reserved branch backup-021c-p83b-9552541. 30 game days, 259200 creature samples, 634 meeting samples, two dragon flights, 17 events started and ended, original and restored simulations saved identically. 11 real WebGL shadow targets allocated and disposed. One texture resident each draw, zero remaining after disposal. 120 s WebGL route started independently. Next P9.1a complete suite and P9.1b route verification.

### MASTER-021C · P9.1a WIP · Preserve verification routes and raw renderer result
Parent a8cd262e6827b148901c0b726eeba343fd12ef3d. 43 regression checks passed so far. Automated capture routes added for field audit, stress scenarios and 14 sequences. Initial unmodified 390×844 SwiftShader 120 s RAF run overran to 124.895 s with 74 frames. Tour marked 6/11 completed, two first confirmations came after their deadlines. Raw data preserved without changing the physical baseline. Next P9.1a finish regression then P9.1b check the deadlines and actual frames.

### MASTER-021C · P9.1a · Finish remaining regression checks
Parent 81141639a1b234a8ce54e60988c49c35a292ccd9. Continued from check 44 in check.sh. All remaining 25 passed, including map, repeated visits, audio, shadow disposal and quality. See checks-44-on.txt. Next P9.1b audit elapsed deadlines.

### MASTER-021C · P9.1b · Version the arrival clock and add untimed travel
Parent 4395f9a1a45822d33fd3ede1dcea5bf35d20564b. tour.mjs passed all five outcomes including deadlines and skips. The normal route still uses the original 120 active seconds. rc-tour.json under v2 has four timely first confirmations and two late, five incomplete. Historical iPhone summary is v1 only, raw arrival times unavailable. stress021c=untimed is independent. Next P9.2a visual audit and high priority P9.4a launch screen.

### MASTER-021C · P9.4a WIP · Publish illustrated launch screen early
Parent 308f243ddf71d1a89ca09b6569f15d78265a07bf. Early menu at preview/master-002/world-021c uses one hearth-256 simulation and local images, supports return and separate journey storage. Menu validation in progress. P9.1b additional deadlines.cjs passed late frame, stop, background suspension and synthetic untimed cases. Next P9.2a field audit, P9.2b detail, menu button checks.

### MASTER-021C · P9.2a WIP · Preserve first WebGL field survey
Parent df4356e83ff6be7258d5035e946b5e957c62f2b5. Real summer views at fixed trade time from 8114163. Contact sheet shows unadorned tower and crypt, sparse shoulder texture and distinct ground colours. Preserve fields and infrastructure. Next P9.2b crafted masonry and matched retakes, finish P9.2a remote survey.

### MASTER-021C · P9.4a · Verify the published main menu and all launch destinations
Parent f758007c064f89f04da5c1b616af0d020ae0ca95. Cloudflare 8254e754 and branch alias delivered world-021c. Playwright tested all buttons, 15 destinations and six seasonal modes, 25 distinct endpoints, no overflow at four phone sizes and desktop. Entry uses the existing full renderer. Game state restoration still being exercised. Next P9.2b finish visual fixes and P9.2c controls.

### MASTER-021C · P9.2a · Archive the full fixed-time field survey
Parent 8b053b861ceb2040dc5b9c5b62e78afae379f7f4. 39 real WebGL views and camera coordinates under evidence/master-021c/audit, including the core settlements, bridges, roads, highlands, forests, distant sites and points between sites. The map flight shows a colour seam at the old ground boundary. Correction to P9.4a: 25 endpoint parameters and thumbnails were checked in the UI, separate remote HTTP verification still pending. Next P9.2b detail and matched retakes.

### MASTER-021C · P9.2b · Dress the crypt and observatory in local masonry
Parent cd8952d2133d801d042d69814d1a11020d228c95. craft021c=0 disables. One shared additional batch per site. Existing paths and waypoint IDs unchanged. Survey matched at the same camera, summer and trade time. Tower 74 to 75 calls and 80610 to 84944 triangles. Cemetery 47 to 47 calls and 80026 to 84512 triangles. Closeups and matched views under polished/. Next P9.2c controls and further terrain seam review.

### MASTER-021C · P9.2c · Compact phone controls and verify touch gestures
Parent 8866f176734e8750c0180a37e38381069d3eed76. Chromium emulation 375×812, 390×844, 430×932 and 844×390. Real controller touch gestures tested separately from 20 WebGL UI frames. Max range 184, twist .552 radians, pinch anchor error below 6e-8, no page scroll, diagnostic stop reachable. See gestures.txt and interface.txt. Next P9.2d.

### MASTER-021C · P9.2d · Capture the same bridge across seasons, weather and light
Parent 26824789430800632c9cac87150ad02eabf10663. Thirteen WebGL samples under climate/ including wet road, festive hut, sky, snow and late light. The moon clips at the top in the low camera view. No new performance claims. Next P9.3 sequences and gallery.

### MASTER-021C · P9.3 WIP · Archive the first two continuous WebGL takes
Parent 3fc365b60092665d96d6b23507b13413b1b5c31b. Road and life runs from 8114163. Frames are sampled with fixed simulation clocks, not a real-time test. Capture includes the original seam on the western flight. Next gallery, comparison and dragon/winter takes.

### MASTER-021C · P9.3 WIP · Publish the travel gallery and link the menu
Parent acd81e38347f4fdc627c3da7db6ac1af055a6068. Live player with episodes, time stamps, next/previous, scrubbing, land and climate sections, and matched comparisons. Menu uses the new location and climate thumbnails. Chromium menu test checked 25 full world targets. Four touch test sizes passed travel to the pass, follow and cancel, enter 1 then exit 0. Next complete dragon and winter takes, seam comparison and resume validation.

### MASTER-021C · P9.4a · Restore the validated simulation clock across pages
Parent 6c454e696e165a35d78e688897b0f0de77772a46. A saved day differed from the freshly opened page and triggered Calendar mismatch on Continue. Align the live clock after checking both payloads. Node journey.mjs reproduced the defect and now passes earlier and later saves plus rejection of a malformed sidecar. Next verify actual menu round trip and finish P9.3.

### MASTER-021C · P9.2b · Blend the outer moor into the legacy terrain
Parent 65a8c49b72f4f1ea327392dc7e0f065e241ca744. Flight to the castle at 4.9 s showed a diagonal straight edge. Both land shaders now derive a mottled margin from the same world coordinates. No additional pass, textures, or density changes. Disable with seam021c=0. Matched eye and focus confirmed in newroad/match.json. Next cave junction and gallery completion.

### MASTER-021C · P9.3 WIP · Follow the emerald dragon from sleep through return
Parent 25296fe93b745fbbc19e8d02e393531e55d06cb8. 29 sequential WebGL samples between 43 and 269 s including the first wing stroke, landing and return to gold. Vault audit repeated with the same 4360 placements. Visual defect spotted at the square edge of the pass surface. Next capture the corrected junction and festive take.

### MASTER-021C · P9.4a · Verify resume at the cottage across browser navigations
Parent 9431d061d270454fc448a7cd737366c29e0e8769. Menu round trip passed twice, recovering witch, camera [2,4.48,13,.4,.7], 2x and winter. Two simulations and controlled RAF, no WebGL submission in this regression. Menu thumbnails and all 25 launch URLs verified at five viewport sizes. Next complete P9.3 then P9.4b.

### MASTER-021C · P9.3 · Publish all fourteen episodes and the P1 comparisons
Parent 81bce779605638c94366e7d5a9bb6eca382dc521. 81 frames checked for timeline continuity inside episodes, map, follow, flight phases and reactions. Gallery controls and every image decoded in Chromium. Five viewport layouts. Footage from 8114163 is explicitly labelled. See gallery.txt. Next P9.2b detail follow-up at the pass, then P9.4b.

### MASTER-021C · P9.2b · Round the mountain road onto the stone apron
Parent 80d58f067f31179146cf7781ff4ec9578d8856fb. End of the road now narrows, bends into stonework and scattered shale, without changing simulation waypoints. Two matched WebGL frames at 75.6 and 76.4 s, same camera, +4516 triangles, no extra calls. Roads test passed with 7 stations, 7 signs and no leaks. apron021c=0 restores the prior edge. Next review follow camera in the tunnel.

### MASTER-021C · P9.4b WIP · Preserve controlled arrival results and acceptance handoff
Parent e8ffbfeefdc55d959ce0cfc54d6e5f16b390c80e. Earlier controlled run MODES=normal passed 11 of 11. Pass 68.6 s, entry 81.8 s, return 117.8 s. The session restarted before uploading that trace. Recreated the targeted verification and added response and console tracking to scenarios.cjs for a new trace. See MASTER_021C_HANDOFF.md. Next save the new route trace, check tunnel tracking and immutable release. Hardware status HOLD.

### MASTER-021C · P9.4b · Archive the controlled mobile route and asset audit
Parent 4b76db4d3c6596e7c561b2c047acc4592322d376. Second 390×844 controlled normal run matched all eleven arrival times. 236 successful resource paths, zero console, HTTP or request failures. First confirmation for pass 68600, cave 81800, return 117800 ms. See route/{normal,assets,shots}.json. The scripted 100 ms clocks do not measure speed. Next verify dragon passage and publish the candidate.

### MASTER-021C · P9.2b · Keep the dragon in frame through the tunnel
Parent b7cbf715e5075fa968a373f6ae4748399a2fcde5. In observer mode the walking dragon overtook the camera, blocking the lens with its wings at 69–73 s. Follow the centre line ahead of the head and blend with the exterior camera. Manual visits unchanged. rail021c=0 disables. passage.mjs passed 16 poses, viewed 5 retakes at the original times. Next check the return and final public entry points.

### MASTER-021C · P9.3 · Add the corrected dragon exit and return to the player
Parent 40b82148a3e18c134e752db8bb4245916bf7a501. 16 episodes now include 90 WebGL images. ?scene=15 and ?scene=16 open the retakes. All 9 dragon positions and day fractions matched the original simulation. Reviewed the snout, wing clearance, rear view and return to the treasure. Playback, decoding, scrubbing controls and layout checked on Chromium. Next P9.4b validate Cloudflare deployment and finalize handoff.

### MASTER-021C · P9.4b · Pin the published candidate and record iPhone acceptance HOLD
Parent fd1429e6489224fcfff6531e43a628765e3bec46. Published RC https://38ec1ef8.live-world-engine.pages.dev/preview/master-002/world-021c at fd1429e6489224fcfff6531e43a628765e3bec46. 22/22 public response bodies matched the repository on each of the branch and immutable origins. See published.txt and MASTER_021C_HANDOFF.md for results, links, flags and rollback. This commit changes documentation and evidence only. Next P9.4b physical iPhone Safari repeat of the unchanged normal route, collect v2 JSON, compare long frames and 11 actual arrivals, check gesture, audio and resume on device. No MASTER-022, no main branch changes.

### MASTER-021C.1 · P0 · Preserve the second physical Safari trace
Parent 44f3c513fc8e44aa973265f4833906e9f8f4813c. Backup backup-021c1-44f3c51. Verified 6872 intervals, 120008 ms, 57.26 FPS, 11/11 by both definitions, 59.54 FPS at the hoard. Removed user agent and absolute timestamps. Five stalls over 100 ms analysed in stalls-38ec1ef8.md. Prior baseline untouched. Next P1 warm the woodland transition.
