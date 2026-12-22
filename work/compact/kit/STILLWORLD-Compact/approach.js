// Road encounters. Hand the camera from the map to a close-up, then pull
// straight back into the first real combat frame. ATB stays still throughout.
window.RoadApproach=function(api,source){
 'use strict';
 const {c,im,sound}=api,{id,x,y,z}=source;
 const {min,max,sin,cos,round:R,PI}=Math;
 const clamp=u=>min(1,max(0,u)),step=(v,a,b)=>clamp((v-a)/(b-a));
 const mix=(a,b,u)=>a+(b-a)*u;
 function ramp(t,a,b){const u=step(t,a,b);return u*u*(3-2*u)}
 const hold=(t,a,b,d,e)=>ramp(t,a,b)-ramp(t,d,e);
 const bear=id==='coffin',ray=id==='ray';
 // The anchor and width are those of the live battle sprite on its first frame.
 const [ax,ay,width,move,glow,edge]={
   coffin:[224,360,319,'march','#ff8125','#ffdd83'],
   parasol:[235,358,252,'curtain','#dc307b','#ffb3c6'],
   ray:[242,208,290,'refract','#4182f8','#94ffff']
 }[id];
 function plate(w,h){
   const a=document.createElement('canvas');a.width=w;a.height=h;return a
 }
 function grab(h){
   const a=plate(960,h);a.getContext('2d').drawImage(c.canvas,0,0);return a
 }
 const field=grab(540),frames=[0,1,2,3].map(i=>{
   const a=plate(320,320);a.getContext('2d').drawImage(im[id],(i%2)*320,(i>>1)*320,320,320,0,0,320,320);return a
 });
 const pose=RoadPoses({id,frames,clamp,step,mix,hold,ramp,...EnemyParts(frames)});
 const layer=plate(384,384),g=layer.getContext('2d');g.imageSmoothingEnabled=false;
 let age=0,stage,hud;
 const end=.82;
 function tick(dt){
   if(!age)sound.event('begin',{actor:-1,key:move,impact:.36,target:0});
   age+=dt;
   return api.reduced||age>=end
 }
 function fill(x,y,w,h,k){
   c.fillStyle=k;c.fillRect(R(x),R(y),R(w),R(h))
 }
 function star(x,y,r,k){
   fill(x-r,y,2*r,2,k);fill(x,y-r,2,2*r,k);
   fill(x-1,y-1,4,4,'#fff8ea')
 }
 function focus(){
   const u=ramp(age,0,.285),s=mix(1,2.28/z,u);
   const dx=min(0,max(960-960*s,mix(x,426,u)-x*s));
   const dy=min(0,max(540-540*s,mix(y,266,u)-y*s));
   c.drawImage(field,R(dx),R(dy),R(960*s),R(540*s));
   c.save();c.globalAlpha=.39*u;fill(0,0,960,540,'#0e081d');c.restore()
 }
 // A pair of angled edges opens out from the animal's line of sight.
 function seam(h){
   const angle=ray?-.265:bear?-.187:-.13;
   c.translate(480,261);c.transform(1,angle,0,1,0,0);
   for(const sign of [-1,1]){
     const d=sign*h;
     fill(-481,d-8,962,16,'#120f27');
     fill(-481,d-2,962,4,glow);
     fill(-481,d-sign*5,962,2,edge);
     fill(-481,d+sign*5,962,1,edge);
     for(let j=0;j<8;j++){
       const x=((j*241+sign*age*1650+2400)%1200)-630;
       fill(x,d+sign*(10+j%4*2),55+j*11,1,j%2?edge:glow)
     }
   }
   c.beginPath();c.rect(-481,-h+4,962,max(0,2*h-8));c.clip();
   c.transform(1,-angle,0,1,0,0);c.translate(-480,-261)
 }
 function glint(px,py,r,k,power){
   if(power<=0)return;
   const v=c.createRadialGradient(px,py,0,px,py,r);
   v.addColorStop(0,k);v.addColorStop(.36,k+'67');v.addColorStop(1,k+'00');
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=power;
   fill(px-r,py-r,r*2,r*2,v);c.restore()
 }
 function facet(k,...xy){
   c.beginPath();c.moveTo(R(xy[0]),R(xy[1]));
   for(let i=2;i<xy.length;i+=2)c.lineTo(R(xy[i]),R(xy[i+1]));
   c.closePath();c.fillStyle=k;c.fill()
 }
 function burst(px,py,power){
   c.save();c.globalAlpha=power;
   const travel=step(age,.205,.615);
   for(let j=0;j<36;j++){
     const k=j*167.1,rate=.45+((17*j)%39)/40;
     const d=(104+179*travel)*rate;
     const x=px+d*cos(k),y=py+d*.72*sin(k)-(bear?0:40)*travel;
     const tint=j%3?edge:'#fffad6';
     if(ray){
       const s=2+j%4,w=1+s*Math.abs(sin(8*age+k));
       if(!(j%4))glint(x,y,23,glow,.72);
       facet('#7cecff',x,y-2*s,x+w,y,x,y+2*s,x-w,y);
       facet('#5155cd',x,y+2*s,x-w+1,y,x+w-1,y);
       facet('#cbfcff',x-w,y,x,y-2*s,x,y+2*s);
       fill(x-1,y-2*s,2,2,'#ffffff')
     }else if(bear){
       const yy=354-sin(travel*PI)*rate*(16+(j*7)%55),s=2+j%4;
       if(j%3){
         facet('#331127',x-s,yy,x-1,yy-s,x+s,yy-1,x+1,yy+s*.7);
         facet('#ce895b',x-s,yy,x-1,yy-s,x+s,yy-1,x,yy);
         fill(x-2,yy-s,2,1,tint)
       }else{
         glint(x,yy,12,'#fc8639',.71);
         fill(x,yy,1+s,1,tint)
       }
     }else{
       const s=1+j%3;glint(x,y,7+s*2,glow,.82);star(x,y,s,tint)
     }
   }
   c.restore()
 }
 function closeup(){
   const t=age,q=(t-.357)*2.34;
   const force=hold(t,.205,.378,.414,.57),lift=sin(PI*force);
   // The same joint cuts and eye pin used for the enemies' ATB moves.
   g.clearRect(0,0,384,384);g.save();g.translate(32,32);
   const pins=pose(g,{t:t-.597,q,move,hurt:-1,fall:-1});
   g.restore();
   const x=ax+R((bear?57:ray?38:43)*force);
   const y=ay-R(bear?15*lift:ray?17*sin(7*t)*(1-ramp(t,.413,.535)):9*lift);
   const dx=x-R(width*.6),dy=y-R(width*(ray?.6:337/320)),w=R(width*1.2);
   const ground=ray?342:ay-3;
   const meadow=im.meadow||im.mine,H=R(976*meadow.height/meadow.width);
   c.imageSmoothingEnabled=true;
   c.drawImage(meadow,-8,R((390-H)*.55),976,H);
   c.imageSmoothingEnabled=false;
   const tint=c.createLinearGradient(0,76,0,397);
   tint.addColorStop(0,'#160d28a9');tint.addColorStop(.64,'#15113475');tint.addColorStop(1,'#090719d9');
   fill(0,0,960,400,tint);
   const power=hold(t,.16,.325,.407,.562);
   glint(x,230,164,glow,.39*power);
   c.save();c.translate(x,ground);c.scale(1,.124);
   const shade=c.createRadialGradient(0,0,0,0,0,148);shade.addColorStop(0,'#090721ec');shade.addColorStop(1,'#160a2600');
   fill(-148,-148,296,296,shade);c.restore();
   burst(x,222,power);
   c.drawImage(layer,dx,dy,w,w);
   const [ex,ey]=pins.eye,px=dx+R((ex+32)*w/384),py=dy+R((ey+32)*w/384);
   glint(px,py,28,glow,.68*power);
   if(power>.16){
     const flare=power**3;
     star(px,py,2+R(9*flare),edge);
     c.save();c.globalAlpha=.79*power;
     fill(px-47*flare,py,99*flare,1,'#fff1ba');c.restore()
   }
 }
 function draw(paintStage,paintHud){
   const t=age;
   if(t>=.54&&!stage){
     paintStage();stage=grab(384);
     paintHud();hud=grab(540)
   }
   c.save();c.imageSmoothingEnabled=false;
   if(t<.336)focus();
   const h=R(446*ramp(t,.117,.334));
   if(h>0){
     if(h>420)fill(0,0,960,540,'#0c0a1e');
     c.save();
     if(h<=420)seam(h);
     const settle=ramp(t,.421,end);
     const zoom=mix(1.88+.125*ramp(t,.19,.366),1,settle);
     const dx=R(-23*(1-settle)),dy=R((1-zoom)*(ray?154:204));
     const fade=ramp(t,.541,.617);
     c.save();c.translate(dx,dy);c.scale(zoom,zoom);
     if(fade<1)closeup();
     if(fade>0){c.globalAlpha=fade;c.drawImage(stage,0,0)}
     c.restore();c.restore();
     if(hud){
       const y=R(dy+384*zoom),top=ramp(t,.685,end);
       c.drawImage(hud,0,384,960,156,0,y,960,156);
       c.globalAlpha=top;c.drawImage(hud,0,0,960,102,0,0,960,102)
     }
   }
   c.restore()
 }
 return {draw,tick,get age(){return age}}
};
