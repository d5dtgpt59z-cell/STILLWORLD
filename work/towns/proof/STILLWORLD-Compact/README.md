# STILLWORLD · The Road Home

**Magnusoft · Chapters I–XVI · Compact source**

Extract the folder and open [index.html](index.html) in a current desktop browser. This edition plays offline. Press **E** to begin or confirm, **W A S D** to move, **Shift** to run, **H** to pause and **X** to back out. Press **Y** for the local map or **Tab** for the world atlas. **−** and **+** change the walking view.

Use the same browser, profile and file path for an existing journal. An extracted source folder has a different URL from the single-file game.

## Town walks

In Lantern Bay, follow the blue lamp at the end of the long pier. Cross Lantern Reach to the blue door, climb the west steps of the stockroom and visit Nell. The front door leads back to the original landing. Use **E** at a lamp and **Y** for the local map. Each of the ten districts has a small optional repair. Bring a part from outside and a part from inside to the local contact to light the lamps and earn 12 coins once.

[Doorways](neighborhoods/places.js) pair the landings for each visit. [Routes](neighborhoods/routes.js) joins them to the active chapter. [Street plans](neighborhoods/streets.js), [Lantern Reach](neighborhoods/harbor.js), [terraces](neighborhoods/terraces.js) and [interiors](neighborhoods/interiors.js) draw from the campaign tile banks. The journal keeps the party's position and lamp progress.

## Rebuild

From this folder run `node build.cjs`. Node alone can write the single-file game with the packed artwork and audio. Pass another output path as the first argument to change its destination. No server or package install is needed. Rebuilding from unmodified files produces the same bytes as the release.

## Change the game

- [game.js](game.js) controls the camera settings, game loop, input and saves. [campaign.js](campaign.js) holds the chapter order.
- [compact/world.js](compact/world.js) reads the regional tile banks and location maps in [assets.js](assets.js). This package includes the shipping assets. The full-resolution paintings, original recordings and asset compilers remain in the master project.
- [Browse the 131 named stamps](notes/Tiles.html). [index.html](index.html) loads `compact/stamps.js` before the town scripts. Use the displayed draw call with the scene’s canvas context and art object. Each stamp is a rectangular group of existing tiles, including nearby scenery. Movement, collisions, foreground masks and events are authored separately.
- [Game bible](STILLWORLD-Game-Bible.md) · [Music credits](audio/CREDITS.md) · [Effect credits](audio/effects.md) · [Font license](pause/OFL.txt). The orchestral gameplay tracks and film audio are encoded in WebM Opus in this edition. The effects retain their MP3 recordings.
