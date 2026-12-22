// Postal lifts share the survey bookmark. All story switches stay on the surface.
window.PostalDepths=function(api,context,leave,saved){
 const {c,im,keys}=api,{sin,cos,round:R,max,min,abs,floor}=Math;
 const ui=MenuInk(c,im), {type,gradient,gold,mint,paper}=ui;
 const flag=api.flag,chapter=context.chapter;
 const rooms={
  captain:['Captain’s cabin','Ship log','Return to mailroom','galley'],
  galley:['Galley','Share supper','captain','engine'],
  engine:['Walking engines','Examine the clutch','galley','sky'],
  sky:['Observation deck','Look through the glass','engine','captain'],
  field:['Severance Field','Read the memorial','Surface','rail'],
  rail:['Drowned Line   ·   Platform Seven','Ring for the last train','field','city'],
  city:['Lower Orison   ·   Nursery','Open the register','rail','vault'],
  vault:['Meridian Vault','Turn the eighth key','city','pit'],
  pit:['The Empty Foundry','Challenge the pit','vault','well'],
  well:['The Salt Cathedral','Speak to the diver','pit','nest'],
  nest:['The Hollow Mile','Lift the fallen beam','well','camp'],
  grotto:['The Singing Caves','Tune the shell','rail','ruins'],
  ruins:['The abandoned tide colony','Search the empty house','grotto','city'],
  camp:['The last signal fire','Sit by the fire','nest','Surface']
 };
 const names=Object.keys(rooms),valid=k=>Object.hasOwn(rooms,k);
 let id=valid(saved.id)?saved.id:'field',x=min(902,max(58,+saved.x||480)),y=min(422,max(320,+saved.y||377)),time=0,dist=0,dir='N',moving=false;
 let film=null;
 const ship=()=>names.indexOf(id)<4;
 const branch=()=>id==='rail'&&y<=334&&abs(x-480)<102;
 const tag=()=>branch()?5:x<150?3:x>810?4:abs(x-480)<102?2:0;
 const dest=i=>i===5?'grotto':rooms[id][i-1],action=()=>tag()?(rooms[dest(tag())]?.[0]||dest(tag())):'';
 const state=()=>({id,x,y});
 function stop(){keys.clear();moving=false}
 function scene(lines,done){
   stop();
   const key=Object.keys(LiftLines).find(k=>LiftLines[k]===lines);
   if(key&&api.playFilm('lift_'+key,()=>{done?.();api.checkpoint()}))return;
   film={lines,index:0,t:0,done};api.fx('turn')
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
    case 'galley':return scene(chapter<8?LiftLines.galley:LiftLines.supper,()=>api.mark('rested'));
    case 'engine':return api.localLine('Orrik’s notebook',flag('starIron')?'Star iron sits in the clutch. The pistons strike together. Every attack gains 8 power.':chapter<9?'Leave two sockets free for the wing roots. Do not let Pip store biscuits in them.':'A brass rubbing shows a furnace beneath the Spindle. Star iron would fit these teeth.');
    case 'sky':return story('scope',LiftLines.sky);
    case 'field':return story('stone',LiftLines.field);
    case 'rail':return story('signal',LiftLines.rail);
    case 'city':
      if(!flag('signal'))return api.localLine('Sorting office','The pneumatic tube runs back to Platform Seven. The brass striker is still.');
      if(flag('ledgerDeep'))return api.localLine('Nursery',flag('namesDeep')?'The list hangs low enough for children to read.':'The families have their envelopes back.');
      return scene(LiftLines.city,()=>api.choose('Where should the names go?',['On the nursery wall','Back to the families'],j=>api.mark('ledgerDeep',{namesDeep:!j})));
    case 'vault':
      if(!flag('stone')||!flag('ledgerDeep'))return api.localLine('Eighth recess','Read the memorial at Severance Field, ring at Platform Seven and open the register in Lower Orison.');
      if(!flag('deepKey'))return story('deepKey',LiftLines.vault);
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
      return story('tideBow',LiftLines.ruins);
    case 'camp':return story('fireDeep',LiftLines.camp)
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
   const art=im['plates/lift-'+id+'.png'],u=(x-58)/844;
   const w=api.reduced?960:1192,h=R(w*art.height/art.width),ox=R((960-w)*u);
   // The four bounds are fractions of the original plate, independent of zoom.
   const bounds={
     captain:[.18,.81,.50,.79],galley:[.29,.75,.52,.80],engine:[.18,.81,.57,.82],
     sky:[.23,.8,.54,.82],field:[.18,.83,.58,.79],rail:[.14,.86,.59,.82],
     city:[.19,.80,.57,.80],vault:[.21,.79,.61,.84],pit:[.15,.86,.54,.81],
     well:[.21,.79,.57,.80],nest:[.17,.84,.47,.78],camp:[.4,.8,.54,.81],
     grotto:[.23,.72,.49,.8],ruins:[.21,.81,.56,.8]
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
       const sx=ax(.66),sy=ay(.23);
       for(let j=0;j<15;j++){
         const v=(j/15+t*.32)%1;
         c.save();c.globalAlpha=.18*(1-v);
         lamp(sx-v*100,sy-v*75,16+v*34,'#e6d9fa');c.restore()
       }
     }
   }
   const lights={galley:[[.51,.385]],engine:[[.5,.419]],captain:[[.31,.19],[.69,.19]],sky:[[.65,.18]],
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
       const plate=flag('photo')?im['plates/lift-supper.png']:im.map;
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
     const sx=ax(.28),sy=ay(.652);
     for(let j=0;j<44;j++){
       const f=(j*.13+t*.72)%1;
       box(sx-22+(j*17%45)*(1-f)+20*f,sy-f*47,6,11,f<.25?'#fff590':f<.58?'#ffbc3e':'#df4826')
     }
     lamp(sx,sy-16,109,'#ff9738')
   }
   if(id==='field'&&flag('stone'))for(let j=0;j<7;j++)lamp(ax(.135+j*.12),ay(.45+.02*abs(j-3)),14,gold);
   if(id==='vault'&&flag('deepKey'))lamp(ax(.49),ay(.33),68,mint);
   if(id==='field'||id==='pit'||id==='camp'||id==='engine')for(let j=0;j<63;j++){
     const py=(j*31+480-(t*17)%480)%480;
     box((j*557+ox*.4+1000+sin(t+j)*8)%960,py,2,2,'#ffe299af')
   }
   if(id==='sky'){
     c.save();c.translate(ax(.5),ay(.677));c.scale(1,.39);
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
     const title=i=>rooms[room[i-1]]?.[0]||room[i-1];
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
