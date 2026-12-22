from pathlib import Path
def revise(path,edits):
 p=Path(path);s=p.read_text()
 for old,new in edits:
    assert old in s,old
    s=s.replace(old,new,1)
 p.write_text(s)
s=Path('game.js').read_text()
revise('game.js',[
 ("'end','bough'];","'end','bough','sound','cantor'];"),
 ("'The Lantern Grove'];","'The Lantern Grove','The Sounding Line','The Long Rest'];\nconst voyage=()=>stage==='sound'?3:stage==='cantor'?4:0;"),
 (s[s.index('// The title shortcut'):s.index('let settings=')],"""// Each starting chapter gets its own continuous journey, including later chapters.
const launches={2:'bough',3:'sound',4:'cantor'};
const quickKeys={2:storageKey+'.grove',3:storageKey+'.sound',4:storageKey+'.cantor'};
const slots={};
let inQuick=0;
for(const [n,key] of Object.entries(quickKeys)){
 const save=get(key);
 if(valid(save)&&route.indexOf(save.stage)>=route.indexOf(launches[n]))slots[n]=save
}
"""),
 ("if(flag('saw_warden'))known.push('warden');","for(const id of ['warden','lacewing','choir'])if(flag('saw_'+id))known.push(id);\n if(flag('saw_whistle')&&!known.includes('whistle'))known.push('whistle');"),
 ("if(inQuick){quick=next;put(quickKey,quick)}","if(inQuick){slots[inQuick]=next;put(quickKeys[inQuick],next)}"),
 (s[s.index('function shortcut'):s.index('function fresh')],"""function shortcut(n){
 inQuick=n;
 const saved=slots[n];
 if(saved){go(saved.stage,saved);return}
 const G=TrailGrowth;
 flags={joined:true,taken:false,quick:true};growth=G.restore();
 if(n>=3){
   G.beginChapter(growth);G.recruit(growth);
   flags.ferryNorth=false;
   if(n===4){G.beginVoyage(growth,3);G.join(growth,4);flags.bowFirst=true}
 }
 seed=crypto.getRandomValues(new Uint32Array(1))[0];tide={};elapsed=0;go(launches[n])
}
"""),
 ("inQuick=false;","inQuick=0;"),("inQuick=false;","inQuick=0;"),
 ("else if(stage==='end'){music.cue('end')}","""else if(voyage()){
    TrailGrowth.beginVoyage(growth,voyage());
    scene=Voyage(api,growth,seed,resume?.grove,voyage());
    scene.begin()
 }
 else if(stage==='end'){music.cue('end')}"""),
 ("encounter.grove=true;","encounter.grove=true;encounter.voyage=voyage();"),
 ("I:'Moss'","I:'Moss',C:'Orrik',A:'Vesper',L:'Linnet',D:'Teo',F:'Linn',U:'The Archive',H:'Hal'"),
 ("home:()=>go('title'),checkpoint:save,","""home:()=>go('title'),checkpoint:save,
  sail(data){Object.assign(flags,data);go(stage==='bough'?'sound':'cantor')},"""),
 ("'The Seventh Minute    ·    The Lantern Grove'","'The road from Larkwell'"),
 ("rule(149,177,76);rule(735,177,76)","rule(218,177,87);rule(655,177,87)"),
 (s[s.index('   const shortcutName='):s.index('   options.forEach')],"""   if(!overlay){
     const chapters=['','', 'Lantern Grove','Sounding Line','Long Rest'];
     center([2,3,4].map(n=>n+'   '+(slots[n]?'Resume '+chapters[Object.values(launches).indexOf(slots[n].stage)+2]:chapters[n])).join('     ·     '),452,sea,1);
   }
"""),
 ("if(overlay&&stage==='bough')","if(overlay&&(stage==='bough'||voyage()))"),
 ("(stage==='bough'?' / 7 creatures':' / 6 creatures')","(voyage()?' / 9 creatures':stage==='bough'?' / 7 creatures':' / 6 creatures')"),
 ("(inQuick?quick:memory)?.stage||null,quick:inQuick","(inQuick?slots[inQuick]:memory)?.stage||null,quick:!!inQuick,slot:inQuick||1"),
 ("y=scene?.interior?.()?","y=voyage()?70:scene?.interior?.()?"),
 ("if(k==='Digit2'){shortcut();return}","if(/^Digit[234]$/.test(k)){shortcut(Number(k.at(-1)));return}"),
 ("if(stage==='bough')scene.ambient(dt);","if(stage==='bough'||voyage())scene.ambient(dt);")
])
revise('index.html',[
 ('STILLWORLD · The Seventh Minute |','STILLWORLD · Chapters I–IV |'),
 ('aria-label="STILLWORLD, The Seventh Minute"','aria-label="STILLWORLD, Chapters One through Four"'),
 ('In Chapter Two use','After recruiting Morrow use'),
 ('Use 2 on the title screen to jump to Chapter Two.', 'At the title, 2, 3 and 4 open a separate journey from each chapter.'),
 ('<script src="game.js">',''.join('<script src="voyage/'+name+'.js"></script>\n' for name in ['places','line','games','views','chapter'])+'<script src="game.js">')
])
revise('dialogue.js',[("isV=q.speaker==='Venn'||morrow","guest=({Orrik:'orrikP',Vesper:'vesperP'})[q.speaker],isV=q.speaker==='Venn'||morrow||!!guest"),("sz=278,im=morrow?","sz=278,im=guest?a[guest]:morrow?")])
revise('grove/chapter.js',[
 ("E to revisit Underbough. X for the title.","E for Chapter Three. R to revisit. X for the title."),
 ("if(api.ok(k)){book.finished=false;loadRoom('square',746,759)}","if(api.ok(k))api.sail({ferryNorth:!!book.north,boots:!!book.boots,picnic:!!book.picnic});\n     if(k==='KeyR'){book.finished=false;loadRoom('square',746,759)}")
])
revise('tests/lantern.py',[("self.tap()\n        self.check(self.mode=='walk' and self.d['room']=='square','Cannot revisit')","self.tap('r')\n        self.check(self.mode=='walk' and self.d['room']=='square','Cannot revisit')")])
revise('grove/scene.js',[("E   Return to Underbough        X   Title screen","E   Chapter Three      R   Revisit Underbough      X   Title")])

