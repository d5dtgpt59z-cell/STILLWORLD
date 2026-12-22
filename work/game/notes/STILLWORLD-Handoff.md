# STILLWORLD | Creative and development handoff

**Magnusoft · Magnus · 16 December 2026**  
**Current scope** • One opening scene. The playable intro and the newer art study are separate experiments. The visual direction is still in development.

## Start here

Magnus wants the game on screen to live up to the original concept art. After two code-drawn passes, he said, “ok i think we need assets.” **Use original art assets for the next visual test. Keep the world, maps, encounters and story deliberately authored.** Random generation is still out.

Open **Preservation Unit: A Prison of Stone.png** first. Look at Venn’s expression, the silhouette of his cloak against the dialogue panel, and the light across the stone. Then compare **STILLWORLD-Art-Direction.png**. The gap between those two images is the immediate production problem.

### Paste into the next Codex session

> Continue Magnusoft’s STILLWORLD. Read this handoff and inspect the supplied concept art and both HTML prototypes. Preserve the existing files. Build one new, asset-backed dialogue scene on the road home. Give Venn a detailed, unframed portrait that overlaps the dialogue panel, a matching field sprite and an original environment that makes the town’s absence visible. Keep dialogue live and let me advance it. Show me the actual rendered screen at game size, plus the runnable version, before expanding the scope. Stay with the intro. Leave combat and the rest of the game for later.

That prompt is a suggested next task. The current handoff includes the work completed so far.

## What the game is

An original, story-driven 16-bit JRPG with an overworld, an ensemble cast and side-view Active Time Battle (ATB) combat. *Final Fantasy VI* is a reference for scale, emotional range and the SNES-era feel. Stephen King’s *Desperation* informed the discussion of isolation and slow-building dread. Keep the characters, story, art, music and locations original.

> Nothing can truly be preserved without sacrificing what it might become.

### Established story, including the ending

1. Venn, a human deserter, comes home to discover that his hometown has vanished. He meets Sable, a cartographer whose maps keep changing.
2. The pair gather unlikely companions. The disappearances lead them to an ancient machine built to protect civilization. Whole communities are held in stasis.
3. The machine equates safety with the end of change. It intends to preserve the entire world. Its protective purpose is sincere, which makes fighting it difficult.
4. The party destroys the mechanical heart and releases the preserved communities.
5. In the epilogue, Pip delivers letters. At sunrise, Venn opens the windows of his childhood home. The town clock starts ticking again.

**Story guardrails** • No chosen one. Keep politics in the background. Magic is peripheral. Give the party room for humor, friendship and ordinary pleasures so the moments of horror have emotional weight.

### The eight playable characters

| Character | Identity | Distinctive battle role |
|---|---|---|
| Venn | Human deserter | Switches stances and counters attacks |
| Sable | Human cartographer | Reads weaknesses and uses formations |
| Morrow | Colonial fungus undertaker | Splits into separate parts |
| Pip | Mechanical postal courier | Redirects attacks |
| Orrik | Crustacean clockmaker | Constructs devices |
| Vesper | Insectoid musician | Uses frequencies |
| Noll | Amorphous collector | Repurposes items |
| Hush | Empty traveling suit of unknown origin | Copies enemy abilities |

The battle mockup contains “Orin,” “Mira” and a generic Magic command. Treat those as placeholder text. The table above is the roster. Hush’s empty silhouette does the work of a face. The hood and broad-brimmed hat are two concept variants. Whether Hush speaks remains open.

## How the opening should feel

**Visual direction Magnus liked** • Large, expressive pixel-art closeups sit beside the dialogue. The portrait has a free silhouette. Hair and shoulders overlap the interface. Only the text box gets a border. Leave enough space for readable type, the speaker’s name and a small advance cue.

**Reference details** • Venn has windswept blue-black hair, a weathered face, a cheek scar and a red cloak. Look for amber light on individual edges, deep indigo shadows, irregular stone, atmospheric distance and distinct clusters of pixels. The eclipse and clock tower are strong visual motifs. Their exact story significance is open.

**What to fix** • The first pass felt flat and geometric to Magnus. The revision moved closer in color and layout, but identical facades, repetitive paving, smooth contours and a stiff expression still separate it from the target. Review the portrait, sprite and environment together at actual display size.

**Continuity decision** • The town vanishes in the story. The playable intro leaves foundations, a well and a clock. The later study shows standing buildings. Decide what physical traces remain before making the full town map. One proposed shot puts Venn on the familiar road overlooking an empty valley, with Sable’s map still showing the streets. The missing bell sets up the last tick in the epilogue.

**Draft dialogue worth keeping for the test**

> **Venn**  
> The bell should have rung by now.  
> Where is everyone?
>
> **Sable**  
> Sable. I draw maps. Or I used to.

These lines come from separate prototypes. The three-year absence, village population of 200, stopped hour and chapter title *What Remains* are draft details.

## What exists and how to run it

The ZIP includes the following files. Extract it first, then open either HTML file directly in a browser. Both are standalone JavaScript and Canvas experiments. Neither requires a package install.

