// Sample the drawn poses on the same timeline as the hit resolver. Recoil,
// recovery and each idle clock pause with hit-stop. Drawing has no side effects
// on the timeline, even if a frame is captured twice or the user pauses.
window.BattleActors=function(tools){
 'use strict';const {c,im,slots,step,mix,fx}=tools;
 const {width:w,height:h,x:ox,y:oy,columns,clips}=BattleCels;
 const {floor,round:R,min,max}=Math;
 const reaction=[null,null,null];
 const flash=document.createElement('canvas');flash.width=w;flash.height=h;
 const ink=flash.getContext('2d');ink.imageSmoothingEnabled=false;
 let time=0,lastStrike=-10;
 function react(i,clip,duration){reaction[i]={clip,start:time,duration}}
 function emit(name,d){
   if((name==='impact'&&(d.hero??d.actor)===0&&d.key==='attack')||
      (name==='response'&&['counter','relay'].includes(d.returnType)))lastStrike=time;
   if(name==='damage'&&d.target>=0){
     if(d.down)react(d.target,'fall',.48);
     else if(d.guarded)react(d.target,'block',.28);
     else react(d.target,'hurt',.48)
   }
   if(name==='block')react(d.target,'block',.225);
   if(name==='heal'&&d.revived)react(d.target,'rise',.43)
 }
 function update(dt){time+=dt}
 const frame=(clip,u)=>min(clips[clip].n-1,max(0,floor(u*clips[clip].n)));
 const loop=(clip,t)=>floor(10*t)%clips[clip].n;
 function source(clip,i){
   const index=clips[clip].first+i;
   return [index%columns*w,floor(index/columns)*h,w,h]
 }
 // Do not allocate a second, full atlas of white silhouettes. Only the
 // single cell that just took damage needs a mask.
 function paint(actor,k,clip,i,x,y,hit){
   const pic=im[actor+'Motion'],src=source(clip,i),dst=[R(x-ox*k),R(y-oy*k),R(w*k),R(h*k)];
   c.drawImage(pic,...src,...dst);
   if(hit>.17){
     ink.clearRect(0,0,w,h);ink.drawImage(pic,...src,0,0,w,h);
     ink.globalCompositeOperation='source-in';ink.fillStyle='#fff7c7';ink.fillRect(0,0,w,h);
     ink.globalCompositeOperation='source-over';
     c.save();c.globalAlpha*=step(hit,.17,.29)*.21;c.drawImage(flash,...dst);c.restore()
   }
 }
 // Root travels only during the airborne portion. Flight carries horizontal
 // momentum, and ascent and descent share a gravity curve. Hand contact on
 // cel 8 is at (37,58) relative to the original 160 by 144 drawing.
 function dash(q,contact,i){
   const [x,y,k]=slots[i];
   const go=step(q,-.247,-.012),back=step(q,.128,.342);
   const u=go-back,t=back>0?back:go;
   const X=contact[2]+43*k,Y=contact[3]+76*k;
   const ground=mix(y,max(Y,332),u);
   const rise=contact[3]<220?43:31;
   const py=mix(y,Y,u)-4*t*(1-t)*(back>0?24:rise);
   return [R(mix(x,X,u)),R(py),R(ground),u]
 }
 function dashFrame(q,counter){
   const beats=[counter?-.305:-.394,counter?-.277:-.345,counter?-.25:-.29,
      -.226,-.177,-.112,-.046,0,.064,.096,.128,.185,.276,.342,.435];
   for(let i=0;i<beats.length;i++)if(q<beats[i])return i;
   return 15
 }
 function pose(s,hero,contact){
   const i=hero.i,a=s.action,partner=a?.link?.with===i,own=a?.actor===i||partner,guard=hero.counter||hero.guard;
   const q=a?a.age-a.impact:0,age=a?.age||0;
   const id=hero.hero??i,counter=id===0&&a?.actor===-1&&(a.returnType==='counter'||a.returnType==='relay');
   const [X,Y,k]=slots[i];
   let x=X,y=Y,base=Y,clip=guard?'guard':'idle',n=loop(clip,time+i*.711);
   const r=reaction[i],v=r?(time-r.start)/r.duration:2;
   const settle=time-lastStrike;
   if(r&&v<1){
      clip=r.clip;n=frame(clip,v);
      if(clip==='hurt'||clip==='fall'){
        const recoil=(id===0&&clip==='fall'?[0,4,9,11,6,3,0,0]:[0,4,9,8,5,2,0,0,0])[n];
        x+=id===2?R(recoil*.7):recoil;
        if(clip==='hurt'&&id===2)y-=[0,5,8,6,3,0,0,0,0][n]
      }
   }else if(!hero.hp&&s.result!=='win'){clip='fall';n=clips.fall.n-1}
   else if(!hero.hp&&s.ending<.55){clip='rise';n=frame(clip,s.ending/.55)}
   else if(id===0&&settle>=.435&&settle<.596&&(!own||a.age>.45)){
     // Let the landing finish even when the ATB advances to another actor.
     if(settle<.505){clip='attack';n=15}
     else{clip='hurt';n=6+min(2,floor((settle-.505)/.032))}
   }else if(s.result==='win'){
     const t=s.ending-(hero.hp?.18:.56)-i*.122;
     clip=t<0?'idle':t<.62?'win':'cheer';
     n=t<0?loop(clip,time+i*.711):t<.62?frame(clip,t/.62):loop(clip,t-.62);
     if(id===2){
       for(const [at,duration,rise] of [[.065,.44,43],[.52,.31,19],[.845,.205,6]]){
          const u=step(t,at,at+duration);y-=R(4*u*(1-u)*rise)
       }
     }
   }else if(counter||(own&&id===0&&a.key==='attack')){
     const beat=q-(counter?.51:0);
     if(beat<.475){
       clip=counter?'skill':'attack';n=dashFrame(beat,counter);
       let u;[x,y,base,u]=dash(beat,contact,i);
       if(beat>-.247&&beat<=.068&&u>.06){
         fx.wake(x,y,u,beat,a.returnType==='relay',(ctx,j)=>{
           const p=beat-.042*j;
           const [tx,ty]=dash(p,contact,i);
           ctx.drawImage(im.vennMotion,...source(clip,dashFrame(p,counter)),R(tx-ox*k),R(ty-oy*k),R(w*k),R(h*k))
         })
       }
     }else{clip='idle';n=loop(clip,time)}
   }else if(own){
     if(a.key==='guard'||a.key==='counter'){
       clip=q<0?'brace':'guard';n=q<0?frame(clip,age/a.impact):loop(clip,q)
     }else if(a.key==='tonic'){
       clip='tonic';
       n=q<0?floor(7*age/a.impact):7+min(6,floor(7*q/(a.duration-a.impact)))
     }else{
       // Orrik clicks the beat for Duet. He only puts down a crab
       // when the resolver actually winds its spring.
       clip=partner&&id!==4?'skill':a.key==='attack'?'attack':'skill';
       const launch=clip==='skill'?(id===1?.176:.148):.17;
       if(q<0)n=age<launch?floor(4*age/launch):4+floor(4*step(age,launch,a.impact));
       else n=8+min(7,floor(8*q/(a.duration-a.impact)));
       if(id===2){
         const air=step(age,.135,a.impact+(a.duration-a.impact)*.5);
         y-=R(4*air*(1-air)*(clip==='attack'?32:18));
         x-=R(4*air*(1-air)*(clip==='attack'?10:4))
       }
     }
   }else if(id===2&&a?.actor===-1&&a.defense?.redirect&&!a.intent.area&&!a.intent.support&&q>-.19&&q<.4){
     // Pip flicks the letter toward the bearer on interception.
     clip='skill';n=q<0?floor(5*step(q,-.19,0)):5+min(10,floor(11*q/.4))
   }
   return {x,y,base,k,clip,n}
 }
 return {emit,update,pose,paint}
};
