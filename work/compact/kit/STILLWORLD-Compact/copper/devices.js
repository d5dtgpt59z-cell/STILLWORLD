// Copperworks. The rolling stock, brasswork and both states of the strongbox
// share a tiny, hand-inked atlas. Draw field pieces from their ground point.
(()=>{
 'use strict';
 const {round,PI,sin,cos}=Math;
 const palette={
   k:'#130f26',v:'#251e37',b:'#3a344e',c:'#514f69',d:'#7a8291',e:'#a5b5be',f:'#dfede3',
   h:'#4f242a',i:'#84392c',j:'#b3532c',l:'#df7733',m:'#ffa548',n:'#ffd171',p:'#fff3c4',
   r:'#691c32',s:'#ac2a36',t:'#eb4a35',u:'#ff8550',
   y:'#93f5d7'
 };
 function sprite(grid){
   const rows=grid.trim().split(/\s+/);
   const pic=document.createElement('canvas');
   pic.width=Math.max(...rows.map(s=>s.length));pic.height=rows.length;
   const ctx=pic.getContext('2d');
   rows.forEach((row,y)=>{
     const start=Math.floor((pic.width-row.length)/2);
     for(let x=0;x<row.length;x++){
       const key=row[x];
       if(key==='.')continue;
       ctx.fillStyle=palette[key];
       ctx.fillRect(x+start,y,1,1)
     }
   });
   return pic
 }
 let plates;
 function atlas(){
   if(plates)return plates;
   plates={
     body:sprite(`
     kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk
     kddddeeeeeeeeedddddddddddddcccccccccccbbbk
     kccvvvvbbbbbbbbvvvvvvvvvvvvvbbbbbbvvvvvvvbbk
     kcbvvvvvvvvvvvvvkkkkkkkkkkkkkkkkkkkkkkkkkkvbk
     kbvkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkvbk
     kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk
     kfeeeepnnnlpffeeeeeeeeeeeeeeddddnnmmjdddddck
     kecccdmlllljcccccccccccccccccccccmjijiccccbk
     kcccbiiiiiihvvvvvvvvvvvvvvvvvvvvhijjjibbbbk
     kkkkkinnmlhkkkkkkkkkkhmmhkkkkkkkknnmihkkkkk
     kdcvkinmmlikcdddcccbhlnnnlhbcccbklnmihkcdvk
     kcbvkinlmjikccccbbvlmphhpmivbcbvkinljhkbcck
     kdbkinmljikbbcbvbhmpihbvhpihbbbkinljhkbck
     kcckimmllikcvbvbhmnijppnihphvbbklnljhkbbk
     kcbhinpnlikbbvvvhijphpphniihvbvkimljhkbvk
     kbvkimnljiheccbbvhjmihhimjhvbbkiljihkbk
     kvbliimjihcccbbbvvhlmnlhvvbbbkiljihhvbk
     kbbhimmlihbbbvvvvvvhjjhvvvvvvhimljihvbk
     kkkhijjihkkkkkkkkkhhkkkkkkkkhjjihkkk
     kdeedmmnmddddddddddccccccccccmlmlccbk
     kbccbiijiibbbbbbbbbbvvvvvvvvvijjjivbk
     kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk`),
     under:sprite(`
     kkk..kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk..kkk
     kdckkbcceecbbbbbbbvvvvvvvvvvbbbbbbbeecccbkkcbk
     kbvkkeccddcvvvvvvvbbbbbvvvvvvvvvvvvddcbcvkkbvk
     kkk..kkkvvvvvvkkkhijlmljihkkkvvvvvvvkkkkk..kkk
     kkkkkkkkkhijiiihkkkkkkkkk`),
     wheel:sprite(`
     kkkkkk
     kdefeddk
     kdcbbvbdck
     kfckkkkbbk
     kdbklnhkvk
     kcbknmivbk
     kcvkihhvbk
     kbvvkkvcck
     kbbbccck
     kkkkkk`),
     chest:sprite(`
     kkkkkkkkkkkkkkkkkkkkkkkkkkkk
     hlmnlinmmnttuttttummninmmjhh
     knpnnmlpnlttttttttmppnlknmmlik
     knlmmmjiljststtstssijmljlmmjiik
     knljjmnnnhsrrsrrssrhnnniljjjiihk
     kmlijhmpnhrrrrrrrrrhmplhjijiihhk
     kllhhijijijjjjjjjjjijjjihijhhvrk
     kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk
     kppnnnllllnppppppppnnmllllnmmmjk
     klljjilmmljjjjlnmjjjjillljijjjik
     kkkkkijijhhhhhljihhhhhijijkhkhkk`),
     lid:sprite(`
     kkkkkkkkkkkkkkkkkkkkkkkkkk
     klmmnppnmmnnnnnnnnnnmnmmmljk
     kmhhijjhhhhhhhhhhhhhijjihhihk
     knikvvvvvvvvvvvvvvvvvvvvkkmik
     knikvbbbbbbbbbbbbbbbbbbvkkmik
     knikvbccccccccccccccccbvkkmik
     knikvbccbbbbbbbbbbbbccbvkkmik
     kmikvbbbbbbbbbbbbbbbbbbvkkmik
     kmikvvvvvvvvvvvvvvvvvvvvkkmik
     kljiiiiiiiiiiiiiiiiiiiiiiijhk
     kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk
     klnnnnniikkkkkkkkkkkkkiinnnnnjk
     kmivvvvvvvvvvvvvvvvvvvvvvvvvvik
     klhkkkkkkkkkkkkkkkkkkkkkkkkkkhk
     kihkkhijjjjjjjjjjjjjjjjjihkkihk
     kmnnmmlllmmnnnnnnnnmmlllmmmmmjk`),
     base:sprite(`
     kijnkhmmlhrrkkllllkkrrhmmlhinjjk
     kihlhklnnhstknppppnkttknmnhhhhhk
     khhhhkmmlhstkmnkknlksrknllijhhhk
     kihlhklmjhsskmnkkmlksrknljihhhhk
     khhihkmmlhrrklmkknjkrriiljijhvhk
     kjihhknmlhrrrhllllhrrrhljlihihhk
     kihhhinpnlsssrhhhhrrsshnnmhihhvk
     khhiiimljhrrrrrrrrrrrrhlljhhhhvk
     kmnnnnnnnnnnnmmmlmmmllmmmllllljk
     kijhhijjjjjiiiiiiiiiiiiiiihhhihk
     kkkkkkkk...............kkkkkkkk`),
     cap:sprite(`
     kkkkkkkkkkkkkkkkkkkkkk
     klmpnnnjjlpppnnmmlmnlijhk
     kijjllmiiijjjjjjjiiillihk
     kkkkkkkkkkkkkkkkkkkkkkkkkk
     kfddcimppnnmmlllmnpmlicdck
     kdbcviilmmljjijijmmiivcbvk
     kkkkkkkkkkkkkkkkkkkkkkkk`),
     sleeper:sprite(`
     kkkkkk
     klmmlik
     klijihk
     kljijik
     kijliik
     kijliik
     khllihk
     klijjik
     klilihk
     kjljjhk
     kkkkkk`),
     buffer:sprite(`
     kkkk........kkkk
     knljk......knljk
     kllik......kllik
     kkkkkkkkkkkkkkkk
     knppppppppppppnk
     kmhhnnkhhnnkhhmk
     knhhnnhhknnhhknk
     kkkkkkkkkkkkkkkk
     khhk........khhk
     kylk........kylk`)
   };
   return plates
 }
 function blit(c,pic,x,y,width,height=width*pic.height/pic.width){
   c.drawImage(pic,round(x-width/2),round(y-height),round(width),round(height))
 }
 window.CopperProps=function(){
   return {
     cart(c,x,y,width,roll=0){
       const a=atlas(),k=width/48;
       c.save();c.imageSmoothingEnabled=false;
       blit(c,a.under,x,y-6*k,46*k,5*k);
       blit(c,a.body,x,y-9*k,width,21*k);
       const spin=round(roll/(k*5)*8/PI)*PI/8;
       for(const i of [-12,12]){
         const axle=x+i*k;
         blit(c,a.wheel,axle,y,10*k,10*k);
         c.fillStyle=palette.f;
         c.fillRect(round(axle+(3.9*sin(spin)-.5)*k),round(y-(5.5+3.9*cos(spin))*k),round(k),round(k))
       }
       c.restore()
     },
     chest(c,x,y,width,open){
       const a=atlas(),k=width/32;
       c.save();c.imageSmoothingEnabled=false;
       blit(c,open?a.lid:a.chest,x,y-10*k,width);
       blit(c,a.base,x,y,width);
       c.restore()
     }
   }
 };

 // Only the controls and vessel readings are saved. Motion follows changes
 // in those readings and is independent of input timing and frame rate.
 window.CopperDevice=function(api,work,accept,close,changed){
   const {c,im}=api;
   let kind=null,bridgeOut=false,device,ui,t=0,warning='',phase=[0,0],angle,fill,levers,tracks;
   const goal=4, high=8;
   const cart=window.CopperProps(im).cart;
   const valid=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
   const blank=()=>({cursor:0,levels:kind==='pump'?[8,3,1]:[1,-1,0]});
   function validDevice(d){
     const pump=kind==='pump';
     if(!d||!valid(d.cursor,0,pump?1:2)||!Array.isArray(d.levels)||d.levels.length!==3)return false;
     const [a,b,c]=d.levels;
     return pump?valid(a,0,high)&&valid(b,0,high)&&valid(c,0,high)&&a+b+c===goal*3:
       (a===1||a===-1)&&(b===1||b===-1)&&valid(c,-1,1)
   }
   function open(which,down=false){
     if(which!=='pump'&&which!=='rail')return;
     kind=which;bridgeOut=kind==='rail'&&!!down;
     if(!Object.hasOwn(work,kind)||!validDevice(work[kind]))work[kind]=blank();
     device=work[kind];
     phase=[0,0];angle=phase.slice();fill=device.levels.slice();levers=device.levels.slice();
     warning='';t=0;
     api.keys.clear();api.fx('open');announce(true)
   }
   function tick(dt){
     if(!kind)return;
     const blend=api.reduced?1:1-Math.exp(-dt*17);
     if(!api.reduced)t+=dt;
     for(let i=0;i<3;i++){
       fill[i]+=(device.levels[i]-fill[i])*blend;
       levers[i]+=(device.levels[i]-levers[i])*blend;
       if(i<2)angle[i]+=(phase[i]-angle[i])*blend
     }
   }
   function route(){
     if(kind!=='rail')return null;
     const [left,center,end]=device.levels;
     if(left!==-1||center!==1||!end||end<0&&bridgeOut)return null;
     return end<0?'trestle':'seam'
   }
   function status(){
     if(warning)return warning;
     const a=device.levels;
     if(kind==='pump'){
       if(a.every(v=>v===goal))return 'Pressure balanced. Press E to release the relay.';
       return (device.cursor?'Right':'Left')+' valve selected. Each turn moves one unit of pressure.'
     }
     if(a[0]>0)return 'The cart would hit the lower buffer.';
     if(a[1]<0)return 'The cart would hit the upper buffer.';
     if(!a[2])return 'The last lever is in neutral. Choose the upper or lower line.';
     if(bridgeOut&&a[2]<0)return 'Bridge out. Set the last lever to the lower line for Crystal Seam.';
     return 'Clear to '+(a[2]<0?'the Chain Trestle':'Crystal Seam')+'. Press E to set the route.'
   }
   function announce(opening=false){
     const help=opening?(kind==='pump'?
       'Balance all gauges at four. A and D select a valve. W sends one mark right. S sends one left. ':
       'Route the cart past two buffers. A and D select a lever. W sets the upper line, S the lower. ')+
       'E confirms. R resets. X goes back. ':'';
     const readings=kind==='pump'?'Gauges '+device.levels.join(', '):
       'Lever '+(device.cursor+1)+'. '+device.levels.map(n=>n===0?'Neutral':n<0?'Up':'Down').join(', ');
     api.live?.(help+readings+'. '+status())
   }
   function end(result){
     const old=kind;
     api.keys.clear();kind=null;
     if(!result){api.fx('close');close();return}
     api.fx('chime');
     if(old==='pump')accept('pump');else accept('rail',result)
   }
   function warn(line){warning=line;api.fx('empty');announce()}
   function key(code){
     if(!kind)return;
     const k=api.ok(code)?'E':code.replace(/^Key/,'');
     if(!['W','A','S','D','E','X','R'].includes(k))return;
     const pump=kind==='pump',n=pump?2:3,i=device.cursor,v=device.levels;
     warning='';
     if(k==='X')return end(null);
     if(k==='E'){
       if(pump){
         if(v.every(a=>a===goal))return end(true);
         return warn('Still under load. Move steam from the high gauges to the low ones.')
       }
       if(route())return end(route());
       if(bridgeOut&&v[0]<0&&v[1]>0&&v[2]<0)return warn(status());
       return warn(v[0]>0?'The lower spur is blocked. Switch the first lever up.':
         v[1]<0?'The top spur is blocked. Switch the second lever down.':'Choose a line with the third lever.')
     }
     if(k==='R'){
       device=work[kind]=blank();phase=[0,0];api.fx('turn')
     }else if(k==='A'||k==='D'){
       device.cursor=(i+(k==='A'?-1:1)+n)%n;api.fx('detent')
     }else if(pump){
       const src=k==='W'?i:i+1,dst=k==='W'?i+1:i;
       if(!v[src])return warn('That tank is empty. Turn the other way.');
       if(v[dst]===high)return warn('That tank is full. Turn the other way.');
       v[src]--;v[dst]++;phase[i]+=(dst-src)*PI/3;
       api.fx('detent');
       if(v[src]===goal||v[dst]===goal)api.fx('pipe:'+(v[src]===goal?62:69))
     }else{
       const side=k==='W'?-1:1;
       if(v[i]===side)return warn('Already set to the '+(side<0?'upper':'lower')+' line.');
       v[i]=side;api.fx('turn')
     }
     changed();announce()
   }
   function state(){
     return kind?{kind,cursor:device.cursor,work:device.levels.slice(),msg:warning,route:route()}:null
   }


   // Art is sampled from the workshops and pump house in the world.
   function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))}
   function glow(x,y,r,color){
     const g=c.createRadialGradient(x,y,1,x,y,r);
     g.addColorStop(0,color+'a8');g.addColorStop(.55,color+'54');g.addColorStop(1,color+'00');
     box(x-r,y-r,2*r,2*r,g)
   }
   function disc(x,y,r,color){
     c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=color;c.fill()
   }
   function rim(x,y,r,color,w){
     c.beginPath();c.arc(x,y,r,0,2*PI);c.lineWidth=w;c.strokeStyle=color;c.stroke()
   }
   function bolt(x,y){
     disc(x,y,5,palette.k);disc(x,y,3,palette.j);
     box(x-2,y-2,3,3,palette.p)
   }
   function wheel(x,y,n){
     const {gold,mint,ink,type}=ui,hot=device.cursor===n;
     if(hot)glow(x,y,99,'#ffad45');
     disc(x,y,56,ink);
     rim(x,y,55,hot?gold:'#926444',hot?4:2);
     c.save();c.translate(x,y);
     c.rotate(api.reduced?phase[n]:angle[n]);
     c.beginPath();c.arc(0,0,50,0,PI*2);c.clip();
     c.drawImage(im.tideWorks,172,392,102,102,-50,-50,100,100);
     c.restore();
     if(!hot)disc(x,y,50,'#2316346e');
     bolt(x,y);
     type('Valve '+(n+1),x,y+76,hot?gold:'#bfb5c7',.5,160,2);
     if(!hot)return;
     // Keep both transfer directions visible, even with motion disabled.
     for(const dir of [-1,1]){
       const x0=x+dir*57;
       type(dir===1?'W':'S',x+dir*20,y-91,gold,.5,22,2);
       box(x0-(dir>0?25:1),y-86,28,4,mint);
       for(let j=0;j<4;j++)for(const dy of [-1,1])
         box(x0-dir*j*3,y-86+dy*j*3,5,4,mint)
     }
   }
   function tank(x,n){
     const {mint,gold,ink,paper,banner,gradient}=ui;
     const value=device.levels[n],v=api.reduced?value:fill[n],h=round(18*v);
     const on=value===goal;
     if(on)glow(x,290,147,'#1ccfbb');
     box(x-54,175,108,186,ink);
     // Engraved, ribbed vertical supports behind the sight glass.
     for(const d of [-1,1]){
       const sx=x+d*51-6;
       gradient(sx,183,12,169,[[0,'#571d24'],[.27,'#ffd37f'],[.57,'#c67042'],[1,'#632a2e']],true);
       for(let j=0;j<9;j++)box(sx,196+j*18,13,2,'#311123');
       for(const dy of [191,335]){
         box(sx-4,dy-7,20,15,'#4b2530');box(sx-3,dy-6,18,10,'#ac5b2f');
         bolt(sx+6,dy)
       }
     }
     gradient(x-41,191,82,148,[[0,'#384860'],[.24,'#193346'],[.49,'#0a111f'],[1,'#0f253b']],true);
     const surface=336-h;
     if(h){
       gradient(x-41,surface,82,h,[[0,'#175270'],[.14,'#37caba'],[.44,'#048b92'],[.81,'#126789'],[1,'#103259']],true);
       box(x-41,surface,82,3,on?mint:'#95e6f5');
       for(let i=0;i<10;i++){
         const px=x-24+(i*31)%54;
         const y=(i*49+t*(12+3*(i%5)))%149;
         if(y+6>h||y<4)continue;
         box(px,336-y,i%2?4:3,3,i%3?'#d0ffff9c':'#dbfff488')
       }
     }
     gradient(x-41,191,82,147,[[0,'#ceffff1c'],[.11,'#eeffff78'],[.22,'#eeffff31'],
       [.34,'#eeffff00'],[.85,'#050a2855'],[1,'#ccebff61']],true);
     for(let k=0;k<=8;k++)for(const d of [-1,1]){
       const len=k===goal?23:k%2?10:16;
       const y=335-k*18;
       box(x+(d===1?42-len:-42),y,len,k===goal?4:2,k===goal?gold:'#e2f4ff9c')
     }
     for(const dx of [-1,1])for(let i=0;i<6;i++)
       box(x+dx*(69-i*2)-1,253+2*i,3,22-4*i,gold);
     const cap=atlas().cap;
     blit(c,cap,x,193,130,34);blit(c,cap,x,368,130,34);
     banner(String(value),x,407,35,on?mint:paper,118,.5)
   }
   function pump(){
     const {gradient}=ui;
     const span=574;
     box(193,245,span,43,palette.k);
     gradient(193,249,span,34,[[0,'#762927'],[.14,'#ca6131'],[.32,'#ffdc8f'],
       [.4,'#e38c44'],[.63,'#ac4b2f'],[.9,'#6c2730'],[1,'#3e1627']]);
     for(const x of [269,402,556,689]){
       box(x,243,14,46,palette.k);
       gradient(x+3,245,8,40,[[0,'#86778b'],[.28,'#f2decb'],[.51,'#9d8c7c'],[1,'#3b3350']]);
       bolt(x+7,266)
     }
     for(let i=0;i<3;i++)tank(193+i*287,i);
     wheel(336,266,0);wheel(623,266,1)
   }
   // Switches I and II choose between a buffer and a connected line. At
   // III both lines are live. Follow the same branches for the light trace.
   const forks=[[181,280],[382,214],[602,282]];
   const rails=[
     [26,280,181,280],
     [181,280,382,214],[181,280,382,362],
     [382,214,573,156],[382,214,602,282],
     [602,282,758,208],[602,282,758,356]
   ];
   function drawRails(){
     const layer=document.createElement('canvas');
     layer.width=960;layer.height=540;
     const b=layer.getContext('2d');
     b.imageSmoothingEnabled=false;
     const curves=rails.map(([x,y,end,r])=>{
       const path=new Path2D();
       path.moveTo(x,y);
       path.bezierCurveTo(x+(end-x)*.45,y,x+(end-x)*.55,r,end,r);
       return path
     });
     // Space the sleepers along the curve and keep them perpendicular.
     rails.forEach(([x,y,end,r],i)=>{
       const count=round(Math.hypot(end-x,r-y)/15);
       b.strokeStyle='#100c1b';b.lineWidth=34;b.stroke(curves[i]);
       for(let k=1;k<count;k++){
         const p=k/count,blend=p*p*(3-2*p);
         const a=1.35*p-.35*blend;
         b.save();b.translate(x+(end-x)*a,y+(r-y)*blend);
         const rate=6*p*(1-p);
         b.rotate(Math.atan2((r-y)*rate,(end-x)*(1.35-.35*rate)));
         b.drawImage(atlas().sleeper,-5,-21,10,42);b.restore()
       }
     });
     for(const [width,col] of [[26,palette.k],[23,'#8e7e80'],[20,palette.d],[16,palette.b],[13,'#181325']]){
       b.strokeStyle=col;b.lineWidth=width;
       for(const path of curves)b.stroke(path)
     }
     return {layer,curves}
   }
   function point(n){
     const [x,y]=forks[n],side=api.reduced?device.levels[n]:levers[n];
     const {ink,paper,gold,mint,banner}=ui,on=device.cursor===n;
     const target=side*(PI*.21);
     if(on){glow(x,y,69,'#ffb04c');rim(x,y,34,gold,3)}
     disc(x,y,26,ink);
     disc(x,y,23,palette.j);
     rim(x,y,20,palette.n,2);
     disc(x,y,17,palette.v);
     for(let i=0;i<4;i++)bolt(x+round(21*cos(i*PI/2)),y+round(21*sin(i*PI/2)));
     c.save();c.translate(x,y);c.rotate(target);
     box(0,-7,43,14,ink);box(0,-4,43,8,palette.d);box(0,-4,41,3,palette.f);
     disc(44,0,14,ink);disc(44,0,11,on?palette.m:palette.s);
     disc(42,-2,8,on?gold:palette.t);disc(40,-4,4,paper);
     c.restore();
     disc(x,y,13,ink);disc(x,y,10,on?gold:palette.m);
     disc(x,y,6,palette.i);disc(x-2,y-2,4,paper);
     if(on){
       for(let i=0;i<6;i++)box(x-2*i,y-54+2*i,2+i*4,3,mint)
     }
     banner(['I','II','III'][n],x,y+66,24,on?gold:paper,61,.5)
   }
   function rail(){
     const {paper,mint,gold,ink,banner,type}=ui;
     tracks??=drawRails();c.drawImage(tracks.layer,0,0);
     const [a,b,z]=device.levels;
     const live=[0,a<0?1:2];
     if(a<0){
       live.push(b<0?3:4);
       if(b>0&&z)live.push(z<0?5:6)
     }
     c.save();c.lineCap='round';
     const color=route()?mint:gold;
     c.lineWidth=6;c.strokeStyle=route()?'#18aca3':'#c76819';
     for(const i of live)c.stroke(tracks.curves[i]);
     c.setLineDash([10,10]);c.lineDashOffset=-t*36;
     c.lineWidth=3;c.strokeStyle=color;
     for(const i of live)c.stroke(tracks.curves[i]);
     c.restore();
     for(const [x,y] of [[573,156],[382,362]]){
       c.save();c.translate(x,y);c.rotate(-PI/2);
       blit(c,atlas().buffer,0,15,48,30);c.restore();
       for(const d of [-1,1])for(let n=-3;n<=3;n++)
         box(x+25+3*n,y+d*3*n-2,5,5,'#ff785d')
     }
     for(let n=0;n<3;n++)point(n);
     cart(c,77,280,90);
     type('Platform',78,309,paper,.5,115);
     for(let i=0;i<2;i++){
       const y=i?356:208,on=route()===(i?'seam':'trestle');
       if(on)glow(758,y,60,'#33dfcf');
       disc(758,y,13,ink);disc(758,y,9,on?mint:palette.c);disc(756,y-3,3,on?paper:palette.d);
       const blocked=!i&&bridgeOut;
       banner(i?'Crystal Seam':'Chain Trestle',782,y+8,25,blocked?'#baabb4':on?mint:paper,153);
       if(blocked)type('Bridge out',782,y+23,'#ffab84',0,153)
     }
   }
   function draw(){
     if(!kind)return;
     ui??=MenuInk(c,im);
     const {gold,mint,paper,type,sweep,gradient,headline,keys}=ui;
     const wells=kind==='pump';
     c.save();
     c.imageSmoothingEnabled=true;
     c.drawImage(im.copperUpper,...(wells?[841,5]:[5,476]),825,459,0,0,960,540);
     gradient(0,0,960,540,[[0,'#07051999'],[.22,'#100922ce'],[.5,'#08071cba'],
       [.8,'#09061aeb'],[1,'#050414']]);
     sweep(1,-92,75,658,96,-.045);
     headline(wells?'Pressure relay':'Signal box',37,60,480,56,-.045);
     type(wells?'PUMP WELLS':'SORTING TRACKS',918,43,gold,1,300,3);
     type(wells?'Move steam between the tanks. Bring all three gauges to 4.':
       'Trace the lit rail. Avoid the two buffers marked with a cross.',480,106,paper,.5,896);
     c.imageSmoothingEnabled=false;
     if(wells)pump();else rail();
     type(status(),480,438,warning?'#ffab84':mint,.5,891);
     const controls=wells?[['A D','Valve'],['W','Send right'],['S','Send left'],['E','Release']]:
       [['A D','Lever'],['W','Upper line'],['S','Lower line'],['E','Set route']];
     keys([...controls,['R','Reset'],['X','Back']],491);
     c.restore()
   }
   return {open,key,tick,draw,state}
 };
})();

