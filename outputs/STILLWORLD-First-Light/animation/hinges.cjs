// Shared workshop tools for Orrik's shell plates and Vesper's wings.
// All coordinates use the native 160 x 144 painting; the boots land at y=134.
'use strict';
const {round:R,abs,max,PI}=Math;
module.exports=function hinges({sheet,createCanvas}){
 function cut(index,paths){
   const body=createCanvas(160,144),ctx=body.getContext('2d');
   ctx.drawImage(sheet,(index%4)*160,(index>>2)*144,160,144,0,0,160,144);
   const src=ctx.getImageData(0,0,160,144);
   const pieces={body};
   // Ordered stencils give overlapping silhouettes (e.g. a bent arm over
   // a wing) to the frontmost part. Preserve alpha along the original edges.
   for(const [id,p] of Object.entries(paths)){
     const dst=createCanvas(160,144),dc=dst.getContext('2d'),bits=dc.createImageData(160,144);
     for(let j=0;j<144;j++)for(let i=0;i<160;i++){
       const off=(j*160+i)*4;
       if(!src.data[off+3])continue;
       const x=i+.5,y=j+.5;
       let inside=false;
       for(let a=0,b=p.length-2;a<p.length;b=a,a+=2){
         if((p[a+1]>y)!==(p[b+1]>y)&&x<p[a]+(p[b]-p[a])*(y-p[a+1])/(p[b+1]-p[a+1]))inside=!inside
       }
       if(inside){
         bits.data.set(src.data.subarray(off,off+4),off);
         src.data[off+3]=0
       }
     }
     dc.putImageData(bits,0,0);pieces[id]=dst
   }
   ctx.putImageData(src,0,0);
   return pieces
 }
 function paint(c){
   function hinge(x,y,deg,fn,dx=0,dy=0){
     c.save();c.translate(x+R(dx),y+R(dy));c.rotate(deg*PI/180);c.translate(-x,-y);
     fn();c.restore()
   }
   const cel=(part,x=0,y=0,a=0,dx=0,dy=0)=>hinge(x,y,a,()=>c.drawImage(part,0,0),dx,dy);
   function box(x,y,w,h,col='#291828'){
     c.fillStyle=col;c.fillRect(R(x),R(y),w,h)
   }
   function line(x,y,X,Y,n,color){
     const len=max(1,abs(R(x-X)),abs(R(y-Y)));
     for(let i=0;i<=len;i++)box(x+(X-x)*i/len,y+(Y-y)*i/len,n,n,color)
   }
   function spark(x,y,n=2,col='#ffbd52'){
     box(x-n,y,2*n+1,1,col);box(x,y-n,1,2*n+1,col);
     box(x,y,1,1,'#fffccf')
   }
   return {hinge,cel,box,line,spark}
 }
 return {cut,paint}
}
