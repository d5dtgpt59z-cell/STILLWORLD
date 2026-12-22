const fs=require('fs');
const file='../../../outputs/STILLWORLD-First-Light/theater/face/assemble.cjs';
let s=fs.readFileSync(file,'utf8');
s=s.replace("if(name==='fringe'&&y>143&&study[p]>172&&study[p+1]>80&&x>360)mask[i]=0;",`if(name==='fringe'&&y>141){
     if(x>361||y>170||(x>346&&y>153)||(x>349&&study[p]>126))mask[i]=0;
     if(y>=153&&x>=345)mask[i]=0;
    }`);
s=s.replace("const dark=(x,y)=>((86+(y%24))*N+132+(x%21))*4;", "const dark=(x,y)=>(107*N+233)*4;");
s=s.replace("if(x<120&&((y<95&&y>39)||(y>=130&&y<168)||(y>211&&y<238)||(y>281&&y<303)))base[p+3]=0;", "if(x<54&&((y<97&&y>39)||(y>=130&&y<168)||(y>211&&y<238)||(y>281&&y<303)))base[p+3]=0;");
s=s.replace("else if(x<178)blend(base,study,p,dark(x,y))","else if(x<178&&study[p+3])blend(base,study,p,dark(x,y))")
s=s.replace("if(masks.temple[i]&&y>176&&x>228)blend(base,study,p,(N*(195+~~((y-196)*.64))+220+(x%5))*4);", "if(masks.temple[i]&&y>176&&x>228)blend(base,study,p,(N*(194+~~((y-196)*.64))+221+(x%3))*4);");
s=s.replace("if(masks.curl[i]&&x>195&&y>210)blend(base,study,p,(N*(194+(y%15))+221+(x%5))*4);",`if(masks.curl[i]&&x>195&&y>210)blend(base,study,p,(N*(196+(y%13))+221+(x%3))*4);
  if(x>260&&y>238&&x<376&&y<354&&!masks.ember[i]){} // reserved for jaw
  if(x>114&&x<236&&y>106&&y<192)base[p+3]=255;
  if(x>70&&x<128&&y>144&&y<217)base[p+3]=255;`.replace(/.*reserved for jaw\n/,''))
s=s.replace('L307 136 L315 142 L336 145 L368 132 L395 152 L418 183 L424 213','L307 136 L315 136 L336 131 L368 129 L399 142 L418 181 L427 213');
s=s.replace(/ const inside=stencil\([\s\S]*?save\('speech'/,` const interior=stencil('M314 315 Q322 310 333 311 Q349 309 376 316 L380 326 Q365 319 360 320 C342 321 322 313 314 315Z');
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
  if(y<299||y>=338||x<314||x>381) continue;
  if(x<336){
    const sample=Math.min(310,Math.round(x*.7+80));
    blend(oh,alert,p,(y*N+sample)*4)
  }else{
    const xx=Math.round(311+(x-336)*70/45);
    if(y<=319)blend(oh,say,p,(y*N+xx)*4)
    else blend(oh,say,p,(y*N+Math.round(xx+(x-xx)*(y-319)/19))*4)
  }
 }
 save('speech'`)
fs.writeFileSync(file,s)
