/* STILLWORLD · The Seventh Minute
   A single input, save and animation loop for the entire chapter. */
(async function(){
'use strict';
const el=id=>document.getElementById(id),canvas=el('view'),im={},c=canvas.getContext('2d',{alpha:false});
const keys=new Set(),storageKey='magnusoft.stillworld.minute.1',prefsKey=storageKey+'.settings';
const media=matchMedia('(prefers-reduced-motion: reduce)');
const {panel,words,gem,diamond,box,bead}=TideUI,gold='#ffd58a',cream='#fff1d6',sea='#92eadf',rose='#ffa890';
const {min,max,floor,round}=Math;
const route=['title','ridge','coast','bay','tide','post','east','bridge','register','north','works','mine','wire','end','bough','sound','cantor','quay','city','spire'];
const places=['The Seventh Minute','The Road Home','The west road','Lantern Bay','The Tide Room','The sorting shed','The post road','Bell Bridge','The east arch','The mill road','Cinderwick','The Copper Lift','The copper line','The Seventh Minute','The Lantern Grove','The Sounding Line','The Long Rest','Lost Property','The Night Clerk','One Good Evening'];
const voyage=()=>({sound:3,cantor:4,quay:5,city:6,spire:7})[stage]||0;
const isRoad=stage=>['coast','east','north'].includes(stage);
const isTown=stage=>['bay','post','works'].includes(stage);
const ok=code=>['KeyE','Space','Enter','NumpadEnter','KeyZ'].includes(code);
const direction=k=>Number(['KeyD','KeyS'].includes(k))-Number(['KeyA','KeyW'].includes(k));
async function load(){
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
try{await Promise.all([load(),PauseLettering.loaded.catch(()=>{})])}catch(e){el('loading').textContent='An illustration could not load. Open the complete offline file.';throw e}
const road=OpeningView(c,im),music=StillSound(),sound=BattleSound(),fx=TideAudio;
let storeWorks=true;
function get(k){try{return JSON.parse(localStorage.getItem(k))}catch{storeWorks=false;return null}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{storeWorks=false;return false}}
function valid(s){return s?.version===1&&route.slice(1).includes(s.stage)&&s.flags&&Number.isFinite(s.elapsed)}
let memory=get(storageKey);if(!valid(memory))memory=null;
// Each starting chapter gets its own continuous journey, including later chapters.
const launches={2:'bough',3:'sound',4:'cantor',5:'quay',6:'city',7:'spire'};
const quickKeys={2:storageKey+'.grove',3:storageKey+'.sound',4:storageKey+'.cantor',5:storageKey+'.quay',6:storageKey+'.city',7:storageKey+'.spire'};
const slots={};
let inQuick=0;
for(const [n,key] of Object.entries(quickKeys)){
 const save=get(key);
 if(valid(save)&&route.indexOf(save.stage)>=route.indexOf(launches[n]))slots[n]=save
}
let settings=get(prefsKey)||{},zoom=[0,1,2].includes(settings.zoom)?settings.zoom:1,mute=!!settings.mute,timing=settings.timing==='active'?'active':'wait';
const preferences=()=>put(prefsKey,{zoom,mute,timing});
let stage='title',scene=null,wild=null,combat=null,foe=null,dialogue=null,overlay=null,paused=false,tab=0;
let flags={},seed=0,tide={},elapsed=0,clock=0,stageTime=0,last=null,transition=null,notice='',until=0,titleCursor=0,started=false;
let film=null;
// First entry gives the score and the valley the first word. Returning
// players and chapter shortcuts keep immediate access to their journals.
let prelude=!memory&&!Object.values(slots).some(Boolean)&&!media.matches;
let growth=TrailGrowth.restore();
const teamBook=PartyPage(c,im,()=>{save();current()?.refresh?.()});
const current=()=>combat||scene;
function playFilm(id,resume){
 if(media.matches||film)return false;
 moveFocus();
 film={...ChapterCinema(api,id),resume,time:0,ac:null,gain:null};
 live(film.title+'. X to skip.');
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
 if(flag('mineIntro')||flag('mineWon')||stage==='mine')known.push('slag','whistle');
 for(const id of ['warden','lacewing','choir','breaker','inspector','regent'])if(flag('saw_'+id))known.push(id);
 if(flag('saw_whistle')&&!known.includes('whistle'))known.push('whistle');
 return known
}
const tip=(text,seconds=3)=>{notice=text;until=clock+seconds;live(text)};
const flag=k=>flags[k];
const musicFor=()=>combat||stage==='mine'||stage==='bridge'?'atb':stage==='tide'?'room':'road';
function mix(){
  const score=musicFor(),stop=paused||document.hidden||!started||!!film;
 if(film?.ac){
   const a=film.ac;
   film.gain.gain.setTargetAtTime(mute?0:1,a.currentTime,.015);
   (paused||document.hidden?a.suspend():a.resume()).catch(()=>{})
 }
  for(const a of [music,fx,sound])a.mute(mute);
  music.pause(stop||score!=='road');fx.pause(stop||score==='atb');sound.pause(stop||score!=='atb')
}
function unlock(){
 if(started)return;
 started=true;music.start();fx.start();sound.unlock();mix()
}
function save(){
 if(stage==='title')return;
 const state=scene?.state?.(),pos=isTown(stage)&&state?{x:state.x,y:state.y,dir:state.dir,inside:state.inside}:null;
 const next={version:1,stage,grove:scene?.snapshot?.(),flags:{...flags},seed,tide:{...tide},elapsed,pos,growth:structuredClone(growth)};
 if(inQuick){slots[inQuick]=next;put(quickKeys[inQuick],next)}
 else {memory=next;put(storageKey,memory)}
}
function mark(k,data={}){flags[k]=true;Object.assign(flags,data);if(k==='joined'&&growth.harbor)TrailGrowth.joinPip(growth);save()}
function reward(id){
 const slot=foe?.slot||id,receipt=TrailGrowth.award(growth,id,slot);
 if(!receipt)return null;
 if(flags.rested)delete flags.rested;
 if(foe)mark(slot,{fights:(flags.fights||0)+1,['met_'+id]:true});
 else mark(id+'Won');
 live('Victory. '+receipt.xp+' XP. Found '+receipt.name+'.'+(receipt.up?' Level '+receipt.level+'.':''));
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
function shortcut(n){
 inQuick=n;
 const saved=slots[n];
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
 endFilm(true,true);
 scene?.destroy?.();combat?.destroy?.();combat=wild=dialogue=scene=overlay=foe=null;
 stage=to;prelude=false;stageTime=0;titleCursor=0;moveFocus();tab=0;
 if(resume){flags={...resume.flags};seed=resume.seed;tide={...resume.tide};elapsed=resume.elapsed;growth=resumeTraining(resume);if(growth.harbor&&flags.joined)TrailGrowth.joinPip(growth)}
 if(stage==='title'){inQuick=0;music.cue('reset')}
 else if(stage==='bough'){
    TrailGrowth.beginChapter(growth);
    scene=LanternGrove(api,growth,seed,resume?.grove);
    scene.begin()
 }
 else if(voyage()){
    if(stage==='cantor')ChoirArmor(im,'Field');
    if(voyage()>=5)SpindleArmor(im,'Field');
    TrailGrowth.beginVoyage(growth,voyage());
    scene=Voyage(api,growth,seed,resume?.grove,voyage());
    scene.begin()
 }
 else if(stage==='end'){music.cue('end')}
 else if(stage==='ridge'){music.cue('reset');scene=SliceRidge(api);playFilm('ridge',()=>scene.afterFilm())}
 else if(isRoad(to)){
   scene=Journey(api,to);if(stage!=='coast'){wild=Roadlife(api,to,seed);wild.tick(0,scene.state())}
   music.cue('return')
 }else if(isTown(to)){
   scene=SliceSettlement(api,to,resume?.pos);
   const intro=to==='works'?'worksArrival':to==='bay'?'bayArrival':null;
   if(intro&&!flags[intro])say(intro,()=>{mark(intro);tip(scene.goal())})
 }else if(to==='tide')scene=SliceTide(api,tide);
 else if(to==='register'||to==='wire'){scene=SliceStory(api,to);scene.begin()}
 else {
   scene=SliceEncounter(api,to,flags[to+'Won']);
   if(!flag(to+'Intro')&&!flag(to+'Won'))say(to+'Intro',()=>mark(to+'Intro'))
 }
 mix();save();
 if(!dialogue)live(places[route.indexOf(stage)])
}
function engage(q){
 moveFocus();foe=q;
 const encounter=Object.create(api);
 encounter.entry=wild.approach(scene);
 encounter.done=({won})=>{
   combat.destroy();combat=null;moveFocus();
   if(!won)mark(q.slot);
   foe=null;wild.tick(0,scene.state());mix();tip((won?'Defeated ':'Passed ')+q.label+'. '+scene.goal(),3.6)
 };
 combat=SliceEncounter(encounter,q.kind);encounter.entry=null;mix()
}
function groveBattle(q,finish){
 moveFocus();foe=q;
 const encounter=Object.create(api);encounter.grove=true;encounter.voyage=voyage();encounter.chamber=scene.state().room;
 encounter.done=({won})=>{
   combat.destroy();combat=null;foe=null;moveFocus();mix();finish(won)
 };
 combat=SliceEncounter(encounter,q.kind,false);mix()
}
function storyPages(key){
 const block=ChapterLines[key];if(!block)throw Error('Missing chapter text '+key);
 return block.split('\n').flatMap(row=>{
   const speaker=({V:'Venn',S:'Sable',P:'Pip',M:'Morrow',T:'Tansy',O:'Olin',B:'Bryn',N:'Nell',R:'Rue',I:'Moss',C:'Orrik',A:'Vesper',L:'Linnet',D:'Teo',F:'Linn',U:'The Archive',H:'Hal',W:'Fishmonger',Q:'Nessa',G:'Noll',J:'Hush',K:'Kit',E:'Ivo',Y:'Dad',Z:'Mrs. Fenn',X:'The ledger'})[row[0]],face=Number(row[1]);
   const lines=[''];
   for(const word of row.slice(3).trim().split(/\s+/)){
     const proposed=(lines.at(-1)+' '+word).trim();
     if(RidgeType.width(proposed)>544)lines.push(word);else lines[lines.length-1]=proposed
   }
   const pages=[];while(lines.length)pages.push({key,speaker,face,line:lines.splice(0,2).join('\n')});
   return pages
 })
}
function announce(){live(dialogue.pages[dialogue.page].speaker+'. '+dialogue.pages[dialogue.page].line)}
function say(k,after){
 moveFocus();const names=[k].flat().map(s=>s==='eastStop'&&flags.taken?'eastTaken':s);
 dialogue={pages:names.flatMap(storyPages),page:0,reveal:0,pageTime:clock,after};
 fx.cue('open');announce()
}
function advance(back){
 const a=dialogue,q=a.pages[a.page];
 if(back&&a.page===0)return;
 if(!back&&a.reveal<q.line.length){a.reveal=q.line.length;return}
 if(back||a.page+1<a.pages.length){
   a.page+=back?-1:1;a.reveal=0;a.pageTime=clock;fx.cue('page');announce()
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
 if(k==='KeyX'&&o.steps){o.steps.pop();o.error='';return}
 if(!ok(k))return;
 if(o.kind==='choice'){overlay=null;o.after(o.sel);return}
 if(o.sel!==o.answer[o.steps.length]){
   o.attempts++;fx.cue('empty');o.error=o.kind==='sort'?'That stop is out of order.':'The brake stays down.';
   if(o.attempts>=2)o.error+='   Try '+o.choices[o.answer[o.steps.length]]+'.';
   return
 }
 o.steps.push(o.sel);o.error='';fx.cue('brass');
 if(o.steps.length===3){overlay=null;fx.cue('turn');o.after()}
}
const api={c,im,keys,playFilm,music,sound,road,tip,live,save:checkpoint,done,flag,mark,ok,direction,say,choose,challenge,
  fight:groveBattle,book:mode=>{teamBook.open(false,mode);pause(true,3)},
  home:()=>go('title'),checkpoint:save,
  sail(data){Object.assign(flags,data);go(route[route.indexOf(stage)+1])},
  harbor:()=>{const paid=TrailGrowth.openHarbor(growth);if(flags.joined)TrailGrowth.joinPip(growth);save();return paid},
  get lineKey(){return dialogue?.pages[dialogue.page]?.key},
  reward,bonuses:()=>{
    const party=TrailGrowth.bonuses(growth);
    if(flags.rested)for(const b of party)b.haste+=12;
    return party
  },
  fx:k=>fx.cue(k),step:()=>fx.step(keys.has('ShiftLeft')||keys.has('ShiftRight'),stage==='bay'||stage==='post'?'wood':'stone'),
  get reduced(){return media.matches},get zoom(){return zoom},get mute(){return mute},get mode(){return timing},
  finalMap:()=>dialogue?.pages[dialogue.page]?.key==='last'};
const center=(s,y,color=cream,gap=1,x=480)=>words(c,x,y,s,color,gap,.5);
const rule=(x,y,w)=>{box(c,x,y,w,1,'#956d47');bead(c,x,y);bead(c,x+w,y)};
function scaled(s,y,n,color=cream,space=2,x=480){
 c.save();c.translate(x,y);c.scale(n,n);center(s,0,color,space,0);c.restore()
}
function choices(o){
 box(c,0,0,960,540,'#06061975');
 if(o.kind==='choice'){
   panel(c,134,330,692,177);center(o.title,359,gold,2);
   o.choices.forEach((s,i)=>{
     const x=330+300*i,on=o.sel===i;
     if(on){panel(c,x-137,394,274,47,false);gem(c,x-117,417)}
     center(s,409,on?cream:'#b8bbce',1,x);
   });center('A  D   Choose      E   Confirm',461,sea);return
 }
 const mail=o.kind==='sort';
 panel(c,81,45,798,450);scaled(o.title,73,1.5,gold,2);rule(135,117,690);
 center(mail?'Trace the mailbag’s path, starting with the first pickup.':'Call the forge, then the cart, then the mill.',136);
 const pics=mail?[[.323,.64],[.613,.45],[.846,.75]]:[[.365,.22],[.715,.59],[.86,.53]];
 const art=mail?im.road_survey:im.works;
 for(let i=0;i<3;i++){
   const on=i===o.sel,x=246+i*234;
   box(c,x-105,181,210,148,on?gold:'#565369');
   box(c,x-102,184,204,142,on?'#653531':'#17192a');
   const [u,v]=pics[i],w=mail?277:338,h=mail?146:178;
   c.save();c.imageSmoothingEnabled=true;
   c.drawImage(art,art.width*u-w/2,art.height*v-h/2,w,h,x-99,187,198,104);
   c.restore();if(!on)box(c,x-99,187,198,104,'#10132e66');
   if(on)gem(c,x-83,307,sea);
   center(o.choices[i],300,on?gold:cream,1,x);
 }
 const seq=[0,1,2].map(i=>i<o.steps.length?o.choices[o.steps[i]]:'—').join('    ·    ');
 center((mail?'Route    ':'Signals    ')+seq,357,sea);
 rule(141,393,678);
 center(o.error||(mail?'From the blue door to the tower, then down to the river.':'Sable’s notes     Mill  1      Cart  2      Forge  3'),410,o.error?rose:gold);
 center('A  D   Select        E   Confirm        X   Undo',453,sea)
}
function titlePage(end=false){
 const t=media.matches?0:stageTime;
 if(prelude&&!end){
   const sky=im['plates/town.png'];
   c.drawImage(sky,532,0,448,252,0,0,960,540);
   const dark=c.createLinearGradient(0,0,0,540);
   for(const [p,col] of [[0,'#0706262c'],[.31,'#08051b15'],[.58,'#06041d9e'],[.87,'#07051afa'],[1,'#060517']])dark.addColorStop(p,col);
   box(c,0,0,960,540,dark);
   c.save();c.translate(480,298);c.scale(1.5,1.5);center('M A G N U S O F T',0,gold,4,0);c.restore();
   center('E    Begin',407,cream,2);
   center('O   Opening film      ·      X   Chapter menu      ·      F   Full screen',477,sea);
   return
 }
 road.draw({id:'ridge'},t,t,!media.matches,true);
 const shade=c.createLinearGradient(0,0,0,540);
 for(const [p,col] of [[0,'#060723cd'],[.42,'#10092b21'],[.64,'#10091e29'],[1,'#060518fb']])shade.addColorStop(p,col);
 box(c,0,0,960,540,shade);
 center(end?'END OF CHAPTER ONE':'M A G N U S O F T',36,'#ffdda1',3);
 c.drawImage(im['plates/name.png'],215,66,530,95);
 center(end?'The Seventh Minute':'The road from Larkwell',170,cream,end?4:2);
 if(end){rule(240,177,103);rule(617,177,103)}else{rule(218,177,87);rule(655,177,87)}
 if(end){
    panel(c,104,379,752,123);
    center('The road from Larkwell',399,gold,2);
    center('Bell Bridge   '+(flags.bridgeWon?'Victory':'Passed quietly')+'      ·      Copper Lift   '+(flags.mineWon?'Victory':'Passed quietly'),432);
    center('Road victories   '+ (flags.fights||0)+'         '+timeText(elapsed)+'     E   Chapter Two     X   Title',465,sea);
 }else{
   const options=memory?[memory.stage==='end'?'Continue to Chapter Two':'Continue    ·    '+places[route.indexOf(memory.stage)],'New game']:['Begin'];
   const y=options.length>1?300:337;
   if(!overlay){
     const chapters=['','', 'Lantern Grove','Sounding Line','Long Rest','Lost Property','Night Clerk','One Good Evening'];
     for(let n=2;n<=7;n++){
       const at=slots[n]?Object.values(launches).indexOf(slots[n].stage)+2:n;
       const col=(n-2)%3,x=191+col*289,py=n<5?405:443;
       center(n+'   '+(slots[n]?'Resume Ch. '+at:chapters[n]),py,slots[n]?gold:sea,1,x)
     }
   }
   options.forEach((s,i)=>{
     const on=i===titleCursor,py=y+43*i,w=max(196,RidgeType.width(s,2)+78);
     if(on){panel(c,round(480-w/2),py-13,w,42,false);gem(c,round(480-w/2+19),py+7);gem(c,round(480+w/2-19),py+7)}
     center(s,py,on?gold:cream,2)
   });
   if(!overlay)center((memory?'W  S   Select      ':'')+'E   Confirm     ·     H   Pause     ·     '+(media.matches?'':'O   Opening     ·     ')+'F   Full screen',499,'#ffecc8',1)
 }
}
function timeText(t){return floor(t/60)+':'+String(floor(t%60)).padStart(2,'0')}
function goal(){
 if(film)return film.title+'    ·    X   Skip scene';
 if(overlay&&(stage==='bough'||voyage()))return overlay.title;
 if(overlay)return overlay.kind==='sort'?'Trace the mail route on the three wheels.':overlay.kind==='signal'?'Signal the forge, the cart and the mill.':'Decide who will carry the letter.';
 return current()?.goal?.()||(stage==='end'?'Press E for The Lantern Grove.':'Press E to begin.')
}
// Keep the four existing page numbers stable for the map, notes, party and guide.
const pages=['home','map','notes','party','guide','settings','controls','title'];
const pauseView=PauseScreen(c,im);
let selectedPage='resume',option=0,backToMenu=false;
function canTrain(){return stage!=='title'&&!film&&!flags.broken&&(flags.joined||growth.harbor)}
function menuItems(){
 const items=['resume'];
 if(stage!=='title'&&!film){
   if(canTrain())items.push('party');
   items.push('notes','map');
   if(sightings().length)items.push('guide')
 }
 items.push('settings','controls');
 if(stage!=='title')items.push('title');
 return items
}
function pauseState(){
 return {page:pages[tab],selected:selectedPage,items:menuItems(),option}
}
function fieldNotes(){
 return scene?.notes?.()||[
   [stage==='ridge'?'':'Larkwell','A blue door on Mill Lane. The tower ran seven minutes fast.'],
   [flags.boats?'Mail skiff':'','A broken claim ticket for the east arch.'],
   [tide.heard?'Last ferry':'','5:53 by the harbor clock. Six strokes, then a small tap.'],
   [flags.joined?'Night delivery':'',flags.taken?'Venn has the letter.':'Pip has the letter.'],
   [flags.pouch?'Copper wire':'','Two knocks to call Dad home. One means another minute.'],
   [flags.wheel?'Brake':'','Forge, cart, mill. A tag at each station gives its signal.'],
   [flags.fights?'Road victories':'',String(flags.fights||0)+'    '+['Veilcap','Pallbear','Glass Ray'].filter((_,i)=>flags['met_'+['parasol','coffin','ray'][i]]).join('   ·   ')]
 ].filter(r=>r[0])
}
function travelingParty(d){
 const party=BellBattle.rules.party;
 // Before their introductions, the save already contains Sable and Pip's stats.
 const solo=stage==='ridge'&&['ridge','race','listen','gone','stranger','reply'].includes(d.id);
 const ids=d.heroes?d.heroes.map(id=>party.findIndex(([name])=>name.toLowerCase()===id)):
   flags.broken?[2]:solo?[0]:!flags.joined?[0,1]:TrailGrowth.active(growth);
 return ids.map((i,slot)=>{
   const [name,hp]=party[i],maxHP=d.maxHP?.[slot]??(hp+TrailGrowth.stats(growth,i).hp);
   return {name,maxHP,hp:d.party?.[slot]??maxHP}
 })
}
function journal(){
 if(tab===4){fieldGuide.draw();return}
 if(tab===3){teamBook.draw(growth);return}
 const d=current()?.state?.()||{},chapter=voyage()||(stage==='bough'?2:1);
 const title=stage==='title',playing=!title&&!film;
 const place=scene?.place?.()||places[route.indexOf(stage)];
 const battle=!!d.heroes?.length;
 const lv=TrailGrowth.level(growth.xp);
 pauseView.draw({...pauseState(),title,film,chapter,chapterTitle:places[route.indexOf(chapter===1?'title':launches[chapter])],
    location:battle?d.names.join(' & '):place,objective:goal(),party:playing?travelingParty(d):[],
    battle,tonics:d.tonics,level:lv,coins:growth.coins,
    elapsed,storeWorks,broken:flags.broken,notes:tab===2?fieldNotes():null,
    seen:sightings().length,timing,mute,zoom,fullscreen:!!document.fullscreenElement,reduced:media.matches})
}

function hudState(){
 const d=current()?.state?.()||{},q=film?.state()||dialogue?.pages[dialogue.page];
 return {stage,film:film?{id:film.id,time:film.time,duration:film.duration,voiced:!!film.audio?.voiced}:null,mode:paused?'paused':film?'cinema':overlay?.kind||(dialogue?'dialogue':d.state||d.mode||stage),transition:!!transition,
    line:q?.line||d.line||'',speaker:q?.speaker||d.speaker||'',reveal:dialogue?.reveal??d.reveal,
    pause:paused?pauseState():null,goal:goal(),flags:{...flags},detail:d,elapsed,zoom,mute,timing,tab,checkpoint:(inQuick?slots[inQuick]:memory)?.stage||null,quick:!!inQuick,slot:inQuick||1,
    growth:structuredClone(growth),book:tab===3?teamBook.state():null,guide:tab===4?fieldGuide.state():null,
    wildNear:wild?.active()?.kind||null,encounter:foe?.kind||null,monsters:wild?.all()||[],selection:overlay?.sel??titleCursor}
}
function draw(){
 c.save();c.resetTransform();c.imageSmoothingEnabled=false;
 // Opaque pause pages don't have to repaint the field. Hide the separate
 // film surface while showing its exact exposure in the menu.
 if(paused&&tab!==3&&tab!==4){
   if(film)film.draw(film.time,false);
   journal();c.restore();return
 }
 if(film)film.draw(film.time,!paused&&!transition&&!(notice&&clock<until));
 else if(stage==='title'||stage==='end')titlePage(stage==='end');
 else if(combat)combat.draw();
 else if(stage==='wire'||stage==='register')scene.draw(!!overlay);
 else if(isRoad(stage))scene.draw(!!dialogue,wild?.draw);
 else scene.draw(!!dialogue||!!overlay);
 if(!paused&&!dialogue&&!overlay&&!combat&&wild?.active()){
    wild.drawAlert();
    const q=wild.active(),x=480;
    panel(c,x-296,38,592,49,false);gem(c,x-269,62,rose);
    center(q.label+'    ·    B   Study    ·    E   Fight    ·    Walk past to avoid',55,cream)
 }
 if(dialogue){
   dialogue.reduced=media.matches;dialogue.time=clock;TideUI.speech(c,im,dialogue)
 }
 if(overlay)choices(overlay);
 if(paused)journal();
 if(notice&&clock<until&&!scene?.busy?.()&&!paused&&!dialogue&&!overlay&&!combat&&!wild?.active()){
   const w=RidgeType.width(notice)+46,y=voyage()?70:scene?.interior?.()?(stage==='bough'?476:205):stage==='bough'?74:isRoad(stage)?95:17;
   panel(c,round(480-w/2),y,w,38,false);center(notice,y+11,cream)
 }
 if(transition){
    c.globalAlpha=min(1,transition.swap?1-transition.t/.32:transition.t/.24);
    box(c,0,0,960,540,'#080819')
 }
 c.restore()
}
function pause(open,section=0,nested=false){
 const wasPaused=paused;
 if(!open||!wasPaused){
   selectedPage='resume';option=0;pauseView.reset()
 }
 paused=open;tab=open?section:0;backToMenu=nested;
 if(open&&section)selectedPage=pages[section];
 if(open&&section===5)option=0;
 moveFocus();
 if(wasPaused!==open){current()?.pause?.(open);mix()}
 PauseChimes.play(!open?'resume':!wasPaused?'open':section?'enter':'back',mute);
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
 if(flags.broken){tip('Pip is on his own. The others still have their gear.');return}
 if(!canTrain()){tip('Party training opens when Pip joins.');return}
 teamBook.open(!!current()?.locked?.(),growth.harbor&&!flags.joined?'gear':'training');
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
 if(tab===7){
   if(back)pause(true);
   else if(ok(k)||k==='KeyR')returnToTitle();
   return
 }
 if(k==='KeyR'&&stage!=='title'){returnToTitle();return}
 if(back){pause(tab!==0);return}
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
 else if(selectedPage==='guide')openGuide();
 else pause(true,pages.indexOf(selectedPage),true)
}

function press(k){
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
 if(k==='KeyH'||k==='KeyP'){pause(!paused);return}
 if(paused&&tab===4){
   if(!fieldGuide.key(k))leavePage();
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
 if(k==='Escape'){pause(true);return}
 if(film){if(k==='KeyX')endFilm(true);return}
 if(overlay){answer(k);return}
 if(dialogue){if(ok(k)||k==='KeyX')advance(k==='KeyX');return}
 if(stage==='title'){
   if(k==='KeyX'&&prelude){prelude=false;live('Chapter menu. E begins, number keys 2 through 7 start later chapters.');return}
   if(k==='KeyO'&&!media.matches){prelude=false;playFilm('opening',()=>{live('Title menu. E to confirm.');stageTime=0});return}
   if(/^Digit[2-7]$/.test(k)){shortcut(Number(k.at(-1)));return}
   if(memory&&direction(k))titleCursor=1-titleCursor;
   if(ok(k)){
     if(!memory)fresh();
     else if(titleCursor===0)go(memory.stage==='end'?'bough':memory.stage,memory);
     else choose('Replace this chapter checkpoint?',['Cancel','New game'],i=>{if(i)fresh()})
   }
 }else if(stage==='end'){if(ok(k))go('bough');else if(k==='KeyX')go('title')}
 else if(!combat&&ok(k)&&wild?.active())engage(wild.active());
 else current()?.key(k)
}
function tick(dt){
 if(document.hidden)return;
 if(paused){if(tab===4)fieldGuide.tick(dt,media.matches);else if(!tab&&!media.matches)pauseView.tick(dt);return}
 clock+=dt;
 if(transition){
    transition.t+=dt;
    if(!transition.swap&&transition.t>=.24){
       const {to,resume}=transition;transition.swap=true;transition.t=0;start(to,resume)
    }else if(transition.swap&&transition.t>=.32){transition=null;if(film)rollSound()}
    return
 }
 stageTime+=dt;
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
   if(stage==='bough'||voyage())scene.ambient(dt);
   else if(isTown(stage)||stage==='register'||stage==='wire'||isRoad(stage))scene.tick(dt)
 }else if(!overlay)current().tick(dt);
 if(wild&&!combat){
    wild.tick(dt,scene.state());
    const q=wild.active();
    if(q&&!flag('saw_'+q.kind))mark('saw_'+q.kind)
 }
}
const validKeys=new Set(['KeyW','KeyA','KeyS','KeyD','KeyE','KeyF','KeyZ','KeyX','KeyM','KeyT','KeyR','KeyQ','KeyY','KeyP','KeyJ','KeyH','KeyK','Escape','Space','Enter','NumpadEnter','ShiftLeft','ShiftRight','Tab','Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Equal','Minus','NumpadAdd','NumpadSubtract']);
validKeys.add('KeyB');validKeys.add('KeyO');
addEventListener('keydown',e=>{
 const k=e.code;
 if(!validKeys.has(k)||e.metaKey||e.ctrlKey||e.altKey)return;
 e.preventDefault();if(e.repeat)return;
 unlock();
 if(!film&&!paused&&!dialogue&&!transition&&!overlay)keys.add(k);
 press(k);draw()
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
 if(!document.hidden){tick(dt);draw()}
 requestAnimationFrame(frame)
}
mix();window.sliceState=hudState;el('loading').remove();draw();window.sliceReady=true;
requestAnimationFrame(frame);
})();
