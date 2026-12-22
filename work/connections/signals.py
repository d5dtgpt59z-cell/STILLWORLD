exec(open('landscape.py').read().split("change('world/landmarks")[0])
change('world/survey.js',[("for(const q of pts)q.icon=marks(q.id);","for(const q of pts){q.icon=marks(q.id);if(q.id==='lane')q.morning=marks(q.id,true)}")])
change('world/view.js',[
(" function globe(map,p,t){",""" // Put repairs in one miniature, shared by the walking view and the atlas.
 function landmark(q,p,x,y,z,t){
   const key='lanes_'+q.id+'_',fixed=api.flag(key+'fixed'),
         family=api.flag(key+'home')||(['bridge','post'].includes(q.id)&&api.flag('reliefRun'));
   c.save();c.translate(x,y);c.scale(z/48,z/48);
   c.drawImage(p.chapter===16&&q.morning?q.morning:q.icon,-24,-45,48,48);
   if(family||api.flag(key+'lit')){
     const b=(x,y,w,h,k)=>box(c,x,y,w,h,k);
     const color=Wayside.towns[q.id]?.[1]||'#5acdae';
     if(family){
       b(13,-31,2,26,'#32192f');b(13,-31,1,25,'#ffdc86');
       for(let j=0;j<10;j++){
         const v=-30+R(sin(j*.5+(api.reduced?0:t*4)));
         b(15+j,v,1,7,'#32192f');b(15+j,v,1,6,color);b(15+j,v+2,1,2,'#fff6bc')
       }
       if(fixed){
         // The rebuilt delivery road reaches the original landing.
         b(-4,-8,9,10,'#362338');
         for(let j=0;j<4;j++)b(-3,-7+j*2,7,1,j%2?'#efa35a':'#ffde8b');
         for(const side of [-1,1]){
           const x=side*9;
           b(x-4,-11,9,9,'#261b31');b(x-3,-9,7,5,'#b55d34');
           b(x-5,-12,11,3,'#472138');b(x-5,-13,11,3,color);b(x-3,-13,2,3,'#fff5c6');
           b(x+1,-13,2,3,'#fff5c6')
         }
       }
     }
     for(const u of family?[-13,-6,6,13]:[-13]){
       b(u-2,-9,4,6,'#3d233d');b(u-1,-8,2,4,'#ffae40');b(u-1,-8,2,2,'#fff9bb')
     }
   }
   c.restore()
 }
 function globe(map,p,t){"""),
("if(p.mode==='mount')mount(x,y,t,p.dir,p.speed,p.who);","if(p.mode==='mount')mount(x,y,t,p.dir,p.speed,p.who,false,p.chapter>=9);"),
("c.drawImage(q.icon,px(q.x)-z/2,py(q.y)-z+3,z,z)","landmark(q,p,px(q.x),py(q.y),z,0)"),
("for(const q of map.pts)if(q.stage)box(c,l+R((q.x+X)*168/W)-1,b+R((q.y+Y)*105/H)-1,2,2,'#fff3af');","""for(const q of map.pts)if(q.stage){
     const fixed=api.flag('lanes_'+q.id+'_fixed'),u=l+R((q.x+X)*168/W),v=b+R((q.y+Y)*105/H);
     box(c,u-1,v-1,fixed?3:2,fixed?3:2,fixed?mint:'#fff3af')
   }""")])
p=Path('world/view.js');s=p.read_text();i=s.index('     c.drawImage(q.icon,x-w');j=s.index('     c.restore()',i)
s=s[:i]+"""     landmark(q,p,x,y,z,t);
"""+s[j:]
p.write_text(s)
change('world/travel.js',[
(" const destination=()=>map.pts.find(onward)||map.pts.find(q=>q.id===context.hub);",""" // Non-town stops resume the actual room, never a fabricated street.
 // Keep the Redpost relief ferry and the island lens interactions independent.
 const anchor=!context.hub&&chapter>1&&context.room&&TideWorld.region(chapter,context.room).id;
 const atAnchor=q=>q&&!q.stage&&q.id===anchor&&['spindle','ferry','line','archive','ribs','cliff','wheel','saffra'].includes(q.id);
 const destination=()=>map.pts.find(onward)||map.pts.find(q=>atHub(q)||atAnchor(q));"""),
("return Math.abs(dx)>Math.abs(dy)?(dx<0?'west':'east'):dy<0?'east':'west'","""// Score each gate by its outward normal, then by its actual position.
   const stage=q.id==='lane'&&chapter===16?'morning':atHub(q)?context.stage:q.stage;
   const ends=TownLinks(stage).find(r=>r.id===q.id)?.ends.street;
   if(!ends)return dx>0?'east':'west';
   const score=([,x,y,,dir])=>({E:-dx,W:dx,S:-dy,N:dy}[dir]||0)+((x-836)*dx+(y-470)*dy)/1300;
   return score(ends.east)>score(ends.west)?'east':'west'"""),
("onward(q)||atHub(q)?'Enter '","onward(q)||atHub(q)||atAnchor(q)?'Enter '"),
("&&!atHub(q))h.nearAction","&&!atHub(q)&&!atAnchor(q))h.nearAction"),
("if(atHub(q))return enterHub(q);","if(atHub(q))return enterHub(q);\n   if(atAnchor(q)){rest();return returnHome()}"),
("const origin=valid&&saved.origin||[h.x,h.y];","const origin=valid&&Array.isArray(saved.origin)&&Number.isFinite(saved.origin[0]+saved.origin[1])?saved.origin:[h.x,h.y];")])
change('game.js',[
(" const room=outing?.story.art||scene?.room;\n if(travel?.interior", """ const visit=travel?.inTown;
 const room=outing?.story.art||(visit?travel.state().room:scene?.room);
 if(travel?.interior"""),
(" if(!outing&&scene?.field)return", """ if(visit){
   const id=travel.status().local;
   if(['quay','bay','city','pilgrim'].includes(id))return 'wood';
   return id==='wood'?'grass':'stone'
 }
 if(!outing&&scene?.field)return""")])
