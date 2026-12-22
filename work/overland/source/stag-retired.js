// Briar stag. Native pixel cutouts, moving joints and a shared saddle point.
// All four views use the field actors' faces and clothing from their own atlas.
window.BriarStag=function(c,im){
 'use strict';
 const {round:R,sin,cos,PI,min,max,floor}=Math, tau=PI*2;
 const sheet=document.createElement('canvas');sheet.width=120;sheet.height=128;
 const g=sheet.getContext('2d');g.imageSmoothingEnabled=false;
 const ink='#160e23',dark='#331529',umber='#542132',red='#823332',rust='#b65332',fox='#dc803d',sun='#f7b751',
       ivory='#ffe4a1',milk='#fff6d5',gold='#ef9936',moss='#113044',jade='#166365',sea='#33aaa0',mint='#a1f7cc';
 const box=(k,x,y,w=1,h=1)=>{g.fillStyle=k;g.fillRect(R(x),R(y),w,h)};
 // Scan the outline on integer rows to keep bends and moving highlights crisp.
 const hits=[];
 function poly(k,...v){
   let lo=128,hi=-128;
   for(let i=1;i<v.length;i+=2){lo=min(lo,v[i]);hi=max(hi,v[i])}
   g.fillStyle=k;
   for(let y=R(lo);y<R(hi);y++){
     hits.length=0;
     for(let i=0,j=v.length-2;i<v.length;j=i,i+=2){
       const a=v[j+1],b=v[i+1];
       if((a>y+.5)!==(b>y+.5))hits.push(R(v[j]+(v[i]-v[j])*(y+.5-a)/(b-a)))
     }
     hits.sort((a,b)=>a-b);
     for(let i=0;i<hits.length;i+=2)g.fillRect(hits[i],y,hits[i+1]-hits[i],1)
   }
 }
 function line(k,n,...v){
   const r=floor(n/2);g.fillStyle=k;
   for(let i=2;i<v.length;i+=2){
     const x=v[i-2],y=v[i-1],dx=v[i]-x,dy=v[i+1]-y,d=max(1,Math.ceil(max(Math.abs(dx),Math.abs(dy))));
     for(let j=0;j<=d;j++)g.fillRect(R(x+j*dx/d)-r,R(y+j*dy/d)-r,n,n)
   }
 }
 function at(x,y,sign,draw){g.save();g.translate(R(x),R(y));g.scale(sign,1);draw();g.restore()}
 function jewel(x,y){
   poly(ink,x-4,y,x,y-5,x+4,y,x,y+5);poly(gold,x-3,y,x,y-4,x+3,y,x,y+4);
   poly(jade,x-2,y,x,y-3,x+2,y,x,y+3);box(mint,x-1,y-1,2);box(milk,x-1,y-1)
 }
 function branch(far,profile){
   const forks=profile?[[0,0,-4,-5,-4,-11,-8,-15,-8,-21],[-4,-10,0,-14,1,-20],[-7,-15,-11,-16,-13,-20],[0,-4,4,-8,5,-13]]:
     [[0,0,6,-5,10,-11,14,-13,18,-21],[8,-9,7,-14,9,-22],[14,-14,19,-14,22,-18],[5,-4,2,-10,2,-16],[16,-17,14,-23]];
   for(const f of forks)line(ink,3,...f);
   for(const f of forks)line(far?rust:sun,1,...f);
   const x=profile?-4:6;
   line(far?umber:rust,3,0,0,x,-5);
   line(far?fox:ivory,1,0,0,x,-5,profile?-4:10,-11);
   for(const f of forks){
     const u=f.at(-2),v=f.at(-1);
     line(far?gold:milk,1,u,v+2,u,v-1);
   }
   const z=profile?-9:12;
   poly(moss,z,-12,z-5,-16,z-5,-19,z-1,-17,z+1,-14);
   line(jade,2,z-4,-17,z,-14);line(mint,1,z-5,-18,z-2,-16);
   line(ink,1,x,-5,x,-1);box(gold,x-1,-1,2,2);box(milk,x-1,-1)
 }
 function ear(flick){
   poly(ink,0,0,4,-5,11,-6-flick,8,-1,4,2,0,2);
   poly(fox,1,0,5,-4,9,-5-flick,7,-1,3,1);line(umber,1,2,0,7,-3-flick);
   line(ivory,1,4,-4,9,-5-flick)
 }
 // A walking hoof bears weight for over half a cycle. At a gallop the
 // hind feet push off together, then gather underneath before landing.
 function step(rear,far,m,run,phase,jump){
   const delay=(rear?.51-.19*run:0)+(far?.5-.39*run:0),p=(phase+delay)%1;
   const stance=.61-.33*run, swing=max(0,(p-stance)/(1-stance));
   const dx=p<stance?1-2*p/stance:-cos(PI*swing),rise=sin(PI*swing);
   return [(8+7*run)*m*dx*(1-jump)+(rear?9:-9)*jump,(6+6*run)*m*rise+8*jump]
 }
 function leg(rear,far,a,b,drift,up){
   const base=far?red:rust,shade=far?umber:red,rim=far?rust:fox;
   const x=R(a+drift+(rear?-3:0)),y=R(-3-up-(far?2:0));
   const bend=(rear?-1:1)*(2+up*.32);
   const kneeX=R(a+(x-a)*.59+bend),kneeY=R(b+(y-b)*.56);
   const hockX=R(x+(rear?1:-2)),hockY=y-4;
   const path=[a,b,kneeX,kneeY,hockX,hockY,x,y];
   line(ink,5,...path);line(ink,rear?9:7,a,b,a+R((kneeX-a)*.5),b+6);
   line(shade,3,...path);line(base,rear?7:5,a,b,a+R((kneeX-a)*.5),b+6);
   line(rim,1,a+2,b,kneeX+1,kneeY,hockX+1,hockY);
   line(far?red:fox,2,x-1,y-4,x,y-1);box(far?gold:ivory,x-1,y-4,3);
   poly(ink,x-2,y-1,x+2,y-1,x+4,y+2,x+4,y+3,x-2,y+3);
   box(far?umber:'#654251',x,y,2,2);box(far?rust:gold,x+1,y+1,2)
 }
 function eye(x,y,blink){
   line(umber,2,x-2,y-2,x+2,y-3);box(ivory,x-2,y-2,4);
   if(blink){line(ink,1,x-2,y,x+1,y,x+2,y-1);return}
   box(ink,x-2,y-1,5,3);box(ink,x-1,y-2,3,5);
   box(sea,x,y+1,2);box(milk,x-1,y-1,2);box(sun,x-2,y+3,3)
 }
 function headSide(flick,blink){
   at(4,-5,-1,()=>branch(true,true));
   poly(ink,-8,-3,-5,-8,5,-8,9,-2,16,3,16,7,12,10,5,8,1,7,-5,9,-9,4);
   poly(rust,-7,-3,-4,-7,4,-7,8,-1,14,4,12,8,5,6,-4,7,-8,3);
   poly(fox,-5,-6,4,-7,8,-1,14,4,10,6,5,2,-2,-2);
   poly(ivory,-4,5,1,3,7,5,11,5,13,8,6,7,1,6,-4,8);
   line(sun,1,-5,-6,4,-7,8,-1,12,2);line(milk,1,4,-6,7,-1);
   line(ink,2,11,3,14,4,14,7,11,8);box('#a47762',13,4,2);
   line(umber,2,9,1,6,6,-5,7);line(gold,1,8,1,6,5,-4,6);
   eye(2,0,blink);jewel(-4,6);
   at(-5,-3,-1,()=>ear(flick));
   at(-2,-6,1,()=>branch(false,true));
   box(sun,-5,-7,5);box(milk,-4,-7,2)
 }
 function side(m,run,phase,jump,head,flick,blink,wag,who,breath){
   const bob=R(breath),neck=R(head),bow=R(run*2+jump*3);
   for(const far of [true,false]){
     for(const rear of [true,false]){
       const [dx,h]=step(rear,far,m,run,phase,jump);
       leg(rear,far,(rear?-20:13)+(far?3:-2),bob-29,dx,h)
     }
     if(far)at(0,bob,1,()=>{
       // Raised white flag, dark guard hairs and the row of gold dapples.
       poly(ink,-26,-40,-33,-40+wag,-40,-46+wag,-38,-37+wag,-32,-33+wag,-26,-34);
       poly(ivory,-27,-38,-33,-38+wag,-38,-43+wag,-36,-37+wag,-30,-34);
       line(fox,2,-34,-36+wag,-29,-36);
       poly(ink,-31,-31,-30,-39,-26,-43,-18,-45,4,-44,13,-48,21,-45,23,-35,18,-25,12,-21,1,-22,-10,-25,-22,-21,-29,-25);
       poly(red,-29,-31,-28,-39,-24,-42,-16,-44,6,-43,17,-46,20,-36,17,-26,11,-23,1,-23,-10,-27,-23,-23);
       poly(rust,-29,-32,-28,-39,-23,-42,-14,-43,15,-43,17,-33,13,-26,1,-25,-9,-29,-19,-27,-24,-24);
       poly(fox,-29,-34,-27,-40,-22,-42,-13,-43,-6,-36,-20,-37,-25,-35);
       line(sun,1,-29,-37,-26,-41,-19,-43,-12,-43);
       poly(ivory,-16,-28,-9,-29,5,-26,14,-29,11,-23,1,-23,-8,-26);
       for(const [x,y] of [[-26,-38],[-21,-40],[-16,-39],[-24,-35],[-18,-36],[-28,-33]])box(ivory,x,y,2)
     })
   }
   at(0,bob,1,()=>{
     poly(rust,-29,-32,-25,-36,-19,-37,-14,-34,-20,-25,-25,-24,-27,-29);
     line(fox,1,-26,-33,-22,-35,-18,-35);line(red,1,-14,-33,-18,-27,-18,-25);
     poly(ink,7,-40,13,-50,18+bow,-56+neck,25+bow,-60+neck,31+bow,-53+neck,25,-37,26,-32,22,-33,20,-26,17,-27,15,-22,12,-27);
     poly(red,8,-40,15,-50,21+bow,-56+neck,28+bow,-55+neck,22,-37,16,-29,12,-27);
     poly(fox,10,-39,18,-50,24+bow,-56+neck,28+bow,-52+neck,20,-35,15,-31,13,-37);
     poly(ivory,24+bow,-53+neck,29+bow,-51+neck,23,-38,24,-34,21,-36,19,-30,18,-32,15,-26,15,-35);
     line(milk,1,27+bow,-49+neck,22,-39,22,-35);
     line(ink,4,13,-48,17,-43,23,-40);line(jade,2,13,-48,17,-43,23,-40);line(sun,1,14,-48,18,-44,23,-41);
     jewel(21,-39);
     poly(ink,-17,-45,9,-46,11,-32,1,-26,-16,-29);
     poly(gold,-16,-44,8,-45,9,-32,1,-28,-15,-30);
     poly(jade,-15,-44,7,-44,8,-33,1,-30,-14,-31);
     line(sea,1,-14,-34,0,-32,6,-34);jewel(-10,-35);
     line(ink,6,-13,-45,-7,-43,3,-43,9,-46);line(umber,4,-13,-45,-7,-43,3,-43,9,-46);
     line(sun,1,-14,-47,-7,-45,3,-45,9,-48);
     const pip=who==='pip';
     line(ink,6,-4,-44,4,-39,2,-30);line('#342644',4,-4,-44,4,-39,2,-30);
     line('#79546a',1,-3,-45,5,-39,4,-35);
     line(ink,5,2,-34,2,-29,7,-29);line(pip?gold:'#733932',3,2,-34,2,-30,6,-30);
     line(sun,1,0,-34,4,-34);line(gold,1,0,-30,0,-27,5,-27,6,-29);
     rider(who,'E',-4+bow,-43,run);
     // The bit follows the nod. The palm stays on the near rein.
     line(ink,2,1,-48,11,-46,22+bow,-51+neck);line(sun,1,1,-48,11,-46,22+bow,-51+neck);
     line(ink,5,-4+bow,-54,1+bow,-49,8+bow,-49);line(pip?jade:'#643036',3,-4+bow,-54,1+bow,-49,8+bow,-49);
     line(pip?gold:rust,1,-4+bow,-55,1+bow,-50,6+bow,-50);
     box(pip?gold:'#e99a5d',7+bow,-50,3,3);box(ivory,8+bow,-50,2);
     at(26+bow,-56+neck,1,()=>headSide(flick,blink))
   })
 }
 function rider(who,dir,x,y,lean){
   const pip=who==='pip',row={E:3,N:2,S:0}[dir],frame=pip?im.pipField:im.vennField;
   const h=pip?37:59,w=pip?81:64,d=R(h*w/96);
   g.save();g.translate(x,y);
   if(dir==='E')g.transform(1,0,-.09*lean,1,0,0);
   g.drawImage(frame,0,96*row*(pip?1:5)+(pip?35:8),96,h,-R(w/2),-d,w,d);
   g.restore()
 }
 function pair(draw){for(const sign of [-1,1])at(0,0,sign,()=>draw(sign))}
 function axial(north,m,run,phase,jump,head,flick,blink,wag,who,breath){
   for(const far of [true,false])pair(sign=>{
     const [drift,lift]=step(north!==far,sign<0,m,run,phase,jump);
     const foot=R((far?-9:-3)-lift+(north?-1:1)*drift*.3);
     const u=far?6:11,k=R(u+(north?-1:1)*lift/4);
     line(ink,5,u,-32,k,-14-lift*.43,u,foot);
     line(far?umber:rust,3,u,-32,k,-14-lift*.43,u,foot);
     line(far?red:fox,1,u+1,-32,k+1,-14-lift*.43,u+1,foot);
     box(far?sun:ivory,u-1,foot-2,3);box(ink,u-3,foot,6,4);box(far?umber:'#925648',u-1,foot+1,3)
   });
   at(0,breath,1,()=>{
     const nod=head+(north?0:6);
     const ears=()=>{
       at(0,-56+nod,1,()=>pair(()=>{
         at(7,-3,1,()=>ear(flick));at(6,-6,1,()=>branch(false,false))
       }))
     };
     if(north)ears();
     pair(()=>{
       poly(ink,0,-54,10,-48,16,-41,17,-28,14,-19,8,-15,0,-17);
       poly(red,0,-53,9,-47,14,-41,16,-29,13,-20,7,-17,0,-18);
       poly(rust,0,-51,10,-44,14,-37,14,-29,10,-20,7,-20,0,-24);
       poly(fox,5,-43,12,-40,14,-36,14,-27,11,-23,9,-28);
       line(sun,1,13,-37,14,-30,12,-26);
       line(ink,5,12,-45,17,-42,18,-28);line(jade,3,12,-45,17,-42,18,-28);
       line(sun,1,17,-40,18,-30);jewel(17,-34)
     });
     line(ink,7,-12,-46,0,-45,12,-46);line(umber,5,-12,-46,0,-45,12,-46);
     line(gold,1,-12,-48,0,-47,12,-48);
     if(!north){line(ink,8,0,-47,0,-55);line(red,5,0,-47,0,-55)}
     rider(who,north?'N':'S',0,north?-44:who==='pip'?-50:-46,0);
     pair(()=>{
       line(ink,6,7,-45,14,-40,16,-31);line('#392540',4,7,-45,14,-40,16,-31);
       line(ink,5,16,-32,16,-29,19,-28);
       line(who==='pip'?gold:'#86402c',3,16,-33,16,-30,18,-29);
       line(gold,1,13,-31,14,-26,20,-26,21,-29)
     });
     if(north){
       pair(()=>{
         poly(ink,0,-45,10,-44,13,-38,12,-35,0,-33);
         poly(jade,0,-44,10,-43,11,-36,0,-35);
         line(gold,1,0,-35,11,-36);
         poly(ivory,0,-33,5,-31,8,-27,5,-22,0,-20);
         for(const [x,y] of [[9,-31],[12,-28],[7,-33],[11,-33]])box(sun,x,y,2)
       });
       jewel(0,-40);
       poly(ink,-4,-33,3,-33,5+wag,-25,2+wag,-19,-3+wag,-25);
       line(red,4,0,-32,1+wag,-24);line(fox,2,-1,-32,1+wag,-25);box(ivory,1+wag,-24,2,2)
     }else{
       pair(()=>{
         poly(ink,0,-55,10,-52,13,-40,9,-30,5,-31,0,-23);
         poly(rust,0,-53,9,-50,11,-41,7,-31,5,-33,0,-27);
         poly(ivory,0,-51,7,-49,8,-43,6,-34,4,-36,0,-26);
         line(ink,3,10,-43,8,-38,0,-33);line(sea,1,10,-43,8,-38,0,-33)
       });
       jewel(0,-33);
       ears();
       at(0,-55+nod,1,()=>{
         pair(()=>{
           poly(ink,0,-9,8,-8,11,-3,9,4,5,10,0,11);
           poly(rust,0,-8,7,-7,9,-2,8,4,4,9,0,10);
           poly(fox,0,-7,5,-6,2,-1,4,6,0,7);
           poly(ivory,0,-6,2,-5,1,0,3,6,0,8);
           line(umber,2,8,-5,8,4,3,8);line(sun,1,8,-4,8,4,4,7);
           eye(5,0,blink)
         });
         box(ivory,-4,5,9,5);box(ink,-3,5,7,3);box(ink,-2,8,5);box('#ae7563',-2,5,3)
       })
     }
   })
 }
 let last=-1,phase=0;
 return function(x,y,t,dir,speed,who,jump=0){
   const m=min(1,max(0,speed)),run=max(0,(m-.42)/.58),hz=1.24+m*1.3;
   const dt=t-last;last=t;
   if(!m)phase=0;
   else phase=(phase+(dt<0||dt>.3?t:dt)*hz)%1;
   const air=max(0,sin(PI*min(1,max(0,jump))));
   const gait=cos(tau*(phase+.08)),bound=run*max(0,-gait)*4;
   const breath=R((m?m*(1-run)*sin(phase*2*tau)-gait*run:sin(t*2.7)*.74));
   const head=R((m?m*(1+run)*cos(phase*tau-.52):sin(t*2.5+.7))+.8*air);
   const flick=R(2.6*Math.pow(max(0,sin(t*3.1)),14)),blink=(t+1.3)%4.4<.118;
   const wag=R(sin(t*(m?12:4))*1.6),jumpY=air*34+bound;
   g.clearRect(0,0,sheet.width,sheet.height);
   g.save();g.translate(60,111);
   if(dir==='E'||dir==='W')side(m,run,phase,air,head,flick,blink,wag,who,breath);
   else axial(dir==='N',m,run,phase,air,head,flick,blink,wag,who,breath);
   g.restore();
   c.save();c.translate(R(x),R(y));c.imageSmoothingEnabled=false;
   c.fillStyle='rgba(16,7,30,'+(.42-.23*air)+')';
   c.beginPath();c.ellipse(0,0,dir==='E'||dir==='W'?35:22,7,0,0,tau);c.fill();
   if(dir==='W')c.scale(-1,1);
   c.drawImage(sheet,-75,-139-R(jumpY),150,160);
   c.restore()
 }
};
