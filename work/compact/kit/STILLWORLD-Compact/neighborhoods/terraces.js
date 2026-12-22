// Upper markets and station platforms. Layout numbers use a 2:1 reference grid.
// The art comes from the town the player just left, including on the local map.
window.TownTerrace=function(variant,im){
 'use strict';
 const W=1072,H=616,{sin,cos,PI,round}=Math;
 const bank=variant==='sky'?'summit':variant;
 const obstacles=[],lights=[],motifs=[],foreground=[];
 let outline,stops,paint,row=0,scale=1.05;
 function polygon(a,x,y){
   let inside=false;
   for(let i=0,j=a.length-2;i<a.length;j=i,i+=2){
     if((a[i+1]>y)!==(a[j+1]>y)&&x<(a[j]-a[i])*(y-a[i+1])/(a[j+1]-a[i+1])+a[i])inside=!inside
   }
   return inside
 }
 function open(x,y){
   x/=2;y/=2;
   return polygon(outline,x,y)&&!obstacles.some(f=>f(x,y))
 }
 const oval=(x,y,w,h)=>obstacles.push((a,b)=>((a-x)/w)**2+((b-y)/h)**2<1);
 const box=(x,y,w,h)=>obstacles.push((a,b)=>a>x&&a<x+w&&b>y&&b<y+h);
 function cast(c,x,y,w,h,color){
   c.save();c.translate(x,y);c.scale(w,h);
   const glow=c.createRadialGradient(0,0,0,0,0,1);
   glow.addColorStop(0,color);glow.addColorStop(1,color.slice(0,7)+'00');
   c.fillStyle=glow;c.fillRect(-1,-1,2,2);c.restore()
 }
 function brush(c){
   // Resolve the artwork once for this build of the map. Blend the ground
   // only at joins. Masks follow the rooflines and the fronts of the stands.
   const cache={};
   function stamp(id,x,y,w,h,trim,mask,crop){
     const key=id||bank,tag=key.includes('.');
     const [art,u,v,sw,sh]=cache[key]||=(tag?TileStamps.rect(im,key):[im[key],0,0,im[key].width,im[key].height]);
     const [a,b,d,e]=crop||[0,0,836,471],src=[art,u+a*sw/836,v+b*sh/471,d*sw/836,e*sh/471];
     c.save();c.translate(x,y);if(w<0){c.scale(-1,1);w=-w}
     if(mask){
       c.beginPath();
       for(let i=0;i<mask.length;i+=2)c.lineTo(mask[i],mask[i+1]);
       c.closePath();c.clip()
     }
     if(trim){
       const sheet=window.OffscreenCanvas?new window.OffscreenCanvas(2*w,2*h):window.document.createElement('canvas');
       sheet.width=w*2;sheet.height=h*2;
       const g=sheet.getContext('2d');g.scale(2,2);g.drawImage(...src,0,0,w,h);
       const [L,T,R,B]=Array.isArray(trim)?trim:[trim,trim,trim,trim];
       g.globalCompositeOperation='destination-in';
       for(const [i,j,k,l,n] of [[0,0,L,0,L],[0,0,0,T,T],[w,0,w-R,0,R],[0,h,0,h-B,B]]){
         if(!n)continue;
         const fade=g.createLinearGradient(i,j,k,l);fade.addColorStop(0,'#0000');fade.addColorStop(1,'#000');
         g.fillStyle=fade;g.fillRect(0,0,w,h)
       }
       c.drawImage(sheet,0,0,w,h);sheet.width=sheet.height=1
     }else c.drawImage(...src,0,0,w,h);
     c.restore()
   }
   const cut=(x,y,w,h,a,b,d,e,trim,mask,key)=>stamp(key,x,y,w,h,trim,mask,[a,b,d,e]);
   const shadow=(x,y,w,h)=>cast(c,x,y,w,h,'#12093699');
   const front=(x,y,w,h,below,mask)=>foreground.push([x,y,w,h,below,mask]);
   return {stamp,cut,shadow,front}
 }
 if(variant==='rill'){
   row=3;scale=1.01;
   paint=({stamp,cut,shadow,front})=>{
     // The bridge and the steps run on different axes. The covered stalls,
     // spring, and orange trees divide the open space between them.
     cut(0,0,W,H,0,0,836,471);
     for(let j=0;j<4;j++)for(let i=0;i<4;i++){
       const flip=(i+j)%2;
       cut(71+i*218+(flip?274:0),121+j*98,flip?-274:274,141,310,174,181,102,23)
     }
     cut(0,0,578,271,0,0,519,245,[0,0,27,50]);
     cut(512,0,560,347,334,0,502,315,[54,0,0,42]);
     cut(401,0,138,198,364,0,125,161,[9,0,13,22]);
     cut(477,0,326,185,474,248,326,185,0,[0,85,47,66,58,22,130,0,183,24,192,52,277,53,282,68,298,77,313,117,321,176,280,181,17,175]);
     cut(0,157,208,136,324,193,161,87,[0,9,21,15]);
     cut(0,200,266,180,304,174,181,102,[0,26,20,0]);
     cut(143,218,245,197,304,174,181,102,37);
     cut(0,309,242,121,173,185,207,100,[0,32,34,25]);
     cut(0,162,123,239,0,12,95,194,[0,17,11,16]);
     cut(20,139,100,81,33,111,85,73,10);
     cut(391,0,127,190,353,0,118,171,[9,0,14,27]);

     cut(695,268,227,131,331,170,172,108,[25,24,24,0]);
     cut(805,278,267,217,749,210,87,81,[40,27,0,0]);
     cut(747,248,198,120,530,163,190,102,[29,30,11,10]);
     cut(706,248,166,116,314,185,181,79,[22,28,14,8]);
     cut(910,224,162,217,735,208,101,107,[27,35,0,20]);
     cut(908,243,52,113,711,216,87,99,16);
     cut(484,164,285,65,318,185,189,67,[25,16,22,27]);
     cut(333,384,344,232,286,186,220,96,27);
     cut(318,368,366,248,252,250,264,222,[27,21,28,0]);
     cut(0,355,W,261,0,241,836,230,0,[0,20,42,20,57,38,217,38,225,25,253,45,323,41,349,59,414,56,451,92,452,261,564,261,568,86,689,47,776,10,801,27,823,64,967,72,992,96,1072,108,1072,261,0,261]);




     shadow(359,328,113,25);
     stamp('rill.fountain',276,195,172,153,0,[0,83,26,77,32,62,69,43,67,27,76,22,79,8,93,4,96,20,105,27,103,45,142,68,147,81,167,83,172,124,148,131,122,141,54,141,26,128,5,124]);
     front(281,204,157,127,291,[0,73,25,72,39,52,60,39,73,7,84,4,109,48,133,64,156,79,157,127,0,127]);
     const tree=(x,y)=>{
       shadow(x,y,86,23);
       cut(x-66,y-106,130,112,155,277,111,119,0,[23,32,47,20,85,19,109,32,116,56,111,72,82,72,77,96,84,96,81,109,51,109,51,98,62,97,60,82,53,75,22,75,16,49]);
       front(x-66,y-105,130,94,y-17,[26,34,45,19,81,19,108,34,118,70,76,75,76,93,54,93,54,73,23,72,18,49])
     };
     tree(645,354);
     shadow(781,358,105,24);
     cut(713,265,146,104,249,90,124,93,0,[13,17,92,16,114,47,105,48,105,58,133,66,131,90,118,98,27,101,27,81,10,70,8,36,4,29]);
     front(713,265,146,95,312,[11,16,91,16,115,49,102,50,102,57,133,67,132,94,28,94,9,66]);
   };
   outline=[144,243,220,226,316,224,407,178,444,24,485,24,485,186,551,197,561,164,596,164,613,190,737,211,749,260,843,265,851,294,717,306,707,390,579,405,540,445,535,595,464,595,453,452,413,424,369,400,251,389,134,386,117,327];
   oval(360,312,92,44);oval(644,338,42,27);box(718,316,136,53);
   stops={west:[464,66,73,462,29],east:[498,561,78,498,591],door:[578,179,69,580,100],local:[686,269,71,686,208],find:[640,378,71,652,305],look:[359,375,72,361,263]};
   lights.push([138,122,'#ffe896'],[362,267,'#5cffff'],[606,112,'#ffa535']);
   motifs.push([360,286,39,11],[981,275,56,38],[916,90,74,59])
 }
 else if(variant==='sky'){
   scale=1.14;
   paint=({cut,stamp,shadow,front})=>{
     // Both stairheads lead past the same instrument. A narrow ring of
     // paving separates its clock face from the steps at the winter house.
     cut(0,0,W,H,0,0,836,471);
     cut(772,370,300,246,119,279,274,192,[17,42,0,0],[0,94,48,75,88,23,243,14,286,56,300,98,300,246,0,246]);
     // The armillary sits opposite the planetarium's original instrument.
     shadow(502,352,56,21);
     stamp('summit.brass-globe',443,224,126,149,0,[40,45,56,19,84,11,92,17,108,8,119,16,112,29,117,37,115,46,104,46,99,56,104,66,85,76,78,84,98,89,101,116,111,122,101,129,71,136,32,132,14,119,23,107,25,88,48,79,40,60]);
     const globe=[14,97,34,85,46,82,44,68,32,43,48,14,89,8,104,0,115,16,112,34,85,68,96,89,102,111,18,111];
     front(448,232,116,112,327,globe);
     front(755,235,116,112,327,globe)
   };
   outline=[322,343,391,340,466,293,483,266,565,230,669,226,695,208,718,207,737,182,754,210,847,218,897,251,895,308,963,363,972,395,958,435,986,494,986,599,864,599,858,487,766,455,641,486,526,469,461,446,423,477,424,603,253,603,279,444,260,419,246,401,245,365,285,351];
   oval(503,339,56,29);oval(806,330,52,35);
   oval(446,437,22,18);oval(852,442,19,22);oval(260,440,19,21);
   stops={west:[340,578,77,340,602],east:[922,574,80,922,598],door:[731,212,77,729,144],find:[588,246,69,552,182],look:[506,397,74,504,284],local:[681,445,71,681,380]};
   lights.push([514,275,'#74cafa'],[731,156,'#ffb862'],[245,385,'#ffcb6c'],[345,243,'#ffcb6c']);
   motifs.push([512,270,18,14],[811,274,21,14])
 }
 else if(variant==='pilgrim'){
   scale=1.05;
   paint=({cut,stamp,shadow,front})=>{
     // High water cut through the end of the platform. The two footbridges
     // link both sides of the breach and leave a dry path behind the porter.
     cut(0,0,W,H,0,0,836,471);
     cut(0,180,W,288,22,195,787,197,[0,36,0,12]);
     cut(0,0,594,240,0,0,546,221,[0,0,32,36]);
     cut(475,0,597,242,264,0,572,232,[77,0,0,35]);
     cut(254,189,567,110,236,237,404,95,24);
     cut(0,0,320,244,0,0,278,212,[0,0,11,22]);

     cut(275,0,178,188,253,0,114,135,[11,0,26,13]);
     for(let x=235;x<482;x+=71)cut(x,166,85,62,209,141,70,58,[8,4,7,8]);
     cut(420,0,191,228,327,0,141,202,[26,0,22,24]);
     cut(556,0,341,236,375,0,302,209,[34,0,20,22]);
     cut(0,447,535,169,0,328,411,143,[0,18,42,0]);
     cut(W,447,-536,169,0,328,411,143,[0,18,42,0]);
     cut(423,434,282,182,305,224,207,121,[18,22,12,0]);
     cut(303,442,493,174,245,260,361,211,[41,24,46,0]);
     cut(386,548,375,68,295,299,275,47,[22,14,27,0]);
     const bridge=(x,y,w,h)=>{
       shadow(x+w*.5,y+h+12,w*.68,38);
       if(x<500)cut(x,y,w,h,181,0,326,100,0,0,'saltmead');
       else cut(x,y,w,h,632,55,110,106,0,0,'spirePier');
       for(let i=0;i<w;i+=93){
         const span=Math.min(w-i,93);
         stamp('sidingLate.railing',x+i,y+h-22,span,53,0,[0,1,span,1,span,42,0,42]);
       }
       for(let i=0;i<w;i+=64)cut(x+i,y-11,Math.min(64,w-i),23,222,150,53,19);
       for(const xx of [x-12,x+w-12]){
         cut(xx,y-21,25,30,100,148,25,33,0,0,'spirePier');
         cut(xx,y+h+5,25,34,100,148,25,33,0,0,'spirePier')
       }
       cut(x-7,y-13,16,h+46,715,203,28,123,0,0,'spirePier');
       cut(x+w-8,y-13,16,h+46,715,203,28,123,0,0,'spirePier');
       front(x,y+h-24,w,54,y+h+8)
     };
     bridge(270,291,280,106);bridge(664,304,186,125);
     cut(231,186,193,55,339,236,170,39,[10,14,13,12]);
     shadow(204,303,89,23);
     cut(137,231,138,79,277,140,126,67,0,[2,64,17,48,37,48,39,24,56,12,58,7,102,7,121,18,122,46,132,46,137,67,102,73,31,73]);
     front(137,231,137,68,273,[31,49,57,9,107,6,124,22,124,47,137,58,137,68,1,68]);
     cut(395,540,251,76,309,297,163,48,[14,11,14,0]);
     cut(377,554,298,62,166,411,222,60,[18,14,17,0],0,'saltmead');
     for(const i of [218,316,612,710]){
       stamp('sidingLate.railing',i,540,98,77,0,[0,0,98,0,98,53,0,53])
     }
     for(const i of [215,311,400,608,704,796])cut(i,534,18,61,20,366,22,75,0,0,'sidingLate');
     shadow(975,461,83,22);
     stamp('platform.bench',903,359,142,114,0,[0,24,119,2,124,21,136,33,128,50,141,67,139,94,116,93,110,82,45,108,25,95,25,77,8,70]);
     front(905,359,133,90,425,[1,25,118,3,133,46,133,90,22,90]);
   };
   outline=[44,254,85,224,183,223,206,198,247,202,253,223,370,223,385,210,507,206,670,201,717,187,750,183,755,206,913,201,935,138,969,137,992,193,1039,224,1044,324,1025,351,979,372,880,384,871,470,865,514,694,526,579,540,554,598,479,598,463,538,202,538,95,480,41,393];
   box(261,279,299,156);box(654,292,207,173);box(157,275,114,39);
   stops={west:[518,564,70,518,596],east:[950,172,76,950,70],door:[190,222,77,182,145],local:[593,365,77,592,305],find:[154,335,75,206,280],look:[341,458,75,333,354]};
   lights.push([180,147,'#ffb52d'],[951,76,'#fff15b'],[611,155,'#ffaa52'],[757,151,'#ffa939']);
   motifs.push([398,350,98,34],[757,396,51,7],[757,383,17,21])
 }
 const [X,Y]=stops.local;
 oval(X,Y-27,16,11);
 let base;
 function animate(c,t){
   c.save();c.scale(2,2);
   for(const [x,y,color] of lights)cast(c,x,y,57,52,color+(Math.round(68+sin(t*3+x)*8)).toString(16));
   for(const [x,y,w,h] of motifs){
     for(let k=0;k<14;k++){
       const a=k*1.732,u=(k*.391+t*.51)%1;
       c.globalAlpha=.85*sin(u*PI);c.fillStyle=k%3?'#fffff2':'#9cffff';
       c.fillRect(round(x+w*sin(a)+u*6),round(y+h*cos(2.7*a)),1+round(sin(u*PI)*5),1)
     }
   }
   if(variant==='pilgrim'||variant==='rill'){
     const spring=variant==='rill';
     for(let k=0;k<30;k++){
       const q=(t*1.6+k*.593)%1,a=sin(k*2.33);
       const x=spring?360+a*18:759+26*a,y=spring?253+q*25:358+q*41;
       c.globalAlpha=sin(q*PI)*.72;c.fillStyle='#cfecff';
       c.fillRect(round(x),round(y),1,k%2?4:2)
     }
   }
   if(variant==='sky'){
     for(let k=0;k<125;k++){
       c.globalAlpha=.58+.31*sin(k+t);c.fillStyle='#fff';
       c.fillRect(round((k*123.44+10*sin(t*.93+k)+W) % W),round((k*46.22+t*(20+k%15))%H),k%3?1:2,2)
     }
   }
   c.restore();
   c.save();c.translate(X*2,(Y-27)*2);c.scale(scale,scale);
   cast(c,0,0,26,7,'#1b112999');
   c.imageSmoothingEnabled=false;
   c.drawImage(im.residents,64*(Math.floor(t*4)%17),96*row,64,96,-32,-90+round(sin(t*2.4)),64,96);
   c.restore()
 }
 function front(c,x,y){
   if(!base)return;
   for(const [u,v,w,h,d,mask] of foreground)if(y<d*2&&y>2*v&&x>=u*2-128&&x<=2*(u+w)+128){
     c.save();
     if(mask){
       c.beginPath();
       for(let j=0;j<mask.length;j+=2)c.lineTo((u+mask[j])*2,(v+mask[j+1])*2);
       c.closePath();c.clip()
     }
     c.drawImage(base,u*2,v*2,w*2,h*2,u*2,v*2,w*2,h*2);c.restore()
   }
 }
 return {width:W*2,height:H*2,scale,zoom:[.74,1.1,1.42],open,
   paint(c){foreground.length=0;base=c.canvas;c.save();c.scale(2,2);c.imageSmoothingEnabled=true;paint(brush(c));c.restore()},
   animate,front,stops:Object.fromEntries(Object.entries(stops).map(([id,[x,y,r,a,b]])=>[id,[x*2,y*2,r,a*2,b*2]]))}
};
