# STILLWORLD · The Empty Minute

The wordless overture starts in the wind, then a boot plants in loose stone. The harp picks out A, C♯ and G♯ from the ridge air. When the valley opens up, flute and horn play Venn’s A–C♯–B an octave apart. They part company at the empty square. The English horn gets the close-up. At the clock, only air, the resonance of unstruck metal and a few held notes remain. The title finally gives the horn its F♯.

## Timing and playback

The fifteen music and sound recordings use 48 kHz stereo. Follow each edit’s gain, offset and trim cues. Keep the MP3 gapless metadata intact. A 24 fps frame spans 2,000 sample frames.

| Film | Time | Sources |
| --- | ---: | --- |
| Opening | 36 s | [Orchestra](score.mp3) and [exterior sound](sound.mp3) |
| The Road Home, voiced | 48 s | [Orchestra](score.mp3) and [Tide Room bells](tide.mp3) lead into the ridge score, exterior sound and three Venn clips in [the opening edit](../road.js). |
| Six Strokes | 14 s | [Orchestra and bell recording](tide.mp3) with the existing Tide Room dialogue |
| Another Minute | 18 s | [Orchestra and copper effects](wire.mp3) with the existing wire dialogue |
| Theatrical trailer | 45 s | [Complete wordless mix](promo.mp3) |
| The Seven Windows | 12 s | [Archive reveal](threshold.mp3) |
| The Morning Shift | 30 s | [Window, clock and returning orchestra](morning.mp3) |
| Travelers’ quests | 12 s each | [Venn](vow0.mp3) · [Sable](vow1.mp3) · [Pip](vow2.mp3) · [Morrow](vow3.mp3) · [Orrik](vow4.mp3) · [Vesper](vow5.mp3) · [Noll](vow6.mp3) · [Hush](vow7.mp3) |

[Eight short scores](vows.hpp) are written in exposure numbers. Each recording contains a new orchestra part and its own effects. Venn returns to the opening melody. Sable draws over a flute, Pip’s button completes a skipped beat and Morrow’s wick catches under a solo reed. Orrik’s two ratchets separate across the stereo field. Vesper’s choir comes through as the organ falls silent. Teo’s line is captioned over a sung vowel. The two instruments at Noll’s dock answer each other. Hush’s pen breaks away from the piano and harp as the two lines turn into counterpoint. See the [shot cues](../README.md#the-travelers-films).

[The closing scores](home.hpp) follow the wing reveal and the seven lights, then return to the ridge melody as Venn opens the window. Check the first tick against 13.5 seconds in the final film.

The existing [voice edit](../../cinema/voices.js) supplies all three spoken tracks. The score leaves space for speech. The release [measurements](checks.json) cover decoded duration, stereo layout, integrated loudness and true peaks for the recordings and their intended mixes.

The voiced edit opens in Larkwell. The Tide Room recording enters at frame 66, trimmed by 24 frames. The six answering strokes land at frames 83, 104, 125, 146, 167 and 188. The wedding ring taps at 215 as the doorstep dissolves. The ridge begins at 288, exactly 12 seconds in. Add 288 to the overture cues below for the voiced edit. Venn speaks at 340, 487 and 716.

| Overture frame | Event |
| ---: | --- |
| 34, 55, 77, 98, 120, 142, 163 | Footfalls with a brush of cloth before each impact |
| 180 | Valley cut, low timpani and D major ninth |
| 300 | The square, B minor with a sustained ninth |
| 396 | Venn, English horn and piano |
| 492 | Celesta catches the light |
| 528 | All movement stops in the clock |
| 660 | The last resonance disappears |
| 684 | Harp pickup |
| 720 | Full orchestra |

The theatrical cut keeps the approach and makes a new turn at 14.5 seconds. The lighthouse rope pulls, the local bell sounds, then the distant bell replies at 16.20, 17.08, 17.96, 18.84, 19.72 and 20.60 seconds. The ring taps at 21.70. A piano note at 22.50 follows Sable’s reaction. Knocks at 24 and 27.45 give way to a rising harp phrase over the illuminated map. Venn’s close-up begins at 32.5. The clock returns at 36, the title pickup at 38.5 and full orchestra at 40.

## Editing

- [Opening score](score.hpp) contains individual orchestral parts. Each entry gives the instrument, start in seconds, concert MIDI pitch, length and short-term level in dBFS. Optional arguments set attack, release and tuning in cents.
- [Exterior](air.hpp) places footsteps, gusts, grass, fabric, breath and the bronze harmonics. A fixed noise sequence keeps each render repeatable.
- [Second and third scenes and trailer](reel.hpp) contain the other scores, both bells, the ring and the copper knocks.
- [Stage](stage.hpp) sets section placement, sample playback, softening, note shaping and reflections. [Mix](render.cpp) sets the dialogue space, fades and picture cuts.

The music was written for STILLWORLD and performed with virtual instruments through FluidSynth. Instruments use MuseScore General v0.2 by Frank Wen, Michael Cowgill and S. Christian Collins. The bank metadata credits Frank Wen 2000–02, Michael Cowgill 2014–17 and S. Christian Collins 2018–20 and identifies the MIT license. The separate sound bank is needed only for new performances. Playback and video export use the supplied recordings.

## Offline verification and rebuild

Run from this directory with Python 3, FFmpeg and FFprobe. Verification does not require the sound bank.

```sh
python3 build.py --verify
```

To edit and perform the orchestration again, use a C++17 compiler and FluidSynth with headers. The reference build used Apple Clang 21, FluidSynth 2.5.6 and FFmpeg 8.1.1. Supply a local MuseScore_General.sf3 v0.2 with SHA-256 `5b85b6c2c61d10b2b91cddd41efcce7b25cd31c8271d511c73afafbef20b6fa3`. The default installation prefix is `/opt/homebrew`. Use `--prefix` if the FluidSynth headers and library live elsewhere.

```sh
python3 build.py --bank /path/to/MuseScore_General.sf3 --out /tmp/stillworld-audio --lossless /tmp/stillworld-audio/wav
```

Review the alternate mix first. Omitting `--out` rebuilds the fifteen files in this folder. Repack the in-game sound library after a change.

```sh
python3 build.py --bank /path/to/MuseScore_General.sf3 --report checks.json
node ../pack.cjs
node ../../build.cjs
```

The optional WAV directory receives stereo 24-bit versions of all fifteen recordings and a combined opening. The story recordings keep speech separate so another language can use the same film.

