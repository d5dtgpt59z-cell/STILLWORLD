# STILLWORLD companions and evolutions

All twelve runtime atlases use the same transparent 384 × 384 pixel layout. Each sheet contains sixteen 96 × 96 cells in four rows and four columns, counted from zero. The native dimensions below give the bounding box for the first walk pose. The field view increases the draw scale after evolution to make the change easy to spot.

| Companion | Starting sheet | Walk size | Evolved sheet | Walk size | New features |
| --- | --- | --- | --- | --- | --- |
| Nib | `nib.png` | 64 × 52 | `nibEvo.png` | 74 × 62 | Fanned tails and gold-edged courier wings |
| Purl | `purl.png` | 68 × 51 | `purlEvo.png` | 78 × 64 | Long calico mane, embroidered scarlet shawl and golden bell |
| Loft | `loft.png` | 59 × 54 | `loftEvo.png` | 68 × 69 | Gilded feather tips and crescent moon crest |
| Sprig | `sprig.png` | 57 × 59 | `sprigEvo.png` | 65 × 71 | Flowering antlers and emerald wings |
| Cinder | `cinder.png` | 71 × 54 | `cinderEvo.png` | 83 × 61 | Golden horns and broad dark wings |
| Dew | `dew.png` | 60 × 46 | `dewEvo.png` | 70 × 60 | Amethyst spires and gilded armor |

Draw the source rectangle `[(index % 4) * 96, floor(index / 4) * 96, 96, 96]`. Anchor the cell at local **(48, 86)**, the ground point under the pet. Mirror about that point to face left. Profile cels face right. Keep any ground shadow on the map and apply the leap arc to the pet alone. Use nearest-neighbor sampling and round draw positions at the final screen scale.

| Frame | Action | Suggested usage |
| --- | --- | --- |
| 0–3 | Walk right | Loop in order at 8–10 fps. Each profile has the same nose registration throughout its cycle. |
| 4 | Sit facing forward | Long hold, also return pose for a greeting. |
| 5 | Blink or smile | Show for 100–160 ms, then return to 4. |
| 6 | Tilt head | Hold for 450–750 ms to show curiosity. |
| 7 | Wave paw or wing | Hold for 250–400 ms for a greeting. |
| 8 | Stand facing right | Profile idle between walks. |
| 9 | Investigate | Nib and Purl sniff. Loft pecks. Also usable as a preparatory crouch. |
| 10 | Spring upward | Lift off on a separate game-controlled arc. Loft raises both wings. |
| 11 | Bound or fly forward | Continue that arc into landing. Loft extends both wings. |
| 12 | Pick up letter | Red seal visible at ground level. Allow up to 7 px below the paws for the envelope. |
| 13 | Carry letter | Right-facing profile. |
| 14 | Present letter | Face the player with the envelope held in mouth or beak. |
| 15 | Offer letter | Seated, raises letter in paws or wings. Hold until accepted. |

At half scale, a complete cell measures 48 × 48 px. Nib walks at 26 px tall and grows to 31 px after evolution.

Suggested short sequences use millisecond holds after each indicated frame.

- Greet with 4 (400), 6 (400), 7 (325), 5 (140), 4.
- Search with 8 (250), 9 (520), 8 (160), 9 (280), 8.
- Deliver with 9 (180), 12 (270), 13 (480), 14 (450), 15 (hold).
- Leap with 9 (90), 10 (130), 11 (180), 9 (85), 8. Apply a smooth arc over frames 10 and 11, with the apex close to the pose change.

## Production

Original transparent sheets were generated with built-in OpenAI ImageGen. Exact prompts are in the matching `.txt` files in the parent folder. The reference for Nib was the field art at `assets/pipField.png`. Purl, Loft and Cinder used `nib-raw.png` for consistent poses, pixel treatment and layout. Sprig and Dew used `purl-raw.png`. Each evolved form used its own starting form as reference. All twelve 1402 × 1122 transparent source sheets are retained as `*-raw.png`.

The game already contains the final sheets. To recreate them, install Sharp in a separate working copy and run `node returns/art/cels/pack.cjs` from the game folder. The script writes beside the raw files. Copy only the new 384 × 384 sheets to `assets` before rebuilding. Append space-separated IDs to rebuild a subset. The packer applies a constant scale to each pet's grounded poses, hand-set registration points and an indexed palette per form. The fully extended leaping pose can shrink slightly to fit a 92 px span. It verifies clear gutters, hard alpha edges, frame occupancy and ground placement for all 192 poses. Frame 12 permits a lower envelope. Each atlas is ready to use as one texture, with no backdrop or precomposited shadow.
