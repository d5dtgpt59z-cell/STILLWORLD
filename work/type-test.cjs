const {PNG} = require('pngjs');
global.window={}; require('./type.js');
const f=window.RidgeType;
const lines = [
  'Venn', 'The bell should have rung by now.',
  'I could always hear it from here.',
  'Sable', 'I draw maps. Or I used to.',
  'It was here when I started drawing.',
  'Where is everyone? This is my home.',
  'It’s getting dark… “You’re home.”',
  'Pack my box with five dozen liquor jugs.',
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  'abcdefghijklmnopqrstuvwxyz',
  '0123456789 !?.,… “word” — • ()[]',
  'Listen for the bell     Find the house',
  'STILLWORLD'
];
const img=new PNG({width:396*2, height:2*(lines.length*24+16)});
const ctx={
  fillRect(x,y,w,h) {for(let j=2*y;j<2*(y+h);j++) for(let i=2*x;i<2*(x+w);i++) img.data.writeUInt32BE(this.fillStyle,(j*img.width+i)*4);},
  fillStyle:0x17152eff
};
ctx.fillRect(0,0,img.width/2,img.height/2);
lines.forEach((l,i)=>{
  f.draw(ctx,l,8,8+i*24,[0,3,12,13].includes(i)?0xffd889ff:0xfff4daff,i==13?4:1);
  console.log(l, f.width(l), f.width(l)/l.length);
});
require('fs').writeFileSync('./work/type-test.png',PNG.sync.write(img));
