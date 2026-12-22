# The War of Severance · Local edition

[Opening film](War-of-Severance.mp4) · [Offline build hashes](delivery.json) · [Development notes](staging/STILLWORLD-Compact/notes/Severance.md)

## What changed

- The War of Severance is ancient history. The engineer orders the Preservation Machine to keep the children safe. It is named on screen, and the Archive is introduced as its voice. The last order survives the armistice. Venn’s service belongs to a later generation. The story of his father still unfolds through the original chapters.
- Twelve new paintings in three contact sheets, fourteen shots, a synthesized score and 14 English performances introduce the campaign. The standalone movie is rendered from the same 1,847 Theater frames. Its encoded playback levels may differ from the live browser mix.
- The English cinematic dub uses ElevenLabs synthetic voices. There are 131 timed cues in 58 reels, including alternate edits, quest rewards and ship films. Hush remains silent. Sable reads the warning. Two narrative holds intentionally have no speech. The promotional reel is separate. Normal page-by-page gameplay text is unchanged. The existing reduced-motion preference skips later inserts as before. The introductory history uses still frames with synchronized narration.
- The player-facing surfaces for local roads, towns, connected interiors, playable chapter areas, continuous dungeons, quest maps, tower, childhood, lifts and side decks now draw from a shared survey renderer. The world and local maps use the same terrain stamps, architectural drawing functions and native event coordinates. Submaps stay top-down. Actors, special effects, cutscene art, ship instrument panels, battle backgrounds, puzzle views and some overlays retain their original assets. The large source banks are retained for those users and for rollback. Prop placement needs visual playtesting across the game.
- The custom staff roll follows the personal album. Magnus VonRobotsson is the sole name in the scroll. Existing third-party attribution is separate in Settings, C. The main theme, A Dream of First Flight, is by Jonathan Shaw. The title theme plays from the start of the album. The roll ends on The End and the postgame controls stay live.
- The extracted portable source rebuilds the player byte for byte. The player ZIP is 45.35 MiB. The 76.96-second review movie is separate from the game. The [previous local edition](backup/STILLWORLD-First-Light.html) and previous ZIPs remain in backup. There was no website publication.

## Checks

[Direct route](qa/direct/report.json) · [Alternate route](qa/expanded/report.json) · [Town doors](qa/rooms.log) · [Postal lifts](qa/depths.log) · [Overworld](qa/overland.log) · [Childhood](qa/child.log) · [Credits and New Game +](qa/credits.log) · [Prior saves](qa/upgrade.log) · [Chromium audio](qa/voice-chromium.json) · [WebKit audio](qa/voice-webkit.json) · [Local server](qa/local.json)

The accelerated keyboard routes skip movies. The audio tests decode each cinematic voice track and check for signal inside each caption interval. This does not judge acting, pronunciation, precise lip synchronization or every camera crop. The optional outings were not all manually replayed. The API did not expose account balances. No key is shipped with the player or source kit.
