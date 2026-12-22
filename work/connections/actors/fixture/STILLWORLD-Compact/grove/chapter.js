// The Lantern Grove. Only persistent field state goes into the checkpoint.
// An unfinished conversation resumes from its object, never mid-transaction.
window.LanternGrove=function(api,p,seed,saved){
 'use strict';
 const {keys,flag,mark,say,choose,tip,checkpoint,fx}=api,G=TrailGrowth;
 const {hypot,abs,ceil,min,max,round:R,floor}=Math;
 const book={room:'square',channels:[3,5,6,6,9,6,5,12,5],...saved};
 if(book.quiet){
   book.prepared=true;delete book.quiet;
   if(!book.completed&&!p.clears.warden&&book.room!=='vault'){
     book.room='vault';delete book.x;delete book.y;delete book.dir
   }
 }
 if(!Object.hasOwn(GrovePlaces,book.room))book.room='square';
 if(!Array.isArray(book.channels)||book.channels.length!==9)book.channels=[3,5,6,6,9,6,5,12,5];
 book.recruited=p.skills.length===4;
 const seals=['tree','star','flower'];
 const scene=GroveScene(api,p,book),locks=GroveLocks(api,book,solve);
 
 let clock=0,age=0,fade=0,roster=[],lastNear=null;
 const site=()=>GrovePlaces[book.room];
 const claimed=id=>!!p.grants[id],awake=()=>!p.clears.warden&&!book.completed;
 const size=()=>site().scale||(book.room==='square'?1.13:1);
 const {hero,move,party,reset,rest,open}=TrailWalk(api,p,site,size);
 const pack=FieldPursuit(open);
 const opened=()=>seals.every(id=>book[id]);
 const mobNames={parasol:'Veilcap',ray:'Glass Ray',coffin:'Pallbear',grove:'Veilcap and Pallbear',warden:'Lamp Warden'};
 const seen={grove:['coffin','parasol']};
 const hasMessage=()=>book.parcel&&!claimed('lostPost');
 function roll(){
   const order=RoadRoster('east',(seed^0xc0a751)>>>0).map(x=>x.kind);
   const all=[];
   function add(slot,kind,x,y,range){all.push({slot,kind,x,y,range,label:mobNames[kind]})}
   if(book.room==='grove'){
     add('grove','grove',882,464,151);
     add('groveWild0',order[0],1164,665,104);add('groveWild1',order[1],633,302,96)
   }
   if(book.room==='hall'){
     add('groveWild2',order[2],507,593,101);add('groveWild3',order[0],1158,562,105)
   }
   if(book.room==='vault')add('warden','warden',835,561,152);
   roster=all
 }
 function place(id,x,y,dir='N'){
   pack.reset();book.room=id;
   reset(x,y,dir);roll();age=0;lastNear=null;
   api.music.cue(['square','counter','inn','office'].includes(id)?'bough':'grove');
   if(id==='grove'){mark('saw_coffin',{saw_parasol:true})}
   if(id==='vault')mark('saw_warden')
 }
 function loadRoom(id,x,y,dir){
   if(api.traverse?.(id,x,y,dir))return;
   place(id,x,y,dir);fade=api.reduced||api.passage?.moving?0:.42;checkpoint();fx('door');
   introduce(id)
 }
 function introduce(id){
   if(id==='grove'&&!book.groveIntro)say('gEnter',()=>record('groveIntro'));
   else if(id==='hall'&&!book.hallIntro)say('gHall',()=>record('hallIntro'));
   else if(id==='vault'&&!book.vaultIntro)say('gVault',()=>record('vaultIntro'));
   else tip(goal())
 }
 function begin(){
   place(book.room,book.x,book.y,book.dir);
   if(!book.arrived){
     say(['gMap','gArrival'],()=>record('arrived'))
   }else if(!book.finished)introduce(book.room);else api.music.cue('end');
 }
 function record(key){
   book[key]=true;checkpoint();api.live(goal())
 }
 function grant(key,coins){
   if(G.grant(p,key,coins)){fx('coin');tip('Received '+coins+' coins.     Purse   '+p.coins,3.2)}
   checkpoint()
 }
 function objective(){
   switch(book.room){
    case 'square':
      if(!book.recruited)return ['morrow','Speak to the undertaker by the bridge.'];
      if(!book.ledger)return ['ledger','Visit the ferry office across the bridge.'];
      if(!book.shell||book.returned&&!book.news)return ['shop','Find Tansy in the big house to the west.'];
      if(book.news)return ['pier',book.completed?'Return to the landing to see the ending.':'Meet the party at the south landing.'];
      return ['west','Take the west path to the Lantern Grove.'];
    case 'office':
      if(!book.recruited)return ['officeOut','Speak to Morrow by the bridge.'];
      return book.ledger?['officeOut','Return across the bridge to Tansy’s shop.']:['rue','Ask Rue for the ferry book.'];
    case 'inn':
      return !book.host?['moss','Speak to Moss at the counter.']:['innOut','Rest by the window or take the south stairs.'];
    case 'counter':
      if(book.ledger&&(!book.shell||book.returned&&!book.news))return ['tansy','Speak to Tansy at the counter.'];
      return ['out',book.news?'Meet the others at the south landing.':'Use the south stairs to return to town.'];
    case 'grove':return book.returned?['village','Return to Tansy in Underbough.']:book.pool?['treeDoor','Enter the hollow tree to the north.']:['pool','Find Bryn’s lamp at the pool on the left.'];
    case 'hall':{
      if(book.returned)return ['bank','Walk south to the Lantern Grove.'];
      const next=seals.find(k=>!book[k]);
      return next?[next,'Match the three seals to the crew. J for marks.']:['lower','Go through the eastern door.']
    }
    case 'vault':return book.returned&&!awake()?['stairs','Climb the water stairs to the village.']:awake()?
      ['warden',book.prepared?'Defeat the Lamp Warden. Starting gauges +25%.':'Defeat the Lamp Warden. Light both banks for a head start.']:
      ['gate',book.solved?'Listen at the wheel.':'Connect the river to the sea at the wheel.']
   }
 }
 function goal(){
   if(locks.active())return locks.help();
   if(book.finished)return 'E for Chapter Three. R to revisit. X for the title.';
   return objective()[1]
 }
 function notes(){
   const rows=[['Underbough','Forty-three lamps still burn for the missing ferry.']];
   if(book.ledger)rows.push(['Ferry book','Hal   Tree      Linn   Star      Bryn   Flower']);
   if(book.shell)rows.push(['Shell','Hold it against the thread on Bryn’s lamp.']);
   if(book.parcel)rows.push(['Night post',hasMessage()?'Find Olin on the west path in Underbough.':'Delivered to Olin. His new shop is by the falls.']);
   if(book.hallIntro)rows.push(['Hall of Names',seals.filter(k=>book[k]).length+' of 3 seals lit. The door is on the right.']);
   if(book.vaultIntro)rows.push(['Lower gate',p.clears.warden?'The Warden fell in battle.':book.prepared?'Both lamps are lit. Starting gauges +25%.':'Light both lamps to distract the Warden.']);
   if(book.returned)rows.push(['The line',book.north?'Two knocks. Dad wants me home.':'Bryn is with a boy on the ferry stairs.']);
   if(book.news)rows.push(['Orrik','The clockmaker winters in Lantern Bay.']);
   if(flag('rested'))rows.push(['Well rested','Gauges fill 12% faster until the next victory.']);
   return rows.slice(-7)
 }
 function points(){
   return site().stops.map(([id,x,y,range,ax,ay,label])=>{
     if(id==='tansy'&&book.shell&&(!book.returned||book.news))label='Trade with Tansy';
     if(id==='olin'&&hasMessage())label='Deliver parcel';
     if(id==='stairs'&&book.returned)label='Water stairs';
     if(id==='gate'&&awake())label='Watch the ring';
     if(id==='pier'&&book.news)label='Leave Underbough';
     const used=book[id]||id==='ledger'&&!book.recruited||id==='tansy'&&book.shell||id==='west'&&!book.shell||id==='pier'&&!book.news;
     return {id,x,y,range,ax,ay,label,used}
   }).filter(q=>{
     switch(q.id){
       case 'morrow':return !book.recruited;
       case 'picnic':case 'parcel':case 'cache':return !book[q.id]&&book.recruited;
       case 'pier':return book.news;
       case 'westLight':case 'eastLight':return awake()&&!book[q.id];
       default:return true
     }
   })
 }
 function mobs(){
   return roster.filter(q=>!p.clears[q.slot]&&!flag(q.slot)&&(q.kind!=='warden'||awake())).map(pack.position)
 }
 function closest(){
   if(locks.active()||book.finished)return null;
   let best,score=1;
   for(const n of [...points(),...mobs()]){
     const d=hypot(n.x-hero.x,n.y-hero.y)/n.range;
     if(d<=score){score=d;best=n}
   }
   return best
 }
 function fight(n){
   if(n.kind==='warden')n.prepared=!!book.prepared;
   api.fight(n,win=>{
     pack.retreat();
     if(!win){tip(n.kind==='warden'?'The Warden holds the gate. Check your gear and try again.':'Back on the path. You can walk around the patrol.');return}
     if(n.kind==='warden')say('gWon',()=>tip(goal()));
     else tip(n.label+' cleared.   '+goal())
   })
 }
 function listen(){
   say('gListen',()=>choose('Where should the last turn go?',['North to Dad','Back to Bryn'],i=>{
     say([i?'gSouth':'gNorth','gReturn'],()=>{book.north=!i;record('returned')})
   }))
 }
 function solve(id){
   if(id==='pool'){say('gPool',()=>record('pool'));return}
   if(id==='tide'){book.solved=true;checkpoint();listen();return}
   const last=seals.every(k=>k===id||book[k]);
   const speech={tree:'gTree',star:'gStar',flower:'gFlower'}[id];
   say(last?[speech,'gHallOpen']:speech,()=>{
     record(id);if(last)grant('names',35)
   })
 }
 function visit(q){
   rest();checkpoint();
   if(q.slot){fight(q);return}
   if(['moss','rue','tansy','morrow','olin'].includes(q.id))hero.dir='N';
   const id=q.id;
   switch(id){
     case 'morrow':
       say(['gFuneral','gRecruit'],()=>{
         G.recruit(p);record('recruited');
         choose('Morrow joins the party',['Choose fighters','Keep lineup'],i=>{
           if(!i)api.book('lineup');else tip('K then 3 changes the lineup. Cross the bridge for the ferry book.',5)
         })
       });return;
     case 'ledger':loadRoom('office');return;
     case 'rue':
       if(!book.recruited){say('gClerkEarly');return}
       say(book.ledger?'gLedgerAgain':['gClerk','gLedger'],()=>record('ledger'));return;
     case 'model':say('gModel');return;
     case 'letters':say('gMail');return;
     case 'officeOut':loadRoom('square',1417,520,'W');return;
     case 'shop':loadRoom('counter');return;
     case 'out':loadRoom('square',439,504,'S');return;
     case 'pantry':loadRoom('inn');return;
     case 'moss':
       if(!book.recruited){say('gInnEarly',()=>record('host'));return}
       if(!book.pantry)say(['gHost','gPantry'],()=>{book.host=book.pantry=true;grant('pantry',35)});
       else say('gInnAgain');return;
     case 'soup':say('gMeal');return;
     case 'bunk':
       if(flag('rested')){tip('Well rested. Gauges fill 12% faster until victory.');return}
       choose('Rest here? The search party stays free.',['Rest','Keep going'],i=>{
         if(i)return;
         const wake=()=>{fade=api.reduced?0:.42;fx('turn');say('gWake',()=>{
           book.slept=true;mark('rested');tip('Well rested. Gauges fill 12% faster until victory.',4)
         })};
         if(book.slept)wake();else say('gBed',wake)
       });return;
     case 'innOut':loadRoom('square',848,457,'S');return;
     case 'picnic':
       say('gPicnic',()=>choose('What does Venn remember?',['The kettle','His boots'],i=>{
         say(i?'gPicnicB':'gPicnicA',()=>{book.boots=!!i;record('picnic')})
       }));return;
     case 'parcel':fx('pickup');say('gLost',()=>{book.parcel=true;checkpoint();tip('Find Olin by the west path. J opens notes.')});return;
     case 'olin':
       if(hasMessage())say('gDeliver',()=>grant('lostPost',45));else say('gOlin');return;
     case 'armor':say('gRoll');return;
     case 'tansy':
       if(!book.ledger&&!book.early){say('gShopEarly',()=>{book.early=true;checkpoint();api.book('shop')});return}
       if(book.ledger&&!book.shell){say('gTill',()=>{book.shell=true;grant('ferry',25);api.book('shop')});return}
       if(book.returned&&!book.news){say(['gNews',book.north?'gNewsNorth':'gNewsSouth'],()=>record('news'));return}
       api.book('shop');return;
     case 'west':if(book.shell)loadRoom('grove');else tip(goal());return;
     case 'village':loadRoom('square',183,531,'E');return;
     case 'pool':if(!book.pool)locks.open(id);else tip(goal());return;
     case 'stone':say('gStone');return;
     case 'cache':fx('chest');say('gCache',()=>{book.cache=true;grant('cache',60)});return;
     case 'treeDoor':if(book.pool)loadRoom('hall');else tip(goal());return;
     case 'bank':loadRoom('grove',838,250,'S');return;
     case 'tree':case 'star':case 'flower':
       if(book[id])tip('This seal is lit.   '+goal());else locks.open(id);return;
     case 'rack':say('gRecord');return;
     case 'lower':if(opened())loadRoom('vault');else tip(goal());return;
     case 'stairs':
       if(book.returned&&awake()){tip(goal());return}
       if(book.returned)loadRoom('square',959,509,'W');else loadRoom('hall',1485,370,'W');return;
     case 'westLight':case 'eastLight':
       if(book.westLight||book.eastLight)say('gQuiet',()=>{book[id]=true;record('prepared')});
       else say('gDecoy',()=>record(id));return;
     case 'gate':
       if(awake()){tip(goal());return}
       if(book.returned){tip('The chain has run out. Take the stairs to town.');return}
       if(book.solved)listen();
       else if(book.gate)locks.open('tide');
       else say('gGate',()=>{book.gate=true;checkpoint();locks.open('tide')});return;
     case 'pier':
       if(!book.news||awake()){tip(goal());return}
       say([flag('taken')?'gPocket':'gHeld','gLeave'],()=>{
         book.completed=true;book.finished=true;api.music.cue('end');checkpoint()
       });return
   }
 }
 function key(k){
   if(locks.active()){locks.key(k);return}
   if(book.finished){
     if(k==='KeyX')api.home();
     if(api.ok(k))api.sail({ferryNorth:!!book.north,boots:!!book.boots,picnic:!!book.picnic});
     if(k==='KeyR'){book.finished=false;loadRoom('square',746,759)}
     return
   }
   if(!api.ok(k))return;
   const q=closest();if(q)visit(q);else tip(goal())
 }
 function ambient(dt){clock+=dt;fade=max(0,fade-dt)}
 function tick(dt){
   ambient(dt);if(locks.active()||book.finished)return;
   age+=dt;move(dt);
   const hit=pack.step(dt,hero,mobs().filter(q=>q.kind!=='warden'));
   const n=hit||closest();
   if(n?.slot&&lastNear!==n.slot){
     fx('brass');
     for(const k of seen[n.kind]||[n.kind])if(!flag('saw_'+k))mark('saw_'+k)
   }
   lastNear=n?.slot;
   if(hit){rest();checkpoint();fight(hit)}
 }
 function draw(hidden){
   if(book.finished){scene.finish(api.reduced?0:clock);return}
   scene.render({room:book.room,hero,party:party(),near:closest(),targets:points(),monsters:mobs(),combatRoom:roster.length>0,
     objective:objective()[0],hidden:hidden||!!locks.active(),time:clock,age});
   if(locks.active())locks.draw();
   if(fade>0)TideUI.box(api.c,0,0,960,540,'rgba(6,5,20,'+fade/.42+')')
 }
 function snapshot(){return {...book,channels:book.channels.slice(),x:hero.x,y:hero.y,dir:hero.dir}}
 function state(){
   const q=closest();
   return {state:book.finished?'complete':locks.active()?'lock':'walk',room:book.room,x:hero.x,y:hero.y,dir:hero.dir,
     near:q?.id||q?.slot||null,goal:objective()[0],targets:points().map(q=>[q.id,q.x,q.y]),monsters:mobs(),
     progress:snapshot(),...locks.state()}
 }
 return {chart:()=>({plan:site(),hero,points:[...points(),...mobs()],focus:objective()[0]}),arrive:loadRoom,get room(){return book.room},begin,goal,notes,draw,tick,key,ambient,state,snapshot,interior:()=>!!site().desk,busy:()=>book.finished||locks.active()||closest()?.slot||site().desk&&closest(),place:()=>site().name,
    study:()=>{const k=closest()?.kind;return {id:k==='grove'?'parasol':k}},pause:rest}
};
