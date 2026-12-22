# STILLWORLD  ·  The eight companions

Magnusoft  /  Character art, first edition  /  16 December 2026

Open **STILLWORLD-Cast.html** in a desktop browser. All art is embedded. The viewer runs offline. For a print or art review, the eight PNGs in **references** show all 29 poses for each character on one page.

## Using the archive

- Select a set along the top. In the group view, choose a shared expression, viewing angle, walking direction or battle sequence along the bottom.
- Click a character or press **1–8** to inspect them. Click a thumbnail to stop on that pose. Hover over a palette color for its hex value.
- **Left / Right** changes sets in group view and steps through poses in detail view. **Shift + Left / Right** changes sets in either view. **Up / Down** changes characters in detail view. **Esc** returns to the group.
- **Space** pauses and resumes motion. **W A S D** switches walking directions. If reduced motion is enabled, press Play to start.
- **1×** shows the frame at its source size within the 1536 × 900 layout. The browser scales the whole layout to fit the window. Turnarounds always fit the display.
- **Frame** exports the current transparent canvas. **Sheet** saves the original PNG atlas. For exact RGBA values, including translucent edges, use the files in **source**.

## Game files

The source folder is self-contained. Start with `source/manifest.json`. Each actor's `file` points to an `actor.json` relative to the manifest. It lists the four sheets, profile direction, role, signature action and a 16-color sample from the portraits. The same colors are in a GIMP palette file. The PNGs retain their full color range.

| Set | Per actor | Cell | Grid | Pivot in cell |
| --- | ---: | --- | --- | --- |
| Portrait | 6 | 320 × 320 | 3 × 2 | 160, 320 |
| Turnaround | 3 | 512 × 704 | 3 × 1 | 256, 692 |
| Field | 12 | 96 × 96 | 3 × 4 | 48, 90 |
| Battle | 8 | 160 × 144 | 4 × 2 | 80, 134 |

Each PNG atlas has a JSON file of the same name. Coordinates are pixels from the upper left. Read cells left to right, then top to bottom. Each frame gives the source rectangle on the atlas. Its `art` rectangle is local to that cell. Draw at the destination minus the pivot. Keep the transparent padding for consistent feet and shoulders. PNGs in `frames/<set>` can also be loaded individually.

```js
function drawCel(ctx, image, sheet, index, x, y) {
  const f = sheet.frames[index]
  const [px, py] = sheet.pivot
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(image, f.x, f.y, f.w, f.h, x - px, y - py, f.w, f.h)
}
```

- **Portrait** holds neutral, joy, anger, fear, sorrow and surprise. The bottom edge is designed to meet the dialogue panel.
- **Turnaround** holds front, profile and back. The actor's `profile` records the direction they face. These views are scaled to fit each character independently. Use the field and battle sets for relative scale.
- **Field** rows run south, west, north, east. Each row holds stand, A and B. A stride uses A, stand, B, stand with holds of 150, 100, 150 and 100 ms. Some characters glide. Lateral views use mirrored artwork, so asymmetric details can switch sides. `flipSource` records flips already applied. Do not flip those cells a second time.
- **Battle** holds ready, guard, recoil, down, windup, signature, recover and victory. The side-view action faces left. The character's signature effect is part of that cel. Skill, guard, hit, fall and win are short one-shot clips. The viewer repeats them for review.
- In each `clips` entry, `frames` contains zero-based indices, `ms` holds the corresponding durations and `loop` tells the game whether to repeat. The manifest's grid tuple is columns, cell width, cell height and baseline.

## Art direction and limits

The written handoff sets out side-view Active Time Battle. The pose library previews the characters and their actions. The battle rules, timing gauges, targeting and encounter logic are still open work. The separate Road Home intro is unchanged.

The character designs follow the written handoff and the art created for the desktop intro. Hush uses the broad hat, an empty face and gestures. This leaves the question of speech open. The action names are working labels. Small costume details, hand positions and proportions vary across some drawings. Review them at game scale before locking the animation.

The new artwork was made with the built-in ImageGen tool. Each master in `raw/<actor>` has its prompt in a matching text file. The additional contact sheet supplies opposite strides for Venn and Sable. The `intro-art` folder contains earlier Venn and Sable references from this project. Use the packed sheets for predictable cell sizes. Each original image is a flattened transparent sheet.

## Rebuild and verify

No installation is needed to open the viewer or use the PNGs. To rebuild from the master sheets, run these commands from this folder with Node.js 24 and Sharp 0.35.6. Back up any edits to exports before rebuilding.

```sh
npm install --no-save sharp@0.35.6
node pack.cjs
node check.cjs
node build-viewer.cjs
```

The packer locates gutters, removes faint background residue, aligns the figures and writes the atlases and individual files. The checker compares every decoded channel of all 232 frames to the matching atlas pixels and validates all 72 clips, pivot positions and transparent margins. To update the viewer after editing a packed atlas directly, run just the viewer builder.

For optional visual checks, use Python 3 with Playwright and its browser binaries. Run `python3 references.py` to render the eight character pages in Chromium. Run `python3 test-viewer.py` to check the embedded gallery, controls, animations and PNG downloads in Chromium, Firefox and WebKit. The test rejects HTTP requests.
