// Morrow, a company of undertakers sharing a single coat.
// The eight production paintings are in assets/morrow.png. All keys are
// ground-relative. The spores have their own paths and depth ordering.
'use strict';
module.exports=function buildMorrow({sheet,createCanvas}){
 const {PI,sin,cos,round:R}=Math,rad=PI/180;
 const ink='#1e1025',velvet='#372039';
 // Partition the drawing at pixel centres along the cuffs, gills and braid.
 // Build time only. In game these parts are baked into BattleCels.
 function cut(index,contours){
   const art=createCanvas(160,144),g=art.getContext('2d');
   g.drawImage(sheet,index%4*160,(index>>2)*144,160,144,0,0,160,144);
   const src=g.getImageData(0,0,160,144),bits={body:art};
   for(const [key,p] of Object.entries(contours)){
     const canvas=createCanvas(160,144),part=canvas.getContext('2d'),image=part.createImageData(160,144);
     for(let k=0;k<160*144;k++){
       const offset=k*4;
       if(!src.data[offset+3])continue;
       const x=k%160+.5,y=(k/160|0)+.5;
       let inside=false;
       for(let a=0,b=p.length-2;a<p.length;b=a,a+=2){
         if((p[a+1]>y)!==(p[b+1]>y)&&x<(p[b]-p[a])*(y-p[a+1])/(p[b+1]-p[a+1])+p[a])inside=!inside
       }
       if(inside){
         image.data.set(src.data.subarray(offset,offset+4),offset);
         src.data[offset+3]=0
       }
     }
     part.putImageData(image,0,0);bits[key]=canvas
   }
   g.putImageData(src,0,0);
   // Eliminate loose fragments along the cuts. Never strip the intentional
   // flecks on the palms, impact lines, or the children themselves.
   for(const [key,piece] of Object.entries(bits)){
     if(['marks','stars','spirit','cap'].includes(key))continue;
     const ctx=piece.getContext('2d'),image=ctx.getImageData(0,0,160,144);
     const d=image.data,seen=new Uint8Array(160*144);
     for(let k=0;k<seen.length;k++){
       if(seen[k]||d[k*4+3]<42)continue;
       const group=[k];seen[k]=1;
       for(let j=0;j<group.length;j++){
         const i=group[j];
         for(const q of [i-159,i-160,i-161,i-1,i+1,i+159,i+160,i+161]){
           if(seen[q]||d[4*q+3]<42)continue;
           seen[q]=1;group.push(q)
         }
       }
       if(group.length<17)for(const i of group)d[i*4+3]=0
     }
     ctx.putImageData(image,0,0)
   }
   return bits
 }
 const idle=cut(0,{
   head:[45,12,113,12,113,60,93,55,86,50,82,53,79,56,74,55,62,56,43,47],
   left:[38,57,68,60,70,68,70,81,67,87,62,98,43,98],
   right:[90,58,114,56,114,103,97,102,94,85,91,76,88,69],
   hem:[87,82,93,81,99,92,111,115,109,123,98,112,86,106,83,89],
   legs:[23,119,54,117,65,101,73,82,79,82,84,91,85,100,111,113,111,142,28,141]
 });
 const guard=cut(1,{
   arms:[47,70,60,67,69,74,72,77,83,69,91,69,99,74,99,81,91,89,85,94,73,92,64,96,48,96],
   head:[31,25,113,25,111,71,88,70,83,69,68,80,49,69],
   hem:[86,94,99,94,124,104,124,123,113,121,101,113,91,110,87,105],
   legs:[29,100,61,98,75,100,84,102,91,107,118,122,119,139,18,139]
 });
 const stagger=cut(2,{
   marks:[46,24,80,26,77,49,46,49],
   head:[82,19,139,14,139,70,105,66,100,56,92,52,87,51,79,49],
   left:[33,46,72,55,72,64,62,71,31,74],
   right:[101,57,128,64,125,97,98,96,95,80,90,68],
   hem:[83,82,96,86,103,117,95,118,82,105,75,103],
   legs:[16,114,40,97,52,87,62,76,70,78,70,95,75,105,86,108,105,140,16,140]
 });
 const prone=cut(3,{
   head:[13,68,88,73,79,101,77,111,73,110,66,111,63,119,54,121,54,120,47,121,33,123,13,115]
 });
 const cast=cut(4,{
   stars:[32,30,55,34,53,50,49,62,44,67,29,66],
   head:[54,17,115,17,116,65,97,57,88,56,83,57,78,63,66,63,57,50],
   hands:[47,65,55,50,69,58,70,69,77,72,75,84,59,92,46,79],
   hem:[91,80,105,77,137,109,130,121,114,111,106,108,103,109,100,106,98,95],
   legs:[39,103,67,91,79,87,90,86,102,94,122,111,136,118,136,144,35,144]
 });
 const kneel=cut(6,{
   stars:[25,77,52,84,54,97,61,99,61,113,23,112],
   head:[65,43,126,43,123,78,106,80,100,81,97,85,91,87,73,89,64,78],
   arms:[45,81,63,81,78,87,90,89,97,89,105,82,114,84,109,92,96,100,78,108,57,113,45,103],
   hem:[102,98,119,97,129,113,143,138,135,138,117,126,113,121,113,112,111,107],
   legs:[52,105,88,103,101,102,110,103,128,106,155,115,158,142,48,142]
 });
 const split=cut(5,{
   head:[64,13,110,13,107,40,103,47,94,50,85,47,81,45,75,48,69,44,62,41],
   left:[34,40,43,40,44,36,57,37,69,48,68,57,58,57,34,52],
   right:[85,48,95,49,114,37,127,40,124,50,116,53,111,57,105,62,95,62,85,57],
   fl:[36,73,64,66,69,65,60,86,51,99,36,96],
   fr:[83,64,101,73,106,85,111,86,107,96,97,94,85,84],
   legs:[67,99,69,83,71,71,78,71,82,85,82,100,80,117,82,134,68,136],
   torso:[63,44,84,43,90,57,85,65,101,78,97,109,82,104,57,102,49,93,55,76]
 });
 // Recover the vertical grain where the source trail crosses one shin.
 const shin=split.legs.getContext('2d');
 shin.clearRect(65,111,6,15);
 for(let j=0;j<8;j++)shin.putImageData(shin.getImageData(71,110+j%3,10,1),71,112+j);
 const smile=cut(7,{
   spirit:[29,7,71,8,70,28,59,37,29,36],
   head:[74,8,125,9,127,49,103,50,99,46,92,42,82,46,73,42],
   left:[39,35,59,37,73,49,74,64,68,66,52,60,36,46],
   right:[91,46,103,49,127,68,126,88,104,87,96,69,89,60],
   hem:[87,71,99,80,113,109,102,115,89,104,85,91],
   legs:[43,114,73,98,76,70,83,70,90,93,113,114,112,139,46,141]
 });
 // The spirit and its tail separate so it can turn tightly in the air.
 const spirit=smile.spirit;
 // Separate the fingertips from the faint halo just above the sleeve.
 smile.body.getContext('2d').clearRect(0,0,72,36);
 const {cap:child}=cut(5,{cap:[27,16,55,16,53,30,44,35,39,34,35,31,28,30]});
 const {cap:bud}=cut(5,{cap:[115,51,143,49,140,73,121,71,119,67]});
 const {cap:sprout}=cut(5,{cap:[31,97,53,97,54,112,50,117,41,119,33,113]});
 function draw(c,clip,i,n){
   const t=2*PI*i/n;
   function move(x,y,a,fn,dx=0,dy=0){
     c.save();c.translate(x+R(dx),y+R(dy));c.rotate(a*rad);
     c.translate(-x,-y);fn();c.restore()
   }
   function part(art,x=0,y=0,a=0,dx=0,dy=0){
     move(x,y,a,()=>c.drawImage(art,0,0),dx,dy)
   }
   function box(x,y,w,h,k=velvet){c.fillStyle=k;c.fillRect(R(x),R(y),w,h)}
   // Repaint the leg surfaces hidden behind the embroidered tails. Anchor
   // these in the original leg layer so a gust never pulls a boot off.
   function stitch(x,y,u,v,w,k){
     const steps=Math.max(Math.abs(u-x),Math.abs(v-y));
     for(let j=0;j<=steps;j++)box(x+(u-x)*j/steps,y+(v-y)*j/steps,w,w,k)
   }
   function spore(x,y,k=1){
     box(x-k,y,k*2+1,1,'#bd68fe');
     box(x,y-k,1,k*2+1,'#e09aff');
     box(x,y,1,1,'#fff6e0')
   }
   function pose({lean=0,nod=0,left=0,right=0,wind=0,y=0,blink=false}={}){
     part(idle.legs);
     move(80,85,lean,()=>{
       box(71,78,12,10);box(72,48,8,12,ink);
       box(69,64,4,12);box(86,64,4,5);box(84,83,5,12);
       part(idle.left,69,67,left);
       part(idle.hem,86,85,wind);
       part(idle.body);
       move(77,54,nod,()=>{
         part(idle.head);
         if(blink){box(74,43,5,2,'#924f5f');box(75,44,4,1,ink)}
       });
       part(idle.right,91,65,right);
     },0,y)
   }
   function cover(lean,nod,arms,wind,y=0){
     part(guard.legs);
     move(82,101,lean,()=>{
       box(75,89,11,14);box(88,95,6,8);box(64,72,25,17,ink);
       part(guard.hem,91,99,wind);part(guard.body);
       part(guard.head,77,72,nod);part(guard.arms,76,83,arms)
     },0,y)
   }
   function flinch(lean,nod,left,right,wind,lines=false){
     part(stagger.legs);
     move(68,82,lean,()=>{
       box(62,77,6,4);box(87,45,7,12,ink);box(80,86,6,12);
       box(68,59,7,5);box(90,63,11,9);
       part(stagger.left,71,60,left);part(stagger.hem,83,86,wind);
       part(stagger.right,95,67,right);part(stagger.body);part(stagger.head,93,51,nod);
       if(lines)part(stagger.marks)
     })
   }
   function down(nod){
     box(55,104,20,13,ink);part(prone.body);part(prone.head,76,100,nod)
   }
   function gather(lean,nod,wind,arms,y=0){
     stitch(89,92,104,106,11,ink);
     stitch(89,92,104,106,8,velvet);
     stitch(90,93,107,108,4,'#48283e');
     part(cast.legs);
     move(83,88,lean,()=>{
       box(76,84,11,12);box(76,58,9,10,ink);box(95,82,7,12);
       box(73,73,5,10);
       part(cast.hem,96,79,wind);
       part(cast.body);part(cast.head,79,58,nod);part(cast.hands,75,77,arms);
       part(cast.stars,46,53,-2*arms,0,-arms*.3)
     },0,y)
   }
   function fire(lean,nod,arms,wind,y=0){
     stitch(106,116,133,122,10,ink);
     stitch(105,116,135,123,7,velvet);
     stitch(113,118,139,125,4,'#47263b');
     box(113,114,12,14,velvet);
     part(kneel.legs);
     move(108,104,lean,()=>{
       box(104,100,11,8);box(112,99,7,13);box(97,78,8,12,ink);
       box(102,85,10,9);part(kneel.hem,118,104,wind);part(kneel.body);
       part(kneel.head,98,82,nod);part(kneel.arms,108,87,arms)
     },0,y)
   }
   // The three children travel on offset helices. Clip at the coat when
   // behind its silhouette. Leave short, narrowing paths of spores.
   function colony(age,y,tilt,arm,turn,hem){
     function orbit(j,lag){
       const u=age-lag,a=u*4.9+j*PI*2/3;
       const spread=27+29*sin(PI*u),cx=80+spread*cos(a),cy=78-50*u+27*sin(a)+j*12;
       return [R(cx),R(cy),sin(a)]
     }
     function floaters(front){
       for(let j=0;j<3;j++){
         const [cx,cy,z]=orbit(j,0);
         if((z>=0)!==front)continue;
         const [art,x,y]=[[child,41,26],[bud,126,63],[sprout,42,108]][j];
         for(let l=10;l>=2;l--){
           const [u,v]=orbit(j,l*.011),w=l<6?3:1;
           box(u-1,v+1,w,w,'#c885fc');if(l<=6)box(u,v+1,1,2,'#f5caff')
         }
         part(art,x,y,16*cos(5*age+j*2),cx-x,cy-y);
         spore(cx-8,cy+10,1)
       }
     }
     move(77,62,0,()=>{
       floaters(false);
       move(77,70,tilt,()=>{
         box(70,68,13,23);
         box(69,69,19,7);box(68,45,22,10);box(74,38,7,12,ink);
         part(split.legs,76,72,turn/2);
         part(split.fl,68,72,-hem);
         part(split.fr,84,70,hem);
         part(split.left,68,52,-arm);part(split.right,88,51,arm);
         part(split.torso);
         part(split.head,79,40,-turn)
       });
       floaters(true)
     },0,y)
   }
   function salute(lean,arm,wrist,nod,wind,bob,familiar=true){
     part(smile.legs);
     move(81,76,lean,()=>{
       box(74,71,12,13);box(81,39,8,12,ink);box(71,50,24,9);box(86,76,2,9);
       part(smile.right,94,54,wrist);part(smile.hem,90,78,wind);part(smile.body);
       part(smile.head,86,43,nod);
       move(73,58,arm,()=>{
         part(smile.left);
         if(familiar){
           part(spirit,57,25,-arm-lean+3*sin(t),0,bob);
           spore(44,27-bob,1)
         }
       });
     })
   }
   const lower=[
      {},
      {lean:-2,nod:2,left:9,right:-13,wind:-5,y:2},
      {lean:-6,nod:-2,left:18,right:1,wind:-11,y:3},
      {lean:-8,nod:-3,left:32,right:16,wind:-14,y:4}
   ];
   switch(clip){
     case 'idle':
       pose({lean:1.4*sin(t),nod:2.6*sin(t+.73),left:7*sin(t-.1),right:6*sin(t-.7),
         wind:5*sin(2*t)+3*sin(t),y:1.1*sin(t+.45),blink:i===18});
       if(i>=5&&i<17)spore(106+R((i-6)*.44+2*sin(t*2)),92-2*(i-5),i===9?2:1);
       break;
     case 'brace':
       if(i<3)pose(lower[i+1]);
       else cover(...[[6,6,-10,-12,-4],[-4,-2,-4,-10],[0,-6,3,-4,1],[0,0,0,0]][i-3]);
       break;
     case 'guard':
       cover(1.4*sin(t),3*sin(t+.2),5*sin(t),-6*sin(t-.6),1.2*sin(t));
       break;
     case 'block':
       cover(...[[1,-2,2,-7],[6,-7,6,-12,2],[9,-9,8,-9,2],[4,-5,3,-4,1],[-3,1,-4,3],[0,0,0,1]][i]);
       break;
     case 'attack':
       if(i<2)pose(lower[i*2]);
       else if(i<4)gather(...[[4,-8,-6,-12,-1],[-4,2,-13,2]][i-2]);
       else if(i<11){
         fire(...[[-7,11,-2,-7,-1],[-6,6,4,-9,-1],[-1,0,7,-5,1],
           [2,-2,5,-7,1],[4,-3,1,-1],[1,-2,0,1],[-4,3,-6,0,-3]][i-4]);
         if(i<8)part(kneel.stars,45,100,3*(i-4),-13-(i-4)*9,-14+(i-4)*3)
       }else pose([{lean:-11,nod:-5,left:19,right:25,wind:-12,y:4},lower[3],lower[2],lower[1],{}][i-11]);
       break;
     case 'skill':
       if(i<2)pose(lower[i*2]);
       else if(i<4)gather(...[[-2,-8,-8,-7,2],[4,-4,-15,8]][i-2]);
       else if(i<13){
         const action=[[0,-6,28,-6,12],[-6,-4,16,-3,8],[-12,0,2,0,1],[-16,3,-8,2,-3],
           [-17,4,-16,4,-8],[-16,3,-11,5,-11],[-12,1,-6,3,-6],[-6,0,5,0,1],[-2,-3,20,-1,8]];
         colony((i-4)/8,...action[i-4])
       }else if(i===13)cover(-4,-4,-2,-10,0);
       else pose(i===14?lower[2]:{});
       break;
     case 'tonic':
       if(i<2)pose(lower[i]);
       else if(i<11){
         const arm=[-53,-26,-2,17,31,36,29,4,-22][i-2];
         salute(-2,arm,10*sin(t),arm*.24,8*sin(t),0,false)
       }else pose([lower[2],lower[1],{}][i-11]);
       break;
     case 'hurt':
       if(i===0)pose({lean:12,nod:-4,left:14,right:-13,wind:14});
       else if(i<5)flinch(...[[-6,-8,9,7,1,true],[2,-3,15,-10,4,true],[6,-6,9,-19,10],[0,-8,-8,-8,14]][i-1]);
       else pose([{lean:11,nod:-10,left:-10,right:-4,wind:7,y:2},lower[2],lower[1],{}][i-5]);
       break;
     case 'fall':
       if(i===0)pose({lean:12,nod:-4,left:14,right:-13,wind:14});
       else if(i<3)flinch(...(i===1?[3,-6,5,-10,4,true]:[-8,-6,-7,-19,16]));
       else if(i<5)cover(...(i===3?[9,9,8,3,-3]:[-7,-10,-9,-6,2]));
       else down([16,6,0][i-5]);
       break;
     case 'rise':
       if(i<3)down([0,7,17][i]);
       else if(i<=4)cover(...(i===3?[-9,-12,-10,-12,3]:[-2,0,2,3]));
       else pose(lower[8-i]);
       break;
     case 'win':
       if(i<2)pose(lower[i*2]);
       else if(i<4)gather(...[[-6,-8,-11,-3,1],[2,-5,-4,13]][i-2]);
       else salute(...[[-1,-38,5,-5,-7,1],[3,-14,-5,-2,9,-2],[4,11,-9,4,11,-5],
         [2,9,-5,2,4,-7],[1,3,-2,0,1,-4],[0,0,0,0,0,0]][i-4]);
       break;
     case 'cheer':
       salute(1.8*sin(t),4*sin(t),-5*sin(t+.3),-2*cos(t),6*sin(t+.25),3*sin(t-.4));
       break;
     default:throw Error('Morrow has no '+clip+' clip')
   }
 }
 return draw
}
