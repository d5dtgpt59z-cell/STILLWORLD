# STILLWORLD · Cinematic production

[Game bible](../STILLWORLD-Game-Bible.md) · [Opening](road.js) · [Story and trailer edits](reels.js) · [Renderer](projector.js) · [Score](audio/README.md)

## Permanent direction

Every story cutscene, character introduction, revelation, boss entrance, ending, commercial, trailer and promotional animation follows the same cinematic direction. Study the composition and timing of Tecmo Theater’s original NES *Ninja Gaiden* trilogy and the emotional storytelling and 16-bit richness of *Final Fantasy VI*. Compose original scenes for STILLWORLD. Direct poses, eyelines, silences, lighting changes and hard cuts against original orchestral music.

Use crafted, independently moving, transparent pixel-art planes. Give the horizon, middle distance and foreground distinct movement. Set pivot points for limbs, cloth and hair. Time eyes, mouth, brows and breathing separately. Close-ups fill the screen, free of frames and portrait containers. Use wind, fog, rain, smoke or dust to establish distance, weather and time. Animate light across a surface, then allow stillness. Gameplay capture, still slides, generic sprite loops, randomly generated artwork and primitive shapes are excluded as substitutes for finished art. Full-screen color passes are for light, exposure and transitions.

![Venn at the moment of recognition](../notes/theater/recognition.png)

## Campaign opening · 18 December

The game now plays the [48-second ridge edit](../notes/checks/overland/Larkwell.mp4) with a 288-frame lead showing the valley, the bell and the disappearing house. The caption and audio entries in [road.js](road.js) are authoritative. The five-shot timing table below describes the 36-second overture. Add 288 frames for the corresponding shots in the campaign. The screening room includes this edit. Use Option or Alt with 1–8 for [The Return Post](../notes/The-Return-Post.md).

## Postal lift series

Press **L** to cycle these nine edits in the screening room. [Shot and audio timings](../notes/checks/lifts/edit.json) use 24 fps. See [lifts.js](lifts.js) for exposure sheets, the independent prop crops and the reduced-motion dialogue source.

| Film | Registry | Length |
| --- | --- | --- |
| A Place Kept | `lift_galley` | 382 frames |
| Still Warm | `lift_supper` | 296 frames |
| A Light Below | `lift_sky` | 370 frames |
| Those Who Came Up | `lift_field` | 440 frames |
| The Last Signal | `lift_rail` | 486 frames |
| One Pull | `lift_city` | 405 frames |
| The Door They Drew | `lift_ruins` | 479 frames |
| The Eighth Key | `lift_vault` | 493 frames |
| Leave the Lamp | `lift_camp` | 469 frames |

## Watch and edit

Open `STILLWORLD-Theater.html` offline. **E**, **Space** or **Enter** plays or pauses. **A** and **D** step one frame. **R** rewinds. Press **1–8** to load a film. Hold **Shift** with the same numbers to see the travelers’ quest conclusions. The first picture is a poster frame. Playback begins at frame zero. The screening room has no connection to a saved game.

| Key | Edit | Registry name | Length | Purpose |
| --- | --- | --- | --- | --- |
| 1 | The Road Home | `opening` | 36 s | Wordless overture |
| 2 | The Road Home | `ridge` | 48 s | Venn’s memories and captions in Chapter One |
| 3 | Six Strokes | `tide` | 14 s | The recording at Lantern Bay |
| 4 | Another Minute | `wire` | 18 s | A light at the kitchen door |
| 5 | Theatrical trailer | `promo` | 45 s | Separate picture edit with its own orchestration |
| 6 | On the Other Side | `delivery` | 11.5 s | Pip delivers the first letter in Chapter Eight |
| 7 | The Seven Windows | `threshold` | 12 s | The Archive in Chapter XV |
| 8 | The Morning Shift | `morning` | 30 s | The sunrise in Chapter XVI |

