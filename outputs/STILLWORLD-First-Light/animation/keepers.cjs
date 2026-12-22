// Rebuild with node animation/keepers.cjs (requires @napi-rs/canvas).
// Counter staff share the town residents' 64 x 96 field grid. Idle poses
// face south, with planted boots at (32,90). Thirty-two frames at 8 fps.
// The actions are posed in whole pixels. Forearms meet the tools at the
// wrist even when a shoulder dips or a hand changes its grip.
'use strict';
const {loadImage,createCanvas}=require('@napi-rs/canvas');
const fs=require('node:fs'),path=require('node:path');
const file=id=>path.resolve(__dirname,'../assets/'+id+'.png');
const {sin,cos,PI,round:R,min,max,floor,abs}=Math;
const width=64,height=96,count=32,names=['nell','moss','rue','tansy'];
const ink='#181026',shadow='#322138',paper='#ffedbc',cream='#fff7dc';
const brass=['#512333','#904526','#c97527','#eeae48','#ffdb7e','#fff4bd'];
const linen=['#4d344e','#825a64','#bd8971','#e2b38d','#f1d7ad','#fff5d5'];
const wine=['#3a152f','#681830','#912234','#bb3334','#de5134','#f88941'];
const sea=['#10152f','#192c50','#244c78','#367bb1','#69b6cf','#cbf2e8'];
const herb=['#152131','#193c38','#216049','#3c8956','#84bf72','#bfe4a3'];
const plum=['#261931','#49234b','#723663','#8e4670','#bf7086','#f7a476'];
const oak=['#31162b','#502033','#78352c','#a45936','#d38958','#ffd887'];
const skin=['#401b2b','#7f3432','#ac5237','#db7a49','#fcad6e','#ffcf91'];
const inkpot=['#161122','#2a1c30','#463044','#6c4652','#a16c54','#db9a61'];
const gray=['#1d1831','#3f3049','#60586a','#837880','#b4a8a6','#e8d4bd'];
const ash=['#241939','#433453','#69596b','#9b8693','#d3baa7','#ffdfab'];
const shade=(scale,l)=>scale[min(5,max(0,floor((l-15)/34)))];
const sheet=createCanvas(count*width,names.length*height),out=sheet.getContext('2d');
const cell=createCanvas(width,height),c=cell.getContext('2d');
c.imageSmoothingEnabled=false;
const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(R(x),R(y),w,h)};
const px=(x,y,color)=>rect(x,y,1,1,color);
function line(x,y,X,Y,col,n=1){
  const d=max(1,abs(X-x),abs(Y-y));
  for(let i=0;i<=d;i++)rect(x+i*(X-x)/d,y+i*(Y-y)/d,n,n,col)
}
function oval(x,y,w,h,col){
 for(let i=-h;i<=h;i++){
   const v=R(w*Math.sqrt(1-i*i/(h*h+.5)));
   rect(x-v,y+i,2*v+1,1,col)
 }
}
function dot(x,y,pal=brass){
 rect(x-1,y-2,3,5,pal[0]);rect(x-2,y-1,5,3,pal[0]);rect(x-1,y-1,3,3,pal[3]);
 rect(x-1,y-1,2,2,pal[4]);px(x-1,y-1,cream);px(x+1,y+1,pal[1])
}
function stitches(x,y,w,pal=brass){
 for(let i=0;i<w;i+=3){rect(x+i,y,2,1,pal[4]);px(x+i,y+1,pal[2])}
}
// Hand-cut a cap's silhouette by row. Its seams, ribbons and brasswork
// follow the head, while the eyes have their own two-frame blink.
function dome(x,y,rows,pal){
 for(const [j,w] of rows.entries()){
   rect(x-w,y+j,w*2+1,1,ink);
   if(!j||j===rows.length-1)continue;
   rect(x-w+1,y+j,w*2-1,1,pal[1]);
   rect(x-w+2,y+j,R(w*1.58),1,pal[2]);
   rect(x-w+2,y+j,R(w*1.16),1,pal[3]);
   rect(x-w+3,y+j,max(2,w-4),1,pal[4]);
   if(j<4||j>6)rect(x-w+4,y+j,max(2,w-10),1,pal[5])
 }
}
function bonnet(x,y){
 // Scalloped brim, patched crown and the small brass mushroom earrings.
 const start=y+9;
 dome(x,start,[5,9,12,14,15,16,17,18,18,18,18,17,17,16,16,14],linen);
 for(const [dx,dy,r] of [[-9,6,4],[6,4,3],[12,8,2]]){
   oval(x+dx,start+dy,r,r-1,'#9f6155');oval(x+dx,start+dy,r-1,1,'#da9265');
   rect(x+dx-r+1,start+dy-1,2,1,'#fecb97');px(x+dx+1,start+dy+1,linen[5]);
   px(x+dx-1,start+dy-r+1,brass[5])
 }
 for(let d=-16;d<=16;d++){
    const a=start+9+R(3.4*(d/16)**2),j=(d+16)%5;
    rect(x+d,a,1,5+j%2,wine[0]);rect(x+d,a,1,2,d<1?wine[4]:wine[2]);
    rect(x+d,a+3,1,j===0||j===4?2:3,linen[j===0?2:j===1?4:j===2?5:3]);
    if(j===4)px(x+d,a+5,linen[0])
 }
 for(let j=0;j<3;j++){
    line(x+10+j,start+13,x+15+j,start+18,wine[j+1]);
    line(x+14+j,start+19,x+12+j,start+24,wine[j+2])
 }
 for(const d of [-1,1]){
   rect(x+8*d,y+34,1,4,brass[1]);dot(x+8*d,y+37);
   rect(x+8*d,y+38,1,2,brass[5])
 }
}
function captain(x,y){
 const cool=['#25203a','#495272','#8691a2','#a8bec8','#d0dfdb','#fff6d7'];
 dome(x,y+9,[7,11,13,15,16,17,17,17,16,15,15,14,14,13],cool);
 rect(x-10,y+12,10,1,cream);rect(x-12,y+13,3,1,cream);
 line(x+5,y+11,x+8,y+16,cool[3]);line(x+4,y+11,x+7,y+16,cool[5]);
 rect(x-14,y+18,29,4,ink);rect(x-13,y+18,27,3,sea[2]);rect(x-12,y+18,12,1,sea[4]);
 rect(x-13,y+20,26,1,brass[3]);rect(x-9,y+20,9,1,brass[5]);
 for(let a=-13;a<=13;a++){
    const r=y+21+R(2.3*(1-abs(a)/13));
    rect(x+a,y+21,1,r-y-19,ink);px(x+a,r,a<0?sea[2]:sea[1]);
    if(a<4&&a>-11)px(x+a,r-1,sea[3])
 }
 // Anchor badge.
 oval(x,y+18,4,4,sea[0]);oval(x,y+18,3,3,sea[2]);
 rect(x,y+15,1,6,brass[4]);rect(x-1,y+17,3,1,paper);
 px(x-2,y+18,brass[4]);px(x-1,y+19,brass[4]);px(x+1,y+19,brass[4]);px(x+2,y+18,brass[4]);
 px(x,y+15,cream);for(const d of [-1,1])rect(x+d*12,y+19,2,2,brass[4])
}
function clerk(x,y){
 // Deep brown hair drawn into a bun over a small tortoiseshell comb.
 oval(x+6,y+17,9,8,ink);oval(x+6,y+17,8,7,inkpot[2]);
 for(let j=0;j<6;j++){
   const dx=j*2-5,dy=R(dx*dx/8);
   rect(x+dx+4,y+10+dy,2,4,inkpot[3]);
   rect(x+dx+4,y+11+dy,1,2,inkpot[4])
 }
 line(x-6,y+16,x+14,y+21,brass[2],2);line(x-5,y+16,x+14,y+21,brass[5]);
 line(x+3,y+18,x+16,y+14,brass[2]);dot(x+16,y+14,herb);
 dot(x+12,y+18,brass);dot(x+9,y+19,herb);
 rect(x+11,y+21,1,7,brass[3]);px(x+11,y+27,brass[5])
}
function barkeep(x,y,f){
 // A flour-dusted green cap with a little ear of wheat. The whole face
 // has its own silhouette so the porter's old features never show through.
 const leaf=['#122634','#18403e','#28624c','#468454','#82a957','#c5d87a'];
 const copper=['#34172a','#682436','#9d3927','#c65a2e','#e2823b','#ffbf60'];
 const cheek=['#ac4436','#e4744e','#ff9971','#ffbb80','#ffda99','#fff0bf'];
 const shape=(cy,rows,palette)=>{
   for(const [i,r] of rows.entries()){
     const b=cy+i;
     rect(x-r,b,2*r+1,1,ink);
     if(i===0||i===rows.length-1)continue;
     rect(x-r+1,b,2*r-1,1,palette[1]);
     rect(x-r+2,b,2*r-4,1,palette[2]);
     rect(x-r+2,b,2*r-7,1,palette[3])
   }
 };
 shape(y+15,[6,10,12,13,14,14,14,14,14,14,14,14,14,14,14,13,13,13,12,12,11,10,9,8,6,4],copper);
 for(const d of [-1,1]){
   oval(x+d*13,y+27,2,3,ink);oval(x+d*13,y+27,1,2,cheek[1]);px(x+d*13,y+26,cheek[4]);
   for(const [a,b] of [[10,31],[9,34],[6,36],[3,37]]){
     rect(x+d*a-1,y+b,3,2,copper[2]);
     rect(x+d*a-1,y+b-1,2,2,copper[4]);px(x+d*a-1,y+b-1,copper[5])
   }
 }
 // Round cheeks. A strip of uninterrupted light separates the brows,
 // smiling eyes, blush and beard, even at the widest walking zoom.
 for(const [i,w] of [6,9,10,10,10,10,10,11,11,11,10,9,7,6,4].entries()){
   const j=y+20+i;
   rect(x-w,j,2*w+1,1,cheek[1]);
   rect(x-w+1,j,2*w-1,1,cheek[3]);
   rect(x-w+2,j,2*w-4,1,cheek[4])
 }
 for(const d of [-1,1]){
   const p=x+d*5;
   rect(p-2,y+22,5,1,copper[2]);px(p+3*d,y+23,copper[2]);
   rect(p-1,y+21,3,1,copper[3]);
   rect(p-1,y+25,3,1,ink);rect(p-2,y+26,5,1,ink);
   rect(p-1,y+26,3,1,cheek[4]);
   if(f===22||f===23)rect(p-2,y+26,5,1,ink);
   rect(x+d*8-2,y+28,5,2,cheek[2]);rect(x+d*8-1,y+28,3,1,cheek[1]);
   px(x+d*9,y+28,cheek[4]);
   rect(x+3*d,y+30,1,1,cheek[0]);
   rect(x+2*d,y+31,1,1,copper[0])
 }
 rect(x-2,y+27,5,2,cheek[2]);rect(x-1,y+29,3,1,cheek[1]);rect(x-1,y+27,2,1,cheek[5]);
 rect(x-1,y+31,3,1,cream);rect(x-1,y+32,3,1,copper[0]);
 rect(x-1,y+36,3,1,copper[4]);px(x-1,y+37,copper[5]);
 // Floppy beret, falling to his left.
 dome(x+1,y+9,[5,9,12,14,15,16,16,16,16,15,14,12],leaf);
 line(x+6,y+11,x+10,y+15,leaf[2],2);line(x+8,y+11,x+11,y+14,leaf[4]);
 line(x-6,y+13,x-9,y+16,leaf[3]);rect(x-11,y+13,4,1,leaf[5]);
 for(let i=-13;i<=13;i++){
   const j=y+16+R(2.8*(i/13)**2);
   rect(x+i,j,1,4,ink);rect(x+i,j+1,1,2,i<5?leaf[2]:leaf[1]);
   px(x+i,j+1,i<2?leaf[4]:leaf[3]);
   if(i%3===0)px(x+i,j+2,brass[3]);
 }
 line(x-9,y+19,x-13,y+10,brass[1],2);line(x-9,y+19,x-13,y+10,brass[4]);
 for(let j=0;j<3;j++){
   rect(x-15+j,y+11+2*j,2,2,brass[3]);px(x-15+j,y+11+2*j,brass[5]);
   rect(x-11+j,y+10+2*j,2,2,brass[3]);px(x-11+j,y+10+2*j,brass[5])
 }
 dot(x-9,y+18);
}
function eyes(x,y,blink,look){
 y+=32;
 for(const d of [-1,1]){
   let a=x+4*d-1;
   if(blink){rect(a-1,y+1,4,1,'#642a2a');rect(a,y,2,1,skin[3]);continue}
   rect(a-1,y-1,4,1,ink);rect(a,y,2,3,ink);
   px(a+(d<0?-1:2),y-2,'#261428');
   px(a+look,y,'#ffd397');px(a+1,y+1,'#38132b')
 }
}
function collar(x,y,pal){
 for(let i=-12;i<=12;i++){
   const h=R((12-abs(i))*.33);
   rect(x+i,y+h,1,6,ink);rect(x+i,y+h,1,4,pal[i<2?2:1]);
   px(x+i,y+h,pal[i<0?5:4]);px(x+i,y+h+2,pal[i<-2?4:3])
 }
 dot(x+7,y+5);rect(x+7,y+6,1,4,brass[3]);px(x+7,y+9,brass[5])
}
// Sleeves and hands are posed with a small shoulder, elbow and wrist chain.
// The hand positions come from the tool animation, not the torso's bob.
function arm(x,y,a,b,d,pal){
 const ex=x+d*4,ey=max(y+6,b+2);
 function sweep(x,y,dx,dy,r,color){
   const n=max(1,abs(dx-x),abs(dy-y));
   for(let i=0;i<=n;i++)oval(R(x+i*(dx-x)/n),R(y+i*(dy-y)/n),r,r,color)
 }
 for(const [k,w] of [[0,5],[1,4],[2,3],[3,2]]){
   const color=k?pal[k]:ink;
   sweep(x,y,ex,ey,w,color);
   sweep(ex,ey,a,b,w,color)
 }
 line(ex,ey-3,a-1,b-3,pal[4]);rect(ex-3,ey-5,2,3,pal[4]);
 line(x+2*d,y+3,x+4*d,y+4,pal[1]);line(x+d,y-3,x+d*3,y-2,pal[4]);
 line(x+d,y-2,x+2*d,y-2,pal[5]);rect(ex-d*2,ey+2,3,1,pal[1]);
 px(ex,ey-2,pal[5]);px(ex+1,ey-3,pal[4]);
 if(pal!==linen){
   line(x+4*d,y-1,x+d*6,y+3,brass[2]);px(x+d*5,y,brass[5]);
   line(x+4*d,y-2,x+d*6,y+2,brass[4])
 }
 rect(a-4,b-3,9,7,ink);rect(a-3,b-2,7,5,brass[2]);rect(a-3,b-2,6,2,brass[4]);
 rect(a-2,b-3,4,6,skin[0]);rect(a-2,b-2,4,4,skin[3]);
 rect(a-1,b-2,3,2,skin[5]);px(a-1,b+1,skin[2])
}
function mug(x,y){
 oval(x+5,y,4,4,ink);oval(x+5,y,3,3,brass[3]);oval(x+5,y,2,2,inkpot[3]);
 rect(x-6,y-5,13,12,ink);
 for(let i=0;i<11;i++)rect(x-5+i,y-4,1,10,gray[[2,4,5,3,2,3,4,3,2,1,3][i]]);
 rect(x-4,y-2,2,3,linen[5]);rect(x-6,y+4,13,1,brass[3]);rect(x-5,y+4,4,1,paper);
 rect(x-6,y-5,13,2,brass[2]);rect(x-5,y-5,11,1,paper);rect(x-5,y-4,4,1,cream)
}
function lantern(x,y,f){
 const colors=['#ffb22d','#ffc948','#ff8f20','#ffe46c'];
 line(x-4,y-4,x,y-9,ink);line(x+4,y-4,x,y-9,ink);
 rect(x-6,y-5,13,11,ink);rect(x-5,y-4,11,9,brass[1]);rect(x-4,y-3,9,7,brass[3]);
 rect(x-3,y-3,7,7,colors[f%4]);rect(x-2,y,5,3,'#fff69d');rect(x-1,y-1-f%2,3,4,cream);
 for(const d of [-5,5]){rect(x+d,y-3,1,7,brass[4]);px(x+d,y-3,cream)}
 rect(x-4,y-6,9,2,brass[2]);rect(x-3,y-6,4,1,paper);
 rect(x-6,y+4,13,2,brass[1]);rect(x-6,y+4,11,1,brass[4]);
 for(const [a,b] of [[-7,-3],[6,-7],[-4,-8]])if((f+a)%7===0)px(x+a,y+b,paper)
}
function ledger(x,y){
 rect(x-11,y-3,23,9,ink);rect(x-10,y-4,21,8,oak[2]);
 for(const d of [-1,1]){
   const xx=x+(d<0?-10:1);
   rect(xx,y-5,10,7,linen[3]);rect(xx+1,y-5,8,6,linen[d===1?4:5]);
   rect(xx+2,y-4,6,1,oak[3]);rect(xx+2,y-2,4,1,linen[2]);rect(xx+4,y,3,1,oak[4])
 }
 rect(x,y-4,1,9,oak[2]);rect(x+5,y+1,1,5,wine[3])
}
function thread(x,y,X,Y){
 rect(x-4,y-5,9,12,ink);rect(x-5,y-5,11,2,brass[3]);rect(x-5,y+5,11,2,brass[2]);
 for(let i=0;i<8;i++){
   rect(x-3,y-3+i,7,1,brass[i%2?3:2]);rect(x-2,y-3+i,3,1,brass[i%2?5:4])
 }
 rect(x-3,y-5,6,1,paper);line(x,y-1,X,Y,brass[5]);line(X-2,Y+3,X+3,Y-4,gray[5]);px(X+3,Y-4,cream)
}
async function main(){
 const [v,s,r]=await Promise.all(['vennField','sableField','residents'].map(k=>loadImage(file(k))));
 // Paint from the native south-facing art to avoid resampling the face
 // or feet. The original orchard vendor supplies Tansy's hair and eyes.
 function pixels(pic,x,y){
    c.clearRect(0,0,width,height);c.drawImage(pic,x,y,width,height,0,0,width,height);
    const data=c.getImageData(0,0,width,height).data;
    return (i,j)=>{const k=4*(i+width*j);return [data[k],data[k+1],data[k+2],data[k+3]]}
 }
 const sailor=pixels(s,16,0),worker=pixels(v,16,0),vendor=pixels(r,0,288),porter=pixels(r,0,0);
 const hex=(r,g,b)=>'#'+[r,g,b].map(k=>R(k).toString(16).padStart(2,'0')).join('');
 const lum=(r,g,b)=>(r*3+g*5+b*2)/10;
 for(let id=0;id<4;id++){
   const host=id===1,hair=[ash,null,inkpot,null][id],cloth=[sea,oak,herb,plum][id];
   const base=host?porter:id===3?vendor:sailor;
   const legs=vendor;
   for(let f=0;f<count;f++){
     const phi=f*2*PI/count,t=phi+id*.87,a=sin(t*2),u=cos(t*2);
     const lift=R(.69*sin(t*2-.37)),tilt=R(.68*sin(t-.63));
     c.clearRect(0,0,width,height);
     for(let y=10;y<92;y++)for(let x=10;x<55;x++){
       const head=y<(host?40:39);
       const low=y>=68;
       const [r,g,b,alpha]=(low?legs:base)(x,y);
       if(alpha<128)continue;
       let col=hex(r,g,b),dx=0,dy=0;
       if(head){
         dx=tilt;dy=lift;
         if(host||(id===2&&y<18)||(id===3&&y<25))continue;
         if(hair&&(y<30||x<27||x>36))col=shade(hair,r*.64+g*.31+b*.20);
       }else if(!low){
         dy=y<49?lift:0;
         if(x<16||x>47||y<61&&(x<20||x>43))continue;
         if(host||b>r||r>175&&g<100)col=shade(cloth,lum(r,g,b)*1.15+22);
         if(id===3&&y>42&&y<64)col=shade(oak,lum(...sailor(x,y))*1.01+11);
       }else if(abs(x-32)>10)continue;
       px(x+dx,y+dy,col)
     }
     const x=32+tilt,y=lift;
     if(id===0)captain(x,y);
     if(id===1)barkeep(x,y,f);
     if(id===2)clerk(x,y);
     if(id===3)bonnet(x,y);
     if(!host){
       eyes(x,y,[7,null,13,28][id]===f,a>.24?1:0);
       rect(x-1,y+36,3,1,id===3?'#84323a':'#9e3f39');px(x,y+37,'#eba074')
     }
     // A stationary apron covers the inherited walking pose below the waist.
     for(let j=0;j<15;j++){
       const w=9+floor(j/6),k=host?linen:id===3?oak:cloth;
       rect(32-w,54+j,w*2,1,k[0]);rect(33-w,54+j,2*w-2,1,k[1]);
       rect(34-w,54+j,w+4,1,k[2]);rect(36-w,54+j,3,1,k[3]);
       rect(33,54+j,2,1,k[3]);
       if(j===9||j===12)rect(35-w,54+j,2*w-6,1,k[4])
     }
     rect(21,56,22,3,oak[0]);rect(22,56,17,1,oak[3]);dot(32,57);
     collar(32,(host?40:39)+y,[sea,herb,herb,wine][id]);
     if(id===3){
       for(let i=-9;i<=8;i++){
         const h=R((9-abs(i))*.31);
         rect(32+i,40+h+y,1,5,wine[i<2?2:1]);px(32+i,41+h+y,wine[i<4?4:3]);
         px(32+i,42+h+y,wine[i<4?3:2])
       }
       stitches(26,42+y,6);dot(38,42+y)
     }
     if(id===0){
       line(24,39+y,32,43+y,linen[4]);line(40,39+y,32,43+y,linen[4]);
       const lx=36+R(2*sin(t)),ly=49+R(u);
       arm(21,44+y,23+R(3*a),47+R(u),-1,sea);arm(43,44+y,lx+7,ly,1,sea);
       lantern(lx,ly,f);
       line(23+R(3*a),46+R(u),lx-4,ly-5,gray[5]);px(lx-4,ly-5,cream)
     }else if(id===1){
       const mx=34+R(1.6*u),my=49+R(.8*a);
       arm(21,44+y,23+R(a*2),50+R(u),-1,linen);arm(43,44+y,mx+8,my,1,linen);
       mug(mx,my);
       const hx=mx-7+R(2*sin(t*4)),hy=my+R(3*cos(t*4));
       rect(hx-3,hy-3,8,7,linen[1]);rect(hx-2,hy-2,7,5,linen[3]);
       rect(hx+1,hy-2,4,4,linen[4]);rect(hx+3,hy-2,2,4,linen[5]);px(hx+2,hy+1,linen[2])
     }else if(id===2){
       const pen=34+R(((f%12)/12)*6),b=48+R(.9*sin(4*t));
       arm(21,44+y,20,51,-1,herb);arm(43,44+y,pen+6,b-2,1,herb);
       ledger(30,51);
       line(pen,b,pen+13,b-15,ink,2);line(pen,b,pen+13,b-15,brass[4]);
       line(pen+8,b-9,pen+12,b-15,herb[1],3);line(pen+9,b-9,pen+14,b-15,herb[4],2);
       line(pen+9,b-9,pen+14,b-16,paper);rect(pen+5,b-6,4,3,skin[3]);px(pen+6,b-6,skin[5])
     }else{
       const reach=R(4*sin(t*2)),v=R(2*cos(t*2));
       arm(21,44+y,20,50,-1,plum);arm(43,44+y,43+reach,49+v,1,plum);
       thread(25,50,43+reach,48+v)
     }
     out.drawImage(cell,f*width,id*height)
   }
 }
 fs.writeFileSync(file('keepers'),sheet.toBuffer('image/png'));
 console.log('Keepers',sheet.width,sheet.height,names.join(', '))
}
main().catch(e=>{console.error(e);process.exitCode=1});
