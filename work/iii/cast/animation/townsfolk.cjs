// Native pixel brushes and the south-facing resident grid. Pose times are
// four seconds at eight frames per second. The feet meet the floor at 90.
'use strict';
const {createCanvas}=require('@napi-rs/canvas');
const fs=require('node:fs'),path=require('node:path');
const {sin,cos,PI,abs,round:R,max}=Math;
const colors=s=>s.split(' ').map(c=>'#'+c);
const ink='#1a1128';
const wool=colors('3e2e50 605068 827584 a5a8ae c7cccb f3edda ffffe9');
const gold=colors('562137 90402c b9632a d78933 f7ab42 ffda71 fff6ae');
const sea=colors('152239 193747 105357 197276 31a198 6cddbc c7ffda');
const plum=colors('251934 38223f 572c56 7b426b a16384 cb8a90 f5bf96');
const red=colors('36122a 6a1834 912038 bc3038 e7533d f88456 ffc876');
const blue=colors('141734 232749 2c3d66 416092 5589af 7dc6d2 c3f2e1');
const leather=colors('2a1731 482136 693037 8a3f35 b5633b de8645 ffb362');
const pale=colors('602439 9b4641 c96246 e88a56 fcac72 ffcd8c ffe6aa');
const umber=colors('4a1a32 742734 973833 b45138 cf7048 e78e5c ffa669');
const brass=colors('2f1932 51253a 7b3834 a85232 cd7139 ed9541 ffc365');
const a=createCanvas(64,96),c=a.getContext('2d');
const box=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(R(x),R(y),w,h)};
const dot=(x,y,k)=>box(x,y,1,1,k);
function oval(x,y,w,h,k){
 for(let i=-h;i<=h;i++){
   const v=R(w*Math.sqrt(1-(i/(h+.22))**2));
   box(x-v,y+i,2*v+1,1,k)
 }
}
function line(x,y,u,v,w,k){
 const l=max(1,abs(u-x),abs(v-y));
 for(let i=0;i<=l;i++)box(x+(u-x)*i/l,y+(v-y)*i/l,w,w,k)
}
function pin(x,y,p=gold){
 oval(x,y,2,2,p[0]);oval(x,y,1,1,p[4]);dot(x-1,y-1,p[6]);dot(x,y,p[5])
}
function lock(x,y,r,p){
 oval(x,y,r,r,p[0]);oval(x,y-1,r-1,r-1,p[2]);
 oval(x-1,y-1,r-2,r-2,p[3]);box(x-r+1,y-2,r-1,1,p[4]);
 dot(x-r+2,y-3,p[5]);dot(x+1,y,p[1]);dot(x,y+1,p[1])
}
function hand(x,y,p,side=1){
 box(x-3,y-2,7,5,p[0]);box(x-2,y-3,5,7,p[0]);
 box(x-2,y-2,5,4,p[3]);box(x-2,y-2,4,2,p[5]);
 box(x-1,y+1,3,1,p[2]);box(x-2*side,y-1,2,2,p[4]);dot(x-1,y-2,p[6])
}
function sleeve(sx,sy,ex,ey,hx,hy,p){
 function sweep(x,y,u,v,r,k){
   const n=max(1,abs(u-x),abs(v-y));
   for(let i=0;i<=n;i++)oval(x+(u-x)*i/n,y+(v-y)*i/n,r,r,k)
 }
 for(let i=0;i<4;i++){
   sweep(sx,sy,ex,ey,5-i,p[i]);sweep(ex,ey,hx,hy,4-i,p[i])
 }
 line(sx-3,sy-2,ex-3,ey,1,p[4]);box(sx-2,sy-3,2,1,p[5]);dot(sx-2,sy-3,p[6]);
 const flip=hx<ex?-1:1;
 line(ex,ey-3,hx-flip*2,hy-3,1,p[4]);line(hx-flip*4,hy-2,hx-flip*3,hy+3,2,p[1]);
 line(hx-flip*3,hy-3,hx-flip*2,hy+2,1,gold[4]);dot(hx-flip*3,hy-2,gold[6])
}
function boots(cx,p,small=false){
 for(const d of [-1,1]){
   const x=cx+(small?5:6)*d,y=small?80:75;
   box(x-3,y,7,88-y,p[0]);box(x-2,y,5,88-y,p[2]);box(x-2,y,2,87-y,p[4]);
   box(x-4,y,8,3,p[0]);box(x-3,y,6,2,p[3]);box(x-2,y,3,1,p[5]);
   if(!small){box(x-2,y+5,5,1,p[1]);box(x-1,y+6,3,1,p[3])}
   box(x-3+d,85,7,4,p[0]);box(x-2+d,85,5,3,p[2]);box(x-2+d,85,4,1,p[4]);
   box(x-1+d,85,2,1,p[5]);box(x-4+d,88,9,1,p[0])
 }
}
function face(x,y,skin,{blink=false,smile=false,look=0,freckles=false,lashes=false}={}){
 // Keep a rim of warm light between the hairline, eyes and smile.
 for(const [i,w] of [4,7,9,10,11,11,11,11,11,11,11,11,10,10,9,8,6,4].entries()){
   const j=y+i-9;
   box(x-w,j,2*w+1,1,skin[1]);box(x-w+1,j,2*w-1,1,skin[3]);
   box(x-w+2,j,2*w-4,1,skin[4]);
   if(i>4&&i<15)box(x-w+3,j,2*w-7,1,skin[5])
 }
 for(const d of [-1,1]){
   const e=x+5*d;
   box(e-2,y-4,5,1,skin[1]);dot(e+3*d,y-3,skin[2]);
   if(smile){
     box(e-1,y-1,3,1,ink);dot(e-2,y,ink);dot(e+2,y,ink)
   }else if(blink){
     box(e-2,y,5,1,skin[1]);box(e-1,y+1,3,1,ink)
   }else{
     box(e-2,y-1,5,3,wool[6]);box(e-2,y-2,5,1,ink);
     if(lashes)dot(e+3*d,y-3,ink);
     box(e-1+look,y-1,3,3,ink);box(e-1+look,y+1,2,1,leather[3]);dot(e-1+look,y-1,wool[6]);
     dot(e+look,y+1,gold[3])
   }
   box(x+d*8-2,y+2,4,2,skin[3]);box(x+d*8-1,y+2,2,1,red[5]);
   if(freckles){dot(x+d*8,y+3,skin[1]);dot(x+d*6,y+2,skin[2]);dot(x+d*3,y+2,skin[3])}
 }
 dot(x-1,y+1,skin[6]);box(x,y+2,2,1,skin[3]);
 dot(x-2,y+4,skin[1]);dot(x+2,y+4,skin[1]);box(x-1,y+5,3,1,skin[0]);
 if(smile)box(x-1,y+4,3,1,wool[6]);
 box(x-1,y+6,3,1,skin[3])
}
function bake(name,rows){
 const sheet=createCanvas(32*64,rows.length*96),out=sheet.getContext('2d');
 for(const [row,draw] of rows.entries())for(let i=0;i<32;i++){
   c.clearRect(0,0,64,96);draw(i,i*PI/16);
   // A single-pixel outline makes flyaways visible against a busy street.
   const pix=c.getImageData(0,0,64,96),b=pix.data;
   for(let y=0;y<96;y++)for(let x=0;x<64;x++)if(b[(x+y*64)*4+3]){
     if(x<2||y<2||x>61||y>88)throw Error('Outside cell '+[name,row,i,x,y].join(' '));
     for(const j of [x+1+y*64,x-1+y*64,x+(y-1)*64,x+(y+1)*64])if(!b[j*4+3])dot(j%64,j>>6,ink)
   }
   out.putImageData(c.getImageData(0,0,64,96),64*i,96*row)
 }
 fs.writeFileSync(path.resolve(__dirname,'../assets/'+name+'.png'),sheet.toBuffer('image/png'));
 console.log(name,sheet.width,sheet.height)
}
module.exports={sin,cos,R,colors,ink,wool,gold,sea,plum,red,blue,leather,pale,umber,brass,
  box,dot,oval,line,pin,lock,hand,sleeve,boots,face,bake};