In the game, **O** at the title plays the overture and returns to the menu. **Start** goes straight into Chapter One and **Continue** loads the last journey. The story uses the voiced cut on a fresh start. **X** skips a film. **H** pauses. The game honors reduced motion by retaining the dialogue route. The Return Post inserts play around the interactive scenes. Earlier exported movies and their production scripts are historical material. Author new work here.

## The travelers’ films

The eight [quest conclusions](../quests/films.js) each run 288 frames in four shots. Use **Shift** with the number below in the screening room. Story dialogue and the decisions it leads to stay in the game. Each film shows a moment shared by both choices.

| Keys | Traveler | Film | Registry | Listen and look for |
| --- | --- | --- | --- | --- |
| Shift + 1 | Venn | The Short Handle | `vow0` | A small hammer settles on the low peg at frame 220. |
| Shift + 2 | Sable | The Shore in Pencil | `vow1` | The pilot’s route curls around the shoals. The pencil comes to rest at 244. |
| Shift + 3 | Pip | One Stamp Short | `vow2` | A copper button lands on the postcard at 193 and bounces twice. |
| Shift + 4 | Morrow | The Blank Lamp | `vow3` | The wick catches, falters and lights his name in reflection. |
| Shift + 5 | Orrik | A Place at the Bench | `vow4` | The wheel stops at 115. The other wrench clicks at 169. |
| Shift + 6 | Vesper | The Missing Rest | `vow5` | A sung third emerges from the organ. Teo’s words appear in the caption and the page turns to his part. |
| Shift + 7 | Noll | Property of Nobody | `vow6` | A brass anchor gleams at 105. Follow the empty buttonhole to the next diver. |
| Shift + 8 | Hush | In My Own Hand | `vow7` | Hush takes the carbon out. The first stroke of the crooked H starts at 198. |

The [transparent prop sheet](../quests/art/heirlooms.png) and its [art direction](../quests/art/heirlooms.txt) supply the objects in the close shots. Crop coordinates stay in the original 1,254 × 1,254 grid. Register the pen at the tip, the hammer at the loop and the two wrenches inside the teeth. Hush’s signature and Sable’s chart use individual ink strokes with the same exposure numbers as the nib or pencil. The second part in the score book follows the organ puzzle. Inspect the exposures with **A** and **D** before changing the matching [score cues](audio/vows.hpp).

## The final two films

[The final edits](../sequel/dawn.js) share the portrait parts, camera and lighting of the opening. The Archive reveal has 288 frames. Time its seven lights to the household replies. In the 720-frame ending, the sash hinges drive the forearms. The hands of the clock have stayed still until the first tick at 13.5 seconds. The last view of the valley uses the inhabited plate. Keep the kitchen window shut during play until the player chooses to open it.

Run `python3 theater/export.py threshold morning` from the game directory. Use the adjacent JSON shot lists and seek checks to compare cuts after revisions.

## The opening exposure sheet

| Frames at 24 fps | Direction | Reference |
| --- | --- | --- |
| 0–179 | Track the boots and marker. Keep the leading heel planted as the cloak lifts. | [The road](../notes/theater/footsteps.png) |
| 180–395 | Let the near tree clear the view. Hold long enough to count the missing streets. | [Larkwell](../notes/theater/larkwell.png) |
| 396–527 | The gaze returns to the same point. Hold the second look. | [Venn](../notes/theater/recognition.png) |
| 528–683 | Both hands hold at six. Let the last resonance decay without a tick. | [Tower](../notes/theater/dial.png) |
| 684–863 | Allow the first movement of the title light to follow the harp pickup. | [Wordmark](../notes/theater/title.png) |

The harbor clock reads 5:53 during the same event. The seven minutes are a story clue. Check both clock settings whenever the shots move.

## VIII · On the Other Side

Press **6** in the screening room or run `python3 theater/export.py delivery` from the game directory. [The delivery edit](../returns/door.js) is 276 frames at 24 fps. The first glint is a memory of Dad’s ring. The two knocks use the original copper motif in the wordless trailer recording, starting at 21 seconds. The brass flap opens at the hinge of the [blue door](../assets/doorDetail.png) over a cropped view of [the kitchen](../assets/homeAfter.png). Pip and Venn use their independent eye, mouth, cloth and hair tracks. Keep the blue door at the same height through the two impacts. Let the piano decay before returning to the kitchen theme.

