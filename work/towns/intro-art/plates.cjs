const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs'),base='../../../outputs/STILLWORLD-First-Light/';
global.window=global;require(base+'theater/catalog.js');
(async()=>{for(let id of ["homes","beacon","bell","ink","doorDetail","laneAfter","homeAfter","town","smoke","sashes"]){
let k=TheaterArt[id]||TheaterArt["plates/"+id+".png"], i=await loadImage(base+k);console.log(id,i.width,i.height);let c=createCanvas(440,Math.round(i.height*440/i.width)),ctx=c.getContext('2d');ctx.fillStyle='#331c40';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(i,0,0,c.width,c.height);fs.writeFileSync(id+'.jpg',c.toBuffer('image/jpeg',95));}})();
