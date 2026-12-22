# STILLWORLD · Compact campaign

**18 December 2026 · Magnusoft · Chapters I–XVI**

This report records the first compact release. The [town update](Towns.md) supersedes its file sizes and checks. [See the new streets and rooms](Towns.html).

Open the [installed campaign](../../STILLWORLD-First-Light.html) in the same browser and profile to continue your journal. The [player ZIP](../../STILLWORLD-First-Light.zip) contains just that HTML file. The [editable source ZIP](../../STILLWORLD-Compact-Source.zip) includes all game scripts and packed assets. Both play offline once extracted.

| Delivery | Size |
| --- | ---: |
| Previous single file | 694.32 MiB |
| Current single file | 47.66 MiB |
| Player ZIP | 35.30 MiB |
| Portable source ZIP | 35.38 MiB |

The installed file uses 93.1% less space. Its 49,969,974 bytes include everything needed to play. The original high-resolution artwork and audio masters remain in the project for production. The story, geography, boss requirements, journal keys and ending are unchanged.

## Tiles and artwork

[Browse 131 reusable stamps](Tiles.html) · [Regional assignments](../compact/regions.cjs) · [Compiler](../compact/tiles.cjs) · [Camera and tile renderer](../compact/world.js)

The compiler stores 95 tile maps in ten groups. They include 16 crossings, towns, indoor scenes, approaches, the Copperworks sheets and 14 puzzle panels. The compiler selects the puzzle panel actually used from each nine-panel study. Distinct milestones and paintings keep their original positions and proportions.

The terrain banks hold 8 × 8 texture patterns. Each placement supplies its own color. Of the 1,197,443 placements, 281,327 use a pattern shared with another map. Most of the rest carry full-color details in tightly packed AVIF atlases, including faces on clocks, lettering, rooflines and railings. Scrolling reveals groups of 16 × 16 tiles with a margin for footsteps and moving scenery. The renderer caches four recent maps. Maps used by charts, puzzle close-ups and films can also be assembled in full. Media is embedded locally. Scrolling does not require network requests.

![The Clock Library in the compact game](checks/compact/field-15-entrance.jpg)

The close cameras in all 16 crossings, Lantern Bay in both eras, the district roads and Cinderwick use native-density tiles. Other rooms can use fewer art pixels while preserving native coordinates. Where dimensions do not divide evenly, native maps pad the outermost tile to keep the rest of the artwork aligned. The 244 other images include portraits, cel sheets, battle art, charts and film cutouts. The battle actors retain their original alpha masks. Some fine textures and enlarged portraits look softer. [The shop counter](checks/compact/bay-desk.jpg) · [Nell’s doorstep](checks/compact/bay-door.jpg) · [The Archive](checks/compact/archive.jpg)

The tile library names groups of neighboring tiles in nine regions. A stamp includes nearby scenery. To use a stamp, load `compact/stamps.js` before the scene script in the master index and copy the draw call from the library. Supply the scene’s context and art object. Map authors still control collisions, interaction anchors and depth order. This first build preserved the previous paths. The later town release adds new routes and loads the stamp library directly. The proposed Underworld changes remain open.

## Space in the installed HTML

| Part | Embedded size |
| --- | ---: |
| Regional texture banks and maps | 15.39 MiB |
| Other art | 11.28 MiB |
| Audio | 19.61 MiB |
| Game scripts, font and page | 1.38 MiB |

[Size report by map](checks/compact/size.json) · [Audio, timing and attribution](../compact/sound.md) · [Release hashes](checks/compact/delivery.json)

Use a current desktop browser with AVIF, WebP, deflate decompression and Web Audio support for WebM Opus. The 25 score tracks, 15 theater stems and three recorded voices use lossy compression. All 33 short effects retain their original MP3 data. The full master [index](../index.html) remains available for comparison with original recordings and artwork.

## Verification

- The [direct campaign](checks/compact/direct.json) reached level 40 with all 17 required victories. The [expanded campaign](checks/compact/expanded.json) reached level 42 with 33 victories, all eight personal quests and 106 chart checks. Both completed the playable morning and reloaded the finished journey. These keyboard tests used an accelerated clock, a clipped display and film skips. They do not measure human play time.
- [Browser checks](checks/compact/summary.json) covered Chromium 147, Firefox 148, WebKit 26.4 and WebKit 26.5. The [same-path upgrade](checks/compact/chromium.json) used a temporary profile and a real purchase in the previous game. Continue restored the equipment, purse, location and return to the same doorstep. No player profile was used.
- [Chapter arrivals](checks/compact/live.json) and [an Underbough walk](checks/compact/walk.json) used the normal clock. In a single Chromium comparison the title was ready in 1.48 seconds versus 6.81 seconds on the earlier file. Hardware and cache state affect that observation.
- [Map audit](checks/compact/maps.json) compared every tiled surface to its master and verified camera reveals against the completed surface. The [puzzle comparison](checks/compact/panel.json) checked a rendered panel in Chapter XV. The [32 gameplay tests](checks/compact/rules.json) returned identical output to the prior release.
- Both ZIPs passed integrity checks. The master project and the unpacked 130-file source ZIP each rebuilt the same HTML byte for byte.

## Build from the master project

The compact source ZIP needs only Node to rebuild. The master project additionally uses sharp 0.35.6 and FFmpeg with libopus. Run from the editable game folder. Choose a fresh output path for a review build.

```sh
node build.cjs ../../work/next-candidate.html
node compact/stamps.cjs
node copper/preview.cjs
node dungeons/preview.cjs
node tests/counters.cjs
node tests/field-paths.cjs
python3 -B tests/tiles.py --html ../../work/next-candidate.html --out ../../work/next-maps.json
python3 -B tests/compact-browser.py --html ../../work/next-candidate.html --out ../../work/next-smoke --shots
```

The browser tests require Python 3.11+, Pillow, Playwright and browser binaries. Use `node compact/portable.cjs ../../work/next-candidate.html` for a portable source folder under `work/compact/kit`. The optional `--masters` switch on the master build script creates a large review file. The archive in the project from the earlier Continuous Maps release is historical.
