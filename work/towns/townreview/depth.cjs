global.window=global;const canvas=require('@napi-rs/canvas');global.OffscreenCanvas=canvas.createCanvas;
const path=require('path');process.chdir(path.resolve(__dirname,'../../../outputs/STILLWORLD-First-Light'));
for(const module of ['assets','compact/stamps','neighborhoods/interiors','neighborhoods/streets'])require(path.resolve(module+'.js'));
(async()=>{
const im={};for(let id of new Set('residents works mineField copperUpper groveFloor underbough boughAfter rootBridge millLane laneAfter morningLane redAfter platform cutting orison canalLate path13 path6 abbey quay rill pilgrim spirePier residents chandlery inn office blueHouse luthier salvageShop quillShop tansyShop kitchen homeAfter morningHome chartLoft darkroom indexHall coachLate lockLate room gateLate copperUpper works'.split(' ')))im[id]=await canvas.loadImage(ArtFiles[id])
for(let id of 'forest forestAfter city cityAfter port forge abbey snow autumn morning mill stores music post inn'.split(' ')){
 const r=('mill stores music post inn'.split(' ').includes(id)?TownInside:TownStreet)(id,im);
 const base=canvas.createCanvas(r.width,r.height),ctx=base.getContext('2d'),onscreen=canvas.createCanvas(960,540),c=onscreen.getContext('2d');
 let start=performance.now();r.paint(ctx);ctx.getImageData(0,0,1,1);let t=performance.now(),n=0;
 for(let z of r.zoom){
  for(const [x,y] of [...Object.values(r.stops),[887,470],[648,578],[467,627]]){
   c.save();c.translate(480-x*z,270-y*z);c.scale(z,z);c.drawImage(base,0,0);r.animate(c,2+n/30);
   c.drawImage(im.residents,0,0,64,96,x-32,y-90,64,96);r.front(c,x,y);c.restore();c.getImageData(500,229,1,1);n++
  }
 }
 console.log(id,'paint',Math.round(t-start),'avg frame',((performance.now()-t)/n).toFixed(1),'n',n);
 base.width=onscreen.width=1;
}
})();
