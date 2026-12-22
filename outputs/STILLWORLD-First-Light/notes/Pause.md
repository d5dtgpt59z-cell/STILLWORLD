# The still hour · Pause menu

![A pause in Underbough](pause/underbough.png)

Press **H**, **Escape** or **P** to pause. Move with **W** and **S**, then press **E** to confirm. **X** backs out of a page. **H** and **P** resume immediately. The game clears any held movement keys. Press a direction again to start walking.

| Command | What it shows | Shortcut |
| --- | --- | --- |
| Resume | Your location and objective, or the opponent and a battle hint | H |
| Party | Your formation and HP. Open it to review training, equipment or reserves as they unlock. | K |
| Pets | Befriend, play with and evolve companions from VIII onward | C on foot |
| Journal | Clues collected in this chapter | J |
| Atlas | Sable’s survey or Pip’s route | Y |
| Bestiary | Encountered creatures, their moves and possible counters | B |
| Settings | Sound, battle timing, walking view and full screen | M, T, − / +, F |
| Controls | The keys for your current context | H, then choose Controls |
| Chapters | Choose a separate starting point or resume another journey | Select Chapters during exploration |
| Title | A confirmation before leaving the journey | R from Pause goes directly to the title |

When you open Party or Bestiary through the menu, **X** returns to the selected word. Opening either with its shortcut during play takes you straight back to the game when you close it. You can back out of an item list or shop confirmation one step at a time.

In [Settings](pause/settings.png), **W** and **S** pick a row. **A**, **D** or **E** change its value. Sound, battle timing and walking view use the existing preference store. Full screen is controlled by the browser. System reduced motion holds the artwork and text still.

A [paused film](pause/film.png) holds its actual exposure and shows the elapsed time. Resume before pressing X to skip a film. During an [ATB action](pause/health.png), gauges stop even in Active mode. The Party preview reads current and maximum HP from the battle. Gear and formation lock once the fight is underway.

Press **C** inside Settings for the [music credits](wardrobe/credits.png). The [Inventory guide](Inventory.md) covers shopping, equipment comparisons, training and party changes.

## Visual direction

The [Metaphor: ReFantazio menu reference](https://www.gamesradar.com/games/jrpg/persona-director-and-jrpg-veteran-says-the-amazing-menus-in-metaphor-refantazio-were-really-annoying-to-make-just-as-persona-5s-were-impossible-to-read-at-first/) informed the use of a portrait and expressive typography. The illustrations, stop at six and sweeping hands of type belong to STILLWORLD. The painted layers were created with ImageGen from the project’s character and clock references. [Venn](../pause/Venn.txt), [Pip](../pause/Pip.txt), [twilight](Pause-direction.txt) and [ink](../pause/Ink.txt) have separate art directions. The [late story variant](pause/pip.png) contains spoilers.

[PauseScreen](../pause.js) composes the command fan from individual letters. It measures and caches each word before applying tilt, staggered entrances, selection expansion, ink sweeps and glints. [Bodoni Moda](https://fonts.google.com/specimen/Bodoni+Moda) is bundled under the [SIL Open Font License](../pause/OFL.txt). Supporting text uses the game’s Ridge lettering. [Menu chimes](../pause/sound.js) have an independent sound clock so a selection never advances a film or battle cue.

## Build and review

The [chapter](../game.js) owns input, pages and the game clock. The new screen opens the existing party and creature pages. Chapter shortcuts and the main journey keep separate save keys. Battle Practice retains its independent training controls.

From the game source folder, run the following with Node, Python 3.11+, Playwright and the three installed browsers. FFmpeg and FFprobe are needed only for the keyboard tour. The font is already embedded. Re-run `node pause/pack.cjs` if the supplied typeface changes.

```sh
node build.cjs
python3 tests/pause.py --out ../review/pause --browsers chromium webkit firefox
python3 tests/saves.py --out ../review/saves
python3 tests/pause_reel.py --out ../STILLWORLD-Pause.mp4
```

The 13.6-second tour shows keyboard input on a separate Chapter Two journey. It captures the game surface at 30 fps, renders the menu cues at the matching frame times and exports 1080p stereo video. The [review records](checks/pause) include the standalone game digest, browser checks, chapter seven visit list and saved preferences.
