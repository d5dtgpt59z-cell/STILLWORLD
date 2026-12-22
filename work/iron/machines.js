// The iron host. Positions are fractions of the fitted sprite, measured
// at the lit lens of each machine. Attack effects use the same sockets.
window.Machines=(()=>{
 const names='bridge mine stoker warden tidebell chorus winch clerk governor postmaster leviathan briar diver conductor bailiff sentinel vow0 vow1 vow2 vow3 vow4 vow5 vow6 vow7 starIron ring_veil ring_pall ring_glass crownDeep tidePet emberPet watchLight archive archive2 archive3'.split(' ');
 const sockets=[[47,69],[80,36],[54,47],[61,35],[53,51],[71,40],[54,54],[57,42],[60,56],[79,32],[82,32],[60,58],[65,39],[83,39],[41,31],[61,30],[57,38],[87,61],[44,52],[73,41],[46,52],[53,54],[73,61],[51,45],[53,37],[82,50],[53,50],[72,30],[54,54],[66,36],[79,51],[63,21],[64,45],[68,43],[72,47]];
 const colors='50fff6 ff672b ff781c 69ff72 3dcaff ef4765 ff401b d86aff ff2926 ff4923 47fcff 8aff35 44eaff ff940c c372ff ff183c ff5023 43dfff ff6417 a8ff2d 2cdfff e365ff ff4a22 d25bff ffb22c ff233e ff2115 7eeaff 39adff 36ffff ff411a ffea84 ff172b ff3812 ff5616'.split(' ');
 const keys={keeper:'bridge',slag:'mine',ray:'tidebell',choir:'chorus',breaker:'winch',inspector:'clerk',regent:'governor'};
 const key=id=>keys[id]||id;
 const {sin,cos,PI,round:R,min,max}=Math;
 const tau=PI*2,clamp=x=>max(0,min(x,1));
 function halo(c,x,y,r,hue,a){
   if(a<=0)return;
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,'#fff5de');g.addColorStop(.19,hue);g.addColorStop(1,hue+'00');
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=min(1,a);
   c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
 }
 function gear(c,x,y,r,t,col){
   c.save();c.translate(x,y);c.rotate(t);
   const ring=(radius,width,ink)=>{c.beginPath();c.arc(0,0,radius,0,tau);c.strokeStyle=ink;c.lineWidth=width;c.stroke()};
   for(let i=0;i<24;i++){
     c.rotate(tau/24);c.fillStyle='#1d1027';c.fillRect(-r*.057,-r*1.1,r*.114,r*.19);
     c.fillStyle='#a25a37';c.fillRect(-r*.044,-r*1.09,r*.088,r*.14);
     c.fillStyle='#f0af56';c.fillRect(-r*.044,-r*1.09,r*.088,2)
   }
   ring(r,.135*r,'#2a1320');ring(r,.087*r,'#884126');ring(r*1.04,2,'#ffc566');ring(r*.93,2,col);
   for(let i=0;i<12;i++){
     c.rotate(tau/12);c.fillStyle=col;c.fillRect(-2,-r,4,r*.045)
   }
   c.restore()
 }
 function paint(c,im,id,x,base,w,h,t,charge=0,stage=1,flash=0,field=false){
   if(id==='archive'&&stage>1)id+=''+min(3,stage);
   const idx=names.indexOf(id),pic=im['iron_'+id],col='#'+colors[idx],spot=sockets[idx];
   const hover=[4,5,10,17,19,27,30,32,33,34].includes(idx);
   const rise=hover?8+7*sin(t*2.6):0;
   const H=R(h-rise),W=R(min(w,H*pic.width/pic.height*1.26));
   const X=R(x-W/2),Y=R(base-H-rise+(hover?0:2*sin(2*t)));
   const ex=R(X+W*spot[0]/100),ey=R(Y+H*spot[1]/100);
   c.save();c.imageSmoothingEnabled=false;
   if(!field){
     halo(c,x,Y+H*.49,H*.94,col,.16+.13*charge);
     gear(c,x,Y+H*.51,H*.47,t*(stage*.06+.08),col);
     for(const d of [-1,1])gear(c,x+d*W*.36,Y+H*.72,H*.19,-t*.45,col)
   }
   c.drawImage(pic,X,Y,W,H);
   // The core vents under load, with a second bank of sparks after a phase change.
   const heat=.36+.08*sin(6*t)+charge*.48+flash*.68;
   halo(c,ex,ey,H*(.12+.19*charge),col,heat);
   if(charge>.03||flash>.01){
     const a=max(charge,flash);c.save();c.globalAlpha*=a;
     c.fillStyle=col;c.fillRect(ex-W*.42,ey-1,W*.84,2);c.fillStyle='#fffddb';c.fillRect(ex-16,ey-2,32,4);c.restore()
   }
   if(t>0&&!field){
     for(let j=0;j<9+stage*4;j++){
       const u=(t*.73+j*.618)%1,px=x+W*.54*sin(31*j)+13*sin(3*t+j),py=base-H*u;
       c.fillStyle=j%3?col:'#ffe092';c.globalAlpha=sin(u*PI)*.76;c.fillRect(R(px),R(py),2,3+(j%4))
     }
   }
   c.restore();
   return {x,y:base,eye:[ex,ey],bell:[ex,ey],fist:[R(x+W*.43),R(Y+.62*H)],scale:W/320}
 }
 function battle(c,im,id,b,a,t,hurt,fall,motion){
   const step=a?.actor===-1&&a.foe===0?a.age-a.impact:-3;
   const load=clamp((step+.65)*2)*clamp(-step*6),hit=clamp(1-Math.abs(step)/.31);
   const recoil=hurt<0?0:clamp(1-hurt/.28),stage=b.phase||1;
   const x=243+(motion?109*hit-23*load-17*recoil:0);
   c.save();
   const dead=fall>=0?clamp(fall/.72):0;
   c.globalAlpha*=1-dead;
   if(dead){c.translate(0,90*dead*dead);c.beginPath();c.rect(0,0,960,382-90*dead*dead);c.clip()}
   c.fillStyle='#0e061dc7';c.beginPath();c.ellipse(x,365,196,20,0,0,tau);c.fill();
   const pins=paint(c,im,id,x,378,474,320,t,load+hit,stage,recoil);
   if(motion&&hit>.15){
     halo(c,...pins.fist,100,'#ff9433',hit*.7)
   }
   c.restore();return pins
 }
 return {key,names,paint,battle}
})();
