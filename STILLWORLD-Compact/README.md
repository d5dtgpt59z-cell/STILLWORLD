# STILLWORLD · The Road Home

**Magnusoft · Chapters I–XVI · Compact source**

Extract the folder and open [index.html](index.html) in a current desktop browser. This edition plays offline. Press **E** to begin or confirm, **W A S D** to move, **Shift** to run, **H** to pause and **X** to back out. Press **Y** for the local map, then **Tab** for the atlas. **−** and **+** change the walking view.

Use the same browser, profile and file path for an existing journal. An extracted source folder has a different URL from the single-file game.

## [The War of Severance](notes/Severance.md)

Start opens with the voiced War of Severance prologue, followed by a playable childhood in Larkwell. **A / D** walk, **Shift** runs, and **E** interacts. At the tower **W / S** move the minute hand and **E** fits the pin. Return to the blue door and knock twice. **H** pauses. **X** skips the current film or skips childhood while walking. Childhood checkpoints share the original Chapter I slot. Existing journeys continue at their original bookmarks.

After the crossing, inspect missing-person notices and the shelter register. Revisit the board after helping a family. A repaired route links Redpost and Bell Bridge. On the ship, check letters and revisit empty bunks when their owners return. Read the wartime records at Severance Field, Platform Seven and Lower Orison before trying the recording at Meridian Vault. The recording is optional.

All seven answers matter in the tower. A single knock asks for more time. The final illustrated album has **A / D** page controls, **E** for the morning town, **N** for New Game + and **X** for the title.

Original scene art was made with OpenAI image generation using this project's character sheets and cinema art. The assets are stored as WebP in home-art.js. The additional Theater scenes use homecoming.js and the existing projector. The 17 added pieces in audio/motifs.js use original synthesized instruments and the kitchen call from the game. Existing music credits still apply to the rest of the soundtrack.

## The walking post office

On the three western journeys the tileset world opens automatically. Press **E** at Lantern Bay, Redpost, Bell Bridge and Cinderwick to continue the story. **Tab** switches to the local road or back to the world. From town, **Tab** sets out.

When a patrol spots you, it gives chase for about two seconds. Contact starts battle. Sprint with **Shift**, slip around its feet or put terrain between you and the enemy. On the tileset world **E** interacts with places and vehicles. The local road still offers **E** to challenge a nearby enemy. Story guardians keep their posts.

 On the survey, **Y** opens the full map and **G** hides or shows the small map. **E** enters a district, boards at Rillport’s pier or inspects a landmark. Use **Tab** to return to your chapter. The original roads and story crossings are still available.

Call the six-legged landship with **V**. Use **Z** at the helm to go inside. Walk north toward the bunks, chart table, workbench or mail slots and press **E**. The bunks give 12 Haste until the next victory. The workbench opens equipment once the party can change gear. The post changes with each chapter. Return by the lower gangway or press **Z**. **V** puts you back on foot.

The packet boat opens in III. Use **B** by a shore or port. The airship opens in IX with **I**. In either craft **W / S** give forward and reverse thrust, **A / D** turn, and **Shift** adds speed. **E** moors near land or lands the airship on clear ground. Travel on foot, by landship and by boat can bring a battle. Flight is safe.

[Terrain and ports](world/land.js), [tile survey](world/survey.js), [settlement art](world/landmarks.js), [camera](world/view.js), [travel](world/travel.js) and [deck](world/deck.js) are editable scripts. The game reconstructs the current era’s surface when first needed. The videos in the project library are separate from the game.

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

## The new story films

[The eight edits](theater/crossings.js) use three packed art sheets and the existing projector, actors and music. The letter carrier and the response at the steps change the edit. Chapter VII returns control for the confession between the two halves of the film. Press **H** to pause or **X** to skip. Reduced motion retains the player-paced conversations. The review movies and uncompressed source images live outside this archive.
