# STILLWORLD compact audio

The standalone edition embeds all recordings. Playback stays offline. The browser needs Web Audio with WebM Opus decoding for the score and the films. The source edition retains its MP3 bank for browsers without that support. All original masters remain in the source tree.

| Material | Count | Standalone format | Embedded script size |
| --- | ---: | --- | ---: |
| Jonathan Shaw score and gameplay effects | 25 + 33 | Stereo Opus at 38 kb/s, 24 kHz input. Short effects keep the original MP3 bytes. | 16.38 MiB |
| Theater stems | 15 | Stereo Opus at 64 kb/s, 48 kHz input | 3.05 MiB |
| Spoken tracks | 3 | Mono Opus at 32 kb/s, 48 kHz input | 0.18 MiB |

These are lossy encodings. The original loop boundaries, film timelines and dialogue cues stay in place. The music retains the track names, source links and attribution in the player data and in the recording tags. See the [score credits](../audio/CREDITS.md) and [effect credits](../audio/effects.md).

## Rebuild

Use Node.js and FFmpeg with libopus on the build machine. From the editable game directory, the following expressions return JavaScript strings for the three embedded scripts. They do not write over the source scripts.

```js
const sound = require('./compact/sound.cjs');
sound();                         // audio/bank.js
sound.extra('theater/stems.js');
sound.extra('cinema/voices.js');
```

The build caches each encoding in `../../work/compact/sound/cache` by source bytes and encoder options. A new master or bitrate generates a fresh encoding. The cache is optional for a rebuild and unnecessary for playback.

## Checks

An isolated offline audio page ran the game's score and effect players in Chromium 158, Firefox 159, WebKit 26.4 and WebKit 26.5 on macOS. It exercised title playback, mute, battle music, pause, return and the bell. Each browser decoded all 76 recordings, rendered across every music loop and mixed a voice with a theater stem. All loop tests passed the existing threshold from [the soundtrack test](../tests/soundtrack.py). FFmpeg comparisons against the source MP3s showed identical decoded lengths for all theater stems and voices, and a maximum difference of one sample for music at 32 kHz. Chromium’s Web Audio decoder returned clips 0.5 ms shorter than the other engines. The game’s authored cue times and repeat points are unchanged. These checks measure timing and signal, without judging the sound on physical speakers.
