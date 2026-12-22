// A chapter owns one small travel diary. The party, earned inventory,
// letter and story choices remain part of the journey between chapters.
window.Voyage=function(api,p,seed,saved,chapter){
 'use strict';
 const G=TrailGrowth,{say,choose,tip,mark,flag,fx,checkpoint}=api;
 const story=chapter===3?SoundingLine:chapter===4?LongRest:Crossings[chapter];
 const rooms=story.rooms,first=Object.keys(rooms)[0],b={room:first,...saved};
 // Old saves can be partway through preparing a guardian. Keep that work.
 if(b.quiet){
   b.prepared=true;delete b.quiet;
   // A legacy save may be beyond a one-way exit. Return to the arena
   // with the puzzle intact. A completed chapter stays completed.
   if(story.boss&&!b.completed&&!p.clears[story.boss]){
     const arena=Object.keys(rooms).find(key=>rooms[key].mobs?.some(([id])=>id===story.boss));
     if(arena&&arena!==b.room){b.room=arena;delete b.x;delete b.y;delete b.dir}
   }
 }
 if(!Object.hasOwn(rooms,b.room))b.room=first;
 const site=()=>rooms[b.room],walker=TrailWalk(api,p,site,()=>site().scale||1);
 const {hero,move,party,reset,rest}=walker;
 const pack=FieldPursuit(walker.open);
 let clock=0,age=0,fade=0,lastNear=null;
 const view=(chapter>=9?SequelView:chapter===8?ReturnView:chapter>=5?CrossingView:VoyageView)(api,p,b,chapter,rooms);
 const games=(chapter>=9?story.games||SequelView.quiet:chapter===8?ReturnGames:chapter>=5?CrossingGames:VoyageGames)(api,b,solved);
 const scene=GroveScene(api,p,b,view);
 const random=RoadRoster('east',(seed^(chapter*0x109ad))>>>0).map(m=>m.kind);
 const names={ray:'Glass Ray',parasol:'Veilcap',coffin:'Pallbear',latch:'Latchwing',tidebell:'Glass Ray and Latchwing',echo:'Tinwhistle and Latchwing',chorus:'Choir Warden and Latchwing',trawl:'Glass Ray and Tinwhistle',winch:'Breakwater',watch:'Pallbear and Latchwing',clerk:'Toll Clerk',escort:'Toll Clerk and Latchwing',governor:'Crown Warden',postmaster:'The Postmaster',leviathan:'Leviathan',briar:'Briar King',diver:'The Diver',conductor:'The Conductor',bailiff:'The Bailiff',sentinel:'Door Sentinel',archive:'The Archive'};
 const objective=()=>{
   if(view.extra?.().length)return ['lostLetter','Pick up the mail where you arrived.    Q   Cancel'];
   if(b.prepared&&!b.completed&&!p.clears[story.boss]&&site().mobs?.some(([slot])=>slot===story.boss))
     return [story.boss,'Defeat '+names[story.boss]+'. Starting gauges +25%.'];
   return story.goal(b,p)
 };
 const journey={api,b,p,place,save,grant,join,finish,open:games.open,goal};
 function goal(){
   if(b.finished)return chapter<StillCampaign.built?'E for Chapter '+(chapter+1)+'. R to revisit. X for the title.':'E to revisit Larkwell. X for the title.';
   if(games.active())return games.help();
   return objective()[1]
 }
 function save(id,msg){
   if(id)b[id]=true;
   checkpoint();if(msg)tip(msg,4);else if(msg!==false)api.live(goal())
 }
 function grant(key){
   if(G.grant(p,key)){fx('coin');save(null,'Earned '+p.grants[key]+' coins.    Purse   '+p.coins)}
 }
 function join(i){
   if(chapter>=9){
     if(!G.recover(p,i))return false;
     save('joined'+i,BellBattle.rules.party[i][0]+' is back.    K   Party    L   Quests');return true
   }
   if(!G.join(p,i))return;
   save('joined',false);
   choose((['Orrik','Vesper','Noll','Hush'][i-4])+' joins the party',['Choose fighters','Keep lineup'],j=>{
     if(!j)api.book('lineup');else tip(goal())
   })
 }
 function finish(){
   if(story.boss&&!p.clears[story.boss]&&!b.completed)return tip('Defeat '+names[story.boss]+' before leaving.');
   b.finished=b.completed=true;clock=0;
   api.music.cue('end');checkpoint()
 }
 function place(room,x,y,dir='N',begin=false){
   pack.reset();
   if(!begin&&api.traverse?.(room,x,y,dir))return;
   if(b.room!==room)delete b.scent;
   b.room=room;reset(x,y,dir);lastNear=null;age=0;
   fade=api.reduced||begin||api.passage?.moving?0:.36;
   api.music.cue(b.finished?'end':site().score||story.score);
   if(story.solo?.(b))api.mark('broken');
   if(!begin){checkpoint();fx('door')}
   if(b.finished)return;
   const intro=story.arrival(b,api);view.arrival?.(intro);
   if(intro&&!b['seen_'+room])say(intro,()=>save('seen_'+room));
   else api.live(goal())
 }
 function points(){
   const stops=site().stops.flatMap(([id,x,y,range,ax,ay,label])=>{
     const options=story.point(id,b,p);
     if(options===false)return [];
     return [{id,x,y,range,ax,ay,label,used:!!b[id],...options}]
   });
   return stops.concat(view.extra?.()||[])
 }
 function monsters(){
   return (site().mobs||[]).flatMap(([slot,x,y,range])=>{
     if(p.clears[slot]||slot!==story.boss&&flag(slot)||slot===story.boss&&b.completed||story.hidden?.(slot,b,p))return [];
     const kind=story.encounters?.[slot]||(slot.startsWith('voyageWild')?random[Number(slot.slice(10))%random.length]:slot);
     const enemies=BellBattle.rules.rooms[kind],label=names[kind];
     const prepared=slot===story.boss&&!!b.prepared;
     return [pack.position({kind,slot,x,y,range,enemies,label,prepared,alert:label+'    ·    B   Study     E   Fight     '+(prepared?'ATB +25%':slot===story.boss?'Guardian':'Dodge')})]
   })
 }
 function near(){
   let best=null,limit=1;
   if(b.finished||games.active())return best;
   for(const q of [...points(),...monsters()]){
     const d=Math.hypot(hero.x-q.x,hero.y-q.y)/q.range;
     if(d<=limit){limit=d;best=q}
   }
   return best
 }
 function solved(which){story.solve(which,journey)}
 function key(k){
   if(games.active()){games.key(k);return}
   if(b.finished){
     if(story.turnPage&&(k==='KeyA'||k==='KeyD')){
       clock=story.turnPage(clock,api,b,p,k==='KeyA'?-1:1);return
     }
     if(k==='KeyX')api.home();
     else if(api.ok(k)&&chapter===3)api.sail({bowFirst:b.bow,findTicket:!!p.grants.ticket});
     else if(api.ok(k)&&chapter===4)api.sail({voice:b.stay});
     else if(api.ok(k)&&chapter<StillCampaign.built)api.sail(story.carry(b));
     else if(k==='KeyR'||api.ok(k)){
       b.finished=false;place(...story.revisit)
     }
     return
   }
   if(chapter>=9&&k==='KeyQ'){rest();view.search(journey);return}
   if(chapter===8&&k==='KeyQ'){rest();PostPets.search(journey);return}
   if(!api.ok(k))return;
   const q=near();
   if(!q){tip(goal());return}
   rest();if(!q.slot)hero.dir=q.dir||'N';checkpoint();
   if(q.slot)return fight(q);
   if(!view.visit?.(q.id,journey))story.visit(q.id,journey)
 }
 function fight(q){
      api.fight(q,won=>{
        pack.retreat();
        if(won&&q.slot===story.boss)say(story.won,()=>save('won'));
        else tip(won?q.label+' cleared.   '+goal():q.slot===story.boss?'The guardian still stands. Check your gear and try again.':'Try again or walk past the patrol.')
      })
 }
 function ambient(dt){clock+=dt;fade=Math.max(0,fade-dt)}
 function tick(dt){
   ambient(dt);if(b.finished)return;
   if(games.active()){games.tick(dt);return}
   age+=dt;move(dt);
   const hit=pack.step(dt,hero,monsters().filter(q=>q.slot!==story.boss));
   const n=hit||near();
   if(n?.slot&&n.slot!==lastNear){
     fx('brass');for(const enemy of n.enemies)if(!flag('saw_'+enemy))mark('saw_'+enemy)
   }
   lastNear=n?.slot;
   if(hit){rest();checkpoint();fight(hit)}
 }
 function draw(hidden){
   if(b.finished){view.finish(api.reduced&&!story.credits?0:clock);return}
   scene.render({room:b.room,hero,party:party(),near:near(),targets:points(),monsters:monsters(),
     objective:objective()[0],hidden:hidden||games.active(),time:clock,age});
   if(games.active())games.draw();
   if(fade>0)TideUI.box(api.c,0,0,960,540,'rgba(6,5,20,'+fade/.36+')')
 }
 const snapshot=()=>({...b,x:hero.x,y:hero.y,dir:hero.dir});
 function state(){
    const n=near();
    return {state:b.finished?'complete':games.active()?'lock':'walk',room:b.room,x:hero.x,y:hero.y,dir:hero.dir,
     near:n?.slot||n?.id||null,goal:objective()[0],targets:points().map(q=>[q.id,q.x,q.y]),monsters:monsters(),progress:snapshot(),...games.state()}
 }
 return {chart:()=>({plan:site(),hero,points:[...points(),...monsters()],focus:objective()[0]}),arrive:place,get room(){return b.room},begin:()=>place(b.room,b.x,b.y,b.dir,true),snapshot,state,draw,goal,tick,ambient,key,pause:rest,
   study:()=>({id:near()?.enemies?.[0]}),notes:()=>story.notes(b,p,api).slice(-7),place:()=>site().name,
   interior:()=>!!site().desk,busy:()=>b.finished||games.active()||!!near()}
};
