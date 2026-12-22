# The Tide Room · Art direction and production

## What the player should notice

Warm light picks out the book between Venn and the horizon. The rope beside it is the same red as his cloak. Sable stands in profile at the edge of the chart rug, leaving the approach to the book open. The fire and the cold well pull the eye to opposite sides of the room. A gold lamp under the water is the lasting change after the recording plays.

The clock has a job in the story. Lantern Bay time governs the ferries. When Larkwell’s clock struck six, the lighthouse clock read 5:53. Venn’s father allowed seven minutes to run to the boat. The player hears six strokes from a recording made before the town vanished. His father’s tap is the quietest sound in the sequence.

*The Road Home* established the fast clock, Venn’s race to the bridge, the blue door and his bedroom window. The atlas connected the ferry to Larkwell’s bell, and the pilots to Lantern Bay’s clock. The recording collection, the father’s motive, ring and coat are new writing for this scene. These details do not settle what happened to Venn’s family. The source dialogue lives in `scene.js`. The [reading copy](../Script.md) is generated directly from those branches.

## Shared visual references

| Use | Source | Direction |
| --- | --- | --- |
| Interior study | [Stone floor](art/alternative.png) · [prompt](art/study1.txt) | The stone study established warm and cool pools of light. |
| Selected room | [Clock window](../assets/room.png) · [prompt](art/study2.txt) | The larger dial, centered book and clear floor let a player read the route at a glance. |
| Exterior layer | [Open water](../assets/sea.png) · [prompt](art/sea.txt) | Preserve the low sun and distant beacon when panning. |
| Venn | [Field source](cels/venn.png) · [portraits](../assets/venn-portrait.webp) · [animation atlas](../assets/venn-field.png) | Blue-black hair, cheek scar, worn red cloak, brass clasp. Hold his weight through the planted boot. |
| Sable | [Field source](cels/sable.png) · [portraits](../assets/sable-portrait.webp) · [animation atlas](../assets/sable-field.png) | Copper hair, gold pin, rolled map and blue cloth. Keep a cool accent against the warm drawers. |
| Typography | [Ridge](../type.js) · [dialogue](../dialogue.js) | 14-pixel caps and a 10-pixel x-height. Reserve the frame for the text. Keep hair, shoulders and speaker names clear of the lines. |

The two room studies and the sea layer used built-in ImageGen. The final room combines this artwork with authored masks, an original floor boundary, object positions, animation, lighting, typography and camera cues. The environment is fixed. No layout or geography is chosen at runtime. The images have generated detail and are not individually hand-pixeled throughout. Saved masters make the build repeatable even if a new rendering of the prompts would differ.

## How the work is divided

| Responsibility | Work delivered |
| --- | --- |
| Art direction, room design, lighting and camera | Composition selection, horizon cutout, clockwork, rope grip, object staging, camera movement and final integration. |
| Character design, sprite production and animation | Existing cast references, original articulated motion, cloak, reach, stops, map glance, breathing, eye poses and lighting. |
| Environmental animation and audio | Fire behind the iron grate, steam, nine localized lights, hanging plants, tide, reflections, surface ripples and the original score **Soundings**. Web Audio synthesizes every sound, including steps and the ring. |
| Asset preparation and build testing | Packed atlases with transparent pixels, shared image loading, offline HTML bundle, keyboard tests, synchronized recording and automated image checks. |
| Story continuity | A separate reading against the opening and the atlas caught a repeat question about Venn’s house and checked the ferry timetable. |
| Independent visual QA | A separate reviewer inspected actual rendered frames, movement sequences, direct gameplay and subsequent revisions. See [review notes](review/Review.md). |
| Combat effects | Reserved for the later ATB work. The lighthouse has no battle or enemy encounter. |

The character, environment and capture work ran in parallel. The visual reviewer did not produce the assets. Magnus retains approval of the look and story. A directly comparable copy of the referenced Reddit developer’s footage was unavailable. The review used the supplied creative mandate, the project’s existing character artwork and this room’s rendered footage. No paid external generation service was commissioned.

## Build and review cycle

1. Write the room’s emotional purpose, main player action, essential sound and change of state. Identify details that need close inspection.
2. Compare multiple compositions against the same characters and target framing. Carry the selected master, alternate, prompts and palette cues together. Record creative decisions and which references await approval.
3. Register the artwork. This room maps a 1672 × 941 painting to a 1152 × 648 field and presents a 960 × 540 canvas. Trace boundaries and occlusion paths in the relevant coordinate system. Check the view at native resolution before zooming in.
4. Assemble movement in 96 × 96 cells with a foot pivot at (48, 90). The packer emits 336 Venn cells and 40 Sable cells. The JSON files beside the PNGs describe holds, directions and contact distances. Each step advances with actual displacement, including wall slides and changes of pace.
5. Integrate animation, collision and audio. Use the same clock for poses, foley, visible impacts and cues. The actor renderer sorts by sole position. The hand poses and rope loop share timed offsets. The sea and clock move separately. Localized effects use traced masks.
6. Rebuild the standalone edition, export the dialogue, test the keyboard path offline and capture the room. Review the MP4 with sound, the stills and selected frame sequences. Check the live frame interval separately from the fixed-rate capture.
7. Have a reviewer who did not author the assets inspect the results. Record precise times and locations for defects. Revise the relevant asset or code, capture again and compare the same moments. Repeat as needed, then submit for Magnus’s decision before expanding.

## Reproducing this build

The saved art and atlases are included. Play requires only a desktop browser. For the pipeline, this build used Python 3.11, Playwright 1.59 with Chromium, WebKit and Firefox, FFmpeg 8.1 with ffprobe, Node 24 and Sharp 0.35.6. The atlas command needs Sharp resolvable by Node. The HTML bundler uses Python’s standard library. Run these commands from the **STILLWORLD-The-Tide-Room** folder.

```sh
node production/pack-actors.cjs
node production/script.cjs
python3 production/bundle.py
python3 production/check.py --out captures/controls.json
python3 production/capture.py --out captures/current
```

The first command is needed only after changes to the source cels or packer. Use `--stills` on the final command for a quicker visual pass. The capture server binds only to loopback. [The input sequence](route.json) drives the same keys as the player. Times are seconds. The renderer records the original 960 × 540 frames and 48 kHz stereo sound before encoding the MP4. The script verifies stream timing and decodes the complete result. Separate tests load the actual single-file edition offline in three browser engines.

The automated checks cover input, state, missing assets, bounds, freezes during movement, text width, timing and audio levels. Visual review is still required for scale, character identity, seams, occlusion, light, gesture, motion continuity, acting and composition. Performance on another machine or under heavy load remains unmeasured.
