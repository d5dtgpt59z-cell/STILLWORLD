exec(open('../../work/eight/battle/wire.py').read().split("rewrite('combat/battle.js'")[0])
q=Path('combat/battle.js')
s=q.read_text()
start=s.index(" const tricks={nib:")
end=s.index(' if(s.pets.length)',start)
s=s[:start]+""" const roster=bonuses.pets||[bonuses.pet];
 s.pets=count<3?roster.map(companion).filter(Boolean):[];
"""+s[end:]
helper="""// Shared with the companion book and the calling panel. Keep values,
 // names and targets identical in the preview and at resolution.
const tricks={nib:'fetch',purl:'rescue',loft:'pounce',sprig:'haste',cinder:'blaze',dew:'ward'};
function companion(entry){
 if(!entry||![1,2,3].includes(entry.rank)||!Object.hasOwn(tricks,entry.id)||tricks[entry.id]!==entry.trick)return null;
 const {id,rank,trick,evolved=false}=entry;
 if(typeof evolved!=='boolean'||evolved&&rank!==3)return null;
 const scale=evolved?2:1;
 const amount={
   fetch:rank*scale,rescue:(20+rank*10)*scale,pounce:(15+rank*15)*scale,
   haste:Math.min(100,(20+rank*15)*scale),blaze:(13+rank*13)*scale,ward:(15+rank*15)*scale
 }[trick];
 const name=entry.name||id[0].toUpperCase()+id.slice(1),art=entry.art||id+(evolved?'Evo':'');
 const label=trick[0].toUpperCase()+trick.slice(1);
 const effect={
   fetch:'Add '+amount+(amount===1?' tonic.':' tonics.'),
   rescue:'Heal standing allies by '+amount+'% of max HP.',
   pounce:amount+' damage to one foe.'+(evolved?' Expose for two hits.':''),
   haste:'Add '+amount+'% to charging time gauges.',
   blaze:amount+' fire damage to every foe.',
   ward:'Shield each ally for '+amount+' HP.'
 }[trick];
 return {id,name,art,trick,rank,evolved,label,effect,amount}
}
"""
s=s.replace('function create(mode=',helper.replace('\n // names','\n// names')+'function create(mode=')
s=s.replace('create.rules={','create.companion=companion;\ncreate.rules={')
q.write_text(s)
rewrite('combat/battle.js',[],[
 ("if(s.result||s.action||summonBlock(index)||!enemies[foe]?.hp)return false;", "if(!Number.isInteger(index)||!Number.isInteger(foe)||s.result||s.action||summonBlock(index)||!enemies[foe]?.hp)return false;"),
 ("const defense={counter:!!target?.counter,", "const defense={ward:target?.ward||0,counter:!!target?.counter,")])
rewrite('combat/hud.js',[],[
 ("-(hero?.ward||0)", "-(defense?.ward||0)"),
 ("icon(badge,579,y+5);","icon(badge,p.ward?548:579,y+5);"),
 ("words('Free   ·   Once per battle',919,y,aqua,1,'right')", "words(f.summon.blocked||'Free   ·   Once per battle',919,y,f.summon.blocked?red:aqua,1,'right')"),
 ("const rank=pet.evolved?'Evolved':'Rank '+pet.rank;", "const rank=pet.evolved?'Evolved':'Bond '+pet.rank+' / 3';"),
 ("const detail=blocked||(pet.trick", "const detail=(pet.trick")])
rewrite('tests/postmaster.cjs',[],[
 ("const now=cast(fight),n=(evolved?2:1)*[rank,20+rank*10,15+rank*15,20+rank*15,13+rank*13,15+rank*15][j];", """const now=cast(fight),m=evolved?2:1,n=[rank*m,(20+rank*10)*m,(15+rank*15)*m,
    Math.min(100,(20+rank*15)*m),(13+rank*13)*m,(15+rank*15)*m][j];
  assert.equal(BellBattle.companion(now.pet).amount,n);"""),
 ("// Empty and partial legacy", """for(const broken of [null,{}, {id:'loft',trick:'pounce',rank:0},
  {id:'nib',trick:'ward',rank:3},{id:'nib',trick:'fetch',rank:2,evolved:true}])assert.equal(BellBattle.companion(broken),null);
// Empty and partial legacy""")])
