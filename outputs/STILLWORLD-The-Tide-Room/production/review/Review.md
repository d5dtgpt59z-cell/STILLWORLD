# The Tide Room · Rendered review

**Ready for Magnus’s creative review**  
The final recording is 66.9 seconds long. The times below refer to the third recorded pass. The visual reviewer inspected gameplay frames, the encoded movie and the standalone build independently of the agents that produced the assets.

## What changed

| Area | Finding | Revision and evidence |
| --- | --- | --- |
| Bell | The first swing carried a second red rope segment and left a small brass edge behind. | Recut the bell and clapper together, extended the shaded backing and painted the rope in front of the rim. Matched the loop to Venn’s reach and release. [Swing sequence](swing-final.png) |
| Sable | Her hair blended into the drawers. Walking up from below could hide her face. | Added highlights at the crown, cooler cloth accents and a wider collision boundary. Checked the approach from below and from the side. [Passing Sable](09-run.png) |
| Clock | The early dial moved forward, even though Larkwell’s clock ran fast. | Reversed both hands. The dial now goes from 6:00 to 5:53. [After the seventh tick](08-clock.png) |
| Story | The first version blurred the line between a memory and a new signal. Sable also asked for information she already knew. | The tide book establishes a dated recording. The player hears exactly six strokes followed by the ring. The conversation about Mill Lane now assumes Sable has seen the map. [Script](../../Script.md) |
| Well | Sable’s close-up arrived before the camera cleared Venn. His hand reached into empty air. | The prompt asks Venn to look into the well. He observes it in place and the portrait fades in as the camera settles. [Well sequence](well-final.png) |
| Controls | An early pointer version could open the book when targeting Sable. | Removed pointer input, automatic walking and arrow movement. Tested clicks on the floor, near the book and during dialogue. [Keyboard report](controls.json) |

## Moments to inspect

- **0.75–3.50 s** · [First view](01-room.png) and [walk cycle](movement.png). Look for planted feet, changing cloak folds and readable characters against the rug.
- **3.50–27.67 s** · [Sable](04-sable.png) and [Venn](06-venn.png). Both speakers have clear silhouettes. Only the text panel has a frame. Neutral eyes blink independently of text reveal.
- **27.67–29.10 s** · Clock hands move back seven minutes. The water continues to move independently behind the hands.
- **30.33–31.80 s** · The running pose changes, the cape trails and Sable remains visible as Venn passes.
- **33.23–34.01 s** · [Grip](11-reach.png), downward stroke, [local chime](12-chime.png), release and return swing.
- **34.85–40.35 s** · Six recorded strokes, 0.88 seconds apart, followed by the lighter ring tap. The recording was checked by ear and against the encoded timestamps.
- **41.53–56.00 s** · [Recognition](14-reply.png) and [the coat](16-coat.png). The actors face each other across the field.
- **59.63–66.90 s** · [The well](18-light.png). Venn stays in view as Sable appears. The scene returns to free movement.

## Technical evidence

[Capture report](capture.json) · [Offline tests](controls.json) · [Keyboard sequence](../route.json)

The synchronized recording has 4,014 frames at 960 × 540 and 60 fps, with 48 kHz stereo audio. Both streams run for 66.9 seconds. FFmpeg decoded the full MP4. All six runtime images loaded. The capture reported no out-of-bounds frames, movement freezes, broken images, audio overloads or browser errors.

The live performance test is separate. Headless Chromium on the build Mac averaged 60.0 fps over 121 measured intervals while walking. The longest interval was 17.7 ms. The deterministic recording is useful for inspection and is not a hardware benchmark.

The offline HTML passed 22 checks in each of Chromium 147.0.7727.15, WebKit 26.4 and Firefox 148.0.2. Each run covered seven interaction points and 37 dialogue pages across the possible states, including early use of the rope, replay, pause, mute, reset and reduced-motion camera behavior. The tests use a controlled frame clock. Testing in WebKit does not constitute a manual Safari or fullscreen test.

Magnus has the final decision on art, dialogue and whether the hometown should follow this direction.
