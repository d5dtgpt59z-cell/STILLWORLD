from pathlib import Path
f=Path('../../../outputs/STILLWORLD-First-Light/local-survey.js')
s=Path('prehubs.js').read_text()
k='       const ox=R(W*.5),oy=R(H*.62);'
assert s.count(k)==1
s=s.replace(k,Path('threehubs.js').read_text()+k).replace('}else if(port.dock&&road(ox,oy)&&!flood){','}else if(!bay&&!sound&&!orison&&port.dock&&road(ox,oy)&&!flood){').replace("beacon:'tower=spire stores=", "beacon:'tower=lightTower stores=")
f.write_text(s)
