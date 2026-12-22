// Postal lifts share the survey bookmark. All story switches stay on the surface.
window.PostalDepths=function(api,context,leave,saved){
 const {c,im,keys}=api,{sin,cos,round:R,max,min,abs,floor}=Math;
 const ui=MenuInk(c,im), {type,gradient,gold,mint,paper}=ui;
 const flag=api.flag,chapter=context.chapter;
 const rooms={
  captain:['Captain’s cabin','cabLate','Ship log','Return to mailroom','galley'],
  galley:['Galley','kitchen','Share supper','captain','engine'],
  engine:['Walking engines','engineRoom','Examine the clutch','galley','sky'],
  sky:['Observation deck','surveyLate','Look through the glass','engine','captain'],
  field:['Severance Field','rootBridge','Read the memorial','Surface','rail'],
  rail:['Drowned Line   ·   Platform Seven','sidingLate','Ring for the last train','field','city'],
  city:['Lower Orison   ·   Nursery','canalLate','Open the register','rail','vault'],
  vault:['Meridian Vault','rootVault','Turn the eighth key','city','pit'],
  pit:['The Empty Foundry','mine','Challenge the pit','vault','well'],
  well:['The Salt Cathedral','wreck','Speak to the diver','pit','nest'],
  nest:['The Hollow Mile','cutting','Lift the fallen beam','well','camp'],
  grotto:['The Singing Caves','saltWalk','Tune the shell','rail','ruins'],
  ruins:['The abandoned tide colony','laneAfter','Search the empty house','grotto','city'],
  camp:['The last signal fire','groveFloor','Sit by the fire','nest','Surface']
 };
 const names=Object.keys(rooms),valid=k=>Object.hasOwn(rooms,k);
 let id=valid(saved.id)?saved.id:'field',x=min(902,max(58,+saved.x||480)),y=min(422,max(320,+saved.y||377)),time=0,dist=0,dir='N',moving=false;
 let film=null;
 const ship=()=>names.indexOf(id)<4;
 const branch=()=>id==='rail'&&y<=334&&abs(x-480)<102;
 const tag=()=>branch()?5:x<150?3:x>810?4:abs(x-480)<102?2:0;
 const dest=i=>i===5?'grotto':rooms[id][i],action=()=>tag()?(rooms[dest(tag())]?.[0]||dest(tag())):'';
 const state=()=>({id,x,y});
 function stop(){keys.clear();moving=false}
 function scene(lines,done){
   stop();film={lines,index:0,t:0,done};api.fx('turn')
 }
 function next(){
   if(++film.index===film.lines.length){const f=film.done;film=null;f?.();api.checkpoint()}
   else{film.t=0;api.fx('turn')}
 }
 function story(mark,lines){scene(lines,()=>api.mark(mark))}
 function battle(k,s,n,text){
   if(flag(k))return api.localLine(n,text);
   api.choose(n+'   /   '+s,['Step back','Fight'],j=>{if(j)api.trial(k,s,n,text)})
 }
 function use(){
   switch(id){
    case 'captain':return api.choose('What belongs above the desk?',['Route chart','Supper photograph'],i=>api.mark('shipDisplay',{photo:!!i}));
    case 'galley':return scene(chapter<8?[
      ['Pip','You put a fork at the empty place again.'],['Venn','Dad always came in late. If I put it away, it feels like I’ve decided he won’t.'],
      ['Pip','I’ll do the washing up. Leave that one.']
    ]:[['Pip','The soup went cold while we waited.'],['Venn','We can warm it up.'],['Pip','That’s what I wanted to hear.']],()=>api.mark('rested'));
    case 'engine':return api.localLine('Orrik’s notebook',flag('starIron')?'Star iron sits in the clutch. The pistons strike together. Every attack gains 8 power.':chapter<9?'Leave two sockets free for the wing roots. Do not let Pip store biscuits in them.':'A brass rubbing shows a furnace beneath the Spindle. Star iron would fit these teeth.');
    case 'sky':return story('scope',[['Pip','A light’s coming up through the waves.'],['Venn','Those are platforms. Someone down there still knows the timetable.'],['Pip','When we reach the Drowned Line, let’s go down.']]);
    case 'field':return story('stone',[['Venn','All these stones have the same date.'],['Pip','Read the little line at the bottom.'],['Venn','“Everyone who came up alive.”'],['Pip','They put their names here so the next town would trust the lift.']]);
    case 'rail':return story('signal',[['Pip','Seven tickets. Eight coats on the hooks.'],['Venn','The conductor stayed behind to work the pump.'],['Pip','Should I ring twice?'],['Venn','Three times. That was the signal to tell her they all got out.']]);
    case 'city':
      if(!flag('signal'))return api.localLine('Sorting office','The pneumatic tube runs back to Platform Seven. The brass striker is still.');
      if(flag('ledgerDeep'))return api.localLine('Nursery',flag('namesDeep')?'The list hangs low enough for children to read.':'The families have their envelopes back.');
      return scene([['Venn','They built this city below the tide. Each house had its own bell rope.'],['Pip','Someone tied the ropes together.'],['Venn','During the shelling. One pull brought everyone down. Nobody untied them.']],()=>api.choose('Where should the names go?',['On the nursery wall','Back to the families'],j=>api.mark('ledgerDeep',{namesDeep:!j})));
    case 'vault':
      if(!flag('stone')||!flag('ledgerDeep'))return api.localLine('Eighth recess','Read the memorial at Severance Field, ring at Platform Seven and open the register in Lower Orison.');
      if(!flag('deepKey'))return story('deepKey',[['Pip','That little glove fits the eighth hole.'],['Venn','The conductor’s glove. The eighth switch let one house stay behind.'],['Pip','The wire’s been cut.'],['Venn','Take the key. We’ll carry the answers up ourselves.']]);
      return battle('starIron','coffin','The Brass Sexton','You recover star iron, a permanent +8 attack for the party. The engine takes on a copper glow.');
    case 'pit':{
      const stage=['veil','pall','glass'].find(k=>!flag('ring_'+k));
      if(!stage)return battle('crownDeep','coffin','The Hollow King','You win the Sundial, a legendary blade. Team attacks leave a trail of sunlight. Every traveler gains 10 power.');
      const i=['veil','pall','glass'].indexOf(stage);
      return battle('ring_'+stage,['parasol','coffin','ray'][i],['Velvet Mask','Stone Porter','Mirrorfin'][i],'The brass gate turns one notch. Win three trials to summon the Hollow King.')
    }
    case 'well':return battle('tidePet','ray','The Bell Diver','Brine joins you. Use 6 to summon this secret guardian and shield the party.');
    case 'nest':return battle('emberPet','parasol','Moth of the Kiln','Kindle joins you. Use 6 to summon it for fire damage and a gauge drain.');
    case 'grotto':return api.choose('The shell repeats the last train signal.',['Two notes','Three notes'],i=>{
      if(i){api.mark('resonant');api.fx('chest');api.localLine('Echo','A latch opens in the tide colony.')}
      else api.localLine('Echo','One of the platform bells is still humming.')
    });
    case 'ruins':
      if(!flag('resonant'))return api.localLine('Empty house','A shell-shaped latch. Listen to the cave next door.');
      if(flag('tideBow'))return api.localLine('Empty house','There is a handprint where the bow hung.');
      return story('tideBow',[['Pip','The people who lived here drew their doors on the wall before they left.'],['Venn','There’s a bow behind this one. Look at the string.'],['Pip','It’s a bell rope.'],['Venn','The Tidebow. It’ll give us a head start.']]);
    case 'camp':return story('fireDeep',[['Pip','If we take the fire upstairs, the light here goes out.'],['Venn','Then we leave my lamp.'],['Pip','Your dad made it.'],['Venn','He made it so somebody walking home in the dark could see.']])
   }
 }
 function key(k){
   if(film){if(api.ok(k)||k==='KeyX')next();return}
   if(['KeyX','Tab','KeyU','KeyZ'].includes(k))return leave();
   if(!api.ok(k)||!tag())return;
   stop();
   if(tag()===2)return use();
   const right=tag()>=4,to=dest(tag());
   if(!valid(to))return leave();
   if(id==='vault'&&right&&!flag('starIron'))return api.localLine('Foundry lock','Recover the key and defeat the Brass Sexton first.');
   x=right?98:862;id=to;time=0;api.fx('door');api.checkpoint()
 }
 function tick(dt){
   if(film){film.t+=dt;return}
   time+=dt;
   const a=+keys.has('KeyD')-+keys.has('KeyA'),b=+keys.has('KeyS')-+keys.has('KeyW');
   const step=dt*(keys.has('ShiftLeft')||keys.has('ShiftRight')?340:202)/(Math.hypot(a,b)||1);
   const moved=moving;moving=!!(a||b);
   if(moving){dir=a?a>0?'E':'W':b>0?'S':'N';dist+=step}
   x=max(58,min(902,x+a*step));y=max(320,min(422,y+b*step));
   if(moved&&!moving)api.checkpoint()
 }
 function draw(hidden){
   const t=api.reduced?0:time, room=rooms[id], sea=!ship(),sun=flag('starIron')||ship();
   const color=sea?'#74ecf2':'#ffbe58',dark='#100e21';
   const box=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(R(x),R(y),w,h)};
   function lamp(x,y,r,col){
     const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col+'da');g.addColorStop(1,col+'00');box(x-r,y-r,2*r,2*r,g)
   }
   c.save();box(0,0,960,540,dark);
   // Follow the actor inside the painted floor. No freestanding entry frames.
   const art=im[room[1]],r=names.indexOf(id),u=(x-58)/844;
   const w=api.reduced?960:1192,h=R(w*art.height/art.width),ox=R((960-w)*u);
   // The four bounds are fractions of the original plate, independent of zoom.
   const bounds={
     captain:[.12,.89,.44,.84],galley:[.245,.86,.45,.80],engine:[.16,.85,.50,.79],
     sky:[.1,.9,.43,.77],field:[.21,.79,.49,.76],rail:[.1,.9,.425,.79],
     city:[.18,.85,.52,.79],vault:[.25,.75,.50,.74],pit:[.13,.88,.62,.80],
     well:[.19,.8,.52,.76],nest:[.2,.81,.51,.7],camp:[.406,.718,.48,.695],
     grotto:[.25,.72,.43,.76],ruins:[.16,.84,.5,.76]
   };
   const [left,right,back,front]=bounds[id],oy=R((540-h)*.52);
   const xx=R(ox+w*(left+(right-left)*u)),yy=R(oy+h*(back+(front-back)*(y-320)/102));
   c.drawImage(art,ox,oy,w,h);
   if(h<540)c.drawImage(art,0,art.height-8,art.width,8,0,h+oy,960,540-h-oy);
   const ax=v=>R(ox+w*v),ay=v=>R(oy+h*v);
   if(sea)box(0,0,960,540,id==='pit'?'#4a0a1b20':'#04143734');
   if(id==='rail'||id==='well'||id==='city'||id==='ruins'||id==='grotto'){
     // Rain on the glazed platform, air bubbles under the salt roof.
     const rain=id==='city'||id==='ruins';
     for(let j=0;j<84;j++){
       const v=(j*37+(rain?230:22)*t)%530;
       const px=R((j*113+ox*.33+1000+sin(t+j)*9)%960);
       box(px,rain?v:530-v,2,rain?6:2,j%4?'#b9eeff55':'#fffad2a8')
     }
     if(id==='rail'){
       const sx=ax(.54),sy=ay(.07);
       for(let j=0;j<15;j++){
         const v=(j/15+t*.32)%1;
         c.save();c.globalAlpha=.18*(1-v);
         lamp(sx-v*100,sy-v*75,16+v*34,'#e6d9fa');c.restore()
       }
     }
   }
   const lights={galley:[[.48,.26]],engine:[[.5,.12]],captain:[[.31,.19],[.69,.19]],sky:[[.65,.18]],
       rail:[[.29,.2],[.61,.17]],pit:[[.46,.46]],nest:[[.35,.16],[.65,.16]],city:[[.51,.25]],
       ruins:[[.52,.22]],field:[[.51,.12]],vault:[[.5,.2]],grotto:[[.5,.16]],well:[[.5,.22]]};
   for(const [a,b] of lights[id]||[]){
     const heat=['galley','engine','pit','city','ruins','nest','captain'].includes(id);
     const glow=heat?'#ff8833':'#74deff';
     c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.29+sin(t*4)*.04;
     lamp(ax(a),ay(b),94,glow);c.restore()
   }
   if(id==='captain'){
     const px=ax(.5),py=ay(.26);
     if(flag('shipDisplay')){
       const plate=flag('photo')?im['plates/homes.png']:im.map;
       box(px-54,py-32,108,64,'#321729');box(px-51,py-29,102,58,gold);
       c.drawImage(plate,px-48,py-26,96,52)
     }
     for(const [j,k] of ['scope','starIron','crownDeep','watchWon','fireDeep'].entries())if(flag(k)){
       const mx=px-60+j*30;
       box(mx-7,py+38,14,24,'#74253c');box(mx-6,py+38,12,3,gold);
       TideUI.diamond(c,mx,py+48,4,gold)
     }
   }
   if(id==='camp'){
     const sx=ax(.446),sy=ay(.41);
     for(let i=0;i<13;i++){
       const a=i*6.28/13;
       box(sx+31*cos(a)-6,sy+12*sin(a),13,9,'#3b2836');
       box(sx+31*cos(a)-5,sy+12*sin(a),10,4,'#ab8171')
     }
     for(let j=0;j<44;j++){
       const f=(j*.13+t*.72)%1;
       box(sx-22+(j*17%45)*(1-f)+20*f,sy-f*47,6,11,f<.25?'#fff590':f<.58?'#ffbc3e':'#df4826')
     }
     lamp(sx,sy-16,109,'#ff9738')
   }
   if(id==='field'){
     // A row of brass memorial tablets follows the bend of the footbridge.
     for(let i=0;i<7;i++){
       const a=(i-3)/3,px=ax(.5+.176*a),py=ay(.365+.078*a*a);
       box(px-17,py+4,37,5,'#22163287');box(px-14,py-25,28,32,'#342238');
       box(px-12,py-26,24,30,'#92725d');box(px-10,py-24,20,24,'#483544');
       for(let j=0;j<3;j++)box(px-6,py-16+j*4,12-j*2,1,'#e4b777');
       lamp(px,py-23,flag('stone')?16:5,'#ffc477')
     }
   }
   if(id==='field'||id==='pit'||id==='camp'||id==='engine')for(let j=0;j<63;j++){
     const py=(j*31+480-(t*17)%480)%480;
     box((j*557+ox*.4+1000+sin(t+j)*8)%960,py,2,2,'#ffe299af')
   }
   if(id==='vault'||id==='sky'){
     c.save();c.translate(ax(.5),ay(.63));c.scale(1,.39);
     const size=id==='sky'?87:138;
     for(let j=0;j<64;j++){
       const a=j*Math.PI/32+t*.18;
       TideUI.diamond(c,R(size*cos(a)),R(size*sin(a)),j%8?2:6,j%8?'#ffdf9890':mint)
     }
     c.restore()
   }
   if(!film&&!hidden&&tag()!==2){
     const mx=ax(.5),my=ay((back+front)*.5)+R(sin(t*3)*4);
     lamp(mx,my,16,'#f6b753');TideUI.diamond(c,mx,my,5,paper)
   }
   const scale=.99+(yy-270)/630;
   c.save();c.translate(xx,yy);c.scale(scale,scale);
   if(context.who==='pip')c.drawImage(im.pipField,(moving?floor(t*9)%3:0)*96,({N:2,W:1,E:3,S:0})[dir]*96,96,96,-48,-88,96,96);
   else TideActors.draw(c,im,{x:0,y:0,who:'venn',dir,time:t,idle:moving?0:1,stride:dist,speed:moving?185:0,run:false,reduced:api.reduced});
   c.restore();
   if(!hidden&&!film){
     gradient(0,0,960,105,[[0,'#080719ea'],[1,'#08071900']]);
     type(room[0],28,22,gold,0,680,2);
     type(ship()?'X   Mailroom':'X   Surface',934,22,paper,1);
     gradient(0,401,960,139,[[0,'#08071900'],[.68,'#080719e0'],[1,'#080719ff']]);
     const title=i=>rooms[room[i]]?.[0]||room[i];
     const label=i=>title(i).split('   ·')[0];
     type('<   '+label(3),25,496,tag()===3?gold:paper,0,260);
     type(label(4)+'   >',935,496,tag()===4?gold:paper,1,260);
     if(action())type('E   '+(tag()===2?action():tag()===5?'Enter the caves':'Continue'),480,456,gold,.5,592);
     if(id==='rail'&&tag()===2)type('W   Cave stairs',480,496,mint,.5,300)
   }
   if(film){
     const [name,line]=film.lines[film.index],u=api.reduced?1:min(1,film.t/.84);
     box(0,0,960,540,'#090822ac');
     gradient(0,160,960,328,[[0,'#100b2100'],[.28,'#0c0a20e8'],[1,'#100d1ee1']]);
     const left=name==='Venn',w=324+R(24*u);
     c.drawImage(im[name.toLowerCase()+'P'],0,0,320,320,left?12:940-w,540-w,w,w);
     const cx=left?632:328;
     box(0,0,960,52,dark);box(0,489,960,51,dark);
     type(name,cx,257,gold,.5,520,3);
     ui.wrap(line,494).forEach((s,i)=>type(s,cx,301+i*32,paper,.5,515));
     type('E   Continue',cx,447,mint,.5)
   }
   c.restore()
 }
 return {key,tick,draw,state,stop,place:()=>rooms[id][0],goal:()=>action()||'Walk to either door.'}
};

