// Native art coordinates throughout. Cut each joint once, on first appearance,
// then keep the actual painted pixels and rotate them on whole-pixel pins.
window.EnemyParts=function(frames){
 'use strict';
 function put(c,pic,px,py,x=px,y=py,degrees=0){
    if(!degrees){c.drawImage(pic,Math.round(x-px),Math.round(y-py));return}
    c.save();c.translate(Math.round(x),Math.round(y));c.rotate(degrees*Math.PI/180);
    c.drawImage(pic,-px,-py);c.restore()
 }
 function part(index,poly,cuts=[]){
   const frame=frames[index],pic=document.createElement('canvas');
   pic.width=frame.width;pic.height=frame.height;
   const c=pic.getContext('2d');
   function path(p){
     c.beginPath();c.moveTo(p[0],p[1]);
     for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);c.closePath()
   }
   c.save();path(poly);c.clip();c.drawImage(frame,0,0);c.restore();
   c.globalCompositeOperation='destination-out';
   for(const cut of cuts){path(cut);c.fill()}
   return pic
 }
 return {part,put}
};

// The abbey guard wears blue steel and a silver pipe crown. Dye the
// metal once, so reduced motion and the field guide see the same armor.
window.ChoirArmor=function(im,suffix=''){
 const key='choir'+suffix,pic=im['warden'+suffix];
 if(im[key])return im[key];
 const a=document.createElement('canvas');a.width=pic.width;a.height=pic.height;
 const g=a.getContext('2d');g.drawImage(pic,0,0);
 // Use blend modes instead of reading pixels. Local assets launched
 // through file: can be displayed but browsers block direct pixel reads.
 g.save();
 g.globalCompositeOperation='color';
 g.globalAlpha=.62;g.fillStyle='#5981c7';g.fillRect(0,0,a.width,a.height);
 g.globalCompositeOperation='screen';
 g.globalAlpha=.10;g.fillStyle='#70aeff';g.fillRect(0,0,a.width,a.height);
 g.globalCompositeOperation='destination-in';g.globalAlpha=1;
 g.drawImage(pic,0,0);g.restore();
 im[key]=a;return a
};

