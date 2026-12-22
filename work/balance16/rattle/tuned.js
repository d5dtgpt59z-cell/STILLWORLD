/* STILLWORLD • ATB rules. No drawing, audio, browser clock, random rolls or input.
   Actor numbers are the hero slot, -1 for an enemy -2 for a phase break, -3 for a summon.
   When a target is an enemy, foe is its slot and target is -1 on the damage event. */
(function(root){
'use strict';
const HZ=120, TONIC=105;
const party=[
  ['Venn',230,5.65,58,1,'counter','Counter','Rush'],
  ['Sable',175,6.10,43,.82,'map','Survey','North Star'],
  ['Pip',152,4.90,36,.47,'redirect','Redirect','Express'],
  ['Morrow',201,5.85,48,.47,'split','Split','Briar'],
  ['Orrik',216,6.35,51,.47,'build','Construct','Ratchet'],
  ['Vesper',164,5.35,42,.47,'tune','Attune','Pluck'],
  ['Noll',186,5.35,48,.47,'salvage','Refit','Button Toss'],
  ['Hush',197,5.8,46,.47,'mimic','Mimic','Gloved Hand']
];
const moves={
  stamp:['Postmark',63,5.1],letters:['Dead Letters',37,5.35],
  surge:['Tidal Charge',76,4.60],spume:['Spray',29,4.90],
  punch:['Ticket Punch',63,4.31],audit:['Roll Call',28,4.64],
  halt:['Stop Work',81,5.52],edict:['Decree',39,5.15],
  fist:['Stone Fist',64,3.75],crush:['Hammerfall',92,4.55],toll:['Last Toll',38,4.35],
  coals:['Hot Coals',72,5.2],shift:['Shift Change',0,4.25],shriek:['Shriek',33,4.85],
  curtain:['Curtain Call',47,3.55],march:['Procession',82,4.25],
  refract:['Refraction',32,3.45],glare:['Red Glare',56,3.25],
  borrow:['Borrowed Time',69,4.2],night:['Nightfall',36,4.85],snuff:['Snuff',96,4.6],
  turn:['Turnkey',0,3.9],needle:['Needle Dive',44,3.95],
  refrain:['Refrain',24,4.85],peal:['Peal',73,5.15]
};
const foes={
  postmaster:{name:'The Postmaster',hp:1170,initial:.14,pattern:[
    ['stamp',0],['letters',-1],['stamp',1],['stamp',0],['letters',-1],['stamp',1]]},
  breaker:{name:'Breakwater',hp:1340,initial:.13,pattern:[
    ['surge',1],['spume',-1],['surge',2],['surge',0],['spume',-1],['surge',1]]},
  inspector:{name:'Toll Clerk',hp:1430,initial:.15,pattern:[
    ['punch',0],['audit',-1],['punch',2],['audit',-1],['punch',1]]},
  regent:{name:'Crown Warden',hp:1820,initial:.09,pattern:[
    ['halt',1],['edict',-1],['halt',0],['halt',2],['edict',-1],['halt',1],['edict',-1],['halt',2]]},
  keeper:{name:'Bell Keeper',hp:1340,initial:.06,pattern:[
    ['fist',0],['crush',1],['toll',-1],['fist',2],['crush',0],['toll',-1],
    ['crush',2],['fist',1],['toll',-1],['crush',0],['crush',1],['toll',-1]]},
  warden:{name:'Lamp Warden',hp:1560,initial:.08,pattern:[
    ['borrow',1],['night',-1],['snuff',2],['borrow',0],['night',-1],['snuff',1],
    ['borrow',2],['night',-1],['snuff',0]]},
  lacewing:{name:'Latchwing',hp:300,initial:.23,pattern:[
    ['turn',0],['needle',2],['turn',1],['needle',0],['turn',2],['needle',1]]},
  choir:{name:'Choir Warden',hp:1130,initial:.07,pattern:[
    ['borrow',1],['refrain',-1],['peal',0],['refrain',-1],['borrow',2],['peal',1]]},
  parasol:{name:'Veilcap',hp:298,initial:.09,pattern:[['curtain',0],['curtain',1],['curtain',2]]},
  coffin:{name:'Pallbear',hp:358,initial:.08,pattern:[['march',0],['march',2],['march',1]]},
  ray:{name:'Glass Ray',hp:309,initial:.17,pattern:[['refract',-1],['glare',1],['glare',2]]},
  slag:{name:'Slagback',hp:490,initial:.03,pattern:[['coals',0]]},
  whistle:{name:'Tinwhistle',hp:135,initial:.29,pattern:[['shift',-1],['shriek',1],['shift',-1],['shriek',2]]}
};
const rooms={bridge:['keeper'],mine:['slag','whistle'],parasol:['parasol'],coffin:['coffin'],ray:['ray'],
  grove:['parasol','coffin'],warden:['warden'],
  latch:['lacewing'],tidebell:['ray','lacewing'],echo:['whistle','lacewing'],chorus:['choir','lacewing'],
  trawl:['ray','whistle'],winch:['breaker'],watch:['coffin','lacewing'],clerk:['inspector'],
  escort:['inspector','lacewing'],governor:['regent'],postmaster:['postmaster']};
// After the loss. One definition drives the forecast, guide and results.
// The last mechanism opens in thirds. All other guardians change at half HP.
const guardians={
 leviathan:{name:'Leviathan',hp:1890,arena:'saltmead',place:'Saltmead',tint:'#6ce6ff',
   pattern:[['tug',0],['breakers',-1],['tug',2],['tug',1],['breakers',-1],['tug',0]],
   phases:['The tide turns'],tip:'Guard Undertow to keep your time and expose Leviathan.',
   note:'The red line around its throat is the station bell rope. I can still hear the bell under the water.',
   placeWin:'The rope comes loose.',resume:'Back to Saltmead.',
   loss:'Guard Undertow to save your time.\nPip can turn it back with Redirect.',
   win:['You can stop pulling now, Pip.','I could see the old street under it.','I’ll get the knots out on the train.']},
 briar:{name:'Briar King',hp:1980,arena:'rootBridge',place:'The crossing',tint:'#acff93',
   pattern:[['sap',1],['seeds',-1],['sap',0],['seeds',-1],['sap',2]],
   phases:['The antlers bloom'],tip:'Guard Sap Draw. A clean hit restores the Briar King’s HP.',
   note:'Each antler carries a little lamp. Morrow knows which window every one came from.',
   placeWin:'A path opens in the roots.',resume:'Back to the crossing.',
   loss:'Guard Sap Draw to stop the healing.\nRedirect works too.',
   win:['There’s somebody on the other side.','Look. Two sets of footprints.','Are those lamps heavy?','Easy, old friend. Mind the little ones.']},
 diver:{name:'The Diver',hp:2140,arena:'soundingGallery',place:'Sounding gallery',tint:'#59f0dd',
   pattern:[['auger',0],['vent',-1],['auger',2],['vent',-1],['auger',1],['vent',-1]],
   phases:['The pump restarts'],tip:'Guard Steam Vent. The next three hits catch the Diver with its visor up.',
   note:'The needle climbs as the helmet fills. When the steam clears there is a second or two of air.',
   placeWin:'The gauge settles.',resume:'Back to the gallery.',
   loss:'Guard the steam. Save your strongest\nattacks for the open visor.',
   win:['We can hear each other again.','I can read the gauge from here.','My hat’s full of water.','Give that moss a minute.','The pipe’s clear. Listen.','It’s the same note on both sides.']},
 conductor:{name:'The Conductor',hp:2210,arena:'sidingLate',place:'The siding',tint:'#ffb165',
   pattern:[['express',0],['steam',-1],['express',2],['express',1],['steam',-1],['express',0]],
   phases:['The whistle blows'],tip:'Guard Express to stop the Conductor getting a head start.',
   note:'He turns the lamp green just before he moves. Noll says that used to be somebody else’s job.',
   placeWin:'The wheels slow to a stop.',resume:'Back to the siding.',
   loss:'An unguarded Express gives the train\na head start. Guard or turn it back.',
   win:['Can we get the doors open?','We’re still on the right line.','I think we missed our stop.','A fine place to put down roots.','I’d like a look at that brake.','That whistle’s a little sharp.','I’ve still got everybody’s tickets.']},
 bailiff:{name:'The Bailiff',hp:2280,arena:'scalesLate',place:'The scales',tint:'#f6a3ff',
   pattern:[['weigh',0],['appeal',-1],['weigh',0],['weigh',0],['appeal',-1]],
   phases:['The scales tip'],tip:'Judgment weighs the healthiest traveler. Guard to tip the scales for three hits.',
   note:'A request to stay and a request to leave weigh exactly the same. I tried it twice.',
   placeWin:'The scales balance.',resume:'Return to the petitions.',
   loss:'Judgment picks the traveler with the\nmost HP. Guard with the named target.',
   win:['All these names.','Can I borrow that pen?','I’ll sort them by street.','I know this hand.','Very fine work on those scales.','Even the feathers are numbered.','I’ll take the heavy end.','Hush sets the papers in order.']},
 sentinel:{name:'Door Sentinel',hp:2440,arena:'gateLate',place:'The threshold',tint:'#a7caff',
   pattern:[['deadbolt',0],['keyring',-1],['deadbolt',2],['deadbolt',1],['keyring',-1],['deadbolt',0]],
   phases:['The lock gives way'],tip:'Guard Deadbolt or turn it back. Either opens the lock for three hits.',
   note:'There are hundreds of keys on that ring, and a single thumb latch on the inside.',
   placeWin:'The door swings inward.',resume:'Return to the threshold.',
   loss:'Guard or turn back Deadbolt to open\nthe lock. Strike while it’s exposed.',
   win:['I can hear them on the stairs.','There’s a hinge on this side too.','No need to knock, then.','Let me prop that open.','The latch is warm.','Hear that? Footsteps.','Nobody gets locked in again.','Hush holds the door.']},
 archive:{name:'The Archive',hp:3060,arena:'measure',place:'The measure',tint:'#ffda8e',
   pattern:[['shelter',0],['roll',-1],['shelter',1],['shelter',2],['roll',-1]],
   phases:['The pages turn','The last minute'],tip:'Guard Shelter to expose the clock. It changes its rhythm twice.',
   note:'Every window has a light in it. From here I can make out a kitchen table and a pair of boots.',
   placeWin:'The last window opens.',resume:'Back to the stairs.',
   loss:'Guard the chimes. In the last minute,\nturn back Recall to open the clock.',
   win:['I’ll take the stairs.','I can see the road all the way home.','I can hear somebody coming.','There’s a draft under the door.','It’ll turn on its own now.','Listen to the space between the notes.','I’ll count them as they come through.','Hush steps aside.']}
};
const guardianMoves={
 tug:['Undertow',95,5.0,'Guard to save your gauge and expose Leviathan for two hits. An unguarded pull drains 35% of a partial gauge.'],
 breakers:['Whitecaps',36,5.6,'The crest reaches everyone. Guard the wave. Pip can only redirect the single pull that follows.'],
 sap:['Sap Draw',94,4.95,'An unguarded strike gives the stag 36 HP. Guard to stop the drain or use Redirect to send the blow back.'],
 seeds:['Seedfall',35,5.44,'The branches shake over everyone. Guard the falling seeds, then watch for Sap Draw.'],
 auger:['Deep Drill',114,5.24,'The drill aims at one traveler. Counter, Redirect or Guard before the bell of the helmet tips forward.'],
 vent:['Steam Vent',42,5.58,'Guard the steam. The Diver has to raise its visor afterward. Your next three hits do 50% more damage.'],
 express:['Express',92,5.18,'A clean hit fills 30% of the Conductor’s next gauge. Guard the named traveler to bring the train to a halt.'],
 steam:['Cinders',40,5.68,'Steam scatters hot cinders over the party. Guard to soften the hit. Express comes next.'],
 weigh:['Judgment',126,5.12,'The Bailiff chooses the traveler with the most HP when the scales move. Guard with that traveler to expose it for three hits.'],
 appeal:['Paper Rain',44,5.42,'A shower of petitions hits everyone. Guard, then read the next name on the scales.'],
 deadbolt:['Deadbolt',120,5.15,'Guard, Counter, Split or Redirect the key. The open lock exposes the Sentinel for three hits.'],
 keyring:['Key Ring',45,5.16,'The ring swings across the party. Guard to soften its blow. The key comes down on one traveler next.'],
 shelter:['Shelter',136,5.22,'Guard to expose the clock for two hits. This strike drains 35% of a partial time gauge if it lands cleanly.'],
 roll:['Chimes',50,5.35,'Guard the chimes. The clock exposes itself for two hits as the sound dies away. The final minute brings more frequent chimes.'],
 recall:['Recall',150,5.2,'In the last two phases, turn back Recall or guard the named target. The next three blows strike the open clock.']
};
const partyHits=new Set(['breakers','seeds','vent','steam','appeal','keyring','roll','refract','toll','night','refrain','spume','audit','edict','letters']);
for(const [key,[name,power,delay]] of Object.entries(guardianMoves))moves[key]=[name,power,delay];
for(const [id,{name,hp,pattern}] of Object.entries(guardians)){
  rooms[id]=[id];foes[id]={name,hp,pattern,initial:.17};
  if(id==='archive')foes[id].pattern=[...pattern,['recall',0]]
}
function phasePower(id,phase){return guardians[id]?[0,1,1.14,1.24][phase]:phase===2?1.22:1}
const lengths={attack:.9,counter:.78,map:1.05,redirect:.91,split:1.04,guard:.66,tonic:.96,build:1.13,tune:1.14,salvage:1.12,mimic:1.16};
const boosted=(base,mark)=>Math.round(base*(mark?1.5:1));
const living=p=>p.hp>0;
const remaining=e=>living(e)?(1-e.time)*e.intent.delay:Infinity;
// Shared with the companion book and the calling panel. Keep values,
// names and targets identical in the preview and at resolution.
const tricks={nib:'fetch',purl:'rescue',loft:'pounce',sprig:'haste',cinder:'blaze',dew:'ward'};
function companion(entry){
 if(!entry||![1,2,3].includes(entry.rank)||!Object.hasOwn(tricks,entry.id))return null;
 const {id,rank,trick=tricks[id],evolved=false}=entry;
 if(trick!==tricks[id]||typeof evolved!=='boolean'||evolved&&rank!==3)return null;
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
   blaze:amount+' fire damage to all.'+(evolved?' Drain 25% Time.':''),
   ward:'Shield each ally for '+amount+' HP.'
 }[trick];
 return {id,name,art,trick,rank,evolved,label,effect,amount}
}
function create(mode='wait',notify=()=>{},id='bridge',bonuses=[]){
 if(!Object.hasOwn(rooms,id)||!['wait','active'].includes(mode))throw Error('Invalid encounter or timing');
 // Opening gauge belongs to the slot. All skills, animations and equipment
 // belong to the traveler in it. Replacing Venn still gives a first turn.
 // Only an explicit field assignment reduces the team. Old equipment
 // lists may have fewer than three entries and still represent a full party.
 const count=[1,2].includes(bonuses.fieldSize)?bonuses.fieldSize:3;
 const chapter=Number.isInteger(bonuses.chapter)&&bonuses.chapter>=1&&bonuses.chapter<=16?bonuses.chapter:1;
 // Direct attacks improve with XP and equipment. Fixed skill values
 // also grow as the travelers return. Pip already scales with the
 // forecast damage of the reflected attack.
 const returnSteps=Math.max(0,chapter-8);
 const tonicHP=TONIC+5*Math.max(0,chapter-3);
 const prepared=bonuses.prepared===true;
 const team=Array.from({length:count},(_,i)=>{
   const hero=bonuses[i]?.hero??i;
   const [name,max,speed,strength,,skill,label,title]=party[hero];
   return {i,hero,name,id:name.toLowerCase(),hp:max,max,speed,strength,time:Math.min(1,party[i][4]+(prepared ? .25 : 0)),skill,label,title,guard:false,counter:false}
 });
 for(const p of team){
   const b=bonuses[p.i]||{};
   p.hp=p.max+=b.hp||0;p.strength+=b.power||0;p.speed/=1+(b.haste||0)/100;
   p.guardStart=(36+(b.guard||0))/100;
   p.link=b.link&&team[b.link.with]?{...b.link}:null
 }
 const slots=party.map((_,j)=>team.findIndex(p=>p.hero===j));
 const [venn,sable,pip,morrow,orrik,vesper,noll,hush]=slots;
 const salvage=4*returnSteps+(bonuses[noll]?.salvage||0),imitation=4*returnSteps+(bonuses[hush]?.mimic||0);
 const boltPower=42+7*returnSteps+(bonuses[orrik]?.build||0),tonePower=30+6*returnSteps+(bonuses[vesper]?.tune||0);
 const counterBonus=4*returnSteps+(bonuses[venn]?.counter||0),post=bonuses[pip]?.post||0;
 const survey=2*returnSteps+(bonuses[sable]?.survey||23),marks=bonuses[sable]?.marks||3;
 const splitPower=83+4*returnSteps+(bonuses[morrow]?.split||0);
 // Only the three standalone roaming encounters grow with the journey.
 // The same species in scripted pairs keep the room-specific tuning.
 const wild=['parasol','ray','coffin'].includes(id);
 const road=wild ? (chapter-1)*[0,0,.4,1][count] : 0;
 const enemies=rooms[id].map((kind,i)=>{
   const {name,initial}=foes[kind];
   const hp=id==='tidebell'&&kind==='ray'?610:
     id==='parasol'&&count===1?foes[kind].hp/2:
     Math.round(foes[kind].hp*(1+.053*road));
   return {i,id:kind,name,hp,max:hp,time:initial+.014*road,turn:0,phase:1,mark:0,intent:null};
 });
 // A prepared party may open with two full gauges. Maintain slot order
 // so cycling, free summons and the next command see the same queue.
 const ready=team.filter(p=>p.time===1).map(p=>p.i);
 const s={id,mode,team,chapter,prepared,tonicHP,enemies,boss:enemies[0],ready,actor:ready[0],tonics:4+(bonuses[0]?.stock||0),redirect:false,action:null,
   imprint:{name:'Tap',damage:36,area:false},split:false,splitPower,morrow,orrik,bolts:0,boltPower,tonePower,
   started:false,result:null,elapsed:0,commands:0,counters:0,relays:0,best:0,ending:0,freeze:0};
 let fraction=0,steps=0;
 const emit=(event,data={})=>notify(event,data,s);
 // A summon is a free action. It enters the same fixed-step timeline as
 // every strike, without clearing a ready gauge or a selected defense.
 const roster=bonuses.pets||[bonuses.pet];
 const field=count<3||bonuses.fieldSize===3&&Array.isArray(bonuses.pets);
 s.pets=field?roster.map(companion).filter(Boolean):[];
 if(s.pets.length)s.pet={...(s.pets.find(p=>p.id===bonuses.pet?.id)||s.pets[0]),used:false};
 function summonBlock(index){
   const pet=s.pets[index];
   if(!pet)return 'No companion here.';
   if(s.pet.used)return 'Already summoned.';
   if(pet.trick==='rescue'&&!team.some(p=>living(p)&&p.hp<p.max))return 'No one needs healing.';
   if(pet.trick==='haste'&&!team.some(p=>living(p)&&p.time<1))return 'All gauges are ready.';
   return ''
 }
 function summon(index,foe=enemies.find(living)?.i){
   if(!Number.isInteger(index)||!Number.isInteger(foe)||s.result||s.action||summonBlock(index)||!enemies[foe]?.hp)return false;
   const caller=s.actor>=0?s.actor:team.find(living).i;
   if(s.actor>=0&&s.ready[0]!==s.actor)s.ready=[s.actor,...s.ready.filter(i=>i!==s.actor)];
   const pet=s.pet={...s.pets[index],used:true,foe,caller};
   s.started=true;s.actor=-1;
   s.action={actor:-3,caller,key:'summon',title:pet.name+'   ·   '+pet.label,pet,foe,
     target:caller,age:0,impact:1.12,duration:2.08,hit:false};
   emit('begin',s.action);return true
 }
 function perform(a){
   const {trick,amount,evolved}=a.pet;
   if(trick==='fetch'){
     s.tonics+=amount;
     emit('status',{target:a.caller,label:'+'+amount+(amount===1?' tonic':' tonics')})
   }else if(trick==='pounce'||trick==='blaze'){
     for(const e of enemies)if(e.hp&&(trick==='blaze'||e.i===a.foe)){
       harmEnemy(e,amount,a.caller,true);
       if(trick==='pounce'&&evolved)expose(e,2)
     }
     if(trick==='blaze'&&evolved)slowAll(.25);
     s.freeze=.071
   }else for(const p of team)if(p.hp){
     if(trick==='rescue')repair(p,Math.round(p.max*amount/100));
     if(trick==='ward'){
       p.ward=amount;
       emit('status',{target:p.i,label:'Ward +'+amount})
     }
     if(trick==='haste'&&p.time<1){
       p.time=Math.min(1,p.time+amount/100);
       if(p.time===1)s.ready.push(p.i);
       emit('status',{target:p.i,label:p.time===1?'Ready':'Haste'})
     }
   }
 }
 function plan(e,keepWarning=false){
   let pattern=foes[e.id].pattern;
   if(e.id==='archive'){
     pattern=e.phase===1?guardians.archive.pattern:e.phase===2?
       [['recall',1],['shelter',0],['roll',-1],['recall',2]]:
       [['recall',2],['roll',-1],['recall',0],['roll',-1],['recall',1],['roll',-1]]
   }
   let [key,index]=pattern[e.turn%pattern.length];
   if(key==='weigh')index=team.reduce((best,p)=>p.hp>best.hp?p:best).i;
   const partner=enemies[1-e.i];
   if(!partner?.hp){
     if(key==='shift'){key='shriek';index=e.turn%3}
     if(key==='turn'){key='needle';index=e.turn%3}
   }
   const [name,power,period]=moves[key],area=partyHits.has(key),support=key==='shift'||key==='turn';
   const target=area||support?-1:team.map((_,n)=>(index+n)%count).find(i=>living(team[i]));
   e.intent={foe:e.i,key,name,target,area,support,ally:support?partner.i:-1,damage:Math.round(power*phasePower(e.id,e.phase)),
     delay:period*(guardians[e.id]?[1,.93,.86,.78][e.phase]:e.phase===2?.84:1-.012*road),warned:keepWarning&&!!e.intent?.warned};
 }
 enemies.forEach(e=>plan(e));
 function shielded(t){
   if(!s.split||!t||t.support||(!t.area&&s.redirect))return -1;
   if(!t.area)return team[t.target].counter?-1:t.target;
   const candidates=team.filter(p=>living(p)&&!p.counter);
   return candidates.sort((a,b)=>a.hp-b.hp)[0]?.i??-1
 }
 function forecast(){
   const queue=enemies.filter(living).sort((l,r)=>remaining(l)-remaining(r)||l.i-r.i);
   s.order=queue.map(e=>e.i);
   s.intent=queue[0]?.intent||s.intent;
   s.threat=queue.find(e=>!e.intent.support)?.intent||null;
   s.shield=shielded(s.threat)
 }
 forecast();
 // A fresh imprint can change the target shape even while Active mode
 // has a cursor open. Keep command availability and aim in sync.
 const aimsAtFoe=i=>i===sable||i===noll||i===hush&&!s.imprint.area;
 const repairTarget=()=>team.filter(living).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
 function available(index,i=s.actor){
   if(!team[i])return [];
   if(index===3)return team.filter(p=>p.hp<p.max).map(p=>p.i);
   if(index===0||index===4||index===1&&aimsAtFoe(i))
     return enemies.filter(e=>living(e)&&(index!==1||i!==sable||!e.mark)).map(e=>e.i);
   return [];
 }
 function list(i=s.actor,focus){
   const p=team[i];
   if(!p)return [];
   const e=enemies[focus]||enemies.find(living)||enemies[0],counter=team[venn]?.counter;
   const threat=s.threat,attacker=threat&&enemies[threat.foe];
   const canSurvey=available(1,sable).length>0,needs=available(3,i).length>0;
   const relay=boosted(162+counterBonus,attacker?.mark),direct=boosted((threat?.damage||0)+post,attacker?.mark);
   let redirect=s.redirect?'Already in transit.':!threat?'No incoming attack.':threat.area?'Cannot return a party hit.':counter?
     'Route the hit to Venn.\nRelay counter for '+relay+'.':'Return the next hit.\n'+direct+' damage to '+attacker.name+'.';
   const patient=p.hero===6?repairTarget():null;
   const special=[
     [counter?'Counter is already set.':'Block Venn’s next hit.\nStrike back for '+(116+counterBonus)+'.',counter],
     [!canSurvey?'All foes already exposed.':'Deal '+survey+' and expose a foe.\nNext '+marks+' hits deal 1.5×.',!canSurvey],
     [redirect,s.redirect||!threat||threat.area],
     [s.split?'A double is standing by.':'Shield one ally from a hit.\nStrike back for '+splitPower+'.',s.split],
     [s.bolts?'Crab ready. Shots left   '+s.bolts:'Crab adds '+boltPower+' damage to\n2 Attacks or Surveys.',!!s.bolts],
     ['Hit all foes for '+tonePower+'.\nDrain 25% from each gauge.',false],
     ['Hit for '+(44+salvage)+'.\n'+(patient&&patient.hp<patient.max?'Restore '+Math.min(42+salvage,patient.max-patient.hp)+' HP to '+patient.name+'.':'No repairs needed.'),false],
     ['Copy '+s.imprint.name+'.\n'+(s.imprint.damage+imitation)+' damage to '+(s.imprint.area?'all foes.':'one foe.'),false]
   ][p.hero];
   const commands=[
     {key:'attack',name:'Attack',damage:boosted(p.strength,e.mark),info:'Deal '+boosted(p.strength,e.mark)+' damage to\n'+e.name+'.',aim:'enemy'},
     {key:p.skill,name:p.label,info:special[0],disabled:!!special[1],aim:aimsAtFoe(i)?'enemy':'self',
       reply:i===pip?(counter?relay:direct):0},
     {key:'guard',name:'Guard',info:p.guard?'Already guarding.':p.counter?'Counter already blocks a hit.':
       id==='parasol'||threat?.key==='curtain'&&threat.target===i?'Take 25%. Keep spores\noff your time gauge.':
       threat?.key==='march'&&threat.target===i?'Take 25%. Expose\nPallbear on impact.':
       id==='mine'&&enemies[0].intent.target===i&&living(enemies[0])?'Take 25%. Expose\nSlagback on impact.':
       threat?.key==='refrain'?'Take 25%. Keep your time\nwhen the chorus strikes.':
       threat?.key==='surge'&&threat.target===i?'Take 25%. Expose\nBreakwater on impact.':
       threat?.key==='punch'&&threat.target===i?'Take 25%. Expose\nthe Clerk on impact.':
       threat?.target===i&&['deadbolt','weigh','recall'].includes(threat.key)?'Take 25%. Expose the\nfoe for three hits.':
       threat?.target===i&&['shelter','tug'].includes(threat.key)?'Keep your gauge. Expose\nthe foe for two hits.':
       threat?.target===i&&threat.key==='sap'?'Take 25%. Stop Sap Draw\nfrom healing the stag.':
       threat?.target===i&&threat.key==='express'?'Take 25%. Stop the train\ngaining time.':
       threat?.key==='halt'&&threat.target===i?'Take 25%. Keep your time\nand expose the Warden.':
       threat?.key==='borrow'&&threat.target===i?'Take 25%. Keep your time\nand expose the Warden.':'Take a quarter of one hit.\nStart next gauge at '+Math.round(100*p.guardStart)+'%.',disabled:p.guard||p.counter,aim:'self'},
     {key:'tonic',name:'Tonic ×'+s.tonics,info:!s.tonics?'No tonics left.':!needs?'Everyone is at full health.':'Restore up to '+tonicHP+' HP.\nCan revive a fallen ally.',disabled:!s.tonics||!needs,aim:'ally'}
   ];
   if(p.link){
     const ally=team[p.link.with];
     commands.push({key:'attack',name:p.link.name,link:p.link,aim:'enemy',
       disabled:!p.link.uses||!ally.hp,info:p.link.detail})
   }
   return commands
 }
 function canAct(){return !s.result&&!s.action&&s.actor>=0&&s.ready.includes(s.actor)}
 function cycle(i){
   if(!canAct()||!s.ready.includes(i))return false;
   s.actor=i;emit('ready',{i});return true;
 }
 function choose(index,target){
   if(!canAct()||!Number.isInteger(index))return false;
   const i=s.actor,p=team[i],cmd=list()[index];
   if(!cmd||cmd.disabled)return false;
   const {key,aim}=cmd,targets=available(index);
   if(aim==='enemy'&&target===undefined&&targets.length===1)target=targets[0];
   if(aim!=='self'&&!targets.includes(target))return false;
   s.started=true;s.actor=-1;s.commands++;
   s.ready.splice(s.ready.indexOf(i),1);
   p.time=key==='guard'?p.guardStart:cmd.link?.carry||0;
   s.action={actor:i,hero:p.hero,key,title:key==='attack'?p.title:key==='tonic'?'Tonic':cmd.name,age:0,duration:lengths[key],
     impact:lengths[key]*.48,target:aim==='ally'?target:i,foe:aim==='enemy'?target:(s.threat||s.intent).foe,hit:false};
   if(cmd.link){
      p.link.uses--;
      Object.assign(s.action,{link:{...p.link},title:p.link.name,impact:.734,duration:1.32})
   }
   if(key==='salvage')s.action.repair=repairTarget().i;
   if(key==='mimic'||cmd.link&&i===hush){
     const a=s.action;
     a.copy={...s.imprint,damage:s.imprint.damage+imitation};
     a.voices=a.copy.area?enemies.filter(living).map(e=>e.i):[a.foe];
     if(key==='mimic')a.title='Mimic   ·   '+a.copy.name
   }
   if(key==='map')s.action.marks=marks;
   if(key==='tune')s.action.voices=enemies.filter(living).map(e=>e.i);
   emit('begin',s.action);return true;
 }
 function harmEnemy(e,base,source,ignoreMark=false){
   const marked=!ignoreMark&&e.mark>0,damage=boosted(base,marked);
   if(marked)e.mark--;
   e.hp=Math.max(0,e.hp-damage);
   s.best=Math.max(s.best,damage);
   emit('damage',{target:-1,foe:e.i,damage,marked,source,down:!e.hp});
   if(!e.hp){s.finisher=source;e.mark=0;e.time=0;emit('defeat',{foe:e.i,target:-1})}
 }
 function expose(e,count){
   if(!e.hp)return;
   e.mark=Math.max(e.mark,count);
   emit('status',{foe:e.i,target:-1,label:'Exposed ×'+e.mark});
 }
 function harmHero(p,amount,e){
   const guarded=p.guard,power=guarded?Math.ceil(amount/4):amount;
   const absorbed=Math.min(power,p.ward||0),damage=power-absorbed;
   p.guard=false;
   // A well-timed Guard still opens the clock or tips the scales if
   // Dew's ward absorbs every point of the remaining impact.
   const key=e.intent.key;
   if(guarded&&key==='weigh')expose(e,3);
   if(guarded&&(key==='tug'||key==='shelter'))expose(e,2);
   if(absorbed){
     p.ward-=absorbed;
     if(!damage){emit('block',{target:p.i,foe:e.i,kind:'ward'});return}
   }
   p.hp=Math.max(0,p.hp-damage);
   if(!p.hp){
     s.ready=s.ready.filter(n=>n!==p.i);p.time=0;p.counter=false;
     if(p.i===pip)s.redirect=false;
     if(p.i===morrow)s.split=false;
   }
   emit('damage',{target:p.i,foe:e.i,guarded,damage,down:!p.hp});
   const borrow=['borrow','halt','tug','shelter'].includes(key);
   if(!guarded&&key==='sap'&&e.hp<e.max){
     const heal=Math.min(36,e.max-e.hp);e.hp+=heal;
     emit('status',{target:-1,foe:e.i,label:'+'+heal+' HP'})
   }
   if(!guarded&&key==='express'){
     e.time=.30;emit('status',{target:-1,foe:e.i,label:'Haste'})
   }
   if(guarded&&(key==='borrow'||key==='halt'||e.id==='slag'||e.id==='coffin'||e.intent.key==='surge'||e.intent.key==='punch'))expose(e,2);
   // Spores erode partial ATB only. A full gauge is already a promised turn.
   if(!guarded&&(borrow||e.id==='parasol'||e.intent.key==='refrain')&&p.hp&&p.time>0&&p.time<1){
     p.time=Math.max(0,p.time-(borrow?.35:e.intent.key==='refrain'?.15:.30));
     emit('status',{target:p.i,label:'Slowed'});
   }
 }
 function enemyImpact(a,e){
   const t=a.intent;
   if(t.support){
     const ally=enemies[t.ally];
     ally.time=Math.min(1,ally.time+.38);
     emit('status',{target:-1,foe:ally.i,label:'Haste'});return;
   }
   // Copy the strike at contact, before personal defenses change damage.
   // A support move never replaces the last offensive move.
   if(hush>=0)s.imprint={name:t.name,damage:returnSteps?t.damage:Math.min(100,t.damage),area:t.area,key:t.key};
   if(t.key==='vent'||t.key==='roll')expose(e,t.key==='vent'?3:2);
   if(['deadbolt','recall'].includes(t.key)&&(s.redirect||a.defense.counter||a.defense.guard||a.defense.split>=0||a.defense.ward>=t.damage))expose(e,3);
   if(!t.area&&s.redirect){
     s.redirect=false;a.returnType=team[venn]?.counter?'relay':'mail';
     emit('block',{target:t.target,foe:e.i,kind:a.returnType});return;
   }
   // A double waits through a redirect or a single Counter. During a
   // party hit it covers the weakest unprotected ally, including Morrow.
   if(a.defense.split>=0){
     a.saved=a.defense.split;s.split=false;a.returnType='split';
     emit('block',{target:a.saved,foe:e.i,kind:'split'})
   }
   for(const p of team){
     if(!p.hp||(!t.area&&p.i!==t.target))continue;
     if(p.i===a.saved)continue;
     if(p.counter){
       a.returnType='counter';emit('block',{target:p.i,foe:e.i,kind:'counter'});
     }else harmHero(p,t.damage,e);
   }
 }
 // The device has its own spring. It continues to work if its maker
 // falls. A killing blow sends the bolt to the other enemy if one remains.
 function wind(i){
   s.bolts=2;
   emit('status',{target:i,label:'Crab ×2'})
 }
 function slowAll(amount){
   for(const e of enemies)if(e.hp&&e.time>0){
     e.time=Math.max(0,e.time-amount);
     if(e.time<.7)e.intent.warned=false;
     emit('status',{target:-1,foe:e.i,label:'Slowed'})
   }
 }
 function repair(ally,hp){
   if(!ally.hp||ally.hp===ally.max)return;
   const amount=Math.min(hp,ally.max-ally.hp);ally.hp+=amount;
   emit('heal',{target:ally.i,amount,revived:false})
 }
 function replay(a){
   for(const j of a.voices)if(enemies[j].hp)harmEnemy(enemies[j],a.copy.damage,a.actor)
 }
 function impact(a){
   a.hit=true;emit('impact',a);
   const e=enemies[a.foe];
   if(a.actor===-3){perform(a);return}
   if(a.actor===-1){enemyImpact(a,e);if(!a.intent.support)s.freeze=.066;return}
   const p=team[a.actor],q=team[a.target];
   switch(a.key){
     case 'attack':
       harmEnemy(e,p.strength+(a.link?.bonus||0),p.i);
       if(a.link&&p.i===sable)expose(e,2);
       if(a.link&&p.i===orrik)wind(p.i);
       if(a.link&&p.i===vesper)slowAll(.45);
       if(a.link&&p.i===morrow){s.split=true;emit('status',{target:p.i,label:'Split'})}
       if(a.link&&(p.i===pip||p.i===noll))for(const ally of team)repair(ally,p.i===pip?18:36);
       if(a.copy)replay(a);
       s.freeze=a.link?.092:.05;break;
     case 'salvage':
       harmEnemy(e,44+salvage,p.i);repair(team[a.repair],42+salvage);s.freeze=.04;break;
     case 'mimic':replay(a);s.freeze=.05;break;
     case 'build':wind(p.i);break;
     case 'tune':
       for(const foe of enemies)if(foe.hp)harmEnemy(foe,tonePower,p.i);
       slowAll(.25);s.freeze=.04;break;
     case 'map':harmEnemy(e,survey,p.i,true);expose(e,marks);s.freeze=.033;break;
     case 'counter':p.guard=false;p.counter=true;emit('status',{target:p.i,label:'Counter'});break;
     case 'redirect':s.redirect=true;emit('status',{target:p.i,label:'Redirect'});break;
     case 'split':s.split=true;emit('status',{target:p.i,label:'Split'});break;
     case 'guard':p.guard=true;emit('status',{target:p.i,label:'Guard'});break;
     case 'tonic':{
       const revived=q.hp===0,amount=Math.min(q.max-q.hp,tonicHP);q.hp+=amount;s.tonics--;
       if(revived)q.time=.52;
       emit('heal',{target:q.i,amount,revived});break;
     }
   }
   if(s.bolts&&(a.key==='map'||a.key==='attack'&&!(a.link&&p.i===orrik))){
     const next=e.hp?e:enemies.find(living);
     if(next)a.bolt=next.i
   }
 }
 function respond(a){
   a.returned=true;
   if(a.returnType==='counter'||a.returnType==='relay'){team[venn].counter=false;s.counters++}
   if(a.returnType==='relay')s.relays++;
   a.title={mail:'Return to sender',relay:'Relay counter',counter:a.saved>=0?'Double counter':'Counter',split:'Briar return'}[a.returnType];
   emit('response',a);
   const e=enemies[a.foe];
   if(a.saved>=0)harmEnemy(e,splitPower,morrow);
   if(e.hp&&a.returnType!=='split')harmEnemy(e,a.returnType==='mail'?a.intent.damage+post:(a.returnType==='relay'?162:116)+counterBonus,a.returnType==='mail'?pip:venn);
   // A returned Postmark splits the wax. Its own damage resolves before
   // the next two hits get their bonus, even on a relay through Venn.
   if(a.key==='stamp'&&(a.returnType==='mail'||a.returnType==='relay'))expose(e,2);
   s.freeze=a.returnType==='relay'?.1:.05;
 }
 function finish(a){
   s.action=null;
   if(!enemies.some(living)||!team.some(living)){
     s.result=team.some(living)?'win':'loss';s.actor=-1;s.ready=[];emit('end',{result:s.result});return;
   }
   if(a.actor===-1){
     const e=enemies[a.foe];e.turn++;if(e.hp)plan(e);
   }
   // A target can fall before another enemy's cast. Keep elapsed ATB.
   for(const e of enemies)if(e.hp&&((e.intent.support&&!enemies[e.intent.ally].hp)||
     (e.intent.target>=0&&!team[e.intent.target].hp)))plan(e,true);
   const b=s.boss;
   const guardian=guardians[b.id];
   if(guardian&&b.hp&&b.phase<=guardian.phases.length&&b.hp<=b.max*(1-b.phase/(guardian.phases.length+1))){
     const title=guardian.phases[b.phase-1];b.phase++;
     if(b.id==='archive'){b.turn=0;b.time=Math.min(.53,b.time)}
     plan(b);forecast();
     s.action={actor:-2,key:'phase',foe:0,title,age:0,duration:1.65,impact:.4,hit:true};
     emit('phase');return
   }
   if(b.hp&&['keeper','warden','choir','regent','postmaster'].includes(b.id)&&b.hp<=b.max/2&&b.phase===1){
     b.phase=2;plan(b,true);forecast();
     s.action={actor:-2,key:'phase',foe:0,title:b.id==='postmaster'?'Last collection':b.id==='regent'?'The crown ignites':b.id==='choir'?'The tempo rises':b.id==='warden'?'The sky wheel turns':'The bell quickens',age:0,duration:1.65,impact:.4,hit:true};
     emit('phase');return;
   }
   forecast();
   if(s.order.length&&enemies[s.order[0]].time>=1){beginEnemy(enemies[s.order[0]]);return}
   s.actor=s.ready[0]??-1;
   if(s.actor>=0)emit('ready',{i:s.actor});
 }
 function beginEnemy(e){
   if(s.actor>=0&&s.ready[0]!==s.actor)s.ready=[s.actor,...s.ready.filter(i=>i!==s.actor)];
   s.actor=-1;e.time=0;
   // Remember the target's defenses for the display until the enemy animation ends.
   const target=team[e.intent.target];
   const split=shielded(e.intent);
   const defense={ward:target?.ward||0,counter:!!target?.counter,guard:!!target?.guard,redirect:s.redirect,relay:!!team[venn]?.counter,split};
   s.action={actor:-1,foe:e.i,key:e.intent.key,title:e.intent.name,defense,target:e.intent.target,targetHero:target?.hero,age:0,duration:1.28,impact:.6,intent:{...e.intent},hit:false};
   emit('begin',s.action);
 }
 function advance(dt){
   if(s.result){s.ending+=dt;return}
   if(s.freeze>0){s.freeze=Math.max(0,s.freeze-dt);return}
   if(s.action){
     const a=s.action;a.age+=dt;
     if(!a.hit&&a.age>=a.impact)impact(a);
     if(a.bolt!=null&&!a.fired&&a.age>=a.impact+.258){
       a.fired=true;s.bolts--;
       emit('bolt',{foe:a.bolt});
       harmEnemy(enemies[a.bolt],boltPower,orrik);
       s.freeze=.035
     }
     if(a.returnType&&!a.returned&&a.age>=a.impact+.51)respond(a);
     if(a.age>=a.duration+(a.returnType?.56:0))finish(a);
     return;
   }
   if(!s.started||(s.mode==='wait'&&s.ready.length))return;
   s.elapsed=++steps/HZ;
   for(const p of team){
     if(!p.hp||p.time>=1)continue;
     p.time=Math.min(1,p.time+dt/p.speed);
     if(p.time>1-1e-9){
       p.time=1;s.ready.push(p.i);
       if(s.actor<0){s.actor=p.i;emit('ready',{i:p.i})}
     }
   }
   for(const e of enemies){
     if(!e.hp)continue;
     e.time=Math.min(1,e.time+dt/e.intent.delay);
     if(e.time>1-1e-9)e.time=1;
     if(e.time>=.7&&!e.intent.warned){e.intent.warned=true;emit('warning',{foe:e.i})}
   }
   forecast();
   const first=enemies[s.order[0]];
   if(first.time>=1)beginEnemy(first);
 }
 function tick(seconds){
   if(!Number.isFinite(seconds)||seconds<=0)return;
   fraction+=seconds*HZ;
   const whole=Math.floor(fraction+1e-8);fraction-=whole;
   for(let k=0;k<whole;k++)advance(1/HZ);
 }
 return {s,tick,list,choose,cycle,canAct,available,summon,summonBlock};
}
create.companion=companion;
create.rules={party,moves,foes,rooms,HZ,TONIC,guardians,guardianMoves,partyHits,phasePower};
root.BellBattle=create;
})(typeof window!=='undefined'?window:module.exports);
