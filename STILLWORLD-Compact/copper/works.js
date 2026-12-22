// Copperworks is one Chapter I checkpoint. A room owns its doors, while
// switches, fallen timber and service routes change the whole mine.
window.Copperworks=function(api,p,saved,from){
 'use strict';
 const {rooms,art,collision}=CopperPlans(api.im),G=TrailGrowth;
 const valid=id=>Object.hasOwn(rooms,id)&&id!=='cwLine';
 const b={room:'cwHall',seen:{},devices:{},valves:0};
 if(saved&&valid(saved.room)){
   Object.assign(b,structuredClone(saved));
   if(!b.seen||typeof b.seen!=='object')b.seen={};
   if(!b.devices||typeof b.devices!=='object')b.devices={};
   if(!['seam','trestle'].includes(b.route))delete b.route;
   if(![0,1,2,3].includes(b.valves))b.valves=0
 }
 b.stoker=!!p.clears.stoker;
 b.cooled=b.valves===3;
 if(from==='works')Object.assign(b,{room:'cwHall',x:415,y:363,dir:'N'});
 if(from==='mine')Object.assign(b,{room:'cwFoundry',x:731,y:264,dir:'W'});
 const site=()=>rooms[b.room],walk=TrailWalk({...api,checkpoint:save},p,site,()=>site().scale);
 const {hero,rest,reset,party}=walk;
 const pack=FieldPursuit(walk.open,90);
 const props=CopperProps(art);
 const view=CopperView(api,p,b,rooms,art,props);
 let age=0,t=0,action=null,conceal=0,flash=0;
 const device=CopperDevice(api,b.devices,accepted,save,save);
 const instruction={
   cwHall:'Run the east pumps to clear the sorting tracks.',
   cwLamp:'Look for a red cord under the lamp hooks.',
   cwPump:'Balance the pressure on the three pipes.',
   cwSort:'Set the points for the trestle, then board the cart.',
   cwSeam:'Check the far bank. The cart goes back to the tracks.',
   cwSpan:'Secure the bridge at the ladder on the west ledge.',
   cwWind:'Release the cage brake to reopen the way up.',
   cwAssay:'Check the scale and the desk lamp.',
   cwCast:'Stay on dark grates. Cross between the jets.',
   cwFoundry:'Defeat the Stoker. The south stairs lead to coolant.',
   cwValve:'Open the valves from cold to hot.'
 };
 const treasury={cwLamp:['purse',689,261],cwSeam:['spring',605,288],cwAssay:['badge',186,283]};
 const guards={
   cwSort:['copperWild0','parasol','Veilcap',625,324],
   cwSeam:['copperWild1','coffin','Pallbear',418,279],
   cwFoundry:['stoker','stoker','The Stoker',473,313]
 };
 const seen=id=>b.seen[id]===true;
 const has=id=>!!p.copper?.[id];
 function snapshot(){
   return structuredClone({...b,x:hero.x,y:hero.y,dir:hero.dir})
 }
 function save(){api.checkpoint()}
 function visit(room,x,y,dir='N'){
   b.room=room;age=0;collision(b);
   reset(x,y,['N','S','E','W'].includes(dir)?dir:'N');
   b.seen[room]=true;
   const foe=guards[room];
   if(foe&&!api.flag('saw_'+foe[1]))api.mark('saw_'+foe[1]);
 }
 function tell(line,then=()=>{}){rest();api.say(line,then)}
 function once(line,then=()=>{}){
   if(b[line])return then();
   tell(line,()=>{b[line]=true;save();then()})
 }
 function begin(){
   visit(b.room,b.x,b.y,b.dir);
   if(b.room==='cwHall')once('cwStart');
   if(b.room==='cwSpan'&&b.down&&!b.cwBreak)once('cwBreak');
   if(b.room==='cwFoundry'&&b.stoker&&!b.cwWon)once('cwWon')
 }
 function enter(room,x,y,dir,quiet=false){
   pack.reset();
   if(api.traverse?.(room,x,y,dir))return;
   rest();visit(room,x,y,dir);save();
   if(!quiet){api.fx('door');conceal=api.reduced?0:.23}
   if(room==='cwSort')once('cwPoints');
   if(room==='cwSeam')once('cwSeam');
   if(room==='cwSpan'&&!b.down)once('cwBrake');
   if(room==='cwCast')once('cwGrates');
   if(room==='cwFoundry'&&!b.stoker)once('cwStoker');
   if(room==='cwValve')once('cwValves')
 }
 function ride(to,direction){
   rest();save();api.fx('brass');
   const finish=()=>{
     if(to==='cwSort')enter(to,415,305,'S',true);
     if(to==='cwSpan')enter(to,170,333,'N',true);
     if(to==='cwSeam')enter(to,127,259,'E',true)
   };
   if(api.reduced){finish();return}
   action={kind:'cart',duration:4.35,at:0,direction,finish,to}
 }
 function accepted(kind,route){
   rest();
   if(kind==='pump'){b.pump=true;save();once('cwReady');return}
   b.route=route;save();
   api.tip('Track set for '+(route==='seam'?'Crystal Seam':'Chain Trestle')+'. Board at the middle rail.',3.8)
 }
 const guard=()=>guards[b.room];
 function monster(){
   const a=guard();
   if(!a||p.clears[a[0]])return null;
   const [slot,kind,name,x,y]=a,required=slot==='stoker';
   return pack.position({id:slot,kind,slot,label:name,x:required?358:x,y:required?328:y,ax:x,ay:y-89,
     feet:[x,y],range:required?91:70,prepared:required&&b.cooled,
     alert:name+'   ·   B   Study   ·   E   Fight   ·   '+(required?b.cooled?'Cooled':'Required' : 'Dodge')})
 }
 function targets(){
   const a=[];
   function add(id,x,y,label,ax=x,ay=y-32,range=65,used=false){
     a.push({id,x,y,ax,ay,range,label,used,low:y>371||y<215})
   }
   switch(b.room){
     case 'cwHall':
       add('pumpDoor',756,280,'Pump Wells',803,234);
       add('lampDoor',80,278,'Lamp Room',31,232);
       add('tracks',424,186,b.pump?'Sorting Tracks':'Flooded tunnel',425,97);
       add('town',413,421,'Return to Cinderwick',414,429,47);
       add('clock',594,216,'Count the lamps',594,44,61,b.cwClock);break;
     case 'cwLamp':
       add('hall',79,274,'Shift Hall',35,232,53);
       add('tag',310,223,b.cwTag?'Read the lamp check':'Inspect the red cord',308,84,79,b.cwTag);
       add('stairs',416,420,b.cwTag?'Assay Office':'Check required',415,431,58,!b.cwTag);break;
     case 'cwPump':
       add('hall',78,276,'Shift Hall',36,233,60);
       add('pump',430,239,b.pump?'Check pressure':'Balance the pump',438,126,83,b.pump);
       add('cage',416,416,b.cage?'Ride down to the winding house':'Service cage locked below',415,427,58,!b.cage);break;
     case 'cwSort':
       add('hall',418,418,'Shift Hall',416,428,56);
       add('rail',142,253,'Set the points',145,178,77);
       add('cart',415,262,b.route?'Ride to '+(b.route==='seam'?'Crystal Seam':'Chain Trestle'):'Cart • Set the points first',414,161,84);
       break;
     case 'cwSeam':
       add('back',89,256,'Ride to the sorting tracks',55,194,57);
       add('drain',418,415,b.cooled?'Cooling Channel':'Gate latched downstream',417,425,57,!b.cooled);break;
     case 'cwSpan':
       if(hero.x<565){
         add('pin',156,235,b.pin?'Brake engaged':'Pull the safety catch',219,100,60,b.pin);
         add('back',124,377,'Ride to the sorting tracks',121,334,56)
       }
       if(!b.down&&b.pin)add('cross',688,254,'Cross to the east ledge',685,244,24);
       if(hero.x>521)add('east',772,223,'Winding House',800,172,64);
       break;
     case 'cwWind':
       add('span',85,268,'Chain Trestle',51,196);
       add('winch',418,233,b.cage?'Ride up to the pumps':'Release the cage brake',415,108,77);
       add('grates',751,277,'Copper Run',787,193);
       add('assay',414,416,!b.cage?'Release the cage first':b.cwTag?'Assay Office':'Office • Lamp check required',415,429,59,!b.cwTag||!b.cage);break;
     case 'cwAssay':
       add('scale',415,239,'Read the envelope',420,120,76,b.cwLetter);
       add('return',410,403,'Lamp Room',409,421,60);
       if(b.cage)add('winding',699,285,'Winding House',736,229,59);break;
     case 'cwCast':
       add('wind',73,299,'Copper Run',26,237,52);
       add('fire',758,296,'Foundry',802,239,57);break;
     case 'cwFoundry':
       add('cast',97,266,'Casting Floor',47,205,60);
       add('channel',412,411,'Cooling Channel',420,433,61);
       add('lift',748,263,b.stoker?'Copper Lift':'Lift • Stoker on duty',789,215,61,!b.stoker);break;
     case 'cwValve':
       for(const [n,id] of ['blue','amber','red'].entries()){
         const x=[584,440,289][n];
         add(id,x,253,id[0].toUpperCase()+id.slice(1)+' valve'+(b.valves>n?'   Open':''),x,117,69,b.valves>n)
       }
       add('foundry',405,410,'Foundry',403,431,51);
       add('lake',111,269,b.cooled?'Crystal Seam':'Overflow gate',60,173,59,!b.cooled);break
   }
   const chest=treasury[b.room];
   if(chest){
     const [id,x,y]=chest;
     add(id,x,y+26,has(id)?'Empty chest':'Open chest',x,y-60,57,has(id))
   }
   const beast=monster();
   if(beast)a.push(beast);
   return a
 }
 function next(){
   const task={
     cwHall:!b.pump||b.down?'pumpDoor':'tracks',cwLamp:!b.cwTag?'tag':!b.cwLetter?'stairs':'hall',
     cwPump:!b.pump?'pump':b.cage?'cage':'hall',
     cwSort:b.down?'hall':!b.route||b.route==='seam'&&seen('cwSeam')?'rail':'cart',
     cwSeam:!has('spring')?'spring':b.cooled?'drain':'back',
     cwSpan:hero.x>565?'east':b.down?'back':!b.pin?'pin':'cross',
     cwWind:!b.cage?'winch':'grates',cwAssay:!b.cwLetter?'scale':b.cage?'winding':'return',
     cwCast:'fire',cwFoundry:b.stoker?'lift':'stoker',
     cwValve:['blue','amber','red','foundry'][b.valves]
   };
   return task[b.room]
 }
 function goal(){
   if(action)return action.kind==='cart'?'Ride the ore line.':'Get clear of the trestle.';
   if(device.state())return device.state().kind==='rail'?'Set the points for the trestle or the seam.':'Balance the three pipes.';
   switch(b.room){
     case 'cwHall':if(b.down)return 'Take the service cage through the east door.';
       if(b.pump)return 'Enter the north tunnel for the sorting tracks.';break;
     case 'cwLamp':if(b.cwLetter)return 'Go west to Shift Hall.';
       if(b.cwTag)return 'Use the check on the office door at the foot of the stairs.';break;
     case 'cwPump':if(b.pump)return b.cage?'Take the cage down to the winding house.':'Go west to the hall, then north to the tracks.';break;
     case 'cwSort':if(b.down)return 'Return to the pumps for the service cage.';
       if(b.route==='seam')return seen('cwSeam')?'Set the points west of the cart for the trestle.':'Board for the lake or set the points for the trestle.';
       if(b.route)return 'Board the ore cart at the center of the tracks.';break;
     case 'cwSpan':if(b.down)return 'Go east into the winding house.';
       if(b.pin)return 'Walk east across the bridge.';break;
     case 'cwWind':if(b.cage)return 'Take the east door across the Copper Run to the casting floor.';break;
     case 'cwValve':if(b.cooled)return 'Go back upstairs to the Foundry.';break;
     case 'cwFoundry':if(b.stoker)return 'Go east to the Copper Lift.';
       if(b.cooled)return 'Defeat the Stoker while the furnace is cold.';break;
     case 'cwAssay':if(b.cwLetter)return b.cage?'Go east to the winding house or south to the lamps.':'Take the stairs back up.';break
   }
   return instruction[b.room]
 }
 function near(){
   if(device.state()||action)return null;
   let pick=null,dist=1;
   for(const q of targets()){
     const x=q.slot==='stoker'?Math.max(q.x,Math.min(hero.x,535)):q.x;
     const d=Math.hypot(x-hero.x,q.y-hero.y)/q.range;
     if(d<dist){dist=d;pick=q}
   }
   return pick
 }
 function valve(id){
   const n=['blue','amber','red'].indexOf(id);
   if(n<b.valves){api.tip('Already open.');return}
   if(n!==b.valves){api.fx('empty');api.tip('The handle is hot. Start with cold water.');return}
   api.fx('water');b.valves++;b.cooled=b.valves===3;
   collision(b);save();
   if(b.cooled)once('cwCool');else api.tip(n?'One valve left.':'Cold water flowing. Open the warm return.')
 }
 function fight(q){
   api.fight(q,won=>{
     pack.retreat();
     if(!won){api.tip('Regroup. The fight is still here.');return}
     if(q.slot==='stoker'){
       b.stoker=true;collision(b);save();once('cwWon')
     }else{save();api.tip(goal(),3)}
   })
 }
 function key(k){
   if(device.state())return device.key(k);
   if(action){
     if(k==='KeyX'&&action.kind==='cart')endAction();
     return
   }
   if(!api.ok(k))return;
   const q=near();
   rest();save();
   if(!q){api.tip(goal());return}
   if(q.slot)return fight(q);
   if(Object.hasOwn(G.copperLoot,q.id)){
     const loot=G.takeCopper(p,q.id);
     if(!loot)return api.tip('The chest is empty.');
     api.fx('chest');save();api.tip(loot.item!=null?loot.name+'   ·   '+loot.info:loot.name+' found.',4);
     flash=api.reduced?0:.33;return
   }
   switch(q.id){
     case 'town':return api.backToWorks();
     case 'clock':return once('cwClock',()=>api.tip('One lamp is missing. Look in the west room.'));
     case 'lampDoor':return enter('cwLamp',146,267,'E');
     case 'pumpDoor':return enter('cwPump',155,273,'E');
     case 'hall':return b.room==='cwLamp'?enter('cwHall',150,282,'E'):b.room==='cwPump'?enter('cwHall',675,283,'W'):enter('cwHall',416,271,'S');
     case 'tracks':return b.pump?enter('cwSort',418,337,'N'):api.tip('Water covers the rail. Start the pump in the east room.');
     case 'pump':return b.pump?api.tip('Pressure steady. All three pipes read four.'):once('cwPump',()=>device.open('pump'));
     case 'tag':return once('cwTag',()=>{api.fx('pickup');api.tip('Lamp check found. It opens the Assay Office.')});
     case 'stairs':case 'assay':
       if(!b.cwTag)return api.tip('A brass slot. Look for a check in the Lamp Room.');
       if(q.id==='assay'&&!b.cage)return api.tip('Pull the brake to unbolt the office door.');
       return q.id==='assay'?enter('cwAssay',625,285,'W'):enter('cwAssay',414,333,'N');
     case 'scale':return once('cwLetter',()=>api.tip('Leave it in the boots in Cinderwick’s kitchen.'));
     case 'return':return enter('cwLamp',423,332,'N');
     case 'winding':return enter('cwWind',410,335,'N');
     case 'rail':return device.open('rail',b.down);
     case 'cart':
       if(!b.route)return api.tip('Set the points with the lever on the west rail.');
       if(b.down&&b.route==='trestle')return api.tip('Bridge out. Take the cage behind the pumps.');
       return ride(b.route==='seam'?'cwSeam':'cwSpan',1);
     case 'back':return ride('cwSort',-1);
     case 'pin':
       if(b.pin)return api.tip(goal());
       b.pin=true;collision(b);api.fx('brass');save();return api.tip('Safety catch set. Walk east in single file.');
     case 'cross':return api.tip('Get the whole party onto solid rock.');
     case 'east':return enter('cwWind',163,275,'E');
     case 'span':return enter('cwSpan',689,260,'W');
     case 'winch':
       if(b.cage)return enter('cwPump',416,338,'N');
       b.cage=true;api.fx('turn');save();return once('cwCage');
     case 'cage':return b.cage?enter('cwWind',420,313,'S'):api.tip('Release the brake in the winding house below.');
     case 'grates':return b.cage?enter('cwCast',143,316,'E'):api.tip('Pull the cage brake first. It’s our way back.');
     case 'wind':return enter('cwWind',669,276,'W');
     case 'fire':return enter('cwFoundry',173,282,'E');
     case 'cast':return enter('cwCast',690,310,'W');
     case 'channel':return enter('cwValve',400,341,'N');
     case 'blue':case 'red':case 'amber':return valve(q.id);
     case 'lake':return b.cooled?enter('cwSeam',417,341,'N'):api.tip('The overflow gate opens when all three valves are flowing.');
     case 'drain':return b.cooled?enter('cwValve',186,284,'E'):api.tip('The latch is in the cooling channel below.');
     case 'foundry':return enter('cwFoundry',412,349,'N');
     case 'lift':
       if(!b.stoker)return api.tip('The Stoker has the lift cable pinned.');
       if(b.cwLetter&&!api.flag('cwDelivered')&&!b.cwMail)return once('cwMail',()=>api.done());
       return api.done()
   }
 }
 function endAction(){
   const a=action;action=null;rest();a.finish()
 }
 function ambient(dt){t+=dt;flash=Math.max(0,flash-dt);conceal=Math.max(0,conceal-dt)}
 function tick(dt){
   ambient(dt);age+=dt;
   if(device.state())return device.tick(dt);
   if(action){
     const prev=action.at;action.at+=dt;
     if(action.kind==='cart'&&Math.floor(prev*4)!==Math.floor(action.at*4))api.fx('detent');
     if(action.kind==='fall'&&prev<.44&&action.at>=.44)api.fx('fire');
     if(action.at>=action.duration)endAction();
     return
   }
   walk.move(dt);
   const beast=monster();
   const hit=pack.step(dt,hero,beast&&beast.slot!=='stoker'?[beast]:[]);
   if(hit){rest();save();return fight(hit)}
   if(b.room==='cwSpan'&&!b.down&&hero.x>679){
     b.down=true;rest();collision(b);reset(691,255,'W');save();api.fx('turn');
     const finish=()=>once('cwBreak');
     if(api.reduced)finish();else action={kind:'fall',at:0,duration:1.63,finish}
   }
 }
 function state(){
   const lock=device.state();
   return {state:lock?'lock':action?action.kind:'walk',room:b.room,x:hero.x,y:hero.y,dir:hero.dir,
     near:near()?.id||null,goal:next(),targets:targets().map(q=>[q.id,q.x,q.y]),monsters:monster()?[monster()]:[],
     progress:snapshot(),lock:lock?.kind,work:lock?.work,msg:lock?.msg}
 }
 function notes(){
   return [['Copperworks   /   '+site().name,goal()],
     ['Sorting tracks',b.pump?'Upper rail to the trestle. Lower rail to Crystal Seam.':'Start the pumps in the east room.'],
     ['Service cage',b.cage?'Pumps to winding house, both ways.':'Start the cage from the winding house below.'],
     ['The fourth lamp',api.flag('cwDelivered')?'The drawing is in her dad’s boot.':b.cwLetter?'Leave the drawing in the boots in Cinderwick’s kitchen.':b.cwTag?'Follow the red cord to the Assay Office.':'Track the missing lamp in the west room.'],
     ['Treasure',Object.keys(G.copperLoot).filter(has).length+' of 3 chests opened.'],
     ['Cooling channel',b.cooled?'The cold furnace gives us a head start.':'Open the cold valve first, then warm, then hot.']]
 }
 function draw(hidden){
   if(device.state())return device.draw();
   view.render({hero,party:party(),room:b.room,targets:targets(),near:near(),objective:next(),hidden,age,time:t,action,conceal,flash,
     combatRoom:!!guard(),beast:monster(),treasure:treasury[b.room]})
 }
 return {arrive:enter,get room(){return b.room},draw,tick,ambient,key,state,begin,notes,snapshot,goal,
   study:()=>({id:near()?.kind||monster()?.kind}),place:()=>site().name,pause:rest,
   busy:()=>!!device.state()||!!action||!!near()?.slot,
   atlas:()=>view.atlas(goal(),Object.keys(G.copperLoot).filter(has).length)}
};
