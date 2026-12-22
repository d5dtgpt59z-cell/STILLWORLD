# STILLWORLD · The walking post office

[Play](../../STILLWORLD-First-Light.html) · [Watch the 31-second journey](checks/overland/World.mp4) · [Opening with sound](checks/overland/Larkwell.mp4) · [Town walks](Towns.html)

![Rillport’s packet pier](checks/overland/east-pier.jpg)

## The first crossing

Venn’s father rang Larkwell’s bell. On the ridge the bell falls silent, and the streets are disappearing from Sable’s map. Find the blue door. Knock twice with **E**. The pilot in Lantern Bay keeps a record of who got out.

On the three western journeys the tileset world opens automatically. Press **E** at Lantern Bay, Redpost, Bell Bridge and Cinderwick to continue the story. **Tab** switches to the local road or back to the world. From town, **Tab** sets out.

When a patrol spots you, it gives chase for about two seconds. Contact starts battle. Sprint with **Shift**, slip around its feet or put terrain between you and the enemy. On the tileset world **E** interacts with places and vehicles. The local road still offers **E** to challenge a nearby enemy. Story guardians keep their posts.

Call the landship with **V** and travel west. **E** at Lantern Bay plays the orchard conversation if you missed it. On the next road stop at Redpost before Bell Bridge. The northern road leads to Cinderwick. The required battles remain in the chapter.

## Moving between places

| While playing | Keys |
| --- | --- |
| On an open road or town exterior | **Tab** sets out. **Y** opens the local map, where **Tab** switches to the atlas. |
| On the survey | **WASD** moves, **Shift** speeds up, **E** interacts, **Y** opens the chart, **G** toggles the small map and **− / +** adjust distance. |
| Western roads and open land | **V** calls or parks the landship. **Z** goes below deck while driving. |
| Packet boat, from III | Walk the Rillport pier to its end and press **E**, or press **B** by a port or water’s edge. **E** or **B** moors near shore. |
| Winged landship, from IX | **I** takes off. **Z** opens the same cabin. **I** or **E** lands on walking legs over open ground. **B** transfers to a boat over water. |
| At sea or in flight | **W / S** controls thrust and reverse. **A / D** turns. **Shift** adds speed. |
| Returning to the story | Close the chart or cabin first. **Tab** returns to the chapter. **X** leaves a side district at its world location. |

On the survey, locations open with the campaign. **E** at a town lets you explore its district and interior, speak to residents and repair lamps. The original chapter retains its shops, puzzles and gates. In III, with the passenger list complete, moor at Lantern Bay and enter the harbor. Once the gauge is primed, sail to Underbough for the landing. Other visits leave the story objective in place. Return to the chapter with **Tab** to continue its local route.

![The mailroom while parked](checks/overland/landship-cabin.jpg)

## One ship, two ways to travel

At Pilgrim Sound in Chapter IX the postal landship gains folding wings. Flight unlocks automatically, including on older saves. Press **I** on the world map to fly. On landing, **V** parks the ship so you can walk. Use **Z** in either mode to visit the deck. The helm holds your position while you are below.

![Landship in flight](checks/wings/air.jpg)

## Below deck

**V** opens the quarters of the travelers currently aboard. Use **A / D** to change rooms, **E** to talk, **X** to return to the deck and **Z** for the helm. Check back after the crew reunites and after personal quests. Each room uses the same cutaway with its own colors, belongings and portrait.

![Pip’s quarters](checks/wings/crew0.jpg)

**B** opens the workshop. From Chapter III, visit Wick Island east of Pearl Quay and inspect the lighthouse on land. Fit the keeper’s lens in the workshop to start ordinary roaming battles with an extra quarter of a gauge. From Chapter XIV, land at Last Watch south of the Sunwheel, inspect the lamp and choose whether to light it. Winning earns the brass star, which adds 24 HP per traveler in battle.

[Island chart](checks/wings/chart841.jpg) · [Flight and reload test](checks/wings/flight.json)


The six-legged post office carries Venn or Pip. Park anywhere it can walk. The deck has its own position and the parked ship stays put. Walk up to a station and press **E**.

| Station from left to right | Use |
| --- | --- |
| Bunks | Rest for **12 extra Haste** until the next victory. Resting again keeps a single bonus. |
| Chart table | Check the world and the ship’s position. Press **Y** to close. |
| Workbench | Change equipment once party gear is available. |
| Mail slots | Read a different message in each chapter. |
| Lower gangway | Return to the helm. **Z** also returns from anywhere on deck. |

