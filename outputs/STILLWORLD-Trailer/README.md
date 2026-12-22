# STILLWORLD · The Seventh Minute
## 45-second trailer

The picture comes entirely from the chapter’s art and rendering code. The trailer stages shots with the game’s actor, field, camera, portrait and battle systems. It intercuts two dungeons to finish on the three-character relay. The MP4 is a montage. The chapter itself reaches Bell Bridge first.

### Music

**Fantasy Orchestral Theme** by **Joth**, published 4 October 2016 on [OpenGameArt](https://opengameart.org/content/fantasy-orchestral-theme). The creator lists the work under [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The [original download](https://opengameart.org/sites/default/files/FantasyOrchestralTheme_1.mp3) is preserved as [FantasyOrchestralTheme.mp3](FantasyOrchestralTheme.mp3).

The edit joins the woodwind opening, the orchestral rise and the ending on the musical pulse. The final chord lands at the title. [Score-45.wav](Score-45.wav) is the 45-second music edit. [Mix-45.wav](Mix-45.wav) adds the wind, paper, bell and combat accents. Both are stereo 48 kHz, 24-bit PCM. The chapter and the three story scenes have their own music.

### Rebuild

Keep the three source folders together. From this directory, with FFmpeg, ffprobe, Node, Python 3.11 and Playwright Chromium installed, run

```sh
python3 score.py
node cues.cjs
python3 trailer.py
```

The first two commands rebuild the included WAV files. The last command writes STILLWORLD-Trailer.mp4 in the parent directory. [Timeline.json](Timeline.json) gives the shot names, first and exclusive end frames, delivered stream lengths and file digest. The 960 × 540 game canvas is doubled by nearest-neighbor sampling to 1920 × 1080 at 60 frames per second. Both streams run 45 seconds.
