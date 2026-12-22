# Music for the crossing

Venn’s opening air hangs on three notes. Listen for them again at supper, where a second voice joins in. When Pip picks up the mail, the same three notes come from a little music box.

| Place | Cue | Loop | What to listen for |
| --- | --- | ---: | --- |
| Pearl Quay | Buttons in the Bilge | 50.4 s | The flute drops notes into the spaces between lute chords. The music box picks them up. |
| Orison | Four Streets at Noon | 55.7 s | The same high chime rings over a descending bass. Four ticks mark each bar. |
| The Spindle | The Governor | 56.8 s | A low drum divides each seven-beat pattern into groups of three, two and two. |
| Larkwell | Mill Lane at Supper | 49.3 s | Venn’s tune comes home in A major. A reed doubles the flute an octave below. |
| Redpost | Seven Letters | 51.6 s | After the silence, Pip’s music box carries fragments of the road air over a single low string. |

The game creates the instrument sounds and plays the [score](../ridge/sound.js) offline. **M** toggles all sound.

## Listening copies

Run the following command in the extracted game folder with Python and Playwright installed. It writes a stereo WAV for each piece along with the test report. The listening copies add a one-second fade at the loop point.

```sh
python3 tests/crossing_score.py --out ../review/crossing-music --browsers chromium webkit firefox --wav
```

The test renders each cue through its first repeat at 44.1 and 48 kHz. It checks both channels for signal, headroom, sudden jumps and a silent seam. A separate sequence checks switching cues, muting, pausing, two fades to silence and the return of the music box. These are offline audio checks. Speaker playback depends on the device.
