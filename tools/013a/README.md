# Golden Slice · checkpoint A

[Reproduce the model study](../../preview/master-002/golden/compare.html) · [WebKitGTK capture](../../evidence/master-013a/glb-sheet.jpg) · [249 baseline](../../evidence/master-013a/base-f0.jpg).

The same orthographic lens, hemisphere, key and reference box are used across all candidates. Bottom offsets, dimensions and actual loaded clips are in glb-metrics.json. Dark stone fortifications are rejected. Use House_1 for its recognisable cottage profile, remodel its entrance and fittings, keep distant trees textured and cluster them in layered mixed stands. Use KayKit Mage, hooded and bear-cap silhouettes without the out-of-place weapons. Assess fox/deer scale before use. No Mixamo or video artwork.

[Asset manifest](../../preview/master-002/golden/assets.json) lists pinned original files, input and derived digests, UV presence, joints, clips and triangles. Upstream originals retained unmodified at source revisions. Rebuild from game root with python tools/013a/prepare.py INPUT where INPUT contains the unzipped KayKit repo, the Quaternius mirror files in the manifest and qa.json (the recursive Git tree for e47a86cdc6a7c57ea8c8e515602953da2e24c50e). Repack chosen clips and meshes only, no texture recompression. KayKit license in kaykit.txt, Quaternius registry in quaternius.md. Local Three r179 GLTFLoader, BufferGeometryUtils and SkeletonUtils from mrdoob/three.js tag r179 examples/jsm, imports redirected to local vendor. MIT notice accompanies the modules.

## Read-only presentation contract v1

The existing 249 read callback supplies day, fraction, clock, weather, region population, households, food and caravan events. Bind the existing northern visualPlan and planVillage using the same cast order and identities, sample its poses without writing back. Expose {version,day,fraction,weather,actors,events} where actor = {id,name,stage,activity,item,x,z,yaw}. Coordinates are world metres and y is sampled on the visible surface. Only the canonical courier crosses the clearing. Preserve the lodge routine and wildlife timebase. No second economy, fabricated visitors or save writes. Only previously occupied areas are presented.

## Baseline

WebKitGTK software GL at 390 × 844. Summer witch preset. Day fraction 0.302 held for screenshot, separate live 92-frame scripted gesture sequence. Trace columns are time ms, calls, triangles, frontier CPU, render submission, buffer bytes, eye xyz, target xyz, radius, day fraction. P50/P90/P99/worst gap 60/79/159.2/233 ms. This is not a hardware benchmark.
