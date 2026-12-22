# STILLWORLD · The Road Home

Magnusoft | Desktop scene study | December 16, 2026

Open `index.html` in a desktop browser. This folder contains the editable build. The separate `STILLWORLD.html` release contains everything in one file and also opens offline. The scene begins on the ridge. The score starts with the first interaction.

## Controls

| Action | Keyboard or mouse |
| --- | --- |
| Continue | Enter, Space, E or click |
| Examine Sable’s map | Point at a marker and click, or use the arrow keys and Enter |
| Previous line | Backspace |
| Show the landscape | H |
| Sound | M |
| Full screen | F in supported browsers |
| Restart | R |
| Controls | ? or the upper-right help button |

The bridge and clock are optional memories. The blue door advances the story. If you click during the window animation, the first click completes it. The next click continues the conversation. Replay returns to the opening.

## Creative decisions for review

The shot keeps the valley’s bridge, streets and foundations. The tower survives on Sable’s map. Time appears to stop when Venn listens. The race to the bridge, the clock running fast, the blue door, the window and Sable’s last exchange with Venn are draft story beats. The eclipse has no assigned meaning yet.

This is a single 16:9 scene for desktop. The painted view and dialogue remain at a fixed 768 × 432 game resolution. A 1536 × 864 window displays 2× pixels. Other screen shapes get a matte around the scene. The scene ends at the replay card. Walking, battles, saves and the remaining story are outside this build.

The written handoff and first HTML prototype were available for this pass. The earlier concept PNGs and second HTML study still need a direct visual comparison. New artwork was generated with built-in ImageGen. The source PNGs and exact prompts share filenames in `art/`. The original handoff is in `notes/`.

## Edit and build

| File | Responsibility |
| --- | --- |
| `story.js` | Dialogue, destinations, map landmarks and history |
| `game.js` | Desktop input, audio cues, canvas fit and the scene clock |
| `art.js` | Registered landscape, character placement, map details, light and weather |
| `cape.js` | Hand-authored pixel animation for the cloak |
| `interface.js` and `type.js` | Panel decoration, marker positions and custom bitmap lettering |
| `sound.js` | Original Web Audio score, wind and silence |
| `assets.js` and `assets/` | Runtime image list and WebP files |
| `art/` | Full-resolution generated masters and prompts. Venn and Sable each have two portraits. |
| `tests/` | Optional browser smoke tests using Python Playwright |

Run `node build.cjs` in this directory to create a fresh `STILLWORLD.html` from the current JavaScript, markup and WebP files. Only Node’s standard library is needed for this step. Editing PNG masters is optional. Run `node prepare-art.cjs` with Sharp available to rebuild the WebP assets from them. The three landscape files are overlapping portions of one illustration. They share a common perspective. The map markers use fractions of the full drawing’s width and height.

To check a local rebuild, run `python3 tests/verify.py` from this directory with Playwright and all three browser engines installed. It exercises navigation, two optional memories, map selection, audio activation, replay, reduced motion and desktop window sizing. Browser screenshots go to `tests/captures/`.
