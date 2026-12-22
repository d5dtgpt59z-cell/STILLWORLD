# STILLWORLD · Narrative audit before revision

## Evidence and scope

Read against [the game bible](../outputs/STILLWORLD-First-Light/STILLWORLD-Game-Bible.md), both root handoffs, the script order in index.html, the playable chapter registry, the opening and final films, the recorded caption bank, the interactive scripts, the party and quest systems, and the existing [direct](../work/tides/qa/final/direct/report.json) and [alternate](../work/tides/qa/final/alternate/report.json) route records. Source paths below start in outputs/STILLWORLD-First-Light. The baseline player digest begins fbd02822fbe9. These were source and prior test findings. They do not represent a fresh, human-paced playthrough.

A static census of named, backtick-delimited exchanges found 44 in writing.js, 57 in grove, 78 in voyage, 107 in crossing, 49 in returns including pets, 231 in sequel, 32 named quest fields, 18 in Copperworks, 48 in dungeon stories and 15 in homecoming.js. This is a measure of script surfaces, with repeated property names. It excludes generated alternatives, local speech, the ridge state machine, film tracks and ambient dialogue. In that sample Pip has 735 turns and Hush 113. Multiplying Hush’s lines would do less good than giving Hush the right to refuse a question.

## What the player actually learns

| Chapter | Source and dramatic finding | Intervention |
|---|---|---|
| I | severance.js, ridge/story.js, homecoming.js, writing.js, copper/story.js. The introduction shows the engineer’s order. A player who skips it experiences vanishing ink without a plausible account of the bells. A discharge conflicts with Monday’s roll call. | Give Dad a private habit, establish a warning custom, distinguish the current soldiers from the old war. Preserve the player’s discovery of the time and the child’s unanswered drawing. |
| II | grove/script.js. Forty-three lamps make an arresting image. A list can turn passengers into arithmetic. | Give the crowd an objection to the funeral and a use for the lamps while they wait. |
| III | voyage/line.js. Paired paper permits a real answer. The mismatch of water readings is the first model of Saltmead. | Let Orrik balk at signing beyond his sight. Let a passenger ask a practical question of the landing party. |
| IV | voyage/rest.js. The Archive has a powerful defence in the gaps between bombardments. Its identity is easier to follow with the overture than without. | Let Vesper recognise what the pipes are for and the voice describe one success. Protect the glass choice. |
| V | crossing/quay.js. The key, button and thimble tell us how Noll loves people. The coach joke dispels the cost of choosing freight. | Leave someone waiting on either route. Let Noll take the risk of losing a keepsake. |
| VI | crossing/city.js. Hush’s copied requests, the genuine requests underneath, and the wartime survey serve three different functions. | Put a consequence to the missing seal and ask who authorised a copied signature. |
| VII | crossing/spire.js. Soup and the kiss are excellent. The jump from broken governor to worldwide loss can look arbitrary. | Track the two parts of the machine through dinner. Let the warning come true in the voices of people we know. |
| VIII | returns/round.js. Pip is alone. The first delivery breaks a repeating reach for a latch. | Give Pip a practical test of whether Venn remembers each attempt. Protect the postmark puzzle. |
| IX | sequel/early.js. Saltmead vanishes from an older survey and Sable claims to have erased it. | Distinguish an old omission from her later choice to circulate it. Make the chart decision cost something. |
| X | Same file. Morrow’s many hands can keep both banks visible. His exhaustion risks becoming a gag. | Let him fear how quickly a new keeper learns the job. Bryn has her own plans. |
| XI | Same file. The recording and Orrik’s confession land together. Players must distinguish the gauges, report and legal consequences. | Separate what he measured, what he certified and the decision made with it. Let Vesper challenge the evidence. |
| XII | sequel/late.js. Bess is at risk of functioning as a cylinder with dialogue. | Let her set limits on its use and decline the party’s comfort. Tie Noll to the empty seat. |
| XIII | Same file. A blank seventh address coexists with delivery to the night office. Hush both enabled and blocked returns. | Distinguish addressee, duty station and forwarding place. Let Bess demand a specific act of repair. |
| XIV | Same file. The chart, chart recipients, signatures and knock can blur together. | Let the Archive test the hard case of two neighbours who disagree. |
| XV | sequel/finale.js, sequel/dawn.js. The drive breaks, the voice survives. Dad’s wait risks feeling like a puzzle with a correct answer. | Make the distinction between restraint and communication audible before the fight. Give waiting and talking separate emotional results. |
| XVI | sequel/morning.js. The bill, the clock and the windows already carry the ending. | Pay off old domestic details. An open day should contain work people want to do tomorrow. Leave the last tick alone. |

## Systems and continuity risks

* game.js company() rotates speaker indices against generic two-line text, sometimes splicing unrelated habits. The same memoir can belong to anyone. A ship or inn overrides chapter context. Keep the existing 0 control, route guards and save counters. Select authored scenes by actual presence and known decisions.
* storyPages decodes a speaker and a portrait digit. showPage runs HomeCue before interactive text, and HomeExpand may add other blocks. Keep keys stable and listen for repeated facts across those boundaries. The recorded voice track belongs to the films. Changes to interactive prose must remain legible with a film skipped.
* The ten lamp districts have street and interior witnesses. Their objects often repeat the same directions. Make the second voice contest the first or explain a detail of the building. Preserve the clues. Redpost and Saltmead also need local lives outside the lamp circuit.
* The eight personal quests already have two answers each and morning echoes. Preserve all sixteen outcomes. Do not make a private quest confession required to understand a main scene. The animal bonds, side roads, trial rewards, pet evolution and formation rules need no new gates.
* The current PostalDepths includes Severance Field, Platform Seven, the nursery and the Meridian Vault. Earlier handoff language calling them missing is historical. Last Watch has two lamp outcomes. The optional pump witness supplies corroboration. The main route must work without it.
* Ninety-one years is the maintenance request’s age. The delivery backlog, the tower offset and the gaps between bombings are different clocks. Never date every disaster to the end of the war. The specific stimulus on Larkwell’s circuit is less certain than the cause of its removal.
* No evidence establishes sixty hours of natural play. Accelerated campaign clocks measure test input. The editorial target is a long campaign with room for absence, recall and optional intimacy. Measure actual duration with players separately.

## Editorial priorities

Keep the soup answer, the two knocks, the empty place, the invitation and the last ordinary warning. Spend new dialogue on things a witness might reasonably get wrong. Make every necessary discovery on the main path, then let an interested player find out who disagrees. Check the result against both branches and a skipped overture.
