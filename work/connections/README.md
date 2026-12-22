# STILLWORLD · The connected world

[Play locally](http://127.0.0.1:18761/STILLWORLD) · [Visual walkthrough](../../narrative/Connected-world.html) · [Earlier audit](../../narrative/Visual-continuity.html)

## Source and release

Work in [the original source](../../outputs/STILLWORLD-First-Light/). The [scripts list](changes.txt) records game changes. The tests in that same source directory include updated overland and district expectations. The source zip contains the compact game and its builder. The test tools and the review page stay in this project.

In this directory, releasebuild.py copies changed scripts onto the original compact data banks, checks syntax and builds release.html. It is specific to this revision. New assets, new script files or manifest changes need a corresponding update to the compact packaging step. Keep the five compact asset banks. The raw development media is much larger. The extracted source in proof rebuilt the same HTML byte for byte. [Archive sizes and hashes](delivery.json) · [Local HTTP response](qa/local.json)

## Ownership of a trip

- game.js stores the chapter and the optional townGate separately. Saving inside a district or an adjoining shop preserves the last approach. TownRoutes supplies the actual town identity. The first return to the map restores that spot and clears the gate.
- world/travel.js checks chapter travel, the active town and then other permitted visits. An immediate return preserves a story position. A different approach chooses a gate by the direction and position of the actual street entrances. The chapter owns recruits, dialogue, objectives and combat progress.
- neighborhoods/routes.js uses TownSquare for other visits, with the same room definitions, floors, thresholds and local walk controller. TownLinks supplies both ends of each district. World visits deliberately omit chapter scripts. Inspection landmarks and story locks remain. The quick return shortcut is still available.
- world/view.js uses shared landmarks on the atlas and globe. The early chapter routes are projected from survey coordinates. Town, dungeon and combat art comes from the game's existing artwork and drawing code. No external asset service, save wipe or public deployment was involved.

## Evidence

[Verified build](qa/verified.json) · [Direct](qa/release/direct/report.json) · [Alternate](qa/release/alternate/report.json) · [Underworld](qa/release/depths/report.json)

Both automated campaigns reached the last morning with the eight quests complete. The alternate route opened 106 charts. The long runs skipped films and used a clipped canvas. They test logic, progression and return paths. The visual walkthrough uses separate rendered captures. Dungeon previews use isolated chapter starts. Battle and equipment comparisons include sample states. The walkthrough references local captures under work/connections and work/arcs. Keep those folders with it.

[127 visit fixtures and 508 door returns](qa/towns/links.json) · [Active chapter links](qa/live/links.json) · [Lantern Bay keyboard walk and reloads](qa/walking/report.json) · [Boat contact and flight](qa/travel/report.json) · [Battle render cases](arenas/all.json) · [Cast](qa/cast/report.json) · [Finale](qa/breakfast/report.json) · [Review page checks](qa/gallery.json)

The [Chromium](qa/chrome-ack/report.json) and [WebKit](qa/served-webkit/report.json) tests used isolated browser profiles at the actual player URL. Both walked Rillport from either side and reloaded a district save. Chromium reported an aborted transfer for the empty /ready acknowledgments. Both server responses and both browser fetch promises returned 204. WebKit also received 204 twice. The game document returned 200 and matched the release plus the local refresh script. A running game refreshes only when back at the unpaused title. No automatic refresh of an active play session is assumed.

A full real-time review of every film, every dialogue insert and all combinations of older personal saves remains outside the automated evidence.
