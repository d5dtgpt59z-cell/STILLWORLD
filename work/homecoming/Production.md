# STILLWORLD · Homecoming production record

19 December 2026 · Local development edition. The [original brief](brief.txt) is preserved. The public website and hosted game have separate release approval.

## Starting point

The previous compact player already contained all sixteen chapters, eight travelers, contact patrols, two world states, the walking post office, postal lifts, seven answers, the kitchen, the tick and New Game +. Earlier continuity notes predate much of this. The main gaps were a playable childhood, showing why home mattered, connective story scenes, lasting local consequences and a clear distinction between the Archive’s coercive machinery and the voice that survives it.

The [previous player](backup/STILLWORLD-First-Light.html), both previous ZIPs and a copy of the editable source remain under backup. The editable game remains in [the original source folder](../../outputs/STILLWORLD-First-Light/).

## Campaign and film register

| Chapter | Player experience and implementation |
| --- | --- |
| I · The Seventh Minute | Young Venn walks Mill Lane, talks to Mum and Mrs. Fenn, races Bryn, sets the clock, takes a note home and knocks twice. Kettle, tower and boots lead into the original voiced ridge reel with matching full and empty valley views. Repeating apples, the waving boy, Sable’s lost house, Hush’s pencil warning and Venn’s pay packet precede Pip’s decision to go with them. |
| II · The Lantern Grove | Retain the lantern funeral and Morrow’s earlier scene. The saved names return in the sapling conversation and the album. |
| III · The Sounding Line | Retain boat access. The post office keeps readable mail and changes with its crew. |
| IV · The Long Rest | School evacuation and a mechanical reassurance precede the Archive’s testimony. |
| V · Lost Property | Preserve the lost objects and earlier introductions. The spare key in XII pays off Noll’s attachment to them. |
| VI · The Night Clerk | The returned requests, dated photographs and the same patched sleeve link Hush to the war. Hush communicates in writing and gestures. The identity beneath the hat stays unknown. |
| VII · One Good Evening | The letter and apology retain their interactive pause. Soup, the pencil marks, stopped clocks, machinery and collapse lead to the original lost grip. Pip wakes with the bag. Hush supplied forwarding addresses. Venn and Dad wrote their own letters. |
| VIII · One House at a Time | Pip uses 5:53 and Venn signs for himself. Pip never sets the clock. The note and scarf branches remain. |
| IX · The Empty Sound | Sable admits what her clean chart cost a settlement. The same landship gains wings. First takeoff has its own film. |
| X · A Light in the Trees | Keep the illustrated embrace and let Morrow choose what grows among the names. |
| XI · The Weight of Water | Orrik remembers his brother and agrees to account for both readings. Vesper shares the weight of listening. Retain both carriage orders. |
| XII · The Last Train In | Noll returns a key and gets a window seat. The postal lifts offer ten records and a separate witness recording. |
| XIII · Return to Sender | On delivery seven, Pip offers relief from night duty. Hush signs Here. A four-pose strip supplies the envelope, hat and bow. |
| XIV · The Open Door | The crew shares the bag again. The restored table leads into the original gate sequence. |
| XV · Seven Minutes | Guardian, Preservation Engine and Last Instruction use different casts, art and musical states. Break the common drive. Retain the speaker wire. Listen to the households, accept Dad’s delay, wait without a countdown and hear the two knocks. |
| XVI · The Morning Shift | The loose step, wages, personal letter, breakfast, opened windows, completed tune, tick and black lead to an illustrated album. A and D page through it. E revisits town. N starts a separate New Game +. |

## State and assets

- Chapter numbers, old keys and original slots are unchanged. Only a new journey or a childhood bookmark enters the new opening. The new clock setting belongs exclusively to the childhood scene. Continue restores the last checkpoint.
- Patrols still require contact. The damaged survey, stranded vessels, disrupted routes and weather use the same tilesets. The shelter register, notices, relighting, restored stalls, family mail and repair ferry use persistent flags. Optional ship scenes check crew membership, meals, late watches and recovered belongings.
- Collect the side records at the Field, Platform Seven and Lower Orison before playing the Vault recording. This sets witnessWire. The evidence changes the reply sequence and Orrik’s ending. The standard route remains self-contained. Breaking the lock drive is mandatory on a new completion. Older completed saves retain their own history.
- New art comprises six four-panel plates, two landscape views and three four-pose sprite strips. The combat file carries the additional enemy artwork. The new scenes use 63 shots in 23 reels plus an edit to the existing ridge film. The 34 requested moments include retained photography, gameplay, the final score and the album. Most shots use illustrated backgrounds with separately timed foreground effects and props. Only selected shots have animated characters. The new lines are subtitled without new voice recordings.
- [Score sampler](qa/STILLWORLD-themes.mp3) and [cue list](qa/cues.txt) cover 17 original synthesized pieces. The kitchen call uses A and C sharp. The final ensemble comes from the existing home score. No external service is required at play time.
- The HTML grew from 53,292,462 to 58,478,147 bytes. World scripts add about 20 KB, the embedded art bank 4.94 MB, guardian code and art 180 KB, and motifs about 10 KB. [File deltas](qa/build.log) are grouped by subsystem because the passes overlapped. There were no separate intermediate releases. Reuse the existing compressed tiles, stems and voices. Keep raw art and verification movies outside the archives.
- [Build manifest](delivery.json) covers the offline game, 41.33 MiB player ZIP and 41.42 MiB compact source ZIP. The extracted source rebuilds the same HTML with Node. The development kit in staging uses the known compressed resources and the updated scripts. For future changes to binary resources, regenerate those resources with the main source pipeline.

