from pathlib import Path
import json
w=Path(__file__).resolve().parent
p=w.parents[1]/'STILLWORLD-Context.md'
s=p.read_text().replace('The tile survey shares terrain stamps and building primitives between the world and local exploration.', 'The original Larkwell painting is back for the [bridge race](work/stageplay/qa/bryn.png). Bryn has a separate four-pose [sprite sheet](work/stageplay/bryn.png). The crowd uses the original cell proportions. Story rooms, peaceful towns and interiors use their original backgrounds. Combat rooms use the world tiles even after the encounter is cleared. ATB fights use a separate tiled floor with the existing actor, phase and memory effects.')
s=s.replace('45.35 MiB. Both 16-chapter keyboard routes and all 72 town door traversals passed.', '45.39 MiB. Both 16-chapter keyboard routes ([direct](work/stageplay/qa/direct/report.json), [alternate](work/stageplay/qa/alternate/report.json)) and all [72 town door traversals](work/stageplay/qa/rooms/links.json) passed.').replace('work/severance/qa/local.json','work/stageplay/qa/local.json',1)
p.write_text(s)
p=w.parents[1]/'STILLWORLD-Continuity.md'
s=p.read_text().replace('**19 December 2026 · The War of Severance**','''**19 December 2026 · Story and combat backgrounds**

The ship decks, Severance Field, Platform Seven, Lower Orison, the grotto, ruins and camp use their original paintings. The Meridian Vault, Foundry, Salt Cathedral and Hollow Mile retain tile maps because they host optional battles. The Archive still projects memories over its tiled battle floor. [Lift route check](work/stageplay/qa/depths/report.json)

**19 December 2026 · The War of Severance**''',1)
p.write_text(s)
