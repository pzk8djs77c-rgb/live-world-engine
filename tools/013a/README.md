# Golden Slice · checkpoint A

[Reproduce the model study](../../preview/master-002/golden/compare.html) · [WebKitGTK capture](../../evidence/master-013a/glb-sheet.jpg) · [249 baseline](../../evidence/master-013a/base-f0.jpg).

The same orthographic lens, hemisphere, key and reference box are used across all candidates. Bottom offsets, dimensions and actual loaded clips are in glb-metrics.json. Dark stone fortifications are rejected. Use House_1 for its recognisable cottage profile, remodel its entrance and fittings, keep distant trees textured and cluster them in layered mixed stands. Use KayKit Mage, hooded and bear-cap silhouettes without the out-of-place weapons. Assess fox/deer scale before use. No Mixamo or video artwork.

[Asset manifest](../../preview/master-002/golden/assets.json) lists pinned original files, input and derived digests, UV presence, joints, clips and triangles. Upstream originals retained unmodified at source revisions. Rebuild from game root with python tools/013a/prepare.py INPUT where INPUT contains the unzipped KayKit repo, the Quaternius mirror files in the manifest and qa.json (the recursive Git tree for e47a86cdc6a7c57ea8c8e515602953da2e24c50e). Repack chosen clips and meshes only, no texture recompression. KayKit license in kaykit.txt, Quaternius registry in quaternius.md. Local Three r179 GLTFLoader, BufferGeometryUtils and SkeletonUtils from mrdoob/three.js tag r179 examples/jsm, imports redirected to local vendor. MIT notice accompanies the modules.

## Read-only presentation contract v1

The existing 249 read callback supplies day, fraction, clock, weather, region population, households, food and caravan events. Bind the existing northern visualPlan and planVillage using the same cast order and identities, sample its poses without writing back. Expose {version,day,fraction,weather,actors,events} where actor = {id,name,stage,activity,item,x,z,yaw}. Coordinates are world metres and y is sampled on the visible surface. Only the canonical courier crosses the clearing. Preserve the lodge routine and wildlife timebase. No second economy, fabricated visitors or save writes. Only previously occupied areas are presented.

## Baseline

WebKitGTK software GL at 390 × 844. Summer witch preset. Day fraction 0.282 held for screenshot, separate live 92-frame scripted gesture sequence. Trace columns are time ms, calls, triangles, frontier CPU, render submission, buffer bytes, eye xyz, target xyz, radius, day fraction. P50/P90/P99/worst gap 60/79/159.2/233 ms. This is not a hardware benchmark.

## Build 250 · checkpoints B–F

[Live pilot](https://master-013a-golden.live-world-engine.pages.dev/preview/master-002/hearth-250?view=witch&season=summer&start=trade&v=250) · [Capture viewer](https://master-013a-golden.live-world-engine.pages.dev/evidence/master-013a/) · [Results and sources](../../evidence/master-013a/README.md).

Start with the unmodified read-only simulation shell in hearth-250.html. Only the renderer import, title and error-recovery link differ from the 249 entry. The shared modules and earlier HTML builds are untouched. The renderer is isolated under preview/master-002/golden. local(x,z) = world(x−16,z+87). The northern village remains at world (38,−62). The travel path and the local paint are derived from the existing path.js. The visual adapter in life.js reads the same regional roster, fills the whole northern plan and maps four adult IDs to three KayKit silhouettes plus the witch. The lodged familiar uses the Fox rig with locally edited bind-space cheeks, tail, muzzle and eyes. Deer zero is projected from the existing fauna habitat to a small clear verge for this art test. This is a visual scale and position adjustment only. No extra residents, economy or map cells.

Art choices and limits

- Imported GLBs for the cottage, windows, props, skins, wildlife and some close vegetation. New window settings, roof, brass crest, lanterns and ivy are local art. Camera-facing instanced clusters in depth for the woodland. The brush atlas and path are built once. The existing ambient audio is opt-in. Props attach to authored hand slots. Some activities use generic interactions, with no finger IK. The curving approach, saturated warm center, layered foliage and quiet pauses are responses to the owner's two recordings. Neither recording is redistributed.
- Full mesh silhouettes persist. Small vegetation scales continuously with view distance. Mipmaps, frustum culling per block, shared skin draws and fixed buffers replace rebuilding dense meshes during a zoom. No decimated coarse character variant or global LOD rewrite. The fixed shadow map covers the cottage. Contact shade follows moving actors. Foreground canopies and trunks retract along the line of sight. Arbitrary angles may still reveal flat vegetation, occlusion, or foot slip. This is a visual pilot with one bounded camera area.
- Publication from master-013a-golden, no merge. See MASTER_013A_OWNER_REVIEW.md for the conditional owner response, with the exact device revision unproven. No final acceptance or rollout. Keep 249 frozen. Recheck touch latency, overdraw and thermal stability before increasing density.
