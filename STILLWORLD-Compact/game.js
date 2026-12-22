/* STILLWORLD · The Seventh Minute
   A single input, save and animation loop for the entire chapter. */
(async function(){
'use strict';
const el=id=>document.getElementById(id),canvas=el('view'),im={},c=canvas.getContext('2d',{alpha:false});
const keys=new Set(),storageKey='magnusoft.stillworld.minute.1',prefsKey=storageKey+'.settings';
const media=matchMedia('(prefers-reduced-motion: reduce)');
const {panel,words,gem,box,bead}=TideUI,gold='#ffd58a',cream='#fff1d6',sea='#92eadf',rose='#ffa890';
const {min,max,floor,round}=Math;
const route=['title','ridge','coast','bay','tide','post','east','bridge','register','north','works','copper','mine','wire','end',...Object.values(StillCampaign.shortcuts)];
const places=['The Seventh Minute','The Road Home','The west road','Lantern Bay','The Tide Room','The sorting shed','The post road','Bell Bridge','The east arch','The mill road','Cinderwick','Copperworks','The Copper Lift','The copper line','The Seventh Minute',...StillCampaign.chapters.slice(1,StillCampaign.built).map(ch=>ch.title)];
const voyage=()=>StillCampaign.voyages[stage]||0;
const isRoad=stage=>['coast','east','north'].includes(stage);
const isTown=stage=>['bay','post','works'].includes(stage);
const ok=code=>['KeyE','Space','Enter','NumpadEnter','KeyZ'].includes(code);
const direction=k=>Number(['KeyD','KeyS'].includes(k))-Number(['KeyA','KeyW'].includes(k));
async function load(){
 if(window.StillTiles)return StillTiles.load(im);
 // Limit simultaneous decode work on systems with a small image cache.
 // Browsers can evict a decoded surface while its source remains valid.
 const queue=Object.entries(ArtFiles);
 async function worker(){
   while(queue.length){
     const [id,src]=queue.shift(),pic=new Image();
     await new Promise((ready,fail)=>{
       pic.onload=()=>{pic.onload=pic.onerror=null;ready()};
       pic.onerror=()=>fail(new Error('Could not load '+id));pic.src=src
     });
     im[id]=pic
   }
 }
 await Promise.all(Array.from({length:5},worker))
}
try{await Promise.all([load(),LoadSeverance(im),LoadHomeArt(im),PauseLettering.loaded.catch(()=>{})])}catch(e){el('loading').textContent='An illustration could not load. Open the complete offline file.';throw e}
HomeProps(im);
const road=OpeningView(c,im),music=StillSound(),sound=BattleSound(),fx=TideAudio;
let storeWorks=true;
function get(k){try{return JSON.parse(localStorage.getItem(k))}catch{storeWorks=false;return null}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{storeWorks=false;return false}}
function valid(s){return s?.version===1&&route.slice(1).includes(s.stage)&&s.flags&&Number.isFinite(s.elapsed)}
let memory=get(storageKey);if(!valid(memory))memory=null;
// Each starting chapter gets its own continuous journey, including later chapters.
const launches=StillCampaign.shortcuts;
const quickKeys={2:storageKey+'.grove',3:storageKey+'.sound',4:storageKey+'.cantor',5:storageKey+'.quay',6:storageKey+'.city',7:storageKey+'.spire',8:storageKey+'.round'};
for(const [n,id] of Object.entries(launches))if(n>8)quickKeys[n]=storageKey+'.'+id;
quickKeys[17]=storageKey+'.plus';
const slots={};
let inQuick=0;
for(const [n,key] of Object.entries(quickKeys)){
 const save=get(key);
 if(valid(save)&&(n==='17'||route.indexOf(save.stage)>=route.indexOf(launches[n])))slots[n]=save
}
let settings=get(prefsKey)||{},zoom=[0,1,2].includes(settings.zoom)?settings.zoom:1,mute=!!settings.mute,timing=settings.timing==='active'?'active':'wait';
const preferences=()=>put(prefsKey,{zoom,mute,timing,compass});
let stage='title',scene=null,wild=null,combat=null,foe=null,dialogue=null,overlay=null,paused=false,tab=0;
let flags={},seed=0,tide={},elapsed=0,clock=0,stageTime=0,last=null,transition=null,notice='',until=0,titleCursor=0,started=false;
let film=null;
const skipFilm=document.getElementById('skipFilm');
skipFilm.addEventListener('click',()=>{
 if(!film||paused||transition)return;
 unlock();endFilm(true);score();draw()
});
// Older saves predate the last-played marker. Prefer the main story when
// that marker is missing, then the furthest numbered occupied slot.
const lastKey=storageKey+'.last';
const recorded=get(lastKey);
const hasSave=n=>n===1?!!memory:!!slots[n];
let lastJourney=Number.isInteger(recorded)&&hasSave(recorded)?recorded:
  memory?1:Number(Object.keys(slots).at(-1))||0;
const titleOptions=['Start','Continue','Options'];
titleCursor=lastJourney?1:0;
let titleSettings=false;
let growth=TrailGrowth.restore();
const teamBook=PartyPage(c,im,()=>{save();current()?.refresh?.()});
let townGate=null;
let outing=null,copperRun=null,travel=null,survey=null,terrain=null;
let compass=settings.compass!==false;
const outdoors=()=>!combat&&!film&&!dialogue&&!overlay&&!outing&&!transition&&scene&&!scene.field&&
 (isRoad(stage)||isTown(stage)&&!scene.state().inside||((stage==='bough'||voyage())&&scene.state().state==='walk'))&&!scene.interior?.()&&
 !scene.townWalk?.()&&!['engine','vault','hall','heart','trial','lock','cab','deep','under','bell','hold'].includes(scene.room);
function geography(){
 const broken=!!flags.broken;
 if(!terrain||terrain.broken!==broken)terrain=TideWorld.make(im,broken);
 return terrain
}
// Route cards use a small print of the actual terrain. During the rupture
// both prints are visible, but only one navigable terrain needs to stay live.
const prints=[];
function routePrint(broken){
 const k=+!!broken;
 if(prints[k])return prints[k];
 const map=!!flags.broken===!!broken?geography():TideWorld.make(im,!!broken);
 const plate=Object.assign(document.createElement('canvas'),{width:2048,height:1280});
 const g=plate.getContext('2d'),{X,Y}=TideWorld;
 g.imageSmoothingQuality='high';g.drawImage(map.pic,0,0,2048,1280);g.imageSmoothingEnabled=false;
 for(const q of map.pts){
   const z=q.stage?47:33;
   g.drawImage(q.icon,(q.x+X)*2-Math.floor(z/2),(q.y+Y)*2-z+4,z,z)
 }
 return prints[k]=plate
}
function routeCard(n,t){
 const {W,H,X,Y,sites}=TideWorld,points=sites(false);
 const paths={
   2:['works',[144,154],[87,185],[57,250],[61,294],'wood'],
   3:['wood',[151,363],[202,378],'rill',[250,411],[260,447],[160,469],[35,405],[12,316],[77,237],'bay'],
   4:['wood',[190,351],[272,392],[358,305],'cliff',[486,224],[514,151],'abbey'],
   5:['sky',[756,102],[735,146],[772,179],'quay'],
   6:['quay',[714,203],[673,217],[604,197],'city'],
   7:['city',[510,256],[460,270],[419,304],[391,347],'spindle']
 };
 const way=paths[n].map(item=>typeof item==='string'?points.find(q=>q.id===item):{x:item[0],y:item[1]});
 const xs=way.map(q=>q.x),ys=way.map(q=>q.y);
 const lo=Math.min(...xs),hi=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
 const z=Math.min(1.52,314/(hi-lo),224/(bottom-top));
 const cx=661-z*(lo+hi)/2,cy=190-z*(top+bottom)/2;
 const {box,words,gem}=TideUI;
 c.save();c.imageSmoothingEnabled=true;
 box(c,0,0,960,540,'#070920');
 const sheet=routePrint(false);
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
   const u=cx+(i*W-X)*z,v=cy+(j*H-Y)*z;
   if(u<960&&u+W*z>0&&v<540&&v+H*z>0)c.drawImage(sheet,u,v,W*z,H*z)
 }
 const wash=c.createLinearGradient(0,0,960,0);
 for(const [k,v] of [[0,'#08091efc'],[.29,'#08091ef8'],[.50,'#08091e37'],[.84,'#08091e16'],[1,'#08091e6b']])wash.addColorStop(k,v);
 box(c,0,0,960,540,wash);
 const shade=c.createLinearGradient(0,0,0,540);
 for(const [k,v] of [[0,'#07071bef'],[.22,'#0a0c2200'],[.57,'#0a0c2200'],[.788,'#07071bfc'],[1,'#07071b']])shade.addColorStop(k,v);
 box(c,0,0,960,540,shade);
 const at=q=>[Math.round(cx+q.x*z),Math.round(cy+q.y*z)];
 c.lineCap='round';c.lineJoin='round';c.beginPath();
 for(const q of way)c.lineTo(...at(q));
 c.lineWidth=6;c.strokeStyle='#100b20';c.stroke();c.setLineDash([3,8]);c.lineDashOffset=api.reduced?0:-t*15;
 c.lineWidth=3;c.strokeStyle='#ffda84';c.stroke();c.setLineDash([]);
 for(const q of way)if(q.name){
   const [x,y]=at(q),width=RidgeType.width(q.name)+24;
   const position=n===3&&q.id==='wood'?x-21:n===3&&q.id==='rill'?x+24:x;
   const a=Math.min((y>=238?692:938)-width/2,Math.max(388+width/2,position));
   const v=y+(y<158?-46:16);
   box(c,a-width/2,v-4,width,27,'#0b1024ed');
   words(c,a,v,q.name,'#a6f6e6',1,.5);gem(c,x,y,'#a6f6e6')
 }
 c.restore()
}
function surveyor(){return survey??=SurveyView(api)}
function bearing(){
 const chapter=TrailGrowth.chapterOf(growth),room=scene?.room,d=scene?.state?.()||{};
 const [x,y]=TideWorld.locate(stage,chapter,room,d);
 return {x,y,chapter,stage,patrols:wild?RoadRoster(stage,seed):[],hub:scene?.townHub?.(),book:scene?.snapshot?.(),who:chapter===8&&!growth.reunited?'pip':'venn',room,dir:d.dir,heading:({N:0,E:Math.PI/2,S:Math.PI,W:-Math.PI/2})[d.dir]||0}
}
function setOut(saved){
 // Preserve the actual approach point when leaving the same settlement.
 const hub=scene?.townHub?.();
 const gate=!saved&&hub&&townGate?.id===hub?townGate.position:null;
 townGate=null;
 moveFocus();
 const back=dest=>{
   travel=null;moveFocus();mix();
   if(dest?.hub&&dest.hub===scene.townHub?.()){
     townGate={id:dest.hub,position:dest.position};
     scene.landAt(dest.side);
     save();live(scene.goal());return
   }
   if(dest==='next')return done();
   if(dest==='rill')return scene.arrive('rill',1300,423,'W');
   if(dest==='landing'||dest==='harbor')return scene.arrive(dest);
   save();live(scene.goal())
 };
 travel=WorldJourney(api,growth,bearing(),surveyor(),geography(),back,gate||saved);
 if(!saved){save();mix();live(travel.goal())}
}
function roam(kind){
 const q=TrailGrowth.roam(growth,kind);
 if(!q)return;
 if(q.chapter>=5&&Math.random()<.09){
   const rare=kind==='ray'?'pearlArmor':'fang';
   if(!flags[rare])Object.assign(q,{rare,alias:kind==='ray'?'Pearl Ray':'Glass '+(kind==='coffin'?'Pallbear':'Veilcap'),scale:1.7})
 }
 flags['saw_'+kind]=true;
 groveBattle(q,()=>{save();live(travel?.place()||scene.goal())})
}
const current=()=>combat||outing||travel||scene;
function playFilm(id,resume){
 if(media.matches&&id!=='severance'||film)return false;
 moveFocus();
 film={...ChapterCinema(api,id),resume,time:0,ac:null,gain:null};
 live(film.title+'. X or Space to skip.');
 mix();
 if(!transition)rollSound();
 return true
}
function rollSound(){
 const Context=window.AudioContext||window.webkitAudioContext;
 if(!Context||!film||film.ac)return;
 try{
   const a=film.ac=new Context(),bus=film.gain=a.createGain();
   bus.gain.value=mute?0:1;bus.connect(a.destination);
   const shot=film;
   if(film.id==="home_silence")HomeThemes.wood(a,bus,true);
   if(HomeThemes.film(a,bus,film.id,film.duration)&&!Reels[film.id].audio.some(t=>t.voice))return;
   ChapterMix(a,bus,film.id,()=>shot.time).then(track=>{
      if(film===shot)shot.audio=track;
      else if(track&&a.state!=='closed')track.stop()
    }).catch(error=>{
     if(film===shot){console.warn('Film audio unavailable',error);live('Film audio unavailable. Subtitles are on.')}
   });
   if(!paused)a.resume().catch(()=>{})
 }catch{if(film.ac)film.ac.close().catch(()=>{});film.ac=null}
}
function endFilm(skip=false,drop=false){
 const shot=film;if(!shot)return;
 film=null;shot.release();
 if(shot.ac){
   shot.audio?.stop();
   setTimeout(()=>shot.ac.close().catch(()=>{}),100)
 }
 moveFocus();
 if(!drop){mix();shot.resume(skip)}
}
const live=text=>{el('live').textContent=text};
const fieldGuide=FieldGuide(c,im,live);
function sightings(){
 const known=['parasol','coffin','ray'].filter(id=>flag('saw_'+id)||flag('met_'+id));
 if(flag('bridgeIntro')||flag('bridgeWon')||stage==='bridge')known.push('keeper');
 if(flag('saw_stoker')||growth.clears.stoker)known.push('stoker');
 if(flag('mineIntro')||flag('mineWon')||stage==='mine')known.push('slag','whistle');
 for(const id of ['warden','lacewing','choir','breaker','inspector','regent','postmaster','leviathan','briar','diver','conductor','bailiff','sentinel','archive'])if(flag('saw_'+id))known.push(id);
 for(const id of Object.keys(BellBattle.rules.quests))if(flag('saw_'+id)||growth.clears[id])known.push(id);
 if(flag('saw_slag')&&!known.includes('slag'))known.push('slag');
 if(flag('saw_whistle')&&!known.includes('whistle'))known.push('whistle');
 return known
}
const tip=(text,seconds=3)=>{
 // Spoken directions remain available to screen readers and on demand in the journal.
 const instruction=text&&scene&&!combat&&text===scene.goal?.();
 notice=instruction?'':text;until=clock+seconds;live(text)
};
const flag=k=>flags[k];
const musicFor=()=>combat||stage==='mine'||stage==='bridge'?'atb':stage==='tide'?'room':'road';
// Sync against location and battle state, never against a timer or input guess.
let localPaused=null,worldMap=false;
const localMap=()=>!combat&&!!(current()?.atlas||current()?.chart);
function score(){
 if(!started)return;
 const mode=musicFor(),atb=mode==='atb';
 const atlas=paused&&tab===1&&(!localMap()||worldMap)&&(!flags.broken||voyage()>8)&&!atb;
 const baseScore=atlas?'road':atb?sound.score:travel?travel.score:outing?.music||GameScore.place(stage,scene?.room,scene?.interior?.(),music.current);
 const trip=travel?.status();
 const id=HomeThemes.route(scene?.childhood?'childhood':stage==='morning'&&scene?.state?.()?.state==='complete'?'title':baseScore,stage,scene?.room,trip?.mode,trip?.cabin,flags.broken,dialogue?.pages?.[dialogue.page]?.speaker,growth.clears.archive);
 const shop=id==='store'&&tab===3;
 const stop=document.hidden||!!film||paused&&!shop&&!atlas;
 GameScore.mix(id,stop,mute,dialogue ? .63 : shop||atlas ? .78 : 1,atb?sound.revision:0);
 const silent=stop||mode!=='road'||!!(id&&GameScore.available);
 if(localPaused!==silent){localPaused=silent;music.pause(silent)}
}
function surface(){
 const visit=travel?.inTown;
 const room=outing?.story.art||(visit?travel.state().room:scene?.room);
 if(travel?.interior?.()||current()?.state?.()?.district==='room')return 'wood';
 if(visit){
   const id=travel.status().local;
   if(['quay','bay','city','pilgrim'].includes(id))return 'wood';
   return id==='wood'?'grass':'stone'
 }
 if(!outing&&scene?.field)return ['','stone','grass','water','stone','water','stone','stone','dirt','water','grass','water','wood','stone','water','wood','grass'][scene.field];
 if(['salt','wreck','works3','cwPump','cwValve'].includes(room))return 'water';
 if(['square','grove','lane'].includes(room)||stage==='ridge')return 'grass';
 if(isRoad(stage)||room==='cutting')return 'dirt';
 if(scene?.interior?.()||['quay','rill','pier','harbor','red','home'].includes(room)||['bay','post'].includes(stage))return 'wood';
 return 'stone'
}
function mix(){
  const mode=musicFor(),stop=paused||document.hidden||!started||!!film;
 if(film?.ac){
   const a=film.ac;
   film.gain.gain.setTargetAtTime(mute?0:1,a.currentTime,.015);
   (paused||document.hidden?a.suspend():a.resume()).catch(()=>{})
 }
  for(const a of [music,fx,sound])a.mute(mute);
  GameEffects.mute(mute);GameEffects.quiet(document.hidden);
  if(mute||document.hidden)PauseChimes.play('',true);
  if(stop||mode==='atb')GameEffects.ambience(null);
  score();fx.pause(stop||mode==='atb');sound.pause(stop||mode!=='atb')
}
function unlock(){
 if(started)return;
 started=true;
 GameScore.unlock();GameEffects.unlock(PauseChimes.unlock());
 music.start();fx.start();sound.unlock();mix()
}
// Rewards are committed with the exact field action, before saving. Only the
// short feedback message uses a display timer. It cannot grant another reward.
let earned=null,lastXP=0;
function fieldGain(){
 if(!earned||paused||dialogue||film||overlay||combat||stage==='end'||stage==='title'||transition)return;
 const {xp,lv,training,remaining}=earned;
 const ui=MenuInk(c,im),label='+'+xp+' XP     ·     Level '+lv;
 c.save();
 if(!media.matches)c.globalAlpha=min(1,remaining*5);
 ui.gradient(0,463,313,60,[[0,'#0a0719ed'],[.7,'#0a0719dc'],[1,'#0a071900']],true);
 ui.type(label,21,474,ui.gold,0,242);
 ui.type(training?'K   New training point':TrailGrowth.thresholds[lv]?TrailGrowth.thresholds[lv]-growth.xp+' XP to next level':'Maximum level',21,498,ui.mint,0,241);
 c.restore()
}
function save(){
 if(stage==='title')return;
 const journal=scene?.snapshot?.(),G=TrailGrowth;
 G.progress(growth,G.chapterOf(growth)===1?flags:journal,stage==='end');
 if(!transition&&!combat&&stage!=='bridge'&&stage!=='mine'&&!journal?.completed&&growth.xp>lastXP){
   const lv=G.level(growth.xp),xp=growth.xp-lastXP;
   const training=G.points(growth)>G.points({...growth,xp:lastXP});
   earned={xp,lv,training,remaining:3.3};
   live('Party earned '+xp+' XP. Level '+lv+'.'+(training?' New training point.':''))
 }
 lastXP=growth.xp;
 if(journal?.completed||combat)earned=null;
 const state=scene?.townPosition?.()||scene?.state?.(),pos=isTown(stage)&&state?{x:state.x,y:state.y,dir:state.dir,inside:state.inside}:null;
 const next={version:1,stage,townGate,localRoad:isRoad(stage)&&!travel,travel:travel?.bookmark(),roadPark:travel?scene?.park?.():undefined,ridge:!film||scene?.childhood?scene?.bookmark?.():undefined,townWalk:scene?.townWalk?.(),grove:journal,flags:{...flags},seed,tide:{...tide},elapsed,pos,growth:structuredClone(growth)};
 if(stage==='copper'||(copperRun&&(stage==='works'||stage==='mine')))next.copper=stage==='copper'?journal:copperRun;
 if(stage==='copper')next.grove=null;
 if(inQuick){slots[inQuick]=next;put(quickKeys[inQuick],next)}
 else {memory=next;put(storageKey,memory)}
 const n=inQuick||1;
 if(lastJourney!==n){lastJourney=n;put(lastKey,n)}
}
function mark(k,data={}){flags[k]=true;Object.assign(flags,data);if(k==='joined'&&growth.harbor)TrailGrowth.joinPip(growth);save()}
function reward(id){
 const slot=foe?.slot||id,receipt=TrailGrowth.award(growth,id,slot);
 if(!receipt)return null;
 GameEffects.play('pickup');
 if(flags.rested)delete flags.rested;
 if(foe?.trial)flags[foe.trial]=true;
 if(foe?.rare){flags[foe.rare]=true;receipt.name=(receipt.name?receipt.name+' + ':'')+(foe.rare==='pearlArmor'?'Pearl coat':'Glass fang')}
 if(foe?.watch)flags.watchWon=true;
 if(foe?.roam){flags['met_'+id]=true;save()}
 else if(foe&&stage==='copper')mark(slot,{['met_'+id]:true});
 else if(foe)mark(slot,{fights:(flags.fights||0)+1,['met_'+id]:true});
 else mark(id+'Won');
 live('Victory. '+receipt.xp+' XP. '+receipt.coins+' coins.'+
      (receipt.name?' Received '+receipt.name+'.':'')+(receipt.ability?' Learned '+receipt.ability+'.':'')+
      (receipt.up?' Level '+receipt.level+'.':'')+' Press E to continue.');
 return receipt
}
function checkpoint(data){
 if(stage==='tide')Object.assign(tide,data);
 else if(data.cleared)flags[stage+'Won']=true;
 save()
}
function done(out){
 if(stage==='bridge'||stage==='mine')flags[stage+'Won']=!!out?.won;
 go(route[route.indexOf(stage)+1])
}
function moveFocus(){keys.clear();notice=''}
function go(to,resume=null){
 if(transition||!to)return;
 moveFocus();transition={to,resume,t:0,swap:false}
}
function shortcut(n,restart=false){
 inQuick=n;
 const saved=!restart&&slots[n];
 if(saved){go(saved.stage,saved);return}
 const G=TrailGrowth;
 flags={joined:true,taken:false,quick:true};growth=G.restore();
 if(n>=3){
   G.beginChapter(growth);G.recruit(growth);
   flags.ferryNorth=false;
   for(let i=3;i<n;i++){G.beginVoyage(growth,i);G.join(growth,i+1)}
   if(n>=4)flags.bowFirst=true;
   if(n>=5)flags.voice=true;
   if(n>=6)flags.owner=true;
   if(n>=7)flags.name=true;
   if(n>=8)flags.warnPilots=true;
   if(n>=9)Object.assign(flags,{scarf:false,chartPublic:true,childrenFirst:true,carFirst:true,stairsFirst:true});
 }
 seed=crypto.getRandomValues(new Uint32Array(1))[0];tide={};elapsed=0;go(launches[n])
}
function fresh(){
 inQuick=0;
 flags={};growth=TrailGrowth.restore();seed=crypto.getRandomValues(new Uint32Array(1))[0];tide={};elapsed=0;go('ridge')
}
function resumeTraining(snapshot){
 if(snapshot.growth)return TrailGrowth.restore(snapshot.growth);
 // Earlier journals counted victories separately from encounters passed
 // after a loss. Never give XP just because a road marker is gone.
 const party=TrailGrowth.restore(),f=snapshot.flags;
 for(const id of ['bridge','mine'])if(f[id+'Won'])TrailGrowth.award(party,id);
 const known=['east','north'].flatMap(id=>RoadRoster(id,snapshot.seed)).filter(q=>f[q.slot]&&f['met_'+q.kind]);
 const kinds=new Set();
 let left=f.fights||0;
 for(const repeated of [false,true])for(const q of known){
   if(left<=0||kinds.has(q.kind)!==repeated||party.clears[q.slot])continue;
   TrailGrowth.award(party,q.kind,q.slot);kinds.add(q.kind);left--
 }
 return party
}
function start(to,resume){
 lastWord="";lastRemark=clock-45;
 const from=stage;
 if(resume)copperRun=resume.copper??null;
 else if(from==='copper')copperRun=scene.snapshot();
 else if(to!=='copper')copperRun=null;
 earned=null;
 endFilm(true,true);
 travel=null;scene?.destroy?.();combat?.destroy?.();combat=wild=dialogue=scene=overlay=foe=outing=null;
 townGate=resume?.townGate||null;stage=to;stageTime=0;titleCursor=lastJourney?1:0;moveFocus();tab=0;
 if(resume){flags={...resume.flags};seed=resume.seed;tide={...resume.tide};elapsed=resume.elapsed;growth=resumeTraining(resume);if(growth.harbor&&flags.joined)TrailGrowth.joinPip(growth)}
 if(stage==='title'){inQuick=0;music.cue('reset')}
 else if(stage==='bough'){
    TrailGrowth.beginChapter(growth);
    scene=FieldRoute(api,growth,2,resume?.grove,(a,b)=>LanternGrove(a,growth,seed,b));
    scene.begin();scene=TownRoutes(api,growth,stage,scene,resume?.townWalk)
 }
 else if(voyage()){
    if(stage==='cantor')ChoirArmor(im,'Field');
    if(voyage()>=5)SpindleArmor(im,'Field');
    if(voyage()>=8)flags.broken=true;
    TrailGrowth.beginVoyage(growth,voyage());
    scene=FieldRoute(api,growth,voyage(),resume?.grove,(a,b)=>Voyage(a,growth,seed,b,voyage()));
    scene.begin();scene=TownRoutes(api,growth,stage,scene,resume?.townWalk);
    if(growth.trip)openOuting(growth.trip.i,true)
 }
 else if(stage==='end'){music.cue('end')}
 else if(stage==='ridge'){music.cue('reset');
   function adult(data){
     keys.clear();scene=SliceRidge(api,data);
     if(!data)playFilm('ridge',()=>scene.afterFilm());else music.cue('return');
     save()
   }
   if(!resume||resume.ridge?.childhood){
     scene=YoungVenn(api,resume?.ridge,adult);
     if(!resume)playFilm('severance',()=>{save();live(scene.goal())})
   }
   else adult(resume.ridge)
 }
 else if(isRoad(to)){
   scene=Journey(api,to,resume?.roadPark);if(stage!=='coast'){wild=Roadlife(api,to,seed,scene.footing);wild.tick(0,scene.state())}
   music.cue('return')
 }else if(isTown(to)){
   scene=SliceSettlement(api,to,resume?.pos||(from==='copper'&&to==='works'?{x:1157,y:463,dir:'S'}:null));
   scene=TownRoutes(api,growth,stage,scene,resume?.townWalk);
   const intro=to==='works'?'worksArrival':to==='bay'?'bayArrival':null;
   if(intro&&!flags[intro])say(intro,()=>{mark(intro);live(scene.goal())})
 }else if(to==='copper'){
   scene=FieldRoute(api,growth,1,copperRun,(a,b)=>Copperworks(a,growth,b,from));
   scene.begin()
 }else if(to==='tide')scene=SliceTide(api,tide);
 else if(to==='register'||to==='wire'){scene=SliceStory(api,to);scene.begin()}
 else {
   scene=SliceEncounter(api,to,flags[to+'Won']);
   if(!flag(to+'Intro')&&!flag(to+'Won'))say(to+'Intro',()=>mark(to+'Intro'))
 }
 if(resume?.travel&&!dialogue&&!film)setOut(resume.travel);
 else if(isRoad(stage)&&!resume?.localRoad)setOut();
 mix();save();
 if(!dialogue)live(travel?.goal()||places[route.indexOf(stage)])
}
function engage(q){
 moveFocus();foe=q;
 const encounter=Object.create(api);
 encounter.done=({won})=>{
   combat.destroy();combat=null;moveFocus();
   if(!won)mark(q.slot);
   foe=null;wild.retreat();wild.tick(0,scene.state());mix();live(scene.goal())
 };
 combat=SliceEncounter(encounter,q.kind);mix()
}
function groveBattle(q,finish){
 moveFocus();foe=q;
 const encounter=Object.create(api);encounter.grove=!q.roam;encounter.copper=stage==='copper';encounter.voyage=voyage();encounter.chamber=(outing||scene).state().room;
 encounter.done=({won})=>{
   combat.destroy();combat=null;foe=null;moveFocus();mix();finish(won)
 };
 combat=SliceEncounter(encounter,q.kind,false);mix()
}
function storyPages(key){
 const block=PersonalArc(key,growth,ChapterLines[key]);if(!block)throw Error('Missing chapter text '+key);
 return block.split('\n').flatMap(row=>{
   const speaker=({'9':'Bess',V:'Venn',S:'Sable',P:'Pip',M:'Morrow',T:'Tansy',O:'Olin',B:'Bryn',N:'Nell',R:'Rue',I:'Moss',C:'Orrik',A:'Vesper',L:'Linnet',D:'Teo',F:'Linn',U:'The Archive',H:'Hal',W:'Fishmonger',Q:'Nessa',G:'Noll',J:'Hush',K:'Kit',E:'Ivo',Y:'Dad',Z:'Mrs. Fenn',X:'The ledger'})[row[0]],face=Number(row[1]);
   return textPages(key,speaker,face,row.slice(3))
 })
}
function textPages(key,speaker,face,text){
   const lines=[''];
   for(const word of text.trim().split(/\s+/)){
     const proposed=(lines.at(-1)+' '+word).trim();
     if(RidgeType.width(proposed)>544)lines.push(word);else lines[lines.length-1]=proposed
   }
   const pages=[];while(lines.length)pages.push({key,speaker,face,line:lines.splice(0,2).join('\n')});
   return pages
}
function localLine(speaker,text){
 moveFocus();
 dialogue={pages:textPages('townLamp',speaker,0,text),page:0,reveal:0,pageTime:clock,after:null};
 fx.cue('open');announce()
}
function announce(){live(dialogue.pages[dialogue.page].speaker+'. '+dialogue.pages[dialogue.page].line)}
// Keep the full interactive text after each insert. Rewinding a line
// must not replay the shot or invoke a reward callback a second time.
function showPage(){
 const a=dialogue,key=a.pages[a.page].key;
 const cue=HomeCue[key]||{gFuneral:'postLamps',sList:'postLine',tHand:flags.taken?'postPocket':'postFold',
  tReply:'postReply',tCrack:'postSleeve',tLetters:'postSeven',leafHome:'postArms',
  deepBelow:'postNote',mReply:'postTwo'}[key];
 if(cue&&!a.seen.has(key)&&!(key==='mAnswer'&&flags.heardRelays)){
   if(key==='mAnswer')flags.heardRelays=true;
   a.seen.add(key);
   if(key==='mWeight'&&media.matches)GameScore.wind?.();
   const filmId=key==='mReply'&&!scene?.snapshot?.().waited?'postTalk':cue;
   dialogue=null;
   if(playFilm(filmId,()=>{dialogue=a;a.pageTime=clock;fx.cue('open');announce()}))return;
   dialogue=a
 }
 announce()
}
function say(k,after){
 moveFocus();const names=[k].flat().map(s=>s==='eastStop'&&flags.taken?'eastTaken':s);
 if(voyage()===16&&!outing){
   for(const key of names.slice())names.push(...QuestLog.morning(growth,key))
 }
 dialogue={pages:names.flatMap(HomeExpand).flatMap(storyPages),page:0,reveal:0,pageTime:clock,after,seen:new Set()};
 fx.cue('open');showPage()
}
function advance(back){
 const a=dialogue,q=a.pages[a.page];
 if(back&&a.page===0)return;
 if(!back&&a.reveal<q.line.length){a.reveal=q.line.length;return}
 if(back||a.page+1<a.pages.length){
   a.page+=back?-1:1;a.reveal=0;a.pageTime=clock;fx.cue('page');showPage()
 }else{
   moveFocus();dialogue=null;fx.cue('close');a.after?.()
 }
}
function choose(title,choices,after){
 moveFocus();overlay={kind:'choice',title,choices,after,sel:0};live(title)
}
function challenge(kind,after){
 const mail=kind==='sort';moveFocus();
 overlay={kind,after,sel:0,steps:[],answer:[2,1,0],attempts:0,error:'',
  title:mail?'The last round':'The mill brake',choices:mail?['Bell Bridge','Clock tower','Blue door']:['One ring','Two rings','Three rings']};
 live(overlay.title);
}
function answer(k){
 const o=overlay;
 if(direction(k)){
   o.sel=(o.sel+direction(k)+o.choices.length)%o.choices.length;
   fx.cue('detent');o.error='';live(o.choices[o.sel]);return
 }
 if(k==='KeyX'&&o.steps){GameEffects.play('back');o.steps.pop();o.error='';return}
 if(!ok(k))return;
 if(o.kind==='choice'){GameEffects.play('accept');overlay=null;o.after(o.sel);return}
 if(o.sel!==o.answer[o.steps.length]){
   o.attempts++;fx.cue('empty');o.error=o.kind==='sort'?'That stop is out of order.':'The brake stays down.';
   if(o.attempts>=2)o.error+='   Try '+o.choices[o.answer[o.steps.length]]+'.';
   return
 }
 o.steps.push(o.sel);o.error='';fx.cue('brass');
 if(o.steps.length===3){overlay=null;fx.cue('turn');o.after()}
}
const api={c,im,keys,roam,routePrint,routeCard,
  get battleTravel(){return travel&&{...travel.status(),map:geography()}},
  get age(){return elapsed},
  trial(k,kind,name,text){
    const q=TrailGrowth.roam(growth,kind);
    if(!q||flags[k])return;
    Object.assign(q,{trial:k,alias:name,scale:k==='crownDeep'?8:k==='starIron'?5:3});
    groveBattle(q,won=>{if(won)localLine(name,text);save()})
  },
  watchBattle(){
    const q=TrailGrowth.roam(growth,'ray');
    if(!q||flags.watchWon)return;
    q.watch=true;flags.saw_ray=true;
    groveBattle(q,won=>{
      if(won)localLine('Last Watch','Inside the lamp is a brass star. You fasten it to the mast. Every traveler now carries 24 extra HP into battle.');
      save()
    })
  },
  crew:()=>!flags.joined&&!growth.harbor&&!growth.voyage?[0,1]:TrailGrowth.present(growth),
  workbench(){
    if(!canTrain())return localLine('Workbench','A torn strap, a bent needle. We’ll need a courier’s kit to put these to use.');
    teamBook.open(false,'gear',voyage()>=8?TrailGrowth.active(growth)[0]:0);pause(true,3)
  },get compass(){return compass},passage:{},localLine,chart:FieldChart(c,im),playFilm,music,sound,road,tip,live,save:checkpoint,done,flag,mark,ok,direction,say,choose,challenge,
  fight:groveBattle,backToWorks:()=>go('works'),hasDrawing:()=>!!copperRun?.cwLetter,book:mode=>{teamBook.open(false,mode);pause(true,3)},
  home:()=>go('title'),checkpoint:save,
  sail(data){Object.assign(flags,data);go(route[route.indexOf(stage)+1])},
  harbor:()=>{const paid=TrailGrowth.openHarbor(growth);if(flags.joined)TrailGrowth.joinPip(growth);save();return paid},
  get lineKey(){return dialogue?.pages[dialogue.page]?.key},
  reward,bonuses:()=>{
    const party=TrailGrowth.bonuses(growth);
    if(foe?.prepared)party.prepared=true;
    if(foe?.roam){party.roam=foe;party.fieldSize=foe.fieldSize}
    if(flags.beacon&&foe?.roam&&!foe.watch)party.prepared=true;
    party.crown=!!flags.crownDeep;
    if(flags.tideBow)for(const b of party)b.haste=(b.haste||0)+8;
    for(const b of party){
      b.power=(b.power||0)+(flags.starIron?8:0)+(flags.crownDeep?10:0)+(flags.fang?5:0);
      b.hp=(b.hp||0)+(flags.pearlArmor?18:0);
      if(flags.legacy?.[b.hero])b.signature=true
    }
    for(const [k,id,name,art] of [['tidePet','brine','Brine','dewEvo'],['emberPet','kindle','Kindle','cinderEvo']])
      if(flags[k]&&party.pets)party.pets.push({id,name,art,rank:3,evolved:true});
    if(flags.watchWon)for(const b of party)b.hp=(b.hp||0)+24;
    if(flags.rested)for(const b of party)b.haste+=12;
    for(const b of party){
      if(flags.echoRoute)b.power+=4;
      if(flags.lostMail)b.hp+=12;
      if(flags.fireKeeper)b[flags.leaveLamp?'hp':'haste']+=flags.leaveLamp?20:5
    }
    return party
  },
  fx:k=>['door','coin','chest','pickup'].includes(k)?GameEffects.play(k):fx.cue(k),step:()=>fx.step(keys.has('ShiftLeft')||keys.has('ShiftRight'),surface()),
  get reduced(){return media.matches},get zoom(){return zoom},get mute(){return mute},get mode(){return timing},
  finalMap:()=>dialogue?.pages[dialogue.page]?.key==='last'};
const center=(s,y,color=cream,gap=1,x=480)=>words(c,x,y,s,color,gap,.5);
function choices(o){
 const {paper,gold,mint,gradient,sweep,type,headline,banner,keys}=MenuInk(c,im);
 if(o.kind==='choice'){
   // A lower third keeps the speaker and the room visible above the decision.
   gradient(0,0,960,540,[[0,'#07051a32'],[.42,'#07051a4c'],[.63,'#09061af5'],[1,'#070417']]);
   sweep(1,128,363,706,64,-.024);
   banner(o.title,480,363,29,paper,560,.5);
   o.choices.forEach((s,i)=>{
     const x=265+430*i,on=o.sel===i;
     if(on)sweep(0,x-209,433,442,74,-.035);
     headline(s,x,425,328,on?40:34,-.032,on,.5)
   });
   keys([['A D','Choose'],['E','Confirm']]);
   return
 }
 const mail=o.kind==='sort',art=mail?im.road_survey:im.works;
 const pics=mail?[[.323,.64],[.613,.45],[.846,.75]]:[[.365,.22],[.715,.59],[.86,.53]];
 // The three locations remain the clues. Cut each view from its original painting.
 gradient(0,0,960,540,[[0,'#08061cc4'],[.5,'#130b22ef'],[1,'#060414']]);
 sweep(1,-74,78,685,99,-.059);
 headline(o.title,45,72,478,59,-.052);
 type(mail?'Trace the mailbag’s path, starting with the first pickup.':'Call the forge, then the cart, then the mill.',47,117,paper,0,861,2);
 const w=mail?277:338,h=mail?146:178;
 for(let i=0;i<3;i++){
   const on=i===o.sel,x=45+i*294,y=on?159:168;
   const [u,v]=pics[i];
   c.save();c.imageSmoothingEnabled=true;
   c.beginPath();c.moveTo(x+14,y);c.lineTo(x+281,y-6);c.lineTo(x+265,y+137);c.lineTo(x,y+143);c.closePath();c.clip();
   c.drawImage(art,art.width*u-w/2,art.height*v-h/2,w,h,x,y-6,282,149);
   if(!on)box(c,x,y-6,282,149,'#0b072c60');
   c.restore();
   if(on)sweep(0,x-30,321,343,65,-.032);
   headline(o.choices[i],x+139,317,226,on?36:31,-.032,on,.5)
 }
 type(mail?'ROUTE':'SIGNALS',54,374,mint,0,125,2);
 for(let i=0;i<3;i++){
   const filled=i<o.steps.length,x=289+i*245;
   type(filled?o.choices[o.steps[i]]:'—',x,374,filled?gold:'#a49ab6',.5,214,2);
   if(i)bead(c,x-123,381)
 }
 gradient(46,407,868,1,[[0,'#9b7a4933'],[.44,'#dbb99192'],[1,'#9b7a4933']],true);
 type(o.error||(mail?'From the blue door to the tower, then down to the river.':'Sable’s notes     Mill  1      Cart  2      Forge  3'),480,433,o.error?'#ff9586':gold,.5,850);
 keys([['A D','Select'],['E','Confirm'],['X','Undo']])
}
function titlePage(end=false){
 const {paper,gold,mint,gradient,sweep,type,headline,banner,key,keys}=MenuInk(c,im);
 const t=media.matches?0:stageTime;
 if(contents.shown&&!end){contents.draw();return}
 road.draw({id:'ridge'},t,t,!media.matches,true);
 gradient(0,0,960,540,[[0,'#08051de0'],[.32,'#12072155'],[.51,'#09072406'],[.66,'#07061a35'],[.8,'#08061bea'],[1,'#080515fc']]);
 gradient(0,0,566,540,[[0,'#09061ac4'],[.49,'#0a07197d'],[1,'#07061900']],true);
 if(end){
   type('MAGNUSOFT',480,20,gold,.5,330,5);
   c.drawImage(im['plates/name.png'],215,43,530,95);
   banner('The Seventh Minute',480,167,25,paper,558,.5)
 }else c.drawImage(im['plates/name.png'],166,55,628,113);
 if(end){
   sweep(1,-107,260,629,91,-.063);
   headline('End of Chapter I',40,250,397,53,-.054);
   banner('The road from Larkwell',43,310,26,gold,397);
   const rows=[['Bell Bridge',flags.bridgeWon?'Victory':'Earlier journal'],
     ['Copper Lift',flags.mineWon?'Victory':'Earlier journal'],
     ['Road victories',String(flags.fights||0)],['Time',timeText(elapsed)]];
   rows.forEach(([name,result],i)=>{
     type(name,44,337+i*32,paper);
     type(result,425,337+i*32,i<2?mint:gold,1)
   });
   type(TrailGrowth.summary(growth),44,465,gold,0,494);
   keys([['E','Chapter Two'],['X','Title']]);return
 }
 if(overlay)return;
 titleOptions.forEach((s,i)=>{
   const on=i===titleCursor,y=257+82*i;
   c.save();
   if(i===1&&!lastJourney)c.globalAlpha=.45;
   if(on){
     sweep(1,-94,y+17,530,75,-.053);
     sweep(0,-84,y+6,506,83,-.046)
   }
   headline(s,57,y,310,on?53:42,-.046,on);
   if(on)TideUI.cursor(c,34,y);
   c.restore()
 })
}
function startFromBook(n){
 if(!hasSave(n))return launchJourney(n);
 const chapter=StillCampaign.chapters[n-1].title;
 choose(chapter,['Resume','New game'],i=>{
   if(!i)return launchJourney(n);
   choose('Replace this journey and its progress?',['Cancel','New game'],j=>{
     if(!j)return contents.open(n);
     if(paused)pause(false);
     if(n===1)fresh();else shortcut(n,true)
   })
 })
}
function launchJourney(n){
 if(paused)pause(false);
 GameEffects.play('accept');
 if(n>1)return shortcut(n);
 if(!memory)return fresh();
 go(memory.stage==='end'?'bough':memory.stage,memory)
}
const contents=ChapterBook(c,im,api,n=>{
 const saved=n===1?memory:slots[n];
 if(!saved)return 0;
 if(saved.stage==='end')return 2;
 return Number(Object.keys(launches).find(j=>launches[j]===saved.stage))||1
},startFromBook);
function timeText(t){return floor(t/60)+':'+String(floor(t%60)).padStart(2,'0')}
function goal(){
 if(film)return film.title+'    ·    X   Skip scene';
 if(overlay&&(stage==='bough'||voyage()))return overlay.title;
 if(overlay)return overlay.kind==='sort'?'Trace the mail route on the three wheels.':overlay.kind==='signal'?'Signal the forge, the cart and the mill.':'Decide who will carry the letter.';
 return current()?.goal?.()||(stage==='end'?'Press E for The Lantern Grove.':'W S   Select     E   Confirm')
}
// Keep the four existing page numbers stable for the map, notes, party and guide.
const pages=['home','map','notes','party','guide','settings','controls','title','pets','chapters','quests'];
const questBook=QuestLog.book(api);
function questAccess(){
 return !travel&&voyage()>=9&&!film&&!combat&&!dialogue&&!overlay&&!outing&&['walk','complete'].includes(scene?.state().state)
}
function openQuests(){
 if(!questAccess())return;
 pause(true,10,paused);
 questBook.open(growth,scene.snapshot())
}
function openOuting(i,resume=false){
 if(!resume){
   if(QuestLog.locked(growth,i,scene.snapshot())||!TrailGrowth.embark(growth,i))return;
   pause(false)
 }
 moveFocus();
 outing=QuestLog.outing(api,growth,leaveOuting);
 outing.begin();
 save();mix()
}
function leaveOuting(finished){
 if(!outing||!TrailGrowth.goBack(growth))return;
 const name=outing.story.title;
 outing=null;moveFocus();save();mix();
 tip(name+(finished?' complete.    L   Afterword':' saved.    L   Continue quest'),4)
}
function replayQuest(i){
 const story=PersonalStories[i],r=growth.quests?.[i];
 if(r?.step!==3)return;
 pause(false);
 const again=()=>openQuests();
 if(!playFilm(story.id,again))say([story.id+'response'+r.reply,story.id+'end'],again)
}
const kennel=PostPets.menu(api);
function petAccess(){return !outing&&voyage()>=8&&!film&&!combat&&!dialogue&&!overlay&&scene?.state().state==='walk'}
function openPets(){if(petAccess()){kennel.open(growth);pause(true,8,paused)}}
const pauseView=PauseScreen(c,im);
let selectedPage='resume',option=0,backToMenu=false,credits=false;
function canTrain(){return stage!=='title'&&!film&&(!flags.broken||voyage()>=8)&&(flags.joined||growth.harbor)}
function menuItems(){
 const items=['resume'];
 if(stage!=='title'&&!film){
   if(canTrain())items.push('party');
   if(petAccess())items.push('pets');
   if(questAccess())items.push('quests');
   items.push('notes','map');
   if(sightings().length)items.push('guide')
 }
 items.push('settings','controls');
 if(stage!=='title'){
   if(!film&&!combat&&!overlay)items.push('chapters');
   items.push('title')
 }
 return items
}
function pauseState(){
 return {page:pages[tab],selected:selectedPage,items:menuItems(),option}
}
function fieldNotes(){
 const pages=(outing||scene)?.notes?.()||[
   ['Larkwell',stage==='ridge'?'My father rings the bell. Our house has a blue door.':'The town vanished. Dad wrote my name on Sable’s map.'],
   [stage==='coast'||stage==='bay'?'Last ferry':'',flags.ferry?'Nobody came across. Did Dad send word by post?':'Was Dad aboard the last ferry to Lantern Bay?'],
   [flags.boats?'Mail skiff':'','A broken claim ticket for the east arch.'],
   [tide.heard?'Tower bell':'','5:53 by the harbor clock. Six strokes, then a small tap.'],
   [flags.joined?'Night delivery':'',flags.taken?'Venn has the letter.':'Pip has the letter.'],
   [flags.pouch?'Copper wire':'','Two knocks to call Dad home. One means another minute.'],
   [flags.wheel?'Brake':'','Forge, cart, mill. A tag at each station gives its signal.'],
   [flags.fights?'Road victories':'',String(flags.fights||0)+'    '+['Veilcap','Pallbear','Glass Ray'].filter((_,i)=>flags['met_'+['parasol','coffin','ray'][i]]).join('   ·   ')]
 ].filter(r=>r[0])
 const note=!outing&&(travel||scene)?.neighborhoodNote?.();
 return note?[...pages.slice(-6),note]:pages
}
function travelingParty(d){
 const party=BellBattle.rules.party;
 // Before their introductions, the save already contains Sable and Pip's stats.
 const solo=stage==='ridge'&&['childhood','ridge','race','listen','gone','stranger','reply'].includes(d.id);
 const ids=d.heroes?d.heroes.map(id=>party.findIndex(([name])=>name.toLowerCase()===id)):
   flags.broken&&voyage()<8?[2]:solo?[0]:!flags.joined?[0,1]:TrailGrowth.active(growth);
 return ids.map((i,slot)=>{
   const [name,hp]=party[i],maxHP=d.maxHP?.[slot]??(hp+TrailGrowth.stats(growth,i).hp);
   return {name,maxHP,hp:d.party?.[slot]??maxHP}
 })
}
function journal(){
 if(tab===1&&!worldMap&&localMap()){
   const area=current();
   if(area.atlas)area.atlas();
   else api.chart(area.chart(),goal());
   return
 }
 if(tab===1){surveyor().chart(geography(),travel?.status()||bearing(),true);return}
 if(tab===10){questBook.draw();return}
 if(tab===9){contents.draw();if(overlay)choices(overlay);return}
 if(tab===8){kennel.draw();return}
 if(tab===4){fieldGuide.draw();return}
 if(tab===3){teamBook.draw(growth);return}
 const d=current()?.state?.()||{},chapter=voyage()||(stage==='bough'?2:1);
 const title=stage==='title',playing=!title&&!film;
 const place=(outing||travel||scene)?.place?.()||places[route.indexOf(stage)];
 const battle=!!d.heroes?.length;
 const lv=TrailGrowth.level(growth.xp);
 pauseView.draw({...pauseState(),credits,title,titleSettings,film,chapter,chapterTitle:places[route.indexOf(chapter===1?'title':launches[chapter])],
    copper:stage==='copper'&&!scene?.field,local:localMap(),location:battle?d.names.join(' & '):place,objective:goal(),party:playing?travelingParty(d):[],
    battle,tonics:d.tonics,level:lv,coins:growth.coins,growth,xp:growth.xp,
    points:TrailGrowth.points(growth),nextPoint:TrailGrowth.nextPoint(growth),
    elapsed,storeWorks,broken:flags.broken,notes:tab===2?fieldNotes():null,
    seen:sightings().length,timing,mute,zoom,fullscreen:!!document.fullscreenElement,reduced:media.matches})
}

function hudState(){
 const d=current()?.state?.()||{},q=film?.state()||dialogue?.pages[dialogue.page];
 return {stage,travel:travel?.status()||null,compass,film:film?{id:film.id,time:film.time,duration:film.duration,voiced:!!film.audio?.voiced}:null,mode:paused?'paused':film?'cinema':overlay?.kind||(dialogue?'dialogue':d.state||d.mode||stage),transition:!!transition,
    line:q?.line||d.line||'',speaker:q?.speaker||d.speaker||'',reveal:dialogue?.reveal??d.reveal,
    questMenu:paused&&tab===10?questBook.state():null,quest:outing?.hero??null,
    petMenu:paused&&tab===8?kennel.state():null,pause:paused?pauseState():null,goal:goal(),flags:{...flags},detail:d,elapsed,zoom,mute,timing,tab,mapView:paused&&tab===1?(worldMap||!localMap()?'world':'local'):null,checkpoint:(inQuick?slots[inQuick]:memory)?.stage||null,quick:!!inQuick,slot:inQuick||1,
    growth:structuredClone(growth),book:tab===3?teamBook.state():null,guide:tab===4?fieldGuide.state():null,
    titleMenu:stage==='title'?{options:titleOptions.slice(),selected:titleOptions[titleCursor],lastJourney}:null,chapterSelect:contents.shown?contents.selected:null,wildNear:wild?.active()?.kind||null,encounter:foe?.kind||null,monsters:travel?.status().patrols||wild?.all()||[],selection:overlay?.sel??titleCursor}
}
// Read the live objective so returning from battle or loading a save cannot
// leave an old instruction on screen. Childhood has its own objective band.
function nextStep(){
 if(paused||dialogue||overlay||combat||film||transition||wild?.active()||scene?.childhood)return '';
 if(['title','end','wire','register'].includes(stage))return '';
 if(stage==='ridge')return scene.state().id==='map'?scene.goal():'';
 if(travel&&!outing)return travel.reminder(()=>scene.goal());
 const state=current()?.state?.();
 if(state?.near&&state.monsters?.some(m=>m.slot===state.near))return '';
 if(!state)return '';
 if(stage==='tide'&&!outing&&state.mode!=='explore')return '';
 if(state.state&&!['walk','field'].includes(state.state)&&!isTown(stage))return '';
 return current().goal?.()||'';
}
function drawNext(){
 const task=nextStep();
 if(!task)return;
 const y=56,x=18,label='NEXT',pad=92;
 const scale=min(1,(960-x*2-pad)/max(1,RidgeType.width(task)));
 const w=pad+Math.ceil(RidgeType.width(task)*scale);
 c.save();
 box(c,x,y,w,33,'#090b22e6');
 box(c,x,y,3,33,sea);
 words(c,x+13,y+8,label,gold,1);
 c.translate(x+77,y+8);c.scale(scale,1);
 RidgeType.draw(c,task,0,0,cream);
 c.restore()
}
function draw(){
 TownCast.update(clock,media.matches,!!dialogue||!!overlay);
 const hideSkip=!film||paused||!!transition;
 if(skipFilm.hidden!==hideSkip)skipFilm.hidden=hideSkip;
 c.save();c.resetTransform();c.imageSmoothingEnabled=false;
 // Opaque pause pages don't have to repaint the field. Hide the separate
 // film surface while showing its exact exposure in the menu.
 if(paused&&tab!==3&&tab!==4){
   if(film)film.draw(film.time,false);
   journal();c.restore();return
 }
 if(film)film.draw(film.time,!paused&&!transition&&!(notice&&clock<until));
 else if(stage==='title'||stage==='end'){
   titlePage(stage==='end');
   if(stage==='title'&&slots[17]&&!contents.shown&&!overlay)MenuInk(c,im).type('N   Resume New Game +',935,20,cream,1)
 }
 else if(combat)combat.draw();
 else if(travel)travel.draw(!!dialogue||!!overlay);
 else if(stage==='mine'&&copperRun&&scene.state().state==='field'){
   scene.draw();
   if(!paused&&!dialogue)MenuInk(c,im).hint(26,494,'X','Copperworks')
 }
 else if(outing)outing.draw(!!dialogue||!!overlay);
 else if(stage==='wire'||stage==='register')scene.draw(!!overlay);
 else if(isRoad(stage))scene.draw(!!dialogue,wild?.draw);
 else scene.draw(!!dialogue||!!overlay);
 if(!travel&&!paused&&compass&&isRoad(stage)&&outdoors()){
   const p=bearing(),stop=scene.state().goal;
   const target=stop&&TideWorld.locate(stage,p.chapter,p.room,stop);
   surveyor().mini(geography(),p.x,p.y,p.heading,media.matches?0:clock,target)
 }
 if(!travel&&!paused&&!dialogue&&!overlay&&!combat&&wild?.active()){
    wild.drawAlert();
    const q=wild.active(),x=480;
    panel(c,x-296,38,592,49,false);gem(c,x-269,62,rose);
    center(q.label+'    ·    B   Study    ·    Avoid contact',55,cream)
 }
 if(dialogue){
   dialogue.reduced=media.matches;dialogue.time=clock;TideUI.speech(c,im,dialogue)
 }
 if(overlay)choices(overlay);
 if(paused)journal();
 if(notice&&clock<until&&!(outing||scene)?.busy?.()&&!paused&&!dialogue&&!overlay&&!combat&&!wild?.active()){
   const w=RidgeType.width(notice)+46,y=voyage()?70:scene?.interior?.()?(stage==='bough'?476:205):stage==='bough'?74:isRoad(stage)?95:17;
   panel(c,round(480-w/2),y,w,38,false);center(notice,y+11,cream)
 }else drawNext();
 fieldGain();
 if(transition){
    c.globalAlpha=min(1,transition.swap?1-transition.t/.32:transition.t/.24);
    box(c,0,0,960,540,'#080819')
 }
 c.restore()
}
function pause(open,section=0,nested=false){
 const wasPaused=paused;credits=false;worldMap=false;
 if(!open)titleSettings=false;
 if(!open||!wasPaused){
   selectedPage='resume';option=0;pauseView.reset()
 }
 paused=open;tab=open?section:0;backToMenu=nested;
 if(open&&section)selectedPage=pages[section];
 if(open&&section===5)option=0;
 moveFocus();
 if(wasPaused!==open){current()?.pause?.(open);mix()}
 if(open&&section===3&&['shop','harbor'].includes(teamBook.state().mode))GameEffects.play('shop');
 else PauseChimes.play(!open?'resume':!wasPaused?'open':section?'enter':'back',mute);
 if(!open){live('');return}
 const context=stage==='title'?'Title screen.':film?'Film paused.':goal();
 if(section===4)return; // The guide announces the focused creature and its move.
 if(section){live(section===7?'Return to title? E confirms. X cancels.':pauseView.label(pages[section])+'. X goes back. H resumes.');return}
 live('Paused. '+context+' '+pauseView.label(selectedPage)+'. W and S to select. E confirms. H resumes.')
}
function leavePage(){pause(backToMenu)}
function returnToTitle(){pause(false);go('title')}
function openParty(){
 if(stage==='title'||film)return;
 if(flags.broken&&voyage()<8){tip('Pip is on his own. The others still have their gear.');return}
 if(!canTrain()){tip('Party training opens when Pip joins.');return}
 teamBook.open(!!current()?.locked?.(),growth.harbor&&!flags.joined?'gear':'training',voyage()>=8?TrailGrowth.active(growth)[0]:undefined);
 pause(true,3,paused)
}
function openGuide(){
 if(stage==='title'||film||(!paused&&(dialogue||overlay)))return;
 const known=sightings();
 if(!known.length){if(!paused)tip('Look for a creature on the post road.');return}
 const focus=current()?.study?.()||{id:wild?.active()?.kind};
 if(fieldGuide.open(known,focus,growth.clears,media.matches,paused)!==false)pause(true,4,paused)
}
function menuKey(k){
 const back=k==='KeyX'||k==='Escape';
 if(tab===5&&(credits||k==='KeyC')){
   if(k==='KeyC'||back||ok(k)){
     credits=!credits;PauseChimes.play(credits?'enter':'back',mute);
     live(credits?'Music by Jonathan Shaw. Sound effects by Kenney and Peludo. X to return.':'Settings')
   }
   return
 }
 if(tab===7){
   if(back)pause(true);
   else if(ok(k)||k==='KeyR')returnToTitle();
   return
 }
 if(k==='KeyR'&&stage!=='title'){returnToTitle();return}
 if(back){pause(!titleSettings&&tab!==0);return}
 const dy=Number(k==='KeyS')-Number(k==='KeyW');
 if(tab===5){
   if(dy){option=(option+4+dy)%4;PauseChimes.play('step',mute);live(pauseView.setting(option));return}
   const delta=Number(k==='KeyD'||ok(k))-Number(k==='KeyA');
   if(!delta)return;
   if(option===2){
     zoom=(zoom+3+delta)%3;preferences();live('Walking view. '+['Wide','Near','Close'][zoom])
   }else press(['KeyM','KeyT',null,'KeyF'][option]);
   if(option===2)PauseChimes.play('enter',mute);
   return
 }
 if(tab){if(ok(k))pause(true);return}
 const items=menuItems();
 if(dy){
   selectedPage=items[(items.indexOf(selectedPage)+dy+items.length)%items.length];
   PauseChimes.play('step',mute);live(pauseView.label(selectedPage));return
 }
 if(!ok(k))return;
 if(selectedPage==='resume')pause(false);
 else if(selectedPage==='party')openParty();
 else if(selectedPage==='pets')openPets();
 else if(selectedPage==='quests')openQuests();
 else if(selectedPage==='guide')openGuide();
 else if(selectedPage==='chapters'){pause(true,9,true);contents.open(voyage()||(stage==='bough'?2:1))}
 else pause(true,pages.indexOf(selectedPage),true)
}

// Use the actual roster, including split parties and the return journey.
const voices=['Venn','Sable','Pip','Morrow','Orrik','Vesper','Noll','Hush'];
const roadsideCast='VSPMCAGJ';
const roadsides={
 1:[{"id":"road01a","when":"","lines":["S0 Your heel’s bleeding.","V0 Shoes are new.","S0 Give me the left one.","V0 You carry sticking plaster?","S0 Linen tape. Hold your sock up. You’re getting the north coast of a rather expensive map."]},
  {"id":"road01b","when":"","lines":["P0 Ever run a footrace?","V0 School sports. Came last.","P1 At Redpost you post yourself a letter and run home. You win if you beat the post.","V0 Anyone ever beat you?","P0 There’s a girl with a pony I’d like to see on foot."]}],
 2:[{"id":"road02c","when":"taken","lines":["P0 Is that a boat?","V0 It’s my letter. Dad used to fold them on the ferry. I could never do the last fold.","P0 Give it here.","V0 You know how?","P0 No. I want to learn too."]},
  {"id":"road02a","when":"","lines":["P0 If we meet a patrol, let me talk.","V0 You’ve been practising.","P0 Eleven days in the tray. Very poor service. I can be indignant about that for miles."]},
  {"id":"road02b","when":"","lines":["M0 Will you take this brush a moment?","P0 Oh. There’s a little heel painted on the handle.","M0 The first shoe I ever wore. Traditionally you put your own sign on the last lamp you make.","P0 You could do a portrait.","M1 And have my relations quarrel over which one?"]}],
 3:[{"id":"road03a","when":"","lines":["P0 Morrow, that woman’s come back.","M0 I know. I’ve been trying to get away.","P0 She’s brought you something in a bowl.","M0 I was hoping to eat it somewhere I could cry in peace.","P0 I’ll tell her the bowl needs washing."]},
  {"id":"road03b","when":"","lines":["S0 A bearing, please.","C0 East by south.","S0 In Rillport you say, “East by south, if you’ll look.”","C0 Waste of breath.","S1 See that spit of rock?","C0 East. If you’ll look."]}],
 4:[{"id":"road04a","when":"","lines":["M0 I was married in a coat that colour once.","P3 You were married?","M0 Forgive me. I married two people. I was the one with the book.","P0 I had you halfway up the aisle.","M1 It was a pleasant walk."]},
  {"id":"road04b","when":"","lines":["A0 There. Did you hear the pail?","C0 Fourth beat. Bit late.","A1 The sisters at the washhouse say the choir comes in early.","C0 Move the washhouse nearer.","A0 Oh, I shall enjoy having you at rehearsal."]}],
 5:[{"id":"road05a","when":"","lines":["A0 You hum when you read.","S0 I don’t.","A0 You go up a little at every river. I’ve been following the road with my eyes shut.","S0 Which fork did I take?","A1 Left. There’s a waterfall.","S1 That was a sneeze."]},
  {"id":"road05b","when":"","lines":["G0 Do you want your spoon back?","M0 Eventually.","G0 Only it’s nice to have a matching pair.","M0 Keep it till breakfast. And if that’s my pocket watch I hear, it needs winding."]}],
 6:[{"id":"road06a","when":"owner","lines":["G0 I’ve a wet patch under my arm.","A0 That’s where I had the addresses. You put your arm round me.","G3 Have I rubbed somebody off?","A0 Only the last house. Hold still, I can read it on you."]},
  {"id":"road06b","when":"!owner","lines":["G0 Do you suppose Kit’s mother’s got as far as the corner house?","P0 I expect so.","G0 I hope she’s asked after his wife.","P0 Old friend?","G0 No. He’s got a new one and I want to know who."]},
  {"id":"road06c","when":"","lines":["C0 Who’s been burning orange peel?","P0 Runners on the night round. Means the grower gets one late parcel forgiven.","C0 Does it work?","P0 Of course it doesn’t. Give me the other half."]}],
 7:[{"id":"road07a","when":"","lines":["J0 How long is a walk?","P0 To where?","J0 The walks people take after supper.","P0 Oh. Till you’re cold, usually.","J0 And if it’s warm?","P1 We’ll have to try one and see."]},
  {"id":"road07b","when":"","lines":["V0 Do I smell of smoke?","S0 Yes.","V0 Give me your opinion of this collar.","S0 Venn. He’s going to put his arms round you before he gets a look at the collar.","V0 That’s when he’ll smell the smoke.","S0 Here. Rub a little of this on your neck."]}],
 8:[{"id":"road08a","when":"","lines":["P0 Up the hill. Past the school.","P0 There used to be a dog on this round.","P4 I’d give him the whole of my lunch today."]},
  {"id":"road08b","when":"","lines":["V0 The hand you let go. Do you know whose it was?","P0 I don’t know.","V0 Here. Try mine.","P0 Yours is bigger.","V0 You can have it till we find the right one."]}],
 9:[{"id":"road09a","when":"scarf","lines":["P0 You’re rubbing your neck raw.","V0 The scarf was a present. I was supposed to keep it on in a draught.","P0 Here. You can borrow mine.","V0 He’ll think I’ve got somebody else knitting for me.","P1 Let him worry."]},
  {"id":"road09b","when":"!scarf","lines":["P0 What did you put on the back of the note?","V0 It was private.","P0 I know. I stood right there and watched you turn it over.","V1 You’ve lasted a lot longer than I thought you would."]},
  {"id":"road09c","when":"","lines":["S0 If you’re going to ask me about the roof, do it now.","V0 I wasn’t.","S0 I thought you might.","V0 How’d you get up?","S4 I was downstairs when the water came. I walked straight out onto it."]}],
 10:[{"id":"road10a","when":"chartPublic","lines":["S0 Did you see the pilot with my chart?","V0 He’d got it pinned up.","S0 He’d drawn a great ugly cross over the steps.","V0 Good place to put one.","S0 Yes. Give me a moment to get used to it."]},
  {"id":"road10b","when":"!chartPublic","lines":["P0 I put the chart inside my shirt in case it rained.","S0 Oh, Pip.","P0 It was perfectly dry when I handed it over.","S0 You’ve got a small island just under your chin."]},
  {"id":"road10c","when":"","lines":["M0 Would you mind taking a larger step?","P0 I’m trying to walk at your pace.","M0 So am I at yours. We’ve nearly stopped."]}],
 11:[{"id":"road11a","when":"","lines":["P0 Are those crumbs in your pocket?","M0 The small ones were hungry.","P0 How many lunches do you need?","M0 One. Cut very carefully."]},
  {"id":"road11b","when":"","lines":["A0 Again, please.","C0 It’s a bad bearing. There’s nothing to hear.","A0 I can hear two notes. The high one’s getting further away.","C3 Give me that tube.","A1 You may borrow it if you say what I said.","C0 Again, please."]}],
 12:[{"id":"road12a","when":"","lines":["C0 You always peel your apple in one long strip?","M0 My mother said you could throw it over your shoulder and it would land in the shape of your sweetheart’s initial.","C0 What did you get?","M1 Usually a snail. I kept an eye on the garden."]},
  {"id":"road12b","when":"","lines":["P0 You can put your feet up on me.","G0 They tend to spread.","P0 I’ve had worse.","G0 That’s the nice thing about a friend in the post. You’ve had nearly everything."]}],
 13:[{"id":"road13a","when":"witnessFirst","lines":["A0 I was afraid I’d miss my cue when Bess started speaking.","G0 I saw her take your hand.","A0 She had her thumb on my pulse. It slowed right down.","G0 Whose?","A0 Mine."]},
  {"id":"road13b","when":"!witnessFirst","lines":["A0 I’ve worn a groove in my thumbnail.","G0 From finding the place on the cylinder?","A0 I kept checking it in my pocket. Even after I’d played it.","G0 I can keep it for you. You can check on me instead."]},
  {"id":"road13c","when":"","lines":["J0 Request for temporary relief.","P0 Granted. How long?","J0 Till I get to the end of this orange.","P0 Take your time.","J1 It has a great many pieces."]}],
 14:[{"id":"road14a","when":"handRoute","lines":["J0 An amendment from the third house.","P0 Go on.","J0 They’d like the pencil back.","P0 We left them one.","J0 They’d like the long one back.","P1 I know that house."]},
  {"id":"road14b","when":"!handRoute","lines":["J0 The other sheet is moving.","P0 What does it say?","J0 Someone has drawn a cat. It takes up most of the street.","P0 I know that house.","J1 So do I."]},
  {"id":"road14c","when":"","lines":["V0 I thought you were coming to bed.","S0 I am. I’m drawing the steps from memory.","V0 How many?","S0 Depends how high the water is.","V0 Move the candle over. I’ll stay up with you."]}],
 15:[{"id":"road15a","when":"","lines":["G0 Will your father mind if I sit on the floor?","V0 He’ll get you a chair.","G0 I’m rather wide when I’m comfortable.","V1 He’ll get you two."]},
  {"id":"road15b","when":"","lines":["M0 A question of professional courtesy. Who’s looking after you?","J0 My duties are covered.","M0 I meant your cuff. It’s hanging by a thread.","J0 Can you make small stitches?","M1 Exceedingly small."]}],
 16:[{"id":"road16a","when":"waited","lines":["P0 I tried that board on the step.","V0 Loud, isn’t it?","P0 Your dad came straight down.","V0 How’d he look?","P1 Barefoot."]},
  {"id":"road16b","when":"!waited","lines":["P0 Did you tell your dad about my window?","V0 Yes.","P0 He’s been over with a tape measure.","V0 He’ll be making you a stool.","P1 He’s making one for himself. He wants to watch the races."]},
  {"id":"road16c","when":"","lines":["J0 I am going for a walk.","M0 Is it cold out?","J0 A little.","M0 Shall I come?","J1 Yes. I should like to walk very slowly."]}]
};
let lastWord='',lastRemark=-100;
function company(){
 if(paused||transition||film||overlay||dialogue||combat||outing||scene?.childhood||['title','end','wire','register','bridge','mine'].includes(stage))return;
 const trip=travel?.status(),d=current()?.state?.();
 if(trip?.atlas||trip?.below||(!trip&&!['travel','walk','field','town','explore','interior'].includes(d?.state||d?.mode))||scene?.busy?.())return;
 const n=TrailGrowth.chapterOf(growth)||1;
 const rest=trip?.cabin?'ship':/inn|loft|galley|kitchen|lodge|bedroom/i.test(d?.name||d?.room||'')?'inn':'road';
 const crew=api.crew().filter(i=>voices[i]);if(!crew.length)return;
 const count=Number(flags['talk_'+n]||0);
 const choices=(roadsides[n]||[]).filter(({id,when,lines})=>{
   if(id==='road08a'&&crew.includes(0))return false;
   if(when&&(when[0]==='!'?flag(when.slice(1)):!flag(when)))return false;
   return lines.every(row=>crew.includes(roadsideCast.indexOf(row[0])))
 });
 if(!choices.length)return;
 const {lines,id}=choices[count%choices.length];
 return {id,lines,n,rest}
}
function talk(){
 const q=company();if(!q)return;
 const {lines,n}=q;
 flags['talk_'+n]=Number(flags['talk_'+n]||0)+1;
 moveFocus();lastRemark=clock;
 const pages=lines.flatMap(row=>textPages('townLamp',voices[roadsideCast.indexOf(row[0])],Number(row[1]),row.slice(3)));
 dialogue={pages,page:0,reveal:0,pageTime:clock,after:null,seen:new Set()};
 fx.cue('open');announce()
}
function roadside(){
 if(clock-lastRemark<48||stageTime<7||notice&&clock<until||earned||wild?.active())return;
 const q=company();if(!q)return;
 const tag=stage+q.rest;if(lastWord===tag)return;
 lastWord=tag;lastRemark=clock;
 const opening=q.lines[0];
 tip(voices[roadsideCast.indexOf(opening[0])]+'   '+opening.slice(3)+'    0   Talk',4.4)
}

function press(k){
 if(k==='Digit0'){talk();return}
 if(paused&&['KeyM','KeyT','KeyF','Equal','Minus','NumpadAdd','NumpadSubtract'].includes(k))PauseChimes.play('enter',k==='KeyM'?!mute:mute);
 if(k==='KeyF'){
    try{const req=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
      req?.catch(()=>tip('Full screen unavailable.'))}catch{tip('Full screen unavailable.')}return
 }
 if(k==='KeyM'){mute=!mute;mix();preferences();tip(mute?'Sound off':'Sound on',1.2);return}
 if(k==='KeyT'){timing=timing==='wait'?'active':'wait';preferences();tip('Battle timing   '+timing,1.5);return}
 if(['Equal','Minus','NumpadAdd','NumpadSubtract'].includes(k)){
    zoom=max(0,min(2,zoom+(['Equal','NumpadAdd'].includes(k)?1:-1)));
    preferences();tip('Walking view   '+['Wide','Near','Close'][zoom],1.2);return
 }
 if(transition)return;
 if(k==='KeyN'&&stage==='morning'&&!paused&&!dialogue&&!film&&!overlay&&!combat&&!travel&&scene.snapshot?.()?.completed){
   const legacy=Array.from({length:8},(_,i)=>!!(growth.clears['vow'+i]||flags.legacy?.[i]));
   return choose(slots[17]?'Replace the New Game + journey?':'Start New Game + in a separate slot?',['Cancel','Begin'],j=>{
     if(!j)return;
     inQuick=17;flags={legacy,plus:true,tidePet:!!flags.tidePet,emberPet:!!flags.emberPet};
     growth=TrailGrowth.restore();elapsed=0;tide={};seed=crypto.getRandomValues(new Uint32Array(1))[0];go('ridge')
   })
 }
 if(k==='KeyG'&&!combat&&!film&&!overlay&&!dialogue){
   compass=!compass;preferences();live(compass?'Small map on':'Small map off');return
 }
 if(!paused&&!combat&&!dialogue&&!film&&!overlay){
   if(travel&&['KeyU','KeyV','KeyI','KeyB','Tab','KeyX','KeyY'].includes(k)&&!(travel.inTown&&k==='KeyY')){
      travel.key(k);return
   }
   if(!travel&&outdoors()&&(k==='Tab'||k==='KeyX'&&townGate&&townGate.id===scene.townHub?.()||k==='KeyZ'&&isRoad(stage)&&scene.state().mounted)){
     const aboard=isRoad(stage)&&scene.state().mounted;
     setOut();
     if(aboard){if(k==='KeyZ')travel.board(null,true);else travel.key('KeyV')}
     return
   }
 }
 if(paused&&tab===9){
   if(overlay){
     if(k==='KeyX'||k==='Escape'){overlay=null;contents.open(contents.selected)}
     else answer(k)
   }else if(k==='KeyH'||k==='KeyP'){contents.close();pause(false)}
   else if(k==='KeyX'||k==='KeyC'||k==='Escape'){contents.close();pause(true)}
   else contents.key(k);
   return
 }
 if(k==='KeyH'||k==='KeyP'){if(contents.shown)contents.close();pause(!paused);return}
 if(paused&&tab===1&&k==='Tab'&&localMap()){
   worldMap=!worldMap;PauseChimes.play('step',mute);
   live(worldMap?'World atlas':'Local map');score();return
 }
 if(paused&&tab===10){questBook.key(k,leavePage,openOuting,replayQuest);return}
 if(k==='KeyL'&&(!paused||!tab)&&questAccess()){openQuests();return}
 if(paused&&tab===8){if(!kennel.key(k))leavePage();return}
 if(k==='KeyC'&&(!paused||!tab)&&petAccess()){openPets();return}
 if(paused&&tab===4){
   if(!fieldGuide.key(k))leavePage();
   else if(direction(k)||ok(k))PauseChimes.play(ok(k)?'enter':'step',mute);
   return
 }
 if(paused&&tab===3&&!['KeyJ','KeyY'].includes(k)){
   if(k==='KeyK'||!teamBook.key(k,growth))leavePage();
   return
 }
 if(paused&&tab===7){menuKey(k);return}
 if(k==='KeyB'){openGuide();return}
 if(k==='KeyK'){openParty();return}
 if((k==='KeyY'||k==='KeyJ')&&!film&&stage!=='title'){
   const page=k==='KeyY'?1:2;
   pause(true,tab===page?0:page);return
 }
 if(paused){menuKey(k);return}
 if(k==='Escape'&&!(stage==='title'&&(overlay||contents.shown))){pause(true);return}
 if(film){if(k==='KeyX'||k==='Space'||(k==='Enter'&&document.activeElement===skipFilm))endFilm(true);return}
 if(overlay){
   if(stage==='title'&&(k==='KeyX'||k==='Escape')){
     const fromBook=!overlay.start;overlay=null;
     if(fromBook)contents.open(contents.selected);else titleCursor=1;
     return
   }
   answer(k);return
 }
 if(dialogue){if(ok(k)||k==='KeyX')advance(k==='KeyX');return}
 if(stage==='title'){
   if(k==='KeyN'&&slots[17]&&!contents.shown)return launchJourney(17);
   if(/^Digit[1-9]$/.test(k)){if(contents.shown)contents.close();launchJourney(Number(k.at(-1)));return}
   if(contents.shown){contents.key(k==='Escape'?'KeyX':k);return}
   if(k==='KeyC'){contents.open();return}
   if(k==='KeyO'&&!media.matches){playFilm('opening',()=>{live('Title menu. E to confirm.');stageTime=0});return}
   const step=direction(k);
   if(step){
     titleCursor=(titleCursor+titleOptions.length+step)%titleOptions.length;
     if(!lastJourney&&titleCursor===1)titleCursor+=step;
     GameEffects.play('cursor');live(titleOptions[titleCursor]);return
   }
   if(ok(k)){
     if(titleCursor===0){
       if(!memory)launchJourney(1);
       else{
         choose('Start over and replace the main save?',['Cancel','Start over'],j=>{
           if(j)fresh();else titleCursor=1
         });
         overlay.start=true
       }
     }
     else if(titleCursor===1&&lastJourney)launchJourney(lastJourney);
     else if(titleCursor===2){titleSettings=true;pause(true,5)}
   }
 }else if(stage==='end'){if(ok(k))go('bough');else if(k==='KeyX')go('title')}
 else if(stage==='mine'&&k==='KeyX'&&copperRun&&scene.state().state==='field')go('copper');
 else current()?.key(k)
}
function tick(dt){
 if(document.hidden)return;
 if(paused){if(tab===10)questBook.tick(dt);else if(tab===8)kennel.tick(dt);else if(tab===4)fieldGuide.tick(dt,media.matches);else if(tab===3)teamBook.tick(dt,media.matches);else if(!tab&&!media.matches)pauseView.tick(dt);return}
 clock+=dt;
 if(transition){
    transition.t+=dt;
    if(!transition.swap&&transition.t>=.24){
       const {to,resume}=transition;transition.swap=true;transition.t=0;start(to,resume)
    }else if(transition.swap&&transition.t>=.32){transition=null;if(film)rollSound()}
    return
 }
 stageTime+=dt;
 if(floor(clock*6)!==floor((clock-dt)*6)){
   if(!started||film||combat||stage==='title'||stage==='end'||mute||musicFor()==='atb')GameEffects.ambience(null);
   else{
     const place=current(),d=place?.state?.()||{},room=d.name||d.room||stage;
     const indoors=!!place?.interior?.(),trip=travel?.status(),h=trip?.deck||d.inside||d;
     const points=Array.isArray(d.points)?d.points:(Array.isArray(d.targets)?d.targets:[]).filter(Array.isArray).map(([id,x,y])=>({id,x,y}));
     const focus=points.find(q=>/bell|lamp|wheel|mill|falls|water|pump|engine|gear|valve|ferry/i.test(q.id));
     const kind=room+' '+(focus?.id||'');
     const mode=trip?.cabin||/copper|works|forge|engine|pump|gear|valve|mill|station|rail/i.test(kind)?'mill':
       trip?.mode==='boat'||/salt|brook|bay|quay|shore|pier|dock|ferry|canal|water|falls|tide|rill/i.test(kind)?'water':
       /lamp|bell|abbey|tower|lane|street/i.test(kind)?'bell':'wind';
     const x=(focus?.x??(trip?.cabin?480:!travel&&isRoad(stage)?766:600))-(h.x??600),y=(focus?.y??340)-(h.y??340);
     GameEffects.ambience(mode,x,Math.hypot(x,y),indoors)
   }
 }

 if(earned&&!film&&!dialogue&&!overlay&&!combat&&(earned.remaining-=dt)<=0)earned=null;
 if(!film&&(stage==='title'||stage==='end'))return;
 if(stage!=='title')elapsed+=dt;
 if(film){
    film.time+=dt;
    if(film.audio)film.time=max(film.time,film.ac.currentTime-film.audio.anchor);
    if(film.time+1e-7>=film.duration)endFilm();
    return
 }
 if(dialogue){
   dialogue.reveal=min(dialogue.pages[dialogue.page].line.length,max(dialogue.reveal,1+floor((clock-dialogue.pageTime)*49)));
   if(travel)travel.ambient(dt);
   else if(stage==='bough'||stage==='copper'||voyage())(outing||scene).ambient(dt);
   else if(isTown(stage)||stage==='register'||stage==='wire'||isRoad(stage))scene.tick(dt)
 }else if(!overlay){current().tick(dt);roadside()}
 if(wild&&!combat&&!travel&&!dialogue&&!overlay&&!transition&&!film){
    const hit=wild.tick(dt,scene.state());
    const q=wild.active();
    if(q&&!flag('saw_'+q.kind))mark('saw_'+q.kind);
    if(hit)engage(hit)
 }
}
const validKeys=new Set(['Digit0','KeyW','KeyA','KeyS','KeyD','KeyE','KeyF','KeyZ','KeyX','KeyM','KeyT','KeyR','KeyQ','KeyY','KeyP','KeyJ','KeyH','KeyK','Escape','Space','Enter','NumpadEnter','ShiftLeft','ShiftRight','Tab','Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Equal','Minus','NumpadAdd','NumpadSubtract']);
for(const k of ['KeyV','KeyG','KeyI'])validKeys.add(k);validKeys.add('KeyL');validKeys.add('KeyC');validKeys.add('KeyB');validKeys.add('KeyO');validKeys.add('KeyU');validKeys.add('KeyN');
addEventListener('keydown',e=>{
 const k=e.code;
 if(!validKeys.has(k)||e.metaKey||e.ctrlKey||e.altKey)return;
 e.preventDefault();if(e.repeat)return;
 unlock();
 if(!film&&!paused&&!dialogue&&!transition&&!overlay)keys.add(k);
 press(k);score();draw()
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>{keys.clear();last=null});
document.addEventListener('visibilitychange',()=>{
 keys.clear();last=null;
 if(document.hidden&&!paused&&(film||!['title','end'].includes(stage))&&!transition)pause(true);
 mix()
});
function frame(ts){
 const dt=last==null?0:min(.075,max(0,(ts-last)/1000));last=ts;
 if(!document.hidden){tick(dt);score();draw()}
 requestAnimationFrame(frame)
}
mix();window.sliceState=hudState;el('loading').remove();draw();window.sliceReady=true;
requestAnimationFrame(frame);
})();
