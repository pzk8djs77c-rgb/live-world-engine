# MASTER-004A • Northern Forest test record

The public release is [build 160](https://pzk8djs77c-rgb.github.io/live-world-engine/preview/master-002/north-160.html?view=forest-village&v=160). The [model manifest](../../preview/master-002/foundation/north/SOURCES.md) identifies every imported resource and the offline tools. See PROJECT_STATE.md for the decision log.

## Matched comparison

| 155 | 160 |
|---|---|
| ![155](work155.jpg) | ![160](work160.jpg) |

The two screenshots above are local WebKit captures. The 60-frame comparisons in work155.json and work160.json use the same camera, summer, and 16 workers. Timings are short measurements on Linux software rendering, not iPhone benchmarks. Other inspection shots were made under different loads and are unsuitable for comparing speed. The earlier capture architecture-only.jpg intentionally has no people. walk-first.jpg and pre-lod/ are intermediate development records.

## GitHub Pages captures

| Spring | Summer |
|---|---|
| ![Spring](square-spring.jpg) | ![Summer](square-summer.jpg) |
| **Autumn** | **Winter** |
| ![Autumn](square-autumn.jpg) | ![Winter](square-winter.jpg) |

WebKit captured the square with the simulation paused during the morning walk. The season selector reached each target and returned to automatic mode. [Workshop](pages-craft.jpg) · [Northern Forest](pages-forest-village.jpg) · [River Valley](pages-river-village.jpg) · [Stone country](pages-stone-village.jpg) · [Mobile work shift](public-phone.jpg) · [Caravan on day 7](caravan.jpg).

Each of [direct](direct.json), [seasons](public-art.json), [daily routines](public-life.json) and [touch](touch.json) recorded 43 successful responses with matching content and a final WebGL error code of zero. The [save test](save.json) used a fresh, disposable local save. [Earlier builds and GLBs](origin.json) were checked separately. No hardware iPhone tests for 160.

## Reproduction

Run from the root of this branch. Python 3, Playwright, Linux WebKit and Node are needed. Set WEBKIT_BIN and CHROMIUM_BIN only for non-default Playwright executables. The Python scripts write under this directory. They use fresh browser contexts.

* `python tools/build-north-160.py --check` compares the generated release files with the 155 shell and source modules.
* `node evidence/master-004a/routines.mjs` checks the schedule and confirms the embedded simulation and camera handlers match 155.
* `python evidence/master-004a/compare.py` runs the two measured local views. `save.py` creates a disposable 093 save for a separate migration and day-step test.
* `python evidence/master-004a/pages.py direct art live` loads GitHub Pages, captures public views and validates responses against the local files by content. The scripts use the existing selector and pause controls. `touch.py` uses headless Chromium touch emulation.
