'use strict';
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('fs');
const dir=__dirname+'/';
const {round:R,PI}=Math;
const D=PI/180;
const canvas=(w,h)=>{const c=createCanvas(w,h);c.g=c.getContext('2d');c.g.imageSmoothingEnabled=false;return c};
const pin=(c,img,px=0,py=0,x=px,y=py,rot=0,sx=1,sy=sx)=>{
 const g=c.g;g.save();g.translate(R(x),R(y));g.rotate(rot*D);g.scale(sx,sy);g.drawImage(img,-px,-py);g.restore()
}
const save=(c,file)=>fs.writeFileSync(file,c.toBuffer('image/png'));
function solid(c,n=122){
 const d=c.g.getImageData(0,0,c.width,c.height),p=d.data;
 for(let i=3;i<p.length;i+=4)p[i]=p[i]>=n?255:0;
 c.g.putImageData(d,0,0);return c;
}
const crop=(c,x,y,w,h)=>{const p=canvas(w,h);p.g.drawImage(c,-x,-y);return p};
function poly(c,p){
 const g=c.g;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath()
}
function mask(img,p,...neg){const out=canvas(img.width,img.height);out.g.save();poly(out,p);out.g.clip();out.g.drawImage(img,0,0);out.g.restore();
 for(const s of neg){out.g.save();poly(out,s);out.g.clip();out.g.clearRect(0,0,out.width,out.height);out.g.restore()}
 return solid(out)
}
function seq(file,w,h,columns,cels,refine=()=>{}){
 const sheet=canvas(columns*w,Math.ceil(cels.length/columns)*h);
 cels.forEach((c,i)=>{let cel=canvas(w,h);c(cel,i);refine(cel,i);sheet.g.drawImage(solid(cel),(i%columns)*w,Math.floor(i/columns)*h)});
 save(sheet,dir+file+'.png');return sheet
}

function paint(c,colour,coords){
 const g=c.g;g.fillStyle=colour;
 for(const pt of coords){
   if(!pt.length)continue;
   let [x,y,w=1,h=1]=pt;if(w<0){x+=w;w*=-1}g.fillRect(x,y,w,h);
 }
}
function tint(c,shade){
 let d=c.g.getImageData(0,0,c.width,c.height),a=d.data;
 for(let i=0;i<a.length;i+=4)if(a[i+3]){
   a[i]=R(a[i]*shade[0]);a[i+1]=R(a[i+1]*shade[1]);a[i+2]=R(a[i+2]*shade[2]);
 }
 c.g.putImageData(d,0,0);return c
}
function darker(c){return tint(c,[.68,.71,.92])}

function slice(key,source,bounds,mask0,matte){
 // Last two entries in bounds are the pin position before cropping.
 const [cx,cy,w,h]=bounds;
 const out=crop(mask0?mask(source,mask0):source,cx,cy,w,h);
 if(matte)matte(out);
 save(out,dir+key+'.png');return out
}

