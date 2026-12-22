// Registered cutouts for the speaking shots. Drawn masks in the original
// portrait coordinates keep the profile, cheek, cap and jaw continuous.
'use strict';
const {createCanvas,loadImage,Path2D}=require('@napi-rs/canvas');
const fs=require('node:fs'),path=require('node:path');
const W=488,H=512;
const plate=id=>loadImage(path.join(__dirname,'..','plates',id+'.png'));
function mask(curve,soft=0) {
 const ctx=createCanvas(W,H).getContext('2d');
 ctx.fill(new Path2D(curve));
 const raw=ctx.getImageData(0,0,W,H).data;
 const a=Uint8Array.from({length:W*H},(_,i)=>raw[i*4+3]>120?255:0);
 if(!soft)return a;
 const result=a.slice();
 for(let i=0;i<a.length;i++)if(a[i]){
   let inside=0;
   for(let x=-soft;x<=soft;x++)for(let y=-soft;y<=soft;y++)inside+= +(a[i+x+y*W]>0);
   result[i]=Math.min(255,Math.max(0,Math.round(520*(inside/(soft*2+1)**2-.5))))
 }
 return result
}
function read(im,from=0,x=0,y=0,w=im.width,h=im.height){
 const ctx=createCanvas(W,H).getContext('2d');
 ctx.drawImage(im,from*w,0,w,h,x,y,w,h);
 return ctx.getImageData(0,0,W,H).data
}
function write(id,frames,x,y,w,h) {
 const c=createCanvas(w*frames.length,h),g=c.getContext('2d');
 frames.forEach((pixels,j)=>{
   const d=g.createImageData(w,h);
   for(let row=0;row<h;row++){
     const start=((y+row)*W+x)*4;d.data.set(pixels.subarray(start,start+w*4),row*w*4)
   }
   g.putImageData(d,j*w,0)
 });
 fs.writeFileSync(path.join(__dirname,id+'.png'),c.toBuffer('image/png'))
}
const copy=(d,i,s,j)=>{for(let c=0;c<4;c++)d[i*4+c]=s[j*4+c]};
function cut(pixels,alpha){
 const result=pixels.slice();
 for(let i=0;i<alpha.length;i++)result[i*4+3]=Math.min(alpha[i],pixels[i*4+3]);
 return result
}
async function replace(part,box,cels,outline,soft,paint) {
 const image=await plate(part),cover=mask(outline,soft),frames=[];
 for(let k=0;k<cels;k++){
   const pixels=read(image,k,...box);
   if(paint)paint(pixels,k);
   frames.push(cut(pixels,cover))
 }
 write(part,frames,...box)
}
function split(source,target,id,box,outline,under) {
 const cover=mask(outline);
 for(let i=0;i<cover.length;i++)if(cover[i]){
   const x=i%W,y=Math.floor(i/W),bg=under(x,y,i);
   if(bg===false){cover[i]=0;continue}
   if(bg===null)target[i*4+3]=0;
   else if(bg)copy(target,i,source,bg[1]*W+bg[0])
 }
 write(id,[cut(source,cover)],...box)
}
async function make(){
 const sable=read(await plate('sable')),head=sable.slice();
 // Start each lock in a different dark groove. The held side of the
 // lock overlaps the stationary roots to allow travel in either direction.
 split(sable,head,'sable-high',[53,90,121,94],
  'M54 113 Q111 124 137 108 Q158 104 169 99 Q131 145 111 143 Q82 155 89 179 L80 181 L57 175Z',
  (x,y)=>x<94?null:undefined);
 split(sable,head,'sable-light',[37,124,142,124],
  'M44 182 L77 182 C105 177 127 185 151 129 Q134 181 176 208 Q144 196 132 182 Q100 212 87 199 Q48 206 81 245 L36 245Z',
  (x,y)=>x<80?null:undefined);
 split(sable,head,'sable-low',[50,203,122,113],
  'M51 240 Q62 249 79 246 Q100 233 120 233 Q155 224 157 204 Q168 232 126 247 Q95 254 88 277 L85 308 L50 310Z',
  (x,y)=>x<94?null:undefined);
 split(sable,head,'sable-wisp',[259,145,83,110],
  'M305 165 Q327 172 323 149 Q335 188 294 205 Q272 216 267 252 Q263 223 289 199 Q307 182 305 165Z',
  (x,y,i)=>{if(y<183)return;if(sable[4*i]>181)return false;
   return [Math.min(297,x-12),y]});
 split(sable,head,'pendant',[330,236,20,42],
  'M337 239 L344 240 L345 254 L350 268 L341 277 L332 272 L334 259Z',
  (x,y,i)=>{
   const red=sable[i*4],green=sable[i*4+1];
   if(red<70||green<33||y<242)return false;
   return [332,Math.max(247,y)]
  });
 write('sable',[head],0,0,488,512);
 const eyes='M176 154 Q178 129 188 129 Q207 133 211 169 L205 190 L178 189 Z M222 138 Q249 126 282 128 L301 141 Q307 160 302 177 L289 193 L248 193 L237 184 L229 166Z';
 await replace('sableEyes',[176,128,133,65],6,eyes,4);
 await replace('sableMouth',[183,216,57,47],6,
  'M186 222 Q197 218 209 220 Q227 226 239 237 L235 249 L214 262 L195 262 L189 247Z',5);
 const pip=read(await plate('pip')),carrier=pip.slice();
 split(pip,carrier,'wing',[0,162,75,87],
  'M0 163 L62 166 L68 204 L71 220 Q40 213 34 240 L32 244 L19 248 L0 249Z',
  (x,y)=>x<65?null:undefined);
 // The round brass plate stays on the cap while the exposed cog turns.
 split(pip,carrier,'escapement',[83,133,49,61],
  'M88 139 L108 134 L124 142 Q132 155 125 167 L127 179 L111 191 L96 185 L85 172 L85 158Z',
  (x,y,i)=>{
    const edge=(x-110)**2/458+(y-162)**2/610;
    if(edge>1.24)return false;
    return [100,150]
  });
 write('pip',[carrier],0,0,320,320);
 await replace('pipEyes',[155,98,120,79],5,
   'M155 120 Q171 100 204 99 L255 99 L271 111 L275 139 L271 167 L261 177 L238 173 L226 163 L214 175 L181 177 L161 164Z',5);
 await replace('pipMouth',[210,169,51,34],4,
   'M211 186 Q217 174 232 173 Q246 173 254 180 Q261 190 254 200 L229 203 L212 200Z',4);
}
make().catch(e=>{console.error(e);process.exitCode=1});

