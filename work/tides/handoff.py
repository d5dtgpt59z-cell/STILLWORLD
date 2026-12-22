from pathlib import Path
import json
root=Path('../..')
verified=Path('qa/published.json').exists()
context="""**Wayside routes · 19 December 2026** · [NodeTerm](http://127.0.0.1:18761/STILLWORLD) · [Player](outputs/STILLWORLD-First-Light.html) · [Site package](outputs/STILLWORLD-site-05.zip)

Press 0 for short contextual exchanges while exploring. The shared map renderer uses cached props, canopy motion and occlusion, moving wheat, smoke, glints, flight responses and water highlights. [Town routes](outputs/STILLWORLD-First-Light/neighborhoods/routes.js) search the doorway's walkable area for waybills in ten districts. Inspect a waybill, then revisit it to take a back way into the local room. Guide a family home through the existing notice and lamp quest, then inspect the waybill site to rebuild its local fixture. Return for a resident line and the shortcut. See the morning album for the restored route count. Existing main story gates, save version and encounter rules remain. The new routes are small shortcuts inside existing maps. Geography and all story exits have not had an individual art pass.

The field mix adds filtered directional ambience and the travel score carries a shared figure. Battle entrances, hit patterns, phase damage and victory gestures use the existing rigs, team moves and combat timing. [Source work](work/tides/patch.py) · [View art](outputs/index.html#prints) · [Web source](work/tides/public/index.html) · [Web player loader](work/tides/public/STILLWORLD-First-Light.html). Update the size, checksum and versioned URL when changing the hosted ZIP. Keep the standalone player separate.

[Direct](work/tides/qa/final/direct/report.json) and [expanded](work/tides/qa/final/alternate/report.json) accelerated Chromium keyboard runs finished 16 chapters with cinematics skipped. [Town fixtures](work/tides/qa/final/towns/links.json) checked 72 crossings, 18 door pairs, 6 gates and 10 rewards, including waybill and restoration flag checks with simulated home flags. [Conversation](work/tides/qa/talk/report.json) · [Underworld](work/tides/qa/final/depths/report.json) · [Build](work/tides/delivery.json) · [Local response](work/tides/qa/local.json) · [Desktop and phone layout](work/tides/qa/website2.log). Human listening and individual geography review remain.

"""
continuity="""**Wayside routes · 19 December 2026**

Restored waybill sites set lanes_<district>_fixed after a family's return. The morning album can show The back roads alongside the family and lamp photos. The Archive, the lamp decision and the Underworld route are unchanged. [Trial route](work/tides/qa/final/depths/report.json) · [Morning](outputs/STILLWORLD-First-Light/sequel/morning.js)

"""
for name,block in [('Context',context),('Continuity',continuity)]:
 file=root/('STILLWORLD-'+name+'.md')
 s=file.read_text()
 if name=='Context':
  if verified:block+='[Published site](https://builtbymagnus.com/stillworld/) · [Live verification](work/tides/qa/published.json)\n\n'
  s=s.replace('**Current local build · Roads and landmarks','**Previous build · Roads and landmarks')
  i=s.index('**Previous build · Roads and landmarks')
 else:i=s.index('**19 December 2026 · Roads and landmarks')
 j=s.find('**Wayside routes ·')
 file.write_text(s[:i if j<0 else j]+block+s[i:])
