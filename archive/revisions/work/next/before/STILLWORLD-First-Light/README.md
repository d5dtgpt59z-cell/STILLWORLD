# STILLWORLD · The Seventh Minute

**Chapter one · Magnusoft · Desktop · 16 December 2026**

Venn used to race the bell from the ridge to the bridge. Tonight he can see the bridge. He can see the road. Where his hometown should be, there are only a few empty squares of stone.

## Play

Open the standalone **STILLWORLD-First-Light.html** in a desktop browser and press **E**. In the source archive, extract everything and open **STILLWORLD-First-Light/index.html**. Both editions play offline. For a continuing game, use the same file and browser. The journal indicates whether checkpoints can survive a reload. In private sessions or if storage is blocked they can disappear when you close the tab.

| Key | Use |
| --- | --- |
| W A S D | Walk, select a command, or choose a target |
| Shift | Run |
| E, Enter or Space | Talk, check an object, confirm, or continue |
| X | Skip a film, go back where available, cancel targeting or undo the last puzzle step |
| H or Esc | Pause and see your next objective |
| Y / J | World atlas / field notes |
| − / + | Choose Wide, Near or Close while walking |
| F / M | Full screen / sound |
| T | Wait or Active battle timing |
| Tab | Cycle through ready party members |
| 1 / 2 / 3 / 4 | Attack / character skill / Guard / Tonic |
| R while paused | Return to the title with the last checkpoint |

At the ridge, use **A** and **D** to examine the map. After leaving the ridge, follow the turquoise marker. When a monster appears on the post road or the mill road, approach it and press **E** to fight. You can walk past. At Bell Bridge and the Copper Lift, approaching an alerted enemy starts the battle automatically. You have room to slip by on the left. After a defeat, use **R** to retry or **Q** to withdraw.

## The party

Venn’s **Counter** blocks his next hit and strikes back. If an attack hits the whole party, Counter protects Venn alone. Sable’s **Survey** exposes a foe for three hits. Pip’s **Redirect** sends back a single-target attack. Set Counter, Survey the Bell Keeper and have Pip Redirect the first blow to see a relay. Guard against party-wide attacks. A Tonic can bring back a fallen party member.

The game starts in Wait mode. Once a hero is ready, the other gauges wait for a decision. Active mode keeps the gauges running while you choose. Each encounter begins with the full party and fresh supplies.

## Try the battle animations

Open **STILLWORLD-Battle-Practice.html** to start at Bell Bridge. Use **E** once at each of the first three prompts. Venn sets Counter, Sable marks the Keeper with Survey, and Pip puts Redirect on the next single hit. When the fist strikes the seal, Venn’s return lands for **243**. The crossed red and blue arcs identify a relay. A single red arc is Venn’s ordinary punch. When Pip sends a hit back alone, the letter itself returns to the enemy.

Use **[** and **]** to switch between Bell Bridge, the Copper Lift, Veilcap, Pallbear and Glass Ray. **R** restarts the fight, **H** shows the guide and **V** toggles reduced motion in practice. **E** advances after a win. Practice uses the same battle rules, scenes and audio as the chapter. It has no access to the chapter’s journal.

Venn plants his palm on the way back from Rush. Sable opens a chart for Survey and casts North Star with her free hand. Pip draws a letter, kicks off, flutters and lands on his palm. The team has separate clips for waiting, bracing, holding a defense, blocking, attacking, using a signature move, using a tonic, taking damage, falling, reviving and celebrating. Reduced motion uses the original still poses.

The character effects use the action clock, so the bright frame at contact lasts exactly as long as the battle’s existing hit stop. The bell’s clock face signals the switch to phase two. A blue shield absorbs part of a hit, a red shield marks Counter, and the sealed letter shows Redirect. Damage numbers and commands stay on a separate layer. The score and new stereo effects are synthesized locally.

## What’s in the chapter

The route connects the ridge, western roads, Lantern Bay, the Tide Room, Redpost, Bell Bridge, Cinderwick and the Copper Lift. One decision changes who carries Venn’s letter and how the final scene plays. Five optional road encounters draw from three species and several positions. Starting a new game rolls a new route population. A checkpoint remembers the roll and the cleared encounters.

The three voiced scenes play at the start, at the first lighthouse playback and on the second knock at the lift. Their scripts and scores run in the game. Press **X** to skip. With the system reduced-motion preference active, the game uses the original text-led sequences. Dialogue elsewhere is text with portraits and sound cues.

## Art and camera

The [world atlas](assets/map.png) is the overview. Walking uses a separate [1,672 × 941 western district](assets/district.png), shown at one source pixel per game pixel in Near view. Close goes to 1.25× on these roads. The western roads and [1,923 × 818 battle clearing](assets/meadow.png) were created with ImageGen for this chapter. The [district prompt](notes/Western-Roads.txt) and [arena prompt](notes/Meadow.txt) identify the references. Character art, other environments and the hand-drawn bitmap type come from the STILLWORLD project. The films reuse the game art with programmed actors, lighting, effects, camera moves and drawn details.

