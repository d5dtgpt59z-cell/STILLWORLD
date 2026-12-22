// The street survey uses the travel map's sixteen-pixel stamps and architectural
// primitives. Native coordinates stay unchanged for actors, triggers and saves.
window.LocalSurvey=(()=>{
 const {ceil,floor,round:R,min,max,abs,imul}=Math,eras=[],cache=new Map();
 const canvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
 const themes=['','forge','grove','harbor','abbey','harbor','city','forge','snow','shore','grove','shore','rail','city','shore','vault','grove'];
 function bank(dark){
   const i=+dark;if(eras[i])return eras[i];
   let state=3251;
   const {stamps}=SurveyStamps(dark,()=>state=(imul(state,1664525)+1013904223)>>>0);
   const sheet=canvas(256,16*12),g=sheet.getContext('2d');
   stamps.forEach((row,m)=>row.forEach((tile,v)=>{
     const d=g.createImageData(16,16);new Uint32Array(d.data.buffer).set(tile);g.putImageData(d,v*16,m*16)
   }));
   // Pavers, dark masonry, tongue-and-groove flooring, brick and water-worn limestone.
   const materials=[['#896155','#bc8967','#d4a27c','#f0c38c'],['#211c35','#393050','#433858','#584967'],['#542f3e','#884535','#a85a3b','#c87a4e'],['#48263b','#754047','#93554e','#bf7356'],['#514862','#847987','#9b9092','#c0b1a3']];
   for(let m=0;m<materials.length;m++)for(let v=0;v<16;v++){
     const colors=materials[m],y=(7+m)*16,x=v*16;
     g.save();g.beginPath();g.rect(x,y,16,16);g.clip();
     g.fillStyle=colors[0];g.fillRect(x,y,16,16);
     for(let r=0;r<4;r++)for(let j=-1;j<2;j++){
       const u=x+j*(m===2?16:8)+(r%2?4:0),b=y+4*r,w=m===2?15:7;
       g.fillStyle=colors[(v+j+r+3)%4===0?1:2];g.fillRect(u,b,w,3);
       g.fillStyle=colors[3];g.fillRect(u+1,b,w-2,1);
       if((r+v)%2)g.fillRect(u+1,b+2,2,1)
     }
     g.restore()
   }
   return eras[i]={sheet,mark:WorldMarks(dark)}
 }
 function build(api,id,plan,w,h,theme=''){
   const dark=!!api.flag?.('broken')&&id!=='path16'&&!/morning|Dawn/.test(id),key=[id,plan.art,plan.name,w,h,theme,dark].join('/');
   if(cache.has(key)){const p=cache.get(key);cache.delete(key);cache.set(key,p);return p}
   const field=plan.field,zone=id+' '+(theme||themes[+id.slice(4)]||id)+' '+(plan.name||'')+' '+(plan.art||'');
   const portChapter=({salt:3,works3:3,dock:5,wreck:5,platform:8,pilgrim:9,saltmead:9,beacon:11,siding:12,canal:13,lock:14,bellwalk:15,path3:3,path5:5,path9:9,path11:11,path12:12,path14:14,path15:15})[id];
   const court=!!field&&(id==='path6'||id==='path13');
   const factory=court||['bridge','pressure','threshold','scales','measure'].includes(id);
   const inside=!!plan.desk||/interior|kitchen|bedroom|inn\b|office|counter|chandlery|shop|galley|captain|homeafter|bluehouse|morninghome|loft|supplies|pantry|parlor|cabin/i.test(zone);
   const snow=/snow|frost|winter|homeAfter/.test(zone);
   const industrial=factory||!portChapter&&/measure|seven windows|clock library|mechanism|train|platform|underpass|lastStep|tower stairs|forge|machine|vault|foundry|copper|mine|works|spire|engine|mill|gear|pit|rail|tower|clerk/i.test(zone);
   const water=!!portChapter||!factory&&!inside&&/harbor|coast|lighthouse|harbour|bay|shore|pilot|pilgrim|rill|quay|beach|sea\b|tide|salt|drown|grotto|bridge|canal|ferry|dock|skiff|island|port\b|flood|well\b|ruins/i.test(zone);
   const forest=!inside&&!water&&!industrial&&/grove|wood|tree|garden|path|bough|district|nest|field|camp/.test(zone);
   const roof=snow?'snow':water?'blue':industrial?'copper':dark?'violet':forest?'green':'red';
   const {sheet,mark}=bank(dark);
   let seed=7;for(const l of key)seed=imul(seed^l.charCodeAt(0),16777619);
   const rnd=()=>((seed=(imul(seed,1664525)+1013904223)>>>0)>>>8)/16777216;
   const unit=plan.unit||3,W=ceil(w/unit),H=ceil(h/unit);
   const out=canvas(W,H),c=out.getContext('2d'),mask=canvas(W,H),m=mask.getContext('2d');
   c.imageSmoothingEnabled=false;
   function box(x,y,a,b,col){c.fillStyle=col;c.fillRect(R(x),R(y),R(a),R(b))}
   m.save();m.scale(1/unit,1/unit);m.lineJoin=m.lineCap='round';
   function path(poly,cut=false){
     if(!poly?.length)return;
     m.globalCompositeOperation=cut?'destination-out':'source-over';m.beginPath();
     for(const [x,y] of poly)m.lineTo(x,y);m.closePath();m.fill()
   }
   if(field){
     for(const [r,...pts] of field.paths){
       m.lineWidth=r;m.beginPath();
       for(const v of pts)m.lineTo(...(typeof v==='string'?field.nodes[v]:v));m.stroke()
     }
   }else if(plan.edges){
     for(const {a,b,r} of plan.edges){m.lineWidth=r*2;m.beginPath();m.moveTo(a.x,a.y);m.lineTo(b.x,b.y);m.stroke()}
   }else if(plan.open){
     for(let y=0;y<H;y+=2){
       let start=-1;
       for(let x=0;x<=W+1;x+=2){
         if(x<W&&plan.open((x+1)*unit,(y+1)*unit)){if(start<0)start=x}
         else if(start>=0){m.fillRect(start*unit,y*unit,(x-start)*unit,2*unit);start=-1}
       }
     }
   }else{path(plan.bounds);for(const hole of plan.holes||[])path(hole,true)}
   m.restore();
   const bits=m.getImageData(0,0,W,H).data;
   const road=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&bits[(floor(y)*W+floor(x))*4+3]>95;
   function tile(g,x,y,n){g.drawImage(sheet,floor(rnd()*16)*16,n*16,16,16,x,y,16,16)}
   const ground=canvas(W,H),g=ground.getContext('2d');
   for(let y=0;y<H;y+=16)for(let x=0;x<W;x+=16){
     const wet=water;
     const turf=inside?8:wet?5:industrial?8:snow?3:forest?1:0;
     tile(c,x,y,turf);tile(g,x,y,inside||water?9:industrial?11:field||forest?2:7)
   }
   // Give the ground a larger pattern than the individual stamps.
   // Draw in survey pixels on the cached layer, before masking the paths.
   let grain=seed^0x732ab9;
   const roll=n=>floor(((grain=(imul(grain,1664525)+1013904223)>>>0)/4294967296)*n);
   const slab=industrial&&!inside&&!water,deck=inside||water;
   const wild=!deck&&!slab&&(field||forest),arena=id.startsWith('arena-');
   const stone=slab?(dark?['#3d3451','#766883','#82778b','#8c8292','#b8abb0']:['#433854','#837887','#928691','#a19699','#d2c1ae']):
     snow?['#617497','#a0b1c7','#b9cbd5','#c7dce1','#e2f5f5']:['#75494a','#ae7559','#bf8863','#ce956a','#f4c48b'];
   const fill=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};
   if(deck){
     const boards=inside?['#783f37','#854034','#914535','#994e39','#a75b3d']:['#85503c','#985139','#a05b3d','#a76041','#ae6949'];
     fill(0,0,W,H,'#442437');
     for(let y=0;y<H;y+=7)for(let x=-roll(29);x<W;){
       const n=24+roll(26);
       fill(x,y,n-1,6,boards[roll(5)]);fill(x+1,y,n-3,1,'#f4ae6691');
       fill(x,y+5,n-1,1,'#53253b58');
       for(let j=0;j<5;j++)fill(x+1+roll(n-14),y+1+roll(4),2+roll(10),1,j%2?'#f7b56938':'#421e342f');
       if(!roll(4)){
         const a=x+9+roll(n-18);
         fill(a-2,y+2,7,2,'#6c3437a6');fill(a,y+2,3,1,'#462337');fill(a-1,y+4,5,1,'#f0a55d85')
       }
       for(const u of [x+2,x+n-4]){fill(u,y+2,1,2,'#4f2932');fill(u,y+2,1,1,'#e3a460')}
       x+=n
     }
   }else if(!wild){
     fill(0,0,W,H,stone[0]);
     for(let y=0;y<H;){
       const height=slab?12:7+roll(4);
       for(let x=-roll(16);x<W;){
         const width=slab?22:10+roll(11),a=width-1,b=height-1;
         fill(x,y,a,b,stone[1+roll(3)]);
         fill(x+1,y,a-2,1,stone[4]);fill(x,y+1,1,b-2,'#ffe6af50');
         fill(x,y+b-1,a,1,'#39203955');fill(x+a-1,y,1,b,'#31244144');
         for(let j=0;j<5;j++)fill(x+1+roll(a-4),y+1+roll(b-2),1+roll(3),1,j%2?'#fff1bf26':'#37213a23');
         if(slab){
           fill(x+2,y+2,a-4,1,'#43345150');fill(x+2,y+b-3,a-4,1,'#ffe8c030');
           for(const u of [x+2,x+a-3])for(const v of [y+2,y+b-3]){
             fill(u,v,1,2,'#41354f');fill(u,v,1,1,'#dfbb88')
           }
           if(!roll(14))for(let j=0;j<6;j++){
             fill(x+5+j*2,y+3,1,5,'#30294199');fill(x+5+j*2,y+8,1,1,'#ffe49e')
           }
         }else if(!roll(5)){
           const u=x+3+roll(a-7);
           for(let j=0;j<4;j++)fill(u+floor(j/2),y+j,1,1,'#5a344286')
         }
         x+=width
       }
       y+=height
     }
   }
   // Pool shade against banks and walls. Occasional broken paving,
   // leaf litter and mineral flecks cluster at the walkable boundary.
   for(let y=1;y<H;y++)for(let x=1;x<W;x++){
     if(!road(x,y))continue;
     if(!road(x,y-1))fill(x,y,1,1,'#ffe2a3');
     else if(!road(x,y-4)||!road(x-3,y))fill(x,y,1,1,'#28142d51');
     else if(!road(x,y-9)||!road(x-7,y)||!road(x+5,y))fill(x,y,1,1,'#2316342e');
     else if(!road(x,y+2))fill(x,y,1,1,'#ffd89084');
     if(wild&&(!road(x,y-7)||!road(x,y+6)||!road(x-6,y)||!road(x+6,y))&&!roll(13)){
       fill(x,y,4,2,dark?'#995443':'#858333');fill(x+1,y-1,2,2,dark?'#ed9556':'#b8bb56');
       fill(x-1,y-2,1,2,'#fce185')
     }
   }
   if(water){
     for(let y=0;y<H;y++)for(let x=0;x<W;x++){
       if(road(x,y))continue;
       const reach=13+R(3*Math.sin(x*.28)+2*Math.sin(y*.19));
       if(road(x+reach,y)||road(x-reach,y)||road(x,y+reach)||road(x,y-reach)){
         box(x,y,1,1,dark?'#52558a':'#2784a5');
         if(!road(x,y+3)&&rnd()<.025)box(x,y,4,1,dark?'#9a94c5':'#5fc5d2')
       }
     }
   }
   g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0);
   function lip(offset,color){
     m.globalCompositeOperation='source-in';m.fillStyle=color;m.fillRect(0,0,W,H);
     c.drawImage(mask,0,offset);c.drawImage(mask,-1,offset);c.drawImage(mask,1,offset)
   }
   lip(10,'#211831');lip(8,water?'#42273c':'#553947');lip(5,'#976049');lip(3,'#492c3e');lip(1,'#e19655');lip(-1,'#ffe2a0');
   c.drawImage(ground,0,0);
   for(let y=1;y<H;y++)for(let x=1;x<W;x++){
     if(road(x,y))continue;
     if(road(x,y-1)&&x%8===0){box(x,y,2,7,'#432339');box(x,y,1,5,'#c98553');box(x,y,2,1,'#ffcf78')}
     if(road(x,y+1)&&inside){box(x,y-31,1,32,'#482436');box(x,y-30,1,28,x%9===0?'#5b3043':'#8c4a40');box(x,y-28,1,1,'#d27c4d');box(x,y-4,1,2,'#bc6a46')}
   }
   // Background masonry, with the lit side consistently on the left.
   const ember=industrial&&!/archive|vault|measure|well|abbey|library|minutes/i.test(zone);
   const brass=ember?'#ebb16c':'#b49a8a',glass=ember?'#ffad4f':inside?'#ffe695':'#6ac3cb';
   function halo(x,y,r,col){
     const shine=c.createRadialGradient(x,y,0,x,y,r);
     shine.addColorStop(0,col+'75');shine.addColorStop(1,col+'00');box(x-r,y-r,r*2,r*2,shine)
   }
   function arcade(x,y){
     // Recessed clerestory, stepped brick arch and traceries.
     for(let i=-19;i<=19;i++){
       const r=abs(i),u=floor(Math.sqrt(361-i*i)),h=u+24;
       box(x+i,y-h,1,h,r>16?'#20182f':r>13?'#95655a':'#392b4c');
       box(x+i,y-h+2,1,2,brass);
       if(r<12)box(x+i,y-h+10,1,h-13,'#171831')
     }
     for(let j=-1;j<=1;j++){
       const a=x+7*j,b=y-29+abs(j)*5;
       box(a-2,b,5,y-b-5,glass);box(a-1,b-2,3,4,glass);
       box(a-1,b+1,1,y-b-6,'#ffefc5');box(a-2,b+10,5,2,'#504053')
     }
     box(x-20,y-3,41,5,'#160f29');box(x-20,y-3,41,1,brass);box(x-17,y-1,35,1,'#7e4c47');
     for(let i=0;i<13;i++){
       const u=i*Math.PI/12,dx=Math.cos(u),dy=Math.sin(u);
       for(let j=13;j<=19;j++)box(x+dx*j,y-24-dy*j,1,2,'#26182c');
       box(x+dx*18+1,y-24-dy*18,2,1,brass)
     }
     for(let u of [-1,1]){
       box(x+u*17-1,y-23,3,19,'#392137');box(x+u*17-1,y-22,1,17,brass);
       for(let d of [-24,-8]){box(x+u*17-3,y+d,7,3,'#261c34');box(x+u*17-3,y+d,6,1,brass)}
     }
     for(let i=-5;i<=5;i++){const n=5-abs(i);box(x+i,y-32-n,1,2,brass);box(x+i,y-32+n,1,2,brass)}
     box(x-2,y-34,5,5,'#361d32');box(x-1,y-33,3,3,glass);
     halo(x,y-14,32,glass)
   }
   if(!court&&(industrial||inside)){
     for(let y=55;y<H;y+=76)for(let x=57;x<W-20;x+=69){
       if(!clear(x,y+5,24,55))continue;
       arcade(x,y);
       for(let j=-1;j<=1;j++){
         box(x-23,y+6+j*2,46,1,j===0?'#765040':'#251832')
       }
     }
   }
   if(water){
     for(let n=0;n<W*H/330;n++){
       const x=roll(W),y=roll(H);
       if(!clear(x,y+4,15,13))continue;
       for(let j=0;j<4;j++){
         const a=x+roll(9)-4,b=y+j*2;
         box(a,b,4+roll(7),1,j?'#85e4eb63':'#b6e6ff97');
         box(a-3,b+1,4,1,'#06174377')
       }
     }
     for(let x=6;x<W;x+=5)for(let y=1;y<H;y++){
       if(!road(x,y)&&road(x,y+1)){
         box(x,y-1,4,1,'#a1eef3');box(x-2,y-4,3,1,'#53b9ce')
       }
       if(road(x,y-1)&&!road(x,y)){
         for(let j=0;j<9;j++){
           const v=y+11+j*2;
           if(road(x,v))break;
           box(x+roll(5)-2,v,4+roll(4),1,j<4?'#110f3399':'#111b4455')
         }
       }
     }
   }
   if(!inside&&!industrial&&!water){
     // Small clumps, rather than an even grid of single flowers.
     for(let n=0;n<W*H/215;n++){
       const x=roll(W),y=roll(H);
       if(road(x,y))continue;
       const tint=snow?'#e6f6ff':dark?'#ffb771':['#ffe083','#ffe7c5','#e9aad1'][roll(3)];
       for(let i=0;i<4;i++){
         const a=x+roll(14),b=y+roll(9);
         if(road(a,b))continue;
         box(a,b,4,1,'#23264450');box(a+1,b-3,1,3,snow?'#6f849e':dark?'#81474a':'#36603b');
         box(a,b-4,2,2,tint);box(a+2,b-2,2,1,snow?'#9faabd':'#d2bf5c')
       }
     }
   }
   if(arena&&!industrial&&!inside){
     // Layer the distant ridge, near shore and skyline behind the combat line.
     const sky=c.createLinearGradient(0,0,0,62);
     sky.addColorStop(0,dark?'#302347':snow?'#496492':'#30618c');
     sky.addColorStop(1,dark?'#f18468':snow?'#ffe9dc':'#ffdf99');
     box(0,0,W,59,sky);
     for(let j=0;j<34;j++)box(roll(W),roll(37),15+roll(34),1+roll(2),'#fff4ce40');
     for(let n=0;n<3;n++){
       let drift=0;
       for(let x=0;x<W;x++){
         drift=max(-4,min(4,drift+roll(3)-1));
         const y=R(26+11*n+drift+6*Math.sin(x*.052+n)+7*Math.sin(x*.021+n*3));
         const col=(dark?['#985373','#663c61','#362c53']:['#948baa','#58668a','#314964'])[n];
         box(x,y,1,60-y,col);
         if(n===2&&x%6===0){
           if(forest||snow){
             for(let j=0;j<10;j++)box(x-floor(j/3),y-9+j,1+2*floor(j/3),1,col)
           }else{
             const h=roll(18)+4;
             box(x,y-h,8,h+6,col);box(x+1,y-h-2,4,3,col);
             if(h>15)box(x+3,y-h-7,1,7,col);
             if(roll(3))box(x+2,y-h+3,2,3,'#ffcd8d')
           }
         }
       }
     }
     if(water)for(let n=0;n<110;n++)box(roll(W),60+roll(11),roll(9)+2,1,'#ffd48c8c')
   }
   // Shoreward half of a district. The same city stamp and mooring vector
   // are used by the world survey. Paint only outside the collision mask.
   if(portChapter){
     const port=TideWorld.region(portChapter,id);
     const toward=port.dock?Math.sign(port.dock[0]-port.x):port.id==='city'?-1:0;
     const flood=['saltmead','siding','lock','wreck','path9','path12','path14'].includes(id);
     const rail=id==='siding'||id==='platform'||id==='path12';
     const ferry=id==='bellwalk'||id==='path15';
     const winter=id==='platform';
     const side=toward<0?-1:1;
     const coast=canvas(W,H),a=coast.getContext('2d');a.imageSmoothingEnabled=false;
     const block=(x,y,w,h,col)=>{a.fillStyle=col;a.fillRect(R(x),R(y),w,h)};
     const stamp=(key,x,y,n)=>a.drawImage(mark(key.startsWith("local-hall")||key.startsWith("local-tree")?key+"-"+(Math.floor(x/17)%4):key),R(x-n/2),R(y-n*.94),n,n);
     const dockTint=dark?'#665067':'#957158',rim=dark?'#d2906d':'#f7cd88';
     // Trace the high-water line along the actual outline of this room.
     const north=new Int32Array(W);
     for(let x=0;x<W;x++){
       let y=0;while(y<H&&!road(x,y))y++;
       north[x]=y
     }
     const limit=field?R(H*.16):min(R(H*.42),max(56,Math.min(...north)));
     const quay=x=>{
       const t=(side>0?x:W-x)/W,step=R(x/18);
       const curve=R(4*Math.sin(step*.64)+2*Math.sin(step*.27));
       const shelf=limit-(flood?42:ferry?48:17);
       return max(14,min(north[x]-7,R(shelf+curve+(toward?(t<.16?26:t>.74?-14:0):0))))
     };
     const roofTone=({bay:'blue',rill:'teal',quay:'copper',pilgrim:'violet',lane:'snow',city:'red',ferry:'slate',line:'copper'})[port.id]||'blue';
     // A layered skyline replaces the flat strip above the embankment.
     const dusk=winter?['#646ea0','#bdaacd','#e6c6ad','#807e9f','#48496d']:dark?
       ['#252547','#855576','#e99266','#734868','#413450']:
       ['#295789','#74b8bf','#ffdb9a','#678495','#355568'];
     const sky=a.createLinearGradient(0,0,0,max(30,limit-28));
     sky.addColorStop(0,dusk[0]);sky.addColorStop(.62,dusk[1]);sky.addColorStop(1,dusk[2]);
     block(0,0,W,limit,sky);
     for(let j=0;j<26;j++)block(roll(W),roll(max(10,limit-35)),roll(33)+8,1+roll(2),'#ffe6ca55');
     for(let layer=0;layer<2;layer++){
       let r=0;
       for(let x=0;x<W;x++){
         r=max(-3,min(3,r+roll(3)-1));
         const u=R(.26*limit+layer*14+10*Math.sin(x*.025+layer*4)+6*Math.sin(x*.052)+r);
         block(x,u,1,max(1,limit-u),dusk[3+layer]);
         if(!layer&&winter&&u<limit*.23)block(x,u,1,5,'#dee3ee')
       }
     }
     for(let x=0;x<W;x++){
       const y=quay(x);
       a.clearRect(x,y,1,H-y);
       block(x,max(0,y-33),1,33,dark?'#574054':'#77755b');
       block(x,y-14,1,15,'#271d36');block(x,y-13,1,9,dockTint);
       block(x,y-15,1,2,rim);block(x,y-10,1,1,'#533847');
       block(x,y-5,1,2,'#493044');block(x,y,1,2,'#91bad4');
       if(x%12===0){block(x,y-17,3,17,'#312138');block(x,y-17,2,12,'#aa7050');block(x,y-17,3,2,rim)}
       if(x%8===0)for(let j=0;j<4;j++)block(x+j%2,y+3+j*2,6-j,1,j%2?'#8bbac85c':'#3b273f98')
     }
     // Rows of waterfront buildings. The farther street is cooler and
     // smaller. Clear a gap for the local landmark and keep windows lit.
     const landmark=R(W*(ferry?.82:toward<0?.72:toward>0?.28:.5));
     for(let x=0;x<W;x+=22)stamp('local-'+(roll(4)?'hall-slate':'fir-green'),x,quay(x)-32-roll(7),33+roll(12));
     block(0,0,W,max(1,limit-48),'#2b294859');
     for(let x=12;x<W;x+=42){
       const y=quay(x)-17;
       if(abs(x-landmark)<52)continue;
       if(ferry||flood){
         const key=x%5===0?'local-spire-slate':'local-hall-'+(x%3?'slate':roofTone);
         stamp(key,x,y,52);
       }else stamp(x%4?'local-hall-'+roofTone:winter?'local-fir-snow':'local-tree-green',x,y,55)
     }
     const markId=ferry?'archive':port.id;
     stamp(markId,landmark,quay(landmark)-11,min(83,max(26,quay(landmark)-12)));
     if(rail){
       const y=limit-34;
       for(let x=0;x<W;x+=7)block(x,y-3,4,16,'#533341');
       for(const v of [y,y+9]){block(0,v,W,3,'#271f33');block(0,v,W,1,'#cab29a')}
     }
     if(flood||ferry){
       for(let x=26;x<W;x+=88){
         const y=quay(x)+7;
         if(north[x]<y+17)continue;
         block(x,y-14,6,18,'#322237');block(x+1,y-13,2,14,'#b0765b');
         block(x,y-15,6,2,rim);block(x-4,y+4,13,1,'#8bc6d0');
         if(flood&&x%3===0){
           for(let j=0;j<14;j++){block(x-j,y+j,2*j+1,1,j%3?'#7f4850':'#b36450');block(x-j,y+j,j,1,j%3?'#ad6c50':'#d39e74')}
           block(x-17,y+14,34,1,'#9bced4');block(x-9,y+17,15,1,'#6681a9')
         }
       }
     }
     // A fixed line of fenders ties the apron to shore. Put the launch
     // on the seaward flank. No decorative craft on the playable surface.
     if(!field){
       const tie=R(W*(id==="dock"?.35:toward<0?.77:.22));
       const spanY=min(north[tie],north[tie+22]);
       if(spanY<H*.65)for(let j=quay(tie)-4;j<spanY-7;j++){
         block(tie,j,23,1,['#281b36','#ad7852','#836047','#735044'][j&3])
       }
       for(const x of [tie,tie+22]){
         const end=north[x];
         if(end>H*.65)continue;
         for(let j=quay(x)-4;j<end;j++){
           block(x,j,4,1,'#221931');block(x+1,j,2,1,j%7?'#a26a45':rim)
         }
       }
       if(spanY<H*.65){
         block(tie-1,spanY-9,27,5,'#22182f');block(tie,spanY-8,25,1,rim);
         for(let j=0;j<4;j++)block(tie+j*6,spanY-7,3,2,'#dc995c')
       }
       const west=ferry||toward<0,baseX=west?8:W-9;
       let edge=baseX,y=R(H*.63);
       while(edge>0&&edge<W-1&&!road(edge,y))edge+=west?1:-1;
       if(!winter&&abs(edge-baseX)>41&&abs(edge-baseX)<W*.35){
         stamp('local-skiff-'+roofTone,edge+(west?-24:24),y+14,54)
       }
     }
     a.globalCompositeOperation='destination-out';a.drawImage(mask,0,0);
     c.drawImage(coast,0,0);
     // Recessed rails, mooring plates and an old compass in the timber.
     if(winter){
       for(let x=0;x<W;x++){
         let v=H-1;while(v>0&&!road(x,v))v--;
         if(!v)v=R(H*.8);
         if(v>=H-11)continue;
         box(x,v+11,1,H,'#667293');box(x,v+13,1,H,'#b1c3d8');
         box(x,v+15+R(4*Math.sin(x*.08)),1,H,'#d2dfea');
         if(x%8===0)box(x,v+17+roll(13),4,1,'#e7f4ff')
       }
       for(let x=10;x<W-10;x+=21){
         if(road(x,H-23)||road(x,H-55))continue;
         const size=32+roll(19);
         c.drawImage(mark('local-fir-snow'),x-size/2,H-size+roll(12),size,size)
       }
     }
     if(!field){
       const deckArt=canvas(W,H),b=deckArt.getContext('2d');
       const plank=(x,y,w,h,k)=>{b.fillStyle=k;b.fillRect(R(x),R(y),w,h)};
       // These are inlays in the walkable mask, visible in the atlas too.
       // The hub coordinates are native art pixels, so the pavement stays
       // registered with the same stops even at a different survey density.
       const orison=id==='canal',sound=id==='pilgrim',bay=id==='beacon';
       const ink='#30233e',copper='#b07a56',gold='#f6cd82',ivory='#ffedbd';
       function enamel(cx,cy,r,floral){
         const colors=floral?['#382f54','#965165','#df8259','#ffbd6b']:['#203457','#235274','#337991','#69b6b8'];
         for(let v=-r;v<=r;v++)for(let u=-r;u<=r;u++){
           const d=Math.hypot(u,v),a=Math.atan2(v,u);
           if(d>r)continue;
           const edge=r-d,fan=Math.cos(a*(floral?6:8)),petal=(d/r-.40)**2*9;
           let color=edge<1?ink:edge<2?gold:edge<4?colors[0]:edge<6?Math.floor((a+Math.PI)*9)%2?copper:ivory:colors[0];
           if(edge>=7){
             if(floral)color=d<4?gold:petal<fan-.02?colors[3]:petal<fan+.18?colors[2]:petal<fan+.45?colors[1]:colors[0];
             else color=abs(v+4)<abs(u)*.23?gold:colors[1+((R(v*.48+Math.sin(u*.6))+18)%3)]
           }
           plank(cx+u,cy+v,1,1,color)
         }
         if(!floral){
           for(let j=0;j<14;j++){
             const w=2+R(j*.17);
             plank(cx-w-1,cy-2+j,w*2+3,1,ink);plank(cx-w,cy-2+j,w*2+1,1,j%8<4?ivory:'#df5b43')
           }
           plank(cx-6,cy+11,13,2,gold);plank(cx-5,cy-10,11,9,ink);plank(cx-3,cy-8,7,6,gold);plank(cx-1,cy-8,3,5,ivory);
           for(let j=0;j<=4;j++)plank(cx-j,cy-14+j,j*2+1,1,'#df5b43')
         }
       }
       if(orison){
         // Blue limestone, brass drainage channels and the citrus mosaics of Orange Court.
         plank(0,0,W,H,'#393048');
         for(let v=0;v<H;v+=11)for(let u=(v%2?-10:0);u<W;u+=21){
           plank(u,v,20,10,['#716680','#82778c','#756f88','#6f6b89'][roll(4)]);
           plank(u,v,19,1,'#b3a79f');plank(u,v+1,1,8,'#a4979a');plank(u+1,v+9,19,1,'#554764');
           plank(u+3+roll(7),v+2+roll(6),3+roll(5),1,'#efcfaa40')
         }
         for(let v of [R(551/unit),R(704/unit)]){
           plank(0,v-3,W,7,ink);plank(0,v-2,W,5,copper);plank(0,v-1,W,3,'#583952');
           for(let u=0;u<W;u+=6)plank(u,v-1,2,3,gold)
         }
         for(const [u,v,r] of [[842,628,37],[409,628,23],[1302,612,19]])enamel(R(u/unit),R(v/unit),r,true)
       }else if(sound){
         // The pair of running rails splits toward the ferry on the eastern apron.
         const y=R(556/unit);
         plank(0,0,W,H,'#48253838');
         for(let v of [y-28,y+33]){
           plank(0,v,W,6,ink);plank(0,v+1,W,4,copper);
           for(let x=0;x<W;x+=14)plank(x,v+1,10,3,gold)
         }
         const railbed=(start,offset)=>{
           for(let x=start;x<W;x++){
             const cy=y+offset(x);
             plank(x,cy-20,1,41,'#281c30ac');
             if(x%10<6)plank(x,cy-17,1,35,['#221833','#d69664','#975347','#75434b','#73403e','#241933'][x%10])
           }
         };
         const line=(start,offset)=>{
           for(let x=start;x<W;x++)for(let sign of [-1,1]){
             const v=y+offset(x)+sign*10;
             plank(x,v-3,1,7,ink);plank(x,v-2,1,4,'#69566a');plank(x,v-2,1,1,'#efdbab');plank(x,v-1,1,1,'#afabb0');
             if(x%10===2){plank(x-1,v-4,3,2,copper);plank(x,v-4,1,1,gold);plank(x-1,v+2,3,2,copper)}
           }
         };
         const split=R(965/unit),slope=x=>R((x-split)*.39),level=()=>0;
         railbed(0,level);railbed(split,slope);line(0,level);line(split,slope);
         // Inlaid traction strips mark the old passenger crossings.
         for(const u of [184,768,1257])for(let j=0;j<8;j++){
           const x=R(u/unit)+j*6;
           for(const v of [y-8,y+14]){plank(x,v,5,13,'#32263d');plank(x,v,4,12,'#9b6853');plank(x,v,1,12,'#d7955d')}
         }
       }else if(bay){
         // Weathered blue boards, scalloped tide stripes, and the keepers' seal.
         plank(0,0,W,H,'#24577d55');
         for(let u=0;u<W;u++){
           const v=R((488-.062*(u*unit-360))/unit);
           plank(u,v-5,1,11,ink);plank(u,v-4,1,9,'#268891');
           plank(u,v-3,1,1,'#9ad6ca');plank(u,v+3,1,1,'#9ad6ca');
           plank(u,v+R(1.8*Math.sin(u*.45)),1,2,ivory)
         }
         for(let v=164;v<H;v++)for(let d of [-1,1]){
           const u=R((792+49*d)/unit);
           plank(u,v,4,1,ink);plank(u+1,v,2,1,v%6?'#72b6af':gold)
         }
         enamel(R(785/unit),R(492/unit),31,false);enamel(R(531/unit),R(472/unit),19,false)
       }
       const ox=R(W*.5),oy=R(H*.62);
       for(let x=0;x<W;x++)for(let y=0;y<H;y++){
         if(!road(x,y))continue;
         if(!road(x-5,y)||!road(x+5,y))plank(x,y,1,1,'#3a1b326e');
         if(road(x,y-8)&&!road(x,y-9)||road(x,y+7)&&!road(x,y+8))plank(x,y,1,1,'#ffe29e97')
       }
       if(rail){
         for(let i=0;i<2;i++){
           const v=R(H*(id==='platform'?.455:.865))+i*12;
           plank(0,v-1,W,6,'#27172aa1');plank(0,v,W,3,'#6b5b61');plank(0,v,W,1,'#e3c69a');
           for(let x=0;x<W;x+=12){plank(x,v-2,3,7,'#593841');plank(x+1,v,1,3,'#dcbd81')}
         }
       }else if(!bay&&!sound&&!orison&&port.dock&&road(ox,oy)&&!flood){
         b.save();b.globalAlpha=.48;
         for(let y=-32;y<=32;y++)for(let x=-32;x<=32;x++){
           const r=Math.hypot(x,y);
           if(abs(r-30)<.7||abs(r-26)<.7)plank(ox+x,oy+y,1,1,'#ffe191');
           if(abs(r-28)<1.2)plank(ox+x,oy+y,1,1,'#461d35')
         }
         for(let n=0;n<8;n++){
           const a=n*Math.PI/4,span=n%2?17:28;
           for(let j=0;j<span;j++)for(let k=-4+j*4/span;k<4-j*4/span;k++)
             plank(ox+j*Math.cos(a)-k*Math.sin(a),oy+j*Math.sin(a)+k*Math.cos(a),1,1,k<0?'#ffe191':'#411934')
         }
         b.restore()
       }
       b.globalCompositeOperation='destination-in';b.drawImage(mask,0,0);c.drawImage(deckArt,0,0);
     }
     // Tie the framing to the deck rather than scattering crates in the sea.
     if(!field)for(let x=18;x<W-12;x+=34){
       const y=north[x];
       if(y>H*.62||y<26||abs(north[x-8]-y)>6||abs(north[x+8]-y)>6)continue;
       box(x-2,y-7,6,10,'#251a33');box(x-1,y-6,3,8,'#ae6642');box(x-2,y-7,6,2,'#edb56b')
     }
   }
   const propList=[],wheat=[];
   function prop(x,y,kind,size,tone=roof){propList.push({x:R(x),y:R(y),kind,size:R(size),tone})}
   // Bolt the walkway to its shoreline. Work in stamp pixels and use the
   // collision mask so the trim never suggests a second walkable route.
   if(!inside&&(water||industrial)){
     const rim=water?'#f0b164':'#daa060',rail=water?'#6f3840':'#41314c';
     for(let y=9;y<H-4;y+=17)for(let x=6;x<W-6;x+=19){
       if(!road(x,y)||!road(x+4,y))continue;
       const a=(x*127+y*79)%31;
       box(x,y,2,2,'#1d112768');box(x,y,1,1,rim);
       if(a<10)box(x+3,y+2,a+1,1,'#1b153059')
     }
     for(let x=14;x<W-6;x+=27){
       for(let y=14;y<H-5;y++){
         if(!road(x,y-2)||road(x,y))continue;
         box(x-3,y-3,7,10,'#201730');box(x-2,y-4,5,8,rail);box(x-2,y-5,5,3,rim);
         box(x-1,y-5,3,1,'#ffe8b2');box(x-3,y,7,1,rim);
         if(water)for(let j=0;j<4;j++)if(!road(x,y+10+j*3))box(x-2+j%2,y+10+j*3,5-j,1,'#dd9c686b')
       }
     }
   }
   if(id==='bellwalk'){
     // Brass tracks and a worn blue carpet run from the ramp to the bell.
     for(let y=R(460/unit);y<934/unit;y++){
       const x=R((y*unit>640?835:835-(640-y*unit)*.8)/unit);
       for(let j=-24;j<=24;j++){
         if(!road(x+j,y))continue;
         const edge=abs(j);
         box(x+j,y,1,1,edge===24?'#2a1830':edge===23?'#ffce7f':edge>=20?'#874332':edge===17?'#d89b58':(j+y)%6?'#29415c':'#38526c')
       }
       if(y%24===0)for(let j=-6;j<=6;j++)for(const d of [-1,1])box(x+j,y+d*(6-abs(j)),1,1,'#efb963')
     }
     for(const [a,b] of [[487,783],[1100,833]]){
       let u=R(a/unit),v=R(b/unit);
       while(v<H-1&&road(u,v-12))v++;
       prop(u,v+4,'skiff',82,'blue')
     }
   }
   function clear(x,y,r,hgt){
     for(let i=-r;i<=r;i+=3)for(let j=0;j<hgt;j+=3)if(road(x+i,y-j))return false;
     return true
   }
   const reserved=[];
   // Road district, in native survey pixels. Keep all ten authored stops.
   if(id==='district'){
     const bend=y=>R(438+11*Math.sin((y-185)*.036)+Math.max(0,y-198)*.6);
     const edge=(x,y)=>x<102+R(23*Math.sin(y*.031)+.11*(y-144))||abs(x-bend(y))<20;
     const stream=canvas(W,H),sc=stream.getContext('2d');
     for(let y=0;y<H;y+=16)for(let x=0;x<W;x+=16)sc.drawImage(sheet,roll(16)*16,80,16,16,x,y,16,16);
     const sw=sc.getImageData(0,0,W,H),background=c.getImageData(0,0,W,H);
     const dest=new Uint32Array(background.data.buffer),src=new Uint32Array(sw.data.buffer);
     for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(edge(x,y)&&!road(x,y)&&!road(x,y-8))dest[x+y*W]=src[x+y*W];
     c.putImageData(background,0,0);
     for(let y=0;y<H;y++)for(let x=0;x<W;x++){
       if(!edge(x,y)||road(x,y)||road(x,y-8))continue;
       for(const s of [-1,1]){
         if(edge(x+s,y))continue;
         for(let j=0;j<8;j++)if(!road(x-s*j,y))box(x-s*j,y,1,1,['#45334b','#8f674d','#e3ba81','#f9e4af','#68c7c6','#4cb1ba','#3592ac','#26759c'][j])
       }
       if(!roll(162))box(x,y,roll(6)+2,1,'#72c2d7')
     }
     function beam(x,y,w){
       box(x,y,w,6,'#402739');box(x+1,y+1,w-2,3,'#9b5e3e');box(x+1,y+1,w-2,1,'#f4bb6e');
       for(let i=x;i<x+w;i+=15){box(i-1,y-4,4,11,'#352037');box(i,y-3,2,8,'#ad7350');box(i,y-4,3,2,'#ffe8ab')}
     }
     // The bell stands above the river crossing.
     for(let x=413;x<455;x+=4){
       box(x,174,4,23,'#523341');box(x,174,3,22,'#b86d44');box(x,174,1,22,'#e8ac69');
       box(x+1,177,1,1,'#3a2538');box(x+1,193,1,1,'#3a2538')
     }
     beam(413,169,44);beam(413,194,44);prop(438,171,'quaybell',38,'gold');reserve(440,163,27);
     // Four roofless houses clustered around a weed-grown lane.
     for(let j=0;j<4;j++){
       const a=340+(j%2)*43,b=91+floor(j/2)*42+(j%2)*4;
       reserve(a+16,b+15,22);
       box(a,b,35,25,'#39323880');box(a+2,b+3,31,19,'#827054');
       for(let i=0;i<44;i++)box(a+3+roll(27),b+4+roll(16),3,2,['#746046','#604944','#959346','#ae965e'][roll(4)]);
       function block(u,v,h){
         box(u+2,v+1,6,3,'#3026406e');box(u,v-h,6,h+2,'#34283a');
         box(u,v-h,5,h+1,'#79584b');box(u,v-h,5,2,'#cfaa79');box(u,v-h,3,1,'#f4d7a4');
         if(!roll(3))box(u,v-h,3,2,'#749744')
       }
       for(let i=0;i<6;i++){
         if(i!==j+1)block(a+6*i,b,2+roll(5));
         if(i!==2&&i!==3)block(a+6*i,b+22,2+roll(3));
         if(i<5){block(a,b+4*i,3+roll(4));block(a+30,b+4*i,2+roll(4))}
       }
       // Each threshold has one shallow front step, with a cracked corner.
       box(a+11,b+22,14,6,'#543d47');box(a+11,b+22,13,4,'#b79a7d');box(a+11,b+22,13,1,'#ffe6b5');
       box(a+20,b+22,1,2,'#695262');box(a+19,b+24,1,2,'#695262');
       if(j===0||j===3){block(a+4,b+6,12);block(a+5,b+5,14);box(a+4,b-10,8,2,'#633e43')}
       for(let i=0;i<14;i++){
         const u=a+roll(35),v=b+24+roll(9);
         box(u,v,4,1,'#48394183');box(u,v-1,2,1,'#4a713a');dotLeaf(u+1,v-2)
       }
     }
     function dotLeaf(x,y){box(x,y,2,1,'#d8d75c')}
     // The pear wall, mine and telegraph follow the upper spur.
     for(let j=0;j<5;j++)prop(181+j*18,131+j%2*11,'pear',32+roll(6),'green');
     for(let j=0;j<16;j++){
       const u=181+j*5,v=150-j%2;
       box(u,v,5,6,'#453544');box(u,v,4,5,'#a17e66');box(u,v,4,2,'#e7bf81');box(u,v,2,1,'#809839')
     }
     reserve(216,136,39);prop(315,119,'wire',43);reserve(315,116,20);
     for(let j=0;j<11;j++){
       const xx=193+j*12;
       prop(xx,32+roll(15),'stone',36+roll(30),'slate');
       if(j%2===0)prop(xx+4,50+roll(9),'fir',29+roll(15),'green')
     }
     for(let i=0;i<48;i++){
       const xx=254+i,yy=59+i*.865+6*Math.sin(i*.065);
       box(xx,yy,1,1,'#211934');box(xx,yy+2,1,1,'#915135')
     }
     prop(256,73,'mill',72,'copper');reserve(256,55,35);
     prop(159,171,'lightTower',72,'blue');reserve(159,151,27);
     prop(53,191,'skiff',65,'blue');prop(112,235,'stone',39,'slate');
     prop(294,166,'arrow',38,'green');reserve(294,167,15);
     // A small postal lodge at the sorting gate, with its own letter slot.
     prop(245,273,'hall',68,'red');prop(273,279,'postbox',30,'red');reserve(247,255,33);prop(315,284,'sorting',74,'red');reserve(315,262,30);
     for(let x=364;x<438;x+=2)for(let y=224;y<262;y+=5){
       if(edge(x,y)||road(x,y+6)||x<371+roll(6)&&y<237||x>428+roll(9)&&y>246)continue;
       const b=y+roll(5);if(roll(9)===0)continue;
       if(x%4===0)wheat.push([x,b]);box(x,b,2,6,'#815235');box(x,b-2,1,7,'#e8a331');box(x,b-3,2,3,roll(3)?'#e5a145':'#ffe290')
     }
     beam(372,263,61);prop(416,265,'rail',34,'gold');reserve(401,244,40)
   }

   function room(x,y,r){return !reserved.some(([a,b,d])=>abs(a-x)<r+d&&abs(b-y)<r+d)}
   function reserve(x,y,r){reserved.push([x,y,r])}
   const stops=Array.isArray(plan.stops)?plan.stops:Object.entries(plan.stops||{}).map(([k,v])=>[k,...v]);
   if(plan.trial&&plan.trail&&plan.tool)for(const k of ['trial','trail','tool']){
     const [x,y,ax,ay]=plan[k];prop(ax/unit,ay/unit+7,k==='trial'?'gear':k==='trail'?'shelf':'lever',52)
   }
   // Use authored stop names in their room context. Repeated keys such as
   // "blue" and "chain" mean different things in different chapters.
   const propsByRoom={
     
     grove:'pool=beacon.gold stone=stone cache=chest treeDoor=gate village=arrow',
     hall:plan.stops&&zone.includes('Names')?'tree=seal.green star=seal.gold flower=seal.red lower=stair rack=shelf bank=arrow':'seal=seal.blue flag=seal.red roll=ledger desk=press pension=postbox.red arch=gate',
     vault:'westLight=beacon eastLight=beacon gate=valve.copper stairs=stair',
     salt:'sea=gauge.blue river=gauge.green arch=gate fossil=shell shore=arrow',
     works3:'drain=valve.blue bait=valve.red gauge=gauge.gold',
     cloister:'sun=sunbell.gold moon=moonbell.slate door=stair path=arrow rug=runner',
     choir:'wind=bellows chain=chain.gold keys=organ',
     dock:'winchLock=capstan chain=chain.red bell=diver old=rail pier=arrow',
     wreck:'blue=valve.blue red=valve.red spool=spool.teal chest=chest up=diver',
     walk:'west=clockface.blue east=clockface.red noon=chime hall=hall view=rail',
     bridge:'ivory=valve.snow jade=valve.green scarlet=valve.red north=gate catwalk=rail',
     engine:'brake=lever.red cut=lever.blue wind=gear',
     cutting:'cabin=ledger lever=lever.red bag=bag lamp=signal.green tunnel=gate nib=fox find=flowers',
     platform:'station=hall practice=quaybell.copper bell=quaybell.gold loft=owl train=train.red parcel=sacks box=postbox.red find=tickets',
     pilgrim:'outfitter=stall office=hall coil=rope crane=crane upperBell=quaybell.gold',
     saltmead:'capstan=capstan lowerBell=quaybell.gold oven=oven survey=survey platform=stair',
     lanterns:'pool=flowers stone=stone cache=basket.gold treeDoor=gate village=arrow',
     crossing:'amber=basket.gold blue=basket.blue families=rail lamps=beacon',
     beacon:'tower=lightTower stores=stall bells=chime dive=stair',
     pressure:'vesper=skip red=valve.red blue=valve.blue cylinder=cylinder rail=gate up=stair',
     siding:'roll=ledger hose=spool.red spur=signal.red ladder=ladder car=train.blue',
     canal:'shop=stall office=hall deliver=postbox.red ferryCopy=board court=gate',
     scales:'weight=weight scale=scales archive=gate canalBack=arrow',
     lock:'board=board bell=quaybell.gold sacks=sacks guide=arrow study=survey',
     threshold:'key=doorway.red tube=horn blue=doorway.blue',
     bellwalk:'stairs=skip bell=quaybell.gold gate=gate ferry=rope shop=stall',
     measure:'west=survey east=ledger circuit=circuit'
   };
   const fixtures=Object.fromEntries((propsByRoom[id]||'').split(' ').map(item=>item.split('=')));
   for(const item of stops){
     const [k,x,y,reach,ax,ay]=Array.isArray(item)?item:[item.id,item.x,item.y,item.reach,item.ax,item.ay];
     if(!Number.isFinite(ax+ay))continue;
     let px=ax/unit,py=ay/unit;
     if(id==="district")continue;
     if(fixtures[k]){
       const [shape,tone=roof]=fixtures[k].split('.');
       if(shape==='skip')continue;
       const span=['gate','hall','spire','lightTower','train','organ','mill','stall'].includes(shape)?84:['owl','fox','flowers','tickets','rope'].includes(shape)?43:62;
       // Walk the anchor back to the reachable edge. Keep the trigger and
       // the actor's coordinates unchanged, and seat the prop on that edge.
       const tx=x/unit,ty=y/unit,dx=px-tx,dy=py-ty;
       let bottom=py+span*.34;
       if(water||!road(px,bottom)){
         let d=1;
         while(d>0&&!road(tx+dx*d,ty+dy*d))d-=.025;
         px=tx+dx*max(0,d);bottom=ty+dy*max(0,d);
         if(!water)bottom-=3;
       }
       px=R(min(W-span*.44,max(span*.44,px)));
       bottom=R(min(H-3,max(span*.88,bottom)));
       if(water){
         // Dock extensions follow the object, with timber legs below the tide.
         const r=R(span*.35);
         for(const u of [px-r+3,px+r-5]){
           box(u,bottom,5,9,'#23182c');box(u+1,bottom,2,8,'#a46142');
           if(!road(u,bottom+10))box(u-2,bottom+9,8,1,'#93d6df')
         }
         box(px-r-1,bottom-5,r*2+2,10,'#281d35');
         for(let j=0;j<3;j++){
           box(px-r,bottom-4+3*j,r*2,2,'#965236');box(px-r,bottom-4+3*j,r*2,1,'#f6b675')
         }
       }
       prop(px,bottom,shape,span,tone);reserve(px,bottom,span*.35);continue
     }
     if(inside&&k==='door'){
       for(let j=0;j<5;j++){box(x/unit-19,y/unit+4+j*3,38,3,'#402338');box(x/unit-18,y/unit+3+j*3,36,2,'#e3af75')}
       continue
     }
     if(/^(exit|out|west|east|south|north|back|return|steps|leave|pip|local|morrow|olin|sable|dad|boy|crew|dog|cat|clerkCoat|bryn|bess)$/i.test(k))continue;
     const kind=inside&&k==='door'?'mat':k==='lighthouse'?'lightTower':k==='bells'?'chime':k==='wheel'?'mill':k==='boots'?'boots':
       /bell|post|lamp/i.test(k)&&inside?'beacon':
       inside?/bed|rest|sleep/i.test(k)?'bed':/book|note|mail|record|letter|roll|shelf/i.test(k)?'shelf':'table':
       /bell|light|clock|tower/i.test(k)?'spire':/door|shop|inn|home|house|office|blue|pantry|kitchen|chandlery|supper|desk/i.test(k)?'hall':
       /gate|lift|arch|pass|enter|tunnel|stairs/i.test(k)?'gate':/mill|wheel|forge|engine|gear|brake|valve/i.test(k)?'gear':
       /boat|ferry|skiff/i.test(k)?'skiff':/stall|cart|store|market|trade|vendor|baker|merchant|kit/i.test(k)?'stall':/find|lamp|post|fire|lantern/i.test(k)?'beacon':'arrow';
     const big=['lightTower','chime','spire','gate','hall','gear'].includes(kind);
     const size=big?min(122,max(88,(y-ay)/unit*1.6)):kind==='beacon'?47:55;
     let bottom=min(y/unit-5,py+size*(big?.52:.21));
     if(ay>=y-6)bottom=py+3;
     if(road(px,bottom)&&abs(px-x/unit)<12)bottom=y/unit-6;
     if(big&&k==='door')bottom=min(bottom,y/unit-15);
     if(!room(px,bottom,6))continue;
     prop(px,bottom,kind,size,k==='blue'?'blue':roof);reserve(px,bottom,size*.33)
   }
   if(plan.desk){const [,x,y]=plan.desk;prop(x/unit,y/unit+12,'ledger',64)}
   // Route decoration works in the same two-pixel grid as the collision
   // survey. The atlas and the game both use this baked plate.
   const fieldArt=field&&window.RouteScenery?.({n:Number(id.slice(4)),field,unit,road,clear,box,halo,prop,reserve,water,roll});
   if(field&&!fieldArt)for(const k of ['start','exit','lever','landing','device']){
     const v=field.nodes[k];if(!v)continue;
     const x=v[0]/unit,y=v[1]/unit;
     if(k==='exit')prop(x,y-5,'gate',65);
     else prop(x+12,y-2,'beacon',40);
     reserve(x,y,18)
   }
   if(!arena&&!forest&&!inside&&!water&&!industrial&&!field&&!plan.edges){
     for(let x=32;x<W-28;x+=65){
       let y=0;while(y<H&&!road(x,y))y++;
       if(y>=H||y<42||!room(x,y,25))continue;
       while(y>40&&!clear(x,y-2,22,32))y-=2;
       prop(x,y,roll(6)?'hall':'spire',74+roll(15),rnd()<.5?roof:'copper');reserve(x,y,27)
     }
   }
   for(let y=23;y<H+16;y+=inside?36:15)for(let x=6;x<W+9;x+=inside?41:18){
     const u=x+R(12*rnd()),v=y+R(9*rnd());if(arena&&v<60&&!industrial&&!inside)continue;
     if(id==='district'&&(u<121+23*Math.sin(v*.031)+.11*(v-144)||Math.abs(u-(438+11*Math.sin((v-185)*.036)+Math.max(0,v-198)*.6))<32))continue;
     if(!room(u,v,16)||!clear(u,v,10,25))continue;
     if(water){
       if(!portChapter&&rnd()<.17){box(u,v,8,1,'#81dae1');box(u-4,v+1,5,1,'#3278a1')}
       if(!portChapter&&rnd()<.01&&clear(u,v,22,42)&&room(u,v,36)){prop(u,v,'skiff',54);reserve(u,v,50)}
     }else if(inside){
       if(road(u,v+24)&&clear(u,v,16,28)){prop(u,v,rnd()<.45?'shelf':'beacon',54);reserve(u,v,28)}
     }else if(industrial){
       if(!field&&rnd()<.018){prop(u,v,'gear',36+R(22*rnd()));reserve(u,v,28)}
       else if(!field&&(v%76>59||v%76<9)){box(u,v,13,5,'#201d36');box(u,v,13,1,'#88614f');box(u+1,v+1,11,1,'#624044')}
     }else if(rnd()<(forest?.89:.63))prop(u,v,id==='path16'&&u%3===0?'pear':rnd()<.63?'tree':'fir',28+rnd()*19,snow?'snow':dark?'copper':rnd()<.17?'gold':'green');
   }
   if(id==='measure'){
     const mid=W/2;
     for(let i=-3;i<=3;i++){
       const x=mid+i*52,y=73+abs(i)*4;
       box(x-20,y-51,40,60,'#20182f');box(x-17,y-47,34,54,'#965240');box(x-15,y-45,30,51,'#301f44');
       for(let a=-1;a<=1;a++){box(x+a*8-3,y-34,6,32,'#ffb052');box(x+a*8-2,y-33,2,29,'#fff4be')}
       prop(x,y-31,'gear',46,'gold')
     }
   }
   if(inside){
     const cloth={sea:'#205677',jute:'#99592e',violet:'#624286',plum:'#823354',star:'#412d72',orrery:'#415a7f'};
     const rugs=plan.layout?.rugs||[['plum',w*.5,h*.62,w*.38,h*.26]];
     c.save();c.beginPath();
     for(let y=0;y<H;y++){
       let a=-1;for(let x=0;x<=W;x++)if(road(x,y)){if(a<0)a=x}else if(a>=0){c.rect(a,y,x-a,1);a=-1}
     }
     c.clip();
     for(const [style,rx,ry,rw,rh] of rugs){
       const a=R((rx-rw*.5)/unit),b=R((ry-rh*.5)/unit),u=R(rw/unit),v=R(rh/unit),tone=cloth[style]||'#842d42';
       for(let j=0;j<u;j+=3){box(a+j,b-2,1,v+5,'#ebc688')}
       for(const [i,color] of ['#2c172c',tone,'#ffe095',tone,tone,tone,'#d89952',tone].entries())box(a+i,b+i,u-i*2,v-i*2,color);
       for(let j=10;j<u-9;j+=9){box(a+j,b+3,3,2,'#ffbf69');box(a+j,b+v-5,3,2,'#ffbf69')}
       for(let j=10;j<v-9;j+=9){box(a+3,b+j,2,3,'#ffbf69');box(a+u-5,b+j,2,3,'#ffbf69')}
       const r=R(min(u,v)*.22);
       for(let j=-r;j<=r;j++)for(const d of [-1,1]){
         box(a+u/2+d*(r-abs(j)),b+v/2+j,2,1,'#e7b47c');
         box(a+u/2+d*(r-abs(j))*.6,b+v/2+j*.6,1,1,'#db9767')
       }
     }
     c.restore();
     for(const [obj,px,py,pw,ph] of plan.layout?.props||[]){
       const kind=/book|cabinet|case|silk|mail|shelf|coat/i.test(obj)?'shelf':/bed|pillow/i.test(obj)?'bed':/orange|plant|pot|flower/i.test(obj)?'tree':/barrel|crate|sack|coal/i.test(obj)?'crate':/clock|globe|machine/i.test(obj)?'gear':'table';
       prop(px/unit,py/unit,kind,min(87,max(31,pw/unit*1.55)),kind==='tree'?'green':roof);reserve(px/unit,py/unit,16)
     }
     for(const [x,y,u,v] of plan.layout?.walls||[]){
       box(x/unit-1,y/unit-8,u/unit+2,v/unit+9,'#241630');
       box(x/unit,y/unit-7,u/unit,v/unit+6,'#723d37');
       box(x/unit,y/unit-6,u/unit,2,'#efae63');box(x/unit,y/unit-2,u/unit,3,'#492435');
       for(let i=0;i<u;i+=36){box((x+i)/unit,y/unit-6,1,v/unit+5,'#3b2033')}
     }
     for(let x=28;x<W-20;x+=80){
       let y=0;while(y<H&&!road(x,y))y++;
       if(y>=H||y<24||!room(x,y,19))continue;
       prop(x,y-2,'beacon',51);reserve(x,y,18)
     }
   }
   if(industrial&&!court){
     for(let x=22;x<W;x+=69){
       for(let y=0;y<H;y+=32){
         if(!clear(x,y+29,6,31)||!room(x,y,10))continue;
         box(x-5,y,11,32,'#29172e');box(x-4,y,9,32,'#92423b');box(x-3,y,3,32,'#f18b50');box(x-2,y,1,32,'#ffe9a6');
         box(x-6,y+2,13,5,'#322137');box(x-5,y+2,11,3,'#d28147');box(x-4,y+2,5,2,'#ffcf7c')
       }
     }
   }
   // Framed woven medallions on indoor carpets.
   if(inside){
     for(const [style,rx,ry,rw,rh] of plan.layout?.rugs||[['plum',w*.5,h*.62,w*.38,h*.26]]){
       const x=R(rx/unit),y=R(ry/unit),a=R(rw/unit/2),b=R(rh/unit/2);
       for(let i=-a+14;i<a-10;i+=10)for(let j=-b+13;j<b-9;j+=10){
         if(abs(i)+abs(j)<b*.61||!clearRug(x+i,y+j))continue;
         box(x+i-1,y+j,3,1,'#edaa765a');box(x+i,y+j-1,1,3,'#ffc77546')
       }
       function clearRug(x,y){return road(x-2,y)&&road(x+2,y)&&road(x,y-2)&&road(x,y+2)}
     }
   }
   for(const {x,y,size,kind} of propList){
     const r=R(size*.33);
     if(kind==='skiff'){
       for(let j=0;j<9;j++){
         const v=y-R(size*.14)+2*j,a=roll(r)-r;
         if(!road(x+a,v))box(x+a,v,r,1,j%3?'#15214777':'#ffd59366')
       }
     }else{
       for(let j=0;j<3;j++)box(x-r+j*3,y-2+j*2,r*2-j*4,2,'#1c112e52')
     }
   }
   // A broad falloff ties small repeating tiles together without changing hitboxes.
   for(let x=roll(90);x<W+100;x+=140+roll(108))for(let y=roll(80);y<H;y+=120+roll(80)){
     const pool=c.createRadialGradient(x,y,0,x,y,102);
     pool.addColorStop(0,water?'#71e5f125':industrial?'#f9984726':'#ffdc8129');
     pool.addColorStop(1,'#ffec9600');box(x-102,y-102,204,204,pool)
   }
   // Make one ink silhouette per cached stamp and project it onto the ground.
   const shadows=new Map();
   const sprite=(kind,tone,x,y)=>{
     const variation=['tree','fir','hall'].includes(kind)?((x*13+y*7)>>>2)%4:0;
     if(kind==='mill'&&(id==='district'||id.startsWith('path')))return mark('local-mill-'+tone+'-turning');return mark('local-'+kind+'-'+tone+(variation?'-'+variation:''))
   };
   for(const {x,y,kind,size,tone} of propList){
     if(kind==='skiff')continue;
     const source=sprite(kind,tone,x,y);
     if(!shadows.has(source)){
       const image=canvas(48,48),brush=image.getContext('2d');
       brush.drawImage(source,0,0);brush.globalCompositeOperation='source-in';
       brush.fillStyle='#160d30';brush.fillRect(0,0,48,48);shadows.set(source,image)
     }
     c.save();c.translate(x,y);c.transform(1,0,-.48,-.23,0,0);
     c.globalAlpha=kind==='tree'||kind==='fir'?.3:.42;
     c.drawImage(shadows.get(source),-size*.5,-size*.94,size,size);c.restore()
   }
   propList.sort((a,b)=>a.y-b.y);
   for(const {x,y,kind,size,tone} of propList){
     const img=sprite(kind,tone,x,y);
     c.drawImage(img,x-R(size/2),y-R(size*45/48),size,size)
   }
   if(inside||industrial){
     const shade=c.createLinearGradient(0,0,0,H);
     shade.addColorStop(0,'#150f38af');shade.addColorStop(.45,'#36153516');shade.addColorStop(1,'#080d363c');box(0,0,W,H,shade);
   }
   for(const {x,y,kind,size} of propList){
     if(!['beacon','lightTower','hall','shelf','chime'].includes(kind))continue;
     const v=y-(kind==='lightTower'?.72:kind==='beacon'?.43:.15)*size,r=size*.73;
     const shine=c.createRadialGradient(x,v,1,x,v,r);
     shine.addColorStop(0,'#ffcf756b');shine.addColorStop(1,'#ff7c1600');box(x-r,v-r,r*2,r*2,shine)
   }
   const map=canvas(w,h),ctx=map.getContext('2d');ctx.imageSmoothingEnabled=false;
   ctx.drawImage(out,0,0,W*unit,H*unit);
   const ripples=[];
   if(water&&!inside&&!arena){
     const rgb=c.getImageData(0,0,W,H).data;
     for(let y=80;y<H-4;y+=8)for(let x=(y*17)%29;x<W-14;x+=33){
       const i=(y*W+x)*4;
       if(!road(x,y)&&!road(x+11,y)&&rgb[i+2]>rgb[i]+17&&rgb[i+1]>rgb[i]+9)ripples.push([x,y,3+x%7])
     }
   }
   map.breeze={fieldArt,wheat,unit,water,industrial,inside,dark,ripples,props:propList.map(q=>({...q,img:sprite(q.kind,q.tone,q.x,q.y)}))};
   Object.defineProperty(map,'surveyArt',{value:plan.art||id});cache.set(key,map);if(cache.size>5)cache.delete(cache.keys().next().value);
   return map
 }
 return {build,cache,chart:art=>Array.from(cache.values()).reverse().find(c=>c.surveyArt===art)}
})();