// Native 106 x 34 cels. Eased through the apex, air pressing on the underside.
// Polygonal run outlines here trace original ink contours, all edges stepped.
function brush(){
 const c=canvas(106,34),g=c.g;
 const palette=['#200b22','#350d25','#510d27','#730f29','#92102a','#a5142d','#bd1e2d','#ce332f','#e95534','#fa8535','#ffad46','#ffca60'];
 function mark(code,list){
   const p=list.trim().split(' ').map(q=>q.split(',').map(Number));
   g.fillStyle=palette[code];
   g.beginPath();for(let i=0;i<p.length;i++){const [x,y]=p[i];i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath();g.fill()
 }
 return {c,mark};
}
function low(){
 const {c,mark}=brush();
 mark(1,'2,19 5,17 11,14 18,12 24,9 30,7 36,5 43,5 48,7 53,10 59,13 64,14 70,14 75,11 79,9 91,6 97,4 102,1 104,1 105,3 100,5 94,9 87,14 83,17 79,18 74,20 69,21 64,24 56,26 52,26 45,24 39,24 33,29 36,24 34,22 33,20 29,20 27,21 29,18 34,15 33,14 27,12 23,13 18,16 20,14 15,15 11,17 8,16 5,18 2,21');
 mark(2,'4,18 20,12 31,7 40,6 46,7 60,14 71,15 88,7 100,4 92,10 80,17 70,20 62,24 53,25 45,23 39,23 36,25 35,20 30,19 36,16 37,13 30,11 26,11 20,14 14,14 9,16');
 mark(3,'9,15 14,12 23,10 31,7 46,7 55,12 61,14 69,14 76,11 89,7 103,2 98,6 93,8 78,15 64,21 52,22 47,20 44,15 42,11 37,10 29,9 23,13 18,13 13,15 8,16');
 mark(4,'6,17 20,11 32,6 40,5 48,8 57,13 61,14 69,14 77,10 91,6 100,4 92,8 78,13 67,18 59,19 51,16 39,8 33,8 30,8 19,12');
 mark(5,'30,7 40,5 45,6 51,9 60,13 68,14 76,12 89,8 78,13 71,16 66,17 57,16 53,15 44,10 38,8');
 mark(3,'45,20 53,22 62,21 54,24 46,23 39,22 36,26 36,23 33,20 28,20 35,17 40,17');
 mark(4,'39,20 44,21 47,23 39,22 35,26 37,22 34,21 38,21');
 mark(1,'62,15 69,12 71,9 78,6 83,6 91,5 95,4 91,8 77,10 69,14');
 mark(2,'69,13 74,8 81,5 88,6 95,4 89,8 78,10');
 mark(4,'67,10 73,6 77,5 83,6 91,6 101,2 95,6 88,8 80,8 74,7 70,9');
 mark(5,'20,10 34,6 38,5 44,5 50,8 58,12 55,13 46,9 39,7 34,7 21,11 16,13 12,13');
 mark(6,'16,12 30,7 37,5 42,5 49,8 59,13 68,15 64,16 57,15 45,9 38,6 35,7 30,7 24,10');
 mark(7,'71,7 76,5 81,5 85,7 79,7 76,6 72,8 66,11');
 mark(8,'23,10 32,6 37,5 43,5 49,8 55,11 65,14 59,15 53,12 41,7 35,6 29,8');
 mark(9,'31,6 36,5 42,5 49,8 43,7 36,6 32,7 28,7');
 mark(10,'35,5 41,5 45,7 41,6 36,6 32,7');
 mark(9,'52,11 58,12 62,14 59,14');
 mark(9,'72,7 77,5 80,5 75,7');
 mark(7,'16,12 23,10 17,13 12,14');
 mark(6,'8,16 10,14 18,13 13,15');
 mark(10,'38,6 41,5 44,6 48,8 45,8');
 mark(9,'43,7 49,8 54,11 60,13 59,14 48,9');
 mark(8,'56,13 58,13 64,15 69,15 64,16 61,15');
 mark(4,'60,17 69,17 77,14 84,11 80,14 69,18');
 mark(5,'40,11 45,12 52,16 48,15');
 mark(5,'50,19 53,20 55,23 46,21');
 mark(7,'72,7 77,6 83,7 79,8');
 mark(2,'50,22 58,23 63,23 58,24 54,24');
 mark(6,'99,3 103,1 104,2 101,3');
 return c
}
function high(){
 const {c,mark}=brush();
 mark(1,'0,22 4,18 9,17 13,17 17,16 21,13 23,11 28,9 34,8 41,8 49,12 56,15 62,16 67,14 71,10 76,8 82,5 90,4 97,4 104,1 105,3 98,7 88,10 83,14 77,18 70,22 66,27 63,28 60,26 57,28 48,27 44,28 41,29 39,29 41,25 38,21 29,19 26,16 20,19 14,23 11,24 14,20 9,19 6,19 4,20 0,23');
 mark(2,'2,20 8,17 14,18 22,13 28,10 38,9 48,12 59,16 63,16 72,11 87,5 98,5 86,10 76,17 67,22 64,26 60,25 56,27 46,26 43,27 44,24 41,18 36,16 26,15 16,19 13,22 14,19 10,19 6,18');
 mark(3,'5,18 16,16 22,11 30,9 39,8 52,13 60,16 64,16 75,9 90,5 82,9 74,16 66,20 61,24 53,25 47,23 43,18 38,13 33,12 25,15 20,17 13,19');
 mark(4,'13,18 21,13 26,10 34,8 40,8 51,12 56,15 63,15 70,12 78,9 91,6 76,12 69,17 63,19 57,21 53,20 50,17 40,11 34,10 28,12 23,13 18,17');
 mark(3,'66,10 72,7 80,5 88,4 95,4 99,3 96,7 91,8 82,7 76,8 70,10 66,13 63,13');
 mark(5,'65,12 76,6 83,4 92,5 102,2 95,6 89,7 83,6 77,7 74,8');
 mark(6,'68,10 76,6 86,4 90,6 83,6 78,7 71,10');
 mark(5,'7,17 12,16 18,15 23,11 29,10 34,8 41,8 47,10 51,13 59,15 65,15 71,12 67,16 60,19 51,16 46,13 39,11 31,11 23,13 16,17');
 mark(7,'21,13 27,9 34,8 42,8 51,13 59,15 63,16 57,16 53,15 45,11 39,10 32,9 24,12');
 mark(8,'23,11 27,9 37,8 44,9 50,12 40,9 35,9 31,10');
 mark(8,'68,10 74,7 80,5 85,5 88,6 81,6 76,7 72,10');
 mark(10,'27,10 34,8 38,8 41,9 33,9 29,10');
 mark(9,'52,14 58,15 57,16');
 mark(10,'73,8 79,5 84,5 79,6');
 mark(4,'14,16 22,11 18,15 15,17');
 mark(6,'9,17 13,16 16,16 13,17');
 mark(5,'13,18 19,14 21,14 17,18');
 mark(7,'14,16 18,15 19,15 16,17');
 mark(9,'24,12 30,9 35,9 30,10 23,13');
 mark(5,'40,12 46,14 49,17 46,16');
 mark(9,'40,8 45,9 50,12 47,12');
 mark(8,'48,12 52,13 58,16 54,15');
 mark(9,'54,14 60,15 63,16 59,16');
 mark(5,'76,9 74,12 69,14 73,11');
 mark(2,'53,22 59,23 64,21 61,23 55,24');
 mark(5,'99,4 104,1 104,2 101,4');
 mark(4,'60,25 71,19 66,23 63,26');
 return c;
}

const gold={w:'#fff6cf',h:'#ffdf83',t:'#ffb347',r:'#ee7b2e',s:'#fffedf'};
function key(rows){
 return c=>{
   for(const [x,y,run] of rows){
     let k=x;
     for(const v of run){
       if(v!=='.'){c.g.fillStyle=gold[v];c.g.fillRect(k,y,1,1)}k++;
     }
   }
 }
}
function gilt(){
 // x40 y15 of the hood. The pin is x27 y11 in the same plane.
 seq('brooch',16,13,8,[
   key([]),
   key([[2,1,'tth'],[1,2,'tt'],[0,3,'r'],[2,4,'t']]),
   key([[3,1,'hh'],[2,2,'hwh'],[2,3,'h'],[3,4,'t'],[1,6,'h'],[1,7,'t']]),
   key([[4,0,'t'],[3,1,'whh'],[4,2,'sww'],[4,3,'hht'],[3,4,'h'],[2,6,'h'],[2,7,'r']]),
   key([[5,0,'t'],[5,1,'hw'],[6,2,'ssw'],[5,3,'hwht'],[4,4,'h'],[3,6,'t'],[4,8,'t']]),
   key([[7,1,'t'],[8,2,'hw'],[7,3,'hww'],[6,4,'tt'],[6,5,'h'],[5,6,'t'],[5,8,'r']]),
   key([[9,2,'h'],[9,3,'hh'],[8,4,'th'],[8,5,'t'],[7,6,'r']]),
   key([[10,4,'t'],[9,5,'h'],[9,6,'r']])
 ]);
 // x40 y6 of the front bangs.
 seq('amber',20,26,6,[
   key([]),
   key([[3,3,'t'],[6,1,'rr'],[6,3,'r'],[7,4,'t'],[9,4,'r']]),
   key([[7,1,'t'],[8,2,'r'],[9,3,'r'],[9,4,'th'],[11,5,'t'],[12,6,'t'],[12,7,'r'],[14,9,'r']]),
   key([[10,4,'t'],[11,5,'h'],[12,6,'th'],[12,7,'t'],[13,8,'t'],[13,9,'r'],[14,11,'r'],[14,13,'tt'],[13,15,'r']]),
   key([[14,10,'r'],[14,12,'th'],[14,13,'t'],[13,16,'r'],[14,17,'t'],[15,18,'r'],[14,20,'t']]),
   key([[14,18,'r'],[14,20,'t'],[14,21,'t'],[14,23,'r'],[13,24,'t']])
 ]);
};

(async()=>{
 const front=await loadImage(dir+'source/figure.png');
 const keys=await loadImage(dir+'source/poses.png');
 const a=crop(front,250,0,104,252),b=crop(keys,0,0,160,253),other=crop(keys,200,0,160,253);
 const mantle=crop(front,0,0,220,243);
 slice('hips',b,[60,100,52,41,90,123],[72,99,104,99,113,139,104,135,100,133,89,130,86,131,76,131,63,135,60,135,60,124,67,116]);
 slice('jacket',b,[64,54,50,55,90,103],[68,55,109,52,113,68,103,86,103,96,107,102,105,108,70,108,68,90,69,86]);
 slice('hood',b,[70,37,57,29,97,48],[72,53,74,48,78,47,82,40,103,41,109,44,114,45,122,51,125,63,113,62,110,56,99,59,81,63,72,56]);
 const tuft=[71,19,81,16,90,17,95,23,95,28,87,35,85,36,80,36,71,33];
 const cowlick=[78,0,111,0,113,13,99,16,90,18,84,16,78,11];
 slice('hair',b,[69,2,64,45,98,43],[92,16,99,15,106,11,109,11,114,8,124,5,133,2,133,46,114,45,107,43,90,42,83,39,88,33,90,27]);
 slice('lock',b,[71,15,27,23,94,24],tuft);
 slice('curl',b,[80,0,36,20,107,14],cowlick);
 slice('sleeve',b,[99,56,28,48,110,64],[106,56,114,60,124,61,126,95,120,95,117,95,114,96,109,101,102,102,100,89,101,68]);
 slice('elbow',a,[72,94,23,59,83,98],[77,95,91,95,94,111,94,153,79,153,79,128,76,115,75,106,74,101]);
 slice('farSleeve',other,[47,51,26,48,69,62],[48,51,71,57,71,82,69,92,60,94,55,92,52,90,49,91,47,89],darker);
 slice('farElbow',b,[45,93,22,60,59,98],[46,93,53,96,67,100,62,126,59,135,60,152,45,152],darker);
 // Right trouser leg and left trouser leg are different drawings.
 const thighM=[51,127,70,127,74,134,76,138,77,145,78,151,83,162,84,194,53,194,51,156,51,146];
 const farM=[29,127,51,127,50,150,48,157,49,194,14,194,14,163,25,152,27,144];
 slice('thigh',a,[48,127,36,67,63,129],thighM);
 slice('farThigh',a,[14,127,38,67,40,129],farM,darker);
 // The buckles and sole are individually pinned for each heel lift.
 slice('shin',a,[53,189,26,44,65,189],[53,189,76,189,76,213,76,232,53,232]);
 slice('farShin',a,[16,189,26,44,29,189],[16,189,42,189,42,231,16,231],darker);
 const shoe=crop(a,56,222,35,26);
 const boots=seq('boot',36,36,3,[
   c=>pin(c,shoe,10,6,11,11),
   c=>{
     pin(c,shoe,10,6,11,11);
     paint(c,'#190d1d',[[4,19,7,13],[12,30,6],[20,28,9],[19,29,3],[29,27,2]]);
     paint(c,'#482635',[[5,21,4,9],[8,29,4,2],[21,27,6]]);
     paint(c,'#271524',[[5,22,4],[5,25,4],[5,28,5],[10,30,4]]);
     paint(c,'#945537',[[4,19,1,3],[9,30,2],[25,27]]);
   },
   c=>{
     pin(c,shoe,10,6,11,11);
     paint(c,'#1b0d20',[[1,18,7,12],[2,17,4],[4,16,4],[3,30,13,2],[14,30,7],[20,28,9],[19,29,3],[29,27,2]]);
     paint(c,'#4f2e37',[[2,19,5,9],[3,28,5,2],[6,29,6,2],[4,18,3],[21,27,6]]);
     paint(c,'#2c1629',[[1,20,7],[1,23,7],[1,26,7],[3,29,5],[6,20,1,3],[6,24,1,4],[5,19],[8,26,1,4],[8,30,3],[19,27,3],[23,27,2]]);
     paint(c,'#945537',[[2,19,1,3],[1,22],[8,30,2],[25,27]]);
   }
 ]);
 seq('farBoot',36,36,3,[0,1,2].map(i=>c=>{let v=boots; c.g.drawImage(v,36*i,0,36,36,0,0,36,36);darker(c)}));
 // Each fold hinges independently. Overlap follows the painted shadow boundaries.
 const c=crop(mantle,0,42,213,190);
 slice('drape',c,[78,8,132,120,202,24],[109,50,131,38,144,20,158,18,174,20,202,16,212,18,212,121,168,123,133,103,113,104,94,115,101,87,91,79,113,71,139,55]);
 slice('shoulderFold',c,[35,25,118,65,137,45],[33,42,135,31,150,32,152,51,139,55,127,64,98,80,80,76,67,71,54,65,35,64]);
 slice('lining',c,[17,61,132,83,127,92],[49,72,106,65,141,62,148,94,136,118,79,132,38,138,30,85]);
 slice('crest',c,[2,50,157,118,145,76],[2,115,7,63,58,65,70,75,81,76,91,75,99,75,114,72,126,70,145,58,157,65,149,79,112,91,103,92,82,96,66,110,53,118,39,129,24,140,9,140,12,116,58,108,71,93,70,87,65,84,39,84]);
 slice('tail',c,[6,88,150,100,133,103],[6,188,6,143,22,137,32,134,40,123,68,116,104,107,144,100,154,106,150,122,130,125,130,184,118,190]);
 // Transfer three poses of the silk to the native grid, with two
 // additional cels drawn between them.
 const sample=i=>c=>pin(c,crop(keys,406,[32,97,158][i],173,55),0,0,0,0,0,.61);
 seq('scarf',106,34,1,[sample(0),c=>pin(c,low()),sample(1),c=>pin(c,high()),sample(2)]);
 gilt();
})().catch(error=>{console.error(error);process.exitCode=1});
