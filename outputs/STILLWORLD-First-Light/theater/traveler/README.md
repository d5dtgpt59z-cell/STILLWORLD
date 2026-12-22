# Venn on the ridge

Venn takes a last step at the edge of the road. He comes to rest from the feet up. His hand falls quiet, his chin rises and the wind keeps working on his cloak. The second shot opens with the same gust still in progress.

![Venn, the separate folds of his cloak, the five scarf cels and seven poses from the approach](Exposure.webp)

## Staging the actor

[The exposure sheet](layers.js) supplies `VennApproach.walk` for the opening 180 frames and `VennApproach.hold` for the following 216 frames. Use each as the children of a group in [the scene](../road.js). Both groups have a local origin between the heel tracks. At native scale the full performance occupies x −175 through +56 and y −242 through 0. Leave space behind the actor on the left.

| Opening frame | Direction |
| --- | --- |
| 0 | Begin mid-stride, with the left boot bearing weight. |
| 12–141 | Move at 45 native pixels per second. Each step takes 0.9 seconds. |
| 128–146 | Let the light travel from the ends of his hair to the engraved clasp. |
| 142–163 | Ease out over the last 20 pixels. The right boot stays down. Bring the other foot alongside. |
| 164–179 | Release the elbow and lift the chin. |
| 180–395 | Hold the feet still. Follow the breath and let the wind cross the cut. The last glint passes over the clasp near frame 299. |

The parent group carries the walk. Its x track advances from 158 to 424.25 at frame 142, then to 444 at frame 163 with quadratic ease-out. When scaling the actor, scale both travel distances by the same amount. The camera moves independently.

Each knee follows its own hip and ankle. The heel, arch and tread change exposure as the boot rolls. The hip and shoulders counter-rotate. The wrist follows the elbow, with a second movement as Venn stops. The far limbs stay in cooler shadow.

## Cloth and light

The main drape anchors to the clasp. Four overlapping pieces hinge along painted folds. The shoulder fold takes up the gust after six frames, the lining after ten, the crest after twelve and the lowest torn edge after seventeen. The separate silk strand has five cels. Its table of exposure numbers controls how quickly the cloth turns through the light. Two locks lift from separate roots. Short runs of warm pixels pick out the fringe and the high points of the engraved brass.

## Art and assembly

[The figure and cloak](source/figure.png) and [the pose studies](source/poses.png) are the registered transparent model sheets. ImageGen produced the two studies under [the supplied direction](source/Direction.txt) using the project’s existing Venn portrait and field design. The first study served as the reference for the second. Their native grids are 384 × 256 and 593 × 253 respectively.

[The assembly file](assemble.cjs) contains the cut lines, shading on the far side, heel and tread drawings, two additional hand-drawn silk cels, and the individual glints. The 24 finished transparent files ship with the scene. To revise them, keep replacement artwork registered to the same grids. Each crop records its pin in source coordinates. Subtract the crop’s upper-left corner to recover the pivot in the exposure sheet.

To regenerate the pieces, run `node assemble.cjs` in this directory with Node and `@napi-rs/canvas` 0.1.100 installed. This rewrites the 24 PNG files. Rebuild the standalone edition from the game folder after editing the art or the performance.

