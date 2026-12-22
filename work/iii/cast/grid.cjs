const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs');
(async()=>{for(const id of ['orrik','vesper']){
const im=await loadImage('assets/'+id+'.png');
for (let row=0; row<2; row++) {
 const k=4,m=15;
 const out=createCanvas((160*k+2*m)*2,(144*k+2*m)*2),g=out.getContext('2d');
 g.imageSmoothingEnabled=false;g.fillStyle='#293047';g.fillRect(0,0,out.width,out.height);
 for(let f=0;f<4;f++) {
   g.save();g.translate((f%2)*(160*k+2*m)+m,(f>>1)*(144*k+2*m)+m);
   g.drawImage(im,f*160,row*144,160,144,0,0,160*k,144*k);
   g.font='10px Courier';g.textAlign='center';g.fillStyle='#fff';
   for(let x=0;x<160;x+=10){g.fillStyle='#fff';g.fillText(x,k*x,-2);g.fillText(x,k*x,144*k+9);g.fillStyle='#88ffcc55';g.fillRect(x*k,0,1,144*k)}
   for(let y=0;y<144;y+=10){g.fillStyle='#fff';g.fillText(y,-7,k*y+2);g.fillText(y,160*k+6,k*y+2);g.fillStyle='#88ffcc55';g.fillRect(0,y*k,160*k,1)}
   g.restore()
 }
 fs.writeFileSync(__dirname+'/'+id+row+'.png',out.toBuffer('image/png'))
}
}})()
