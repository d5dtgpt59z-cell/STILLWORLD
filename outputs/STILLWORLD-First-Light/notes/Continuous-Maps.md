# STILLWORLD · The sixteen crossings

[Choose a crossing](Routes.html) · [Start at Lantern Grove](../FieldPreview.html) · [Start the campaign](../index.html)

![The sixteen chapter landscapes in order](fields/Routes.jpg)

Every chapter has a new place to explore between two familiar landmarks. You can follow the low road past a landmark, see it again from above, then make your way back across it. The starting village streets, rooms, shops and encounters remain part of the journey. Their local maps use the art and coordinates of the places you walk through.

## Start at the bridge

In the separate preview, press **E** on Start and advance the conversation. Walk north between the lanterns. The short turn east ends at a landing. Keep going north and turn right under the bridge to find something Morrow remembers. Back at the stone crossing, walk west. The path down leads to a chest. The steps up lead to the root lights and the high bridge.

On the other side, follow the steps south to release the ferry. Press **E** again to ride back across the water. You can use it both ways. If you came for the gate, climb north and follow the water west to the tree. Opening the root lights will get you through.

## Walking and navigation

| Key | While exploring |
| --- | --- |
| **WASD** and **Shift** | Walk and run. **−** and **+** change the camera distance. |
| **E** | Read, open, operate, cross or challenge a visible patrol. |
| **Y** and **Tab** | Open the local map, then switch between it and the world atlas. The mint diamond marks your feet. |
| **J** | Check the next task, the two endpoints, your shortcut and any discoveries. |
| **B** | Study an enemy before engaging. |
| **Q** | With a pet along, put an undiscovered item or memory on the local map. |
| **X** | Put a puzzle away. In the room just beyond a crossing, retrace your steps. |
| **H** | Pause or resume. |

The [gallery](Routes.html) opens each crossing in a separate preview save. **WASD** moves between pictures. **E** opens the selected route. Press **E** again at Start. **Continue** reloads your last visit to that preview. These are ordinary campaign checkpoints recorded at the entrances. The gallery and the preview are separate from the game title and the campaign save. For the full story, open the campaign instead.

## Where the paths lead

| Chapter | Crossing | From | To | Shortcut |
| --- | --- | --- | --- | --- |
| I | [The Copper Run](../FieldPreview.html#1) | Winding House | Casting Floor | Ore hoist |
| II | [Lantern Grove · High Crossing](../FieldPreview.html#2) | Hall of Names | The Lower Gate | Chain ferry |
| III | [The Tide Arches](../FieldPreview.html#3) | Salt Walk | Gauge House | Tide skiff |
| IV | [The Hanging Choir](../FieldPreview.html#4) | Cloister | Water Organ | Choir hoist |
| V | [The Sorting Floor](../FieldPreview.html#5) | Dry Dock | Diving Bell | Salvage cage |
| VI | [After Hours](../FieldPreview.html#6) | High Arcade | Night Office | Parcel chute |
| VII | [Spindle Walk](../FieldPreview.html#7) | Gear Train | The Governor | Wind lift |
| VIII | [Snowbound Post](../FieldPreview.html#8) | Mill Lane | Platform | Ice crossing |
| IX | [Whalebone Sound](../FieldPreview.html#9) | Pilgrim | Saltmead | Tidepool ferry |
| X | [The Bough Road](../FieldPreview.html#10) | Lanterns | Root Bridge | Seedlight arch |
| XI | [The Sounding Glass](../FieldPreview.html#11) | Lantern Bay | Sounding Gallery | Diving bell |
| XII | [Saltmead Siding](../FieldPreview.html#12) | Coach | Siding | Porter’s cart |
| XIII | [The Witness Court](../FieldPreview.html#13) | Canal Row | Courtroom | Court ferry |
| XIV | [The Star Locks](../FieldPreview.html#14) | Lock | Threshold | Moon ferry |
| XV | [The Clock Library](../FieldPreview.html#15) | Ferry Stairs | Seven Windows | Pendulum lift |
| XVI | [The Orchard Walk](../FieldPreview.html#16) | Mill Lane | Tower Stairs | Orchard gate |

Chapters II through XV each have a [mechanism](Dungeon-mechanisms.md), a pair of [optional enemies and two chests](Dungeon-rewards.md). The patrols pay coins and equipment. They grant no XP, so exploring leaves the level curve intact. Guardian victories remain mandatory. The Copper Run and the Orchard Walk leave room for conversation. The [field script](Dungeon-script.md) includes the discoveries off the main path.

## Building a place

Draw the connected ground first. Give the player a landmark they can identify from more than one approach. Place rewards and discoveries where they invite a detour. Trace walkable widths in the original painting’s coordinates. Check each fork with the camera close enough to read the characters. On the return trip, make earlier decisions visible in the scenery, machinery or party dialogue.

The design study used [Final Fantasy VI maps](https://fantasyanime.com/finalfantasy/ff6/ff6maps.htm) to examine room relationships. [Mt. Kolts](https://www.thonky.com/final-fantasy-vi/mt-koltz) shows how an outdoor bridge can reorient a player after a cave. [The Magitek Factory](https://www.thonky.com/final-fantasy-vi/magitek-factory) uses machinery for travel. In [Darill’s Tomb](https://guides.gamercorner.net/ffvi/walkthrough/darills-tomb), changing the water level gives the player a reason to revisit a familiar space. STILLWORLD uses original paintings and layouts.

### Implementation

- Each `assets/pathN.png` is a continuous 1536 × 1024 landscape. The [field definitions](../dungeons/fields.js) and adjacent chapter files describe junctions, steps, optional spurs and the two sides of each exit. The [walker](../dungeons/walk.js) tests the party leader against walkable ground and remembers the path of the followers. Lantern Grove also preserves which level the player is on.
- The [crossing controller](../dungeons/route.js) keeps a checkpoint for the parent room and a separate position on the crossing. Both ends retain their doorway coordinates. A scripted onward trip can still bypass a return door. Completed areas in older journals stay completed.
- The [map renderer](../dungeons/chart.js) projects the positions the current scene uses for interaction. Plot the landmark where the player can stand. Keep the same orientation and proportions when the camera pulls back. Copperworks keeps its schematic for the connected rooms, and the Copper Run has a local map of its own.
- The [view](../dungeons/view.js) draws the [chain ferry](../dungeons/ferry.js) and riders crossing the Grove in real time. Other shortcuts use a brief transition between fixed endpoints. Reduced motion skips the ride.
- The [preview builder](../dungeons/preview.cjs) reads the sixteen bundled entrance saves. Rebuild it and the older Copperworks preview after changing the game bootstrap or the list of scripts.

See [release checks](Release.md) for the tested routes and save migration.
