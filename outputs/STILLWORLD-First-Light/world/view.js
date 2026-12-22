// Inverse scanline projection. The tile surface wraps on both axes.
// One sample step spans an entire row. Distance also controls haze and LOD.
window.SurveyView=function(api){
 'use strict';
 const {c,im}=api,{W,H,X,Y,delta}=TideWorld;
 const {sin,cos,round:R,min,max,floor,abs}=Math;
 const {type,gradient,gold,paper,mint}=MenuInk(c,im);
 const {diamond,box}=TideUI;
 const sprite=SurveySprites();
 const ship=SurveySkiff(c,im),boat=SurveyBoat(c,im),mount=Landship(c,im);
 const paperMap=document.createElement('canvas');paperMap.width=480;paperMap.height=270;
 const g=paperMap.getContext('2d'),out=g.createImageData(480,270),buffer=new Uint32Array(out.data.buffer);
 const arc=Array.from({length:480},(_,i)=>R(10*((i-240)/240)**2));
 let last=null;
 // Put repairs in one miniature, shared by the walking view and the atlas.
 function landmark(q,p,x,y,z,t){
   const key='lanes_'+q.id+'_',fixed=api.flag(key+'fixed'),
         family=api.flag(key+'home')||(['bridge','post'].includes(q.id)&&api.flag('reliefRun'));
   c.save();c.translate(x,y);c.scale(z/48,z/48);
   c.drawImage(p.chapter===16&&q.morning?q.morning:q.icon,-24,-45,48,48);
   if(family||api.flag(key+'lit')){
     const b=(x,y,w,h,k)=>box(c,x,y,w,h,k);
     const color=Wayside.towns[q.id]?.[1]||'#5acdae';
     if(family){
       b(13,-31,2,26,'#32192f');b(13,-31,1,25,'#ffdc86');
       for(let j=0;j<10;j++){
         const v=-30+R(sin(j*.5+(api.reduced?0:t*4)));
         b(15+j,v,1,7,'#32192f');b(15+j,v,1,6,color);b(15+j,v+2,1,2,'#fff6bc')
       }
       if(fixed){
         // The rebuilt delivery road reaches the original landing.
         b(-4,-8,9,10,'#362338');
         for(let j=0;j<4;j++)b(-3,-7+j*2,7,1,j%2?'#efa35a':'#ffde8b');
         for(const side of [-1,1]){
           const x=side*9;
           b(x-4,-11,9,9,'#261b31');b(x-3,-9,7,5,'#b55d34');
           b(x-5,-12,11,3,'#472138');b(x-5,-13,11,3,color);b(x-3,-13,2,3,'#fff5c6');
           b(x+1,-13,2,3,'#fff5c6')
         }
       }
     }
     for(const u of family?[-13,-6,6,13]:[-13]){
       b(u-2,-9,4,6,'#3d233d');b(u-1,-8,2,4,'#ffae40');b(u-1,-8,2,2,'#fff9bb')
     }
   }
   c.restore()
 }
 function globe(map,p,t){
   const air=p.mode==='air',sea=p.mode==='boat',ground=!air&&!sea;
   BrokenBell.focus(c,480,air?334:sea?348:304);
   const yaw=ground?0:p.heading,u=cos(yaw),v=sin(yaw);
   const scale=(air?.82:sea?.49:.254)*[1.28,1,.79][api.zoom];
   const f=air?167:sea?174:152,pitch=air?1/117:sea?1/135:1/1200,vertical=air?.65:sea?.7:.95;
   const horizon=air?87:sea?76:0;
   const cache=[p.x,p.y,yaw,p.mode,scale,map.broken].join('|');
   if(cache!==last){
     last=cache;
     const fog=map.broken?0xff9a82c3:0xffdec797;
     for(let y=0,j=0;y<270;y++,j+=480){
       const l=1+(y-f)*pitch;
       if(y<horizon){buffer.fill(0,j,j+480);continue}
       const stride=scale/l,d=(f-y)*stride/vertical;
       const s=stride>.78?1:4,pic=s===1?map.low:map.full;
       const dx=u*stride*s,dy=v*stride*s,n=W*s,m=H*s;
       let x=(((p.x+X+v*d)*s-240*dx)%n+n)%n,b=(((p.y+Y-u*d)*s-240*dy)%m+m)%m;
       const h=min(1,max(0,(d-46)/(ground?680:air?345:265)));
       const a=floor(h*h*(3-2*h)*209);
       for(let i=0;i<480;i++,x+=dx,b+=dy){
         if(x<0)x+=n;else if(x>=n)x-=n;
         if(b<0)b+=m;else if(b>=m)b-=m;
         const k=j+i;
         const row=ground?30:y-horizon-arc[i];
         if(row<0){buffer[k]=0;continue}
         const col=pic[(b|0)*n+(x|0)];
         if(!a){buffer[k]=col;continue}
         const r=((col&0xff00ff)*(256-a)+(fog&0xff00ff)*a)>>>8&0xff00ff;
         const z=((col&0xff00)*(256-a)+(fog&0xff00)*a)>>>8&0xff00;
         buffer[k]=r|z|((row<10?row*25:255)<<24)
       }
     }
     g.putImageData(out,0,0)
   }
   if(!ground){
     const h=R(horizon*2+52),late=map.broken;
     gradient(0,0,960,h,late?[[0,'#211639'],[.45,'#713467'],[1,'#ffb388']]:[[0,'#1c457a'],[.56,'#499ad0'],[1,'#f8edbb']]);
     c.save();c.globalCompositeOperation='screen';
     const px=480+delta(.37-yaw,Math.PI*2)*350;
     if(px>-140&&px<1100)c.drawImage(im['plates/sun.png'],px-102,h-144,204,134);
     for(let i=0;i<3;i++){
       c.globalAlpha=.53-i*.08;
       const offset=R((yaw*762/Math.PI+t*(3+i*2)+i*331)%508);
       for(let k=-2;k<4;k++)c.drawImage(im['plates/cloud.png'],k*508-offset,5+i*h*.21,510,44+i*14)
     }
     c.restore()
   }
   c.imageSmoothingEnabled=false;c.drawImage(paperMap,0,0,960,540);
   const project=(x,y)=>{
     const ax=delta(x-p.x,W),ay=delta(y-p.y,H),d=ax*v-ay*u;
     const l=scale+vertical*d*pitch;
     if(l<=0||d>342)return null;
     const sx=R(480+2*(ax*u+ay*v)/l),sy=R(2*(f-vertical*d/l));
     if(sx< -68||sx>1028||sy<0||sy>690||!ground&&sy<2*horizon+26)return null;
     return [sx,sy,l,d]
   };
   // Seaborne flecks drift with the tide but remain anchored to the same
   // patch of sea as the camera turns. Reduced motion freezes them.
   if(!air){
     const l=ground?7:16;
     c.save();
     for(let j=-9;j<=10;j++)for(let i=-13;i<=13;i++){
       const x=(floor(p.x/l)+i)*l,y=(floor(p.y/l)+j)*l;
       const phase=x*.257+y*.689,amp=sin(t*2.1+phase);
       if(amp<.74)continue;
       const a=x+sin(y*4.17+x)*l*.43,b=y+cos(y+x*1.7)*l*.43;
       if(map.dry(a,b))continue;
       const xy=project(a,b);if(!xy)continue;
       const [u,v,s]=xy;if(s>.9)continue;
       c.globalAlpha=(amp-.74)*1.6;c.fillStyle=map.broken?'#dfc3fc':'#a6f9ef';
       const width=2*R(1.25/s);
       c.fillRect(u,v,width,2);c.fillRect(u+width,v-2,4,2)
     }
     c.restore()
   }
   // Keep the skyline upright. Only the ground rotates underneath the craft.
   const visible=[];
   for(const q of map.pts){
     const pt=project(q.x,q.y);
     if(pt)visible.push([...pt,q])
   }
   for(const [x,y,l,d,q] of visible.sort((a,b)=>a[1]-b[1])){
     const z=max(12,min(124,2*R(12/l))),w=z/2;
     c.save();c.globalAlpha=max(.35,min(1,1-(d-64)/420));
     c.fillStyle='#15163366';c.beginPath();c.ellipse(x,y-2,w*.92,w*.25,0,0,Math.PI*2);c.fill();
     landmark(q,p,x,y,z,t);
     c.restore()
   }
   if(air||sea){
     const x=480,y=f*2;
     if(air){c.fillStyle='#120c296b';c.beginPath();c.ellipse(x,y+4,34,11,0,0,Math.PI*2);c.fill()}
     if(air){
       c.save();c.translate(x,y-55+R(sin(t*2.4)*4));
       c.rotate(.36*p.bank+.016*sin(t*2));
       const lift=api.reduced?1:min(1,max(0,(t-(p.launch??-1))/.68));
       c.translate(0,R(45*(1-lift)**2));
       c.save();c.scale(.24+.76*sin(lift*Math.PI/2),1);
       ship(0,0,t,p.bank,p.speed);c.restore();
       c.scale(.71,.71);mount(0,70,t,'N',0,p.who,true);
       c.restore()
     }else boat(x,y-26,t,p.bank,p.speed)
   }else{
     const y=f*2,x=480;
     if(p.mode==='mount')mount(x,y,t,p.dir,p.speed,p.who,false,p.chapter>=9);
     else{
       const frame=p.speed&&!api.reduced?[0,1,0,2][floor(p.steps/2.8)%4]:0;
       const w=24*R(.5/scale);
       c.fillStyle='#19142b66';c.beginPath();c.ellipse(x,y,w*.26,w*.06,0,0,Math.PI*2);c.fill();
       c.drawImage(sprite(p.who,p.dir,frame),x-w/2,y-w,w,w)
     }
   }
   // Keep approaching foes visible even against the large sail or cabin.
   if(!air)for(const q of p.patrols||[]){
     if(!!q.sea!==sea)continue;
     const pt=project(q.x,q.y);if(!pt)continue;
     const [x,y,l]=pt,w=24*max(1,R((sea?1:.5)/l)),fly=q.kind==='ray';
     const frame=[0,1,0,2][floor(t*(q.alert?9:5)+q.offset)%4];
     c.save();c.translate(x,y);c.fillStyle='#19142b66';
     c.beginPath();c.ellipse(0,0,w*.29,w*.065,0,0,Math.PI*2);c.fill();
     if(x<480)c.scale(-1,1);
     c.drawImage(sprite(q.kind,'S',frame,q.alert),-w/2,-w-(fly?R(w*.05):0),w,w);
     c.restore();
     if(q.alert){
       const top=y-w-14;
       diamond(c,x,top,12,'#ffca76');diamond(c,x,top,10,'#9e2226');
       TideUI.words(c,x,top-7,'!','#fff6d7',1,.5)
     }
   }

 }
 function pinpoint(x,y,a,t,moving){
   const r=5+R(sin(t*4));
   diamond(c,x,y,r+2,'#200e29');diamond(c,x,y,r+1,'#fff4b8');diamond(c,x,y,r,'#e72f42');
   if(moving){const u=R(x+sin(a)*10),v=R(y-cos(a)*10);diamond(c,u,v,4,'#34132c');diamond(c,u,v,3,'#ffffcc');diamond(c,u,v,2,'#ff5a37')}
 }
 // The pointer stays above the red player diamond even at the destination.
 function beacon(x,y,t,near){
   const bright=api.reduced||cos(t*2*Math.PI) > -.25;
   const ink='#140e2b',fill=bright?'#56fff0':'#278d99';
   if(!near){
     diamond(c,x,y,5,ink);diamond(c,x,y,3,fill);diamond(c,x,y,1,'#ffffff')
   }
   for(let i=0;i<5;i++)box(c,x-8+i*2,y-18+i*2,17-i*4,2,ink);
   for(let i=0;i<3;i++)box(c,x-5+i*2,y-16+i*2,11-i*4,2,fill);
   if(bright){
     box(c,x-4,y-16,9,1,'#ffffff');
     for(const d of [-1,1]){
       box(c,x+d*11-2,y-18,5,7,ink);
       box(c,x+d*11-1,y-17,3,5,'#fff4b8')
     }
   }
 }
 function mini(map,x,y,a,t,target){
   const l=778,b=420;
   c.save();c.globalAlpha=.91;
   box(c,l-3,b-3,174,111,'#120d24');box(c,l-1,b-1,170,107,'#dbb570');
   c.imageSmoothingEnabled=false;c.drawImage(map.thumb,l,b);
   for(const q of map.pts)if(q.stage){
     const fixed=api.flag('lanes_'+q.id+'_fixed'),u=l+R((q.x+X)*168/W),v=b+R((q.y+Y)*105/H);
     box(c,u-1,v-1,fixed?3:2,fixed?3:2,fixed?mint:'#fff3af')
   }
   const px=u=>l+R((u+X)*168/W),py=v=>b+R((v+Y)*105/H);
   const hx=px(x),hy=py(y);
   c.globalAlpha=1;pinpoint(hx,hy,a,t,true);
   if(target){
     const tx=px(target[0]),ty=py(target[1]);
     beacon(tx,ty,t,Math.hypot(hx-tx,hy-ty)<10)
   }
   c.restore()
 }
 function chart(map,p,menu=false){
   c.save();box(c,0,0,960,540,'#070919');
   const x=82,y=21,w=796,h=498;
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(map.pic,x,y,w,h);
   const px=u=>x+R((u+X)*w/W),py=v=>y+R((v+Y)*h/H);
   c.imageSmoothingEnabled=false;
   for(const q of map.pts){
     const z=q.stage?32:22;
     landmark(q,p,px(q.x),py(q.y),z,0)
   }
   for(const q of map.pts){
     if(q.chapter>p.chapter&&!q.stage)continue;
     const a=px(q.x),b=py(q.y),col=q.chapter<=p.chapter?gold:'#bbb4c2';
     diamond(c,a,b,5,'#120e28');diamond(c,a,b,3,col);
     if(q.stage||q.id==='post'||['spindle','wick','watch'].includes(q.id)){
       const u=a+({wick:-13,post:-44,works:32,bay:-24,sky:14,city:15,pilgrim:16,wood:-17}[q.id]||0);
       const v=b+({wick:10,post:7,rill:11,bay:8,works:-45,lane:-47,wood:7,sky:12,abbey:9,pilgrim:-48,spindle:-44}[q.id]||-48);
       const span=RidgeType.width(q.name)+12;
       box(c,u-R(span/2),v-3,span,23,'#0a0a22d9');type(q.name,u,v,col,.5,span)
     }
   }
   pinpoint(px(p.x),py(p.y),p.heading,p.time||0,true);
   gradient(0,467,960,73,[[0,'#09092000'],[1,'#0a091dfc']]);
   type(map.broken?'The broken coast':'Sable’s survey',30,500,gold,0,270,2);
   type(p.nearName||'',475,500,mint,.5,300);
   type(menu?'Tab   Local      H   Resume':'Y   Close chart',930,500,paper,1);c.restore()
 }
 function draw(map,p,hidden,showMini,target){
   if(p.atlas)return chart(map,p);
   const t=api.reduced?0:p.time;
   c.save();globe(map,p,t);PostalWeather(api);
   if(!hidden){
     gradient(0,0,960,82,[[0,'#08061cf5'],[1,'#08061c00']]);
     type(p.nearName||p.region,23,20,gold,0,390,2);
     type(p.mode==='air'?'Airship':p.mode==='boat'?'Packet boat':p.mode==='mount'?'Landship':'On foot',933,20,paper,1);
     if(p.near&&p.mode!=='air'&&p.nearAction&&!p.speed)TideUI.banner(c,p.nearAction,480,p.mode==='boat'?202:p.mode==='mount'?130:165);
     if(p.tip||p.help>0||!p.speed&&p.idle>2){
       gradient(0,453,960,87,[[0,'#08061c00'],[1,'#08061cf1']]);
       type(p.tip||p.helpText,20,500,p.tip?gold:paper,0,730)
     }
     if(showMini)mini(map,p.x,p.y,p.heading,t,target)
   }
   c.restore()
 }
 return {draw,chart,mini,mount}
};
