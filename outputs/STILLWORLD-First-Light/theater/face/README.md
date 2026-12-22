# Venn at the overlook

At the cut, the light catches Venn’s nearer eye. His gaze searches a little way back along the street, closes, then returns to where the clock should be. When he recognizes the hour, he catches his breath. The cloak and hair settle at slightly different speeds.

The shot is 132 frames at 24 frames per second. The camera, setting, weather and sound belong to the parent sequence. The face has no panel or border. Its upper and left edges run past the frame. Keep the eye near (295, 118) on a 640 × 360 stage and allow space on screen right in the direction of his gaze.

## Performance

[The exposure sheet](layers.js) provides two ways to direct the portrait. Spread `...VennCloseup` into the opening’s layer list to play the wordless performance. For dialogue, call `VennPortrait({eyes, mouth})` to obtain a fresh group. Each argument accepts either a constant cel number or an array of shot-local frame and cel pairs. Omitted tracks retain the opening performance.

| Cel | Eyes | Mouth |
| --- | --- | --- |
| 0 | Searching the distance | Lips together |
| 1 | A glance back | Lips part |
| 2 | Lids shut | Open vowel |
| 3 | Realization | Narrow vowel |
| 4 | Half closed | — |

The blink uses 4, 2, 4 and 0 across five frames. The eyes break wide at local frame 93. The lips follow three frames later. To hold a listening pose through dialogue, set both values to zero. A speaking performance should use the actual recording to place changes and pauses.

Eight locks pivot at painted roots. Each picks up the gust on a different exposure, held on twos. The neck and head take a separate breath above the near mantle and the back of the hood. Keep these tracks separate when adjusting the movement.

## Artwork and assembly

[The registered keys](source/keys.png) contain three transparent 520 × 520 paintings made for this scene with ImageGen. The first was directed from the existing STILLWORLD portrait. The next two used that first key as a registration reference. The three studies share a 124-color indexed palette. Left to right, they show the search, the closed eyes and the realization. [The art direction](source/Direction.txt) records the image instructions.

[The assembly file](assemble.cjs) contains the hand-traced cut lines, the hidden color beneath moving locks, the eye and mouth drawing work and the sheet layout. Each movable piece retains its own transparency. The eye cels are 188 × 120 and the mouth cels are 100 × 60. Hair and clothing pivots in the exposure sheet compensate for each cutout’s crop.

The supplied cutouts are ready for play. To revise the source, edit the matching area of the keys while keeping each face registered. Rebuild from this directory with Node and `@napi-rs/canvas` 0.1.100 available.

```sh
node assemble.cjs
```

Check the brow at the sharpest intake of breath, the eyelid positions during a blink and the overlap of the hood and jaw before rebuilding the game.

