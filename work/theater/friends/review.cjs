const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve('../../../outputs/STILLWORLD-First-Light/theater');
global.window=global;global.document={createElement:()=>createCanvas(640,360)};
require(root+'/projector.js');require(root+'/friends/layers.js');
async function main(){
 const imgs={};
 for(const name of ['plates/flash.png',...fs.readdirSync(root+'/friends').filter(f=>f.endsWith('.png')).map(f=>'friends/'+f)])imgs[name]=await loadImage(root+'/'+name);
 const sb=Array.from({length:6},(_,k)=>({id:'S'+k,frames:16,layers:[SablePortrait(k,k,16)]})),pp=Array.from({length:5},(_,k)=>({id:'P'+k,frames:16,layers:[PipPortrait(k,k%4,16)]}));
 const movie={width:640,height:360,background:'#5a3365',fps:24,shots:[...sb,...pp]};
 const stage=StillTheater.create(movie,imgs);
 const sw=createCanvas(1280,360*3),g=sw.getContext('2d');
 const pw=createCanvas(1280,360*3),h=pw.getContext('2d');
 for(const [i,f] of [0,6,8,13,5,3].entries()){
   const x=640*(i%2),y=Math.floor(i/2)*360;
   g.drawImage(stage.render(i*16+f).canvas,x,y);
   h.drawImage(stage.render((i%5+6)*16+f).canvas,x,y);
 }
 fs.writeFileSync('S.png',sw.toBuffer('image/png'));fs.writeFileSync('P.png',pw.toBuffer('image/png'))
}
main().catch(e=>{console.error(e);process.exitCode=1})
