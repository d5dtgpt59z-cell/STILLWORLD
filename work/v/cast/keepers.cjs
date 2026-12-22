const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs'),vm=require('vm'),crypto=require('crypto'),assert=require('assert/strict');
let env={window:{}};vm.runInNewContext(fs.readFileSync('grove/inside.js','utf8'),env);
(async()=>{
 const im={};
 for(const n of ['merchants','keepers','quillShop','salvageShop','rill','vennField'])im[n]=await loadImage('assets/'+n+'.png');
 const out=createCanvas(990,505),g=out.getContext('2d');
 for(const [row,art,y] of [[0,'salvageShop',279],[1,'quillShop',306]]){
   const xo=495*row;
   g.save();g.beginPath();g.rect(xo,0,495,226);g.clip();g.translate(xo-588,142-y);
   g.drawImage(im[art],0,0);
   env.window.IndoorView.draw(g,im,{art,desk:[row,836,y,2.22],staff:'merchants'},row===0?2.2:2.7);
   g.restore()
 }
 g.save();g.beginPath();g.rect(0,226,990,279);g.clip();
 g.drawImage(im.rill,566,324,442,130,0,226,990,279);
 g.fillStyle='#1b183c8c';g.fillRect(0,226,990,279);
 g.imageSmoothingEnabled=false;
 for(const [k,row,f] of [[0,2,8],[1,2,0],[3,3,23],[4,3,0]]){
   const x=99+198*k;
   g.fillStyle='#17133e80';g.beginPath();g.ellipse(x,475,55,9,0,0,Math.PI*2);g.fill();
   g.drawImage(im.merchants,f*64,row*96,64,96,x-80,248,160,240)
 }
 g.fillStyle='#17133e80';g.beginPath();g.ellipse(495,475,56,9,0,0,Math.PI*2);g.fill();
 g.drawImage(im.vennField,0,0,96,96,375,248,240,240)
 g.restore();
 g.fillStyle='#301639';g.fillRect(0,223,990,5);g.fillRect(492,0,5,227);g.fillStyle='#ffcb86';g.fillRect(0,225,990,1);g.fillRect(494,0,1,227);
 fs.writeFileSync(__dirname+'/Counter-and-lane.png',out.toBuffer('image/png'));
 const report={},cell=createCanvas(64,96),c=cell.getContext('2d');
 for(const [row,who] of ['Kit','Ivo','Dad','Mrs. Fenn'].entries()){
   const distinct=new Set(),above=new Set(),expected=new Set();
   for(let f=0;f<32;f++){
     c.clearRect(0,0,64,96);c.drawImage(im.merchants,f*64,row*96,64,96,0,0,64,96);
     const d=c.getImageData(0,0,64,96).data;
     distinct.add(crypto.createHash('sha256').update(d).digest('hex'));
     above.add(crypto.createHash('sha256').update(d.subarray(0,64*56*4)).digest('hex'));
     let bottom=0;
     for(let p=3;p<d.length;p+=4)if(d[p]>0)bottom=Math.floor(p/256);
     assert.equal(bottom,89);
     expected.add(crypto.createHash('sha256').update(d.subarray(64*81*4)).digest('hex'))
   }
   report[who]={frames:32,unique:distinct.size,aboveCounter:above.size,bootPositions:expected.size};
   assert(distinct.size>15);assert(above.size>15);assert(expected.size===1)
 }
 fs.writeFileSync(__dirname+'/merchants.json',JSON.stringify(report,null,2));console.log(report);
})()
