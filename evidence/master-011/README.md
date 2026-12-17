# MASTER-011 · browser evidence

[Open the branch preview](https://master-011-roads.live-world-engine.pages.dev/preview/master-002/hearth-230?view=glade&start=morning&v=241)

Chrome via Playwright in GitHub Actions. Portrait viewport 390 × 844 CSS pixels, touch emulation and SwiftShader. Captured WebGL output on Cloudflare with camera drift disabled and metrics overlay hidden. These captures cover successive checkpoints on master-011-roads. Each link below opens the relevant screenshot. No device performance claims.

| Pages run | Frames |
| --- | --- |
| [50028819933](https://github.com/pzk8djs77c-rgb/live-world-engine/actions/runs/50028819933) | [glade](glade.jpg) · [den](den.jpg) · [manor](manor.jpg) · [road](road.jpg) |
| [50029354201](https://github.com/pzk8djs77c-rgb/live-world-engine/actions/runs/50029354201) | [stars](stars.jpg) · [crossing](crossing.jpg) |
| [50029694857](https://github.com/pzk8djs77c-rgb/live-world-engine/actions/runs/50029694857) | [lodge](lodge.jpg) · [trade](trade.jpg) · [witch](witch.jpg) |
| [50029996844](https://github.com/pzk8djs77c-rgb/live-world-engine/actions/runs/50029996844) | [ruins](ruins.jpg) |

## Simulation probe

[probe.json](probe.json) comes from run 50029354201. The test runs the frontier update inside Chrome using an offscreen Three.js scene and synthetic weather, then samples the northern planner with five residents. Eight simulated days at 240 samples per day. This is separate from the frame captures. The days array counts exchange poses at 30% of each day. The max array records peak instance counts by geometry batch from the probe camera. The route check samples each ordered pair of distinct settlements.

## Scope

The main preview file remains hearth-230. Parameter v=240 identifies the last camera and placement change. Night links use start=night, and start=trade opens just before the scheduled visit on a fresh world. An existing save, day or storm can change the outcome.

The new procedural meshes use the project's local Three.js and existing landscape. No additional downloads or third-party assets. The regional economy continues to resolve trades. Road alerts and wildlife states last for the current session. A returned potion reduces the courier's fatigue. There is no separate potion economy, persistent population ecology or combat system. The witch and estate keeper use activity schedules. The northern NPC planner is the only one with the herb exchange.
