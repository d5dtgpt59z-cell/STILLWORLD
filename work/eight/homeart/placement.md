# Chapter Eight • Number Eight Mill Lane

All three plates are 1672 × 941 opaque PNGs. Each matching text file contains the image references and prompt. Coordinates below are native image pixels from the top left. The approach points are suggested actor foot positions. The artwork itself contains no actors.

## laneAfter.png

Use the original Mill Lane entrance at the bottom of the frame. The broken road beyond the clock arch and the split paving at right mark the limits of the remaining street. Keep rain and the torn red lantern suspended. The house casts the only pool of warm light on the cobbles.

| Feature | Pixel anchor | Suggested approach |
| --- | --- | --- |
| Blue front door | 895, 269 | 890, 419 |
| Letter slot | 895, 298 | 890, 419 |
| Lower step | 895, 357 | 890, 419 |
| Clock stopped at six | 273, 95 | 300, 379 |
| Pies and bread | 1456, 282 | 1354, 472 |
| Suspended lantern | 1181, 459 | 1180, 545 |

The porch lantern centers on (895, 184), flanked by windows at (751, 268) and (1042, 268). For collision, preserve the original lane up to the right edge of the steps. Give clearance to the spilled pot (1017, 361), fallen stool (1439, 385) and cracked paving beside the pot at (1508, 561). One possible walkable boundary follows.

```json
[[660,931],[640,765],[285,743],[184,595],[188,395],[252,283],[319,274],[358,389],[786,392],[866,330],[932,335],[993,388],[1054,403],[1351,407],[1398,441],[1452,449],[1405,550],[1400,671],[1357,717],[1013,759],[1003,932]]
```

## homeAfter.png

Use the existing blue house floor boundary. The stone threshold centers on (835, 909). Step into the room at (834, 764). The lifted spoon, curtain, leaf and fire are caught at the same instant.

| Feature | Pixel anchor | Suggested approach |
| --- | --- | --- |
| Kettle, glowing coals | 334, 253 and 334, 324 | 346, 490 |
| Shoe on workbench | 884, 260 | 838, 551 |
| Hanging leaf, broken pane | 890, 226 and 988, 125 | 838, 551 |
| Two bowls of soup | 1307, 246 and 1432, 246 | 1276, 506 |
| Suspended spoon above left bowl | 1300, 202 | 1276, 506 |
| Apple on right chair | 1506, 291 | 1390, 504 |

## doorDetail.png

Match cut from the letter slot on the field door. Keep the scrollwork fixed. For a flap movement, cover the recess with shadow, then compress the flap vertically about the top hinge. Clip the thin amber light to the seam as long as the flap is closed. The wood gouge just below the brass centers near (917, 797).

| Feature | Native pixels | 640 × 360 theater pixels |
| --- | --- | --- |
| Full brass frame | (275, 248) – (1564, 728) | (105, 95) – (599, 279) |
| Inner shadow | (417, 370) – (1423, 612) | (160, 142) – (545, 234) |
| Moving flap | (427, 386) – (1414, 586) | (163, 148) – (541, 224) |
| Hinge pivot | (920, 386) | (352, 148) |
| Warm seam | (437, 588) – (1400, 594) | (167, 225) – (536, 227) |
| Light center | (919, 591) | (352, 226) |

Coordinates refer to the full frame before any camera movement. Apply the same camera transform to the flap, recess and seam.