// The harbor and the regulator keep separate liveries. These cached
// canvases draw from the original field and battle sheets even offline.
window.SpindleArmor=function(im,suffix=''){
 for(const [id,base,ink,gleam] of [['breaker','slag','#00868e','#42dcff'],['regent','warden','#b31f46','#ff723e']]){
   const name=id+suffix,pic=im[base+suffix];
   if(im[name]||!pic)continue;
   const a=document.createElement('canvas');a.width=pic.width;a.height=pic.height;
   const g=a.getContext('2d');g.drawImage(pic,0,0);
   const size=suffix?128:320;
   // Preserve the original brass on the dial and the fur beneath the
   // sea glass. The dye falls off between the plates and their bearer.
   for(let y=0;y<a.height;y+=size){
     const dye=g.createLinearGradient(0,y,0,y+size);
     if(id==='regent'){
       dye.addColorStop(0,'#512f7940');dye.addColorStop(.4,ink+'58');
       dye.addColorStop(.62,ink+'c2');dye.addColorStop(.95,'#672e6792')
     }else{
       dye.addColorStop(.21,ink+'fb');dye.addColorStop(.49,ink+'e8');
       dye.addColorStop(.62,'#103d825c');dye.addColorStop(1,'#174b8009')
     }
     g.globalCompositeOperation='color';g.fillStyle=dye;g.globalAlpha=1;g.fillRect(0,y,a.width,size)
   }
   g.globalCompositeOperation='overlay';g.fillStyle=gleam;g.globalAlpha=.26;g.fillRect(0,0,a.width,a.height);
   g.globalCompositeOperation='destination-in';g.globalAlpha=1;g.drawImage(pic,0,0);
   im[name]=a
 }
};
// All four painted poses are registered to the same heel. Trace the
// working joints on the source artwork so their pivots travel with them.
window.PostmasterPoses=function(im,{hold,ramp}){
   const scale=.47,poses=[
     // Center, heel, eye, wax seal, leading claw.
     [289,562,487,172,296,340,422,522],
     [945,562,1085,417,883,381,1020,526],
     [314,1205,461,826,279,988,582,967],
     [938,1205,988,686,919,907,1183,893]
   ];
   const point=(i,x,y)=>[160+(x-poses[i][0])*scale,305+(y-poses[i][1])*scale];
   const frames=poses.map((_,i)=>{
     const surface=document.createElement('canvas');surface.width=surface.height=320;
     const g=surface.getContext('2d'),x=i%2?634:0,y=i>1?632:0;
     g.imageSmoothingQuality='high';
     g.drawImage(im.postmaster,x,y,620+(x?0:14),578,...point(i,x,y),(x?620:634)*scale,578*scale);
     return surface
   });
   const {part,put}=EnemyParts(frames);
   const trace=(i,outline)=>outline.flatMap(([x,y])=>point(i,x,y));
   const whole=[0,0,320,0,320,320,0,320];
   // Rotate both fans about their shared hinge, behind the pauldrons.
   const wing=trace(0,[[0,0],[375,0],[379,147],[344,171],[325,218],[340,249],[341,273],[324,289],[293,266],[275,289],[248,283],[227,288],[227,272],[182,274],[152,289],[0,289]]);
   const tassel=trace(0,[[0,392],[39,392],[47,418],[45,469],[0,486]]);
   const coat=part(0,whole,[wing,tassel]),fan=part(0,wing),fringe=part(0,tassel);
   const fist=trace(2,[[430,980],[472,964],[489,912],[633,912],[633,1110],[423,1115],[405,1063],[419,1040],[413,1004]]);
   const shoulder=part(2,whole,[fist]),gauntlet=part(2,fist);
   const pivot=point(0,323,273),cord=point(0,37,404),elbow=point(2,450,1027);
   const pins=poses.map(([, ,x,y,u,v,j,k],i)=>({eye:point(i,x,y),bell:point(i,u,v),fist:point(i,j,k)}));
   return (g,{t,move,q,hurt,stage,phase,fall})=>{
      const {sin}=Math;
      const volley=move==='letters';
      const rear=phase>=0&&phase<1.18||fall>=0||hurt>=0&&hurt<.23;
      const i=fall>=.24?1:rear?3:!move||q>=.38?0:q<-.23||q>.20?1:volley?3:2;
      if(i===0){
        const beat=sin(t*(stage===2?5.4:3));
        const lift=stage===2?4:1;
        put(g,fan,...pivot,...pivot,lift+beat*2.4);
        put(g,fringe,...cord,...cord,6*sin(t*4.3));
        put(g,coat,0,0)
      }else if(i===2){
        const swing=hold(q,-.20,-.018,.038,.21);
        put(g,gauntlet,...elbow,...elbow,25*swing-11);
        put(g,shoulder,0,0)
      }else g.drawImage(frames[i],0,0);
      // The furnace catches under the wax at the last collection.
      if(stage===2&&fall<0){
        const [x,y]=pins[i].bell;
        const glow=g.createRadialGradient(x,y,5,x,y,71);
        glow.addColorStop(0,'#fff4a3');glow.addColorStop(.45,'#ff3514');glow.addColorStop(1,'#fd201400');
        g.save();g.globalCompositeOperation='source-atop';
        g.globalAlpha=.38+.12*sin(t*6)+.45*(phase>=0?1-ramp(phase,.25,1):0);
        g.fillStyle=glow;g.fillRect(x-72,y-72,144,144);g.restore()
      }
      return pins[i]
   }
};
// The same joint cuts and native drawing coordinates serve field and battle.
// Dye the native artwork before cutting joints. The source remains untouched
// so opening a quest in the field guide cannot recolor an earlier encounter.
// Blend modes also work when a browser forbids pixel reads from local files.
window.TrialRig=(()=>{
 const pages=new WeakMap();
 return function trial(im,id,tools){
   const q=BellBattle.rules.quests[id],{base,dye,tint,hero}=q;
   const original=im[base];
   let sheets=pages.get(im);
   if(!sheets){sheets={};pages.set(im,sheets)}
   if(!sheets[id]){
     const atlas=document.createElement('canvas');
     const w=atlas.width=original.width,h=atlas.height=original.height;
     const g=atlas.getContext('2d');
     g.drawImage(original,0,0);
     for(const y of [0,h/2]){
       const wash=g.createLinearGradient(0,y,0,y+h/2);
       wash.addColorStop(0,tint);wash.addColorStop(.32,dye);wash.addColorStop(.7,dye);
       wash.addColorStop(1,hero===7?'#282042':tint);
       g.globalCompositeOperation='color';g.globalAlpha=.94;
       g.fillStyle=wash;g.fillRect(0,y,w,h/2)
     }
     g.globalCompositeOperation=hero===7?'multiply':'overlay';
     g.globalAlpha=hero===7?.65:.46;
     g.fillStyle=hero===1?'#e8ffff':dye;g.fillRect(0,0,w,h);
     g.globalCompositeOperation='screen';g.globalAlpha=hero===1?.33:.09;
     g.fillStyle=tint;g.fillRect(0,0,w,h);
     g.globalCompositeOperation='destination-in';g.globalAlpha=1;g.drawImage(original,0,0);
     sheets[id]=atlas
   }
   const copy=Object.create(im,{[base]:{value:sheets[id]}});
   const draw=window.GuardianArt?.plates[base]?GuardianArt.rig(copy,base,tools,tint):EnemyRig(copy,base,tools);
   // Translate the trial names into cues for each original articulated rig.
   return (c,f)=>{
     const move=!f.move?'':base==='slag'?'coals':base==='coffin'?'march':
       base==='postmaster'?(f.move==='mailbag'?'letters':'stamp'):
       base==='warden'?(f.move==='overtone'?'night':'snuff'):f.move;
     const pins=draw(c,{...f,move})||{};
     if(f.fall>=0)return pins;
     const [x,y]=pins.eye||pins.bell||[185,130];
     const hot=f.stage===2;
     const glow=c.createRadialGradient(x,y,3,x,y,hot?87:51);
     glow.addColorStop(0,tint);glow.addColorStop(1,tint+'00');
     c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=(hot?.64:.38)+.13*Math.sin(f.t*3.4);
     c.fillStyle=glow;c.fillRect(0,0,320,320);c.restore();
     return pins
   }
 }
})();
// Each caller owns its pose cache, render surface and world projection.
window.EnemyRig=function(im,id,{step,ramp,hold,clamp,mix}){
   if(id==='stoker')return StokerRig(im,{hold,ramp});
   if(BellBattle.rules.quests[id])return TrialRig(im,id,{step,ramp,hold,clamp,mix});
   if(window.GuardianArt?.plates[id])return GuardianArt.rig(im,id,{hold,ramp});
   if(id==='postmaster')return PostmasterPoses(im,{hold,ramp});
   if(id==='choir')ChoirArmor(im);
   if(id==='breaker'||id==='regent')SpindleArmor(im);
   const keeper=id==='keeper',mine=id==='whistle'||id==='slag'||id==='breaker';
   const frames=[0,1,2,3].map(i=>{
     if(keeper)return im['bell'+i];
     const a=document.createElement('canvas');a.width=a.height=320;
     a.getContext('2d').drawImage(im[id],i%2*320,(i>>1)*320,320,320,0,0,320,320);return a
   });
   return (keeper?KeeperPoses:mine?MinePoses:RoadPoses)({id,frames,step,ramp,hold,clamp,mix,...EnemyParts(frames)});
};
// Each encounter owns its joint layers. No full-frame atlas expansion,
// network asset fetches or background animation loops are needed.
window.EnemyStage=function(api){
 'use strict';
 const {c,im,step,hold,ramp,clamp,mix,light,shade,compass,slots,anchors,star,gold,aqua,amber}=api;
 const {sin,cos,round:R,max,min,floor}=Math;
 const actors={},reactions=[-1,-1],strength=[1,1],fallen=[-1,-1];
 let clock=0;
 function make(id){
   const keeper=id==='keeper',render=EnemyRig(im,id,{step,ramp,hold,clamp,mix});
   const layer=document.createElement('canvas'),pad=keeper?48:32;
   layer.width=keeper?464:384;layer.height=keeper?400:384;
   const context=layer.getContext('2d');context.imageSmoothingEnabled=false;
   return {render,layer,context,pad,key:'',points:null}
 }
 function signal(event,d){
   if(event!=='damage'||d.target>=0)return;
   const j=d.foe??0;
   reactions[j]=clock;strength[j]=d.damage>=150?1.3:1;
   if(d.down)fallen[j]=clock
 }
 function update(dt){clock+=dt}
 function shatter(layer,x,y,w,h,u,col){
   // Stagger the release from the top down. The last planted foot lingers
   // while the highest stones are already in flight.
   const rows=17,cols=19;
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const a=R(i*layer.width/cols),b=R((i+1)*layer.width/cols);
      const d=R(j*layer.height/rows),e=R((j+1)*layer.height/rows);
      const x0=R(i*w/cols),x1=R((i+1)*w/cols),y0=R(j*h/rows),y1=R((j+1)*h/rows);
      const n=i*173+j*19,v=ramp(u,.2*(j/rows)+.12*sin(n)**2,.96);
      const dx=R(((i-9)*10+51*sin(n))*v),dy=R((-154+77*cos(n*2))*v+99*v*v);
      const xx=x+x0+dx,yy=y+y0+dy,k=1-v*.68;
      c.drawImage(layer,a,d,b-a,e-d,xx,yy,R((x1-x0)*k),R((y1-y0)*k));
      if(v>.1&&n%6===0&&i>3&&i<14&&j>3&&j<15)star(xx,yy,R(6*sin(v*Math.PI)),n%4?gold:col)
   }
 }
 function draw(b,a,motion,machine){
   const {id,i}=b,base=anchors[id],keeper=id==='keeper',bat=id==='whistle',ray=id==='ray',breaker=id==='breaker',clerk=id==='inspector',slag=id==='slag'||breaker,bear=id==='coffin';
   const dead=!b.hp,fall=dead?max(0,clock-fallen[i]):-1;
   if(fall>=.82)return {};
   const elapsed=clock-reactions[i],hurt=elapsed<.42?elapsed:-1;
   if(machine&&im['iron_'+machine]){
     const pins=Machines.battle(c,im,machine,b,a,motion?clock:0,hurt,fall,motion);
     if(!dead&&b.mark)compass(...pins.eye,34,motion?clock:0);
     return pins
   }
   const guardian=BellBattle.rules.champions[id],postal=id==='postmaster',warden=id==='warden'||id==='choir'||id==='regent',bird=id==='lacewing',air=bird||bat||ray;
   const act=a?.actor===-1&&a.foe===i,phase=(keeper||warden||postal||guardian)&&a?.actor===-2?a.age:-1;
   const q=act?a.age-a.impact:-2;
   const pairedBird=api.room!=='latch'&&bird;
   const boss=i===0&&api.boss;
   const scale=BellBattle.rules.patrols[api.room]?base[7]*1.19/320:boss?boss.width/(keeper?294:320):keeper?1:(breaker?319:clerk?(api.room==='escort'?272:308):bird?(pairedBird?181:254):id==='choir'?290:ray&&['trawl','tidebell'].includes(api.room)?248:warden?339:['grove','watch'].includes(api.room)?(bear?269:215):bat?170:slag?251:ray?290:bear?319:252)/320;
   const t=motion?clock:0;
   let x=base[0],y=air?base[1]:base[6],up=0;
   const fade=dead?1-step(fall,.25,.82):1,glance=1-step(elapsed,0,.15);
   if(motion&&!keeper){
     const dest=slots[a?.intent?.target]||slots[0];
     if(bat)y-=6*sin(t*3.1)+3*cos(t*5.3);
     if(bird){
       x+=4*sin(t*3)+3*sin(t*2.1);y+=5*cos(t*5)+4*sin(t*3.75);
       if(act&&a.key==='needle'){
         const f=hold(q,-.23,-.02,.051,.38);
         x=mix(x,dest[0]-92,f);y=mix(y,dest[1]-51,f)-35*sin(Math.PI*f)
       }
     }
     if(ray)y+=6*sin(t*2.4)+2*sin(t*4);
     if(act&&!bird){
       if(bat){
         x+=22*hold(q,-.35,-.1,.08,.42)-8*hold(q,-.6,-.41,-.36,-.1);
         y-=7*hold(q,-.38,-.16,.01,.32)
       }else{
         const drive=hold(q,slag?-.265:-.27,-.016,.08,.41);
         const wind=hold(q,-.6,-.35,-.27,-.08);
         const heavy=slag||bear||clerk&&a.key==='punch'||postal&&a.key==='stamp'||guardian&&['tug','sap','auger','express','deadbolt','mallet','wick','kickback','dredge'].includes(a.key);
         // The trial beasts cast along the lane. Keep them clear of
         // the lead traveler even when the spell targets a back slot.
         const front=guardian?.hero!=null?min(dest[0],slots[0][0]):dest[0];
         x=mix(x,heavy?front-(boss?.reach??128):x+(ray?29:42),drive)-(slag?14:ray?9:17)*wind;
         if(ray)y+=-12*wind+5*drive;
         else{
           up=(bear?31:slag?26:11)*sin(drive*Math.PI);
           // Keep the tallest windups beneath the telegraph strip.
           if(heavy)y=mix(y,boss?max(372,dest[1]+5):dest[1]+5,drive);
           y-=up
         }
         if(id==='slag'&&drive>0){
            c.save();
            for(let j=0;j<19;j++){
              const p=(j*.47+3*t)%1;
              c.globalAlpha=drive*(1-p);
              c.fillStyle=j%2?'#ff913a':'#ffe592';
              c.fillRect(R(x-45-p*143),R(y-26-j*4),4+(j%5)*6,2)
            }
            c.restore()
         }
       }
     }
     if(hurt>=0)x-=R(hold(hurt,-.047,.05,.085,.368)*13*strength[i]);
     if(dead&&air)y+=R(100*ramp(fall,0,.53))
   }
   x=R(x);y=R(y);
   // Pin the Keeper to its heel line. Its 294px source is the sole
   // exception to the standard 320px sheet and has no bottom padding.
   const dx=R(x-(keeper?175:160)*scale),dy=R(y-(keeper?294:air?160:305)*scale);
   if(keeper){
     shade(dx+155*scale,dy+275*scale,186*scale,31,.91*fade);
     shade(dx+105*scale,dy+282*scale,82*scale,13,.87*fade);
     shade(dx+252*scale,dy+277*scale,62*scale,12,.86*fade)
   }else shade(x,air?base[6]:y+up-3,boss?base[7]*.57:BellBattle.rules.patrols[api.room]?base[7]*.5:bat?64:bear?134:ray||slag?112:87,bat?10:ray?12:boss?23:19,fade*(air?.44:.86));
   if(!motion){
      if(id==='choir')ChoirArmor(im);
      if(breaker||id==='regent')SpindleArmor(im);
      const k=dead||hurt>=0||phase>=0?3:!act?0:q<-.26?1:q<.18?2:q<.34?1:0;
      c.save();c.globalAlpha=fade;
      if(id==='choir'||id==='regent'||postal||guardian){
         // The pipes and crown are separate joints, absent from the
         // base atlas. Sample one still pose per state, never the clock.
         const rig=actors[id]||(actors[id]=make(id));
         const key='still/'+k+'/'+b.phase+((postal||guardian)&&act?a.key:'');
         const {layer,context:g,pad}=rig;
         if(rig.key!==key){
           g.clearRect(0,0,layer.width,layer.height);g.save();g.translate(pad,pad);
           rig.render(g,{t:0,stage:b.phase,phase:-1,move:k===1||k===2?postal||guardian?a.key:'borrow':'',q:k===1?-.35:0,hurt:k===3?0:-1,fall:-1});
           g.restore();rig.key=key
         }
         c.drawImage(layer,dx-R(pad*scale),dy-R(pad*scale),R(layer.width*scale),R(layer.height*scale))
      }else if(keeper){
         c.drawImage(im['bell'+k],dx,dy,R(294*scale),R(294*scale))
      }else c.drawImage(im[id],(k%2)*320,(k>>1)*320,320,320,dx,dy,R(320*scale),R(320*scale));
      c.restore();
      if(!dead&&b.mark)compass(base[0],base[1],keeper?36:30,0);
      return {}
   }
   const r=actors[id]||(actors[id]=make(id)),{layer,context:g,pad}=r;
   const X=dx-R(pad*scale),Y=dy-R(pad*scale),W=R(layer.width*scale),H=R(layer.height*scale);
   // Keep windups crisp and sample quieter loops on a traditional cel cadence.
   const hz=act||hurt>=0||phase>=0||dead?30:18;
   const f=floor(t*hz+1e-6),key=[f,hz,act?a.key:'',act?floor(q*hz+1e-6):0,hurt>=0,dead,phase>=0,b.phase].join('/');
   if(r.key!==key){
     g.clearRect(0,0,layer.width,layer.height);g.save();g.translate(pad,pad);
     r.points=r.render(g,{t:f/hz,stage:b.phase,phase,move:act?a.key:'',q,hurt,fall,power:strength[i]})||{};
     g.restore();
     if(glance>0){
       g.save();g.globalCompositeOperation='source-atop';g.fillStyle='#fff7c7';g.globalAlpha=.33*glance;
       g.fillRect(0,0,layer.width,layer.height);g.restore()
     }
     r.key=key
   }
   c.save();c.globalAlpha=fade;
   // The Postmaster survives to sort the mail. Only his seal breaks.
   if(fall>.30&&!postal&&!guardian)shatter(layer,X,Y,W,H,step(fall,.3,.82),aqua);
   else c.drawImage(layer,X,Y,W,H);
   c.restore();
   const p=r.points,project=pair=>pair&&[dx+R(pair[0]*scale),dy+R(pair[1]*scale)];
   const eye=project(p.eye),bell=project(p.bell),fist=project(p.fist);
   if(!dead){
     if(keeper){
       const heat=p.heat||0;
       light(...bell,66*scale,'#09d2cc',.22+.12*sin(t*3)+b.time*.23+.14*heat+.34*p.charge);
       light(...eye,17*scale,b.phase===2?'#ff9031':'#54fff4',.70+.13*sin(t*4));
       if(p.charge>.015&&p.open<.1)light(...fist,65*scale,amber,p.charge*.64);
       if(p.open>0)light(...bell,112*scale,aqua,p.open*.3);
       if(act&&a.key==='crush'&&p.contact>0){
         light(dx+256*scale,dy+282*scale,71*scale,amber,p.contact*.53);
         if(q>=0){
           c.save();
           for(let j=0;j<17;j++){
             const u=step(q,0,.21+.042*(j%4)),d=(j%2?-1:1)*(27+(j*17)%75);
             const xx=R(dx+(255+d*(.27+u))*scale),yy=R(dy+(284-u*(1-u)*(62+j*28%103))*scale);
             const size=2+j%5;
             c.globalAlpha=1-u*u;
             c.fillStyle='#27192e';c.fillRect(xx-1,yy-2,size+2,size+1);
             c.fillStyle='#8f6662';c.fillRect(xx,yy-1,size,size-1);
             c.fillStyle=j%3?gold:amber;c.fillRect(xx,yy-1,size-1,1)
           }
           c.restore()
         }
       }
       if(b.phase===2){
         light(dx+106*scale,dy+50*scale,114*scale,'#ff5b16',.12+.13*heat);
         light(dx+94*scale,dy+192*scale,61*scale,'#fd8028',.18*heat)
       }
       if(b.mark)compass(...bell,36,t)
     }else{
       if(postal&&bell)light(...bell,67,'#ff3b11',.12+.25*b.time+(act?.25:0));
       if(guardian&&bell)light(...bell,64,guardian.tint,.15+.16*b.time+(act?.19:0));
       if(guardian&&eye)light(...eye,23,guardian.tint,.41+.23*b.time);
       else if(eye)light(...eye,postal?23:bird?22:bat?29:ray?24:slag?33:warden?21:52,postal?'#63fff4':bird?'#39ebff':ray?'#ff5f37':bat?'#ffc157':breaker?'#64fff2':slag||bear?'#ff9218':warden?'#4cffff':'#ff747d',.3+b.time*.25+.08*sin(t*4)+(act?.18:0));
       if(bird&&bell)light(...bell,29,amber,.2+.17*sin(t*4)+(act?.45:0));
       if(warden&&bell)light(...bell,77,b.phase===2?'#ff5224':'#b27eff',.29+.24*b.time+.08*sin(4*t)+(act?.19:0));
       if(slag)light(x-15*scale,y-163*scale,87*scale,breaker?'#4ffaff':'#ff901d',.19+.1*sin(5*t)+.2*b.time+(act?.33:0));
       if(b.mark)compass(x,air?y:y-(boss?base[6]-base[1]:bear?92:86),bat?27:34,t)
     }
   }
   return {eye,bell,fist,x,y,scale}
 }
 return {draw,signal,update}
};
