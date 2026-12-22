from pathlib import Path
p=Path('compact/portable.md')
s=p.read_text().replace('Press **Y** for the local map or **Tab** for the world atlas.','Press **Y** for the local map, then **Tab** for the atlas.')
entry="""## The walking post office

Step onto an open road or out into town and press **Tab** to set out. On the survey, **Y** opens the full map and **G** hides or shows the small map. **E** enters a district, boards at Rillport’s pier or inspects a landmark. Use **Tab** to return to your chapter. The original roads and story crossings are still available.

Call the six-legged landship with **V**. Use **Z** at the helm to go inside. Walk north toward the bunks, chart table, workbench or mail slots and press **E**. The bunks give 12 Haste until the next victory. The workbench opens equipment once the party can change gear. The post changes with each chapter. Return by the lower gangway or press **Z**. **V** puts you back on foot.

The packet boat opens in III. Use **B** by a shore or port. The airship opens in IX with **I**. In either craft **W / S** give forward and reverse thrust, **A / D** turn, and **Shift** adds speed. **E** moors near land or lands the airship on clear ground. Travel on foot, by landship and by boat can bring a battle. Flight is safe.

[Terrain and ports](world/land.js), [tile survey](world/survey.js), [settlement art](world/landmarks.js), [camera](world/view.js), [travel](world/travel.js) and [deck](world/deck.js) are editable scripts. The game reconstructs the current era’s surface when first needed. The videos in the project library are separate from the game.
"""
p.write_text(s.replace('## Town walks',entry+'\n## Town walks'))
p=Path('README.md')
s=p.read_text().replace('47.76 MiB','47.86 MiB').replace('## Town walks','''## Across the islands

[Travel, encounters and saves](notes/World.md) · [Watch the landship and flight](notes/checks/overland/World.mp4) · [Watch the new opening](notes/checks/overland/Larkwell.mp4)

From an open road or town, **Tab** enters the survey. **V** calls the walking post office. **Z** takes you to its cabin. **B** launches the boat from III, **I** flies from IX and **G** toggles the small map. Press **Y** for the chart, **E** to interact and **Tab** to return to the chapter.

## Town walks''')
s=s.replace('After leaving the ridge, follow the turquoise marker.', 'At the lit window, press **E** for each knock. Follow the road to the orchard or use **Tab** and travel west to Lantern Bay.').replace('The [world atlas](assets/map.png) is the overview.', 'The [painted atlas](assets/map.png) is the original reference. World travel and the current atlas use the [tile survey](world/survey.js).')
p.write_text(s)
p=Path('notes/Release.md')
s=p.read_text().replace('## 18 December · Town walks','''## 18 December · The walking post office

[World guide](World.md) · [Opening film](checks/overland/Larkwell.mp4) · [Journey by land, sea and air](checks/overland/World.mp4)

A new game opens on Larkwell before the light goes out. At the window, knock twice with **E**. Check the passenger list in Lantern Bay. Use **H** when you need an objective.

From an open road or town, **Tab** sets out across the world. **V** calls the landship and **Z** opens the cabin. **B** launches the boat from III. **I** calls the airship from IX. **Y** opens the chart, **G** toggles the small map and **Tab** returns you to the chapter.

## 18 December · Town walks''')
p.write_text(s)
