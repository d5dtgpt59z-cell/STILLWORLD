// Compile one era when the chart first opens. Every cell is a terrain id,
// a connected relief family, and an independently seeded decoration variant.
// The same field drives navigation, chart, minimap and perspective samples.
window.BuildSurvey=function(opts){
 'use strict';
 const {W,H,X,Y,painted,broken,pts,wrap}=opts;
 const {floor,round:R,sin,cos,min,max,abs,hypot,imul}=Math;
 const w=W/4,h=H/4,size=w*h,px=w*16,py=h*16;
 const surface=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
 const ground=new Uint8Array(size),material=new Uint8Array(size),rock=new Uint8Array(size);
 const road=new Uint8Array(size),seeds=new Uint32Array(size);
 const cell=(i,j)=>((i+w)%w)+((j+h)%h)*w;
 const index=(x,y)=>cell(floor((x+X)/4),floor((y+Y)/4));
 let state=1783741;
 const rnd=()=>{state=(imul(state,1664525)+1013904223)>>>0;return state};
 const sign=()=>rnd()/4294967296-.5;
 const inside=(x,y)=>painted[4*(R(y+Y)*W+R(x+X))]>128;
 // A gently uneven coast, with wider tide cuts and narrow alluvial strips.
 const centers=pts.flatMap(p=>p.dock?[[p.x,p.y,1],[...p.dock,0]]:[[p.x,p.y,1]]);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const k=cell(i,j),x=i*4-X+2,y=j*4-Y+2;
   const a=x+3.2*sin(y*.22)+2*sin(.47*y+.09*x)+3*sign();
   const b=y+3.2*cos(x*.24)+1.8*sin(.41*x-.29*y)+3*sign();
   ground[k]=inside(a,b)?1:0;seeds[k]=rnd();
   for(const [u,v,dry] of centers)if((x-u)**2+(y-v)**2<(dry?13:9)**2)ground[k]=dry;
   // Rillport is built against the edge of the channel, not inland. Its
   // quay starts at the last strip of stone beneath the market buildings.
   if(x>=211&&x<241&&y>=379&&y<401)ground[k]=1;
   if(x>=241&&x<258&&y>=394&&y<422||x>=229&&x<244&&y>=402&&y<422)ground[k]=0
 }
 const family=['','pine','cap','rock','peak','mesa'];
 function survey(x,y,k){
   if(!ground[k])return;
   const r=sin(x*.075+y*.053)+cos(x*.038-y*.11)+sin(x*.19-y*.17)*.46+sign()*.7;
   const d=y+r*6;
   let kind=0;
   if(x>479&&d>277||x< -25&&d>300)kind=2;
   else if(d<59||x>654&&d<113)kind=3;
   else if(r<-.8)kind=1;
   else if(r>1.44)kind=4;
   material[k]=kind;
   if(x<178&&x>0&&y>243&&r>-.77&&sign()>.11)rock[k]=1;
   else if(y<59+12*sin(x*.04)&&x>68&&x<807||x>654&&y<109+10*r&&x<783)rock[k]=4;
   else if(x>43&&x<250&&y<131+9*r||x>482&&x<672&&y<142&&r>.23||x>345&&x<450&&y>330&&r>.2)rock[k]=3;
   else if(kind===2&&r>.2)rock[k]=5;
   else if(x<182&&x>0&&y>243&&r>-.77)rock[k]=2;
   else if((kind===1||kind===0||kind===3)&&(r<-.7||sign()>.464))rock[k]=1;
   if(rock[k]>=3&&sign()>.45)rock[k]=0;
   if(rock[k]===2&&x>143+12*cos(y/10)+9*sin(x/8))rock[k]=r>1.2?0:1;
   if(rock[k]&&x>250&&x<302&&y>380&&y<415&&
      (!ground[k+1]+!ground[k-1]+!ground[k+w]+!ground[k-w])>=2)rock[k]=0
 }
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)survey(i*4-X+2,j*4-Y+2,cell(i,j));
 // Connect the capitol, northern pass, post roads and the ports using
 // authored waypoints. Roads carve relief and end precisely on town tiles.
 const paths=[
 [85,196,117,210,157,208,176,196,207,187,248,190,272,204,278,210,278,224,300,248],
 [161,131,152,156,165,172,177,179,176,196],
 [85,196,130,198,155,228,147,258,186,270,224,269,264,254,300,248],
 [264,254,239,285,201,300,188,321,154,334,121,329],
 [121,329,153,345,190,344,216,369,237,397],
 [563,221,530,213,523,186,548,167,556,142,525,121,535,83],
 [535,83,572,88,606,103,648,99,692,66,726,70],
 [563,221,621,237,658,230,679,217,708,224,750,222],
 [658,230,650,261,621,282,581,305,572,340,616,369,651,357,690,366,723,352],
 [367,417,397,410,402,384]
 ];
 if(!broken)paths.push([300,248,501,248,524,227,563,221]);
 else paths.push([388,319,391,293,401,271]);
 for(const path of paths)for(let i=2;i<path.length;i+=2){
   const x=path[i-2],y=path[i-1],dx=path[i]-x,dy=path[i+1]-y,n=Math.ceil(hypot(dx,dy));
   for(let t=0;t<=n;t++){
     const k=index(x+dx*t/n,y+dy*t/n);
     if(!ground[k]&&!(y===248&&!broken))continue;
     road[k]=1;
     for(const o of [0,-1,1,-w,w])rock[k+o]=0
   }
 }
 // Fill the dry inside corner where a path steps one cell diagonally.
 for(let k=w;k<size-w;k++)if(road[k])for(const dx of [-1,1]){
   if(!road[k+w+dx]||road[k+dx]||road[k+w])continue;
   const t=ground[k+dx]?k+dx:k+w;
   if(ground[t]){road[t]=1;rock[t]=0}
 }
 for(const q of pts)for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
   const k=index(q.x+4*i,q.y+4*j);
   rock[k]=0;if(hypot(i,j)<2)road[k]=0
 }
 const {stamps,colors,rgb,land,sea,edge}=SurveyStamps(broken,rnd);
 const pic=surface(px,py),c=pic.getContext('2d',{willReadFrequently:true});
 const sheet=c.createImageData(px,py),buf=new Uint32Array(sheet.data.buffer);
 const dryMask=new Uint8Array(W*H);
 // The distance to land sets the colour of the shoals. Interpolate these
 // samples between tile centres so no block boundary survives at the reef.
 const depth=Float32Array.from(ground,d=>d?0:7);
 for(let k=w+1;k<size-w-1;k++)depth[k]=min(depth[k],1+depth[k-1],1+depth[k-w],1.4+depth[k-w-1],1.4+depth[k-w+1]);
 for(let k=size-w-2;k>w;k--)depth[k]=min(depth[k],1+depth[k+1],1+depth[k+w],1.4+depth[k+w-1],1.4+depth[k+w+1]);
 const foam=colors(broken?['2c305d 383c69 4c5482 7384a1','20294e 2a315b 393e6b 53608b']:
    ['185181 1c638e 29749a 569ab5','134379 165183 20628e 4486ab']);
 const bands=[sea[1],...foam,sea[0]];
 const surf=stamps[6].map(tile=>Uint8Array.from(tile,n=>min(3,sea[1].findIndex(v=>(v>>>0)===n))));
 const shore=new Map();
 // A shoreline cell samples its eight neighbours. Build each combination
 // once. An inset sand lip and two darker rows make the cliffs read at sea.
 function shoreTile(bits){
   if(shore.has(bits))return shore.get(bits);
   const v=new Uint8Array(256);
   for(let y=0;y<16;y++)for(let x=0;x<16;x++){
     const ax=x<8?-1:1,ay=y<8?-1:1,i=abs(x-7.5)/16,j=abs(y-7.5)/16;
     const bit=(u,w)=>bits>>(4+u+w*3)&1;
     const a=(bit(0,0)*(1-i)+bit(ax,0)*i)*(1-j)+(bit(0,ay)*(1-i)+bit(ax,ay)*i)*j;
     v[y*16+x]=min(9,max(0,floor((a-.25)*19)))
   }
   shore.set(bits,v);return v
 }
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const k=i+j*w,a=seeds[k]>>>28;
   let bits=0;
   for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++)bits|=ground[cell(i+u,j+v)]<<(4+u+v*3);
   const coast=bits!==511&&bits!==0;
   const coastMask=coast?shoreTile(bits):null;
   const wet=stamps[5][a],grass=stamps[material[k]][a];
   const waves=surf[a],shallow=depth[k]<5;
   const m=material[k],blend=bits&&(material[k+1]!==m||material[k-1]!==m||material[k+w]!==m||material[k-w]!==m);
   const lip=[0,sea[1][3],edge[5],edge[4],edge[3],edge[2],edge[1],edge[0],edge[1]];
   for(let y=0,n=0;y<16;y++){
     let pos=(j*16+y)*px+i*16;
     for(let x=0;x<16;x++,n++,pos++){
       const s=coast?coastMask[n]:bits?9:0;
       if(s===9){
         let pigment=grass[n];
         if(blend){
           const u=x+((seeds[k]>>>(y&15))&7)-3,v=y+((seeds[k]>>>(x&15))&7)-3;
           const t=k+(u<0?-1:u>15?1:0)+(v<0?-w:v>15?w:0);
           if(ground[t]&&material[t]!==m)pigment=stamps[material[t]][a][n]
         }
         buf[pos]=pigment
       }else if(s)buf[pos]=lip[s];
       else if(shallow){
         const i=abs(x-7.5)/16,j=abs(y-7.5)/16,u=x<8?-1:1,v=y<8?-w:w;
         const d=(depth[k]*(1-i)+depth[k+u]*i)*(1-j)+(depth[k+v]*(1-i)+depth[k+v+u]*i)*j;
         const grain=((pos*13+(pos>>>12)*5)&7)*.018;
         buf[pos]=bands[d<1.4+grain?0:d<2.34+grain?1:d<3.6+grain?2:3][waves[n]]
       }else buf[pos]=wet[n];
       if((y&3)===2&&(x&3)===2)dryMask[(j*4+(y>>2))*W+i*4+(x>>2)]=Number(s>=5)
     }
   }
 }
 c.putImageData(sheet,0,0);c.imageSmoothingEnabled=false;
 const paint=WorldRelief(broken),marks=WorldMarks(broken);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const k=i+j*w,x=i*16,y=j*16,n=rock[k];
   if(road[k]){
     const west=road[k-1],east=road[k+1],north=road[k-w],south=road[k+w];
     const l=west?0:5,t=north?0:5,r=east?16:11,b=south?16:11;
     for(let z=0;z<3;z++){
       c.fillStyle=(broken?['#914c40','#bb7948','#dea361']:['#889243','#bf964d','#e6c36f'])[z];
       if(west||east)c.fillRect(x+l,y+4+z,r-l,8-2*z);
       if(north||south)c.fillRect(x+4+z,y+t,8-2*z,b-t)
     }
     c.fillStyle=broken?'#ab6546':'#be904e';
     for(let i=0;i<4;i++)c.fillRect(x+5+(rnd()>>>30)+i%3,y+5+(rnd()>>>30),1,1);
     // Stagger small pavers within the connected path. The map geometry
     // remains the same for travel on foot and for the airship.
     const s=seeds[k],warm=broken?'#ffb867':'#ffe19a',earth=broken?'#9a4b36':'#a7733d';
     for(let a=0;a<4;a++){
       const u=a*4,q=(s>>>(a*4))&3;
       c.fillStyle=a%2?earth:warm;
       if((west||east)&&u>=l&&u+2<r)c.fillRect(x+u,y+6+q,2,1);
       if((north||south)&&u>=t&&u+2<b)c.fillRect(x+6+q,y+u,1,2)
     }
     if(west&&east&&!south&&!north){
       c.fillStyle=earth;c.fillRect(x,y+5,16,1);c.fillRect(x,y+10,16,1);
       c.fillStyle=warm;c.fillRect(x+2,y+6,4,1);c.fillRect(x+9,y+9,4,1)
     }
     if(north&&south&&!west&&!east){
       c.fillStyle=earth;c.fillRect(x+5,y,1,16);c.fillRect(x+10,y,1,16);
       c.fillStyle=warm;c.fillRect(x+6,y+1,1,5);c.fillRect(x+9,y+10,1,4)
     }
     continue
   }
   if(n&&ground[k]){
     const same=a=>rock[a]===n||n>=3&&rock[a]>=3;
     const mask=+same(k-w)+2*same(k+1)+4*same(k+w)+8*same(k-1);
     paint(c,x,y,family[n],mask,seeds[k])
   }
 }
 // The sea bridge has stone supports. Its broken halves never provide
 // an invisible shortcut across the breach.
 const span=(a,b)=>{
   for(let i=a;i<b;i+=4){
     const x=(i+X)*4,y=(248+Y)*4;
     for(const [v,n,col] of [[-6,16,'#363247'],[-5,13,'#cab58a'],[-3,8,'#75635b'],[-2,6,'#a88868'],[6,1,'#ffe1a0']]){
       c.fillStyle=col;c.fillRect(x,y+v,16,n)
     }
     c.fillStyle='#4b3b46';c.fillRect(x,y-5,1,12);
     c.fillStyle='#e6c599';c.fillRect(x,y-8,3,6);c.fillRect(x,y+4,3,5)
   }
 };
 if(broken){
   span(300,324);span(480,492);
   // The drowned right of way uses the same chart pixels as the walking
   // view. Separate piles and carriages never create a second dry crossing.
   for(let k=0;k<18;k++){
     const x=(327+8*k+X)*4,y=(248+Y)*4+R(sin(k)*7);
     c.fillStyle='#242341';c.fillRect(x,y-10,8,22);
     c.fillStyle='#806071';c.fillRect(x+1,y-10,6,13);
     c.fillStyle='#c5967a';c.fillRect(x+1,y-10,6,4);
     c.fillStyle='#65b0ce';c.fillRect(x-3,y+7,16,2);
     if(k%4===1){
       c.save();c.translate(x,y+4);c.rotate((k%3-1)*.27);
       c.fillStyle='#25172d';c.fillRect(-11,-18,47,23);
       c.fillStyle='#873e4d';c.fillRect(-9,-16,43,19);
       c.fillStyle='#b3826a';c.fillRect(-11,-18,47,4);
       for(let j=0;j<5;j++){c.fillStyle='#282849';c.fillRect(-7+j*8,-12,6,9)}
       c.fillStyle='#8dc9d8';c.fillRect(-15,1,54,2);c.restore()
     }
   }
 }else span(300,496);
 // A narrow timber crossing connects the two ends of the mill road.
 // The planks and the walkable strip use the same world coordinates.
 for(let j=204;j<226;j++){
   const x=(275+X)*4,y=(j+Y)*4;
   for(let i=275;i<281;i++){
     dryMask[(j+Y)*W+i+X]=1;rock[index(i,j)]=0
   }
   c.fillStyle='#342b36';c.fillRect(x-2,y,28,4);
   c.fillStyle=j%3?'#b5743f':'#ce8e53';c.fillRect(x,y,24,3);
   c.fillStyle='#f3c57f';c.fillRect(x,y,24,1);
   for(const u of [x-2,x+23]){
     c.fillStyle='#774130';c.fillRect(u,y,3,4);
     if(j%4===1){
       c.fillStyle='#3a2630';c.fillRect(u-1,y-4,5,8);
       c.fillStyle='#ffc979';c.fillRect(u-1,y-4,5,3)
     }
   }
 }
 // The pier has a solid deck right up to the last bollard. The boat
 // spawns just beyond it, with a full channel to the south.
 for(let j=398;j<=410;j++)for(let i=230;i<=252;i++){
   if(j<401||i>=249){
     dryMask[(j+Y)*W+i+X]=1;
     rock[index(i,j)]=0
   }
 }
 // Rillport's pilings, fish crates and flag lean out over open water.
 const block=(x,y,w,h,k)=>{c.fillStyle='#'+k;c.fillRect((237+X)*4+x,(397+Y)*4+y,w,h)};
 block(-27,5,90,12,'263249');block(-27,4,90,9,'81604b');
 block(48,7,17,49,'254157');block(48,7,15,46,'774a36');
 for(let n=-24;n<61;n+=4){
   block(n,4,3,8,n%12?'c58950':'e3aa64');block(n,4,3,1,'f4cf85')
 }
 for(let n=12;n<=50;n+=4){
   block(48,n,15,3,n%12?'d69a59':'b77b46');block(49,n,12,1,'f4c77d')
 }
 for(let n=0;n<4;n++)for(const u of [46,61]){
   const v=5+n*14;block(u,v,4,8,'392935');block(u,v,3,5,'97503b');block(u,v,3,2,'ffdb8a')
 }
 for(const [u,v] of [[24,2],[32,0],[28,-4]]){
   block(u,v,8,8,'54303a');block(u+1,v,6,6,'ac6940');block(u+1,v,6,2,'ffcd79');block(u+2,v,1,6,'de9753')
 }
 block(46,-19,2,25,'2d2032');block(46,-19,1,23,'ffe990');
 block(47,-18,12,6,'b62837');block(47,-18,12,1,'ff8145');block(49,-17,3,3,'fdd479');
 for(const q of pts){q.icon=marks(q.id);if(q.id==='lane')q.morning=marks(q.id,true)}
 const lowCanvas=surface(W,H),r=lowCanvas.getContext('2d',{willReadFrequently:true});
 r.imageSmoothingQuality='high';r.drawImage(pic,0,0,W,H);
 const thumb=surface(168,105),m=thumb.getContext('2d');
 m.fillStyle=broken?'#150f2c':'#102a53';m.fillRect(0,0,168,105);
 for(let j=0;j<105;j++)for(let i=0;i<168;i++){
   const k=cell(floor(i*w/168),floor(j*h/105));
   if(ground[k]){m.fillStyle=broken?rock[k]?'#bc7d5b':'#d39f6f':rock[k]?'#5b9461':'#9aba6c';m.fillRect(i,j,1,1)}
 }
 const dry=(x,y)=>!!dryMask[(wrap(floor(y),H,Y)+Y)*W+wrap(floor(x),W,X)+X];
 return {pic,thumb,pts,broken,dry,ground,rock,material,road,index,
   full:new Uint32Array(c.getImageData(0,0,px,py).data.buffer),low:new Uint32Array(r.getImageData(0,0,W,H).data.buffer)}
};

