from pathlib import Path
def change(path,*changes):
 p=Path(path);s=p.read_text()
 for x,y in changes:
  assert x in s,x
  s=s.replace(x,y,1)
 p.write_text(s)
change('index.html',('Chapters I–IV','Chapters I–VII'),('One through Four','One through Seven'),('2, 3 and 4','keys 2 through 7'),('<script src="voyage/chapter.js">','''<script src="crossing/rooms.js"></script>
<script src="crossing/quay.js"></script>
<script src="crossing/city.js"></script>
<script src="crossing/spire.js"></script>
<script src="crossing/games.js"></script>
<script src="crossing/view.js"></script>
<script src="voyage/chapter.js">'''))
change('game.js',
 ("'bough','sound','cantor'];","'bough','sound','cantor','quay','city','spire'];"),
 ("'The Long Rest'];","'The Long Rest','Lost Property','The Night Clerk','One Good Evening'];"),
 ("const voyage=()=>stage==='sound'?3:stage==='cantor'?4:0;","const voyage=()=>({sound:3,cantor:4,quay:5,city:6,spire:7})[stage]||0;"),
 ("4:'cantor'};","4:'cantor',5:'quay',6:'city',7:'spire'};"),
 ("4:storageKey+'.cantor'};", "4:storageKey+'.cantor',5:storageKey+'.quay',6:storageKey+'.city',7:storageKey+'.spire'};"),
 ("['warden','lacewing','choir']","['warden','lacewing','choir','breaker','inspector','regent']"),
 ("if(n===4){G.beginVoyage(growth,3);G.join(growth,4);flags.bowFirst=true}", """for(let i=3;i<n;i++){G.beginVoyage(growth,i);G.join(growth,i+1)}
   if(n>=4)flags.bowFirst=true;
   if(n>=5)flags.voice=true;
   if(n>=6)flags.owner=true;
   if(n>=7)flags.name=true;"""),
 ("if(stage==='cantor')ChoirArmor(im,'Field');","if(stage==='cantor')ChoirArmor(im,'Field');\n    if(voyage()>=5)SpindleArmor(im,'Field');"),
 ("Q:'Nessa'", "Q:'Nessa',G:'Noll',J:'Hush',K:'Kit',E:'Ivo',Y:'Dad',Z:'Mrs. Fenn',X:'The ledger'"),
 ("go(stage==='bough'?'sound':'cantor')","go(route[route.indexOf(stage)+1])"),
 ("const y=options.length>1?354:386;","const y=options.length>1?300:337;"),
 ("""const chapters=['','', 'Lantern Grove','Sounding Line','Long Rest'];
     center([2,3,4].map(n=>n+'   '+(slots[n]?'Resume '+chapters[Object.values(launches).indexOf(slots[n].stage)+2]:chapters[n])).join('     ·     '),452,sea,1);""","""const chapters=['','', 'Lantern Grove','Sounding Line','Long Rest','Lost Property','Night Clerk','One Good Evening'];
     for(let n=2;n<=7;n++){
       const at=slots[n]?Object.values(launches).indexOf(slots[n].stage)+2:n;
       const col=(n-2)%3,x=191+col*289,py=n<5?405:443;
       center(n+'   '+(slots[n]?'Resume '+at:'')+(slots[n]?'':' '+chapters[n]),py,slots[n]?gold:sea,1,x)
     }"""),
 ("c.drawImage(im.map,80,14,800,500);","c.drawImage(flag('broken')?im.afterMap:im.map,80,14,800,500);"),
 ("center('Sable’s first survey", "center(flag('broken')?'Pip’s route   ·   After the loss':'Sable’s first survey"),
 ("voyage()?' / 9 creatures'","voyage()>=5?' / 12 creatures':voyage()?' / 9 creatures'"),
 ("^Digit[234]$","^Digit[2-7]$"),("'Digit5','Equal'","'Digit5','Digit6','Digit7','Equal'"))
change('grove/scene.js',("'orrik','vesper'","'orrik','vesper','noll','hush'"),("['warden','choir']","['warden','choir','breaker','inspector','regent']"))
change('dialogue.js',("Vesper:'vesperP'","Vesper:'vesperP',Noll:'nollP',Hush:'hushP'"))
change('voyage/chapter.js',
 ("const story=chapter===3?SoundingLine:LongRest;","const story=chapter===3?SoundingLine:chapter===4?LongRest:Crossings[chapter];"),
 ("const view=VoyageView", "const view=(chapter>=5?CrossingView:VoyageView)"),
 ("const games=VoyageGames", "const games=(chapter>=5?CrossingGames:VoyageGames)"),
 ("chorus:'Choir Warden and Latchwing'", "chorus:'Choir Warden and Latchwing',trawl:'Glass Ray and Tinwhistle',winch:'Breakwater',watch:'Pallbear and Latchwing',clerk:'Toll Clerk',escort:'Toll Clerk and Latchwing',governor:'Crown Warden'"),
 ("if(b.finished)return chapter===3?'E for Chapter Four. R to revisit. X for the title.':'E to revisit. X for the title.';", """if(b.finished)return chapter<7?'E for Chapter '+(chapter+1)+'. R to revisit. X for the title.':'E to revisit Redpost. X for the title.';"""),
 ("(i===4?'Orrik':'Vesper')","(['Orrik','Vesper','Noll','Hush'][i-4])"),
 ("else if(k==='KeyR'||api.ok(k)){","""else if(api.ok(k)&&chapter===4)api.sail({voice:b.stay});
     else if(api.ok(k)&&chapter<7)api.sail(story.carry(b));
     else if(k==='KeyR'||api.ok(k)){"""),
 ("const intro=story.arrival(b,api);","const intro=story.arrival(b,api);"),
 ("if(!begin){checkpoint();fx('turn')}","if(story.solo?.(b))api.mark('broken');\n   if(!begin){checkpoint();fx('turn')}"),
 ("if(b.finished){view.finish", "if(b.finished){view.finish"))
change('voyage/views.js',("E   Revisit Skyglass         X   Title","E   Chapter Five      R   Revisit Skyglass      X   Title"))
change('tests/cantor.py',("self.tap();self.check(self.mode=='walk'","self.tap('r');self.check(self.mode=='walk'"))

