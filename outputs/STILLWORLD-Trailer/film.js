// The Seventh Minute • trailer. All shots are drawn by the chapter's renderers.
// Each shot is cut to a bar of Joth's Fantasy Orchestral Theme at 124 bpm.
async options=>{
'use strict';
const {endpoint,preview}=options;
const c=document.getElementById('view').getContext('2d',{alpha:false}),im={};
await Promise.all(Object.entries(ArtFiles).map(async ([k,src])=>{
 const pic=new Image();pic.src=src;await pic.decode();im[k]=pic;
}));
const road=OpeningView(c,im),fps=60,dt=1/fps,keys=new Set(),{words,gem,box}=TideUI;
const api={c,im,road,keys,fx(){},zoom:1,mode:'wait',mute:false,reduced:false,save(){},live(){},step(){},done(){},flag(){return false},target:()=>[],label:()=>'',ok:k=>k==='KeyE'};
const {sin,cos,round,floor,min,max}=Math;
const clip=v=>min(1,max(0,v)),smooth=v=>clip(v)**2*(3-2*clip(v));
const beat=i=>.365+i*240/124;
const log=[],shots=[],buffers=[];
let index=0;
function shot(name,at,make){shots.push({name,start:round(at*fps),make})}
function seq(name,bar,make){shot(name,beat(bar),make)}
function black(a,col='#070617'){c.save();c.globalAlpha=clip(a);box(c,0,0,960,540,col);c.restore()}
function caption(label,x,y,z,gap,color){
 c.save();c.translate(x,y);c.scale(z,z);words(c,0,0,label,color,gap,.5);c.restore()
}
function look(id,t,age=t,hide=false){road.draw({id,landmark:2,visited:3},age,t,true,hide)}
function fadeIn(t,duration){black(1-smooth(t/duration))}
function advance(actor,t,dir=''){
 keys.clear();for(let k of dir)keys.add(k==='!'?'ShiftLeft':'Key'+k);
 for(let i=0;i<round(t*fps);i++)actor.tick(dt);
 keys.clear()
}
function renderer(id){
 const paint=BellPaint(c),stage=BellScene(c,im,paint),hud=BellHUD(c,im,paint);
 const events=[];
 const model=BellBattle('wait',(event,payload,state)=>{stage.emit(event,payload,state);events.push([event,payload.key])},id);
 const s=model.s;
 let sec=0,command=0,choice=0,aim=null;
 const turns={
  bridge:[[1],[1],[1],[0,0],[0,0],[0,0],[1],[2],[2]],
  mine:[[0,1],[1,1],[0,1],[2],[1,0],[0,0]],
  coffin:[[0,0],[1,0],[0,0]],parasol:[[0,0],[1,0],[0,0]],ray:[[0,0],[1,0],[0,0]]
 }[id];
 function tick(){
   if(s.freeze<=0)stage.update(dt);
   model.tick(dt);sec+=dt;
 }
 function start(){
   let [key,who]=turns[command]||[0,0];
   if(!model.choose(key,who))throw Error(id+' invalid command '+command+' '+s.actor);
   command++;choice=0;aim=null
 }
 function until(test){
    for(let j=0;j<5000;j++){
       if(test())return;
       if(model.canAct())start();
       tick()
    }
    throw Error(id+' missed cue')
 }
 function draw(){
   const f={s,time:sec,motion:true,mode:'wait',paused:false,selected:choice,target:null,foe:aim,commands:model.list(s.actor,aim??0),note:'',mute:false};
   stage.scene(f);hud.draw(f)
 }
 return {s,draw,start,until,tick,focus(k,who=null){choice=k;aim=who}}
}
function combat(id,key,actor,preroll=0,hold=0){
 return ()=>{
   const a=renderer(id);
   if(actor>=0){
     a.until(()=>a.s.actor===actor&&a.s.action===null);
     const target=id==='mine'?1:0;
     a.focus(key==='attack'?0:1,id==='mine'&&key==='attack'?target:null);
   }else a.until(()=>a.s.action?.key===key);
   let started=actor<0;
   if(preroll){for(let n=0;n<round(preroll*60);n++)a.tick()}
   return t=>{
     if(!started&&t>=hold){a.start();started=true}
     a.tick();a.draw()
   }
 }
}
shot('The ridge',0,()=>t=>{
 look('ridge',t,t,t<.39);
 fadeIn(t,.63)
});
seq('Silence',2,()=>t=>{
 if(t<1.0)look('listen',t,t*2.4,true);else look('gone',1.1,t-1);
});
seq('The cartographer',3.5,()=>t=>look('paper',t+1,t));
seq('Ink',5,()=>t=>look('ink',t,t*1.2,true));
seq('The western road',6,()=>{
 const district=Journey(api,'coast');advance(district,.2,'A');
 return t=>{advance(district,dt,'A!');district.draw(true)}
});
seq('Lantern Bay',7,()=>{
 const town=SliceTown(api,'bay');advance(town,.8,'W!');
 return t=>{advance(town,dt,t<.67?'W!':'A!');town.draw(true)}
});
seq('A courier',8,()=>{
 const town=SliceTown(api,'bay',{x:525,y:486,dir:'N'});
 return t=>{
    town.tick(dt);town.draw(true);
    const q={speaker:'Pip',face:1,line:'Pip. Redpost night delivery.'};
    TideUI.speech(c,im,{pages:[q],page:0,reveal:Math.min(99,8+floor(t*48)),time:t,pageTime:0,reduced:false});
 }
});
seq('The recording',9,()=>{
 const tide=SliceTide(api,{read:true,solved:true});
 advance(tide,.25,'W');advance(tide,2.65,'D');advance(tide,1.15,'W');
 if(tide.state().near!=='bell')throw Error('Bell missed '+JSON.stringify(tide.state()));
 tide.key('KeyE');
 return ()=>{tide.tick(dt);tide.draw()}
});
seq('Above the post road',10,()=>{
 const local={...api,zoom:2,flag:k=>k==='eastWild0'};
 const field=Journey(local,'east'),wild=Roadlife(local,'east',33);
 advance(field,.34,'SD!');advance(field,.62,'S!');
 advance(field,1.2,'AS!');advance(field,.48,'S!');
 advance(field,.65,'D!');
 return t=>{
    advance(field,dt,t<.71?'D!':t<1.11?'SD!':t<1.33?'D!':'');
    wild.tick(dt,field.state());field.draw(true,wild.draw);
    if(t>1.86&&wild.active()?.kind!=='ray')throw Error('Encounter missed '+JSON.stringify(field.state()))
 }
});
seq('Glass Ray',11,combat('ray','refract',-1));
seq('The pass',12,()=>{
 const town=SliceTown(api,'works',{x:760,y:569,dir:'E'});
 return t=>{advance(town,dt,t<1.54?'D!':'W');town.draw(true)}
});
seq('The lift',13,()=>{
 const field=FieldScene(c,im,BellPaint(c),'mine',false,1);
 return t=>{keys.clear();if(t<1.36)keys.add('KeyD');else if(t<1.82)keys.add('KeyW');field.update(dt,keys,true,1);field.draw(t,true)}
});
seq('Tinwhistle',14,combat('mine','attack',0,0,.21));
seq('Express',14.68,combat('mine','attack',2,0,.11));
seq('Hot Coals',15.22,combat('mine','coals',-1));
seq('Bell Bridge',16.25,()=>{
 const field=FieldScene(c,im,BellPaint(c),'bridge',false,1);
 return t=>{if(t<1.25)keys.add('KeyW');else keys.clear();field.update(dt,keys,true,1);field.draw(t,true)}
});
seq('Sable reads the Keeper',17.15,combat('bridge','map',1,0,.34));
seq('Pip redirects',18,combat('bridge','redirect',2,0,.26));
seq('Relay counter',18.83,combat('bridge','fist',-1));
seq('The Seventh Minute',20,()=>t=>{
 look('ridge',t+3,t,true);
 let g=c.createLinearGradient(0,0,0,540);
 for(let [p,k] of [[0,'#040315c8'],[.34,'#13082277'],[.58,'#11061918'],[1,'#070716cf']])g.addColorStop(p,k);
 box(c,0,0,960,540,g);
 c.save();c.globalAlpha=smooth(t/.54);
 const sheen=c.createLinearGradient(0,0,0,16);
 sheen.addColorStop(0,'#fffde9');sheen.addColorStop(.48,'#ffe7a4');sheen.addColorStop(1,'#ca763d');
 for(const [dx,dy] of [[4,0],[-4,0],[0,-4],[0,4]])caption('STILLWORLD',480+dx,112+dy,5,4,'#241120');
 caption('STILLWORLD',480,112,5,4,sheen);c.restore();
 const v=smooth((t-.42)/.65);
 c.save();c.globalAlpha=v;
 caption('The Seventh Minute',480,221,1.5,4,'#ffedc7');
 for(const side of [-1,1]){
    const x=480+side*190,dx=round(v*114)*side;
    box(c,x,232,dx,1,'#ffd286');gem(c,x+dx,232,'#ffda88')
 }
 caption('M A G N U S O F T',480,478,1,3,'#ffe4ad');c.restore();
 black(1-smooth(t/.44));black(smooth((t-4.86)/1.01))
});
async function flush(){
 if(!buffers.length)return;
 const r=await fetch(endpoint,{method:'POST',body:new Blob(buffers)});if(!r.ok)throw Error('Frame sink failed');
 buffers.length=0
}
const selection=new Set(preview||[]);
for(let j=0;j<shots.length;j++){
 const s=shots[j],until=shots[j+1]?.start??2700;
 keys.clear();const render=s.make();
 for(let frame=s.start;frame<until;frame++){
   c.save();c.imageSmoothingEnabled=false;
   render((frame-s.start)/fps);
   if(j===shots.length-2&&until-frame<15)black(smooth((15-until+frame)/15));
   c.restore();
   if(!preview||selection.has(frame)){
     buffers.push(c.getImageData(0,0,960,540).data);index++;
     if(buffers.length===6)await flush()
   }
 }
 log.push([s.name,s.start,until])
}
await flush();return {frames:index,log}
}
