# STILLWORLD · Town walks

**18 December 2026 · Connected towns and interiors**

[Watch the Lantern Bay walk](checks/towns/Lantern-Bay.mp4) · [Compare the town maps](Towns.html) · [Play the campaign](../../STILLWORLD-First-Light.html)

Ten districts open off familiar streets in 13 chapters. Each has a walkable street and a furnished interior. Both have two exits into the existing town or its buildings, plus a door between them. A player can cross a town by going through a building, or follow the original route. The story still determines when a shop, observatory or house opens.

## A first walk in Lantern Bay

1. Walk east along the long pier. Press **E** at the blue lantern to enter Lantern Reach. Press **Y** for the local map.
2. Follow the upper walk west to the blue door. Go inside and take the west stairs from the stockroom to Nell’s chandlery. The shop counter and the south exit are the originals.
3. Trade at the counter. The south steps lead to the shop’s front door on the harbor. Enter from the front and take the new side door back to the stockroom. The east stairs lead to High Street.
4. For the optional repair, look in the sea chest for the brass collar and take the lighthouse stairs down to the tide pool for the blue glass. Visit the net mender or dockhand to light the lamp. Look for the ferry at the mooring when the story brings you back in XI.

Every district has one lamp part outdoors and one inside. A glint marks an uncollected part. **J** shows local progress. Return both pieces to either repair point for **12 coins once per district**. The lanterns turn gold. Parts and repairs carry forward in the same journey, even when the street changes.

## Routes and return visits

The links open paired in-game maps. The gallery groups repeat visits that share an illustration. The campaign has 18 visits, including the second stop in Lantern Bay in I and the return to Underbough in III.

