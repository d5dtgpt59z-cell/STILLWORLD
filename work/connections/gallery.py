from pathlib import Path
import html,json
w=Path(__file__).resolve().parent
out=w.parents[1]/'narrative'/'Connected-world.html'
title="STILLWORLD · The connected world"
doc=['''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>STILLWORLD · The connected world</title>
<style>
:root{color-scheme:dark;--ink:#0a0d1b;--muted:#b7bed2;--gold:#f0bd75;--mint:#a6e8d7}
*{box-sizing:border-box}
body{background:radial-gradient(ellipse at top,#263249,transparent 65vh),var(--ink);margin:0;color:#fff3d7;font:16px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
header,main,footer{max-width:1480px;margin:auto;padding:0 4.4vw}
header{padding-top:56px;padding-bottom:22px}
header div,footer,nav{display:flex;gap:16px;align-items:center;justify-content:space-between;flex-wrap:wrap}
h1,h2{font:normal clamp(2rem,4vw,3.7rem)/1.05 Georgia,serif;letter-spacing:-.02em;margin:18px 0}
h1{font-size:clamp(2.8rem,6vw,6.1rem)}
h1 em{color:var(--gold);font-weight:400}
p{max-width:770px;color:var(--muted);margin:10px 0 22px}
small,nav a{font:600 12px/1.65 ui-monospace,monospace;color:var(--gold);letter-spacing:.13em;text-transform:uppercase}
nav{justify-content:flex-start;gap:22px;position:sticky;top:0;padding:13px 0 10px;border-block:1px solid #54493a;z-index:3;background:#0a0d1bf7}
a{color:var(--mint);text-underline-offset:5px}
nav a{text-decoration:none;color:var(--mint)}
nav a:hover{color:var(--gold)}
section{padding:56px 0 30px;scroll-margin-top:60px;border-bottom:1px solid #373547}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:26px}
.grid.many{grid-template-columns:repeat(3,minmax(0,1fr))}
button{font:inherit;color:inherit;padding:0;border:0;cursor:pointer;background:none;text-align:left}
button:hover img,button:focus-visible img{outline:2px solid var(--mint);outline-offset:2px}
figure{margin:0}figure img{background:#15182b;width:100%;display:block;border:1px solid #766452}
figcaption{margin:9px 0;color:#f3d096;font-size:14px;line-height:1.4}
figcaption strong{color:var(--mint);font-weight:500}
footer{font-size:14px;padding-block:34px;color:#b7bed2}
dialog{background:var(--ink);max-width:96vw;width:1290px;border:1px solid #ad865a;padding:12px}
dialog img{display:block;width:100%;height:min(74vh,53vw);object-fit:contain}
dialog div{display:flex;align-items:center;gap:22px;font-size:14px;padding:10px 6px 2px}
dialog span{flex:auto}
dialog button{color:var(--mint);padding:4px 7px}dialog::backdrop{background:#060712eb}
@media(max-width:840px){.grid.many,.grid{grid-template-columns:1fr}nav{gap:10px;position:static}section{padding-top:34px}header{padding-top:32px}dialog div{flex-wrap:wrap;gap:9px}dialog span{width:100%}}
</style></head><body>
<header><div><small>STILLWORLD &nbsp; / &nbsp; The Road Home</small><a href="http://127.0.0.1:18761/STILLWORLD">Play the local edition ↗</a></div>
<h1>The <em>connected</em> world</h1>
<p>Start on the road outside Rillport. Take the west gate, save in the market, then walk back to the coast. Follow the party through the other end of town and onto the packet boat.</p>
<small>In-game captures &nbsp; / &nbsp; Select a frame to enlarge &nbsp; / &nbsp; Story spoilers below</small></header><main>
<nav><a href="#road">Rillport</a><a href="#routes">Routes</a><a href="#towns">Towns</a><a href="#fields">Dungeons</a><a href="#battle">Battle</a><a href="#menu">Menu</a><a href="#people">Cast</a><a href="#morning">Morning</a></nav>''']
count=0
def section(tag,heading,copy,rows,dense=False):
 global count
 doc.append(f'<section id="{tag}"><small>{len([d for d in doc if d.startswith("<section")])+1:02} &nbsp; / &nbsp; {tag}</small><h2>{heading}</h2><p>{copy}</p><div class="grid{" many" if dense else ""}">')
 for src,caption in rows:
  file=(w/src).resolve()
  assert file.is_file(),src
  url='../'+file.relative_to(w.parents[1]).as_posix()
  cap=html.escape(caption)
  doc.append(f'<button type="button" class="frame" aria-label="{cap}"><figure><img loading="lazy" src="{url}" alt="{cap}"><figcaption>{cap.replace(" · ","</strong> &nbsp; · &nbsp; ",1).join(["<strong>",""]) if " · " in cap else cap}</figcaption></figure></button>')
  count+=1
 doc.append('</div></section>')
def rows(path,entries,ext='jpg'):return [(f'{path}/{name}.{ext}',caption) for name,caption in entries]
section('road','Through both gates','These frames follow a keyboard playthrough in Chapter III. The Fish Market keeps Sable’s objective. Fountain Market is a street off the square. The gate saved with the party survives a reload inside the district.',rows('qa/gatesLive',[
 ('01-coast','01 · On foot outside the western entrance'),('02-market','02 · Fish Market, beside the spring steps'),
 ('03-local','03 · The two ends of each connecting street'),('04-fountain','04 · Fountain Market from the west'),
 ('05-chart','05 · The door to the citrus arcade'),('06-return','06 · Continue, then X back to the same steps'),
 ('07-west','07 · X returns to the western approach'),('08-east','08 · Follow the shore across the marker'),
 ('09-stairs','09 · The packet stairs beside the boat'),('10-fountain','10 · The far end of Fountain Market')]))