[Road](notes/West-Road.png) · [Harbor](notes/Harbor.png) · [Tide Room](notes/Tide-Room.png) · [Visible encounter](notes/Encounter.png) · [Relay](notes/Relay.png)

## Build and check

The standalone game requires Node to build. No build step is needed to play the extracted source edition. The browser tests use Python 3.11, Playwright and the corresponding browser binaries. Run these commands inside this folder.

```sh
node build.cjs
node build-battles.cjs
node tests/motion.cjs
python3 tests/practice.py --out ../review/practice
python3 tests/effects.py --html ../STILLWORLD-First-Light.html --out ../review/effects --browsers chromium webkit firefox --shots
node tests/engine.cjs
node tests/mine.cjs
node tests/extra.cjs
node tests/balance.cjs
python3 tests/run.py --out ../review/party --wild --browsers chromium webkit firefox
python3 tests/run.py --out ../review/quiet --bypass --alternate --browsers chromium webkit firefox
python3 tests/saves.py --out ../review/saves --browsers chromium webkit firefox
python3 tests/run.py --out ../review/paced --wild --paced 160 --no-shots
```

The [check reports](notes/checks) cover keyboard navigation, film playback and skips, battles, the other letter choice, settings, checkpoint recovery and an automated timing estimate. The timed run follows a known route with one roadside win and both fixed fights. It models reading at 160 words per minute, playing the three films at their authored lengths and allowing for command choices. First-time exploration, puzzle solving and retries will change the duration. The 416 balance simulations compare scripted decisions across timing modes and frame rates. They cannot predict human win rates.

For practice checks on a machine with no active audio device, pass `--silent-output` to `tests/practice.py`. Chromium sends the audio to a silent destination. Firefox and WebKit render the first half second of the opening command offline and check both stereo channels. These tests measure the signal before speaker playback.

### Enemy animation

At Bell Bridge, watch the Keeper’s fist to see which attack is coming. Stone Fist drives straight out. Hammerfall lifts the fist overhead as a gold crack spreads along the bridge. The stones rise on the downswing. During Last Toll the arms spread and the bell swings free. In phase two the gears spin faster and amber light breaks through the masonry.

[The enemy stage](combat/puppet.js) cuts moving parts from the original paintings when each opponent first appears. It keeps the feet, shadows, hit reactions and fragments on the battle clock. [Bell Bridge](combat/keeper.js), [the Copper Lift](combat/mine-poses.js) and [the road encounters](combat/road-poses.js) each have their own poses. The bell, fist, horn and eye supply positions for their effects. Reduced motion uses the original drawings.

To compare two compatible builds, keep the earlier standalone chapter as `../old.html`. The 34.15-second replay follows all six enemies through ten moves and the Keeper's phase change and defeat. The two cameras follow the same commands at 60 fps. Keep each event log beside its recording so the comparison can verify that the fights match.

```sh
python3 tests/enemies.py ../old.html ../review/enemies-before.mkv
python3 tests/enemies.py ../STILLWORLD-First-Light.html ../review/enemies-after.mkv --compare ../review/enemies-before.mkv ../review/enemies.mp4
```

### Party animation source

The three finished atlases are [Venn](assets/vennMotion.png), [Sable](assets/sableMotion.png) and [Pip](assets/pipMotion.png). They contain 143 positions per hero across 12 clips, including shared poses and held frames. Each cell measures 192 × 176 pixels, with the ground at (96, 158). The [frame layout](combat/cels.js) is shared by the [animation builder](animation/build.cjs) and [battle renderer](combat/actors.js).

Building the game uses the supplied PNGs directly. To edit the poses, work in the three character files in `animation/`. The scripts assemble additional poses from the original battle art at full resolution. Rebuilding these PNGs requires Node and `@napi-rs/canvas` version 0.1.100. You can generate inspection sheets without changing the release artwork.

```sh
node animation/build.cjs --proof=../review/poses
node animation/build.cjs
node build.cjs
node build-battles.cjs
node tests/motion.cjs
```

The close-up comparison shows the battle stage on two synchronized 60 fps cameras. Only the waits between commands are trimmed. The action replay fails if scores, combat events, frame counts or cue times differ. To compare two compatible builds, keep the old standalone HTML before rebuilding.

```sh
python3 tests/acting.py ../old.html ../review/before.mkv
python3 tests/acting.py ../STILLWORLD-First-Light.html ../review/after.mkv --compare ../review/before.mkv ../review/animation.mp4
```

### Render the 26.2-second battle reel

The reel cuts between 17 moments from command-driven encounters, at 60 frames per second. The audio mix keeps the score running across edits. Run from the chapter folder with FFmpeg and FFprobe available.

```sh
python3 tests/highlights.py ../review/silent.mp4
python3 tests/highlight_sound.py ../review/silent.mp4 ../review/battles.mp4
```

The comparison uses the previous renderer and the current one on the same replay. To compare two compatible exports, run `python3 tests/compare.py previous.mp4 ../review/battles.mp4 ../review/comparison.mp4`. The right-hand recording supplies the sound.

See the adjacent [story film notes](../STILLWORLD-Cutscenes/README.md) for voice credits and the [trailer notes](../STILLWORLD-Trailer/README.md) for music and editing details.
