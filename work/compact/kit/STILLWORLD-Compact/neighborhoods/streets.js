// STILLWORLD • The lanes behind the shops
// Plans are traced at half size. Keep the two exits, shop, object, vista and
// resident on the same grid as the art so that a revisit uses the same feet.
window.TownStreet=function(variant,im){
 'use strict';
 const {sin,cos,round,abs,PI}=Math,W=1040,H=576;
 const forest=variant.startsWith('forest'),city=variant.startsWith('city'),
       late=variant.endsWith('After'),morning=variant==='morning',forge=variant==='forge',
       abbey=variant==='abbey',port=variant==='port';
 const street=forest?(late?'boughAfter':'underbough'):city?(late?'canalLate':'orison'):
       morning?'morningLane':variant==='snow'?'laneAfter':'millLane';
 const bounds=[],holes=[],lights=[],sparkles=[],layers=[];
 let stops,draw,base,person=0,scale=1.08;
 const shape=(...a)=>Array.from({length:a.length/2},(_,i)=>[a[i*2],a[i*2+1]]);
 function layer(feet,...outline){
   const poly=shape(...outline),xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]);
   layers.push([feet,poly,Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)])
 }
 const floor=(...a)=>bounds.push(shape(...a)),block=(...a)=>holes.push(shape(...a));
 const oval=(x,y,w,h)=>holes.push(Array.from({length:24},(_,i)=>{
   const a=2*PI*i/24;return [x+w*cos(a),y+h*sin(a)]
 }));
 function inside(poly,x,y){
   let yes=false;
   for(let i=0,j=poly.length-1;i<poly.length;j=i++){
     const [u,v]=poly[i],[a,b]=poly[j];
     if((v>y)!==(b>y)&&x<(a-u)*(y-v)/(b-v)+u)yes=!yes
   }
   return yes
 }
 function open(x,y){
   x/=2;y/=2;
   return bounds.some(p=>inside(p,x,y))&&!holes.some(p=>inside(p,x,y))
 }
 // The compact renderer and master art have different pixel counts. Sample
 // the same 836 × 471 reference grid and resolve stamp edges in native pixels.
 function tools(c){
   function patch(key,x,y,w,h,sx=0,sy=0,sw=836,sh=471,fade=0,poly){
     const art=key.includes('.')?null:im[key];
     const [pic,u,v,a,b]=art?[art,0,0,art.width,art.height]:window.TileStamps.rect(im,key);
     const rect=[pic,u+sx*a/836,v+sy*b/471,sw*a/836,sh*b/471];
     c.save();c.translate(x,y);
     if(w<0){c.scale(-1,1);w=-w}
     if(poly){
       c.beginPath();for(const [x,y] of poly)c.lineTo(x,y);c.closePath();c.clip()
     }
     if(!fade)c.drawImage(...rect,0,0,w,h);
     else {
       // Feather only the joining edges of neighbouring ground samples.
       const mask=window.OffscreenCanvas?new window.OffscreenCanvas(w*2,h*2):
          Object.assign(window.document.createElement('canvas'),{width:2*w,height:2*h});
       const g=mask.getContext('2d');
       g.scale(2,2);g.drawImage(...rect,0,0,w,h);
       g.globalCompositeOperation='destination-in';
       const [l,t,r,d]=Array.isArray(fade)?fade:[fade,fade,fade,fade];
       for(const [x,y,a,b,i] of [[0,0,l,0,l],[0,0,0,t,t],[w,0,w-r,0,r],[0,h,0,h-d,d]]){
         if(!i)continue;
         const ramp=g.createLinearGradient(x,y,a,b);
         ramp.addColorStop(0,'#0000');ramp.addColorStop(1,'#000');
         g.fillStyle=ramp;g.fillRect(0,0,w,h)
       }
       c.drawImage(mask,0,0,w,h);mask.width=mask.height=1
     }
     c.restore()
   }
   function stamp(key,x,y,w,h,fade,poly){patch(key,x,y,w,h,0,0,836,471,fade,poly)}
   function shade(x,y,w,h,color){
     c.save();c.translate(x,y);c.scale(w,h);
     const g=c.createRadialGradient(0,0,0,0,0,1);
     g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
     c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
   }
   return {patch,stamp,shade}
 }
 if(forest){
   // One high path under the root arch. Another between the cove and
   // the little pond. Both lead back to the lantern pier.
   draw=({patch,stamp,shade})=>{
     const grove='groveFloor';
     patch(grove,0,0,W,H);
     patch(grove,574,95,-460,354,420,98,289,240,45);
     patch(grove,417,43,462,373,355,35,354,285,50);
     stamp('groveFloor.root-door',360,0,263,145,[35,0,35,22]);
     patch(street,0,0,381,321,0,0,356,300,[0,0,66,81]);
     patch(street,556,0,484,331,395,0,441,295,[66,0,0,78]);
     stamp(street+'.mushroom-cottage',536,14,235,240,[42,16,33,38]);
     patch(grove,836,202,204,374,678,185,158,286,[36,61,0,0]);
     stamp('groveFloor.lantern-pool',272,215,305,192,22);
     patch(grove,672,264,237,151,107,118,204,202,32);
     shade(440,311,338,227,late?'#156def24':'#08684633');
     shade(765,182,211,253,late?'#0b66f131':'#ffe66722')
   };
   floor(448,557,435,475,374,451,282,474,179,464,117,416,78,342,109,277,181,252,
     206,217,246,222,283,265,328,267,367,157,451,147,465,102,520,102,538,139,
     565,150,586,218,658,221,689,221,698,250,730,247,757,232,830,237,883,272,
     933,291,920,365,851,424,730,469,597,470,598,558);
   oval(424,312,140,93);oval(788,341,96,68);
   stops={west:[492,123,76,492,79],east:[521,526,78,521,550],door:[206,244,83,210,172],
     local:[634,256,76,634,199],look:[420,426,72,422,343],find:[909,316,68,952,294]};
   lights.push([135,151],[255,109],[460,70],[534,70],[648,156],[368,296],[460,365],[791,345]);
   sparkles.push([418,306,71,54],[787,342,51,44]);
 }
 else if(city){
   // The spillway in the middle of the orange court divides a high
   // colonnade from a lower promenade. A stair and a side arch join the square.
   person=1;
   draw=({patch,stamp,shade})=>{
     patch(street,W,0,-W,H);
     patch(street,106,0,758,294,0,0,717,243,[60,0,45,26]);
     patch(street,0,0,312,294,579,0,257,243,[0,0,44,24]);
     patch(street,272,0,216,285,213,0,146,242,[23,0,28,19]);
     stamp(street+'.city-clock',395,0,224,271,[18,0,18,10]);
     patch(street,665,0,375,302,0,0,317,249,[27,0,0,21]);
     stamp(street+'.bookshop',679,28,273,253,13);
     patch(street,0,228,102,218,0,189,85,179,[0,20,34,36]);
     // Sample at the paving's original pitch. Hide both compass points
     // beneath the pool and leave room to pass between the orange trees.
     patch(street,182,272,194,188,119,252,140,123,19);
     patch(street,343,278,194,188,119,252,140,123,19);
     patch(street,503,278,194,188,119,252,140,123,19);
     patch(street,656,279,181,177,551,238,145,141,19);
     shade(518,369,320,130,late?'#061139c7':'#944657ae');
     patch('path13',284,275,470,157,302,146,290,169,0,shape(
       24,76,25,46,49,37,70,30,73,23,84,19,92,23,99,22,
       157,21,162,10,157,6,175,0,191,5,187,11,188,21,
       272,21,274,11,270,6,287,0,305,6,300,12,304,21,
       367,22,387,17,396,23,403,32,445,47,448,73,437,78,437,91,
       447,96,445,125,400,141,307,141,303,151,294,155,281,151,280,141,
       186,141,185,151,176,155,164,150,163,141,64,141,22,124,22,96,
       33,91,33,78));
     for(const x of [234,814]){
       shade(x+6,376,49,14,'#5a2c597c');
       patch(street,x-34,296,68,81,36,316,63,71,0,shape(
        3,40,5,25,11,20,10,14,20,9,23,6,35,2,45,7,54,9,61,23,66,32,
        63,42,50,48,41,47,44,53,48,57,48,71,43,79,23,79,19,72,
        18,57,23,53,25,47,14,46));
     }
     if(late){
       patch(street,867,272,95,62,563,280,75,49,[15,18,13,11]);
       copperLight(shade)
     }
   };
   function copperLight(shade){shade(450,357,193,89,'#041a6534');shade(605,348,159,95,'#17358931')}
   floor(95,303,121,275,122,225,212,221,217,272,392,277,415,264,604,267,
     625,283,916,285,948,308,948,401,905,429,831,470,632,471,605,554,443,554,
     421,477,215,477,151,445,110,422);
   block(303,328,368,296,657,296,733,323,733,394,687,418,338,417,303,392);
   for(const x of [234,814]){
     oval(x,365,25,15);
     layer(361,x-31,334,x-20,309,x,297,x+22,308,x+31,334,x+11,344,x+14,368,x-15,368,x-13,344);
   }
   stops={west:[162,247,76,162,180],east:[522,524,80,522,547],door:[718,304,76,717,246],
     local:[864,345,72,864,280],look:[509,448,68,516,372],find:[206,400,70,231,353]};
   lights.push([504,95],[500,212],[158,199],[770,221],[845,220]);
   sparkles.push([517,366,143,30])
 }
 else if(['snow','morning','autumn'].includes(variant)){
   // A flower wall built from the old town parapet. The two runs are
   // offset, leaving a short cut through the middle and space behind both.
   draw=({patch,stamp,shade})=>{
     patch(street,0,0,W,H);
     patch(street,W,0,-W,303,0,0,836,247,[0,0,0,53]);
     stamp(street+'.blue-door',475,0,-328,238,[13,0,13,19]);
     patch(street,862,0,-410,275,181,0,330,219,[22,0,41,45]);
     patch(street,1040,0,-297,280,0,0,238,225,[0,0,31,45]);
     stamp(street+'.clock-arch',967,0,-201,240,[16,0,17,22]);
     patch(street,113,0,313,269,289,0,278,224,[42,0,28,53]);
     patch(street,0,0,191,294,678,0,158,240,[0,0,29,40]);
     patch(street,0,173,123,300,0,141,99,246,[0,50,22,35]);
     if(variant==='snow')patch(street,253,238,88,63,198,213,74,54,[9,10,14,12]);
     stamp(street+'.paving',265,319,177,104,19);
     stamp(street+'.paving',736,258,-181,102,22);
     const wall=(x,y,w)=>{
       shade(x+w*.5,y+95,w*.59,22,'#211232b2');
       patch(street,x,y,w,101,85,355,245,115,0,shape(3,44,35,45,39,21,61,10,72,8,
         91,14,98,31,w-46,20,w-42,7,w-25,2,w-12,6,w-7,22,w-10,27,
         w-3,28,w-3,100,4,100));
       patch(street,x-32,y-18,118,124,110,354,87,113,0,shape(6,58,15,38,17,25,
         31,22,38,11,59,10,85,19,95,42,89,58,84,89,67,118,15,114));
     };
     wall(181,279,273);wall(608,222,240)
   };
   floor(108,265,174,246,237,244,263,214,322,213,351,241,592,235,735,240,
    811,223,827,161,900,161,919,229,949,301,921,414,842,457,640,474,
    622,556,427,556,399,471,221,461,135,430,98,368);
   for(const [x,y,w] of [[181,279,273],[608,222,240]]){
     layer(y+74,x-27,y+28,x-6,y-5,x+43,y-9,x+73,y+8,x+90,y+33,x+w-48,y+18,
       x+w-39,y+3,x+w-24,y+1,x+w-10,y+21,x+w-4,y+30,x+w-3,y+95,x-14,y+95);
   }
   block(161,349,182,330,444,337,460,376,421,388,166,389);
   block(595,307,617,276,845,279,854,322,824,330,592,331);
   stops={west:[861,207,80,861,150],east:[520,523,76,518,548],door:[291,239,73,290,161],
     local:variant==='snow'?[818,365,77,828,239]:[681,385,77,681,329],find:[145,278,72,85,212],look:[353,414,70,361,334]};
   lights.push([290,167,60],[861,211],[388,104],[430,300],[833,255],[94,330]);
 }
 else if(forge){
   // Kitchen back step at one end, cracked mineral outcrop and hoist at the other.
   draw=({patch,stamp,shade})=>{
     patch('mineField',0,0,W,H);
     patch('works',0,0,411,391,0,0,198,387,[0,0,74,52]);
     patch('works',0,0,374,377,0,0,196,363,[0,0,53,46]);
     patch('works',960,0,-728,208,99,0,636,193,[0,0,69,42]);
     patch('works',1040,0,-349,291,500,0,336,292,[0,0,44,43]);
     patch('works',0,360,323,216,0,330,234,141,[0,36,43,0]);
     patch('works',1040,355,-285,221,0,321,193,150,[0,33,46,0]);
     shade(471,425,199,42,'#37162b95');
     stamp('mineField.seam',335,134,241,312,24);
     stamp('works.ore-cart',668,240,99,80,8)
   };
   floor(162,361,222,316,274,323,324,266,387,188,633,181,723,209,810,210,
     886,160,936,156,936,278,967,331,915,411,772,459,633,492,613,560,
     411,560,390,513,270,481,194,436);
   block(354,344,383,294,466,259,494,280,536,350,570,375,531,416,408,421,348,368);
   oval(720,301,46,21);
   layer(312,354,298,375,245,394,229,409,192,431,194,435,166,481,148,495,174,495,249,526,313);
   layer(294,669,264,685,249,718,242,730,250,728,273,755,285,752,307,674,305);
   stops={west:[503,525,77,503,552],east:[913,201,78,913,148],door:[247,350,79,248,293],
    look:[466,455,70,483,397],find:[728,355,75,708,272],local:[571,217,77,567,135]};
   lights.push([412,369],[480,378],[726,235],[256,262])
 }
 else if(abbey){
   // Twin cascades in the cloister. Walk behind the well or down the
   // garden stair. The laundry belongs to the west porch.
   person=1;
   draw=({patch,stamp,shade})=>{
     patch('abbey',0,0,W,H);
     patch('abbey',0,0,W,341,0,0,836,304,[0,0,0,28]);
     patch('abbey',305,0,408,283,170,0,144,253,[16,0,13,18]);
     patch('abbey',351,0,361,279,501,0,177,248,[20,0,28,17]);
     patch('abbey',349,0,347,279,508,0,181,241,[20,0,20,19]);
     stamp('abbey.garden-steps',315,375,394,201,[14,17,14,0]);
     patch('abbey',328,271,366,122,201,227,115,58,12);
     shade(516,362,155,32,'#25102b9b');
     stamp('rill.fountain',410,240,211,134,0,shape(
       15,66,30,58,71,40,70,34,86,28,85,21,94,16,92,8,98,2,114,4,118,16,131,28,142,32,139,42,
       197,65,198,108,125,131,79,131,13,109));
   };
   floor(45,292,129,271,200,282,265,267,414,266,475,251,620,264,837,265,910,274,969,278,
     997,291,970,315,825,321,749,358,727,419,628,433,639,554,401,554,
     404,437,329,417,270,377,248,327,202,311,55,310);
   block(419,312,468,284,554,284,615,312,610,351,554,377,490,377,419,352);
   stops={west:[511,515,88,512,549],east:[966,296,66,984,248],door:[65,298,65,58,235],
    look:[512,410,75,519,324],find:[801,316,66,845,288],local:[329,323,80,329,267]};
   lights.push([515,298],[58,214],[980,252]);sparkles.push([512,331,48,9],[140,362,32,46],[897,340,27,43])
 }
 else if(port){
   // Pearl Quay. A second run of boardwalk turns the crane pier into
   // a through route around the skiff. Cargo occupies the lee side.
   draw=({patch,stamp,shade})=>{
     patch('quay',0,0,W,H);
     patch('quay',0,0,381,249,0,0,299,198,[0,0,24,31]);
     patch('quay',989,0,-311,217,557,0,254,180,[35,0,20,21]);
     patch('quay',747,0,293,229,596,0,240,188,[27,0,0,17]);
     patch('quay',0,0,358,229,540,0,296,187,[0,0,38,16]);
     stamp('quay.tea-pavilion',26,0,278,206,[24,0,26,18]);
     patch('quay',757,220,193,259,280,150,137,225,[11,30,12,26]);
     patch('quay',667,377,373,199,559,308,277,163,[30,31,0,0]);
     patch('quay',740,396,191,105,374,330,148,80,[15,22,18,18]);
     // Keep timber continuous between the two piles at both ends. The
     // ocean and crane railing from the source stop short of this crossing.
     patch('quay',790,215,122,82,301,194,69,70,[8,11,8,8]);
     patch('quay',769,351,135,95,283,207,100,70,[6,12,5,9]);
     patch('quay',731,406,114,79,303,211,65,47,[4,7,10,9],
       shape(5,25,45,23,49,0,114,0,114,79,5,79));
     patch('quay',715,418,78,38,512,346,52,26,0,
       shape(0,14,18,9,51,4,61,6,69,2,74,15,77,37,0,37));
     shade(682,384,232,115,'#168bd418')
   };
   floor(57,207,110,210,135,204,197,203,214,211,313,217,361,176,374,67,397,68,413,172,475,192,508,154,522,154,538,185,663,185,
     696,130,716,131,729,184,801,211,936,212,973,207,985,225,914,245,888,265,886,416,853,472,
     714,470,618,477,549,488,515,495,515,561,437,561,430,459,409,427,390,384,258,379,253,361,360,366,382,357,
     379,260,335,254,266,257,254,225,72,221);
   block(460,246,522,222,675,226,780,233,794,249,794,405,730,444,667,417,
     633,395,559,403,504,400,467,379);
   stops={west:[462,538,81,469,556],east:[387,105,75,387,70],door:[858,227,77,858,155],
    look:[697,465,69,687,338],find:[274,371,68,199,372],local:[592,208,75,592,154]};
   lights.push([850,113],[145,130],[517,121]);sparkles.push([642,357,102,61],[283,312,56,36],[963,319,34,47])
 }
 // Shared world-space props
 const [px,py]=stops.local,occupied=!forge&&variant!=='snow';
 if(occupied)oval(px,py-26,15,11);
 function paint(c){
   base=c.canvas;
   c.save();c.scale(2,2);c.imageSmoothingEnabled=true;
   draw(tools(c));c.restore()
 }
 // Depth sorting for head-height obstacles. Clip to the silhouette
 // on the existing surface, keeping a partially hidden leader readable.
 function front(c,x,y){
   if(!base)return;
   x/=2;y/=2;
   for(const [feet,poly,l,t,r,b] of layers){
     if(y>feet||y<t-90||x<l-125||x>r+125)continue;
     c.save();c.scale(2,2);c.beginPath();
     for(const [a,b] of poly)c.lineTo(a,b);
     c.closePath();c.clip();
     if(x>=l-10&&x<=r+10&&y>t+14)c.globalAlpha=.56;
     c.drawImage(base,2*l,2*t,2*(r-l),2*(b-t),l,t,r-l,b-t);c.restore()
   }
 }
 function animate(c,t,{home=false,pace=0}={}){
   c.save();c.scale(2,2);
   const {shade}=tools(c);
   c.globalCompositeOperation='screen';
   for(const [x,y,r=39] of lights){
     c.globalAlpha=.34+.05*sin(3*t+x)+.05*sin(7*t+y);
     shade(x,y,r,r,'#ffa646')
   }
   for(const [x,y,w,h] of sparkles){
     for(let i=0;i<14;i++){
       const k=i*2.338,u=(k+.36*t)%1;
       c.fillStyle=i%3?'#9cfefa':'#fff2bd';c.globalAlpha=.76*sin(PI*u);
       c.fillRect(round(x+w*sin(k)+7*u),round(y+h*cos(k*3)+u*4),1+round(6*sin(u*PI)),1)
     }
   }
   for(let i=0;i<40;i++){
     const k=3.73*i,u=(k+t*(.043+.004*(i%5)))%1;
     const x=round((k*257)%W+sin(t+k)*8+u*47),y=round((k*137)%H+(forest||forge?-1:1)*u*100);
     c.globalAlpha=.77*sin(u*PI);c.fillStyle=forest&&late?'#68ffde':forge?'#ff9457':'#ffe78c';
     c.fillRect(x,y,2,2);if(i%4===0)c.fillRect(x+1,y-1,2,1)
   }
   c.restore();
   if(occupied&&!home){
     c.save();c.translate(px*2+pace,(py-26)*2);c.scale(scale,scale);
     c.fillStyle='#1a0b2b72';c.beginPath();c.ellipse(0,0,20,5,0,0,PI*2);c.fill();
     c.imageSmoothingEnabled=false;
     c.drawImage(im.residents,0,288*person,64,96,-32,-90+round(sin(t*2.4)),64,96);c.restore()
   }
 }
 return {width:W*2,height:H*2,scale,zoom:[.72,1.1,1.42],open,paint,animate,front,
   stops:Object.fromEntries(Object.entries(stops).map(([id,[x,y,r,a,b]])=>[id,[x*2,y*2,r,a*2,b*2]]))}
};
