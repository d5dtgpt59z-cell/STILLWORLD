from pathlib import Path
import json,hashlib
w=Path(__file__).resolve().parent
root=w.parents[1]
info=json.loads((w/'qa/local.json').read_text())
sha=info['sha256']
assert (w/'qa/passed').read_text().strip()==sha
for name in ('depths','carry','direct','alternate'):
 report=json.loads((w/f'qa/final/{name}/report.json').read_text())
 assert report['sha256']==sha and report.get('passed',report.get('tests',[{}])[0].get('passed'))
ctx=root/'STILLWORLD-Context.md'
s=ctx.read_text()
p=s.index('**Current local build')
s=s[:p]+"""**Current local build · Lamplight** · [Play](outputs/STILLWORLD-First-Light.html) · [NodeTerm](http://127.0.0.1:18761/STILLWORLD) · [Screenshots](work/lamplight/qa/review.png) · [Source](outputs/STILLWORLD-First-Light/) · [Delivery hashes](work/lamplight/delivery.json) · [Served copy](work/lamplight/qa/local.json)

- The painted clock stays in place. Two clipped hand layers rotate around the painted rivet in village space. [Comparison](work/lamplight/qa/clock-check.png) and [childhood run](work/lamplight/qa/child.log). Bryn’s race decides who carries the bag. The tower and knock hints wait before giving the answer.
- The [battle system](outputs/STILLWORLD-First-Light/combat/battle.js) gives 17 story encounters breakable parts. Read the condition above the command panel. Trigger it using the existing commands. [Mechanic checks](work/lamplight/qa/final/parts.log) used added test HP to isolate each part. The three Archive phases have separate targets.
- Open the cabin with Z aboard the ship. Press R from IX for permanent party upgrades. B still handles the lens. Bunks cost 500 coins in IX, the flywheel 800 in XI, and the forge 1,150 in XIII. Fit them in order. Old saves start with none. [Purchase and restore test](work/lamplight/qa/final/growth.log).
- Press I for decks. Visit the spare seat left of the galley table for optional conversations in V, VI, VII, VIII, IX, XI and XIV when the speakers are present. Lost letters in IX–XVI get party responses. The new lines are text only. See [continuity](STILLWORLD-Continuity.md) for passage locations and the signal fire.
- [Direct](work/lamplight/qa/final/direct/report.json) and [alternate](work/lamplight/qa/final/alternate/report.json) keyboard runs finished all 16 chapters with eight travelers and locks broken. These accelerated Chromium runs skipped films. [Decks and trials](work/lamplight/qa/final/depths/report.json) and [optional route](work/lamplight/qa/final/carry/report.json) ran separately. Human review remains for difficulty, discovery without directions and scene pacing. The attack-only Archive run ended in defeat as recorded [here](work/lamplight/qa/final/play/report.json).

"""+s[p:].replace('**Current local build · Articulated machines**','**Previous build · Articulated machines**',1)
ctx.write_text(s)
c=root/'STILLWORLD-Continuity.md'
s=c.read_text()
p=s.index('**19 December')
s=s[:p]+"""**19 December 2026 · Lamplight**

In the [galley](outputs/STILLWORLD-First-Light/world/depths.js) with Venn and Pip aboard, or in Lower Orison, walk toward the rear wall right of center. Hold W at the lights and press E. The galley leads to the dead letter loft. Release the left catch, then try the middle drum for 12 party HP. The exchange in Lower Orison lets Sable send a signal for 4 party attack. Either exit returns to the parent room. The two passages and their one-time benefits are optional.

At the last signal fire, watch the original scene and interact again. Leaving the lamp adds 20 HP to every traveler. Carrying it adds 5% haste. The flag persists and the party remembers the decision. [Carry route](work/lamplight/qa/final/carry/report.json) · [Leave route before the final clock adjustment](work/lamplight/qa/discover/report.json).

In XV the ferry mechanisms follow the stairs, ferry and bell state. The Archive fight prompt takes priority over NEXT. The drive and conduit can be broken with exposed hits. Block Stay to break the relay in phase three. These effects last for the fight. The existing ending still resolves the common drive through the story. Neither the signal fire nor a combat break changes the ending.

"""+s[p:]
c.write_text(s)
