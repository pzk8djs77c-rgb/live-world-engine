# Northern Forest • asset manifest 160

All 11 imported models are by Quaternius under [CC0 1.0](CC0.txt). Modification, commercial use and redistribution are permitted without attribution. Attribution is retained here. No paid content, original engine projects or external runtime dependencies are included. [Input SHA-256 values](inputs.json) identify the exact files.

* [Medieval Village Pack](https://quaternius.com/packs/medievalvillage.html) · House_1, House_2, Blacksmith, Inn, MarketStand_1, Well and Bench_1 from [public/glb/medieval_village_pack](https://github.com/trebeljahr/quaternius-showcase/tree/e47a86cdc6a7c57ea8c8e515602953da2e24c50e/public/glb/medieval_village_pack).
* [Ultimate Modular Men](https://quaternius.com/packs/ultimatemodularcharacters.html) · [Farmer.glb](https://github.com/trebeljahr/quaternius-showcase/blob/e47a86cdc6a7c57ea8c8e515602953da2e24c50e/public/glb/modular_men/Farmer.glb). The [model license list](https://github.com/trebeljahr/quaternius-showcase/blob/e47a86cdc6a7c57ea8c8e515602953da2e24c50e/LICENSES.md) covers both packs. The mirror contains skinning but no animation tracks in this file. The game drives the adapted rig procedurally.
* [Medieval Village MegaKit](https://quaternius.com/packs/medievalvillagemegakit.html) Standard, free 2025-04-22 edition, [J-Ponzo mirror and license](https://github.com/J-Ponzo/gltf-medieval-village-megakit/tree/21104b4045261c28fc312360841ed1a7b0ac8782). Prop_Wagon, Prop_Crate and Prop_WoodenFence_Single. Only the listed glTF and BIN geometry and material names are used. Upstream image maps are discarded.

## Rebuild

Place the first eight GLBs together in an input directory, check out the pinned MegaKit there as kit/. Install @gltf-transform/core 4.2.1 (MIT), meshoptimizer 0.25.0 (MIT) and three 0.179.1 (MIT) for offline processing. Run `node tools/north/pack.mjs INPUT preview/master-002/foundation/north` from the project root and compare inputs.json with the committed version. The script bakes axes, welds and simplifies parts, replaces materials with vertex paint, combines primitives and retains two bone influences per vertex on a 15-joint palette. The GLBs are a local runtime profile with custom _INFO and rig extras, not general animation libraries. The game uses its existing Three.js r179.

## Evaluated only

* The requested ultimateanimatedcharacter.html returned 404. The [correct official page](https://quaternius.com/packs/ultimatedanimatedcharacter.html) lists CC0 FBX, OBJ and Blend. [Universal Animation Library](https://quaternius.com/packs/universalanimationlibrary.html) lists CC0 and separate editions. No archive from either was redistributed. Compatibility of those animation clips with the reduced rig was not assumed.
* [InstancedMesh2](https://github.com/agargaro/instanced-mesh) @three.ez/instanced-mesh 0.3.16 MIT, peer three >=0.159.0. Bundled offline against this repo's vendor module plus r179 SortUtils. Construction, four instances and matrix readback passed (x=3 at index 3). No demonstrated speedup or GPU validation for this library. Native InstancedMesh retained.
* [glTF Transform](https://github.com/donmccurdy/glTF-Transform) runs offline only. [Medieval settlement](https://github.com/Psybernautic/medieval-settlement-threejs) has separate asset notices and no confirmed blanket repository license. No code or assets used.
