// Postal landship. The deck has its own coordinates. Parked world coordinates
// and the distance to the next encounter are held until the gangway closes.
window.PostDeck=function(api,context,leave,chart,saved){
 'use strict';
 const {c,im,keys}=api,{min,max,hypot,floor}=Math;
 const cabin=LandshipCabin(c,im),ink=MenuInk(c,im);
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const d={x:480,y:369,dir:'N',speed:0,distance:0,time:0};
 if(saved&&Number.isFinite(saved.x+saved.y)){
   d.x=clamp(saved.x,134,826);d.y=clamp(saved.y,250,412);
   if(['W','S','E','N'].includes(saved.dir))d.dir=saved.dir
 }
 const near=()=>d.y>376&&Math.abs(d.x-480)<76?4:
   d.y<=311?[184,384,578,779].findIndex(x=>Math.abs(d.x-x)<82):-1;
 const labels=['Rest in the bunks','Unroll the chart','Change equipment','Read the mail','Return to the helm'];
 const mail=[
   'If anyone finds a boy asking for the bell keeper, please don’t send him up the hill alone.',
   'They left the lamps on for the late crossing. I can see them from my bed. I’ve counted them twice.',
   'My sister is on the packet. She mends nets, so look for a woman with blue thread round her thumb.',
   'Please leave the little window open when the singing starts. My mother knows the tune.',
   'Three boxes washed up this morning. The corners are gone. The names are still there.',
   'They’ve shut the counter. There’s a whole queue of us outside with letters for the same street.',
   'Venn, if there’s a place for me at supper, I’ll bring a chair. I remember where we kept them.',
   'Pip, if a door’s too high to knock on, try the drainpipe. It carries all the way up to the roof.',
   'We’ve put a lamp at the end of the pier. If you see us from the air, dip a wing.',
   'A light came on between the branches tonight. I stayed up to see who would come down.',
   'The sea’s gone quiet under the lighthouse. I heard somebody winding a watch.',
   'Please tell the driver there’s still a passenger on the platform. He’s been here since Tuesday.',
   'This envelope came back with my own address on it. I’d forgotten my hand used to look like that.',
   'Leave the latch up. I’d like to hear the door open from this side.',
   'Seven minutes is enough to boil the kettle. I’ll set out the cups.',
   'First collection of the morning. One envelope. Someone’s drawn a little sun where the stamp should go.'
 ];
 function stop(){keys.clear();d.speed=0}
 function use(){
   stop();
   switch(near()){
     case 0:
       if(!api.flag('rested')){api.mark('rested');api.fx('turn')}
       api.localLine('Bunks','A warm blanket and a little sleep. The party has 12 extra Haste until its next victory.');break;
     case 1:chart();break;
     case 2:api.workbench();break;
     case 3:api.localLine('Postmarked today',mail[context.chapter-1]);break;
     case 4:leave();break
   }
 }
 let elapsed=0,dirty=false;
 function tick(dt){
   d.time+=dt;elapsed+=dt;
   const x=+keys.has('KeyD')-keys.has('KeyA'),y=+keys.has('KeyS')-keys.has('KeyW');
   const n=hypot(x,y),u=d.x,v=d.y;
   const dash=keys.has('ShiftLeft')||keys.has('ShiftRight'),step=(dash?253:148)*dt/(n||1);
   if(n)d.dir=x?x>0?'E':'W':y>0?'S':'N';
   d.x=clamp(d.x+x*step,134,826);d.y=clamp(d.y+y*step,250,412);
   const l=hypot(d.x-u,d.y-v);
   d.speed=l/(dt||1);
   if(l){
     if(floor(d.distance/32)!==floor((d.distance+l)/32))api.step();
     d.distance+=l;dirty=true
   }
   if(dirty&&(!l||elapsed>2)){api.checkpoint();dirty=false;elapsed=0}
 }
 function draw(hidden){
   const t=api.reduced?0:d.time;
   c.save();c.imageSmoothingEnabled=false;cabin(t);
   const x=Math.round(d.x),y=Math.round(d.y);
   if(context.who==='pip'){
     const row={N:2,W:1,E:3,S:0}[d.dir],fr=d.speed?[0,1,0,2][floor(t*9)%4]:0;
     c.drawImage(im.pipField,fr*96,row*96,96,96,x-48,y-88,96,96)
   }else TideActors.draw(c,im,{...d,x,y,who:'venn',time:t,idle:d.speed?0:1,stride:d.distance/18,run:d.speed>165,reduced:api.reduced});
   if(!hidden){
     ink.gradient(0,461,960,79,[[0,'#10092100'],[1,'#09051af8']]);
     const i=near();
     if(i>=0)TideUI.banner(c,labels[i],480,480);
     else ink.type('Bunks      Chart      Workbench      Mail',30,499,ink.paper,0,636);
     ink.type('Z   Helm',929,499,ink.gold,1)
   }
   c.restore()
 }
 return {tick,draw,use,stop,goal:()=>labels[near()]||'Rest, plan a crossing, change gear or read the mail.',
   info:()=>({x:d.x,y:d.y,dir:d.dir,station:near()})}
};
