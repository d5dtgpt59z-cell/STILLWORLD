from pathlib import Path
import json
w=Path(__file__).resolve().parent
root=w.parents[1]
kit=root/'outputs/STILLWORLD-First-Light'
info=json.loads((kit/'notes/checks/lifts/edit.json').read_text())
assert len(info)==9
print(sum(s['total'] for s in info.values()),sum(len(s['shots']) for s in info.values()))
f=root/'STILLWORLD-Context.md'
f.write_text(f.read_text().replace('**Current build · The postal lifts.',"""**Current build · A Place Kept and the postal lift films.** [Play](outputs/STILLWORLD-First-Light.html) · [Review all nine cuts](outputs/STILLWORLD-The-Postal-Lifts.mp4) · [Screening room](outputs/STILLWORLD-Theater.html) · [Build hashes](outputs/STILLWORLD-First-Light/notes/checks/lifts/delivery.json)

All four new decks and ten locations below ground now have their own paintings. The optional fights also use the new plates. The original crew portraits and the mailroom remain. The [exposure sheets](outputs/STILLWORLD-First-Light/theater/lifts.js) use the opening’s 24 fps projector, Venn and Pip rigs, music stems, a new bell cue and subtitles. No new speech track. L cycles the nine cuts in the standalone screening room. X skips in game. Reduced motion keeps the line-by-line version. Preserve the E prompts at the edges and the clean open floors.

[Playthrough](outputs/STILLWORLD-First-Light/notes/checks/lifts/voyage.json) covers the later ship scenes, early exit from films, the Lower Orison decision, the lift reload, cave branch and seven battles. [Early galley](outputs/STILLWORLD-First-Light/notes/checks/lifts/supper.json) covers natural playback and reduced motion. [Travel](outputs/STILLWORLD-First-Light/notes/checks/lifts/travel.json) covers flight and water. A fresh NodeTerm browser load and Continue passed. No save migration. New art is stored in theater/plates/lift-*.png. Raw atlas sources remain in work/light/art. The current compact source archive rebuilds the game. The historical standalone Theater source archive predates these films.

**Previous build · The postal lifts.""",1))
f=kit/'notes/Postal-Lifts.md'
f.write_text(f.read_text().replace('## Play',"""## Watch

[Watch the nine-film edit](../../STILLWORLD-The-Postal-Lifts.mp4) or open the [screening room](../../STILLWORLD-Theater.html) and press **L** to cycle the reels. **E** plays or pauses. In game, **X** skips a film and resumes the interaction. With reduced motion on, advance the dialogue with **E**. The two galley sequences play at different points in the campaign.

## Play""",1).replace("built from the game’s painted locations","with fourteen dedicated painted locations").replace('The new story scenes use portraits, dialogue and music.', 'The new story scenes use the opening’s animated character rigs, moving props, captions and music.'))
f=kit/'theater/README.md'
f.write_text(f.read_text().replace('## Watch and edit',"""## Postal lift series

Press **L** to cycle these nine edits in the screening room. [Shot and audio timings](../notes/checks/lifts/edit.json) use 24 fps. See [lifts.js](lifts.js) for exposure sheets, the independent prop crops and the reduced-motion dialogue source.

| Film | Registry | Length |
| --- | --- | --- |
"""+''.join('| '+v['title']+' | `lift_'+k+'` | '+str(v['total'])+' frames |\n' for k,v in info.items())+'\n## Watch and edit',1))
