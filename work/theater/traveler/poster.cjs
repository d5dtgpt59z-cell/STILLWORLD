const {createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas'),fs=require('fs'),vm=require('vm');
const root='../../../outputs/STILLWORLD-First-Light/theater/';
const w={document:{createElement(){return createCanvas(1,1)}},VennCloseup:[],VennPortrait:()=>({})};w.window=w;
for(let f of ['projector','traveler/layers'])vm.runInNewContext(fs.readFileSync(root+f+'.js','utf8'),w);
GlobalFonts.registerFromPath('/System/Library/Fonts/Supplemental/Baskerville.ttc','Baskerville');
GlobalFonts.registerFromPath('/System/Library/Fonts/Avenir Next.ttc','Avenir Next');
const ink='#151424',paper='#f3dfc3',gold='#f4bb78',violet='#bdadc1',line='#594254';
(async()=>{
 const images={};for(const f of fs.readdirSync(root+'traveler').filter(x=>x.endsWith('.png')))images['traveler/'+f]=await loadImage(root+'traveler/'+f);
 const {walk,hold}=w.VennApproach;
 const stage=w.StillTheater.create({width:250,height:264,background:ink,shots:[{id:'walk',frames:180,layers:[{x:183,y:255,children:walk}]},{id:'hold',frames:216,layers:[{x:183,y:255,children:hold}]}]},images);
 const C=createCanvas(1920,1220),g=C.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle=ink;g.fillRect(0,0,C.width,C.height);
 const rule=(x,y,width)=>{g.fillStyle=line;g.fillRect(x,y,width,1)};
 function type(t,x,y,pts=22,c=paper,font='Avenir Next',spacing=0){
    g.font=pts+'px "'+font+'"';g.fillStyle=c;
    if(!spacing){g.fillText(t,x,y);return}
    for(let q of t){g.fillText(q,x,y);x+=g.measureText(q).width+spacing}
 }
 const label=(t,x,y)=>type(t,x,y,17,gold,'Avenir Next',3);
 function draw(name,x,y,s=1,source){
   const img=images['traveler/'+name+'.png'];
   const r=source||[0,0,img.width,img.height];
   g.drawImage(img,...r,x,y,r[2]*s,r[3]*s)
 }
 function pose(frame,x,y,scale=1){
    const actor=stage.render(frame);
    g.drawImage(actor.canvas,x,y,250*scale,264*scale)
 }
 label('STILLWORLD     /     THE ROAD HOME',66,55);type('Venn on the ridge',62,126,66,paper,'Baskerville');
 type('ACTOR STUDY     01',1534,56,18,gold,'Avenir Next',4);
 type('396 exposures   ·   24 frames per second',1404,116,23,violet);
 rule(66,159,1790);
 pose(139,54,208,2);type('139',72,214,22,violet,'Menlo');type('The clasp catches the last light.',72,780,24,paper,'Baskerville');
 label('THE CLOAK',630,210);type('Each fold has a separate pivot.',630,251,26,paper,'Baskerville');
 draw('drape',633,283,1.5);draw('shoulderFold',869,255,1.5);draw('lining',1082,259,1.5);
 type('Drape',643,480,20,violet);type('Shoulder',902,395,20,violet);type('Lining',1136,411,20,violet);
 draw('crest',698,508,1.5);draw('tail',1014,473,1.5);
 type('Crest',736,707,20,violet);type('Torn hem',1062,650,20,violet);
 type('The hem catches up 17 frames after the shoulder.',630,780,22,paper,'Baskerville');
 label('THE SCARF',1378,210);type('Three poses and two inbetweens.',1378,251,26,paper,'Baskerville');
 for(let i=0;i<5;i++){
   type('0'+i,1382,323+i*81,19,violet,'Menlo');
   draw('scarf',1460,279+i*81,2,[0,i*34,106,34]);
   type(i%2?'Inbetween':'Key',1723,325+i*81,18,violet)
 }
 type('The frayed silk lifts before the heavier cloth.',1378,780,22,paper,'Baskerville');
 rule(66,815,1790);
 let dat=[[12,'Heel strike'],[18,'Lift'],[26,'Passing'],[34,'Weight transfer'],[142,'Last stride'],[163,'Settle'],[309,'The valley']];
 dat.forEach(([f,text],i)=>{
   const x=57+i*258;pose(f,x,855);type(String(f).padStart(3,'0'),x+10,1164,20,gold,'Menlo');type(text,x+65,1164,23,paper,'Baskerville');
 });
 fs.writeFileSync('Exposure.png',C.toBuffer('image/png'));
})();
