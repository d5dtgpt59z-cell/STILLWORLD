# STILLWORLD · The Road Home

**Magnusoft · Desktop RPG · Project handoff · 18 December 2026**

The last release has a playable 16-chapter campaign. Its 16 new crossings join existing destinations. **Two pieces of work remain open.** Ryan asked how much of the Underworld and Preservation Machine made it into the game. [The continuity review](STILLWORLD-Continuity.md) separates playable scenes, unused designs and the changed ending. He also requested the same connected level design for towns and interiors. That work paused before implementation when storage ran low. The Mac cleanup is complete. No new development began during the handoff.

## Finding the game

| What you need | Where it lives |
| --- | --- |
| Project library | [Start Here](STILLWORLD/00%20Start%20Here.html) links to the original files under `outputs/` and `work/`. |
| Campaign and existing saves | [STILLWORLD-First-Light.html](outputs/STILLWORLD-First-Light.html). Keep the path, browser and profile stable. A private window or a different URL can show an empty journal. |
| Editable source | [Game folder](outputs/STILLWORLD-First-Light/) with [index.html](outputs/STILLWORLD-First-Light/index.html), [game.js](outputs/STILLWORLD-First-Light/game.js), [campaign.js](outputs/STILLWORLD-First-Light/campaign.js) and [guide](outputs/STILLWORLD-First-Light/README.md). Plain JavaScript and 2D Canvas. |
| Story and art direction | [Game bible](outputs/STILLWORLD-First-Light/STILLWORLD-Game-Bible.md), [original story brief](outputs/STILLWORLD-Handoff.md), [Ryan's visual brief](STILLWORLD/04%20Writing%20and%20design/Visual%20Fidelity%20and%20Animation%20-%20original%20brief.md), [theater guide](outputs/STILLWORLD-First-Light/theater/README.md). |
| Latest release | [Continuous Maps source ZIP](outputs/STILLWORLD-Continuous-Maps-Source.zip) and [release checks](outputs/STILLWORLD-First-Light/notes/Release.md). Earlier packages in this folder are history. |
| Level design | [Walk through Lantern Grove](outputs/STILLWORLD-Lantern-Grove-Walk.mp4), [route gallery](outputs/STILLWORLD-First-Light/notes/Routes.html), [preview with separate saves](outputs/STILLWORLD-First-Light/FieldPreview.html), [continuous map guide](outputs/STILLWORLD-First-Light/notes/Continuous-Maps.md). |

## Decisions to carry forward

- **Desktop, 16:9, keyboard only.** WASD moves, Shift runs, E confirms, X backs out, H pauses. Use − and + for distance, Y for the local map, Tab for the world atlas, J for journal, K for party and L for quests when available. The title offers Start, Continue and Options. Keep chapter selection in Pause, styled as an old contents page.
- **16 chapters, eight travelers.** Venn, Sable, Pip, Morrow, Orrik, Vesper, Noll and Hush each have a [personal quest](outputs/STILLWORLD-First-Light/notes/Personal-quests.md). Formations change as the party reunites. Keep gear and training with their owner. Six pets have bonds, chosen evolutions and a once-per-battle summon. See [companions](outputs/STILLWORLD-First-Light/notes/One-House-at-a-Time.md).
- **Side-view ATB and mandatory bosses.** Three required victories in I, one each in II–XV, and a playable morning in XVI. Preparation can give a head start. It cannot replace victory. Preserve visible monsters, optional encounters and imposing chapter bosses. After the last foe falls, let the animation finish, then show XP, coins, actual drops and level gains on a dedicated results screen. [Progression](outputs/STILLWORLD-First-Light/notes/Progression.md) caps at 50.
- **Menus and trade.** Use the illustrated pause treatment, appropriate portraits and consistent type. Keep faces clear, remove the vertical red stripe, and reserve character name labels for equipment and skills/training. Keep dialogue attribution. One traveler represents the party in shops with small comparisons. Label the shared inventory “Inventory.” [Inventory reference](outputs/STILLWORLD-First-Light/notes/Inventory.md).
- **Art and sound.** Original hand-directed 16-bit work. The Tecmo Theater reference informs camera and timing, and FFVI informs emotional range and spatial continuity. Keep the portraits frameless, characters on model and feet planted. Compose separate transparent planes and animate faces, limbs, cloth, weather and lighting. Use deterministic timelines with synchronized original film music, sound, dialogue and FFmpeg export. These rules cover story, bosses, trailers and promotions. Preserve [gameplay audio credits](outputs/STILLWORLD-First-Light/audio/CREDITS.md). Review actual rendered motion and sound, with independent visual review and Ryan's final creative approval.

## Town and interior work

**Current state.** The old streets, room art, counters and local charts remain playable. The [ten paired town studies](outputs/STILLWORLD-Towns/index.html) show selected surviving locations across the two eras. Their [manifest](outputs/STILLWORLD-Towns/manifest.json) identifies the artwork. They are separate from the campaign's walkable rooms. Preserve the catastrophe's geography when choosing return visits.

**Suggested first example once development resumes.** Walk through Lantern Bay, past a recognizable landmark, into Nell’s chandlery and back out to the same doorstep. Use a side route that returns to familiar ground, sightlines that explain where the door leads and a change worth spotting on the return. Match the original painting's ground, entrances and scale at all zooms. Keep Nell behind the foreground counter, the party in front, and the approach clear. Show a single uninterrupted walk with a purchase, exit, return, save and reload. Review that example before applying the approach to the others. Ryan rejected hallway-like maps and disconnected room swaps.

Paths below start in the editable game folder.

| Area | Useful files |
| --- | --- |
| Existing examples | `notes/Rooms.md`, `notes/Copperworks.md`, `dungeons/fields*.js`, `dungeons/walk.js`, `dungeons/route.js`, `dungeons/view.js`, `dungeons/chart.js` |
| First rooms | `towns.js`, `scenes.js`, `grove/coast.js`, `grove/inside.js`, `grove/places.js`, `grove/walk.js`, `grove/scene.js` |
| Later chapters | `voyage/chapter.js`, `voyage/places.js`, `crossing/rooms.js`, `returns/round.js`, `sequel/{early,late,finale,morning}.js` |

Test both directions and both walking speeds. Compare map markers to the actual interaction points. Preserve party order, money, equipment, one-time rewards, switches, journal navigation, saves made before a change and after-destruction variants. A location needs a continuous path on the ground, visible destinations and consistent door coordinates.

## Evidence and release workflow

The [direct run](outputs/STILLWORLD-First-Light/notes/checks/fields/main.json) finished at level 40 with 17 victories. The [expanded run](outputs/STILLWORLD-First-Light/notes/checks/fields/campaign.json) finished at 42 with 33 victories, all eight quests and 106 map checks. These recorded runs used an accelerated clock and skipped films. They establish reachability. Real playtime and visual approval need separate review. Use these later results over the older campaign table that predates the third opening victory.

On 18 December the four published files matched [the release hashes](work/dungeons/ship.log), all 1,215 source package entries matched disk, and all 32 JavaScript test suites matched their saved outputs. The path check covered 16 maps, 136 stops, 3,136 walks and 3,136 runs. Counter checks covered 128 frames and 12 views. No full browser replay was performed during handoff.

Quick checks from the game folder

```sh
node tests/counters.cjs
node tests/field-paths.cjs
```

For later work, review `tests/indoors.py`, `tests/charts.py`, `tests/field-upgrade.py` and `tests/field-preview.py`. Stage a new candidate with `node build.cjs ../../work/candidate.html` after checking that destination is free. That build also writes `assets.js` and `audio/bank.js`. Refresh both preview builders after bootstrap changes. The existing `work/dungeons/ship.py` expects evidence and hashes for the last release. Keep the published game intact until new evidence is ready. Check free space before large captures. The handoff and continuity notes live alongside the project and postdate the source ZIP.
