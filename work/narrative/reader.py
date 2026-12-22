from pathlib import Path
import html,re,json
root=Path('../..')
n=root/'narrative'
esc=html.escape
s=(n/'SCENES.md').read_text()
chapters=re.split(r'^## (.+)\n',s,flags=re.M)
speaker=dict(zip('VSPMCAGJ9TBUYZX',['Venn','Sable','Pip','Morrow','Orrik','Vesper','Noll','Hush','Bess','Tansy','Bryn','The Archive','Dad','Mrs. Fenn','The ledger']))
titles="""The last of the ink|One week’s pay|The pier falls quiet|The low window · Pip keeps the letter|The low window · Venn takes the letter|The woman with one shoe|Inside the helmet|A key in the back|Two readings|The long plank|A pipe without a mouth|The walk to the well|Six fares|Let sleeping dogs lie|One seat for freight|The left hand|The second tray|The survey case|A rod through the floor|Three lines for Dad|Take my sleeve|The last address|Six arrows|Number eight|The other side of the door|First finger under|Booking office roof|A rough edge|The price of a boat|After dark|Four folds|A replacement|Two fares|Half a turn|The last dry step|An ear against the brass|A dry patch|One seat saved|When I squeeze|The last envelope|The forwarding address|Halfway up|Room for Thursday|The edge of the paper|The thumb|A shared stair|Seven wires|A finger’s width|The count|The seventh wire|Wait on the step|Keep talking|Tuesday wash|Come down a bit|A sunny patch|Paid in full""".split('|')
keys=json.loads(Path('qa/keys.json').read_text())
story=[k for k,v in keys.items() if v[0] not in ('game.js','world/depths.js','neighborhoods/stories.js')]
assert len(titles)==len(story)
labels=dict(zip(story,titles))
labels.update(dict(zip('bay works wood city lane abbey quay rill sky pilgrim'.split(),'Lantern Bay|Cinderwick|Underbough|Orison|Larkwell|Cantor Abbey|Pearl Quay|Rillport|Skyglass|Pilgrim Sound'.split('|'))))
labels.update(dict(fireLeft='The lamp stayed',fireCarried='The lamp traveled',road02c='The letter in Venn’s pocket',road08a='Pip alone',road08b='Venn returns',road06a='The box went first',road06b='The roll went first',road09a='The scarf',road09b='The note',road10a='The public chart',road10b='The private chart',road13a='Bess spoke first',road13b='The cylinder played first',road14a='Door to door',road14b='On paired paper',road16a='After waiting',road16b='After talking'))
nav=[];body=[]
for i,(title,chapter) in enumerate(zip(chapters[1::2],chapters[2::2]),1):
 nav.append(f'<a href="#ch{i}">{esc(title)}</a>')
 body.append(f'<section id="ch{i}"><h2>{esc(title)}</h2>')
 for k,block in re.findall(r'^### (\w+)\n([^#]+)',chapter,flags=re.M):
  kind='Story' if k in story else 'Talk' if k.startswith('road') else 'Supper' if k.startswith('table') else 'Last watch' if k.startswith('fire') else 'District'
  rows=[]
  for l in block.strip().splitlines():
   a,b=l.split(' ',1)
   name=speaker[a[0]] if a not in ('street','room') else ('By the wheel' if k=='works' and a=='room' else 'Fine notice' if k=='works' else a.title())
   rows.append(f'<p><b>{name}</b><span>{esc(b)}</span></p>')
  label=labels.get(k,'Chapter '+k[5:] if kind=='Supper' else ' &amp; '.join(dict.fromkeys(speaker.get(l[0],"") for l in block.strip().splitlines())))
  body.append(f'<article id="{k}" data-kind="{kind}"><small>{kind} &nbsp; / &nbsp; {k}</small><h3>{label}</h3>'+''.join(rows)+'</article>')
 body.append('</section>')
out="""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>STILLWORLD · The open morning</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#faf6eb;color:#212b33;font:20px/1.52 Georgia,serif}nav{background:#132d34;color:#faf6eb;position:fixed;width:290px;height:100vh;overflow:auto;padding:38px 25px}nav a{display:block;color:inherit;text-decoration:none;font:14px/1.3 system-ui;padding:7px 0}nav a:hover,nav a.active{color:#ffc179}main{margin-left:290px;padding:6vw 8vw 12vw}main>*{max-width:730px;margin:auto}h1,h2,h3{font-weight:normal;line-height:1.1}h1{font-size:clamp(44px,6vw,84px);margin:15px 0}h2{font-size:42px;margin:68px 0 14px}h3{font-size:29px;margin:8px 0 22px}article{border-top:1px solid #c2b7a3;padding:24px 0;break-inside:avoid}small,b{font:bold 12px/1.45 system-ui;letter-spacing:.11em;text-transform:uppercase;color:#954822}b{padding-top:.5em;color:#206167}article p{display:grid;grid-template-columns:124px 1fr;margin:.62em 0}nav small{color:#ffc179}summary{margin-bottom:16px;cursor:pointer}input{width:100%;padding:11px;border:1px solid #bbb2a1;border-radius:4px;font:16px system-ui;background:transparent;color:inherit}header p{font-style:italic}section:target h2{color:#993f19}section{scroll-margin-top:30px} @media(max-width:840px){nav{position:static;height:auto;width:auto;padding:18px 6vw}main{margin:0;padding:7vw}article p{display:block}b{display:block}summary{margin:0}body{font-size:18px}}@media print{nav,input{display:none}main{margin:0;padding:0}section{page-break-before:always}body{font-size:12pt}}
</style><nav><details open><summary><small>Stillworld · Contents</small></summary>"""+''.join(nav)+"""</details></nav><main><header><small>The Road Home &nbsp; / &nbsp; Reader’s edition</small><h1>The open morning</h1><p>Revised interactive scenes and optional conversations from all sixteen chapters. Includes alternate decisions and ending spoilers. Unchanged scenes and films are omitted.</p><input type="search" aria-label="Search scenes" placeholder="Find a character, place, line or scene"></header>"""+''.join(body)+"""</main><script>
const field=document.querySelector('input'),menu=document.querySelector('details'),narrow=()=>innerWidth<=840;
if(narrow())menu.open=false;
function filter(){
for(const a of document.querySelectorAll('article'))a.hidden=!a.textContent.toLowerCase().includes(field.value.trim().toLowerCase());
for(const s of document.querySelectorAll('section'))s.hidden=!s.querySelector('article:not([hidden])')
}
field.oninput=filter;
for(const a of document.querySelectorAll('nav a'))a.onclick=()=>{field.value='';filter();if(narrow())menu.open=false};
</script></html>"""
assert out.count('<article ')==111
(n/'Reader.html').write_text(out)
