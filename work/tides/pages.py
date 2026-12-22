from pathlib import Path
import zipfile,json,hashlib,shutil
base=Path('../../outputs')
site=Path('public')
assets=site/'stillworld'
src=base/'stillworld'
old=zipfile.ZipFile(base/'STILLWORLD-site-04.zip')
player='STILLWORLD-First-Light.html'
binary='STILLWORLD-First-Light.zip'
d=json.load(open('delivery.json'))[binary]
page=old.read('stillworld/'+player).decode()
page=page.replace('39430922',str(d['bytes'])).replace('f6e5b897dbbe8d3ecdc32090da1c6bb91c34e4e8f87456ada4abbca431c6232e',d['sha256']).replace(binary,binary+'?v='+d['sha256'][:12])
assert d['sha256'] in page
(site/player).write_text(page)
shutil.copyfile(binary,site/binary)
html=(base/'index.html').read_text().replace('stillworld/cover.webp','stillworld/harbor.webp').replace('site.js','crossing.js').replace('site.css','crossing.css')
html=html.replace('href="'+binary+'"','href="'+binary+'?v='+d['sha256'][:12]+'"').replace('href="'+player+'"','href="'+player+'?v=5"')
html=html.replace('H opens Pause.', 'Press 0 to talk to your companions while exploring. H opens Pause.').replace('Use Y for','Skip a cinematic with X. Use Y for')
html=html.replace('class="btn trailer"','class="btn" data-clip="light"').replace('class="clips">','class="clips"><button class="trailer"><span><img loading="lazy" src="stillworld/print-key.webp" alt=""><svg><use href="#play"/></svg></span>Original trailer</button>')
html=html.replace('href="#features">Features','href="#features">Features').replace('<a href="#gallery">Gallery','<a href="#prints">Art</a><a href="#gallery">Posters')
html=html.replace('class="down" href="#features"','class="down" href="#war"')
def plate(pic,alt,sub,heading,text,flip=False):
 return f'''<section class="spread {'flip' if flip else ''}" id="{pic}"><button class="plate" data-print="{pic}" aria-label="Open illustration"><img loading="lazy" src="stillworld/{pic}.webp" alt="{alt}"></button><div class="legend"><span>{sub}</span><h2>{heading}</h2><p>{text}</p></div></section>'''
war=plate('war-engine','The engineers and the glowing heart of the Preservation Machine','Prologue &nbsp; / &nbsp; The War of Severance','“Keep them safe.”','Beneath the Spindle, engineers built a machine to hold whole streets still until the shelling stopped. They gave it a voice and called it the Archive. The war ended. Nobody told the machine.')
war=war.replace('id="war-engine"','id="war"')
flight=plate('ascent','Pip and Sable on the walking post office as it takes flight','Travel &nbsp; / &nbsp; Chapter IX','The house grows wings.','Call the landship on an open road. Read mail in the crew quarters, fit a beacon and head below for supper. When its wings unfold, the home you built together comes with you.',True)
battle=plate('giant','Venn and Sable rush the mechanical bell keeper on the bridge','Combat &nbsp; / &nbsp; Active time','Strike on the same beat.','A patrol gives chase. Make contact and the bell cracks. Let Sable expose the weak point, then bring her into Venn’s Northbound attack. Break a machine’s fittings to change the fight.')
art=[
 ('harbor','The first delivery'),('giant','Bell Bridge'),('ascent','When the road runs out'),('oldroad','The road to Larkwell'),
 ('print-key','Seven letters'),('print-Six','The broken bell'),('print-Party','Eight travelers'),('print-Wings','Sable and Pip'),('print-Hush','The night clerk'),('print-Last-Train','Platform Seven'),('war-frontline','The War of Severance'),('war-engine','The Preservation Machine'),('war-allclear','The all clear')]
