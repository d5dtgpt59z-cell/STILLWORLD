from pathlib import Path
p=Path('README.md')
s=p.read_text().replace('STILLWORLD · The Seventh Minute','STILLWORLD · The Seventh Minute and The Lantern Grove',1).replace('**Chapter one ·','**Chapters one and two ·',1)
s=s.replace('| Key | Use |','''From the title, **E** starts or continues the main story. At the end of Chapter One, press **E** to follow the copper line to Underbough. The travel purse, gear, skills, victories and letter choice carry forward.

**2** on the title screen starts or resumes Chapter Two in its own save slot. This shortcut begins with Pip carrying the letter, 65 coins, unspent starting points and no previous victories. Return to the title with **H**, then **R**. **E** selects the main journey again. Using the shortcut does not change the main checkpoint.

| Key | Use |''',1)
s=s.replace('| K | Gear and skills after Pip joins |','| K | Gear after visiting Nell, skills after Pip joins |\n| 1 / 2 / 3 in K | Training, gear, lineup once Morrow joins |')
s=s.replace('## The party','''## Chapter Two · The Lantern Grove

Meet Morrow at the bridge in Underbough. Across the water, Rue keeps the ferry office. The center house is an inn and the large western door leads to Tansy’s counter. Use **H** for the current objective and **J** for crew marks. A turquoise diamond points toward the next main stop. Gold glints suggest other things to inspect. The inn and Pip’s parcel delivery are optional.

**K**, then **3**, opens the lineup after Morrow joins. Highlight one of the three fighters and confirm with **E** to trade places with the reserve. Everyone keeps their own gear and shares XP. Your first fighter leads on the map and gets the first command. Press **1** in the journal for training or **2** for equipment. **Tab** changes the traveler. Swapping partners can change which team attacks are available.

The lower gate uses **WASD** to select a channel and **E** to turn it clockwise. Water travels through connected edges. **R** aligns one section and **X** backs out without losing your work. After the ending, press **E** to revisit Underbough, or **X** to return to the title.

[Walkable interiors](notes/Rooms.md) · [Gear, shopping and the reserve](notes/Trading.md) · [Morrow and the new battles](notes/GroveBattle.md)

![Choose three travelers](notes/rooms/Lineup.png)

The two new score cues are *A Light in the Window* and *Forty-three Lamps*. Chapter Two uses portrait dialogue, music and sound effects. The three voiced films belong to Chapter One.

## The original party''',1)
s=s.replace('The party reaches levels 2 through 5 at 30, 84, 145 and 215 XP.','The party reaches levels 2 through 6 at 30, 84, 145, 215 and 310 XP.')
s=s.replace('## What’s in the chapter','## Chapter One · The Seventh Minute')
s=s.replace('The three finished atlases are [Venn](assets/vennMotion.png), [Sable](assets/sableMotion.png) and [Pip](assets/pipMotion.png).','The four finished atlases are [Venn](assets/vennMotion.png), [Sable](assets/sableMotion.png), [Pip](assets/pipMotion.png) and [Morrow](assets/morrowMotion.png).').replace('the three character files','the four character files')
s=s.replace('node animation/build.cjs --proof','node animation/keepers.cjs\nnode animation/build.cjs --proof')
s=s.replace('node tests/motion.cjs\npython3 tests/practice.py','''node tests/motion.cjs
node tests/trading.cjs
node tests/grove-battle.cjs
python3 tests/indoors.py --out ../review/interiors --shots --browsers chromium webkit firefox
python3 tests/handoff.py --out ../review/continuity --browsers chromium webkit firefox
python3 tests/lantern.py --out ../review/grove --browsers chromium webkit firefox
python3 tests/lantern.py --alternate --out ../review/lamps --browsers chromium webkit firefox
python3 tests/lantern.py --all --paced 160 --shots --out ../review/long
python3 tests/practice.py''',1)
s=s.replace('The [check reports]', '''Current results are in [the two-chapter checks](notes/checks/lantern). The full Chapter Two timing uses a known path, four roaming fights, both larger encounters, the inn, an errand, gear changes and manual pipe turns. It includes reload checks. Duration varies with reading speed, optional stops and combat. The other reports below describe the earlier Chapter One build.

The [check reports]''',1)
p.write_text(s)
