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
   const dark=!!api.flag?.('broken')&&!/morning|Dawn/.test(id),key=[id,plan.art,plan.name,w,h,theme,dark].join('/');
   if(cache.has(key)){const p=cache.get(key);cache.delete(key);cache.set(key,p);return p}
   const field=plan.field,zone=id+' '+(theme||themes[+id.slice(4)]||id)+' '+(plan.name||'')+' '+(plan.art||'');
   const inside=!!plan.desk||/interior|kitchen|bedroom|inn\b|office|counter|chandlery|shop|galley|captain|homeafter|bluehouse|morninghome|loft|supplies|pantry|parlor|cabin/i.test(zone);
   const snow=/snow|frost|winter|homeAfter/.test(zone);
   const industrial=/measure|seven windows|clock library|mechanism|train|platform|underpass|lastStep|tower stairs|forge|machine|vault|foundry|copper|mine|works|spire|engine|mill|gear|pit|rail|tower|clerk/i.test(zone);
   const water=!inside&&/harbor|coast|lighthouse|harbour|bay|shore|pilot|pilgrim|rill|quay|beach|sea\b|tide|salt|drown|grotto|bridge|canal|ferry|dock|skiff|island|port\b|flood|well\b|ruins/i.test(zone);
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
   const propList=[];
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
     for(const [a,b] of [[487,750],[558,766],[1100,800],[1190,796],[1478,684],[166,655]]){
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
   function room(x,y,r){return !reserved.some(([a,b,d])=>abs(a-x)<r+d&&abs(b-y)<r+d)}
   function reserve(x,y,r){reserved.push([x,y,r])}
   const stops=Array.isArray(plan.stops)?plan.stops:Object.entries(plan.stops||{}).map(([k,v])=>[k,...v]);
   if(plan.trial&&plan.trail&&plan.tool)for(const k of ['trial','trail','tool']){
     const [x,y,ax,ay]=plan[k];prop(ax/unit,ay/unit+7,k==='trial'?'gear':k==='trail'?'shelf':'table',52)
   }
   for(const item of stops){
     const [k,x,y,reach,ax,ay]=Array.isArray(item)?item:[item.id,item.x,item.y,item.reach,item.ax,item.ay];
     if(!Number.isFinite(ax+ay))continue;
     if(inside&&k==='door'){
       for(let j=0;j<5;j++){box(x/unit-19,y/unit+4+j*3,38,3,'#402338');box(x/unit-18,y/unit+3+j*3,36,2,'#e3af75')}
       continue
     }
     let px=ax/unit,py=ay/unit;
     if(/^(exit|out|west|east|south|north|back|return|steps|leave|pip|local|morrow|olin|sable|dad|boy|crew|dog|cat|clerkCoat|bryn|bess)$/i.test(k))continue;
     const kind=inside&&k==='door'?'mat':k==='lighthouse'?'lightTower':k==='bells'?'chime':k==='wheel'?'mill':k==='boots'?'boots':
       /bell|post|lamp/i.test(k)&&inside?'beacon':
       inside?/bed|rest|sleep/i.test(k)?'bed':/book|note|mail|record|letter|roll|shelf/i.test(k)?'shelf':'table':
       /bell|light|clock|tower/i.test(k)?'spire':/door|shop|inn|home|house|office|blue|pantry|kitchen|chandlery|supper|desk/i.test(k)?'hall':
       /gate|lift|arch|pass|enter|tunnel|stairs/i.test(k)?'gate':/mill|wheel|forge|engine|gear|brake|valve/i.test(k)?'gear':
       /boat|ferry|skiff/i.test(k)?'skiff':/stall|cart|store|market|trade|vendor|baker|merchant|kit/i.test(k)?'stall':/find|lamp|post|fire|lantern/i.test(k)?'beacon':'table';
     const big=['lightTower','chime','spire','gate','hall','gear'].includes(kind);
     const size=big?min(122,max(88,(y-ay)/unit*1.6)):kind==='beacon'?47:55;
     let bottom=min(y/unit-5,py+size*(big?.52:.21));
     if(ay>=y-6)bottom=py+3;
     if(road(px,bottom)&&abs(px-x/unit)<12)bottom=y/unit-6;
     if(big&&k==='door')bottom=min(bottom,y/unit-15);
     if(!room(px,bottom,6))continue;
     prop(px,bottom,kind,size,k==='blue'?'blue':roof);reserve(px,bottom,size*.33)
   }
   if(plan.desk){const [,x,y]=plan.desk;for(let a=-1;a<=1;a++)prop(x/unit+a*28,y/unit+12,'table',50)}
   if(field)for(const k of ['start','exit','lever','landing','device']){
     const v=field.nodes[k];if(!v)continue;
     const x=v[0]/unit,y=v[1]/unit;
     if(k==='exit')prop(x,y-5,'gate',65);
     else prop(x+12,y-2,'beacon',40);
     reserve(x,y,18)
   }
   if(!inside&&!water&&!industrial&&!field&&!plan.edges){
     for(let x=32;x<W-28;x+=65){
       let y=0;while(y<H&&!road(x,y))y++;
       if(y>=H||y<42||!room(x,y,25))continue;
       while(y>40&&!clear(x,y-2,22,32))y-=2;
       prop(x,y,'hall',84,rnd()<.5?roof:'copper');reserve(x,y,27)
     }
   }
   for(let y=23;y<H+16;y+=inside?36:15)for(let x=6;x<W+9;x+=inside?41:18){
     const u=x+R(12*rnd()),v=y+R(9*rnd());
     if(!room(u,v,10)||!clear(u,v,10,25))continue;
     if(water){
       if(rnd()<.17){box(u,v,8,1,'#81dae1');box(u-4,v+1,5,1,'#3278a1')}
       if(rnd()<.01&&clear(u,v,22,42)){prop(u,v,'skiff',54);reserve(u,v,50)}
     }else if(inside){
       if(road(u,v+24)&&clear(u,v,16,28)){prop(u,v,rnd()<.45?'shelf':'beacon',54);reserve(u,v,28)}
     }else if(industrial){
       if(rnd()<.018){prop(u,v,'gear',36+R(22*rnd()));reserve(u,v,28)}
       else {box(u,v,13,5,'#201d36');box(u,v,13,1,'#88614f');box(u+1,v+1,11,1,'#624044')}
     }else if(rnd()<(forest?.89:.63))prop(u,v,rnd()<.63?'tree':'fir',28+rnd()*19,snow?'snow':dark?'copper':rnd()<.17?'gold':'green');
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
   if(industrial){
     for(let x=22;x<W;x+=69){
       for(let y=0;y<H;y+=32){
         if(!clear(x,y+29,6,31)||!room(x,y,10))continue;
         box(x-5,y,11,32,'#29172e');box(x-4,y,9,32,'#92423b');box(x-3,y,3,32,'#f18b50');box(x-2,y,1,32,'#ffe9a6');
         box(x-6,y+2,13,5,'#322137');box(x-5,y+2,11,3,'#d28147');box(x-4,y+2,5,2,'#ffcf7c')
       }
     }
   }
   propList.sort((a,b)=>a.y-b.y);
   for(const {x,y,kind,size,tone} of propList){
     const img=mark('local-'+kind+'-'+tone);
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
   Object.defineProperty(map,'surveyArt',{value:plan.art||id});cache.set(key,map);if(cache.size>5)cache.delete(cache.keys().next().value);
   return map
 }
 return {build,cache,chart:art=>Array.from(cache.values()).reverse().find(c=>c.surveyArt===art)}
})();
