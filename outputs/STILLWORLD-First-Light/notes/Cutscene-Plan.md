# STILLWORLD · Eight films for the road home

**Original proposal. See [the first playable edit](The-Return-Post.md) for the current films.** · 120 seconds at 24 fps · 2,880 frames

The [current opening](checks/overland/Larkwell.mp4) gives the player two knocks to call Dad home. Follow that sound through the game. At first Venn can only touch a drawing of his house. Later he can touch his father’s hand. When he loses it, the player knows exactly what to listen for.

Keep the existing Tide Room, copper wire, [Pip delivery](../returns/door.js), Seven Windows, morning and eight personal quest films. These eight additions have no finished assets or active triggers yet.

## First production pair

Build the kitchen and the tower together. Use the same hand, the same worn cuff and the same screen direction. Test these two sequences beside the opening before committing the rest of the artwork.

### VII · The letter · 26 seconds

At [Dad’s workbench](../crossing/spire.js#L330-L335), divide the material into two inserts of 13 seconds around the player-paced confession. The player can take as long as needed with the letter.

| Frames | Picture and sound |
| --- | --- |
| 0–95 | Close on the awl. Dad can’t free it. Venn turns the handle a fraction and their hands meet. Let the leather creak before the strings enter. |
| 96–215 | If Venn took the letter, his thumb catches on the worn corner in his pocket. Otherwise Pip slides it out of the pouch. Both versions end on the same fold. |
| 216–311 | Hold over Dad’s shoulder. Venn draws breath twice. Return to the letter text. Preserve the extra exchange about the boots when unlocked. |
| 312–431 | Resume at the reply. Dad looks past Venn to Pip. Pip straightens a bent nib. No music under the first words. |
| 432–551 | Pan from two bowls of soup to the pencil. A little steam catches the light. Pip waits for the rest of the reply. |
| 552–623 | Dad adds the kiss. Venn’s grip on the page loosens. Give control back in the kitchen, with supper still ahead. |

**New art** includes the bench and window in separate planes, leather and awl, Dad’s two hand poses with his ring, Venn’s sleeve and thumb, open and closed letter, pouch and pocket inserts, Pip’s writing hand, pencil, bowls and steam. Use the original Venn and Pip face rigs. Build an older face for Dad from his approved portrait.

### VII · The sleeve · 18 seconds

At [the tower](../crossing/spire.js#L339-L344), let the player hear the failed release first. Time the visual break to the existing world change.

| Frames | Picture and sound |
| --- | --- |
| 0–95 | Show the same ring catching on Venn’s cuff. The hands have the same relationship as they did at the bench. |
| 96–215 | Beyond the arch, the sea draws away from the railway. A bridge span moves first. The sound arrives late. |
| 216–311 | Cloth pulls taut. Dad’s fingers pass through it. Hold the empty fold for twelve frames. |
| 312–383 | Pip lets go of the bag to reach for them. Cut the orchestra on the falling brass clasp. |
| 384–431 | Keep Pip in the same screen position as the tower becomes Redpost. Let his first unanswered call play against room tone. |

**New art** includes a broken arch, bridge sections, exposed railway and sea planes, cuff under tension, open fingers, falling bag, loose strap, clasp and Pip’s reaching pose. Keep the existing handoff to Pip at Redpost. The new terrain must appear only after the same story event that changes the party.

## Six supporting scenes

| Chapter and length | Story cue and return | Staging and new assets |
| --- | --- | --- |
| II · **Forty-three** · 12 s | [Morrow counts the lamps](../grove/chapter.js#L178). Return before the invitation to the lamp room. | Track a dented lamp under the bridge. Pip catches it. Morrow tilts the empty cup to show the dry wick. Pull back to reveal every light moving upstream. Create bridge underside, water current, paper cup, wick, flame, two hands and a reflection mask. Let the water run against the direction of the lights. |
| III · **The second line** · 11 s | [The manifest](../voyage/line.js#L262) is solved. Preserve the player’s work sorting the strips and the packet unlock. | Hold a wet sheet over the harbor. Names bleed through backwards. A second line climbs to the railing. Morrow covers it with his thumb and stops counting. Draw wet paper, paired ink strokes, railing, waterline and hand. Use the previous film’s lamp reflection in the water. |
| VII · **Seven envelopes** · 11 s | [Pip opens his bag](../crossing/spire.js#L345) at the desk. Return control before he leaves the gate. | Let the brass clasp hit the desk. Pip sorts seven envelopes by habit. He stops over Hush’s handwriting and turns the first address toward the light. Create a low counter, desk lamp, seven fronts, signature strokes and two sorting poses. Leave the knock at the blue door for the existing VIII film. |
| X · **Arms down** · 12 s | [The three marks](../sequel/early.js#L627) resolve. Play before Morrow rejoins. | Three windows take the load, one at a time. Morrow begins to lower his arms, flinches, then finishes. Pip holds the receipt low enough for him to reach. Reuse the lamp planes from II. Add three panes, a duplicate silhouette at the far end, tired shoulder poses and the signed slip. |
| XI · **The fourth note** · 14 s | [The cylinder](../sequel/early.js#L711) plays after the Diver. Leave the confession and rear coach or engine decision playable. | Follow the needle past the fourth groove. Cut between the dry upper step and a submerged lower window. The same stamped approval sits over both. Make seven tubes, revolving cylinder, needle, two landing levels and Orrik’s inked thumb. Separate the buried voice from the bell and caption both. |
| XV · **Two** · 16 s | [The reply](../sequel/finale.js#L210-L217) follows the player’s decision to wait or keep talking and the playable answer. | Frame the stair from below. In the waiting version, Venn stays still. In the talking version, his breath catches. Two taps answer. The hand from VII finally closes around the cuff. Let the player take Dad down the steps. Add the worn stair, rim, inside of the clock, boot and firm grip. Reuse the sleeve and ring. |

## Production and review

1. Cut the first pair as silent poses and timed sound cues. Check that a viewer can identify the letter carrier, see whose hand slips and understand who is alone after the break.
2. Paint transparent layers and register finger, wrist, elbow, eyelid and fabric pivots against the [theater guide](../theater/README.md). The [opening timeline](../theater/road.js) supplies the camera and audio pattern. Give held reactions their own frames. Keep captions away from hands and addresses.
3. Reuse the hand and letter sheets for the desk and stair scenes. Produce the lamps, manifest and window sequence together. Use the same Saltmead stair geometry in the cylinder shot and the return journey. Keep high-resolution masters and review videos outside the player. Aim for at most 2 MiB added to the compressed player ZIP across all eight scenes, then measure the actual change.
4. Run the current story callback once after normal playback, skip or reduced-motion dialogue. Test pause and reload around both sides of each cue, both letter carriers, the boots conversation and both choices on the step. No film may grant a second reward, move the story ahead of a choice or repeat a completed puzzle.
5. Review the first pair with Ryan before full production. The [continuity review](../../../STILLWORLD-Continuity.md) still applies. The Archive answers in the morning. No destruction of the heart or new Underworld locations are assumed.