window.SurveyStamps=function(broken,rnd){
 const rgb=s=>parseInt(s.slice(4,6)+s.slice(2,4)+s.slice(0,2),16)|0xff000000;
 const colors=rows=>rows.map(row=>row.split(' ').map(rgb));
 // Five pigment ramps, four values each. The second survey keeps the
 // same landmark silhouettes as the first but loses the greens.
 const land=colors(broken?[
 '824447 a46243 bb764b d99454','5e3743 7b4344 99524a b4644a','9a5046 c27748 d98d55 f6b666',
 '77769c a4a6c3 c7c3d6 e2dfed','a6654c c57e4c d5935d edb374']:
 ['629043 81a843 94b94a b1c964','416f43 598b40 71a546 91bc53','bf7740 dfa454 efbe6a f6d687',
 '8ca0c6 c3d4df d9edea f6fbe7','91a443 acb64e c7cc61 ddd97e']);
 const sea=colors(broken?['111735 151f44 1d2b54 30426c 50658c 829ab5','323262 434475 555787 6f75a1 8393b0 b5ccca']:
 ['102d63 133971 19467f 205690 2b6fa3 60a3c2','20668d 2782a1 2a98ac 43aeb6 71c7c3 b4e5d1']);
 const edge=(broken?'ffdc95 d69a62 93554b 57374a 251d39 b4c6d5':'ffe594 e7bb72 ab764b 6d4842 293a4e d2f5df').split(' ').map(rgb);
 // Build a small bank of reusable 16 x 16 stamps. Variants are selected
 // by a stable world seed so moving or reopening the chart never re-rolls it.
 const stamps=[];
 for(let m=0;m<7;m++){
   const water=m>=5,col=water?sea[m-5]:land[m],row=[];
   for(let a=0;a<16;a++){
     const tile=new Uint32Array(256);tile.fill(col[1]);
     const dot=(x,y,n)=>tile[(x&15)+(y&15)*16]=col[n];
     for(let i=0;i<(water?4:13);i++){
       const x=rnd()>>>28,y=rnd()>>>28,n=i%2?2:0;
       dot(x,y,n);dot(x+1,y,n);
       if(water||i%4===0){dot(x+2,y,n);dot(x+3,y-1,n);dot(x+4,y-1,n);dot(x+2,y+1,1)}
       if(i%3===0)dot(x,y-1,water?2:3)
     }
     if(!water&&a%3!==1&&m!==2){
       for(const [x,y] of [[5,6],[12,12]]){
         dot(x-1,y,0);dot(x,y,0);dot(x+1,y,0);dot(x-1,y-1,2);dot(x,y-2,3);dot(x+2,y-1,3)
       }
     }else if(water&&a===6){
       for(let i=0;i<7;i++)dot(3+i,7+(i>2?1:0),i===4?5:3)
     }
     // Secondary marks use an independent seed. Keep the survey stream
     // unchanged because roads, relief and shorelines consume it too.
     let hash=(a+1)*971+m*391;
     const pick=n=>Math.floor(((hash=(Math.imul(1664525,hash)+1013904223)>>>0)/4294967296)*n);
     if(water){
       for(let j=0;j<3;j++){
         const x=pick(16),y=pick(16),span=3+pick(6);
         for(let i=0;i<span;i++){
           const v=y-(i>span/2?1:0);
           dot(x+i,v,2);dot(x+i-1,v+1,0)
         }
         if(j===0&&a%3===0){dot(x+1,y,3);dot(x+2,y,4);dot(x+4,y-1,3)}
       }
     }else if(m===2||m===3){
       for(let i=0;i<5;i++){
         const x=pick(16),y=pick(16);
         dot(x,y,2);dot(x+1,y,2);dot(x,y+1,i?1:0);
         if(!i){dot(x+1,y-1,3);dot(x+2,y,1)}
       }
     }else{
       for(let i=0;i<4;i++){
         const x=pick(16),y=pick(16);
         dot(x,y,0);dot(x+1,y,0);dot(x-1,y-1,2);
         dot(x+1,y-1,2);dot(x+2,y-2,3);
         if(i===1&&a%5===0)tile[(x&15)+((y-2)&15)*16]=rgb(broken?'ffbe78':m===1?'a6dcd6':'fff1a1')
       }
     }
     row.push(tile)
   }
   stamps.push(row)
 }
 return {stamps,colors,rgb,land,sea,edge}
};
