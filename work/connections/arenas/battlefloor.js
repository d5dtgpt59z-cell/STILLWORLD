 // The field tiles remain under the actors. A half-resolution strip made
 // from the district's illustration supplies the view above the walkable
 // plane. Decode it once, then composite inexpensive moving planes.
 const site=locality||BellScene.location(room,chamber,voyage);
 const place=site.place;
 let floorArt,strip,gear,seaRig;
 const plane=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
 function backdropStrip(){
   if(!site.plate||!im[site.plate])return null;
   const pic=im[site.plate],a=plane(496,146),g=a.getContext('2d');
   g.imageSmoothingQuality='high';
   const horizon=['wood','field','cliff','frost','bridge','snow'].includes(place);
   const fraction=site.plate==='sea'?.77:horizon?.86:.80;
   const h=Math.min(pic.height*fraction,pic.width*.58);
   g.drawImage(pic,0,0,pic.width,h,0,0,496,146);
   const wash=g.createLinearGradient(0,0,0,144);
   wash.addColorStop(0,'#140f2342');wash.addColorStop(.55,site.late?'#2a16464c':'#130f2e36');
   wash.addColorStop(.91,'#18122b65');wash.addColorStop(1,'#110c24a8');
   g.fillStyle=wash;g.fillRect(0,0,496,146);
   const fade=g.createLinearGradient(0,85,0,145);
   fade.addColorStop(0,'#fff');fade.addColorStop(.23,'#fffffffc');fade.addColorStop(1,'#ffffff00');
   g.globalCompositeOperation='destination-in';g.fillStyle=fade;g.fillRect(0,0,496,146);
   return a
 }
 function gearStamp(){
   const a=plane(108,108),g=a.getContext('2d');
   g.translate(54,54);
   // Tooth flanks, pin bosses, air gaps and the polished outer rim.
   for(let n=0;n<24;n++){
     g.rotate(PI/12);
     for(const [w,h,col] of [[10,13,'#29152a'],[8,11,'#9e4e32'],[7,3,'#eea154']]){
       g.fillStyle=col;g.fillRect(-w/2,-51,w,h)
     }
     if(n%3===0){
       g.fillStyle='#271229';g.fillRect(-6,0,12,39);
       g.fillStyle='#94442c';g.fillRect(-4,0,8,37);
       g.fillStyle='#ed9856';g.fillRect(-4,4,2,33)
     }
   }
   for(const [r,w,col] of [[38,13,'#230f24'],[39,9,'#a3502c'],[43,2,'#ffa75e'],[37,2,'#663029'],[12,8,'#28172a'],[12,5,'#df7236'],[6,3,'#ffbf66']]){
     g.beginPath();g.arc(0,0,r,0,TAU);g.strokeStyle=col;g.lineWidth=w;g.stroke()
   }
   return a
 }
 function cutGear(x,y,r,a){
   if(!gear)gear=gearStamp();
   c.save();c.translate(x,y);c.rotate(a);c.drawImage(gear,-r,-r,r*2,r*2);c.restore()
 }
 function packetRig(){
   const a=plane(496,147),g=a.getContext('2d');
   const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
   const rail=x=>R(109-16*((x-246)/246)**2);
   // Raised gunwale. Curved planks, bronze caps, rope runs and lamps.
   for(let x=0;x<496;x++){
     const y=rail(x);
     rect(x,y+17,1,35,'#301a29');rect(x,y+19,1,29,'#894531');
     for(let j=0;j<4;j++){
       rect(x,y+19+j*7,1,1,'#cb773a');rect(x,y+25+j*7,1,1,'#592739')
     }
     rect(x,y+41,1,5,'#231327');rect(x,y+42,1,1,'#ffd07b');
     rect(x,y,1,5,'#2a1127');rect(x,y+1,1,2,'#cd6b32');rect(x,y,1,1,'#ffd78a');
     if(x%12<8)rect(x,y+2,1,1,'#e99446');
     if(x%11<2)rect(x,y+21+(x%2)*9,1,1,'#d5824b');
     if(x%6===1)rect(x,y+25,2,1,'#501c2b');
     if(x%8<4)rect(x,y+9,1,1,'#ffce7a');
     rect(x,y+10,1,1,'#412332')
   }
   for(let x=9;x<496;x+=30){
     const y=rail(x);
     rect(x-2,y-2,6,42,'#351828');rect(x-1,y,4,39,'#995039');rect(x-1,y,1,36,'#ce8043');
     rect(x-3,y-3,8,4,'#4a2632');rect(x-3,y-3,8,1,'#ffbd56');rect(x-3,y-2,7,1,'#9e552c');
     rect(x,y+24,1,2,'#fdc47b')
   }
   for(const x of [39,429]){
     const y=rail(x);
     rect(x-6,y-15,12,12,'#342036');rect(x-4,y-14,8,8,'#f29235');
     rect(x-2,y-12,4,5,'#fff9bb');rect(x-3,y-17,6,2,'#cf7d48');
     rect(x-1,y-19,2,3,'#ffcd70');rect(x-6,y-5,12,1,'#d48d53')
   }
   // Mast and running rigging.
   for(const [x,h] of [[250,136],[46,117]]){
     const right=x===250;
     if(right){
       rect(x-13,h-4,27,6,'#26152a');rect(x-13,h-5,27,3,'#ae6137');
       rect(x-11,h-7,23,4,'#512b2b');rect(x-12,h-9,25,2,'#ecac54');
       rect(x-8,0,17,h-10,'#1c172e');rect(x-6,0,13,h-10,'#8c4130');rect(x-5,0,3,h-10,'#eb9752');rect(x,0,4,h-10,'#5d2e2c');
       for(let y=70;y<120;y+=22){
         rect(x-8,y,17,5,'#271833');rect(x-7,y,15,3,'#955237');rect(x-7,y,14,1,'#ffba51')
       }
     }
     for(let i=0;i<2;i++)for(let y=0;y<111;y++){
       const dx=R(y*(right?1.34:.58)+i*8);
       rect(x+dx,y,2,1,'#1e192c');if(y%3)rect(x+dx,y,1,1,'#ac6654')
     }
   }
   // Rig stays at the sides. Each lantern uses a hood of hammered brass.
   for(let y=0;y<=114;y++){
     for(const x of [481,489]){
       const dx=R(y*.33);if(y>96)continue;
       rect(x-dx,y,2,1,'#200e24');
       if(y%3)rect(x-dx,y,1,1,'#a0663c')
     }
   }
   return a
 }
 function packet(t){
   const late=site.late,sw=R(3*sin(t*1.34));
   const y=138+sw;
   box(-16,-18,992,y+18,grad(0,y,late?['#352547','#944b69','#ffc285']:['#254a7c','#5998c0','#fff0c2']));
   for(let i=0;i<25;i++){
     const x=R(((i*227+t*(4+i%4))%1090)-80),h=R(63+i*59%77+sw);
     box(x,h,59+i%9*7,3,'#fff9e626');box(x+27,h-3,51,3,'#fff3da25')
   }
   box(-16,y,992,132,grad(y,110,late?['#8e6582','#4b486d','#1b2442']:['#4da8c3','#247396','#122e52']));
   for(const pt of site.coast||[]){
     const col=late?pt.far?'#865277':'#4a3457':pt.far?'#5481a0':'#315978';
     box(2*pt.x,y-pt.y*2,2,pt.y*2+2,col);
     if(pt.y>3){
       box(2*pt.x,y-4,2,5,late?'#b07773':'#438477');
       if(pt.x%3===0)box(2*pt.x,y-pt.y*2-2,2,pt.x%5+2,col)
     }
   }
   for(let i=0;i<188;i++){
     const z=(i*77%101)/100,k=1+6*z;
     const x=R((i*379+1070-(t*k*5+i*41)%1070)%1070-64),v=y+3+R(z*61+sin(t*2+i)*k*.47);
     box(x,v,R(4+z*19),z>.65?2:1,i%3?'#d3fbff5e':'#17235466');
     if(i%7===0)box(x+5,v-2,8,2,'#ffedac96')
   }
   if(!seaRig)seaRig=packetRig();
   c.drawImage(seaRig,-16,-18,992,294);
   // Wind fills the mail packet's cream sail. Same winged postmark and
   // teal hem as SurveyBoat, seen now from the deck.
   c.save();c.translate(481,103+R(4*sin(2.1*t)));c.scale(1.9,1.9);
   const patch=(col,...p)=>{c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fillStyle=col;c.fill()};
   const x=R(3*sin(2.1*t));
   patch('#291834',-101,-61,93,-61,87,14,48,30,-44,26,-85,14);
   patch('#e7a34e',-99,-60,92,-60,85,13,48,28,-44,25,-84,12);
   patch('#f6dda1',-98,-59,90,-59,83,8,46,24,-44,21,-82,9);
   patch('#fff2be',-94,-59,86,-59,76,5,46,22,-44,18,-80,6);
   patch('#1f7078',-82,7,-44,18,46,21,84,6,83,10,48,27,-44,24,-83,11);
   for(const side of [-1,1]){
     c.save();c.scale(side,1);
     patch('#eac483',39+x,-60,54+x,-60,56,0,47,21,41,22,48,3);
     patch('#cf3a34',0,3,34,-18,26,-4,11,3,30,-1,23,6,11,10,0,15);c.restore()
   }
   patch('#791f37',-14,3,0,-15,14,3,0,20);
   patch('#e6a14c',-8,3,0,-9,8,3,0,14);
   patch('#fff8c8',-4,3,0,-3,4,3,0,8);c.restore();
   for(const [x,h] of [[62,165],[842,166]])light(x,h,37,'#ffb637',.38+.1*sin(t*4));
   box(-16,164,992,203,grad(164,203,['#0e183200','#0e183233','#100a2457']))
 }
 function atmosphere(t){
   const wood=place==='wood'||place==='field';
   const ice=['snow','cliff','frost'].includes(place);
   const factory=['mill','forge'].includes(place);
   const wet=['sea','yard','water','tide'].includes(place);
   const under=['deep','shade','water'].includes(place);
   c.save();
   if(wood||under||place==='choir'){
     c.globalCompositeOperation='lighter';
     for(let i=0;i<5;i++){
       const x=R(173*i+180+20*sin(t*.27+2*i));
       const v=under?89:-155;
       c.beginPath();c.moveTo(x,0);c.lineTo(x+21,0);c.lineTo(x+v+79,318);c.lineTo(x+v,318);
       c.fillStyle=grad(0,318,[wood?'#ffe09825':'#89f6ff21','#b0ebfa0e','#9cbeff00']);c.fill()
     }
   }
   if(under){
     for(let i=0;i<11;i++){
       const x=85+(i*221)%820,y=89+(i*166)%136+12*sin(.76*t+i);
       const r=4+i%4*2;
       c.save();c.translate(R(x),R(y));c.rotate(i+t*(i%2?1:-1)*.18);
       box(-r,-r,r*2,r*2,'#12102a');box(-r+1,-r+2,r*2-2,r*2-2,'#42516c');
       box(-r,-r,r*2,2,site.accent);box(-r+2,-r+4,r-1,2,'#798aa5');c.restore()
     }
   }
   if(factory){
     c.save();c.globalAlpha=.69;
     cutGear(46,72,101,t*.15);cutGear(172,120,56,-t*.27);cutGear(900,107,87,-t*.15);
     c.restore();
     for(let i=0;i<18;i++){
       const u=(i*.68+t*.45)%1,x=(i%2?68:890)+18*sin(t+i)+u*19,y=232-113*u;
       light(x,y,14+u*43,'#ffcf9b',.08*sin(PI*u))
     }
   }
   // Airborne lights are drawn behind combatants. Nothing competes with
   // action labels, hit numbers or the first row of the command window.
   for(let i=0;i<(ice?71:37);i++){
     const k=(i*.871+t*(.09+i%4*.016))%1;
     const x=R((i*257+1032+t*(ice?48:7)+19*sin(i+t))%1032-35);
     const y=R(ice?54+k*290:326-k*259);
     c.globalAlpha=sin(PI*k)*(.58+.24*sin(i*7+t*2));
     if(ice){box(x,y,2+i%3,2,cream);box(x-2,y-2,2,2,'#ffffff7e')}
     else if(wood&&i%3===0){
       box(x,y,7,2,'#4c743d');box(x+R(2*sin(i+t*4)),y-2,5,2,site.late?'#db9a52':'#b9d66b')
     }else if(factory){box(x,y,2,2+i%4,'#ffab52');box(x,y-1,2,2,'#ffdf99')}
     else if(wet){if(place==='water')oval(x,y,1+i%4,'#a7eefd',1);else if(y>204)box(x,y,2+i%6,1,'#bad9ff')}
     else if(i%6)box(x,y,2+i%2,2,site.accent);
     else star(x,y,3,cream);
   }
   c.restore()
 }
 function stageFloor(theme,t){
   if(!floorArt){
     // The biome determines the floor material, independently of the
     // enemy name. Different terrain must never reuse a cached texture.
     const plan={unit:2,bounds:[[-16,147],[980,147],[980,434],[-16,434]],stops:[]};
     floorArt=LocalSurvey.build({flag:k=>k==='broken'&&site.late},'arena-'+place,plan,992,440,site.floor||theme);
     strip=backdropStrip()
   }
   c.save();c.imageSmoothingEnabled=false;c.drawImage(floorArt,-16,-18);
   box(-16,-18,992,440,grad(0,420,['#0a0e2b38','#1f143449','#190e2d84']));
   if(strip)c.drawImage(strip,-16+R(3*sin(t*.23)),-18,992,292);
   if(place==='sea')packet(t);
   if(place==='wood'||place==='field'){
     box(-16,175,992,214,grad(175,214,['#12485800','#1b515350','#0c152c98']));
     for(let i=0;i<59;i++){
       const x=i*83%954,y=212+i*61%170;
       box(x,y,6,2,'#1c1c35a1');box(x+2,y-2,3,2,'#7b93427e')
     }
   }
   atmosphere(t);c.restore()
 }