section('routes','Sable’s charts','The route cards take their terrain and place markers from the travel map. The Spindle and Crownspan still exist on the first survey.',rows('qa/pages',[(i,t) for i,t in enumerate(['II · Cinderwick to Underbough','III · Underbough, Rillport and Lantern Bay','IV · The crossing to Cantor Abbey','V · Skyglass to Pearl Quay','VI · Pearl Quay to Orison','VII · Orison to the Spindle'],2)]),True)
towns=[('bay','Lantern Bay'),('works','Cinderwick'),('wood','Underbough'),('rill','Rillport'),('abbey','Cantor Abbey'),('sky','Skyglass'),('quay','Pearl Quay'),('city','Orison'),('pilgrim','Pilgrim Sound'),('lane','Larkwell')]
section('towns','Ten places to return to','Each row follows one town through its main square, side street and interior. These are isolated return visits using the actual maps and a completed relief route for each family. Look for the town’s colors on the lamp posts and relief awnings.',rows('qa/visits',[(f'16-{key}-{view}',f'{town} · {label}') for key,town in towns for view,label in [('repaired','Approach'),('inside-street','District'),('inside-room','Interior')]]),True)
section('fields','Sixteen first impressions','Whalebone Sound has ribs over the water. The Sounding Glass has paired resonators. Each entrance below was opened from a chapter save. The local maps and exits are collected at the end of this section.',rows('places/final',[(f'live{i}',str(i).zfill(2)+' · '+json.loads((w/f'places/final/{i}.json').read_text())['name']) for i in range(1,17)],'png')+rows('places/final',[('chart','Survey · All sixteen local maps'),('exits','Thresholds · All sixteen exits')]))
section('battle','Keep the boat in the fight','The packet’s rail, rigging and red postal mark carry into the Glass Ray fight. The first pair is keyboard captures. The gallery below uses sample encounters to compare scenery.',rows('qa/travel',[('sea-patrol','At sea · A visible patrol approaches'),('battle','Contact · The fight stays aboard')])+rows('arenas',[(k,'Arena · '+t) for k,t in [('grove','Lantern Grove'),('mill','Mill'),('rail','Railway'),('spindle','Spindle'),('snow','Snowbound post'),('trial','Trial')]],'png'))
section('menu','A familiar hand','Pause keeps its illustrated fan. The selection pointer, item frames and button prompts carry into the party pages and combat. The shop and guide use sample inventory and encounter records.',rows('qa/travel',[('menu3','Pause · Rillport'),('atlas','Atlas · The first survey')])+rows('arenas/menu',[('party','Party · Training'),('gear','Party · Equipment'),('test-shop','Trade · Outfitter'),('test-guide','Records · Bestiary')],'png'))
section('people','Hold the shot','Compare each earlier frame on the left with the revised one on the right. The camera holds Sable after the rescue, Hush at the night office and Bess at her own hearing.',[(base+'/'+k+'.jpg',label+' · '+name) for k,name in [('margin','Sable at the winch'),('hush','Hush signs the letter'),('bess','Bess confronts Hush')] for base,label in [('../arcs/qa/block','Earlier'),('qa/cast','Revised')]])
section('morning','What made it home','The same carriage gains a folded flight rig in Chapter IX. A mended waybill road leaves a mark on the atlas. In the final morning, Larkwell has its clock and the blue door again. The ship turnaround and map examples use isolated scene states.',[('actors/qa/wings.jpg','Ship · Walking, retrofitted and in flight'),('qa/travel/air.jpg','Flight · Pilgrim Sound'),('qa/visits/16-lane-restored.jpg','Larkwell · Morning survey'),('qa/release/depths/captain.jpg','On board · Captain’s cabin'),('qa/breakfast/lastLight.jpg','XV · The last light'),('qa/breakfast/meal.jpg','XVI · Breakfast')])
doc.append('''</main><footer><a href="Visual-continuity.html">Open the earlier visual audit</a><span>Local review &nbsp; / &nbsp; Arrow keys to browse &nbsp; / &nbsp; Esc to close</span></footer>
<dialog aria-label="Enlarged frame"><img alt=""><div><span></span><button id="prev">← Previous</button><button id="next">Next →</button><button id="close">Close</button></div></dialog>
<script>
const modal=document.querySelector("dialog"),list=Array.from(document.querySelectorAll(".frame img"));let index=0;
function show(i){index=(i+list.length)%list.length;const el=list[index],large=modal.querySelector("img");large.src=el.src;large.alt=el.alt;modal.querySelector("span").textContent=(index+1)+" / "+list.length+"   ·   "+el.alt;if(!modal.open)modal.showModal()}
list.forEach((el,i)=>el.closest("button").onclick=()=>show(i));
document.querySelector("#prev").onclick=()=>show(index-1);
document.querySelector("#next").onclick=()=>show(index+1);
document.querySelector("#close").onclick=()=>modal.close();
modal.addEventListener("keydown",e=>{if(e.key==="ArrowLeft")show(index-1);if(e.key==="ArrowRight")show(index+1)});
modal.onclick=e=>{if(e.target===modal)modal.close()};
</script></body></html>''')
out.write_text('\n'.join(doc))
print(out,count)
