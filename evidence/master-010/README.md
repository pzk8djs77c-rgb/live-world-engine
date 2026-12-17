# Northern village verification

The [comparison](https://master-010-villagers.live-world-engine.pages.dev/evidence/master-010/) links to the build, stills, video and machine-readable data.
All images are WebGL canvas exports taken inside WebKitGTK 2.54.3 on Linux,
software GL, 390×844, DPR 1. No image generation or character compositing.

- frames.json contains the original lwe-frame details. Compare camera, target,
  lighting, dayFraction, mix, quality and ratio for each 212/220 pair.
  In the test copy, freeze the preview at day 1, acc = DAY_MS × fraction,
  visualTime = 30000 × fraction for identical scenery. Query view=logs
  or view=hearth, light=day, season=summer, still=1, quality=low, metrics=1.
  The winter image uses season=winter. The capture callback reads the canvas
  with toBlob right after renderer.render. No scene objects were staged.
- north.mp4 contains 96 frames from the yard and 96 from the market.
  Start fractions .114 and .323 advance by 1/900 per frame. H.264, 15 fps.
- trace.json records the actual ×4 simulation across three day transitions,
  separate from the locked captures. Each log row gives day, fraction, ID,
  stage, partner or cargo or tool, x and z. samples are day, fraction, FPS,
  P90 milliseconds, draws, triangles, DPR. roster.json maps IDs to names.
  controls.json records the UI run, including camera follow, weather and
  district checks. The test driver dispatched change and click events.
- Run node tools/master-010/verify.mjs in the repository to reproduce
  validation.json. This separate stress test holds the initial roster and
  stores fixed over 32 fair-weather days. It does not time the renderer.
- release.json lists SHA-256 of the tested entry, modules and assets.
  Open the last section of the comparison and run the integrity check
  to compare against the public host. The manifest excludes test files.
- WebKitGTK is not physical iOS. The cloud Chrome session could not create
  a WebGL context even for 212. No iPhone frame rate is inferred.