## Author a shot

Edit the scene definitions in [road.js](road.js) and [reels.js](reels.js). Keep renderer code independent of scenes. Add a named edit to the object returned by `Reels`. The following short camera study can be placed inside the function in `reels.js` before its final return. Include `study` in the return object to review it with `STILLWORLD-Theater.html#study`. Assign a scored cue and sound design before release.

```js
const study = {
  ...base,
  title: 'At the edge of town',
  shots: [{
    id: 'Beyond the bridge',
    frames: 96,
    camera: {x: [[0, 0], [95, 72, 'ease']], scale: 1.04},
    layers: [
      {src: 'plates/town.png', x: -230, y: -78, depth: 0.36},
      mist('veil', -80, 172, 810, 89, -43, 95, 0.52, 0.68),
      {x: 156, y: 346, depth: 1.1, children: VennApproach.hold},
      dust(96, 0.55, 1.35)
    ]
  }]
}
```

The stage measures 640 × 360 source pixels. An edit has `width`, `height`, `fps`, `title`, `shots` and optionally `background`, `captions` and `audio`. Keep this aspect ratio and the native grid through animation and editing. Review at 1× and at an integer enlargement.

- **Time.** Frames start at zero. The duration is the sum of shot lengths. A shot’s local time is `offset + floor(elapsedFrames * rate)`. Defaults are zero and one. Set `rate` to zero for a freeze. Use `from` inclusive and `to` exclusive to control a layer’s presence. `origin` subtracts a time offset from the layer and its children.
- **Keys.** A channel takes a number or a sorted list of `[frame, value, interpolation]`. The destination key selects `linear` by default, `ease` for smooth starts and stops, `in`, `out` or `step`. Hold the end values outside the track. A cel always holds until the next key.
- **Camera.** Positive `x` tracks right. A top-level plane’s `depth` multiplies camera translation, rotation and the change in scale. Zero stays fixed on screen. One takes the full move. Set `px` and `py` to move the zoom center. Grouped parts inherit the parent transform. Register each part around a painted pivot.
- **Art.** Draw `layers` from far to near. Use `src` for a catalog image and `children` for an ordered group. `x`, `y` position the pivot. `scale` multiplies `sx` and `sy`. `rotation` uses clockwise degrees. `shear` can project a cast shadow. `crop` holds `[left, top, width, height]`. Use `sheet: {width, height, columns}` and `cel` for a zero-based, row-major exposure sheet.
- **Compositing.** Use `opacity` from zero to one, `blend` for a canvas composite operation and `isolate` to apply opacity once to a group. `mask` is a local layer whose alpha retains the subject. Set `invert` to cut it out. `silhouette` tints the assembled alpha for a shadow. The isolated passes cannot erase earlier scenery. Constrain traveling light to the wordmark with its own matte.
- **Air.** The `particles` field takes a `stamp` layer and an array of `paths`. Give each path a `birth` and `life` in frames plus its own position, spin, scale and opacity tracks. Negative births let leaves and pollen arrive in motion. Use approved art and specify paths explicitly. A fog strip between buildings should move more slowly than the grasses beside Venn.
- **Edit.** A hard cut is the default. An incoming `transition` with `type` set to `fade` or `dissolve` and a positive `frames` count uses the first exposures of the new shot. A fade starts at `color`. A dissolve holds the previous shot’s last exposure beneath the cut. Neither adds frames.

## Art and performance

ImageGen supplied purpose-directed source paintings using the project’s character references. The masters, registration work, cut lines, pivot positions and exposure sheets are included. Preserve the original drawings before revising a part. Check negative space, seams and the outline against light and dark backgrounds. Avoid stretching one flat drawing to simulate a performance.

