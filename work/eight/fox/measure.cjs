const sharp=require('sharp');
(async()=>{
for (let id of process.argv.slice(2)){
 let {data:a,info:{width:w,height:h}}=await sharp(id+'-raw.png').raw().toBuffer({resolveWithObject:true});
 console.log(id);
 for(let i=0;i<16;i++){
 const row=i>>2,col=i%4, xe=row===2?[0,330,670,995,w]:row===3?[0,328,680,1025,w]:[0,335,670,1030,w], ye=[0,260,550,828,h];let x1=xe[col],x2=xe[col+1],y1=ye[row],y2=ye[row+1];
 let l=x2,r=x1,t=y2,b=y1;
 for(let y=y1;y<y2;y++)for(let x=x1;x<x2;x++){
 if(a[4*(y*w+x)+3]<128)continue;
 l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
 }
 let left=9999,right=0;
 for(let y=b-14;y<=b;y++)for(let x=l;x<=r;x++)if(a[4*(y*w+x)+3]>130){left=Math.min(left,x);right=Math.max(right,x)}
 console.log(i,[l,t,r,b+1],r-l+1,b-t+1,'foot',Math.round((left+right)/2),'mid',Math.round((l+r)/2),'gap',Math.min(l-x1,t-y1,x2-r-1,y2-b-1));
 }
}
})()
