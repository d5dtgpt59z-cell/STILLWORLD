const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const root=path.resolve('../../../outputs/STILLWORLD-First-Light/theater');
global.window=global;global.document={createElement:()=>createCanvas(640,360)};
for(const script of ['projector','traveler/layers','face/layers','friends/layers','catalog','performance','road','reels'])require(root+'/'+script+'.js');
const digest=c=>createHash('sha256').update(c.data()).digest('hex');
async function main(){
 const imgs={};
 for(const file of Object.keys(TheaterArt))imgs[file]=await loadImage(root+'/'+file);
 const sw=createCanvas(1280,360*4),g=sw.getContext('2d');
 let j=0,total=0;
 const report=[];
 for(const [name,pieces] of Object.entries({wire:['An ear to the wire','The survey','Can you see him?'],tide:['Six strokes'],promo:['Witness','The courier']})){
  const scene={...Reels[name],captions:[],shots:Reels[name].shots.filter(s=>pieces.includes(s.id))};
  const stage=StillTheater.create(scene,imgs), hashes=[];
  let start=0;
  for(const shot of scene.shots){
    const n=shot.frames;
    for(let i=0;i<n;i++){
      const idx=i+start;
      const c=stage.render(idx).canvas;hashes.push(digest(c));
      if(i===7||i===n-8&&name==='promo'){
         g.drawImage(c,j%2*640,Math.floor(j/2)*360);j++
      }
    }
    start+=n;
    report.push([name,shot.id,shot.frames]);total+=n;
  }
  for(let i=hashes.length-1;i>=0;i--)if(hashes[i]!==digest(stage.render(i).canvas))throw Error('seek '+i);
 }
 fs.writeFileSync('theater.png',sw.toBuffer('image/png'));console.log(report,total);fs.writeFileSync('report.json',JSON.stringify({reverseSeekMatches:total,shots:report},null,2))
}
main().catch(e=>{console.error(e);process.exitCode=1})
