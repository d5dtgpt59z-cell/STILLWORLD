# STILLWORLD · Copperworks

The night shift has ended. Three lamps hang from four hooks. The lift at the bottom of the shaft is still lit.

![Venn, Sable and Pip on the ore line](copper/ride.png)

**Play just the dungeon.** Open [Copperworks.html](../Copperworks.html) from the extracted game folder. Choose **Start** with **E** to enter Shift Hall with Venn, Sable and Pip at level 3. This preview keeps a separate save. **Continue** resumes it. Keep the file with its neighboring folders.

**Play from the beginning.** In the campaign, finish the three mill signals in Cinderwick and take the tunnel. A save already at the Copper Lift or farther along keeps its place. Use the same browser profile and the original file path to resume.

Walk with **WASD**. Hold **Shift** to run. Press **E** to examine a gold glint, enter a doorway or engage a visible enemy. **B** opens the field guide. **Y** shows the mine map. **J** shows the current task, the fourth lamp, chest count and machine settings. **H** resumes. Follow the turquoise marker if you get turned around.

## The way down

1. **Shift Hall.** The flooded tunnel is straight ahead. Take the east door to Pump Wells. The west door starts an optional errand.
2. **Pump Wells.** Divide twelve marks of pressure equally between three pipes. Return to the hall, then head north to the sorting tracks.
3. **Sorting Tracks.** The signal box is to the west. Trace the upper route to Chain Trestle. Board the cart in the middle. **X** skips the ride. Reduced motion takes you straight to the destination.
4. **Chain Trestle.** Pull the safety catch at the ladder on the left. Line up with the bridge and walk east until the whole party is across. [The planks give way behind you.](copper/trestle.png)
5. **Winding House.** Release the cage brake at the central winch. Press **E** there again to ride up to the pumps. The cage works both ways. Continue east into the [Copper Run](../FieldPreview.html#1). Choose a side of the furnace. Both paths reach the landing above it. Look for an upside-down hook in the northeast and open the ore hoist for a quick ride back.
6. **[Casting Floor](copper/grates.png).** Stay on the dark grates. Pass below the first jet, above the second and below the third. Change lanes in the gaps. The jets block the way until you cool the furnace.
7. **The Foundry.** Approach the Stoker and press **E** to fight. The south steps lead to a way to prepare first. After winning, go east to the Copper Lift. You can press **X** on the lift approach to return to the Foundry before leaving for the wire.

![The complete map after the trestle falls](copper/map.png)

Dotted routes are closed. The service cage, the office door and the overflow gate can turn a long walk back into a short one. The map records the selected rail and whether the bridge still stands.

## The fourth lamp

Count the lamps in Shift Hall. In the Lamp Room, look for a check tied with red wool. It opens the Assay Office below. Inspect the envelope on the scale. If you remember the chalk lines in Cinderwick, take the drawing back to the kitchen and examine the boots on the right. This works even if you looked at the boots earlier. You can do it before starting the pump or come back by the service cage.

## Crystal Seam and the cooling channel

Choose the lower destination at the signal box for [Crystal Seam](copper/seam.png). The cart will take you back. The grate by the lake opens from below. At the Foundry, head south and turn the valves in order from cold to hot. **Blue, amber, red.** The gate to the lake opens, the vents stop and the party starts the Stoker fight with 25 extra percentage points on each time gauge, up to full. Press **Tab** to switch between ready travelers.

| Find | Reward |
| --- | --- |
| Lamp Room chest | 35 coins |
| Assay Office chest | Pit badge grants 18 HP and 8 extra percentage points on the gauge after Guard |
| Crystal Seam chest | Winder spring adds 4 attack and 6% gauge speed |
| Veilcap at Sorting Tracks | 30 XP, 20 coins and Veil silk |
| Pallbear at Crystal Seam | 30 XP, 20 coins and a Shrine bell |

Both patrols are optional. The three chests and the two victories each pay once.

## The Stoker

![The Stoker on the Foundry floor](copper/foundry.png)

Watch the [forecast](copper/stoker.png). When it shows **Shovel**, guard with the targeted traveler, use Venn’s Counter if he is the target or let Pip Redirect the hit. The shovel jams in the hatch. The next **Backdraft** hits the Stoker for 80 damage. With the hatch clear, that blast hits the entire party.

**Victory is required.** [The payout](copper/victory.png) is 35 XP, 35 coins and Emberglass. Equip it for 6 attack and 8 extra percentage points after Guard. Press **E** to continue. Slagback and Tinwhistle still guard the Copper Lift.

## Puzzle answers

**R** resets the open device. **X** closes it and preserves your settings. These sequences begin from reset.

| Device | Keys | Result |
| --- | --- | --- |
| [Pressure relay](copper/pump.png) | W W W W · D · W W W · E | 4, 4, 4 |
| [Signal box](copper/rail.png) | W D S D W E | Chain Trestle |
| Signal box | W D S D S E | Crystal Seam |

## Production notes

The twelve views use three new pixel-art sheets created with ImageGen for the mine. [Room boundaries](../copper/maps.js), [story](../copper/story.js), [machines and props](../copper/devices.js), [travel and saves](../copper/works.js) and [drawing and camera](../copper/view.js) are separate. The ride uses a moving distant landscape, a faster truss, the field cast and an articulated cart. The Stoker adapts an existing mechanical enemy rig with its own shovel, forecast, jam and furnace effects. The mine uses the existing score and sound library.

[Release checks](Release.md) · [Progression and equipment](Progression.md)

