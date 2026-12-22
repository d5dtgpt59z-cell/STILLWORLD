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
// Each encounter owns its joint layers. No full-frame atlas expansion,
// network asset fetches or background animation loops are needed.
window.EnemyStage=function(api){
 'use strict';
 const {c,im,step,hold,ramp,clamp,mix,light,shade,compass,slots,anchors,star,gold,aqua,amber}=api;
 const {sin,cos,round:R,max,min,floor}=Math;
 const actors={},reactions=[-1,-1],strength=[1,1],fallen=[-1,-1];
 let clock=0;
 function make(id){
   if(id==='choir')ChoirArmor(im);
   if(id==='breaker'||id==='regent')SpindleArmor(im);
   const keeper=id==='keeper',mine=id==='whistle'||id==='slag'||id==='breaker';
   const frames=[0,1,2,3].map(i=>{
     if(keeper)return im['bell'+i];
     const a=document.createElement('canvas');a.width=a.height=320;
     a.getContext('2d').drawImage(im[id],i%2*320,(i>>1)*320,320,320,0,0,320,320);return a
   });
   const render=(keeper?KeeperPoses:mine?MinePoses:RoadPoses)({id,frames,step,ramp,hold,clamp,mix,...EnemyParts(frames)});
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
 function draw(b,a,motion){
   const {id,i}=b,base=anchors[id],keeper=id==='keeper',bat=id==='whistle',ray=id==='ray',breaker=id==='breaker',clerk=id==='inspector',slag=id==='slag'||breaker,bear=id==='coffin';
   const dead=!b.hp,fall=dead?max(0,clock-fallen[i]):-1;
   if(fall>=.82)return {};
   const elapsed=clock-reactions[i],hurt=elapsed<.42?elapsed:-1;
   const warden=id==='warden'||id==='choir'||id==='regent',bird=id==='lacewing',air=bird||bat||ray;
   const act=a?.actor===-1&&a.foe===i,phase=(keeper||warden)&&a?.actor===-2?a.age:-1;
   const q=act?a.age-a.impact:-2;
   const pairedBird=api.room!=='latch'&&bird;
   const scale=keeper?1:(breaker?319:clerk?(api.room==='escort'?272:308):bird?(pairedBird?181:254):id==='choir'?290:ray&&['trawl','tidebell'].includes(api.room)?248:warden?339:['grove','watch'].includes(api.room)?(bear?269:215):bat?170:slag?251:ray?290:bear?319:252)/320;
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
         const heavy=slag||bear||clerk&&a.key==='punch';
         x=mix(x,heavy?dest[0]-128:x+(ray?29:42),drive)-(slag?14:ray?9:17)*wind;
         if(ray)y+=-12*wind+5*drive;
         else{
           up=(bear?31:slag?26:11)*sin(drive*Math.PI);
           if(heavy)y=mix(y,dest[1]+5,drive);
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
   if(keeper){
     shade(214,350,186,31,.91*fade);shade(164,357,82,13,.87*fade);shade(311,352,62,12,.86*fade)
   }else shade(x,air?base[6]:y+up-3,bat?64:bear?134:ray||slag?112:87,bat?10:ray?12:19,fade*(air?.44:.86));
   if(!motion){
      if(id==='choir')ChoirArmor(im);
      if(breaker||id==='regent')SpindleArmor(im);
      const k=dead||hurt>=0||phase>=0?3:!act?0:q<-.26?1:q<.18?2:q<.34?1:0;
      c.save();c.globalAlpha=fade;
      if(keeper){
         const pic=im['bell'+k];c.drawImage(pic,206-floor(pic.width/2),369-pic.height)
      }else c.drawImage(im[id],(k%2)*320,(k>>1)*320,320,320,R(x-160*scale),R(y-(air?160:305)*scale),R(320*scale),R(320*scale));
      c.restore();
      if(!dead&&b.mark)compass(base[0],base[1],keeper?36:30,0);
      return {}
   }
   const r=actors[id]||(actors[id]=make(id)),{layer,context:g,pad}=r;
   const dx=keeper?59:R(x-160*scale),dy=keeper?75:R(y-(air?160:305)*scale);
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
   if(fall>.30)shatter(layer,X,Y,W,H,step(fall,.3,.82),aqua);
   else c.drawImage(layer,X,Y,W,H);
   c.restore();
   const p=r.points,project=pair=>pair&&[dx+R(pair[0]*scale),dy+R(pair[1]*scale)];
   const eye=project(p.eye),bell=project(p.bell),fist=project(p.fist);
   if(!dead){
     if(keeper){
       const heat=p.heat||0;
       light(...bell,66,'#09d2cc',.22+.12*sin(t*3)+b.time*.23+.14*heat+.34*p.charge);
       light(...eye,17,b.phase===2?'#ff9031':'#54fff4',.70+.13*sin(t*4));
       if(p.charge>.015&&p.open<.1)light(...fist,65,amber,p.charge*.64);
       if(p.open>0)light(...bell,112,aqua,p.open*.3);
       if(act&&a.key==='crush'&&p.contact>0){
         light(315,357,71,amber,p.contact*.53);
         if(q>=0){
           c.save();
           for(let j=0;j<17;j++){
             const u=step(q,0,.21+.042*(j%4)),d=(j%2?-1:1)*(27+(j*17)%75);
             const xx=R(314+d*(.27+u)),yy=R(359-u*(1-u)*(62+j*28%103));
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
         light(165,125,114,'#ff5b16',.12+.13*heat);
         light(153,267,61,'#fd8028',.18*heat)
       }
       if(b.mark)compass(...bell,36,t)
     }else{
       if(eye)light(...eye,bird?22:bat?29:ray?24:slag?33:warden?21:52,bird?'#39ebff':ray?'#ff5f37':bat?'#ffc157':breaker?'#64fff2':slag||bear?'#ff9218':warden?'#4cffff':'#ff747d',.3+b.time*.25+.08*sin(t*4)+(act?.18:0));
       if(bird&&bell)light(...bell,29,amber,.2+.17*sin(t*4)+(act?.45:0));
       if(warden&&bell)light(...bell,77,b.phase===2?'#ff5224':'#b27eff',.29+.24*b.time+.08*sin(4*t)+(act?.19:0));
       if(slag)light(x-15,y-129,70,breaker?'#4ffaff':'#ff901d',.19+.1*sin(5*t)+.2*b.time+(act?.33:0));
       if(b.mark)compass(x,air?y:y-(bear?92:86),bat?27:34,t)
     }
   }
   return {eye,bell,fist}
 }
 return {draw,signal,update}
};
