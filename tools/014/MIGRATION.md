# MASTER-014 integration ledger · A0

Source root preview/master-002. Branch master-014-world-reintegration starts at 619b7e0. Retain the read-only simulation shell and the Three r179 camera/material pipeline used by 254. Its 125 × 145 local height buffer and camera clamp cannot cover the geographic bounds of 249. The 249 renderer owns separate terrain, population, sky and camera stacks. Mounting both would duplicate state and draw work. Feed one expanded renderer instead. All entries below are migration targets at this checkpoint, with only the projection and route graph validated. Later checkpoints record progress.

| Source in foundation/ unless marked | 255 adapter and gate |
|---|---|
| geography243, wilds245, land, landmarks, routes230, roads230, grove242/path and camps244 | golden/world255 maps the full bounds, river system, lake, eastern arch, ridge, bridges, camps, hut, ruins and routes. Use one interpolated surface and explicit bridge deck. Verify grades. |
| buildings, live-layout, land230, world-art-001a-villages, grove242/districts248, settlements248, homes248 | Reuse home lots, farms, regional sites, clock, mill and keep identities. Replace repeated architecture, align doors. |
| hearth-254.html, world-life-221, world-life-004-log, grove242/village, golden/life254 + actions254 | Preserve saved game, food, household and travel events. Port reservations, paired events, needs and tool contact. Validate night returns. |
| grove242/world247, encounters243, fauna243, architecture247, estate247, shelter244 | Preserve danger, patrol, journeys, werewolf den, vampire route, cave, estate, encampments and animals. The legacy manor has eight tiny stone markers, not an independent undead system. Expand that same cemetery. |
| golden/wood251, art252, camera251, layout252, stations252, charms, familiar | Preserve cottage, path, wind, canopy response and widened lots. Replace small camera bounds and add wider coverage in cells. |
| seasons, atmosphere249, wild230/sky, cinematic-210, grove242/sound249 | Shared day fraction, night sky, warm local lighting, storms, region-aware audio. Test day, dusk, night, dawn. |
| hearth-render-249 and golden/entry254 | Single WebGL canvas and mobile controls, observation presets, metrics and region roster. Never mount a second simulation. |

Baseline refs and open acceptance gates are in MASTER_014_WORLD_REINTEGRATION.md. Tests at A0 only cover numeric transform reversibility and reachable routes, not visual presence or door alignment. No save writes or promotion.