| Town | Chapters | Street and interior | Route to try |
| --- | --- | --- | --- |
| Lantern Bay | I, III, XI | [Lantern Reach and Nell’s stockroom](Towns.html#bay) | Compare the [relief pier](Towns.html#bayAfter) with the first crossing. |
| Cinderwick | I | [Ore Yard and the mill floor](Towns.html#forge) | Take the kitchen path, then follow the ore cart to the mill. Check the empty coat. |
| Underbough | II, III, X | [Sporelight Pool and Copper Cap loft](Towns.html#forest) | In II the loft connects Tansy’s workshop to the inn. In [X](Towns.html#forestAfter) the relief pier replaces the old crossing. |
| Rillport | III | [Fountain Market and the citrus arcade](Towns.html#rill) | Follow the spring steps past the stalls. Cross the arcade from Post Road to Market Walk. |
| Cantor Abbey | IV | [Washing Green and the string workshop](Towns.html#abbey) | Pass the fountain between the bridges. The workshop leads to Linnet’s shop and the sun court. |
| Skyglass | IV | [The Winter Orrery and post cottage](Towns.html#sky) | Read the sky clock before using the cottage door to the observatory. |
| Pearl Quay | V | [Silk Wharf and tea warehouse](Towns.html#port) | Help on the pier to reach Kit’s salvage. Return by the crab market. |
| Orison | VI, XIII | [Orange Court and the sorting floor](Towns.html#city) | Find Hush before visiting Ivo’s. Take the sorting floor to Clock Lane on the [later visit](Towns.html#cityAfter). |
| Larkwell | VII, VIII, XVI | [Bunting Lane and the letter room](Towns.html#autumn) | Number Eight opens after Mrs. Fenn’s visit, the [night postmark](Towns.html#snow) or the [three morning deliveries](Towns.html#morning), depending on the chapter. |
| Pilgrim Sound | IX | [The Split Rails and parcel depot](Towns.html#pilgrim) | Look through the rails at the drowned rooftops. The depot links the lower platform to Kit’s outfitter. |

## How the connections work

- [Town links](../neighborhoods/places.js) give both directions of a doorway one set of coordinates. [Route handling](../neighborhoods/routes.js) keeps the chapter underneath the excursion. Existing interactions take precedence when a character is already in reach. Optional `townWalk` save data records the district, street or room, position and facing. [Lamp stories](../neighborhoods/stories.js) and [reward checks](../combat/growth.js) use the same district identifier across visits.
- [Lantern Reach](../neighborhoods/harbor.js), [streets](../neighborhoods/streets.js), [terraces](../neighborhoods/terraces.js) and [interiors](../neighborhoods/interiors.js) build the current scene from the [tile library](Tiles.html) and existing artwork. The local chart and camera use the same assembled image. [Town view](../neighborhoods/view.js) draws lamps, party members and foreground objects, then reveals the destination through a widening doorway in 0.29 seconds. Reduced motion skips that transition.
- The [original town studies](../../STILLWORLD-Towns/index.html) and [art manifest](../../STILLWORLD-Towns/manifest.json) remain visual references. The [campaign maps](Towns.html) show the playable routes. The town work left the finale intact. The Archive survives the fight. The original brief calls for destruction of the mechanical heart. Any change to that ending still needs Ryan’s direction. See [continuity](../../../STILLWORLD-Continuity.md).

## Release evidence

At this milestone the single-file game measured **50,074,874 bytes (47.76 MiB)**, an increase of 104,900 bytes over the [first compact release](Compact.md). The [build log](checks/towns/build.log) records 95 tiled maps and 244 other images. The [delivery record](checks/towns/delivery.json) identifies the tested HTML and both ZIPs. The player ZIP contained that HTML alone. The 138-entry source ZIP rebuilt it byte for byte. The installed files may advance beyond these recorded hashes.

| Check | Recorded result |
| --- | --- |
| [All connections](checks/towns/links.json) · [test](../tests/town-links.py) | Isolated scenes exercised 72 links into existing locations and 18 doors between streets and rooms, both ways. Six story gates held. All ten repair fees survived restore without paying twice. |
| [Movement and keyboard walk](checks/towns/report.json) · [test](../tests/towns.py) | The movement controller completed 600 simulated traversals at walking and running speed in both directions. The Lantern Bay keyboard route covered 17 crossings, five reloads, all three zoom settings and four local maps. Sable kept the purchased weapon. The purse went from five coins to 17 after the repair, and the objective remained Pip. |
| [Browser matrix](checks/towns/browsers.json) · [old save](checks/towns/browser.json) | Chromium, WebKit and Firefox passed the town walk. Chromium also passed with reduced motion and continued a pre-update shop save at the same file URL. |
| [Recorded walk](checks/towns/Lantern-Bay.json) | The silent 63-second clip shows the east pier, stockroom, purchase, reload at Nell’s counter and front entrance. Both exits at the front land at (627, 770). |
| [Direct](checks/towns/direct.json) · [Expanded](checks/towns/expanded.json) · [Rules](checks/towns/checks.json) | Both automated campaigns reached the ending in XVI with 17 and 33 victories. The expanded run covered eight quests and 106 charts. All 32 rules suites matched. The campaign runs used an accelerated clock, film skips and a clipped display. Human pacing and final art approval remain open. |

### Local preview and saved games

For an existing journal use the [original file](../../STILLWORLD-First-Light.html) in the same browser and profile. The [NodeTerm project](../../../.nodeterm/project.json) has one Web View pointing to [the local preview](http://127.0.0.1:18761/STILLWORLD). It has separate saves. The [server](../../../work/towns/preview.py) listens on this Mac only and serves the installed game. It checks for updates while the title is idle. If the server stops, open [NodeTerm Preview.command](../../../STILLWORLD/01%20Play/NodeTerm%20Preview.command) and reload the view.

To repeat the checks from the original project root, choose fresh output folders and run the following commands with the local Playwright setup.

```sh
zsh work/compact/qa/check.sh tests/towns.py --html ../STILLWORLD-First-Light.html --out ../../work/towns/recheck-walk
zsh work/compact/qa/check.sh tests/town-links.py --html ../STILLWORLD-First-Light.html --out ../../work/towns/recheck-links
```
