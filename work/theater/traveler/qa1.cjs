const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs'),vm=require('vm'),crypto=require('crypto'),assert=require('assert');
const root='../../../outputs/STILLWORLD-First-Light/theater/';
const w={document:{createElement(){return createCanvas(1,1)}}};w.window=w;
for(let f of ['projector','traveler/layers'])vm.runInNewContext(fs.readFileSync(root+f+'.js','utf8'),w);
(async()=>{
 const images={};for(const f of fs.readdirSync(root+'traveler').filter(x=>x.endsWith('.png')))images['traveler/'+f]=await loadImage(root+'traveler/'+f);
 const {walk,hold}=w.VennApproach;
 const stage=w.StillTheater.create({width:300,height:290,background:'#00ff00',shots:[{id:'walk',frames:180,layers:[{x:200,y:272,children:walk}]},{id:'hold',frames:216,layers:[{x:200,y:272,children:hold}]}]},images);
 let report={fps:24,frames:stage.frames,artworks:Object.keys(images).length,poses:0,stride:[],bounds:[300,290,0,0],largestDetached:0};
 const frames=[];
 for(let f=0;f<stage.frames;f++){
   const c=stage.render(f).canvas;
   const d=c.getContext('2d').getImageData(0,0,300,290).data;
   frames.push(crypto.createHash('sha256').update(d).digest('hex'));
   let vis=new Uint8Array(300*290),bounds=[300,290,0,0];
   for(let i=0;i<vis.length;i++)if(d[4*i+1]!==255||d[4*i]!==0||d[4*i+2]!==0){
     vis[i]=1;
     const x=i%300,y=Math.floor(i/300);bounds[0]=Math.min(bounds[0],x);bounds[1]=Math.min(bounds[1],y);bounds[2]=Math.max(bounds[2],x);bounds[3]=Math.max(bounds[3],y);
   }
   for(let i=0;i<4;i++)report.bounds[i]=(i<=1?Math.min:Math.max)(report.bounds[i],bounds[i]);
   const bits=[];
   for(let i=0;i<vis.length;i++)if(vis[i]){
      let queue=[i],n=0;vis[i]=0;
      while(queue.length){
       const pt=queue.pop();n++;
       for(let off of [-1,1,-300,300,-301,-299,299,301]){
         if(vis[pt+off]){vis[pt+off]=0;queue.push(pt+off)}
       }
      }if(n>=10&&n<100)console.log(f,n,i%300,Math.floor(i/300));bits.push(n)
   }
   bits.sort((a,b)=>b-a);
   report.largestDetached=Math.max(report.largestDetached,bits[1]||0);
   assert(bits[0]>10000);
 }
 report.poses=new Set(frames).size;
 for(let f=stage.frames-1;f>=0;f--){
   const c=stage.render(f).canvas;
   const d=c.getContext('2d').getImageData(0,0,300,290).data;
   assert.strictEqual(frames[f],crypto.createHash('sha256').update(d).digest('hex'));
 }
 report.reverse=true;
 for(let i=-1;i<=6;i++){
   const boot=walk.find(l=>l.id===(i%2===0?'venn-boot':'venn-farBoot'));
   const start=Math.max(0,Math.ceil(12+i*21.6));
   const until=Math.ceil(12+(i+1)*21.6);
   const points=[];
   for(let f=start;f<until;f++){
    const x=w.StillTheater.value(boot.x,f)+w.StillTheater.value([[0,158],[142,424.25],[163,444,'out']],f);
    points.push(x)
   }
   const drift=Math.max(...points)-Math.min(...points);
   assert(drift<1);report.stride.push({start,until,boot:boot.id,drift:Number(drift.toFixed(3))})
 }
 console.log(JSON.stringify(report,null,2))
})();