// A town keeps the same identity when its chapter and weather change.
window.Wayside=(()=>{
 'use strict';
 const {sin,cos,round:R,hypot,min,max}=Math;
 const towns={
 bay:['Net loft','#45cfc9','Nettie','I used to mend the nets here. See that blue thread? My sister tied the last knot.','a drying rack'],
 works:['Kiln walk','#ff9452','Ash','We built a little stove from a broken bucket. Now everybody brings a pot.','a communal oven'],
 wood:['Cap trail','#a6db79','Sedge','The white caps grew in a ring where I dropped them. I count them with my sister.','a mushroom bed'],
 lane:['Ribbon walk','#fa6471','Ada','My grandson can see the red cloth all the way from school.','a washing line'],
 rill:['Orange yard','#ffb548','Tom','Those sour oranges finally did someone a good turn. Try the marmalade.','a fruit stall'],
 abbey:['Ink stairs','#a6a7ff','Rue','My daughter printed her hand on the new sign. It points left, of course.','a printing bench'],
 pilgrim:['Whistle path','#f9ce56','Gil','My girl painted the trains in different colors. I can take the right one now.','a station shelter'],
 quay:['Kite walk','#fc8aaa','Kitty','Auntie untied my ribbon and put it on the tail. That kite flies straight now.','a kite stand'],
 sky:['Mirror ledge','#83eaff','Tern','The little mirror catches the first sun. My husband flashes it twice for breakfast.','a signal mirror'],
 city:['Paper cut','#7ca5ff','Elin','Both my fathers are learning to swim. We start at the shallow end.','a swimming jetty']
 };
 // Search only the walkable component of the main doorway. Keep the old
 // interaction radii clear, even on the narrow snow and terrace layouts.
 function trail(plan,open){
   const stops=Object.values(plan.stops),[x,y]=plan.stops.door;
   const q=[{x,y}],seen=new Set([x+','+y]);let best=null,score=0;
   for(let i=0;i<q.length;i++){
     const u=q[i],d=min(...stops.map(([a,b,r])=>hypot(a-u.x,b-u.y)-r));
     if(d>score){score=d;best=u}
     for(const [a,b] of [[16,0],[-16,0],[0,16],[0,-16]]){
       const x=u.x+a,y=u.y+b,k=x+','+y;
       if(x<10||y<24||x>=plan.width-10||y>=plan.height-8||seen.has(k)||!open(x,y)||!open(x-a/2,y-b/2))continue;
       seen.add(k);q.push({x,y,via:u})
     }
   }
   return score>40?best:null
 }
 function street(c,s,t,h,api){
   const id=s.route.id,data=towns[id],p=s.trail;
   if(!data||!p)return;
   const [,color]=data,done=api.flag('lanes_'+id+'_route'),fixed=api.flag('lanes_'+id+'_fixed');
   const {x,y}=p;c.save();
   const b=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(R(x),R(y),w,h)};
   let j=0;
   for(let u=p;u&&j<6;u=u.via,j++){
     if(j%2===0)continue;
     c.globalAlpha=done?.7:.3+.21*sin(t*2-j);
     b(u.x-3,u.y-2,6,3,'#352138');b(u.x-2,u.y-4,4,3,color)
   }
   c.globalAlpha=1;c.translate(x,y-9);
   if(!done){
     b(-7,-4,14,7,'#392339');b(-5,-5,10,6,'#ffe39e');b(-1,-4,3,4,'#ba443a');
     const r=2+R(2*sin(4*t));b(7-r,-10,r*2+1,1,'#fff9c6');b(7,-10-r,1,r*2+1,'#fff9c6')
   }else{
     b(-22,5,44,5,'#140e245c');b(-4,-40,7,47,'#41223b');b(-2,-38,2,44,'#efa855');
     b(1,-38,21,13,'#41223b');b(2,-37,17,10,color);b(7,-34,8,4,'#fff6c4');
     if(fixed){
       // The waybill names the fixture. Keep its footprint beside the post.
       c.translate(x> s.plan.width/2?-34:34,0);c.scale(2,2);
       const ink='#281a38',wood='#a25231',rim='#ffca70',white='#fff4c5';
       function bar(x,y,w,h){
         b(x-1,y-1,w+2,h+2,ink);b(x,y,w,h,wood);b(x,y,w,1,rim)
       }
       b(-15,1,30,3,'#16132b66');
       if(id==='works'){
         for(let i=0;i<12;i++){
           const r=R(Math.sqrt(144-i*i));
           b(-r-1,-i,2*r+2,1,ink);b(1-r,-i+1,2*r-2,1,i%3===0?'#873437':'#e0884d')
         }
         b(-5,-6,10,8,ink);b(-3,-8,6,8,ink);bar(4,-18,3,9);
         for(let i=-3;i<=3;i++)b(i,-2-R(2*sin(t*5+i)),1,4,i%2?rim:'#ff532f')
       }else if(id==='wood'){
         for(let j=-1;j<=1;j++){
           c.save();c.translate(j*9,Math.abs(j)*4-6);bar(-1,-5,2,8);
           b(-6,-7,13,3,ink);b(-4,-10,9,4,color);b(-2,-11,5,1,white);b(-5,-7,11,2,'#51935e');b(1,-9,2,2,white);c.restore()
         }
       }else if(id==='bay'||id==='lane'){
         for(const x of [-12,11])bar(x,-15,2,17);
         for(let i=-11;i<12;i++){
           const y=-11-R(i*i/44);
           b(i,y,1,1,rim);
           if(id==='bay'){
             if(i%3===0)b(i,y+1,1,10,color);
             for(let j=0;j<3;j++)b(i,y+2+j*3,1,1,white)
           }else if(i%7!==0)b(i+R(sin(t+i*.3)),y+1,1,6+(i+14)%3,i<0?white:color)
         }
       }else if(id==='sky'||id==='quay'){
         bar(0,-15,2,17);
         for(let j=-7;j<=7;j++){
           const r=id==='sky'?R(Math.sqrt(55-j*j)):8-Math.abs(j);
           b(-r,-14+j,r*2+2,1,ink);b(1-r,-14+j,r*2,1,j<0?white:color)
         }
         if(id==='quay'){b(0,-22,1,16,wood);b(-7,-14,16,1,wood)}
         else b(-5+R(3*sin(t)),-17,2,6,white)
       }else if(id==='city'){
         for(let j=0;j<4;j++)bar(-12,-9+j*3,24,2);
         for(let i of [-10,8])bar(i,-14,2,18);
         for(let i=0;i<16;i++){const u=i*.393;b(4*R(2*cos(u))/2,-11+4*sin(u),2,2,i%4?white:'#ea5943')}
       }else{
         for(const i of [-10,9])bar(i,-14,2,16);
         bar(-12,-4,24,3);bar(-13,-15,26,2);
         if(id==='pilgrim'){b(-6,-13,12,6,ink);b(-4,-11,7,2,color);b(2,-12,1,4,white)}
         if(id==='abbey'){bar(-1,-18,2,10);bar(-6,-9,12,2);b(-5,-6,10,2,white)}
         if(id==='rill')for(let j=-2;j<3;j++){b(j*4-1,-8,3,3,color);b(j*4,-9,2,1,'#acdc63')}
       }

     }
   }
   c.restore()
 }
 const flights=new WeakMap();
 function field(c,p,h,t,front=false){
   const a=p.breeze;if(!a)return;
   const {props,unit,water,industrial,inside,dark,ripples,wheat}=a;
   c.save();c.scale(unit,unit);c.imageSmoothingEnabled=false;
   const bx=h.x/unit,by=h.y/unit;
   const b=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(R(x),R(y),w,h)};
   if(!front)for(const [x,y] of wheat){
     const sway=R(1.45*sin(x*.19+y*.08-t*2.6));
     b(x+sway,y-3,1,3,'#f3bb54');b(x+sway,y-4,2,1,'#ffdf79')
   }
   if(!front)for(const [x,y,w] of ripples){
     const u=(t*.33+x*.13)%1;
     c.globalAlpha=.2+.55*sin(u*3.14);b(x+u*5,y,R(w*sin(u*3.14)),1,'#bbf8ff');b(x+4-u*4,y+2,3,1,'#68cde5')
   }
   c.globalAlpha=1;
   if(front&&!inside&&t&&(dark||!industrial)){
     const count=dark?36:13;
     for(let j=0;j<count;j++){
       const x=bx*.17+(j*137+t*(j%3+1))%(p.width/unit),y=by*.14+(j*79+t*(dark?-7:3)+p.height/unit*100)%(p.height/unit);
       const u=sin(t*1.4+j*.31);
       c.globalAlpha=.28+.18*u;
       if(dark){b(x,y,1,5,'#b2e6ff');b(x-1,y+2,3,1,'#fdffff')}
       else{b(x,y+u*3,3,1,'#f4cc77');b(x+1,y+u*3-1,2,1,'#bcd958')}
     }
   }
   c.globalAlpha=1;
   let flock=flights.get(p);if(!flock)flights.set(p,flock=new Map());
   for(const q of props){
     const {x,y,size:s,kind:k}=q,tree=['tree','fir','pear'].includes(k),d=hypot(x-bx,y-by);
     if(d>540)continue;
     if(front){
       if(tree&&by<y&&by>y-s*1.22&&Math.abs(bx-x)<s*.6){
         c.globalAlpha=.52;c.drawImage(q.img,x-R(s/2),y-R(s*45/48),s,s);c.globalAlpha=1
       }
       continue
     }
     if(tree){
       const wave=sin(t*1.8+x*.07);
       c.save();c.beginPath();c.rect(x-s/2,y-s,s,s*.63);c.clip();
       c.drawImage(q.img,x-R(s/2)+R(wave*s*.022),y-R(s*45/48),s,s);c.restore();
       for(let j=0;j<7;j++){
         const xx=x-s*.31+j*3,yy=y+(j%3);
         b(xx,yy-3,1,4,'#26444a');b(xx+R(wave),yy-4,1,2,'#a3c46e')
       }
       if(!inside&&x%3===0&&t){
         if(d<48&&!flock.has(q))flock.set(q,t);
         const u=t-(flock.get(q)??t);
         if(d>100&&u>5)flock.delete(q);
         if(u<2.6)for(let i=0;i<2;i++){
           const f=sin(19*u+i),xx=x+i*6+u*(33+i*15),yy=y-s*.73-i*3-u*55;
           b(xx,yy,3,2,'#22233b');b(xx-2,yy-f*2,3,1,'#ffedb3');b(xx+2,yy-f*2,3,1,'#ffedb3')
         }
       }
     }else if(k==='mill'){
       c.save();c.translate(x,y-s*20/48);c.scale(s/48,s/48);
       for(let j=0;j<4;j++){
         const a=t*.7+j*Math.PI/2-.56;
         for(let r=0;r<17;r++)for(let w=-1;w<(r>4?5:1);w++)
           b(cos(a)*r-sin(a)*w,sin(a)*r+cos(a)*w,1,1,w===-1||w===4?'#291b35':w<1||r%4===0?'#b75e32':'#ffe7a6')
       }
       b(-2,-2,5,5,'#542639');b(-1,-1,3,3,'#ffd173');c.restore()
     }else if(k==='hall'||k==='forge'){
       for(let j=0;j<4;j++){
         const v=(t*.29+j*.25+x)%1;
         c.globalAlpha=.33*(1-v);b(x+.18*s+v*9+3*sin(v*4+x),y-.73*s-v*28,3+R(v*5),3+R(v*4),'#ffdcbc')
       }c.globalAlpha=1
     }else if(['lightTower','beacon','chime','lamp'].includes(k)){
       c.globalAlpha=.66+.2*sin(t*6+x)+.1*cos(t*17);
       b(x-1,y-s*(k==='lightTower'?.72:k==='beacon'?.43:.17),3,2,'#fff2b1');c.globalAlpha=1
     }
   }
   c.restore()
 }
 function idle(c,q,t){
   if(q.walking||q.speed||q.hero==null||q.hero<0||!t||q.idle<1)return;
   const n=q.hero,u=sin(t*(1.45+n*.14)+n);
   c.translate(R(u*[0,1,1,2,0,1,0,2][n]),-R((1+u)*[1,.6,2,.7,.6,1,1.4,.8][n]));
   c.rotate(u*[.009,-.022,.02,-.015,.013,-.01,.024,-.023][n])
 }
 return {towns,trail,street,field,idle}
})();
