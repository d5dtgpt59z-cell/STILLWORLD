# STILLWORLD · The Bell Keeper

Magnusoft  /  Desktop battle study 01

Open **STILLWORLD-The-Bell-Keeper.html** in a desktop browser. All artwork, code and audio synthesis are included. The first command starts the clock. You can click menu entries or use the keyboard. The playable Road Home intro and character archive remain separate.

## How to fight

Watch the upper right. The orange meter shows when the Keeper will act, and the name beside its attack tells you who is in danger. Each hero's blue Time gauge turns gold when they can act. The Keeper hits harder and charges faster at half health.

**Wait** stops the gauges while you have a command to choose. **Active** lets the Keeper act while you decide. Both modes finish the current move before advancing the gauges. Switch with T or the hourglass button. A hidden tab automatically pauses a fight in progress.

| Key | Action |
| --- | --- |
| Arrow keys or WASD | Move between commands or tonic targets |
| Enter, Space or Z | Confirm |
| 1 | Attack |
| 2 | Use the current hero's special |
| 3 | Guard and shorten recovery |
| 4 | Select a tonic recipient |
| Tab or Shift + Tab | Cycle through ready heroes |
| Esc or X | Back out of targeting or open the pause guide |
| P | Pause or resume |
| R | Restart from pause or the results screen |
| T | Toggle Wait and Active |
| F | Toggle full screen when supported |
| M | Enable or toggle sound |

**Try a relay.** Use Venn’s Counter, Sable’s Survey and Pip’s Redirect on the opening three turns. Counter lets Venn block and hit back. Survey deals 23 and multiplies the next three hits by 1.5. Redirect sends a single hit to the Keeper or to a braced Venn for a stronger counter. The complete opening combination delivers a 243-point counter.

**Last Toll** affects everyone. Pip cannot redirect it. Guard reduces the next hit to a quarter of its usual damage. The four shared tonics restore up to 105 HP each and can revive a fallen companion. Select a recipient and confirm, or click a row in the party panel.

## Source

- `battle.js` defines the party, clock rates, damage, encounter sequence and move resolution. The same deterministic engine runs in the browser and the Node tests.
- `scene.js` draws the bridge, sprite poses, effects and damage numbers on a 960 × 540 canvas. The animation follows system reduced-motion preferences.
- `hud.js`, `paint.js`, `icons.js` and `type.js` draw the command menus and status displays with the intro's Ridge lettering.
- `sound.js` synthesizes the two-phase score, action cues and endings locally with Web Audio.
- `game.js` handles the render loop, input, pause, audio and integration. `index.html` loads the individual files. `assets.js` provides the relative image paths.
- `assets` contains the runtime images. The party sheets come from the STILLWORLD character archive. The original bridge and Keeper master sheets were created with built-in ImageGen. Both master PNGs and their prompts are under `notes`. This encounter uses the broad bridge and the lost bell motif as a design study. It stands alone and makes no changes to story progression or saves.

## Build and test

Run these commands from this folder with Node.js. Building the single-file game requires only the Node standard library.

```sh
node build.cjs
node tests/engine.cjs
```

If you change the master art, run `node prepare.cjs` first with Sharp 0.35.6 installed. It regenerates the Keeper frames, bridge and portrait sizes. The team battle atlases remain independent.

For browser checks, use Python 3 with Playwright and the Chromium, Firefox and WebKit browser binaries installed.

```sh
python3 tests/play.py
python3 tests/live.py
```

The first suite advances the browser display clock in steps and exercises the real canvas and input handlers. It writes screenshots to `captures`. The second uses a normal clock in Chromium for a full Wait-mode fight, full screen, and retry. Results are software tests. Difficulty and reaction windows still need player feedback.
