// The blue door by the south stairs belongs to Nell. Across the square,
// the familiar door on the hill still has its own conversation.
Object.assign(ChapterLines,{
 nellWelcome:`N0 I know that knot on your cloak. You’re the bell ringer’s boy.
V0 Dad teach you too?
N1 Half the harbor. His knots hold in a gale and come out with one pull.
S0 Who put up the money for the search?
N0 Everyone who’s ever had to untie a wet rope in the dark.`,
 nellRope:`V0 That coil’s got a bit of red thread through it.
N0 Your father’s order. He said you could mend a bell rope with anything you liked, as long as you could see the join.
V1 So you’d know where to check it next time.`,
 nellFlask:`S0 “Keep the bottle.”
N0 I sell the flask. The refills are on the house.
V0 How often?
N1 Every fight, if you’re that unlucky.`,
 kitchenTable:`S0 There’s a note under the breadboard. “You’ve been underground all day. I’ve set your place in the sun.”
P0 The little table outside.
V4 Leave the door open for him.`,
 kitchenHearth:`P0 That kettle’s boiling. How are you holding it?
S0 The handle’s cold. So’s the steam.
V0 Take your hand away, Sable.
S0 It’s only water.
V4 I know. Just take it away.`
});

// Keep the outdoor scene alive, including its current objective and lens.
// Only the active side of the door gets the controls and movement clock.
window.CoastDoors=function(api,bay,saved){
 'use strict';
 const id=bay?'chandlery':'kitchen';
 let room=saved?.id===id?TownInterior(api,id,saved,use):null;
 function enter(spawn=null){
   api.keys.clear();api.tip('',0);
   room=TownInterior(api,id,spawn,use);
   api.fx('door');
   if(bay){
     if(api.harbor())api.tip('Harbor search fund    +45 coins',3.2)
   }else api.checkpoint()
 }
 function use(point){
   if(point==='out'){
     api.keys.clear();api.tip('',0);room=null;api.fx('door');api.checkpoint();return
   }
   if(bay&&point==='desk'){
     const trade=()=>api.book('harbor');
     if(api.flag('metNell'))trade();
     else api.say('nellWelcome',()=>{api.mark('metNell');trade()});
     return
   }
   if(!bay&&point==='right'&&api.hasDrawing?.()&&!api.flag('cwDelivered')){
     api.say(api.flag('house')?'cwKitchen':['house','cwKitchen'],()=>api.mark('cwDelivered',{house:true}));return
   }
   const line=(bay?{left:'nellRope',right:'nellFlask'}:
     {left:'kitchenTable',right:'house',desk:'kitchenHearth'})[point];
   if(line)api.say(line,()=>api.mark(line))
 }
 function wrap(town){
   return {
     arrive(target,x,y,dir){
       if(target===id){
         const front=town.points.find(q=>q.id===(bay?'chandlery':'house'));
         town.relocate(front.x,front.y,'S');
         enter({x,y,dir})
       }else{
         room=null;town.relocate(x,y,dir);api.fx('door');api.checkpoint()
       }
     },
     chart:()=>room?{plan:GrovePlaces[id],hero:room.state(),points:room.state().points}:town.chart(),
     interior:()=>!!room,
     busy:()=>!!room?.state().near,
     key:k=>(room||town).key(k),
     tick(dt){
       if(room&&api.lineKey)api.keys.clear();
       (room||town).tick(dt)
     },
     draw:hide=>(room||town).draw(hide),
     place:()=>room?GrovePlaces[id].name:null,
     goal:()=>room?GrovePlaces[id].tip:town.goal(),
     state:()=>room?{...town.state(),inside:room.state(),mode:'interior'}:town.state()
   }
 }
 return {enter,wrap}
};
