# STILLWORLD · The passage mechanisms

Approach the marked device on the trail and press **E**. Each mechanism opens in close-up. Take as long as you like. Even the tide advances only when you wait or sail. All the clues needed to play appear on screen, including the notes for the bells.

Use **Q** to undo one move or **R** to return the whole mechanism to its starting position. **X** puts the controls away and keeps your work for later. **E** checks the setting, offers a hint if something is wrong and opens the passage when the machine is ready. The guardian still guards the far side.

## Hints

| Chapter | Mechanism | What to look for |
| --- | --- | --- |
| II | Root lights | **A/D** moves between lamps. **W** flips that lamp and its immediate neighbors. An end lamp has only one neighbor. |
| III | Shoal passage | **W** waits one beat. **D** sails through the next arch at the marked water level. Sailing also advances the tide. Watch whether the water is rising or falling. |
| IV | Bell canon | Read the score from right to left. **A/D** selects a bell. **W** sounds it and writes its number in the answer line. **S** erases the last note. |
| V | Salvage crane | Use **A/D** to travel between posts, **W** to lift and **S** to lower. Make room for the heaviest ring on the right by parking the other two on the middle post. |
| VI | Night file | **A/D** picks a pair of receipts. **W** swaps them. The 11 PM receipts come before the 12 AM ones because the shift crosses midnight. |
| VII | Drive belts | **A/D** selects a pulley and **W** shifts the belt. The first pair multiplies the spindle speed. The second pair divides it. The crown must make four turns for every six at the spindle. |
| VIII | Post route | Use **WASD** to follow the planks. Visit all eleven houses before you go to the postbox. Walking straight back over your last step lets you change course. |
| IX | Mooring line | Use **WASD** to steer the boat and push the reel. Get it one space to the right, then sail behind it and push toward the top bank. **Q** can rescue it from a corner. |
| X | Sun graft | **A/D** selects a mirror and **W** tilts it. The ray from the left needs to travel up, across the top, down and then right to reach the cutting. |
| XI | Depth trace | **A/D** selects an echo. **W** moves it right and **S** moves it left. Peaks wrap around the ends. Align all eight tips in each row with the gold marks. |
| XII | Shunting yard | The front coach is on the right of the arriving train. **D** sends it through. **W** parks it on the siding. **S** releases the last parked coach. The siding holds two. |
| XIII | Witness marks | Use **A/D** to select a stack and **W/S** to leaf through it. Begin with the left cover. Find the page whose cuts line up with it, then move on to the next join. |
| XIV | Twin locks | Use **WASD** to steer both boats. Left and right are reversed for the second boat. A wall can hold one boat still while you steer the other past it. |
| XV | Seven minutes | **A/D** changes keys, **W** winds and **S** unwinds. Key I advances the harbor by one minute and Larkwell by two. Key II advances the harbor by two and turns Larkwell back one. Listen for six in Larkwell at 5:53 in Lantern Bay. |

## Solutions

Start with **R**. Press the keys in order. Spaces separate groups of moves. The final **E** confirms the solution.

| Chapter | Keys from reset |
| --- | --- |
| II | `W DD W DD W E` |
| III | `WW DD W DD W D E` |
| IV | `DW DDW AW AAW DW E` |
| V | `WAS DWDS DWAS AWAS AWAS DWDS DWAS E` |
| VI | `DDW AW AW DW DDW AW E` |
| VII | `W DW DDW E` |
| VIII | `SS D W D W D SS D WW E` |
| IX | `W DD S D WW S AA WW DDD E` |
| X | `W DW DW DW E` |
| XI | `WW D SS E` |
| XII | `WD WD SS D E` |
| XIII | `W DS DS DW E` |
| XIV | `WW DW DW DD E` |
| XV | `WWW D WW E` |

The [mechanisms](../dungeons/mechanisms.js) use a common keyboard and checkpoint interface. Run `node tests/deep-mechanisms.cjs` from the editable game folder to replay all fourteen solutions, reopen every partial solution and check each reachable board position.