- [Venn’s approach](traveler/README.md) covers planted feet, joint pivots, independently exposed cloth and scarf, and the transition to the held pose.
- [Venn’s face](face/README.md) covers the three registered keys, eight moving locks, eye and mouth drawings.
- [Sable and Pip](friends/README.md) cover separate expression sheets, hair, pendant, wing and gear. See [Sable listening](../notes/theater/sable.png) and [Pip at the wire](../notes/theater/pip.png).
- [Source paintings](plates/source) and [art direction](plates/direction.json) cover the environment, clock, lighting, atmosphere, companions and title. [cut.cjs](plates/cut.cjs) prepares the runtime plates using Sharp. Follow the separate actor guides to rebuild the transparent parts. The existing PNGs are ready to use.

## Sound and synchronization

Keep the score, effects and speech aligned to the same first frame. A track uses `src`, optional `at`, `trim` and `to` in frames, `voice` for dialogue and `volume` for gain. Use linear gain keys in global edit frames. `trim` removes time from the recording head. `to` is an exclusive edit endpoint. Use `[first, end, speaker, text]` in `captions`. Set line breaks deliberately and keep the face readable. Each 24 fps exposure spans 2,000 stereo sample frames at 48 kHz.

The game and screening room use the same mixer. Late starts trim the head of each track to the picture position. The export uses an offline audio context. Replacing a voice requires a fresh syllable pass with `node theater/read-lines.cjs` and a review of mouth poses, captions and reaction holds. The measured energy guides exposure timing. The actor sheet selects expressions. See [the score, recordings and rebuild instructions](audio/README.md) and [existing dialogue credits](../../STILLWORLD-Cutscenes/README.md). The instrument bank is only needed to perform the orchestration again.

## Build and export

From `STILLWORLD-First-Light`, use Node.js to build the game and screening room. Both include all playback assets and run locally. The packer registers PNGs in the actor and plate folders and MP3s by filename. Avoid editing the generated `catalog.js`, `stems.js`, `performance.js` or the game’s `assets.js` directly.

```sh
node build.cjs
node theater/build.cjs
```

For film export and automated review, use Python 3.11 or newer with Playwright, its browser builds, FFmpeg with libx264 and AAC, and FFprobe. The exported films go to the sibling `STILLWORLD-Theater` folder by default. Select any subset by registry name or supply `--out` for an alternate destination.

```sh
python3 theater/export.py opening promo ridge tide wire delivery threshold morning
python3 theater/export.py vow0 vow1 vow2 vow3 vow4 vow5 vow6 vow7
python3 tests/encoded.py --out ../review/theater
python3 tests/theater.py --out ../review/theater
python3 tests/run.py --html ../STILLWORLD-First-Light.html --out ../review/chapter-one --wild
```

[export.py](export.py) builds a temporary screening room. Chromium renders every integer exposure at native resolution, with no dependence on display speed. FFmpeg enlarges each pixel to a 3 × 3 block and encodes 1920 × 1080 H.264 with stereo AAC. The JSON beside each video records its digest, timing, shots, captions, sound measurements, stream properties and source frame hashes. Seek checks revisit the first, middle and final exposures of each shot in reverse order. Compare hashes within the same browser build. Color rounding can vary across engines and video encoding is lossy.

[Encoded picture check](../tests/encoded.py) verifies each MP4 digest, renders the same source frames in reverse order and compares them against a decoding of the movie. It measures the average absolute difference in grayscale at 320 × 180. A difference of four levels or more out of 255 on any sample fails the test. Run it with the same Chromium build used to export the films.

## Release checks

Review the silent cut first. Confirm the viewer can follow the action from posture and eye direction. Listen for the last footfall, the change of instrument on Venn’s face and the silence at six. Play through the game transitions, pause, mute, skip, resume and check the reduced-motion dialogue. Inspect the actual encoded movie for matte edges, color shifts, clipped captions or a frame of the wrong shot. Retain [the release reports](../notes/checks/theater) with each approved edit.

**Every shot should be composed. Every movement should be intentional. Every cinematic should feel handcrafted.**
