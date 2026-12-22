const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs'),vm=require('vm');
const root='../../../outputs/STILLWORLD-First-Light/theater/';
const w={document:{createElement(){return createCanvas(1,1)}},VennCloseup:[],VennPortrait:()=>({})};
w.window=w;for(let f of ['projector','traveler/layers','road'])vm.runInNewContext(fs.readFileSync(root+f+'.js','utf8'),w);
(async()=>{
 const images={};for(let d of ['traveler','plates'])for(let f of fs.readdirSync(root+d).filter(x=>x.endsWith('.png')))images[d+'/'+f]=await loadImage(root+d+'/'+f)
 const projector=w.StillTheater.create(w.RoadNegative.opening,images);
 let shots=process.argv.slice(2).map(Number);if(!shots.length)shots=[27,63,104,147,166,182,226,281,335,385];
 const c=createCanvas(1280,360*Math.ceil(shots.length/2)),g=c.getContext('2d');
 shots.forEach((frame,i)=>{const crop=projector.render(frame);g.drawImage(crop.canvas,640*(i%2),360*Math.floor(i/2))});
 fs.writeFileSync('frames.png',c.toBuffer('image/png'));
})()
