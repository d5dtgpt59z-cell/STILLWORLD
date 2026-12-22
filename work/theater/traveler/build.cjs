'use strict';
// Sources are the two model sheets. All pin positions on the native cinema grid.
const {canvas,loadImage,pin,save,solid,crop,show,prep,poly,mask,seq,dir,D}=require('./art.cjs');
const fs=require('fs');
const {sin,cos,round:R,atan2,max,min,sqrt}=Math;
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
const boxes={};
function slice(key,source,bounds,mask0,matte){
 const [cx,cy,w,h,px,py]=bounds;
 const out=crop(mask0?mask(source,mask0):source,cx,cy,w,h);
 if(matte)matte(out);
 save(out,dir+key+'.png');boxes[key]=[px-cx,py-cy];return out
}
(async()=>{
 const front=prep(await loadImage('model.png'),384,256);
 const keys=prep(await loadImage('key.png'),593,253);
 const a=crop(front,250,0,104,252),b=crop(keys,0,0,160,253),other=crop(keys,200,0,160,253);
 const mantle=crop(front,0,0,220,243);
 slice('hips',b,[60,100,52,41,90,123],[72,99,104,99,113,139,104,135,100,133,89,130,86,131,76,131,63,135,60,135,60,124,67,116]);
 slice('jacket',b,[64,54,50,55,90,103],[68,55,109,52,113,68,103,86,103,96,107,102,105,108,70,108,68,90,69,86]);
 slice('hood',b,[70,37,57,29,97,48],[72,53,74,48,78,47,82,40,103,41,109,44,114,45,122,51,125,63,113,62,110,56,99,59,81,63,72,56]);
 const brow=[89,42,99,42,108,43,116,45,133,46,133,0,71,0,71,40];
 const tuft=[71,19,81,16,90,17,95,23,95,28,87,35,85,36,80,36,71,33];
 const high=[78,0,111,0,113,13,99,16,90,18,84,16,78,11];
 slice('hair',b,[69,2,64,45,98,43],[92,16,99,15,106,11,109,11,114,8,124,5,133,2,133,46,114,45,107,43,90,42,83,39,88,33,90,27]);
 slice('lock',b,[71,15,27,23,94,24],tuft);
 slice('curl',b,[80,0,36,20,107,14],high);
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
 const tread=crop(b,22,195,32,55);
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
 // An independent strand of weathered scarf. Three painted cels.
 const silk=seq('scarf',173,55,3,[33,98,159].map(y=>c=>{c.g.drawImage(keys,406,y-1,173,55,0,0,173,55)}));
 fs.writeFileSync('pins.json',JSON.stringify(boxes,null,1));
})()

