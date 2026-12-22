# The seven guardians

The [personal quest guide](../notes/Personal-quests.md) covers the eight additional bosses, their puzzles and permanent rewards.

## Fighting on the return road

Sable rejoins Pip and Venn before Leviathan. Any three travelers who have returned can take the front line. Open the field guide with **B** and use **W** or **S** to study the next strike. The target is named in the forecast. A party strike reaches everyone.

Every chapter guardian must fall. The nearby puzzle is optional. Solve it before the fight for extra coins and **25 percentage points of starting ATB** for each traveler. Preparation fills the first two gauges and leaves the third at 72%. Use **Tab** to switch between ready travelers. You keep this advantage on a retry. Roaming monsters can still be walked around.

Press **3** to guard the next hit. It deals a quarter of its usual damage. **4** opens the tonic list and **E** confirms a target, including a fallen ally. **5** uses a learned team attack when its partner is standing. Press **6** to call a recruited companion, **A** or **D** to select one, then **E** to summon or **X** to cancel. The summon is free and usable once per encounter. In Active mode the enemy keeps charging while the picker is open.

When an enemy is exposed, the next indicated number of ordinary hits deal 50% more damage. Use strong attacks before the opening closes. A companion attack deals the fixed damage shown in the picker. Evolved Loft exposes a target for two hits. Evolved Cinder deals 104 damage and takes 25 percentage points off every surviving enemy’s time gauge.

## Keeping the party ready

- **Training** · Each traveler gets a point at levels 1, 4, 9, 15, 22 and 30. The party shares experience. Every level after the first gives each traveler 4 max HP. Every two levels add 1 attack.
- **Healing** · Tonics start at 105 HP and gain 5 HP per chapter after III. A tonic restores up to 135 HP in IX and 165 HP in XV.
- **Reserve travelers** · Look at the forecast when planning your line. Hush can copy an incoming blow even when you guard. Orrik’s crab fires on ordinary attacks and Survey. Vesper can hold back a strike by taking 25 percentage points off the enemy’s gauge.
- **Patrols** · The roaming Veilcap, Glass Ray and Pallbear gain HP and charge faster later in the journey. Their individual attacks keep the same damage. The solo Veilcap faced by Pip has 149 HP.

## Reading the forecast

| Chapter | Guardian | HP | How to turn the fight |
| --- | --- | ---: | --- |
| IX | Leviathan | 1,890 | Guard Undertow with the named traveler. It saves the time gauge and exposes Leviathan for two hits. Whitecaps hits everyone. |
| X | Briar King | 1,980 | Guard or redirect Sap Draw. A clean hit restores up to 36 HP to the stag. Guard Seedfall if the party needs time to heal. |
| XI | The Diver | 2,140 | Guard Steam Vent, then strike the raised visor. The next three hits are stronger. Return Deep Drill with Pip. |
| XII | The Conductor | 2,210 | Guard Express to keep the train from starting its next charge at 30%. Cinders hits the entire party. |
| XIII | The Bailiff | 2,280 | Judgment selects the traveler with the most HP when the move is announced. Guard with that traveler to expose the Bailiff for three hits. |
| XIV | Door Sentinel | 2,440 | Stop Deadbolt with Guard, Counter, Split, Redirect or a ward strong enough to take the entire hit. It opens the lock for three hits. A counterstrike can spend one. |
| XV | The Archive | 3,060 | Guard Shelter to keep your gauge and expose the armor for two hits. Chimes breaks the formation after striking everyone. |

The first six guardians gain speed and power at half HP. The Archive has three forms and one shared HP bar. Your ATB progress, summons, tonics and team attacks carry across both transitions.

- **The Guardian** starts behind the shield line at Severance Field. Guard Shelter and watch for Chimes.
- **The Preservation Engine** emerges at 2,040 HP. Guard or return Recall to expose three conduits. Each exposed hit takes 12 percentage points off the engine’s time gauge. Guard Intake to save your gauge. Surge hits everyone and opens two conduits.
- **The Last Instruction** begins at 1,020 HP. Block Stay with Guard, Counter, Split, Redirect or a strong enough ward. Each standing traveler receives at least 24 points of shielding before All Clear strikes the party.

## Repeating the checks

Run these checks from the game source directory.

- `node tests/pacing.cjs` compares all 16 chapters, including the quiet final chapter. Use `--json` for detailed results. The 5,446 deterministic simulations include 4,908 combinations of frontline order, encounter and timing. The test also checks preparation, summons and the effects of training. The clock includes half a second per command in the comparison below.

- `node tests/guardians.cjs` checks 2,736 combinations of untrained frontline order, encounter and timing. It tries up to five tactics per combination. It also checks attack effects at impact and 28 keyboard runs covering default commands, training, Northbound, evolved Dew, pause, loss, retry, reward and save restoration.
- `python3 tests/guardians.py --out ../review/guardians` uses Python Playwright and Chromium. Omit the output option to skip writing files. It renders the field poses, guide and battles with the original assets. The 14 runs cover normal and reduced motion with evolved Nib. It drives the battle keyboard handler, uses silent audio and loads each battle directly.

The browser runs won in 20, 21, 21, 24, 23, 23 and 27 party commands in chapter order. Both motion settings gave the same results.

### Measured pacing in Wait mode

These are scripted runs with Venn, Sable and Pip, without preparation or companions. Each chapter starts from its own checkpoint. The campaign and explorer fixtures spend the available wallet at that chapter’s shop. The results compare fixed decisions and do not predict human play time.

| Starting conditions | Level at the Archive | Commands across IX–XV | Archive commands | Archive seconds |
| --- | ---: | ---: | ---: | ---: |
| Chapter shortcuts, no gear or training | 29 | 164 | 30 | 122 |
| Chapter shortcuts with training | 29 | 145 | 27 | 106 |
| Earlier boss victories, training and purchases | 35 | 121 | 21 | 71 |
| Bosses, patrols, side battles, training and top equipment | 43 | 114 | 20 | 68 |

The untrained party lost every fight from IX through XV when it used Attack alone. The explorer party could win the Archive with basic attacks, ending at 220 of 1,375 combined HP. With skills and team attacks, the same party finished in 20 commands with 1,065 HP left.