| File inside the bundle | What it contains |
|---|---|
| `prototype/STILLWORLD.html` | Playable 480 × 270 intro. Title, ridge dialogue, village exploration, four interaction points, Sable conversation, chapter card and return to the village. Original synthesized music, mute, restart and touch controls. |
| `prototype/STILLWORLD-Intro-Preview.png` | Four-screen contact sheet of that first build. |
| `study/STILLWORLD-Art-Direction.html` | Separate 576 × 384 visual study. Three Venn dialogue pages cycle on click, tap, Enter or Space. One scene, no walking or combat. |
| `study/STILLWORLD-Art-Direction.png` | Render of the revised screen at 2× size. |

**Playable route** • Enter starts the game and advances text. Move with arrows or WASD. Use E, Enter or Space to interact. From the southern entrance, walk north and slightly east toward Sable beside the map. The well, home foundations and clock are optional. Finishing Sable’s dialogue triggers the chapter card. Enter returns to the village.

**Useful code locations** • In the playable file, inspect `opening`, `points`, `advance()`, `walkable()` and `Music`. In the study, inspect `background()`, `sprite()`, `venn()`, `dialog()` and `render()`. The change from 16:9 to 3:2 was experimental. Choose a target aspect ratio before producing art in volume.

**Testing so far** • The first intro’s scene flow and sample movement were exercised in a Node Canvas harness. Both builds were rendered for visual inspection. The earlier Chromium launch failed because its executable was missing. Browser playback, sound, touch controls and mobile layout still need a real-device pass. There is no integrated asset-backed build or battle system yet.

### Concept files in `references/`

| Filename | Why it matters |
|---|---|
| `Preservation Unit - A Prison of Stone.png` | Primary Venn and frameless dialogue reference. The original filename uses a colon, replaced here for portability. |
| `Venn Faces the Preservation Unit.png` | Earlier framed treatment. Useful for comparison. Magnus preferred the free silhouette. |
| `Pixel RPG Battle Against the Preservation Unit.png` | Side-view composition, lighting, enemy scale and party readability. |
| `Hush Beneath the Eclipsed Ruins.png` | Hat, high collar and empty face. |
| `Hush in the Sunset Battlefield.png` | Hooded alternative and a silent dialogue beat. |
| `Stillworld Game Bible Infographic.png` | Early visual summary. Its code-only rule predates the asset decision. Treat its extra mechanics, act titles and runtime as proposals. |

These are flattened concepts. Keep scenery, sprites, portraits and dialogue separately editable in the game. The portable bundle preserves the original image pixels and HTML source.

## Recommended next production pass

1. **Prove Venn first.** Prepare a transparent bust with two expressions and one matching field pose. Match the face, cloak, proportions and light between scales. The suggested full model sheet, turnarounds, six expressions, walking frames and battle poses can follow once the look works.
2. **Build one shot.** Separate the distant landscape, middle ground, foreground, sprite, text box, portrait and live text. Keep the face unobstructed and the letters clear of the shoulder. Let a click or Enter move through the lines.
3. **Review it in a browser.** Compare a native-size capture against the primary reference. Check crisp scaling, expression changes, transparent edges, text wrapping and input. Show Magnus the screen and runnable file. Carry the chosen treatment into the existing intro after review.

ImageGen was suggested for developing original assets. The final art pipeline and audio format remain open. Keep game logic, movement, collisions, dialogue, scene timing and eventual ATB in code. A reusable Magnusoft engine, TypeScript, PixiJS, IndexedDB, Tauri and custom editors were discussed as options. The current builds use plain JavaScript.

## Ideas to keep available

- **Mining settlement.** Warm dinners sit untouched. A dog is perfectly still. A windmill turns in dead air. An elderly resident greets Venn by name and says, “You’re the first new thing we’ve had in years.” The mine may have uncovered part of the machine.
- **Escalating unease.** Residents might speak an ancient language, become extensions of the machine or interpret its activity as divine. The machine’s builders and original emergency remain undecided.
- **Make stasis perceptible.** Let animation frames disappear, water stop, colors drain, dialogue shorten and instruments drop out of an original SNES-inspired orchestral score. Keep controls and text responsive so the effect feels intentional.
- **Living game bible.** A full written bible remains open work. Proposed sections cover creative vision, world, mythology, plot, cast, bestiary, combat, visual direction, audio, engineering, writing and production. Record decisions separately from experiments.

## Size and storage planning

The rough model assumed a 40-hour game with compressed art and music, little voice acting and no substantial prerendered video. Runtime and sizes are planning assumptions. The two small HTML experiments do not predict final asset weight.

| Budget | Working estimate |
|---|---:|
| Finished game | 500 MB to 1.5 GB |
| Example total | 800 MB |
| Working files, source art and exports | 25 to 50 GB |
| Web hosting allowance | 3 to 5 GB |
| Initial download if regions load on demand | 5 to 15 MB |

The 800 MB example allocates 40 MB to sprites, 80 MB to portraits, 150 MB to environments, 100 MB to battle backgrounds, 100 MB to enemies, 250 MB to music, 30 MB to effects, 40 MB to UI and visual effects, and 10 MB to code and data. Measure the first finished scene before refining the budget.

The cloud workspace reported **19 GB free** during this session. Free space on Magnus’s Mac is unknown. Check **System Settings → General → Storage** on the Mac before making a storage purchase.

## Separate conversation thread

For Built by Magnus outreach to Drake Cooper, the suggested next move was a 30-second reel and a case study pairing the 21 campaign games with *Big Dill Energy*, followed by an interactive concept for another client. Keep this independent of STILLWORLD. No posting or outreach was performed in this conversation.
