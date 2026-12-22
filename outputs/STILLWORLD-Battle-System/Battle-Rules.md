# STILLWORLD · Battle rules

**Magnusoft · Desktop combat build 01 · 16 December 2026**  
Working rules for creative review. Both encounters use this system. The opening sequence and party introductions remain separate story work.

## Where the first fight belongs

**Bell Bridge, Larkwell.** Venn used to race the sixth chime to this crossing. On the road home he waits to hear it and hears nothing. When he reaches the bridge, the bell is standing in his way.

Use one optional fight in the proposed 20-minute opening. Give Venn and Sable time to discover what is missing first. Introduce Pip and establish why the courier is traveling with them before putting Pip in the command menu. Let the player see the Keeper, recognize the bell and decide how close to get. Both routes should reach the same next story beat. Put any essential clue on the shared path so a player who slips past still understands the scene. Keep the Tide Room quiet.

The build starts at the crossing with all three heroes available. It does not join the opening scenes or settle Pip’s introduction. The Copper Lift is a separate test of fighting two enemies. Changing areas skips travel and has no story significance.

![Venn can approach the Keeper or pass on the left](notes/alert.png)

## What the player decides

1. **Fight or pass.** Every opponent appears on the map. An alert gives at least 0.54 seconds to pull back before contact can start a fight. Walk along the left railing at the bridge or west of the rock at the lift to get through safely. Touch either creature at the lift and both enter battle.
2. **Read the threat.** The left panel shows enemy health. The right panel shows the next move, target and charge for each enemy. Matching colors connect the panels. The warning intensifies at 70% charge. A party attack shows the maximum damage per hero. Each hero’s defenses apply separately.
3. **Spend a full gauge.** Attack, use a character skill, Guard or use a Tonic. One selection spends one ready hero’s turn. Canceling target selection costs nothing. A return strike happens inside the enemy action and costs no extra turn.
4. **Follow through.** The first hit can set up a stronger second hit. Spend a mark on an immediate attack, or leave it for a counter. Guarding can be more valuable than returning a blow. The lift fight makes that choice explicit.

## Time and priority

**Wait** is the default. All gauges pause as soon as a hero is ready, including while the player selects a target. **Active** lets gauges advance during selection. In both modes Venn has unlimited time for the first decision. Actions, responses, hit pauses, the phase change and the guide suspend the gauges. Hiding the tab pauses a battle in progress.

The engine advances in 1/120-second steps. Enemies act when full, ahead of a hero who fills on that step. Enemy ties resolve in field order. A ready hero stays ready through an interruption if still standing. An interrupted selection spends nothing. Tab changes the selected ready hero between actions. A fallen hero loses the gauge and defenses. Enemies retarget a living hero if their original target falls.

| Hero | HP | Attack | Full gauge | Start | Signature action |
| --- | ---: | ---: | ---: | ---: | --- |
| Venn | 230 | 58 | 5.65 s | 100% | **Counter** blocks the next hit on Venn and returns 116. |
| Sable | 175 | 43 | 6.10 s | 82% | **Survey** deals 23, then exposes one foe for three hits. |
| Pip | 152 | 36 | 4.90 s | 47% | **Redirect** returns the next single-target attack to its source. |

Gauge times count charging only. Damage is fixed. There are no accuracy rolls, critical hits or magic points in this build.

- **Exposed** multiplies each of the next three damaging hits by 1.5, rounded to the nearest point. Returns count. Survey cannot refresh a mark early. Marks belong to an individual enemy.
- **Guard** reduces the next hit to one quarter, rounded up. The hero’s next gauge starts at 36%. Guard lasts until hit. Counter replaces Guard on Venn and blocks the Guard command while armed.
- **Redirect** normally sends back the incoming damage. With Counter armed, Pip sends the blow to Venn for a **162** relay counter, even when the original target was a companion. Either return prevents the single hit. A support action passes through. Pip cannot redirect a party attack.
- **Tonic** restores up to 105 HP or revives a fallen hero with 105 HP and 52% gauge. The party shares four. A target at full HP cannot use one.
- **Victory** clears the visible encounter when the party returns to the field. **Defeat** offers a retry or a return to the field. Each battle starts fresh. Reloading clears the session.

## Bell Bridge · Learn the relay

![Venn, Sable and Pip face the Bell Keeper](notes/opening.png)

The **Bell Keeper** has 1,340 HP. It opens with Stone Fist aimed at Venn, Hammerfall aimed at Sable, then Last Toll against the entire party. It changes single targets as the fight continues. Every third attack is Last Toll.

| Move | First phase | Second phase | Response |
| --- | --- | --- | --- |
| Stone Fist | 64 · 3.75 s | 78 · 3.15 s | Counter when aimed at Venn. Redirect can protect another hero. |
| Hammerfall | 92 · 4.55 s | 112 · 3.82 s | Read the target. Save a return for this if someone is low. |
| Last Toll | 38 each · 4.35 s | 46 each · 3.65 s | Guard when ready. Venn’s Counter protects only Venn. |

At 670 HP or below the bell quickens. The Keeper retains its charge, deals 22% more base damage and takes 84% of the original time to fill. Existing marks and defenses carry over.

**Try the first exchange.** Confirm Venn’s Counter, Sable’s Survey and Pip’s Redirect as their menus appear. Survey deals 23. Stone Fist comes back for 162 × 1.5 = **243**. The Keeper has 1,074 HP left and two marks. All three heroes are untouched. When Last Toll appears, look at which companions can still Guard before it lands.

## The Copper Lift · Choose a target

![A selected Tinwhistle and two visible enemy gauges](notes/aim.png)

**Tinwhistle** has 135 HP. Shift Change adds 38 percentage points to Slagback’s gauge, capped at full. It alternates that call with Shriek, which hits one hero for 33. Without Slagback, every call becomes Shriek.

**Slagback** has 490 HP. Hot Coals hits the front surviving hero for 72. Guarding it takes 18 and exposes Slagback for at least two hits. Redirect prevents contact, so Slagback stays covered unless already exposed.

**Try the opening.** Target Tinwhistle with Venn’s Attack, Sable’s Survey and Pip’s Attack. The three hits deal 58 + 23 + 54 = **135**. In Wait that stops the first call. Focusing Slagback instead lets the bat speed it up, but a well-timed relay can use that extra attack against it.

## Scope of this decision

Keep visible contact, three active heroes, readable enemy intentions, distinct skills, the shared command layout and Wait as the default. Treat the HP, charge times and four-tonic allowance as tuning values for these two encounters. The current Venn and Sable skills cover countering and reading weaknesses. Additional stances and formations remain open.

The other five handoff roles are still designs. Morrow splits, Orrik builds devices, Vesper uses frequencies, Noll repurposes items and Hush copies enemy abilities. Campaign recruitment, progression, equipment, rewards, save data and inventory carryover remain open. Magnus retains final creative approval.

[Controls and rebuild instructions](README.md) · [Test results and review](notes/Review.md)
