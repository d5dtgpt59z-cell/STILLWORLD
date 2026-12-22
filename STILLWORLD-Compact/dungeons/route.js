// The outer chapter owns the quest. The crossing holds a second footprint
// until an actual threshold is crossed, so a journal can restore either side.
window.FieldRoute=function(api,p,n,saved,build){
 'use strict';
 const map=FieldAtlas[n],child=Object.defineProperties({},Object.getOwnPropertyDescriptors(api));
 if(!map)return build(api,saved);
 const {nodes}=map,G=TrailGrowth,slot='deep'+n,art='path'+n;
 const [source,destination,from,to]=FieldPassages[n],inside=n>=2&&n<=15;
 const letter=DeepLetters[n]||{name:'Inscription',text:'There are marks beside the trail.'};
 const s=structuredClone(saved?.field||{});
 const baseSave=saved?{...saved}:null;if(baseSave)delete baseSave.field;
 child.traverse=enter;
 const base=build(child,baseSave);
 const walk=FieldWalk(api,p,map,save),{rest,hero,party}=walk;
 const pack=FieldPursuit(walk.open);
 const event={in:'deep'+n+'In',out:'deep'+n+'Out',find:'deep'+n+'Find'};
 const deviceName=DeepMechanism.titles[n];
 const ready=()=>!inside||s.solved;
 let view,device,age=0,time=0,nearLast='',active=!!s.active,arrival=false,ride=null,fade=0;
 const seen=()=>s.seen||={};
 const visited=id=>!!seen()[id];
 const plan=()=>map.name;
 function stash(){
   if(!active)return;
   Object.assign(s,{x:hero.x,y:hero.y,dir:hero.dir,under:!!hero.under,active:true})
 }
 function snapshot(){
   const journal=base.snapshot();
   if(!s.entered)return journal;
   stash();
   if(active)Object.assign(journal,s.home);
   return {...journal,field:structuredClone(s)}
 }
 function save(){stash();api.checkpoint()}
 function speak(id,done){
   rest();
   if(!ChapterLines[id])return done();
   api.say(id,done)
 }
 function init(){
   if(view)return;
   view=FieldView(api,p,map,n,s);
   if(inside){
     const sheet=api.im['deep'+n];
     const panel=document.createElement('canvas');panel.width=836;panel.height=470;
     const w=sheet.width/3,h=sheet.height/3;
     const ctx=panel.getContext('2d');ctx.imageSmoothingEnabled=false;
     if(sheet.singlePanel)ctx.drawImage(sheet,0,0,836,470);
     else ctx.drawImage(sheet,2*w+5,5,w-10,h-10,0,0,836,470);
     device=DeepMechanism(api,n,s.machine||={},()=>{
       s.solved=true;rest();api.fx('turn');save();api.tip('The way to '+to.replace(/^The /,'the ')+' is open.',3)
     },save,panel)
   }
 }
 function emerge(x,y,dir,under){
   active=true;init();age=0;nearLast='';
   fade=api.reduced?0:.3;pack.reset();walk.reset(x,y,dir,under);api.tip('',0);
   seen().start=1;save();
   if(!s.heard)speak(event.in,()=>{s.heard=true;save()})
 }
 function enter(room,x,y,dir){
   if(arrival)return false;
   // A doorway works from either side. The story may still send the
   // party elsewhere by boat, lift or cutscene. Preserve those exits.
   if(s.through&&base.room===destination&&room===source){
     const at=base.snapshot();
     if(at.completed||at.finished)return false;
     s.home={room,x,y,dir};
     return reenter(at)
   }
   if(room!==destination||base.room!==source)return false;
   const home=base.snapshot();
   if(home.completed||!s.entered&&(home['seen_'+destination]||(n===2&&home.vaultIntro)||(n===1&&home.cwGrates)))return false;
   base.pause?.();
   s.home={room:source,x:home.x,y:home.y,dir:home.dir};
   s.gate={room,x,y,dir};s.entered=true;s.returning=false;
   const [a,b]=nodes.start;
   emerge(a,b,'N',false);return true
 }
 function reenter(at){
   base.pause?.();
   s.gate={room:at.room,x:at.x,y:at.y,dir:at.dir};s.returning=true;
   emerge(...nodes.exit,'S',false);return true
 }
 function leave(end){
   rest();
   const finish=()=>{
     if(end)s.through=true;
     stash();active=s.active=false;
     const at=end?s.gate:s.home;
     arrival=true;
     try{base.arrive(at.room,at.x,at.y,at.dir)}finally{arrival=false}
     save()
   };
   if(end&&!s.through)speak(event.out,finish);else finish()
 }
 function goal(){
   if(!active)return base.goal();
   if(device?.active())return device.help();
   if(ride)return map.shortcut;
   if(s.returning)return 'Follow the path back to '+from+'.';
   if(!ready())return FieldDirections[n];
   return 'Follow the path to '+to.replace(/^The /,'the ')+'.'
 }
 function notes(){
   if(!active){
     const pages=base.notes();
     if(!s.through||base.room!==destination||base.snapshot().finished)return pages;
     return [...pages.slice(0,6),[map.name,'X to walk back to '+from+'.']]
   }
   const rows=[[map.name,goal()],['Route',(s.returning?to:from)+'   /   '+(s.returning?from:to)],
    [map.shortcut,s.link?'Open in both directions.':'Open the route from the opposite end.']];
   if(inside)rows.push(['Supplies',[0,1].filter(i=>G.hasDeep(p,n,i)).length+' of 2 chests found.'],
     ['Patrol',p.clears[slot]?'Cleared.':'Optional. Press B nearby to study.']);
   if(s.found)rows.push([letter.name,letter.text]);else rows.push(['A trace of the past','Look off the main path.']);
   return rows
 }
 function enemy(){
   if(!inside||p.clears[slot])return null;
   const [x,y]=nodes.patrol;
   const q=G.deepLoot[n];
   return pack.position({id:slot,kind:q.kind,slot,x,y,enemies:BellBattle.rules.rooms[q.kind],label:q.label,range:69,
     alert:q.label+'    ·    B   Study    E   Fight    ·    Dodge'})
 }
 function points(){
   const pts=[];
   function add(id,label,used=false,range=47){
     if(!nodes[id])return;
     const [x,y]=nodes[id];
     pts.push({id,x,y,label,used:!!used,range})
   }
   add('start','Return to '+from,false,39);
   add('exit',ready()?to:'Locked   ·   '+deviceName,false,46);
   add('lever',s.link?'Ride back   ·   '+map.shortcut:'Open '+map.shortcut);
   add('landing',s.link?'Cross   ·   '+map.shortcut:'Closed from the other side',!s.link);
   add('find',s.found?letter.name:'Inspect',s.found);
   if(inside){
     add('device',deviceName+(s.solved?'   ·   Set':''),s.solved,57);
     for(const [i,id] of ['chest','coins'].entries()){
       const opened=G.hasDeep(p,n,i);
       add(id,opened?'Empty chest':'Open chest',opened,53)
     }
   }
   const beast=enemy();if(beast)pts.push(beast);
   return pts
 }
 function near(pts=points()){
   if(device?.active()||ride)return null;
   let pick=null,best=1;
   for(const q of pts){
     if(n===2&&q.id==='find'&&!hero.under)continue;
     const r=Math.hypot(q.x-hero.x,q.y-hero.y)/q.range;
     if(r<=best){best=r;pick=q}
   }
   return pick
 }
 function cross(far){
   rest();api.fx('brass');
   const a=nodes[far?'landing':'lever'],b=nodes[far?'lever':'landing'];
   const done=()=>{s.moored=!far;walk.reset(...b,far?'N':'S');hero.under=false;ride=null;save()};
   if(api.reduced){done();return}
   ride={a,b,t:0,duration:n===2?1.85:.8,done}
 }
 function key(k){
   if(!active){
     if(k==='KeyX'&&s.through&&base.room===destination&&base.state().state==='walk'){
       const home=base.snapshot();if(home.finished||home.completed)return;
       return reenter(home)
     }
     return base.key(k)
   }
   if(device?.active())return device.key(k);
   if(ride){if(k==='KeyX')ride.done();return}
   if(k==='KeyQ'&&p.companion){
     const target=points().filter(q=>['chest','coins','find'].includes(q.id)&&!q.used).sort((a,b)=>Math.hypot(a.x-hero.x,a.y-hero.y)-Math.hypot(b.x-hero.x,b.y-hero.y))[0];
     if(target){seen()[target.id]=1;save();api.fx('pickup');api.tip('A scent on the trail. Check the map with Y.')}
     else api.tip('Everything here has been found.');
     return
   }
   if(!api.ok(k))return;
   rest();const q=near();if(!q)return api.tip(goal());
   const id=q.id;seen()[id]=1;save();
   if(q.slot)return fight(q);
   switch(id){
     case 'start':if(age<.45&&!hero.distance)return;return leave(false);
     case 'exit':if(!ready()){api.fx('empty');return api.tip(goal())}return leave(true);
     case 'device':if(s.solved)return api.tip(goal());return device.open();
     case 'find':return speak(event.find,()=>{s.found=true;save();api.tip(letter.name+'   ·   J   Journal')});
     case 'chest':case 'coins':{
       const item=G.takeDeep(p,n,id==='coins'?1:0);
       if(!item)return api.tip('Empty chest.');
       api.fx('chest');save();return api.tip(item.name+(item.item!=null?'   ·   '+item.info:''),3.4)
     }
     case 'lever':
       if(s.link)return cross(false);
       s.link=true;seen().landing=1;api.fx('turn');save();return api.tip(map.shortcut+' open. E to cross.',3);
     case 'landing':return s.link?cross(true):api.tip('Open '+map.shortcut+' from the far side.')
   }
 }
 function fight(q){
   api.fight(q,won=>{pack.retreat();save();api.tip(won?'Patrol cleared.':goal())})
 }
 function ambient(dt){
   if(!active)return base.ambient(dt);
   time+=dt;fade=Math.max(0,fade-dt)
 }
 function tick(dt){
   if(!active)return base.tick(dt);
   ambient(dt);age+=dt;
   if(ride){ride.t+=dt;if(ride.t>=ride.duration)ride.done();return}
   if(device?.active())return device.tick(dt);
   walk.move(dt);
   const hit=pack.step(dt,hero,[enemy()],hero.under);
   const pts=points();
   for(const q of pts)if(!visited(q.id)&&Math.hypot(q.x-hero.x,q.y-hero.y)<203)seen()[q.id]=1;
   const foe=hit||near(pts);
   if(foe?.slot&&nearLast!==slot){
     api.fx('brass');
     for(const id of foe.enemies)if(!api.flag('saw_'+id))api.mark('saw_'+id)
   }
   nearLast=foe?.slot||'';
   if(hit){rest();save();fight(hit)}
 }
 function state(){
   if(!active)return base.state();
   const pts=points(),lock=device?.state(),mon=enemy();
   return {state:ride?'crossing':lock?'lock':'walk',field:n,room:art,x:hero.x,y:hero.y,under:hero.under,dir:hero.dir,
     near:near(pts)?.id||null,goal:ready()?'exit':'device',targets:pts.map(q=>[q.id,q.x,q.y]),
     monsters:mon?[mon]:[],progress:snapshot(),...lock}
 }
 function draw(hidden){
   if(!active)return base.draw(hidden);
   if(device?.active())return device.draw();
   const pts=points();
   view.render({time,age,hero,party:party(),hidden,near:near(pts),pts,ride,fade});
 }
 const wrapped={...base,begin(){
     if(active)emerge(s.x,s.y,s.dir,s.under);else base.begin()
   },get room(){return active?art:base.room},get field(){return active?n:0},
   get atlas(){return active?()=>view.atlas(hero,points(),goal()):base.atlas},
   chart(){
     const chart=base.chart?.();
     if(!chart)return null;
     const entrance=[null,'grates','lower','arch','door','bell','hall','north','clock','steps','treeDoor','dive','platform','court','guide','gate','arch'][n];
     const back=[null,'wind','stairs','south','exit','up','arch','out','south','platform','back','up','car','canalBack','back','leave','back'][n];
     const room=base.room;
     const journal=base.snapshot();
     const name=n===2?'High Crossing':map.name;
     for(const q of chart.points){
       if(room===source&&q.id===entrance&&(s.entered||!journal['seen_'+destination]&&!journal.vaultIntro)&&
          (n!==8||journal.message))q.label=name;
       if(room===destination&&q.id===back&&s.through&&!(n===2&&journal.returned||n===9&&journal.survey))q.label=name
     }
     if(base.room===destination&&s.through&&!base.snapshot().finished)chart.route='X   Back to '+map.name;
     return chart
   },
   pause:v=>{
     if(!active)return base.pause?.(v);
     rest();if(v)save()
   },place:()=>active?plan():base.place(),
   busy:()=>active?!!device?.active()||!!near()?.slot||!!ride:base.busy?.(),
   interior:()=>active?false:base.interior?.(),
   study:()=>active?{id:enemy()?.enemies[0]}:base.study?.(),goal,draw,ambient,tick,key,state,snapshot,notes};
 return wrapped
};

