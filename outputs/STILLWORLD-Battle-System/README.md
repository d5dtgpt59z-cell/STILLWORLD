# STILLWORLD · Bell Bridge and the Copper Lift

Open **[STILLWORLD-Battle-System.html](../STILLWORLD-Battle-System.html)** in a desktop browser. The file includes the game, original art and sound. It runs offline. Use the keyboard for everything. The first key enables audio.

Hold **W** to meet the Bell Keeper. Press **E** once as each of the first three heroes becomes ready. Watch who takes the first hit. When the Keeper prepares Last Toll, decide who needs to Guard.

Press **Q** in the field to switch to the Copper Lift. Move right with **D** and then up with **W** to meet Slagback and Tinwhistle. Pick Attack, press **D** to aim at Tinwhistle and **E** to confirm. The target stays selected while it lives.

[Battle rules and first-slice plan](Battle-Rules.md) · [Review and verification](notes/Review.md) · [34-second gameplay clip](../STILLWORLD-Battle-System.mp4)

## Controls

| Key | Action |
| --- | --- |
| WASD | Walk, choose a command or change targets |
| Shift | Run while moving |
| E | Confirm. Enter, Space or Z also work |
| X or Esc | Cancel targeting, otherwise pause or resume |
| 1 / 2 / 3 / 4 | Attack / signature skill / Guard / Tonic. Confirm a target if prompted |
| Tab / Shift+Tab | Cycle ready heroes before selecting a target |
| T | Switch between Wait and Active |
| H or P | Pause and open the guide, or resume |
| M / F | Toggle sound / full screen |
| Q in the field | Switch encounters |

After victory, E returns to a cleared field. After defeat, E retries and Q returns to the field. R replays either result. At a field exit, E changes areas and R resets the current area.

For quick testing, open the field guide and press E to jump into battle or R to reset the area. From the battle guide, R retries and Q returns to the field. Changes last for this session only.

## Source and checks

Open the local index.html with the assets folder beside it to run from source. The standalone file one level up contains the same code and embeds the images. Run the following in this directory with a recent Node.js installation.

```sh
node build.cjs
node tests/engine.cjs
node tests/mine.cjs
node tests/balance.cjs
```

The optional browser checks require Python 3.10 or later and Playwright with its Chromium, WebKit and Firefox browsers installed. Recording also needs FFmpeg with libx264 and ffprobe. The review folder can be placed anywhere writable.

```sh
python3 tests/play.py --out ../../review/keyboard
python3 tests/record.py --out ../../review/capture
```

- **battle.js** holds the fixed-step combat model. It runs without the browser. The tables at the top define encounter groups and tuning.
- **field.js** and **actors.js** handle movement, collision, alert range and Venn’s field poses. **game.js** connects field contact, menus, target choice and results.
- **scene.js** draws combat poses and impacts. **hud.js**, **icons.js**, **paint.js** and **type.js** handle the interface. **sound.js** performs the score and cues locally.
- **assets/** contains the original STILLWORLD bridge, mine, field, monster and cast art. **assets.js** loads the PNG files when running from source. The game honors the system’s reduced motion preference.
- **tests/** contains the rules checks, strategy simulations, browser tests and capture scripts. **notes/** contains the review, screenshots and machine-readable reports.
