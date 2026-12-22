// From the roadside marker to the river. The survey and the valley meet
// exactly at the bridge on the last beat of Venn's recollection.
window.RidgeFilm=function(api,fx){
 const {c,im}=api,{caption,glow,ease}=fx,{sin,cos,round,max,min,PI,floor}=Math;
 const {road_sky:sky,road_town:town,road_road:stones,road_survey:map}=im;
 const field=document.createElement('canvas');field.width=82;field.height=84;
 field.getContext('2d').drawImage(im['road_venn-field'],0,0,82,84);
 const cape=capeFrames(field);
 const ink=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(round(x),round(y),w,h)};
 function star(x,y,size){
   glow(x,y,26*size,'#ffc443',.51);ink('#fff6b8',x-6*size,y,1+round(12*size),1);ink('#ffffff',x,y-7*size,1,1+round(14*size));ink('#fff6b8',x-1,y-1,3,3)
 }
 function air(t,scale=1){
   for(let i=0;i<56;i++){
     const u=(.23+i*.61803+t*(.047+i%5*.023)*scale)%1,y=(i*79.87)%460+38+sin(u*11+i)*17;
     const x=1020-u*1100,sz=1+(i%3),gold=i%4?'#ffcc65':'#ff944b';
     c.globalAlpha=.73*sin(u*PI);ink(gold,x,y,sz*2,1+i%2);ink('#fffcd7',x+2,y+(cos(i+t*5)>0?-1:1),sz,1)
   }
   c.globalAlpha=1
 }
 function vignette(intensity){
   const v=c.createRadialGradient(480,230,138,480,246,554);
   v.addColorStop(0,'#08061c00');v.addColorStop(1,'#08061c');c.save();c.globalAlpha=intensity;
   c.fillStyle=v;c.fillRect(0,0,960,540);c.restore()
 }
 function valley(x,y,k,ice=0,offset=0){
   c.save();c.translate(480,270);c.scale(k,k);c.translate(-x,-y);c.imageSmoothingEnabled=true;
   c.drawImage(sky,0,0,960,206.25);c.drawImage(town,0,187.5,960,183.75);
   c.drawImage(stones,offset,352.5,960,187.5);c.restore();
   if(ice){
     c.save();c.globalCompositeOperation='saturation';c.globalAlpha=.8*ice;ink('#777777',0,0,960,540);
     c.globalCompositeOperation='color';c.globalAlpha=.44*ice;ink('#4063af',0,0,960,540);c.restore()
   }
 }
 function approach(t){
   const p=ease(t/4.32),z=1.75-.71*p,cy=382-121*p,cx=570-79*p;
   valley(cx,cy,z,0);
   c.save();c.translate(480,270);c.scale(z,z);c.translate(-cx,-cy);
   const left=max(0,3.1-t),y=377+72*(left>.44?left-.22:left*left/.88),x=580+max(0,y-377)*.078;
   const speed=72*min(1,left/.44),distance=588-y;
   if(t<3.23){
      c.save();c.translate(x,y);c.scale(1.15,1.15);
      TideActors.draw(c,im,{x:0,y:0,who:'venn',time:t,idle:max(0,t-3.1),distance,stride:distance/41.4,speed,run:true,dir:'N'});
      c.restore()
   }else{
      c.fillStyle='#20133083';c.beginPath();c.ellipse(x,y,29,6,0,0,PI*2);c.fill();
      c.drawImage(cape[floor(t*8)%cape.length],x-60,y-103,102,105)
   }
   c.restore();
   glow(480+(395-cx)*z,270+(69-cy)*z,190,'#ff792a',.19+.04*sin(3*t));
   air(t);vignette(.51);
   if(t>.49)caption('Venn','The bell should have rung by now.\nI could always hear it from here.')
 }
 function memory(t){
   const u=(t-4.16)/3.64,p=ease(u),z=2.68-.66*p;
   const cx=450-144*p,cy=248+87*p;
   c.save();c.translate(480,270);c.scale(z,z);c.translate(-cx,-cy);
   c.imageSmoothingEnabled=true;c.drawImage(map,0,0,816,544);
   // Sunlight picks out the clock. Venn's remembered route follows
   // the square, winds between the houses and runs across the stone arch.
   const trail=[[502,244],[501,288],[491,301],[435,288],[398,279],[371,315],[333,345],[281,333],[231,340],[196,355]];
   const progress=ease((u-.08)/.9)*9,xy=f=>{
      const j=min(8,floor(f)),a=trail[j],b=trail[j+1];
      return [a[0]+(b[0]-a[0])*(f-j),a[1]+(b[1]-a[1])*(f-j)]
   };
   for(let j=0;j<progress;j+=.125){const [x,y]=xy(j);ink('#833d1a',x-1,y-1,3,3);ink('#ffdf80',x,y,2,2)}
   const [x,y]=xy(progress);star(x,y,.69+.16*sin(5*t));glow(502,244,43,'#ffb111',.4+.24*sin(4*t));
   c.restore();vignette(.54);air(t,.4);
   caption('Venn','We used to race it. From this post to the bridge\nbefore the sixth chime.')
 }
 function empty(t){
   const p=ease((t-7.8)/3.03),z=2.02-.42*p;
   valley(462+60*p,277-45*p,z,1);vignette(.81);
 }
 function reaction(t){
   const p=ease((t-10.52)/2.62);
   valley(630,242,1.67,.88);vignette(.78);
   const g=c.createLinearGradient(50,0,780,0);g.addColorStop(0,'#140d25d9');g.addColorStop(1,'#1c193400');
   c.fillStyle=g;c.fillRect(0,0,960,540);
   const actor=im['road_venn-shock'],h=553+21*p,w=h*actor.width/actor.height,x=-25-10*p,y=0-8*p;
   c.imageSmoothingEnabled=true;c.drawImage(actor,x,y,w,h);
   const a=max(0,1-Math.abs(t-11.41)*5);
   if(a>.05)glow(x+.56*w,y+.29*h,13,'#fff3dc',a*.33);
   if(t>=11.54)caption('Venn','Where is everyone?')
 }
 return t=>{
   if(t<4.16)approach(t);
   else if(t<7.8)memory(t);
   else if(t<10.52)empty(t);
   else if(t<13.03)reaction(t);
   else{
     api.road.draw({id:'gone'},3,3.1,true,true);
     if(t<14.66)caption('Venn','Where is everyone?')
   }
 }
};