prints='<section class="panel" id="prints"><div class="eyebrow">Illustrations</div><h2>From the mailbag</h2><div class="sheets">'+''.join(f'<button data-print="{pic}" class="{"wide" if "print-" not in pic else "square"}"><img src="stillworld/{pic}.webp" alt="{caption}" loading="lazy"><span>{caption}</span></button>' for pic,caption in art)+'</div></section>'
def folio(pic,alt,sub,heading,body,reverse=False):
 return f'''<section class="folio {'reverse' if reverse else ''}"><button class="leaf" data-print="{pic}"><img alt="{alt}" loading="lazy" src="stillworld/{pic}.webp"></button><div><div class="eyebrow">{sub}</div><h2>{heading}</h2>{body}</div></section>'''
town=folio('print-Hush','Hush holds a sealed letter beneath the clock','The return journey','Who made it home?',"""<p>A strand of blue thread. A sack of sour oranges. A name on a missing persons board. Match the replies in the shelter register and repair a street lamp to guide a family home.</p><p>Look for a waybill off the main path. Find the family it belongs to and you can help turn a quiet corner into a net loft, a kite stand or a communal oven. Revisit the street to hear what happened next.</p>""")
below=folio('print-Last-Train','Pip and Venn run ahead of the train','The Underworld &nbsp; / &nbsp; Chapter XII','Seven tickets.<br>Eight coats.',"""<p>At Platform Seven, Pip counts the coats twice. Ring the bell for the last train and follow the tracks beneath the islands.</p><p>The postal lifts reach ten optional locations. Trace the nursery register, listen in the Singing Caves and challenge the Hollow King. Who should get to read the names you find?</p>""",True)
details=[
 ('The living landscape','Watch the wheat bend around the mill and birds lift out of the orchard. Look for smoke above the rooftops, moving water between the pilings and the cold glints that follow the Machine’s reach.'),
 ('The way home','Read the current objective on the field. Follow the blinking marker on the minimap, open the local chart with Y or switch to the world with Tab. J opens the journal.'),
 ('A crew of your own','Press 0 on the road, in a lodging or on the ship for a short exchange. The answers follow the chapter and the companions who are actually there. Meet the crew in their quarters and read the mail they leave behind.'),
 ('Timing and tactics','Choose Wait or Active timing. Study the bestiary, switch between ready allies, redirect an attack or brace for a counter. Break fittings to interrupt a guardian. Watch for exposed parts as its armor comes apart.'),
 ('What you leave behind','Find waybills in ten town districts. Open back routes, bring separated families together and help rebuild their streets. The morning album remembers the work you finished.'),
 ('Voices and music','The voiced cinematics can be skipped with X. On foot, listen for wood, grass, dirt, stone and water. Bells carry across streets, workshops rumble and the travel melody changes as the landship takes flight.'),
 ('After the final battle','Walk the morning route, revisit friends and see the ending album again. Start New Game + in a separate slot to bring hard-earned upgrades into another journey.')]
guide='<section class="panel fieldnotes"><div class="eyebrow">Field notes</div><h2>Beyond the main road</h2>'+''.join('<details><summary>'+h+'</summary><p>'+b+'</p></details>' for h,b in details)+'</section>'
for anchor,extra in [('<section id="features"',war),('<section class="reels',flight),('<section id="travelers"',battle),('<section id="gallery"',town+guide+below+prints)]:
 assert anchor in html
 html=html.replace(anchor,extra+anchor)
(site/'index.html').write_text(html)
js=(src/'site.js').read_text().replace("['road','The western road", "['postroad','The western road").replace("[['street-door'","[['netloft','A repaired route in Lantern Reach'],['street-door'").replace("[['quests'","[['talk','On the post road'],['quests'")
for key in ['rail','vault','sky','summon','starIron','engine']:
 js=js.replace("['"+key+"',","['play-"+key+"',")
js+=f"\nconst plates={json.dumps(art)};\n"+Path('movement.js').read_text()
(assets/'crossing.js').write_text(js)
(assets/'crossing.css').write_text((src/'site.css').read_text()+'\n'+Path('layout.css').read_text())
