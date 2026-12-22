 // An assist is a timed visit, never a party slot. Nib carries the extra
 // supply over, Purl springs up to the injured traveler, and Loft dives
 // at the exact frame the follow-up strike resolves in the ATB rules.
 function visit(s,motion){
   if(!visitor)return;
   const {id,trick,target,foe,age}=visitor,atlas=im[id];
   if(!atlas)return;
   const dive=trick==='pounce',fetch=trick==='fetch';
   const t=motion?age:dive?.27:.64;
   const alpha=hold(age,-.01,.1,dive?.75:1.47,dive?1.02:1.82);
   if(alpha<=0)return;
   let x,y,ground,frame,left=true;
   c.save();c.globalAlpha=alpha;
   if(dive){
     const [,,X,Y]=anchors[s.enemies[foe].id];
     const u=ramp(t,0,.27),v=ramp(t,.32,.99);
     x=mix(663,X+12,u)+392*v;
     y=Y+33-92*(1-u)-79*v-57*sin(PI*v);
     ground=359;left=t<.32;
     frame=t<.33?11:t<.52?10:10+Math.floor(t*9)%2;
     light(x,y-27,53,gold,.28);
     if(motion)for(let j=1;j<=5;j++){
       const q=(t*3+j/5)%1;
       star(x+(left?1:-1)*(18+76*q),y-16-22*sin(q*4+j),R(4*(1-q)),gold)
     }
   }else{
     const [X,Y]=slots[target];
     const approach=ramp(t,0,.44),exit=ramp(t,1.16,1.82);
     x=X+mix(215,70,approach)+213*exit;
     ground=min(368,Y+27);
     y=ground-(fetch?7:18)*sin(PI*approach)-12*sin(PI*exit);
     left=t<1.16;
     frame=t<.42?(fetch?13:Math.floor(t*10)%4):t<1.16?(fetch?15:t<.69?7:6):Math.floor(t*10)%4;
     const pulse=hold(t,.20,.43,.88,1.17);
     if(pulse>0){
       light(x,y-22,66,fetch?amber:'#73ffc4',pulse*.48);
       if(fetch)BellIcon(c,'tonic',R(x)-10,R(y)-76,1);
       else for(let i=0;i<5;i++){
         const u=(t+i/5)%1;
         star(R(x-14-u*51),R(y-31-49*u-14*sin(PI*(u+i))),R(4*sin(PI*u)),'#b8ffce')
       }
     }
   }
   shade(x,ground-1,42,7,alpha*(dive?.25:.6));
   c.translate(R(x),R(y));if(left)c.scale(-1,1);
   c.drawImage(atlas,(frame%4)*96,(frame>>2)*96,96,96,-48,-86,96,96);
   c.restore()
 }
