from pathlib import Path
import base64,json,html,re
n=Path('../../narrative')
def pair(title,copy,*images):
 global out
 out+='<section><h2>'+title+'</h2><p>'+copy+'</p><div>'
 for img,label in images:
  f=Path('qa/'+img+'.jpg')
  out+='<figure><img alt="'+label+'" src="data:image/jpeg;base64,'+base64.b64encode(f.read_bytes()).decode()+'"><figcaption>'+label+'</figcaption></figure>'
 out+='</div></section>'
out="""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Stillworld · Visual continuity</title><style>body{background:#101624;color:#f4e7cf;font:18px/1.5 system-ui;max-width:1500px;margin:auto;padding:5vw}small,figcaption{font:600 14px/1.6 system-ui;color:#f6bf7e}section{border-top:1px solid #46516a;margin-top:44px;padding-top:32px}h1,h2{font:normal clamp(28px,4vw,56px)/1.1 Georgia;margin:8px 0}h2{font-size:30px}p{max-width:860px;color:#c5d0de}div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}figure{margin:0}img{width:100%}@media(max-width:780px){div{display:block}figure{margin-bottom:20px}}</style><small>STILLWORLD &nbsp; / &nbsp; IN-GAME REVIEW &nbsp; / &nbsp; SPOILERS</small><h1>Where the world comes apart</h1><p>Keyboard captures from the local game. The campaign overview uses the first narrative edition. Rillport, the sea encounter, Pilgrim Sound and the night office were also tested in the second edition. The visual systems are unchanged. This is a findings report.</p>"""
pair('The four playable views','The player already has all four views. The local exploration view includes streets, rooms and dungeon paths. A chart or minimap describes a place. It is separate from walking there.',('screens/foot','Overworld · Rillport'),('visual/bough-path2-Venn','Local exploration · Lantern Grove'),('screens/battle','Battle · Glass Ray'),('screens/menu3','Menu · Rillport'))
pair('01   /   Two entrances to Rillport','Chapter III opens in the Fish Market. Tab moves to the overworld. E at the Rillport marker opens Fountain Market with a different objective. Tab restores the original story position. These can be distinct districts, but the trip gives the player no street between them. First priority is a single arrival point with a visible walk to both markets.',('screens/town3','From the story · Find the fish stall'),('screens/fountain-market','From the same town marker · Explore Fountain Market'))
pair('02   /   A battle at sea','The ray makes contact in open water. Combat cuts to planks with no visible sail or gunwale. It could be the deck, but nothing identifies the boat. Keep the same rail, water and a piece of sail in the arena.',('screens/sea-patrol','Approach · Open sea'),('screens/battle','Contact · Wooden arena'))
pair('03   /   Two passages with the same entrance','Whalebone Sound and the Sounding Glass share the same view of a T-shaped pier. The maps diverge beyond the camera. Carry a landmark from each entrance onto the first screen so players can tell them apart.',('visual/soundings-path9-Venn','IX · Whalebone Sound'),('visual/depths-path11-Venn','XI · The Sounding Glass'))
pair('04   /   Sable leaves her own conversation','She has already climbed down. On the next block the field reverts to the pre-rescue pose while her portrait continues speaking. In sequel/early.js the staged group ends at saltMap, but the rescue flag waits for sableMargin to finish.',('block/chart','IX · Sable joins Venn and Pip'),('block/margin','IX · Her confession starts and her field sprite disappears from the group'))
pair('05   /   The clerk changes position mid-letter','The night office stages Pip, Hush and Noll at the counter. The inserted forwarding-address exchange resets them before the signature. Include ownPlace in the same group as nLetter and nLast.',('block/letter','XIII · Pip reads the envelope'),('block/arrow','XIII · Same delivery, different group and position'))
pair('06   /   Bess disappears from the hearing','Bess is the red-haired witness in the center. During her confrontation with Hush, the focus routine clears the cast after placing her. The clerk, courier and undertaker remain. Stage the witness after the group is set.',('block/witness','XIII · Bess testifies'),('block/bess','XIII · She asks who told Hush about the water'))
pair('07   /   The kitchen and the hill','Sable speaks in both shots. The kitchen explicitly keeps Venn, Pip and Dad. The hill keeps only Venn and Pip. Either bring Sable into view or establish that she is answering through the line. Off-screen speech by itself is not proof of a missing actor.',('visual/minutes-blue-Sable','XV · The last light'),('visual/morning-hill-Sable','XVI · The repair on the fifth step'))
(n/'Visual-continuity.html').write_text(out+'</html>')
stories=json.load(open('qa/scenes.json'))
names=dict(zip('VSPMCAGJY9K',['Venn','Sable','Pip','Morrow','Orrik','Vesper','Noll','Hush','Dad','Bess','Kit']))
r=(n/'Reader.html').read_text()
nav=[];sections=[]
for i,(title,scenes) in enumerate(stories.items(),1):
 nav.append(f'<a href="#ch{i}">{title}</a>')
 parts=[f'<section id="ch{i}"><h2>{title}</h2>']
 opts=json.load(open('qa/answers.json'))[i-1]
 for j,(k,v) in enumerate(scenes.items()):
  lead=['On the journey','After the fight','After the film','After the film','Without the quest','During the rescue','During the rescue','The morning shift','The morning shift'][j]
  label=opts[(j-2 if j<4 else j-5)%2] if j not in [0,1,4] else [k,'The decision',None,None,'The unchosen path'][j]
  parts.append(f'<article><small>{lead} &nbsp; / &nbsp; {k}</small><h3>{label}</h3>')
  for row in v.splitlines():parts.append('<p><b>'+names[row[0]]+'</b><span>'+html.escape(row[3:])+'</span></p>')
  parts.append('</article>')
 sections.append(''.join(parts)+'</section>')
r=r[:r.index('</summary>')+10]+''.join(nav)+r[r.index('</details>'):r.index('<section id=')]+''.join(sections)+r[r.index('</main>'):]
r=r.replace('The open morning','The things we keep').replace('Revised interactive scenes and optional conversations from all sixteen chapters. Includes alternate decisions and ending spoilers. Unchanged scenes and films are omitted.','Eight character threads. Each includes a scene on the journey, the personal quest victory, both film codas, variations during the rescue and two possible mornings. Only new or revised passages appear. Ending spoilers.')
(n/'Characters.html').write_text(r)
