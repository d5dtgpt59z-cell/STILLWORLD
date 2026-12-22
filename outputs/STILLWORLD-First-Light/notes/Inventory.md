# Inventory, the party and chapter bosses

![Venn at the counter with a small portrait of Pip](wardrobe/inventory.png)

**Venn represents the whole party at every counter.** The left page totals the weapons, armor, accessories and tonics. **W/S** browses stock. **Tab** changes the traveler in the comparison below the list. The projected totals subtract the equipment that traveler would give up. Press **E** once to review a purchase and again to buy and equip. **X** cancels the review.

Switch to Sell with **A/D**. The portrait beside an equipped item identifies its owner. **2** opens that traveler’s equipment and selects the right slot. Remove the item and press **X** to return to the counter. Spare weapons and armor sell for half their purchase price, rounded down. Supplies benefit the whole party.

## Character pages

**K** opens the party when available. **1** shows training, **2** equipment and **3** the lineup once a reserve joins. The first visit to Nell’s counter allows Venn and Sable to fit equipment before Pip joins. The full set of pages opens as the story progresses.

### Levels and training

Story milestones, discoveries and victories add XP to a shared level, up to level 50. Open **H** to see the level and XP remaining. Each level gained adds **4 max HP** per traveler. Every second level gained adds **1 attack**, starting at level 3. A fresh chapter shortcut includes the XP for earlier story milestones. A continuing journey also keeps your battle and discovery XP.

Each traveler earns their own point at levels **1, 4, 9, 15, 22 and 30**. Spending one of Pip’s points leaves Venn’s total alone. In Training, **Tab** changes traveler. Choose a skill with **WASD** and press **E** to learn or refund it. Learn each branch from the top and refund from the bottom. To use a learned team attack, bring both travelers into battle and press **5** on the trained traveler’s turn.

![Sable and her two training branches](wardrobe/training.png)

### Gear and lineup

In Equipment, use **A/D** or **Tab** to change hero. Select a slot with **W/S**, then **E** to see the inventory. An item belonging to a different fighter shows a small portrait and the name of the other person in the swap. The comparison includes the item you give up. Press **E** to trade the two pieces. The larger illustration always shows the selected traveler. **X** cancels without changing anyone’s equipment.

![Switching equipment between Venn and Pip](wardrobe/swap.png)

Lineup shows the active three together. Pick a field position with **A/D** and a reserve with **W/S**. **E** makes the swap. Press **E** again without moving to reverse it. You can still make changes before the opening command. Once the fight is underway, lineup, training and equipment lock until the battle ends. Travelers who leave the party keep their gear, which becomes available again when they rejoin.

![Active travelers and reserves](wardrobe/lineup.png)

## Required battles

The journey has **17 required fights**. Clear Bell Bridge, the Stoker and the Copper Lift in Chapter One. Defeat one guardian in each chapter from Two through Fifteen. Chapter Sixteen is the homecoming. Ordinary patrols and roaming monsters can be passed on foot. Press **B** near an enemy to study it and **E** to fight.

You can prepare for the Stoker in the Cooling Channel and for each chapter guardian from Chapter Two on. Complete the local task first to add **25 percentage points** to each starting time gauge, up to full. Two travelers can act immediately. **Tab** switches between them. After a loss, **R** retries with your preparation intact, while **Q** takes you back to the field to regroup. You still need the victory to advance.

Major encounters have their own field framing and battle scale. Target markers, impacts and warning bars follow each creature. A smaller version of the same enemy can appear on patrol.

[Eight early encounters](wardrobe/bosses.png) · [Attack poses](wardrobe/attacks.png) · [Field approach](wardrobe/approach.png) · [Sable’s field guide](wardrobe/guide.png)

## Art and sound

Venn and Pip use their original pause paintings. Six additional illustrations were generated with OpenAI image generation using the existing STILLWORLD portraits and art direction. Reference lists and prompts are in [pause](../pause). Each large portrait is positioned separately and blends into the background at its outer edge. The large lettering uses [Bodoni Moda Black](../pause/OFL.txt). Body copy, command keys and statistics keep the native pixel alphabet.

Press **M** to toggle sound, or **C** in Settings to read the music credits. See the [recording list and licenses](../audio/CREDITS.md) and [sound effect credits](../audio/effects.md). The playable editions embed the audio. They do not stream from the composers’ sites.

The [score player](../audio/score.js) keeps the opening of each piece separate from its repeat. It keeps at most two decoded tracks in the cache. A road encounter remembers the point where the music stopped. At the counter the shop theme stays at a lower level. The original film player takes sole control during its scenes. A separate effects channel lets menu sounds play while the action is frozen.

## Rebuild and review

Run these from the game folder. Both builds use the MP3 files in audio. The first build also refreshes the local manifest for index.html.

```sh
node build.cjs
node build-battles.cjs
python3 tests/wardrobe.py --out ../review/wardrobe --check-art --browsers chromium webkit firefox
python3 tests/soundtrack.py --out ../review/music --browsers chromium webkit firefox
python3 tests/practice.py --out ../review/battles --silent-output
```

