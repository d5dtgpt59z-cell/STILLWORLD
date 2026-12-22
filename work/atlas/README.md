# STILLWORLD · World atlas and visible encounters

Magnusoft · December 2026 · Desktop RPG art and design

Open the labelled maps in `maps/` and the encounter storyboard in `STILLWORLD-Visible-Encounters.png`. The companion 14-page PDF contains the location guide, Pip’s route, five encounter layouts and the bestiary. The PNGs and data here are independently usable. The art tools produce static layouts. This pack contains no game executable.

## What the player sees

The party sees every enemy before a fight. A creature going on alert gives the player time to pull back. A clear way around the patrol leads to the exit. Touching either member of a pair starts a side-view Active Time Battle with exactly those two creatures. The Bell Keeper stands alone. There are no random encounter rolls or unseen reinforcements in these layouts.

At the Copper Lift, Venn can see Slagback and Tinwhistle on the right. Tinwhistle warns the badger as Venn comes closer. Backing off and taking the far side of the crystal outcrop lets Venn reach the lift. If he closes the gap, the bat’s whistle becomes the first threat to manage in battle.

| Room | Map location | Field lead | Visible opponents |
|---|---|---|---|
| Bell Bridge | Larkwell | Venn | Bell Keeper |
| The Copper Lift | Cinderwick | Venn | Slagback and Tinwhistle |
| The Lantern Grove | Underbough | Sable | Veilcap and Pallbear |
| Platform Seven | The Drowned Line | Pip | Last Conductor and Glass Ray |
| Meridian Vault | The Spindle | Venn | Hour Warden and Latchwing |

Venn, Sable and Pip are the example combat party throughout. The vault patrol guards the way to the heart. Bypassing the patrol still leaves the story confrontation ahead.

## The two maps

Sable’s first survey records the world before the disappearances. Venn already finds his home missing in the opening scene. The second map shows the larger catastrophe after the party breaks the Archive’s regulator. The breached sea exposes the railway, and the ruined crossing forces Pip to rediscover a prewar mail route. The intact chart, the brief return of the towns and the final release are distinct story moments.

The 21 names, precise geography, individual reunion beats and new monster abilities are working proposals. The route covers the story through the ending in outline. A complete scene-by-scene dialogue script remains open.

* `atlas/Living-world.png` and `atlas/Broken-world.png` are the clean art. The accompanying text files preserve the art prompts. Map labels stay separate.
* `atlas/places.json` holds each name, before and after label centers, before and after descriptions, and status. Label coordinates are relative to the top left of the 1586 × 992 map rectangle. A null label omits a site in that era. The art is a pair of illustrations, so the coordinates mark captions rather than travel nodes.
* `atlas/post.json` lists the eight characters, their locations and the proposed reunion beats in reading order.

## Art and placement data

* `atlas/monster-index.csv` connects each display name, internal ID, location, signature move and sheet path. `atlas/bestiary.json` holds names, moves, observations and battle effects in that order.
* `beasts/export/<id>/` contains a 384 × 128 field sheet, a 640 × 640 battle sheet, one JSON descriptor for each sheet and seven transparent individual PNGs. Field cells are 128 × 128, ordered idle, patrol, alert. Battle cells are 320 × 320, ordered idle, windup, action, hurt, reading across each row. Frame rectangles are in sheet pixels. The pivot and art bounds are relative to each cell. Grounded sprites use a foot pivot. Tinwhistle, Glass Ray and Latchwing use a center pivot. All battle creatures face right. Field creatures face left except the Bell Keeper. These are pose sets for encounter staging. Directional walk cycles, frame timing and chase behavior remain open.
* `atlas/room-*.png` and `atlas/arena-*.png` are the five clean overhead rooms and five clean side-view backgrounds. `atlas/cast/` contains only the hero poses used on the screens. `atlas/portraits/` contains the eight route illustrations.
* `atlas/staged/` contains five field and five battle compositions plus two additional mine studies for the alert and detour. Each PNG has a JSON file listing the source layers, trimmed art rectangles and ground contacts in output pixels. Source paths resolve from `atlas/`.
* `atlas/rooms.json` holds the encounter groups, story beats, warning cues and detours. Coordinates use a top-left origin. The field uses 960 × 540 layout units and battle uses 960 × 426⅔. Multiply both axes by the background width divided by 960. The `field` and `arena` arrays follow the enemy IDs in `pair`. Each placement gives center X, ground Y, longest rendered dimension and lift above the ground for a flying creature’s center. Grounded poses sit directly on ground Y. The `walk` pairs indicate proposed waypoints for a safe route. They are layout notes pending collision and play testing.
* `atlas/encounters.json` records contact rules and the two additional Copper Lift setups. The plates show an art direction for future implementation.

## Rebuilding on the Mac

The PNG and JSON exports are ready to inspect. For another export, start in the extracted STILLWORLD-World folder. The layout scripts were checked with Node 24, Sharp 0.35.6, Python 3 and ReportLab 4.4.9. The PDF uses Georgia and Trebuchet MS from the macOS Supplemental font folder.

```sh
npm install --no-save sharp@0.35.6
python3 -m venv .venv
.venv/bin/python -m pip install reportlab==4.4.9
node beasts/pack.cjs
cd atlas
node stage.cjs
../.venv/bin/python book.py
```

The packer checks alpha, padding and pixel equality between individual frames and sheet regions. Staging checks that each placed sprite fits the screen. The book script writes STILLWORLD-World-Atlas.pdf into the current directory by default. The artwork includes original ImageGen masters and the previously designed STILLWORLD Bell Keeper, cast and bridge. Generation prompts are included for reference. The export tools work from the saved PNGs.
