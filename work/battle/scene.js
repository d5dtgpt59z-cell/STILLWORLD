// Battle stage. All motion uses the encounter clock, including hit pauses and reduced-motion holds.
window.BellScene=function(c,im,P){
 'use strict';
 const {box,grad,rhomb,star,centered,cream,gold}=P;
 const {round:R,sin,cos,PI}=Math, clamp=v=>Math.max(0,Math.min(1,v));
 const steps=(t,a,b)=>clamp((t-a)/(b-a)),ease=q=>q*q*(3-2*q);
 const slots=[[574,339,1.27],[708,306,1.24],[857,369,1.32]];
 const colors=['#ff9258','#64f1dc','#ffe080'];
 let floats=[],sparks=[],shock=0,bellFlash=0,returnFlash=0,hit=[0,0,0,0],end='';
 // Light masks are made once. The bitmap art always draws on whole pixels.
 const lightMasks={};
 function light(x,y,r,color,a){
  if(a<.01||r<1)return;
  if(!lightMasks[color]){
    const n=document.createElement('canvas');n.width=n.height=128;
    const g=n.getContext('2d'),v=g.createRadialGradient(64,64,0,64,64,64);
    v.addColorStop(0,color);v.addColorStop(.32,color+'84');v.addColorStop(1,color+'00');
    g.fillStyle=v;g.fillRect(0,0,128,128);lightMasks[color]=n;
  }
  c.save();c.globalAlpha*=clamp(a);c.globalCompositeOperation='lighter';
  c.drawImage(lightMasks[color],R(x-r),R(y-r),R(2*r),R(2*r));c.restore();
 }
 function shade(x,y,w,h,a=.69){
   c.save();c.translate(R(x),R(y));c.scale(1,h/w);
   const g=c.createRadialGradient(0,0,0,0,0,w);
   g.addColorStop(0,'#09081aff');g.addColorStop(.56,'#0b0618e9');g.addColorStop(1,'#12091900');
   c.globalAlpha=a;c.fillStyle=g;c.fillRect(-w,-w,w*2,w*2);c.restore();
 }
 const flash={};
 for(const [key,src] of Object.entries(im)){
   if(!['sable','pip','venn','bell0','bell1','bell2','bell3'].includes(key))continue;
   const n=document.createElement('canvas');n.width=src.width;n.height=src.height;
   const g=n.getContext('2d');g.drawImage(src,0,0);g.globalCompositeOperation='source-in';
   g.fillStyle='#ffedd6';g.fillRect(0,0,n.width,n.height);flash[key]=n;
 }
 function spray(x,y,col,n=15,v=100,g=145){
  for(let i=0;i<n;i++){
   const angle=i*2.4,spd=v*(.48+(i*23%31)/31);
   sparks.push({x,y,dx:cos(angle)*spd,dy:sin(angle)*spd*.76-48,g,col:i%4===0?cream:col,t:0,life:.26+(i*7%17)*.021,s:i%3+1});
  }
 }
 function emit(e,d,s){
   const i=d.target,hero=i>=0,[x,y]=hero?slots[i]:[229,285];
   function note(txt,col,scale=1.1,dy=0){
     const xx=hero?x:247,yy=hero?y-(i===2?105:124):d.label?182:137;
     floats.push({x:xx,y:yy+dy,txt,col,scale,t:0});
   }
   switch(e){
     case 'damage':
       hit[i+1]=.29;note(''+d.damage,d.guarded?'#aadfff':d.marked?'#7ffff3':hero?'#ffac87':cream,hero?1.75:2.15);
       shock=Math.max(shock,hero?.18:.12);spray(hero?x:260,hero?y-56:231,hero?'#ff6b48':d.marked?'#38f6ec':'#ffbc52',24,148);
       break;
     case 'status':note(d.label,'#97fcdf');break;
     case 'block':note(d.kind==='mail'?'Returned!':'Blocked!',gold);spray(x,y-53,'#83e2ff',12);break;
     case 'heal':note('+'+d.amount,'#96ffab',1.75);spray(x,y-34,'#72ffb5',25,73,-10);break;
     case 'phase':bellFlash=.92;shock=.26;spray(240,225,'#22ffed',35,210,40);break;
     case 'impact':
      if(d.key==='toll')bellFlash=.75;
      if(d.key==='map')spray(257,249,'#60ebff',22);
      if(d.key==='counter'||d.key==='guard')spray(x,y-38,'#a7e7ff',18,66,25);
      break;
     case 'response':returnFlash=.25;break;
     case 'end':end=d.result;floats=[];
      if(end==='win'){spray(225,195,'#67fef5',80,216,-40);bellFlash=.88;shock=.37}
      break;
   }
 }
 function update(dt){
   shock=Math.max(0,shock-dt);returnFlash=Math.max(0,returnFlash-dt);bellFlash=Math.max(0,bellFlash-dt);
   hit=hit.map(t=>Math.max(0,t-dt));
   floats=floats.filter(f=>(f.t+=dt)<1.03);
   sparks=sparks.filter(f=>(f.t+=dt)<f.life);
 }
 function circle(x,y,r,color,w=2,flat=1){
   c.save();c.beginPath();c.ellipse(R(x),R(y),r,Math.max(.5,r*flat),0,0,2*PI);c.strokeStyle=color;c.lineWidth=w;c.stroke();c.restore();
 }
 function compass(x,y,r,t){
   const spin=t*.48;
   circle(x,y,r,'#1c6462',4);circle(x,y,r,'#7effe5',1);
   circle(x,y,r*.79,'#ffe494',1);
   for(let j=0;j<12;j++){
     const a=spin+PI*j/6;
     const xx=R(x+cos(a)*r),yy=R(y+sin(a)*r);
     if(j%3===0){rhomb(xx,yy,4,'#1d493f');star(xx,yy,6,'#98ffee')}
     else rhomb(xx,yy,1,'#efdb95');
   }
   light(x,y,r*1.5,'#26dbd6',.27);
 }
 function swish(x1,y1,x2,y2,u,h,key){
   for(let j=12;j>=0;j--){
     const t=clamp(u-.015*j),x=R(x1+(x2-x1)*t),y=R(y1+(y2-y1)*t-sin(PI*t)*h);
     const col=key==='mark'?'#66fff2':'#ffd869';
     if(j){
       if(j%2)star(x,y,1+(j%3),col);
       if(j%3===0)light(x,y,15,col,.16);
     }else{
       light(x,y,32,col,.6);window.BellIcon(c,key,x-10,y-10,1);
     }
   }
 }
 function scene(f){
   const {s,time,motion,target}=f,a=s.action,b=s.boss,t=motion?time:0;
   const z=a?a.age:0,move=a?.key,en=a?.actor===-1,phase=a?.actor===-2;
   const charge=en?z:b.time, win=s.result==='win',loss=s.result==='loss';
   c.save();box(0,0,960,540,'#0a0a1b');
   if(motion&&shock>0)c.translate(R(sin(t*154)*shock*12),R(cos(t*95)*shock*10));
   c.drawImage(im.bridge,-4,-13,968,422);
   if(b.phase===2){
     const v=phase?clamp(z):1;c.save();c.globalAlpha=v*.26;
     box(0,0,960,393,grad(0,393,['#510849','#7e2143','#161036']));c.restore();
     light(455,85,154,'#ff6232',.12);
   }
   if(!win){
     for(let k=1;k<57;k++){
       const xx=R((k*181+t*(9+k%11))%980),yy=R(387-(k*57+t*(8+k%13))%264);
       c.globalAlpha=(.55+.43*sin(t*2+k*1.74))*clamp((yy-122)/84);
       box(xx,yy,k%4===0?3:2,1,k%5===0?'#ffb356':'#ffde89');
       if(k%13===0)light(xx,yy,5,'#ffb844',.26);
     }c.globalAlpha=1;
   }
   box(0,305,960,96,grad(305,96,['#100b2100','#160c282e','#0a0619c4']));
   const fade=win?clamp(1-s.ending*1.09):1;
   const wind=en&&!a.hit, catchHit=hit[0]>0||phase;
   let k=catchHit?3:wind?1:en&&a.hit&&z<a.impact+.33&&move!=='toll'?2:0;
   if(win)k=3;
   const id='bell'+k,pic=im[id];
   let gx=206,gy=369;
   if(motion){
      if(catchHit)gx-=R(hit[0]*43);
      if(wind)gx-=R(9*ease(steps(z,0,.5)));
      if(k===2)gx+=22;
      if(k===0&&sin(t*2.24)>.74)gy-=1;
      if(win)gy+=R(33*s.ending*s.ending);
   }
   const bx=gx-Math.floor(pic.width/2),by=gy-pic.height;
   if(fade>0){
     shade(214,350,186,31,.91*fade);shade(164,357,82,13,.87*fade);shade(311,352,62,12,.86*fade);
     c.save();c.globalAlpha=fade;
     if(win&&motion){
       // Break into strips on the stopped chime. No interpolation of the sprite poses.
       for(let j=0;j<pic.height;j+=3){
          const off=R((sin(j*245)+.3)*s.ending**2*148);
          c.drawImage(pic,0,j,pic.width,3,bx+off,by+j,pic.width,3);
       }
     }else c.drawImage(pic,bx,by);
     if((hit[0]>.18||win)&&motion){
       c.globalAlpha=fade*(win?Math.min(1,s.ending*2.15):.45);
       c.drawImage(flash[id],bx,by);c.globalAlpha=fade;
     }
     const cx=bx+[175,168,165,196][k],cy=by+[194,174,211,151][k];
     const glow=(b.phase===2?.44:.23)+.1*sin(t*3)+b.time*.25+(wind?.27:0);
     light(cx,cy,64,'#09d2cc',glow);
     if(k===0)light(bx+211,by+99,15,'#54fff4',.73+.12*sin(t*3));
     if(b.mark&&(!win||fade>.2))compass(cx,cy,36,t);
     c.restore();
   }
   if(bellFlash&&motion){
     const p=1-bellFlash;c.globalAlpha=bellFlash;
     light(237,235,214,'#49fff2',bellFlash*.65);
     for(let j=0;j<3;j++)circle(237,243,Math.max(2,p*570-j*47),'#9efff0',3-j*.7,.69);
     c.globalAlpha=1;
   }
   const useCounter=en&&a.returnType&&a.returnType!=='mail'&&a.hit;
   // Paint feet from the back of the bridge to the front.
   for(const i of [1,0,2]){
     const hero=s.team[i],own=a?.actor===i,ready=s.actor===i;
     const [baseX,baseY,scale]=slots[i];
     const dead=!hero.hp,guard=hero.guard||hero.counter;
     let x=baseX,y=baseY,pose=guard?1:0;
     if(ready&&target===null)x-=15;
     if(own){
       if(move==='guard'||move==='counter')pose=z<.19?4:1;
       else pose=z<a.impact-.15?4:z<a.impact+.16?5:z<a.duration-.085?6:0;
       if(motion&&move!=='guard'){
         const approach=ease(steps(z,.09,a.impact-.055))-ease(steps(z,a.impact+.15,a.duration-.06));
         x-=R((move==='attack'&&i===0?199:29)*approach);
         if(move==='attack'&&i===0)y-=R(19*sin(PI*approach)+46*approach);
       }
     }
     if(useCounter&&i===0){
       const q=z-a.impact;
       pose=q<.22?1:q<.39?4:q<.67?5:6;
       if(motion){
         const lunge=ease(steps(q,.26,.47))-ease(steps(q,.68,1.02));
         x-=R(188*lunge);y-=R(lunge*54);
       }
     }
     if(hit[i+1]>.06){pose=2;if(motion)x+=R(hit[i+1]*31)}
     else if(dead)pose=3;
     else if(win&&s.ending>.41+i*.15)pose=7;
     if(!dead&&!a&&!win&&motion&&sin(t*3.6+i*1.86)>.5)y--;
     const selected=target===null?ready:target===i;
     shade(x,y-1,dead?84:69,12,.9);
     if(selected&&!s.result){
       c.save();c.globalAlpha=.75+.18*sin(t*4);circle(x,y,52,target!==null?'#71ff9c':gold,1.3,.148);c.restore();
       light(x,y-9,65,target!==null?'#32ff87':'#ffb840',.17);
     }
     if(!dead&&guard){
       light(x,y-58,78,i===0&&hero.counter?'#f49f46':'#76b3ff',.19);
     }
     const W=R(scale*160),H=R(scale*144),dx=x-R(W/2),dy=y-R(scale*134);
     const args=[pose%4*160,Math.floor(pose/4)*144,160,144,dx,dy,W,H];
     c.drawImage(im[hero.id],...args);
     if(hit[i+1]>.19&&motion){c.globalAlpha=.60;c.drawImage(flash[hero.id],...args);c.globalAlpha=1}
     if(selected&&!s.result){
       const top=dead?54:[137,126,113][i];
       const ty=R(y-top-17+3*sin(t*4));
       for(let j=0;j<10;j++){
         box(x-11+j,ty+j,23-2*j,3,'#180e20');
         box(x-9+j,ty+j,19-2*j,1,target!==null?'#9dffbe':j<3?'#fff7c1':j<6?'#ffcb55':'#f48b39');
       }
     }
     if(!dead&&s.redirect&&i===2)window.BellIcon(c,'redirect',x+36,y-104);
     if(!dead&&guard)window.BellIcon(c,hero.counter?'counter':'guard',x+47,y-110);
   }
   if(a&&motion){
     if(move==='attack'&&a.actor>0&&z>.12&&!a.hit){
       swish(slots[a.actor][0]-66,slots[a.actor][1]-81,251,238,steps(z,.12,a.impact),65,a.actor===1?'mark':'redirect');
     }
     if(move==='map'&&!a.hit){
       compass(617,218,26+9*z,t*5);
       if(z>.2)swish(617,218,245,253,steps(z,.2,a.impact),54,'mark');
     }
     if(move==='tonic'&&a.hit){
       const [x,y]=slots[a.target];light(x,y-62,100,'#53ff87',.56*(1-steps(z,.54,.96)));
     }
     if(en&&move!=='toll'&&z>.45&&z<.85){
       const q=steps(z,.45,.74),x=slots[a.intent.target][0];
       for(let n=0;n<18;n++){
         const px=R(326+(x-326)*q-n*15);
         if(px<314)break;
         const py=R(348+(slots[a.intent.target][1]-345)*q);
         light(px,py,24,'#ffa155',.43);box(px,py-6,9,4,'#ffba61');
         box(px+6,py-12,5,7,'#ffe8bf');
       }
     }
     if(en&&a.returnType&&a.returnType!=='counter'&&a.hit&&!a.returned){
       const [x,y]=slots[a.intent.target];
       swish(x,y-57,a.returnType==='mail'?230:566,229,steps(z,a.impact,a.impact+.46),112,'redirect');
     }
   }
   if(motion){
     for(const v of sparks){
       const x=R(v.x+v.dx*v.t),y=R(v.y+v.t*(v.dy+v.g*v.t));
       c.globalAlpha=clamp(2*(1-v.t/v.life));box(x,y,v.s,v.s,v.col);
       if(v.s===3)light(x,y,12,v.col,.38);
     }c.globalAlpha=1;
     if(returnFlash)light(275,217,105,'#ffc164',returnFlash*2.1);
   }
   for(const f of floats){
     const y=f.y-(motion?R(27*ease(steps(f.t,0,.39))+sin(f.t*10)*4):8);
     c.globalAlpha=clamp((1.03-f.t)*4);
     c.shadowColor='#090716';c.shadowBlur=6;
     centered(f.txt,f.x,y,f.col,f.scale,1);c.shadowBlur=0;c.globalAlpha=1;
   }
   c.restore();
 }
 return {scene,emit,update,slots};
};
