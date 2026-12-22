// An offline tile renderer. A scrolling camera reveals 16 x 16 tile blocks.
// Other clients (charts, movies, puzzles) can request a complete surface.
// Coordinates exposed to every client always match the original master art.
window.StillTiles=(()=>{
 'use strict';
 const {banks,pages,cast}=window.TilePack;
 const live=new Map(),surfaces=new WeakMap(),resized=new Map();
 const count={built:0,blocks:0,hits:0,evictions:0,shared:0,local:0};
 const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
 const image=(id,url)=>new Promise((resolve,reject)=>{
   const art=new Image();
   art.onload=()=>{art.onload=art.onerror=null;resolve(art)};
   art.onerror=()=>reject(new Error('Illustration '+id+' failed to load'));
   art.src=url
 });
 async function inflate(encoded){
   const src=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
   const stream=new Blob([src]).stream().pipeThrough(new DecompressionStream('deflate'));
   return new Uint8Array(await new Response(stream).arrayBuffer())
 }
 function keep(cache,id,item,limit){
   cache.delete(id);cache.set(id,item);
   if(cache.size>limit){cache.delete(cache.keys().next().value);if(cache===live)count.evictions++}
   return item
 }
 // The smaller portrait and film sources retain the exact master crop space.
 function castImage(id,pic,w,h){
   let out=resized.get(id);
   if(!out){
     out=canvas(w,h);
     const g=out.getContext('2d');g.imageSmoothingQuality='high';
     g.drawImage(pic,0,0,w,h)
   }
   return keep(resized,id,out,6)
 }
 const property=(obj,key,get)=>Object.defineProperty(obj,key,{enumerable:true,configurable:true,get});
 async function load(im){
   await Promise.all(Object.entries(banks).map(async ([id,b])=>{
     banks[id]=new Int8Array((await inflate(b)).buffer)
   }));
   const jobs=[...Object.keys(cast),...Object.keys(pages)];
   async function worker(){
     while(jobs.length){
       const id=jobs.shift(),p=pages[id];
       if(!p){
         const [url,w,h]=cast[id],pic=await image(id,url);
         if(pic.width===w&&pic.height===h)im[id]=pic;
         else property(im,id,()=>castImage(id,pic,w,h));
         continue
       }
       [p.art,p.map]=await Promise.all([image(id,p.art),inflate(p.map)]);
       const cells=p.cols*p.rows;
       p.index=new Int32Array(cells);
       let i=0,n=0;
       for(let j=0;j<cells;j++){
         if(p.map[i]){p.index[j]=i;i+=4}
         else{p.index[j]=~n++;i++}
       }
       if(i!==p.map.length||p.art.width!==1024||n>p.art.height*16||!banks[p.region])throw Error('Invalid map '+id);
       property(im,id,()=>full(id))
     }
   }
   await Promise.all(Array.from({length:6},worker))
 }
 function make(id){
   const p=pages[id],{w,h,cols,rows,art}=p;
   const tex=canvas(art.width,art.height),read=tex.getContext('2d',{willReadFrequently:true});
   read.drawImage(art,0,0);
   const rgba=read.getImageData(0,0,art.width,art.height).data;
   tex.width=tex.height=1;
   const surface=canvas(w,h),grid=canvas(cols*8,rows*8),g=grid.getContext('2d',{alpha:false});
   const across=Math.ceil(cols/16),down=Math.ceil(rows/16);
   const entry={id,p,rgba,surface,grid,g,across,down,seen:new Uint8Array(across*down),remaining:across*down};
   if(p.panel)surface.singlePanel=true;
   surfaces.set(surface,entry);
   count.built++;
   return entry
 }
 function use(id){
   let entry=live.get(id);
   if(!entry)entry=make(id);else count.hits++;
   if(live.size===1&&live.has(id))return entry;
   return keep(live,id,entry,4)
 }
 function block(e,bx,by){
   const {p,rgba,g}=e,{cols,rows,index,map}=p,bank=banks[p.region];
   const x0=bx*16,y0=by*16,nx=Math.min(16,cols-x0),ny=Math.min(16,rows-y0);
   const dst=g.createImageData(nx*8,ny*8),out=dst.data,pitch=nx*32;
   for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
     const tag=index[(y0+y)*cols+x0+x];
     let offset=(y*8*nx+x)*32;
     if(tag<0){
       const n=~tag;
       let start=((n>>7)*1024+(n&127))*32;
       for(let j=0;j<8;j++,start+=4096,offset+=pitch)out.set(rgba.subarray(start,start+32),offset);
       count.local++;
     }else{
       let t=(map[tag]-1)*64;
       const r=map[tag+1],a=map[tag+2],b=map[tag+3];
       for(let j=0;j<8;j++,offset+=pitch){
         for(let i=offset;i<offset+32;i+=4){
           const l=bank[t++];
           out[i]=r+l;out[i+1]=a+l;out[i+2]=b+l;out[i+3]=255
         }
       }
       count.shared++
     }
   }
   g.putImageData(dst,x0*8,y0*8);count.blocks++;e.remaining--
 }
 function area(e,x,y,w,h){
   if(!e.remaining)return e.surface;
   const {across,down,p,surface,grid}=e;
   const sx=p.cols/(16*p.w),sy=p.rows/(16*p.h);
   const endX=Math.min(across,Math.ceil((x+w)*sx)),endY=Math.min(down,Math.ceil((y+h)*sy));
   let dirty=false;
   for(let v=Math.max(0,Math.floor(y*sy));v<endY;v++)
     for(let u=Math.max(0,Math.floor(x*sx));u<endX;u++){
       const idx=v*across+u;
       if(e.seen[idx])continue;
       block(e,u,v);e.seen[idx]=1;dirty=true
     }
   if(dirty){
     // A single resample keeps the two sides of a block boundary coincident.
     const dest=surface.getContext('2d',{alpha:false});
     if(p.native)dest.drawImage(grid,0,0);
     else dest.drawImage(grid,0,0,p.w,p.h);
     if(!e.remaining){e.rgba=e.g=e.grid=null;grid.width=grid.height=1}
   }
   return surface
 }
 function full(id){
   const e=use(id);
   return area(e,0,0,e.p.w,e.p.h)
 }
 // A margin covers water refraction, moving flags and the next camera step.
 function reveal(pic,ox,oy,z){
   const e=surfaces.get(pic);
   if(e&&e.remaining)area(e,ox/z-56,oy/z-56,960/z+112,540/z+112);
   return pic
 }
 const frame=(im,id)=>pages[id]?use(id).surface:im[id];
 function stats(){return {...count,active:[...live.keys()],scaled:[...resized.keys()]}}
 return {load,frame,reveal,full,stats}
})();