## Verification and review

[Direct](qa/release-direct/report.json) and [alternate](qa/release-expanded/report.json) automated Chromium journeys used keyboard input, a shortened display surface and film skips. Both reached the completed morning save with all eight travelers and the lock drive broken. [Finale with films](qa/finish/report.json) and [reduced motion](qa/finish-reduced/report.json) cover the last two chapters. [Film sampling](qa/film.log) rendered the beginning, middle and last frame of every new shot. [Chromium](qa/check.log) and [WebKit](qa/webkit.log) exercised childhood with both motion settings, including a reload. [Previous saves](qa/upgrade.log) cover I, VIII, XV and XVI. [Preview verification](qa/local.json) separates the exact game payload from the local server’s refresh code.

The world fixture uses controlled state to check ten family recoveries and ten records. [Ship](qa/ship-mail.log) and [lifts](qa/release-depths.log) were also traversed by keyboard. [Household tests](qa/households-node.log) cover refused requests, resume and optional evidence. [Combat checks](qa/guardians-node.log) cover 2,736 combinations. [Contact checks](qa/visible-contact-node.log) cover four frame rates. [Album tests](qa/morning-album-node.log) exercise individual choices. This is automated coverage. Human review of the pacing, acting, music balance and the old and new illustration styles is still open. The server check verifies what a fresh local page receives. An already-running session may remain on the old edition until the title.

## Production checklist

A check means the corresponding implementation or retained scene is linked into the game. Creative approval and public deployment remain open.

- [x] 1. CREATE A PLAYABLE CHILDHOOD PROLOGUE
- [x] 2. REWRITE AND STRENGTHEN THE OPENING HOURS
- [x] 3. MAKE THE ARCHIVE AN UNSETTLING PRESENCE
- [x] 4. EXPAND HUSH INTO A SIGNATURE CHARACTER
- [x] 5. GIVE EVERY TRAVELER A DEFINING EMOTIONAL ARC
- [x] 6. MAKE THE MIDPOINT CATASTROPHE DEVASTATING
- [x] 7. CREATE A TRANSFORMED SECOND-HALF WORLD
- [x] 8. EXPAND PIP’S SEVEN DELIVERIES
- [x] 9. TRANSFORM THE LANDSHIP AND AIRSHIP INTO A HOME
- [x] 10. EXPAND THE UNDERWORLD AND ARCHIVE HISTORY
- [x] 11. REBUILD THE FINAL CONFRONTATION
- [x] 12. PRESERVE AND EXPAND THE SEVEN HOUSEHOLDS
- [x] 13. CREATE A PERSONALIZED EPILOGUE
- [x] 14. CREATE AN ORIGINAL MUSICAL IDENTITY
- [x] 15. PRODUCE NEW CINEMATIC ASSETS
- [x] 01. Childhood in Larkwell.
- [x] 02. The clock seven minutes fast.
- [x] 03. The unfinished melody.
- [x] 04. Adult Venn returns.
- [x] 05. Larkwell is gone.
- [x] 06. The first preservation anomaly.
- [x] 07. Pip’s undelivered letter.
- [x] 08. Hush’s first appearance.
- [x] 09. The Archive remembers the war.
- [x] 10. The discovery of the return requests.
- [x] 11. One good evening.
- [x] 12. The world breaks.
- [x] 13. Pip wakes alone.
- [x] 14. Seven envelopes.
- [x] 15. Venn signs for himself.
- [x] 16. Sable’s missing settlement.
- [x] 17. Morrow’s memories.
- [x] 18. Orrik’s confession.
- [x] 19. Vesper hears the drowned voices.
- [x] 20. Noll returns the belongings.
- [x] 21. Hush accepts delivery.
- [x] 22. The reunited crew.
- [x] 23. The landship’s first flight.
- [x] 24. The truth beneath the Spindle.
- [x] 25. The Archive awakens.
- [x] 26. The mechanical heart.
- [x] 27. The last instruction.
- [x] 28. Seven household replies.
- [x] 29. One more minute.
- [x] 30. Two knocks.
- [x] 31. The morning shift.
- [x] 32. The completed melody.
- [x] 33. The first tick.
- [x] 34. Personalized illustrated credits.
