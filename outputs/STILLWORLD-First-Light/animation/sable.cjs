// Sable • a surveyor who looks down at a chart before sighting along her finger.
// All joints are specified in pixels on the eight 160 x 144 paintings. Splitting
// on pixel centres keeps the gold piping and the curls free of mask fringes.
module.exports=function buildSable({sheet,createCanvas}){
 const {sin,cos,PI,round:R}=Math,turn=PI/180;
 const W=160,H=144;
 function cut(index,masks){
   const canvas=createCanvas(W,H),src=canvas.getContext('2d');
   src.drawImage(sheet,index%4*W,(index>>2)*H,W,H,0,0,W,H);
   const data=src.getImageData(0,0,W,H);
   const layers={core:canvas};
   for(const [name,p] of Object.entries(masks)){
     const art=createCanvas(W,H),g=art.getContext('2d'),piece=g.createImageData(W,H);
     for(let k=0;k<W*H;k++){
       if(!data.data[k*4+3])continue;
       const x=k%W+.5,y=Math.floor(k/W)+.5;
       let inside=false;
       for(let a=0,b=p.length-2;a<p.length;b=a,a+=2){
         if((y<p[a+1])===(y<p[b+1]))continue;
         if(x<(p[b]-p[a])*(y-p[a+1])/(p[b+1]-p[a+1])+p[a])inside=!inside;
       }
       if(inside){
         piece.data.set(data.data.subarray(k*4,k*4+4),k*4);
         data.data[k*4+3]=0
       }
     }
     g.putImageData(piece,0,0);layers[name]=art
   }
   src.putImageData(data,0,0);
   return layers
 }
 const ready=cut(0,{
   lock:[42,36,69,34,70,43,65,51,60,54,70,55,65,60,56,61,50,69,50,61,44,60],
   mane:[91,41,118,42,119,75,105,76,102,72,92,70,89,63],
   head:[41,23,120,23,114,68,101,70,89,69,86,69,83,72,74,70,65,73,57,78,41,77],
   cuff:[40,76,62,76,65,82,74,86,72,92,60,96,40,91],
   hand:[98,82,106,81,114,90,113,99,104,98,102,96,98,93,95,91],
   coat:[106,78,106,72,151,68,151,118,118,118,111,108,114,106,110,99],
   legs:[0,88,68,93,75,103,80,106,84,109,90,107,100,107,108,108,111,116,147,138,147,144,0,144]
 });
 const brace=cut(1,{
   mane:[88,55,117,52,115,84,95,81,91,80],
   head:[40,44,101,42,98,79,84,80,74,88,70,86,66,81,67,79,59,76,56,84,40,84],
   cuff:[45,74,57,74,69,78,71,87,82,91,84,98,73,101,62,100,48,96],
   coat:[100,85,142,84,140,135,112,131,115,119,110,111,105,104],
   base:[37,98,80,101,84,118,99,121,111,126,130,122,130,145,36,145]
 });
 const recoil=cut(2,{
   accents:[50,24,72,24,72,48,52,48],
   arm:[26,54,56,52,66,68,70,74,62,78,43,76,26,66],
   head:[70,24,130,24,130,90,94,77,86,69,73,67,67,59,60,53],
   boot:[3,94,25,92,41,103,32,123,6,123],
   leg:[22,128,49,111,57,119,52,140,24,140],
   cape:[84,113,87,109,88,100,92,99,112,98,130,100,130,132,59,134,67,107,80,103]
 });
 const recovery=cut(2,{
   accents:[50,24,72,24,72,48,52,48],
   upper:[30,22,134,22,134,119,111,119,106,110,95,108,91,104,79,104,74,104,64,100,57,94,49,85,45,79,24,75]
 });
 const down=cut(3,{
   head:[17,85,80,86,81,108,70,111,64,122,56,126,41,125,36,122,21,125]
 });
 const chart=cut(4,{
   head:[54,10,121,10,122,58,100,58,92,53,89,53,80,55,74,56,60,54],
   hands:[41,50,63,50,79,61,76,70,81,70,86,79,71,81,58,80,45,73],
   coat:[99,63,133,66,133,120,100,118,97,108,98,102,95,92,88,82,90,78],
   legs:[30,97,72,101,87,100,98,103,108,135,36,141]
 });
 const aim=cut(5,{
   compass:[35,19,74,19,73,50,62,51,55,60,32,60],
   head:[73,10,139,10,140,67,120,60,109,56,104,53,91,55,87,52,82,52,73,51],
   arm:[54,50,69,50,91,54,93,61,88,63,79,65,71,61,56,62],
   hands:[62,65,83,64,94,60,95,67,91,69,91,78,79,84,71,90,63,82],
   coat:[120,65,155,67,155,124,135,115,119,115,118,106,121,101,119,91,112,80,109,72],
   legs:[60,94,81,91,95,94,110,99,118,105,118,113,136,137,64,142]
 });
 const release=cut(6,{
   head:[56,13,118,11,122,63,110,60,92,52,87,53,81,53,76,52,64,53,56,48],
   arm:[31,45,50,47,69,54,72,59,74,65,64,66,44,61,30,66],
   hands:[91,71,103,75,109,79,108,88,118,91,121,108,100,122,89,103,94,97,98,90],
   coat:[103,60,142,63,142,119,109,116,106,95,106,80,96,72],
   legs:[41,123,58,89,77,92,92,96,101,100,112,139,41,139]
 });
 const victory=cut(7,{
   sparks:[26,13,50,13,50,27,45,30,44,46,26,45],
   arm:[42,11,80,8,68,39,65,45,68,51,63,58,53,51,48,41,41,35],
   head:[60,9,121,9,122,77,105,71,96,65,88,59,77,57,71,58,69,46,63,40],
   hand:[103,64,114,68,110,77,98,86,88,84,85,76,92,75],
   coat:[108,71,136,65,137,126,96,114,100,98,94,85,99,81,108,79],
   legs:[31,94,57,89,71,91,92,96,116,113,115,143,34,143]
 });

 function paint(c,clip,i,n){
   const phase=i/n*PI*2;
   function pivot(x,y,a,body,dx=0,dy=0){
     c.save();c.translate(x+R(dx),y+R(dy));c.rotate(a*turn);
     c.translate(-x,-y);body();c.restore()
   }
   function put(pic,x=0,y=0,a=0,dx=0,dy=0){
     if(!a){c.drawImage(pic,R(dx),R(dy));return}
     pivot(x,y,a,()=>c.drawImage(pic,0,0),dx,dy)
   }
   function rect(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
   function patch(x,y,w,h,k='#201526'){
     rect(x+1,y,w-2,h,k);rect(x,y+1,w,h-2,k)
   }
   function hips(){
     patch(67,94,30,12,'#392030');
     patch(77,99,27,11,'#1e1727');patch(89,101,18,7,'#321f32');
     rect(92,106,10,2,'#372131');rect(98,106,5,1,'#492638');
     rect(87,106,7,1,'#29192d');
     patch(64,97,14,8,'#422735');
     put(ready.legs);
   }
   function glint(x,y,size=1){
     rect(x-size,y,size*2+1,1,'#ffd879');rect(x,y-size,1,size*2+1,'#ffd879');rect(x,y,1,1,'#fffde6')
   }
   // The boots hold their ground. The tunic folds across the top of
   // the legs and the neck stays tucked inside the broad gold collar.
   function stance({x=0,y=0,lean=0,wind=0,nod=0,left=0,right=0,blink=false,cast=null,focus=false}={}){
     hips();
     pivot(80,95,lean,()=>{
       patch(96,79,17,24,'#102033');patch(96,94,18,12,'#241727');
       patch(108,86,8,12,'#162332');
       pivot(107,87,wind,()=>{
         patch(104,98,11,9,'#141a2b');
         put(ready.coat);
       });
       put(ready.core);
       patch(79,68,8,5,'#724032');
       pivot(81,69,nod,()=>{
         patch(88,47,8,21,'#4d1d22');
         put(ready.mane,91,56,wind*.83);
         put(ready.head);
         put(ready.lock,66,51,-wind*.74);
         if(blink){
           rect(72,59,6,2,'#f0a071');rect(73,61,4,1,'#ffbb81');
           rect(72,60,5,1,'#48191e');rect(77,59,1,1,'#34101b')
         }
         if(focus)glint(84,66,1)
       });
       patch(68,84,5,5,'#663d40');
       if(cast){
         const [mode,angle]=cast;
         if(mode==='spell'){
           if(i===4){
             // The leading fingers point first. The palm opens on the snap.
             patch(62,78,9,9,'#341b2b');put(aim.arm,89,58,angle,-21,22)
           }else put(release.arm,70,59,angle,2,22)
         }
         else put(recoil.arm,65,72,angle,8,10)
       }else put(ready.cuff,71,86,left);
       patch(98,83,6,6,'#6a4042');
       put(ready.hand,99,85,right)
     },x,y)
   }
   function cover(d=0,w=0,clamp=0,shift=0,bend=0){
     c.save();c.translate(-7+shift,0);
     patch(73,104,23,15);patch(78,106,24,16,'#322031');
     put(brace.base);
     pivot(88,112,bend,()=>{
     patch(94,87,12,13,'#122232');
     patch(101,102,15,17,'#192433');
     patch(94,94,19,24,'#182031');patch(102,114,16,9,'#111726');patch(111,110,9,10,'#191c29');
     pivot(103,99,w,()=>{
       patch(108,107,13,12,'#151f2e');put(brace.coat)
     });
     put(brace.core);
     patch(84,69,11,10,'#55211e');
     put(brace.mane,91,70,-w*.7);
     put(brace.head,82,80,d);
     patch(73,90,10,8,'#462838');
     put(brace.cuff,79,94,clamp)
     });c.restore()
   }
   function read(frame,x,y,tilt,nod,gesture,wind,chartAngle=0){
     const a=frame===4?chart:frame===5?aim:release;
     hips();
     pivot(80,97,tilt,()=>{
       c.translate(x,y);
       if(frame===4){
         patch(86,72,17,19,'#172535');patch(77,81,8,5,'#342031');patch(55,72,22,15,'#291123');patch(59,79,16,8,'#552633');
         put(a.coat,99,77,wind);put(a.core);
         patch(83,49,8,9,'#995941');put(a.head,84,54,nod);
         patch(68,62,8,15,'#6d3b3f');put(a.hands,78,70,gesture)
       }else if(frame===5){
         patch(109,77,16,25,'#142132');patch(89,65,7,10,'#302031');patch(115,93,14,13,'#1b1b2a');
         put(a.coat,118,77,wind);put(a.core);
         patch(97,51,8,6,'#915548');put(a.head,103,54,nod);
         patch(83,55,8,8,'#422738');patch(80,61,12,10,'#252033');
         put(a.arm,89,58,gesture);
         pivot(90,73,chartAngle,()=>{
           put(a.hands);
           // The same blue route that appears in the sky runs over the paper.
           if(clip==='skill'&&i>=4&&i<=8){
             const xy=[[74,77],[77,74],[80,75],[82,72],[85,71]];
             for(let j=0;j<i-3;j++){
               const [x,y]=xy[j];rect(x,y,2,2,'#446575');rect(x,y,1,1,'#bfffff')
             }
             const [x,y]=xy[i-4];glint(x,y,i===8?3:1)
           }
         })
       }else{
         patch(97,73,15,26,'#102033');patch(106,82,15,12,'#142134');patch(101,92,21,10,'#111624');
         pivot(104,74,wind,()=>{
           // Uncover the lining as the hand carrying the map swings down.
           patch(107,79,13,17,'#152531');
           patch(112,87,15,14,'#16202b');
           patch(110,97,17,6,'#111624');
           patch(112,102,9,5,'#0f1623');
           patch(114,106,6,4,'#b6642c');
           patch(116,105,6,3,'#713c21');
           patch(119,102,5,4,'#af6726');
           rect(121,102,3,1,'#dfa34b');
           put(a.coat)
         });put(a.core);
         patch(81,50,8,6,'#965444');put(a.head,87,54,nod);
         patch(66,56,7,6,'#73403f');put(a.arm,70,59,gesture);
         patch(89,73,13,12,'#2c1827');patch(96,75,6,11,'#6e3736');put(a.hands,98,77,chartAngle)
       }
     })
   }
   function stagger(x,y,lean,nod,arm,kick,cloak){
     pivot(77,95,lean,()=>{
       patch(78,98,19,16,'#141d2a');
       put(recoil.cape,88,103,cloak);put(recoil.core);
       patch(80,63,12,6);put(recoil.head,87,67,nod);
       patch(61,69,7,6);put(recoil.arm,64,72,arm);
       patch(31,101,10,7);put(recoil.boot,36,101,kick);
       patch(47,116,7,5);put(recoil.leg,50,116,-kick*.45)
     },x,y)
   }
   function catchStep(a){
     hips();patch(66,87,20,14,'#452a37');
     pivot(80,97,a,()=>{
       put(recoil.cape,89,99,-8,14,0);
       put(recovery.upper,0,0,0,14,0)
     })
   }
   function prone(tilt=0){
     put(down.core);patch(53,118,8,7);put(down.head,65,118,tilt)
   }
   function rejoice(arm,nod,hand,wind,tilt=0,dip=0,spark=0){
     hips();
     pivot(80,100,tilt,()=>{
       c.translate(4,5+dip);
       patch(93,72,19,26,'#122232');patch(105,78,11,11,'#172232');patch(91,90,16,11,'#131722');
       put(victory.coat,101,89,wind);put(victory.core);
       patch(79,55,8,5,'#8b4430');put(victory.head,82,56,nod);
       patch(59,48,7,8,'#623a35');
       pivot(63,52,arm,()=>{
         put(victory.arm);
         if(spark)glint(68,20,spark)
       });
       patch(89,75,13,9);put(victory.hand,91,80,hand)
     })
   }

   // Acting beats. Contact is cel eight for both casts. Survey holds
   // a bearing until the route is complete, then lets the chart fall.
   const prep=[
     {},
     {lean:2,wind:-4,left:16,right:-10,nod:-3,y:1},
     {lean:6,wind:1,left:27,right:-29,nod:-6,y:2},
     {lean:8,wind:8,left:44,right:-41,nod:-8,y:2}
   ];
   const plunge=[
     null,
     [10,-9,11,6,-15,-7,-14],
     [14,-11,14,9,-5,-15,-17],
     [17,-6,10,8,5,-20,-7],
     [16,-1,5,1,18,-20,4]
   ];
   const rise=[
     {x:-2,y:5,lean:-9,nod:-9,left:35,right:58,wind:-16},
     {x:-2,y:4,lean:-5,nod:-5,left:20,right:45,wind:-8},
     {x:0,y:1,lean:1,nod:4,left:8,right:22,wind:6},
     {x:0,y:-1,lean:1,nod:1,left:3,right:7,wind:7},
     {}
   ];
   switch(clip){
     case 'idle':
       stance({lean:sin(phase)*1.6,y:-1.6*sin(phase),left:sin(phase-.34)*7,
         right:sin(phase-.75)*8,nod:2.4*sin(phase+.4),wind:7*sin(phase*2)+3*sin(phase),
         blink:i===15,focus:i===5||i===6});
       break;
     case 'brace':
       if(i<4)stance(rise[4-i-1]);
       else cover(...[[-5,-13,17,2,4],[-8,8,10,0,-5],[0,0,0,0,0]][i-4]);
       break;
     case 'guard':cover(3*sin(phase),7*sin(phase),5*sin(phase+.25),0,1.6*sin(phase));break;
     case 'block':cover(...[[1,-11,6,0],[6,-17,13,2],[7,-15,10,4],[2,-8,6,3],[-4,8,-3,1],[0,4,1,0]][i]);break;
     case 'attack':
       if(i<4)stance(prep[i]);
       else if(i<12){
         const [lean,angle,wind,nod,y,right]=[
           [-4,27,-12,4,0,-8],[-10,23,-21,8,-1,-18],[-9,19,-18,9,-1,-27],
           [-7,15,-14,5,0,-26],[-5,12,-10,4,0,-22],[-6,9,-9,4,1,-18],
           [-6,5,-5,3,1,-14],[-4,-4,3,2,2,-10]
         ][i-4];
         stance({lean,y,cast:['spell',angle],wind,nod,right,focus:i===4||i===5})
       }else stance([{lean:-4,wind:6,left:-22,nod:-5,y:3},{lean:-2,wind:10,left:-15,nod:-3,y:2},{wind:4,left:-7,y:0},{}][i-12]);
       break;
     case 'skill':
       if(i===0||i===15)stance({wind:i===0?0:2});
       else if(i===1||i===14)stance({left:i===1?24:8,right:i===1?67:35,nod:-7,y:1,wind:5});
       else read(...[
          [4,1,8,-3,-12,13,8],[4,1,8,-2,-6,-6,2],
          [5,-19,10,-1,-1,0,-8,8],[5,-19,9,-3,4,4,-17,1],
          [5,-19,8,-4,4,6,-22,-4],[5,-19,8,-3,5,8,-18,-6],
          [5,-19,8,-2,4,9,-11,-9],
          [6,0,8,-6,6,12,-14,-18],[6,0,9,-4,4,7,-19,-4],
          [6,0,10,-2,1,-3,-13,7],[6,1,11,1,-4,-20,1,14],
          [5,-19,12,-1,-4,-31,9,-44]
       ][i-2]);
       break;
     case 'tonic':
       if(i<3)stance(prep[i]);
       else if(i<11){
         const arc=[20,39,48,42,31,17,4,-13][i-3];
         stance({lean:-3,cast:['lift',arc],wind:sin(i*.7)*9,nod:arc*.14,right:24*sin((i-3)*.36),y:i===5?-2:0});
       }else stance([{left:-28,y:3,wind:-7,nod:-5},{left:-14,y:1,wind:4,nod:-4},{}][i-11]);
       break;
     case 'hurt':
       if(i===0)catchStep(-9);
       else if(i<=4)stagger(...plunge[i]);
       else if(i===5)catchStep(-15);
       else stance([{x:3,y:4,lean:6,left:-17,right:6,wind:6,nod:-7},
         {x:0,y:2,lean:-3,left:-8,right:4,wind:-5,nod:-3},{}][i-6]);
       break;
     case 'fall':
       if(i===0)catchStep(-9);
       else if(i<3)stagger(...plunge[i*2]);
       else if(i===3)catchStep(-19);
       else if(i===4)cover(-4,-9,3,2,-6);
       else if(i===5)cover(-17,10,16,2,-39);
       else prone(i===6?9:0);
       break;
     case 'rise':
       if(i<2)prone(i*14);
       else if(i<4)cover(...[[-14,13,10,2,-33],[0,-7,8,0,-7]][i-2]);
       else stance(rise[i-4]);
       break;
     case 'win':
       if(i<2)stance({nod:-6,y:i*3,left:12*i,wind:5*i});
       else if(i<4)read(4,0,13-i,-1,8,(i-2)*10,-8);
       else rejoice(...[[-51,-17,12,4,-4,3],[-25,-8,5,-5,-2,1],[-4,-1,-3,-15,1,-1,2],
          [9,5,-9,-12,3,-2,4],[5,3,-4,-6,1,-1,2],[0,0,0,0,0,0]][i-4]);
       break;
     case 'cheer':rejoice(sin(phase)*8,3*sin(phase-.55),-11*sin(phase),9*sin(phase-.2),0,-1.5*sin(phase),i===2?2:i===3?1:0);
       break;
     default:throw new Error('Sable has no '+clip+' clip');
   }
 }

 // Sample each hinged part on a doubled grid before resolving to source
 // pixels, so a one-pixel cuff or earring survives a change of angle.
 const buffer=createCanvas(384,352),g=buffer.getContext('2d');
 g.imageSmoothingEnabled=false;g.scale(2,2);g.translate(16,24);
 const target=createCanvas(192,176),b=target.getContext('2d');

 return function draw(ctx,clip,i,n){
   g.clearRect(-16,-24,192,176);paint(g,clip,i,n);
   const raw=g.getImageData(0,0,384,352).data;
   const out=b.createImageData(192,176),d=out.data;
   for(let y=0;y<176;y++)for(let x=0;x<192;x++){
     const j=(y*192+x)*4,z=(y*384+x)*8;
     let r=0,green=0,bl=0,a=0;
     for(const k of [z,z+4,z+1536,z+1540]){
       const v=raw[k+3];r+=raw[k]*v;green+=raw[k+1]*v;bl+=raw[k+2]*v;a+=v
     }
     if(a<320)continue;
     const bias=raw[z+3]*3;
     d[j]=(r+bias*raw[z])/(a+bias);d[j+1]=(green+bias*raw[z+1])/(a+bias);
     d[j+2]=(bl+bias*raw[z+2])/(a+bias);d[j+3]=Math.min(255,a/3)
   }
   // Clear loose flecks from the original star and speed lines where
   // the cut crosses an outline. Keep marks connected at a diagonal.
   const seen=new Uint8Array(192*176);
   for(let k=0;k<seen.length;k++){
     if(seen[k]||d[k*4+3]===0)continue;
     const stack=[k];seen[k]=1;
     for(let t=0;t<stack.length;t++){
       const p=stack[t];
       for(const j of [p-1,p+1,p-193,p-192,p-191,p+191,p+192,p+193]){
         if(seen[j]||!d[j*4+3])continue;
         seen[j]=1;stack.push(j)
       }
     }
     if(stack.length<34)for(const p of stack)d[p*4+3]=0
   }
   b.putImageData(out,0,0);ctx.drawImage(target,-16,-24)
 }
}
