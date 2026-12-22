# The Return Post

[Watch all eight films with music](checks/films/The-Return-Post.mp4) · [Open the screening room](../../STILLWORLD-Theater.html#postLamps) · [Play the campaign](../../STILLWORLD-First-Light.html)

![Venn’s father at his bench](checks/films/Bench.jpg)

The opening gives Venn a way to reach his father through a window drawn on a map. A hand reaches across the workbench in VII. At the tower the fingers slip through Venn’s sleeve. On the steps in XV, the same hand finally holds.

The screening room uses **Option + 1–8** on Mac or **Alt + 1–8** on other keyboards. Use **E** for playback, **A / D** to step frames and **R** to rewind. The review movie uses the pouch and waiting versions. It joins the two parts of the letter. In the game you read the confession yourself between them. The music uses existing STILLWORLD recordings. The new inserts have no voice track.

| Reel | Key | Chapter | Film | Moment |
| --- | --- | --- | --- | --- |
| 0:00 | 1 | II | [Forty-three](../../STILLWORLD-Theater.html#postLamps) | A light drifts upstream. The camera pulls back to the other forty-two. |
| 0:12 | 2 | III | [The Second Line](../../STILLWORLD-Theater.html#postLine) | The wet manifest reveals the waterline after the strips are sorted. |
| 0:23 | 3 | VII | [The Letter](../../STILLWORLD-Theater.html#postLetter) | [Venn’s pocket](../../STILLWORLD-Theater.html#postPocket) or [Pip’s pouch](../../STILLWORLD-Theater.html#postFold) supplies the envelope. [Dad’s reply](../../STILLWORLD-Theater.html#postReply) follows. |
| 0:49 | 4 | VII | [The Sleeve](../../STILLWORLD-Theater.html#postSleeve) | The bridge drops into the gap. Pip lets go of his bag. |
| 1:07 | 5 | VII | [Seven Envelopes](../../STILLWORLD-Theater.html#postSeven) | Pip finds his first delivery at the counter. |
| 1:18 | 6 | X | [Arms Down](../../STILLWORLD-Theater.html#postArms) | Three windows light up. Morrow can finally let the lamps go. |
| 1:30 | 7 | XI | [The Fourth Note](../../STILLWORLD-Theater.html#postNote) | Orrik’s recording takes us to the lower landing. |
| 1:44 | 8 | XV | [Two](../../STILLWORLD-Theater.html#postTwo) | Venn waits or [keeps talking](../../STILLWORLD-Theater.html#postTalk). Dad holds on. |

## Art and timing

- [Environments](../theater/plates/crossings.png) include the workbench, tower arch, river and steps. [Props](../theater/plates/letters.png) include the ring hand, red cuff, bent letter, lamp and cylinder. [Dad and the reunion](../theater/plates/father.png) contain two expressions, the final grip and the note. The new sheets were created with ImageGen. The existing Venn close-up guided the design of his father.
- [Exposure sheets](../theater/crossings.js) register the crops, pivots, camera tracks, reaction shots and musical edits. [The projector](../theater/projector.js) composites the layers at 640 × 360 and 24 fps. The campaign draws them at runtime. The video is separate.
- The [original outline](Cutscene-Plan.md) records the proposed shots. The edit uses visual inserts around the existing dialogue. In III the hand over the wet pages uses the ringed hand as a stand-in. In X the lamps lower around Morrow’s portrait. The historical plan describes more detailed character acting than these inserts currently provide.
- To render all eight masters from the editable game folder run the following command.

```sh
python3 theater/export.py postLamps postLine postLetter postSleeve postSeven postArms postNote postTwo
```

[Direct campaign](checks/films/direct.json) · [Alternate campaign](checks/films/alternate.json) · [Previous save](checks/films/migration.json) · [Release sizes and hashes](checks/films/delivery.json)
