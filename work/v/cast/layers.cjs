const fs=require('fs'),{createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
const [id,...bits]=process.argv.slice(2);
let s=fs.readFileSync('animation/'+id+'.cjs','utf8');
s=s.slice(0,s.indexOf(' return (c,clip'))+'return {' +bits.join(',')+'}}';
const inst={};new Function('module','require',s)(inst,()=>require('../../../outputs/STILLWORLD-First-Light/animation/hinges.cjs'));
const obj=inst.exports({sheet:await loadImage('assets/'+id+'.png'),createCanvas});
const out=createCanvas(1440,288*bits.length),g=out.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#263324';g.fillRect(0,0,1440,out.height);g.fillStyle='white';
for (const [i,k] of bits.entries())for(const [j,[name,part]] of Object.entries(obj[k]).entries()){g.fillText(name,233*j,288*i+20);g.drawImage(part,30,0,115,144,233*j,288*i,230,288)}
fs.writeFileSync(__dirname+'/layers.png',out.toBuffer('image/png'));
})()