## Encounters and rewards

Distance determines when a roaming enemy appears on the survey. On foot or aboard the landship, steer around it or let it pass. At sea, turn away from the approaching Glass Ray. A battle starts when your footprints overlap. A stopped party can still be caught. Opening the atlas, entering the cabin and flying are safe. The landship counts 68% of the distance walked toward the next sighting. Sailing counts 145%.

[Combat rules](../combat/battle.js) scale Veilcap, Pallbear and Glass Ray with chapter, level and the number of active fighters. A chapter cap lets a well-trained group pull ahead. Solo Pip has a shorter fight. [Rewards](../combat/growth.js) give one accessory per species per chapter for roaming encounters. Equipment grade follows party level up to the current chapter. Repeated fights yield fewer coins, with no further coins after eight in that chapter. XP tapers as the party pulls ahead and stops at level 50. Fixed patrol drops also follow their chapter. Original equipment in older journals keeps its original grade.

## How the world is built

The [FF6Tools map reader](https://github.com/everything8215/ff6tools/blob/gh-pages/ff6/ff6-map.js#L920-L980) reconstructs the two main FFVI worlds as 256 by 256 cells, each 16 pixels square. Layout, tile graphics, palette and tile properties are separate. The [SNES Mode 7 hardware](https://snes.nesdev.org/wiki/Mode_7_transform) could change the scale and rotation of that plane on every scanline. The view narrows toward the horizon and the vehicle remains in front. The [Game Boy Advance manual](https://csassets.nintendo.com/noaext/image/private/t_KA_PDF/AGB_Final_Fantasy_VI?_a=BATCtdAA0#page=9) illustrates the small map and heading indicator.

STILLWORLD uses an original 256 by 160 grid of 16-pixel cells in each era. The wider geography keeps the existing places in their east-west order. The [coasts and routes](../world/land.js) feed the [tile builder](../world/survey.js), [terrain](../world/relief.js) and [20 landmarks](../world/landmarks.js). The [camera](../world/view.js) samples ground line by line for flight and sailing, with an upright skyline and a curved horizon. The same data drives walking, mooring, landing, the chart and the minimap. The current surface is assembled in memory when first needed. The 47.86 MiB figure measures the offline file, not runtime memory.

[Travel](../world/travel.js) holds the party’s current position and the saved chapter location. [Landship animation](../world/landship.js), [cabin artwork](../world/cabin.js), [deck controls](../world/deck.js) and [sea and air craft](../world/skiff.js) are separate from the terrain. The illustrated atlas PDF remains a reference for the earlier geography.

## Verification · 18 December 2026

- [The opening](checks/overland/introtest.json) covers the voiced film, captions, the first checkpoint, reduced motion and the road to Pip. The game opens with 48 seconds. The optional wordless overture remains 36 seconds.
- [Post office and pier](checks/overland/postoffice.json) covers both roads and survey, all four stations, a deck save, returning to the parked ship and walking out to the boat. [Crossings](checks/overland/crossings.json) checks the I and III story gates separately.
- [Navigation](checks/overland/nav.json) checks 34 site positions and seven open-water docks per era. Bell Bridge joins the continents before the breach. Afterward, the western and eastern routes are separated. [Town geometry](checks/overland/towns.json) covers 600 traversals. [Town links](checks/overland/links.json) covers 72 approaches, 18 doors and six story gates.
- [Chromium](checks/overland/final.json), [Firefox](checks/overland/final-firefox.json) and [WebKit](checks/overland/final-webkit.json) exercised travel, a random sea battle, its payout, returning to the chapter, world wrapping and save restoration. [Migration](checks/overland/migrated.json) checked a shop save from the previous release with equipment and coins intact.
- [All 34 rules tests](checks/overland/checks.json) passed. [684 simulated battles and 155 reload checks](checks/overland/roam.json) cover all 16 chapters. The scripts won every fight with no knockouts. This leaves the challenge and frequency of random encounters open for human playtesting.
- [Direct campaign](checks/overland/main.json) and [expanded campaign](checks/overland/extended.json) reached the ending with 17 and 33 victories respectively. The latter completed all eight personal quests. These accelerated runs skipped films. [Delivery](checks/overland/delivery.json) records the player and both archives. Extracting the portable source and rebuilding yielded identical HTML.

The [gameplay reel](checks/overland/World.json) is silent with two cuts between chapters I, III and IX. The [opening](checks/overland/Larkwell.json) has synchronized sound. Both videos are separate from the offline game.
