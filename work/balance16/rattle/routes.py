from pathlib import Path
def edit(name,changes):
 p=Path(name+'.md')
 s=p.read_text()
 for a,b in changes:
  assert s.count(a)==1,(a,s.count(a))
  s=s.replace(a,b)
 p.write_text(s)
edit("notes/Along-the-Line",[
("Near a guardian, press **B** to study it or **E** to fight. To travel peacefully, walk around the guardian and use the equipment to either side.", """Near an enemy, press **B** to study it or **E** to fight.

Each guardian must fall before you can continue. You can walk around roaming monsters. For a head start against the guardian, solve the optional mechanism before the fight. Each traveler gains **25 percentage points of starting ATB**, capped at 100%. That puts the first two travelers at full charge and the third at 72%. Press **Tab** to choose who acts first. You keep the head start on a retry."""),
("**Leviathan** · Ease","**Prepare for Leviathan** · Ease"),
("**Briar King** · Inspect","**Prepare for the Briar King** · Inspect"),
("**The Diver** · Inspect","**Prepare for the Diver** · Inspect"),
("Each peaceful resolution pays the same coins as the fight, **130**, **140** and **150** respectively. Battles also award experience and equipment. The two rewards for a guardian are mutually exclusive.", """## Battles and rewards

The preparation coins and victory rewards stack. Approach each guardian and press **E** to start. All three gain speed and power at half HP.

| Guardian | HP | Optional preparation | Victory | Tactic |
| --- | ---: | ---: | --- | --- |
| Leviathan | 1,890 | 45 coins | 125 XP, 130 coins, Mooring knot | Guard Undertow with the named traveler. It protects their gauge and exposes Leviathan for two hits. |
| Briar King | 1,980 | 50 coins | 130 XP, 140 coins, Crown seed | Guard or redirect Sap Draw to stop the stag recovering 36 HP. |
| The Diver | 2,140 | 55 coins | 135 XP, 150 coins, Air stone | Guard Steam Vent, then use your strongest attacks. The open visor takes three hits at 150% damage. |

The fare box, purse and bottle each grant **40 XP** along with the coins. Roaming battles pay 65 XP each in IX, 70 in X and 75 in XI. The travelers share one level. Each level after the first adds 4 max HP to every traveler, and every two levels add 1 attack. Open **K** to spend each traveler’s training points.""")])
edit("notes/The-Return-Route",[
("At a chapter ending, **R** lets you revisit the area and **E** continues.", """At a chapter ending, **R** lets you revisit the area and **E** continues.

Fight each guardian to advance. Its preparation puzzle is optional. Complete the puzzle before the fight for extra coins and **25 percentage points of starting ATB** per traveler. The first two in line can act immediately. Press **Tab** to switch between them. The third starts at 72%."""),
("**The Conductor** · To pass peacefully, check","**The Conductor** · For a head start, check"),
("**The Bailiff** · To pass peacefully, inspect","**The Bailiff** · For a head start, inspect"),
("**Door Sentinel** · To pass peacefully, read","**Door Sentinel** · For a head start, read"),
("## Taking the battle route","## Battles and rewards"),
("""Walk past visible monsters to avoid them. Press **B** nearby to study or **E** to fight. Each guardian pays the same coins on either route. A battle victory also awards experience and an accessory. You can claim only one resolution per guardian.

| Guardian | Coins | Battle reward | Tactic |
| --- | ---: | --- | --- |
| The Conductor | 160 | Brass ticket | Guard Express to stop the train gaining a head start. |
| The Bailiff | 170 | Scale weight | Judgment targets the traveler with the most HP. Guard with that traveler to tip the scales for three hits. |
| Door Sentinel | 180 | Master key | Guard or turn back Deadbolt, then land three hits while the lock is open. |""","""Press **B** near a guardian to study its attacks, then **E** to fight. The preparation reward is separate from the victory payout. A retry keeps the head start.

| Guardian | HP | Optional preparation | Victory | Tactic |
| --- | ---: | ---: | --- | --- |
| The Conductor | 2,210 | 60 coins | 140 XP, 160 coins, Brass ticket | Guard Express. An unguarded hit fills 30% of the train’s next gauge. |
| The Bailiff | 2,280 | 65 coins | 145 XP, 170 coins, Scale weight | Judgment names the traveler with the most HP. Guard with that traveler to tip the scales for three hits. |
| Door Sentinel | 2,440 | 70 coins | 150 XP, 180 coins, Master key | Guard or turn back Deadbolt. The next three hits on the open lock deal 50% more damage. |

Walk past roaming monsters or fight them for 80 XP each in XII, 85 in XIII and 90 in XIV. The leather case, counter and sacks each grant **40 XP** along with their coins. Tonics restore up to 150, 155 and 160 HP in those chapters respectively. Use **4** to revive a fallen ally.""")])
edit("notes/The-Road-Home",[
("**H** shows your next stop.","**H** pauses the game. Open the journal with **J** to check your next stop."),
("Once the boat is tied up, board it to visit Kit and check the supplies.","Once the boat is tied up, board it to visit Kit and check the supplies for **115 coins and 40 XP**."),
("**Pass the Archive.** Approach the guardian and press **E** to fight. To leave the guardian at peace, check the desk on the left, then read the receipt at the desk on the right. Either route gives you access to the circuit below the middle window.","**Defeat the Archive.** For an optional head start, check the desk on the left, then read the receipt at the desk on the right. You earn **75 coins** and each traveler gains **25 percentage points of starting ATB**. Approach the guardian and press **E** to fight. Victory opens the circuit below the middle window."),
("The first change comes at 1,720 HP and the second at 860. Watch the forecast. Guard Shelter, then strike while the clock is exposed. Chimes hits the whole party. Return Recall with Pip or guard it to give the next three attacks extra damage. **6** calls any companion you have befriended once per battle. **B** opens the field guide. See [the guardian guide](../combat/guardians.md) for the earlier encounters.", """The Archive starts at **3,060 HP**. Preparation fills two time gauges and leaves the third at 72%. Press **Tab** to choose the first traveler. Venn’s Counter, Sable’s Survey and Pip’s Redirect can set up a relay.

- **First phase** · Guard Shelter to keep your time and expose the clock for two hits. Chimes hits everyone and leaves the clock open for two hits.
- **At 2,040 HP** · Watch for Recall. Send it back with Pip or guard the named traveler to open the clock for three hits. A counterstrike can use one of those hits.
- **At 1,020 HP** · Recall alternates with Chimes. Protect injured travelers before the party strike. A tonic restores up to **165 HP** and can revive someone who has fallen.

Press **6** to call a companion once per battle. Purl heals everyone still standing. Evolved Cinder hits the Archive for 104 and takes 25 percentage points off its gauge. **B** opens the field guide.

Victory awards **155 XP**, **190 coins** and the **Second hand**. Each optional patrol in XV pays 95 XP. See [the guardian guide](../combat/guardians.md) for the earlier encounters."""),
("Pip has three stops on Mill Lane.","Chapter XVI has no battle. Pip has three stops on Mill Lane."),
("Collect the loose letter with **E** for 65 coins","Collect the loose letter with **E** for 65 coins, 30 XP"),
("30 XP and a chance","30 XP and a chance")])
