const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs');
const {width:w,height:h,clips,columns}=require('../../../outputs/STILLWORLD-First-Light/combat/cels.js');
loadImage('pipMotion.png').then(sheet=>{
const g=createCanvas(w,h).getContext('2d');
for(let [name,{first,n}] of Object.entries(clips)){let warn=[],bbox=[];
for(let i=0;i<n;i++){
const s=i+first;g.clearRect(0,0,w,h);g.drawImage(sheet,s%columns*w,Math.floor(s/columns)*h,w,h,0,0,w,h);
const data=g.getImageData(0,0,w,h).data,parts=[];
for(let j=3;j<data.length;j+=4){
 if(data[j]<55)continue;
 let ix=(j-3)/4,x=ix%w,y=Math.floor(ix/w);
 const points=new Set([ix]);
 for(let p of points)for(let delta of [-1,1,-w,w,-1-w,1+w,1-w,-1+w]){
     let q=(p+delta)*4+3;
     if(data[q]>=55){points.add(p+delta);data[q]=0}
 }
 let floor=Math.floor(Math.max(...points)/w);
 if(points.size<990)warn.push(i+'_'+points.size+'('+[x-16,y-24]+')');
 else bbox.push(floor-24);
}
}console.log(name,bbox.join(' '),'fragments',warn.join(' '))}
});
