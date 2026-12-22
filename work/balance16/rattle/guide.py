exec(open('../../work/balance16/rattle/routes.py').read().split('edit("notes')[0])
edit("combat/guardians",[
("A party strike reaches everyone.","""A party strike reaches everyone.

Every chapter guardian must fall. The nearby puzzle is optional. Solve it before the fight for extra coins and **25 percentage points of starting ATB** for each traveler. Preparation fills the first two gauges and leaves the third at 72%. Use **Tab** to switch between ready travelers. You keep this advantage on a retry. Roaming monsters can still be walked around."""),
("A companion attack deals the fixed damage shown in the picker.","""A companion attack deals the fixed damage shown in the picker. Evolved Loft exposes a target for two hits. Evolved Cinder deals 104 damage and takes 25 percentage points off every surviving enemy’s time gauge.

## Keeping the party ready

- **Training** · Each traveler gets a point at levels 1, 4, 9, 15, 22 and 30. The party shares experience. Every level after the first gives each traveler 4 max HP. Every two levels add 1 attack.
- **Healing** · Tonics start at 105 HP and gain 5 HP per chapter after III. A tonic restores up to 135 HP in IX and 165 HP in XV.
- **Reserve travelers** · Look at the forecast when planning your line. Hush can copy an incoming blow even when you guard. Orrik’s crab fires on ordinary attacks and Survey. Vesper can hold back a strike by taking 25 percentage points off the enemy’s gauge.
- **Patrols** · The roaming Veilcap, Glass Ray and Pallbear gain HP and charge faster later in the journey. Their individual attacks keep the same damage. The solo Veilcap faced by Pip has 149 HP.

## Reading the forecast"""),
("1,590","1,890"),("1,630","1,980"),("The Diver | 1,800","The Diver | 2,140"),
("The Conductor | 1,800","The Conductor | 2,210"),("1,920","2,280"),("2,110","2,440"),
("2,580","3,060"),("1,720 HP","2,040 HP"),("860 HP","1,020 HP"),
("Run from the game source directory. Both tests use the source files directly.","""Run these checks from the game source directory.

- `node tests/pacing.cjs` compares all 16 chapters, including the quiet final chapter. Use `--json` for detailed results. The 5,446 deterministic simulations include 4,908 combinations of frontline order, encounter and timing. The test also checks preparation, summons and the effects of training. The clock includes half a second per command in the comparison below."""),
("uses silent audio and bypasses chapter travel.","uses silent audio and loads each battle directly."),
("The browser runs won in 20, 20, 20, 21, 25, 24 and 27 party commands in chapter order. Both motion settings gave the same results. The tests use a simulated clock, so command counts do not measure human play time.","""The browser runs won in 20, 21, 21, 24, 23, 23 and 27 party commands in chapter order. Both motion settings gave the same results.

### Measured pacing in Wait mode

These are scripted runs with Venn, Sable and Pip, without preparation or companions. Each chapter starts from its own checkpoint. The campaign and explorer fixtures spend the available wallet at that chapter’s shop. The results compare fixed decisions and do not predict human play time.

| Starting conditions | Level at the Archive | Commands across IX–XV | Archive commands | Archive seconds |
| --- | ---: | ---: | ---: | ---: |
| Chapter shortcuts, no gear or training | 29 | 164 | 30 | 122 |
| Chapter shortcuts with training | 29 | 145 | 27 | 106 |
| Earlier boss victories, training and purchases | 35 | 121 | 21 | 71 |
| Bosses, patrols, side battles, training and top equipment | 43 | 114 | 20 | 68 |

The untrained party lost every fight from IX through XV when it used Attack alone. The explorer party could win the Archive with basic attacks, ending at 220 of 1,375 combined HP. The same team’s tactical run used skills and links to finish in 20 commands.""")])