// The same elapsed campaign clock drives the streets and the survey.
window.PostalWeather=function(api,local=false){
 const {c}=api,t=api.age||0,season=Math.floor(t/540)%4,phase=(t+78)%180/180;
 const night=Math.max(0,Math.cos(phase*Math.PI*2)),dusk=Math.max(0,1-Math.abs(phase-.74)*18);
 const snow=season===3,rain=!snow&&Math.floor(t/60)%4===1;
 c.save();
 function fill(k,a){c.globalAlpha=a;c.fillStyle=k;c.fillRect(0,0,960,540)}
 fill(['#99ff9a','#ffd470','#ff6126','#7cdfff'][season],season===0?.02:.075);
 fill('#f4743c',.24*dusk);fill('#08103e',.41*night);
 if(snow||rain||season===2){
   c.globalAlpha=.52;c.fillStyle=rain?'#bceaff':snow?'#ffffff':'#ff963d';
   const u=api.reduced?0:t;
   for(let i=0;i<(rain?158:59);i++){
     const x=(i*223+u*(rain?68:17)+12*Math.sin(i+u*2))%960,y=(i*31+u*(rain?366:33+i%25))%540;
     c.fillRect(Math.round(x),Math.round(y),rain?1:3,rain?9:3)
   }
 }
 if(local&&api.flag('broken')){
   for(let i=0;i<19;i++){
     const x=i*54+4,y=35+Math.sin(i*.7)*13;
     c.globalAlpha=.83;c.fillStyle=i%2?'#e09758':'#50bcb5';c.fillRect(x,y,9,15);
     c.fillStyle='#fff3aa';c.fillRect(x+2,y+2,5,10)
   }
 }
 c.restore()
};
