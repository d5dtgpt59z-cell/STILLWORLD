# Fighting in the Lantern Grove

When Morrow joins the party, press **K**, then **3**. Pick a battle slot with **W** or **S** and confirm with **E**. The new traveler takes that slot and the previous traveler stays in reserve with their equipment and skills. The first slot acts immediately. The second starts at 82% and the third at 47%. Only active partners can join a team attack.

You can change the roster before the first command, including after a retry. After the first command **K** shows the party without allowing changes until the fight ends. **Tab** switches between ready fighters. Press **B** to study an enemy and **T** to change between Wait and Active timing.

## Morrow

- **1 · Briar.** A thorn volley deals 48 damage before weapon, skill and accessory bonuses.
- **2 · Split.** A smaller double takes one hit and strikes back for 83 damage. Bitter Cap increases the return to 98. The double waits through a Redirect or a single Counter. Against an attack on the whole party it protects the standing hero with the least HP who has no Counter set. In a tie it chooses the first eligible slot. A Counter and a double can both strike back against the same attack.
- **5 · Night Bloom.** Learn the first skill on Morrow’s right branch and keep Sable active. Morrow attacks for 24 extra damage and readies a double. Only one double can stand guard at a time. If Morrow falls, any waiting double disappears.

## Veilcap and Pallbear

Veilcap has 298 HP. Its spores can drain 30% of a partially filled time gauge. Pallbear has 358 HP. Guard against Procession to expose it for the next two hits. When an attack offers two targets, use **A** or **D** to switch, then **E** to confirm. Focus on Veilcap first to stop the spores.

A win awards 60 party XP, 40 coins and Glow amber. The accessory adds 8 attack and increases gauge speed by 5%.

## Lamp Warden

The Warden has 1,560 HP. When it reaches half health the wheel reverses. Attack power rises by 22% and the time between its attacks falls by 16%. Light both lamps before entering the circle to add 25 percentage points to each starting gauge. The Warden still guards the gate until you win.

| Attack | First phase | Second phase | Response |
| --- | --- | --- | --- |
| Borrowed Time | 69 | 84 | Guard with the target to keep their time and expose the Warden for two hits. A direct hit can drain 35% of a partial gauge. |
| Nightfall | 36 each | 44 each | Guard with the party. A double can take one hit. Pip cannot Redirect this attack. |
| Snuff | 96 | 117 | Use Split, Redirect or Counter to turn the hit back. |

A win awards 65 party XP, 60 coins and Wickstone. It adds 36 HP and starts the wearer’s gauge 12 percentage points higher after Guard.

**4** opens tonic targeting. A tonic restores up to 105 HP and can revive a fallen hero. Each purchased flask adds one tonic to the four supplied at the start of every battle, up to seven. After defeat press **R** to retry or **Q** to return to the field.

## Verification

Run `node tests/grove-battle.cjs` from the game source directory. It tests all 24 ordered formations against both encounters in both timing modes, with fresh and trained parties. The scripted policy makes a decision in 0.3 seconds, so the results establish that each group can win. They do not predict how first-time players will fare.

The test also covers the handoff between Redirect and Split, simultaneous counterattacks, the Warden’s Guard opening, real command keys, switching before the opening turn, retry, withdrawal and single payment of rewards. [Recorded run](checks/grove-battle.json)
