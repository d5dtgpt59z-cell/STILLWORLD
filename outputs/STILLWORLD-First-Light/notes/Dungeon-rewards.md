# STILLWORLD · Dungeon rewards

In each dungeon from Chapter II through XV, look for a purse, an accessory and two monsters traveling together. The patrol is optional. Press **B** to study it or **E** to fight. The chapter guardian still stands between you and the next chapter.

**Defeat either monster to expose its partner for two hits.** With a support creature like Tinwhistle or Latchwing in the fight, press **A** or **D** during target selection to focus on it first. This stops it winding up the heavier attack. If a charge is coming, Guard with the traveler named in the forecast. The unguarded opening after Procession or Hot Coals makes a good moment to use a team attack.

The party keeps both accessories and both sums of coins. Look in **K** under Accessories to compare the new items. Each find pays once. These patrols award zero XP. See [levels and battles](Progression.md) for the full journey.

| Chapter | Accessory chest | Purse | Patrol | Victory accessory | Victory coins |
| --- | --- | ---: | --- | --- | ---: |
| II | Reed whistle | 15 | Veilcap and Latchwing | Moth brooch | 25 |
| III | Lead line | 15 | Glass Ray and Tinwhistle | Pilot’s eye | 25 |
| IV | Quiet key | 15 | Veilcap and Tinwhistle | Canto clasp | 30 |
| V | Pearl thimble | 20 | Slagback and Glass Ray | Salvage hook | 30 |
| VI | Night pass | 20 | Latchwing and Tinwhistle | Silver quill | 35 |
| VII | Brass tooth | 20 | Slagback and Latchwing | Escapement | 35 |
| VIII | Route pin | 25 | Pallbear and Tinwhistle | Letter opener | 40 |
| IX | Sea knot | 25 | Glass Ray and Latchwing | Foamglass | 40 |
| X | Acorn locket | 25 | Pallbear and Veilcap | Graft ring | 45 |
| XI | Diver’s bead | 30 | Pallbear and Glass Ray | Air valve | 45 |
| XII | Punch card | 30 | Slagback and Veilcap | Cab lantern | 50 |
| XIII | Seal stone | 30 | Glass Ray and Veilcap | Fine nib | 50 |
| XIV | Keyhole pin | 35 | Pallbear and Latchwing | Twin wards | 55 |
| XV | Clock weight | 35 | Slagback and Pallbear | Pendulum | 55 |

## Choosing an accessory

**Gauge speed** changes how quickly a traveler acts. **Guard gauge** gives an immediate head start after Guard. The clock then fills at normal speed. The values below give the extra percentage points, on top of the usual 36% start.

| Chapter | Chest bonus | Patrol bonus |
| --- | --- | --- |
| II | 6% gauge speed, 12 HP | 6 attack, 10% after Guard |
| III | 26 HP, 10% after Guard | 8% gauge speed, 7 attack |
| IV | 14% after Guard, 25 HP | 12% gauge speed, 18 HP |
| V | 10 attack, 8% gauge speed | 38 HP, 13% after Guard |
| VI | 12% gauge speed, 25 HP | 14 attack, 14% after Guard |
| VII | 15 attack, 32 HP | 13% gauge speed, 17% after Guard |
| VIII | 44 HP, 17% after Guard | 14 attack, 12% gauge speed |
| IX | 49 HP, 10% gauge speed | 17 attack, 18% after Guard |
| X | 55 HP, 18% after Guard | 15% gauge speed, 15 attack |
| XI | 57 HP, 13 attack | 16% gauge speed, 17% after Guard |
| XII | 19 attack, 19% after Guard | 16% gauge speed, 52 HP |
| XIII | 63 HP, 21% after Guard | 20 attack, 14% gauge speed |
| XIV | 67 HP, 14 attack | 23% after Guard, 16% gauge speed |
| XV | 72 HP, 15% gauge speed | 22 attack, 23% after Guard |

## Verification

The [reward checks](../tests/deep-rewards.cjs) try all 24 orders of the chests, patrol and guardian in each chapter, reopen checkpoints, and verify equipped items through reunions, trading and the eight personal quests. The [battle simulations](../tests/pacing.cjs) cover the chapter book’s lower starting levels and both timing settings. The [equipment budget](../tests/progression.cjs) compares the direct route with all optional purchases and finds.

Run these from the game folder.

```
node tests/deep-rewards.cjs --json
node tests/decisions.cjs --json
node tests/pacing.cjs --json
node tests/progression.cjs --json
```
