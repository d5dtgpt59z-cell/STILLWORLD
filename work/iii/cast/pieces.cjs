const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs');
const {clips}=require('../../../outputs/STILLWORLD-First-Light/combat/cels.js');
(async()=>{for(const id of process.argv.slice(2)){
const im=await loadImage(__dirname+'/'+id+'Motion.png');
 const out=createCanvas(192,176),g=out.getContext('2d');
 for(let [clip,{first,n}] of Object.entries(clips)){
 let errors=[];
 for(let f=0;f<n;f++) {
   g.clearRect(0,0,192,176);
   g.drawImage(im,((f+first)%12)*192,Math.floor((f+first)/12)*176,192,176,0,0,192,176);
   const img=g.getImageData(0,0,192,176).data;
   const p=new Uint8Array(192*176);
   for(let i=0;i<p.length;i++)if(img[4*i+3]>73)p[i]=1;
   const islands=[];
   for(let i=0;i<p.length;i++)if(p[i]){
     p[i]=0;const group=[i];
     for(let t=0;t<group.length;t++){
       const j=group[t];
       for(const k of [j-193,j-192,j-191,j-1,j+1,j+191,j+192,j+193])if(p[k]){p[k]=0;group.push(k)}
     }
     if(group.length>6)islands.push([group.length,group[0]%192-16,Math.floor(group[0]/192)-24])
   }
   if(islands.length>1)errors.push(f+': '+islands.sort((a,b)=>b[0]-a[0]).slice(1,5).map(([n,x,y])=>n+' at '+x+','+y).join(' '));
 }
 if(errors.length)console.log(id,clip,errors.join(' '));
}
}})()
