// The three face paintings share the same 520 px registration. All positions
// in this file are in that space, including the negative-space holdouts.
// Rebuild from this folder with Node and @napi-rs/canvas installed.
'use strict';
const {createCanvas,loadImage,Path2D}=require('@napi-rs/canvas');
const path=require('node:path'),fs=require('node:fs');
const N=520;
const raw=()=>new Uint8ClampedArray(N*N*4);
const blend=(d,s,i,j=i)=>{for(let h=0;h<4;h++)d[i+h]=s[j+h]};
function stencil(outline){
  const c=createCanvas(N,N), g=c.getContext('2d');
  g.fill(new Path2D(outline));
  const data=g.getImageData(0,0,N,N).data;
  const out=new Uint8Array(N*N);
  for(let i=0;i<N*N;i++)out[i]=+(data[i*4+3]>=128);
  return out
}
function cut(img,m){
  const p=raw();
  for(let i=0;i<N*N;i++)if(m[i])blend(p,img,i*4);
  return p;
}
function save(name,items,x=0,y=0,w=N,h=N){
  const c=createCanvas(items.length*w,h),g=c.getContext('2d');
  for(const [j,im] of items.entries()){
   const patch=g.createImageData(w,h);
   for(let k=0;k<h;k++)patch.data.set(im.subarray(((k+y)*N+x)*4,((k+y)*N+x+w)*4),k*w*4);
   g.putImageData(patch,w*j,0)
  }
  fs.writeFileSync(path.join(__dirname,name+'.png'),c.toBuffer('image/png'))
}
// Masks follow the dark gutters of the locks. Retain a little overlap at
// each root. The hidden skin behind the lock is sampled next to the curl.
const cuts=[
 ['flight', [0,41,292,131], 'M0 48 C35 60 75 54 94 62 Q141 44 187 79 C218 113 250 113 287 94 Q272 115 244 126 C215 160 193 166 156 160 L184 146 C123 177 38 177 0 150 Z'],
 ['comb', [0,106,188,152], 'M0 122 Q27 185 126 173 L184 155 C150 201 116 217 99 216 Q65 259 0 247 Z'],
 ['back', [0,220,127,114], 'M0 240 Q40 260 93 224 L85 256 Q109 300 124 303 L89 321 Q50 314 0 333 Z'],
 ['glint',[400,92,118,142], 'M403 110 Q445 90 456 119 Q489 150 518 147 L518 214 L464 231 L443 196 L437 164 Q415 126 403 110 Z'],
 ['ember',[403,136,83,165], 'M404 141 C411 182 432 198 429 220 Q426 238 405 253 L410 291 L474 300 L485 228 L458 192 L442 174 Q435 149 404 141 Z'],
 ['curl',[175,124,68,124], 'M194 131 L205 147 C176 174 187 237 240 239 Q217 247 198 227 Q169 175 176 145 Z'],
 ['temple',[222,88,67,148], 'M275 96 Q220 117 228 179 Q230 207 247 223 L246 215 Q256 232 282 228 C231 215 248 148 288 124 Z'],
 ['fringe',[281,42,137,141], 'M319 58 Q303 75 306 111 Q308 128 328 149 Q337 166 329 174 L336 169 L338 181 Q351 167 347 140 L346 137 Q352 156 376 166 Q338 132 350 100 Q385 41 414 97 Q398 31 319 58 Z'],
 ['cowl',[315,346,205,139], 'M315 442 L330 405 L368 395 L381 354 L467 348 L520 385 L520 484 L355 462 Z'],
 ['mantle',[0,321,205,159], 'M0 324 C60 339 91 391 134 427 L203 480 L0 480 Z']
];
async function main(){
 const img=await loadImage(path.join(__dirname,'source','keys.png')), c=createCanvas(N,N),g=c.getContext('2d');
 const [study,shut,alert]=[0,1,2].map(k=>{
   g.clearRect(0,0,N,N);g.drawImage(img,k*N,0,N,N,0,0,N,N);
   return g.getImageData(0,0,N,N).data
 });
 const base=study.slice();
 // The shallow part of the hood touches Venn's chin. It must slide
 // behind the jaw rather than covering it when he inhales.
 const masks={};
 for(const [name,box,path] of cuts){
  const mask=stencil(path);
  masks[name]=mask;
  for(let i=0;i<mask.length;i++)if(mask[i]){
    const x=i%N,y=~~(i/N),p=i*4;
    if(name==='cowl'&&x<381&&y<=400&&study[p+1]>32)mask[i]=0;
    if(name==='fringe'&&y>141){
     if(x>361||y>170||(x>346&&y>153)||(x>349&&study[p]>126))mask[i]=0;
     if(y>=153&&x>=345)mask[i]=0;
    }
    if(name==='temple'&&y>188&&study[p]>140)mask[i]=0;
    if(name==='curl'&&y>165&&study[p]>140)mask[i]=0;
  }
  save(name,[cut(study,mask)],...box)
 }
 const min=stencil('M0 323 C39 330 93 382 132 431 L179 441 L187 465 L0 465 Z M337 399 L370 394 L382 358 L464 348 L520 377 L520 463 L340 448 Z');
 const rightHair=stencil('M445 137 L452 167 L447 194 L439 232 L418 254 L407 286 L439 320 L520 320 L520 143 Z');
 const dark=(x,y)=>(107*N+233)*4;
 for(let i=0;i<N*N;i++){
  const x=i%N,y=~~(i/N),p=4*i;
  if(masks.flight[i]||masks.comb[i]||masks.back[i]){
   if(x<60&&y<97||x<53&&y>281&&y<303||x<38&&y>=130&&y<168)base[p+3]=0;
   else if(x<178&&study[p+3])blend(base,study,p,dark(x,y))
  }
  if(rightHair[i]&&(masks.glint[i]||masks.ember[i]))base[p+3]=0;
  if(min[i]&&masks.cowl[i]&&(x>370||y>398))base[p+3]=0;
  if(masks.mantle[i]&&x<70&&y<346+x*.55&&study[p+3])blend(base,study,p,dark(x,y));
  if(masks.temple[i]&&y>176&&x>228)blend(base,study,p,(N*(194+~~((y-196)*.64))+221+(x%3))*4);
  if(masks.curl[i]&&x>195&&y>210)blend(base,study,p,(N*(196+(y%13))+221+(x%3))*4);
  if(x>114&&x<236&&y>106&&y<192&&!base[p+3])blend(base,study,p,dark(x,y));
  if(x>70&&x<128&&y>144&&y<217&&!base[p+3])blend(base,study,p,dark(x,y));
 }
 // A darker trace of the main forelock remains on the forehead.
 save('venn',[base],0,0,520,462);

 const both=stencil('M249 183 C252 160 269 157 287 141 L307 136 L315 136 L336 131 L368 129 L399 142 Q422 152 425 213 L414 239 L396 238 L375 219 L358 210 L340 224 L276 220 Q254 209 249 183 Z');
 const relax=stencil('M251 184 L253 168 L328 165 L366 179 L364 201 L339 220 L273 212 Z M376 206 L383 194 L424 204 L421 234 L403 241 L389 230 Z');
 const lips=stencil('M296 315 L304 295 L345 291 L370 292 L382 300 L388 317 L386 335 L367 346 L313 335 Z');
 const half=study.slice(),scan=study.slice();
 // Iris masks and the leading edges of the blink follow different
 // angles on either side of the nose.
 const whites=stencil('M274 184 Q294 177 322 187 L324 198 Q298 195 274 184 Z M383 215 Q395 207 410 222 L410 231 Z');
 const lids=stencil('M253 178 Q298 158 338 190 L341 206 Q338 202 333 199 Q282 179 259 184 Z M375 208 Q407 187 421 223 L420 234 Q403 208 380 217 Z');
 for(let i=0;i<N*N;i++){
  const x=i%N,y=~~(i/N),p=4*i;
  if(whites[i]){
   const near=x<350;
   if(x<(near?293:392))continue;
   if(x<(near?316:405))blend(scan,study,p,((y+2)*N+x+(near?7:4))*4);
   else blend(scan,study,p,((y-(near?4:6))*N+(near?296:394))*4)
  }
 }
 for(let i=0;i<N*N;i++)if(lids[i]){
  const p=4*i,x=i%N,y=~~(i/N);
  const d=x<350?Math.max(0,Math.round(7-(x-299)*(x-299)/285)):Math.max(0,Math.round(5-(x-399)*(x-399)/99));
  blend(half,study,p,((y-d)*N+x)*4)
 }
 save('look',[cut(study,both),cut(scan,both),cut(shut,relax),cut(alert,both),cut(half,both)],244,126,188,120);
 const say=alert.slice(),oh=alert.slice();
 // The jaw opens under the original upper lip. Separate artwork for
 // a vowel and an intake of breath replaces the lower lip.
 const interior=stencil('M314 315 Q322 310 333 311 Q349 309 376 316 L380 326 Q365 319 360 320 C342 321 322 313 314 315Z');
 const tongue=stencil('M333 314 Q339 310 347 313 L363 319 L357 320 L348 318Z');
 const backlight=stencil('M332 315 L341 313 L346 314 L350 317 L341 316 Z');
 const wetLine=stencil('M331 322 Q351 322 357 325 Q342 324 331 322 Z');
 // Keep the original registration at both corners and break the
 // lower lip away from the upper one in the middle.
 for(let i=0;i<N*N;i++)if(lips[i]){
   const x=i%N,y=~~(i/N),p=i*4;
   const lipLevel=Math.max(311,Math.round(311+(x-347)*.17));
   if(y>=lipLevel&&x>=315&&x<380){
    const drop=Math.max(0,Math.min(8,Math.ceil((x-315)*.34),Math.ceil((380-x)*.42)));
    const pull=Math.min(drop,Math.floor((350-y)*.5));
    if(y<lipLevel+drop)blend(say,alert,p,((lipLevel-1)*N+x)*4);
    else blend(say,alert,p,((y-pull)*N+x)*4);
   }
   if(interior[i])blend(say,alert,p,(N*309+333)*4);
   if(tongue[i])blend(say,alert,p,(N*331+361)*4);
   if(backlight[i])blend(say,alert,p,(N*338+360)*4);
   if(wetLine[i])blend(say,alert,p,(N*301+311)*4);
 }
 // The O is a smaller lip exposure, with a little more of his cheek visible.
 for(let i=0;i<N*N;i++)if(lips[i]){
  const x=i%N,y=~~(i/N),p=i*4;
  if(y<295||y>=338||x<306||x>381) continue;
  if(x<336){
    const sample=Math.min(310,Math.round(x*.7+80));
    blend(oh,alert,p,(y*N+sample)*4)
  }else{
    const xx=Math.round(311+(x-336)*70/45);
    if(y<=319)blend(oh,say,p,(y*N+xx)*4)
    else blend(oh,say,p,(y*N+Math.round(xx+(x-xx)*(y-319)/19))*4)
  }
 }
 save('speech',[cut(study,lips),cut(alert,lips),cut(say,lips),cut(oh,lips)],292,288,100,60);
}
main().catch(e=>{ console.error(e); process.exitCode=1; });

