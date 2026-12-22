# STILLWORLD · Three story scenes

These are excerpts from different points in chapter one. The last scene contains an ending spoiler. Each is animated from the chapter’s existing assets with the same code that plays in the browser. The dialogue is subtitled and voiced in English. The portrait expressions change by shot, with no phoneme-by-phoneme lip sync.

| Scene | In the chapter | Running time |
| --- | --- | --- |
| The Road Home | Venn runs up to the overlook. The remembered route across the paper map meets the empty valley. | 15 seconds |
| Six Strokes | Pulling the rope plays a recording. The clock faces and the well reflect six strokes, followed by a smaller sound. | 14 seconds |
| Another Minute | The second knock runs down the copper wire. Someone answers. | 18 seconds |

## Sound and voice

Venn uses Kaelen, Sable uses Florence and Pip uses Jade. These are [ElevenLabs stock voices](https://elevenlabs.io/docs/help-center/product/voices/my-voices/what-are-default-voices) directed with Eleven v3 for a fantasy English dub. The 12 recorded lines use 578 input characters including direction. The service returned a combined character-cost value of 127. The connection did not expose the account’s subscription or balance. Check the account’s applicable terms before publishing the voice recordings commercially.

The dialogue edit adjusts pauses, pace and levels. Pip gets a small pitch lift and a brass-like reflection. The chapter’s original music and effects use Web Audio. The mix leaves space for the final tap at the lighthouse and the reply on the wire. The ridge falls silent when the image changes. No additional generated video or outside animation was used.

## Editable files

In the chapter folder, cinema/view.js controls framing and subtitles. The three scene files are ridge.js, tide.js and wire.js. sound.js scores and places effects. mix.js combines these with the speech in voices.js. In this folder, takes contains the 12 recorded lines. The matching JSON files contain subtitle timings in 60 fps frames, media properties and checksums. The separate finished videos and 47-second review reel are delivered alongside the source package.

To rebuild with the included recordings, keep all three source directories adjacent. Use FFmpeg, ffprobe, Node, Python 3.11 and Playwright Chromium. No ElevenLabs connection is required.

```sh
python3 voices.py
node ../STILLWORLD-First-Light/build.cjs
python3 render.py
python3 -B reel.py
```

Run `python3 render.py --preview` for shot sheets. For sound-only changes to existing renders, run `python3 -B remix.py` followed by `python3 -B reel.py`. Edited dialogue should also be updated in the appropriate scene and in the text-led reduced-motion version.
