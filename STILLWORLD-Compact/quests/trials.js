// One device per companion. The journal holds the state of the actual device
// (stops, path, stamps, wicks, wheels, notes, crane or ink), never a password.
window.QuestTrial=function(api,i,m,plan,save,solved){
 'use strict';
 const {c,im}=api,{round,min,max,sin,cos,PI}=Math;
 const {type,sweep,banner,gradient,headline,keys,ink,gold,paper,mint}=MenuInk(c,im);
 const titles=['The short handle','The shore in pencil','One stamp short','The blank lamp',
    'A place at the bench','The missing rest','Property of nobody','In my own hand'];
 const hint=()=>[
   'Fit the two stops four inches apart. Center the grip on the five.',
   'Trace a path through all three chalk crosses to the landing.',
   'Use three stamps on a twelve-penny card. Leave one penny due.',
   'Leave only the blank lamp lit. A wick switches both neighbors too.',
   'Turn the two wrenches until all three needles point straight up.',
   'Play the five beats in order. Give the silence a beat of its own.',
   'Stack both crates on the right. Keep the heavy one underneath.',
   'Write four strokes of your own. Include a rise, a dip and a loop.'
 ][i];
 const controls=[
   [['W S','Stop'],['A D','Slide'],['E','Fit']],
   [['WASD','Trace or retrace'],['E','File chart']],
   [['A D','Move'],['E','Stamp'],['W','Post']],
   [['A D','Move'],['E','Touch wick']],
   [['A','Left wrench'],['D','Right wrench'],['E','Stop pump']],
   [['A','Low'],['W','High'],['S','Rest'],['D','Middle'],['E','Listen']],
   [['A D','Move'],['E','Lift or lower']],
   [['A','Left loop'],['W','Rise'],['S','Dip'],['D','Right loop'],['E','Sign']]
 ][i];
 const blank=()=>[[1,9],[10],[0,0,0,0,0],[0,0,0,0,0],[2,5,5],[],[0,0,-1],[]][i];
 const rocks=[0,1,8,11,13],chalk=[6,2,4],values=[1,2,3,5,8],music=[0,1,2,3,0];
 const labels=['Low','High','Rest','Middle'],notes=[62,69,0,66],count=[2,1,5,5,1,1,3,1][i];
 const within=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
 const water=n=>!within(n,0,14)||rocks.includes(n);
 const adjacent=(a,b)=>Math.abs(a-b)===5||Math.abs(a-b)===1&&Math.floor(a/5)===Math.floor(b/5);
 function valid(v){
   if(!Array.isArray(v))return false;
   switch(i){
     case 0:return v.length===2&&v[0]<v[1]&&v.every(n=>within(n,1,9));
     case 1:return v[0]===10&&v.length<=10&&v.every((n,j)=>!water(n)&&v.indexOf(n)===j&&(!j||adjacent(n,v[j-1])));
     case 2:case 3:return v.length===5&&v.every(n=>within(n,0,1));
     case 4:return v.length===3&&v.every(n=>within(n,0,5));
     case 5:return v.length<=5&&v.every((n,j)=>music[j]===n);
     case 6:return v.length===3&&within(v[0],0,2)&&within(v[1],0,2)&&within(v[2],-1,1);
     case 7:return v.length<=4&&v.every(n=>within(n,0,3));
   }
 }
 if(!valid(m.work))m.work=blank();
 if(!within(m.cursor,0,count-1))m.cursor=0;
 let showing=false,warning='',listen=-1,beat=-1;
 function open(){
    showing=true;warning='';api.keys.clear();api.fx('open')
 }
 function close(){
    showing=false;api.keys.clear();listen=beat=-1
 }
 function done(){
    close();api.fx('turn');solved();save()
 }
 function warn(text){warning=text;api.fx('empty')}
 function sound(n){if(notes[n])api.fx('pipe:'+notes[n])}
 function tick(dt){
    if(listen>=0){
      listen+=dt;
      const next=Math.floor(listen/.69);
      if(next>=music.length){listen=beat=-1}
      else if(beat!==next){beat=next;sound(music[beat])}
    }
 }
 const stampCount=()=>m.work.reduce((a,b)=>a+b,0);
 const pennies=()=>m.work.reduce((n,on,j)=>n+on*values[j],0);
 const marks=()=>chalk.filter(n=>m.work.includes(n)).length;
 function key(code){
   const k=api.ok(code)?'E':code.replace(/^Key/,'');
   if(!['X','R','A','W','S','D','E'].includes(k))return;
   const v=m.work,j=m.cursor,dir=+(k==='D')-+(k==='A'),stroke='AWSD'.indexOf(k);
   warning='';
   if(k==='X'){close();api.fx('close');save();return}
   if(k==='R'){listen=beat=-1;m.work=blank();m.cursor=0;api.fx('turn');save();return}
   if(dir&&[2,3,6].includes(i)){
     m.cursor=(j+dir+count)%count;api.fx('detent');save();return
   }
   switch(i){
     case 0:
       if(k==='E'){
         if(v[1]-v[0]!==4)return warn('The grip must be four inches long.');
         if(v[0]+v[1]!==10)return warn('The stops must be the same distance from five.');
         return done()
       }
       if(dir){
         if(!within(v[j]+dir,j?v[0]+1:1,j?9:v[1]-1))return warn('That stop cannot slide any farther.');
         v[j]+=dir
       }else m.cursor=1-j;
       break;
     case 1:{
       if(k==='E'){
         if(marks()!==3)return warn('Every chalk cross belongs on this route.');
         if(v.at(-1)!==9)return warn('End the pencil line at the landing on the right.');
         return done()
       }
       const prev=v.at(-1),n=prev+[-1,-5,5,1][stroke];
       if(water(n)||!adjacent(n,prev))return warn('Open water. Follow the clear circles.');
       if(n===v.at(-2))v.pop();
       else if(v.includes(n))return warn('Retrace the last step to erase it.');
       else v.push(n);
       break
     }
     case 2:
       if(k==='W'){
         if(stampCount()!==3)return warn('The corner needs exactly three stamps.');
         if(pennies()!==11)return warn('Pip must collect just one penny at the door.');
         return done()
       }
       if(k!=='E')return;
       if(!v[j]&&stampCount()>=3)return warn('The corner is full. Lift a stamp with E first.');
       v[j]=1-v[j];
       break;
     case 3:
       if(k!=='E')return;
       for(const n of [j,(j+4)%5,(j+1)%5])v[n]=1-v[n];
       if(v.join('')==='00100')return done();
       break;
     case 4:
       if(k==='E'){
         if(v.some(Boolean))return warn('The pump is still running. Line up all three needles.');
         return done()
       }
       if(!dir)return;
       if(dir<0)v[0]=(v[0]+2)%6;
       else v[2]=(v[2]+1)%6;
       v[1]=(v[1]+6-dir)%6;
       break;
     case 5:
       if(k==='E'){listen=0;beat=-1;tick(0);return}
       listen=beat=-1;
       if(v.length>=5)return done();
       if(stroke!==music[v.length])return warn('Try beat '+(v.length+1)+' again. Use '+labels[music[v.length]].toLowerCase()+'.');
       sound(stroke);v.push(stroke);
       if(v.length===5)return done();
       break;
     case 6:{
       if(k!=='E')return;
       const held=v[2];
       if(held<0){
         if(v[1]===j)v[2]=1;
         else if(v[0]===j)v[2]=0;
         else return warn('No crate here. Move the sling over the cargo.')
       }else{
         if(held===0&&v[1]===j)return warn('The heavy crate would crush the small one.');
         v[held]=j;v[2]=-1;
         if(v[0]===2&&v[1]===2)return done()
       }
       break
     }
     case 7:
       if(k==='E'){
         if(v.length<4)return warn('Fill the four spaces before signing.');
         if(!v.includes(1)||!v.includes(2)||!(v.includes(0)||v.includes(3)))return warn('Try a fresh sheet with R. Use a rise, a dip and a loop.');
         return done()
       }
       if(v.length===4)return warn('Use E to sign or R for fresh paper.');
       v.push(stroke);
       break;
   }
   if(i!==5)api.fx(i===3?'chime':'detent');
   save()
 }
 // The tools borrow wood, brass, lamps and engraved scenery directly from
 // the locations. Front-facing markings remain legible in all field zooms.
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(round(x),round(y),w,h)};
 function line(x,y,u,v,w,color){
   c.beginPath();c.lineWidth=w;c.strokeStyle=color;c.moveTo(x,y);c.lineTo(u,v);c.stroke()
 }
 function ring(x,y,r,col,w=2){
   c.beginPath();c.arc(x,y,r,0,PI*2);c.lineWidth=w;c.strokeStyle=col;c.stroke()
 }
 function spot(x,y,r,color){
   const grad=c.createRadialGradient(x,y,0,x,y,r);
   grad.addColorStop(0,color+'bf');grad.addColorStop(1,color+'00');
   rect(x-r,y-r,r*2,r*2,grad)
 }
 const diamond=(x,y,r,col)=>TideUI.diamond(c,round(x),round(y),r,col);
 function disc(img,sx,sy,r,x,y,size,angle=0){
   c.save();c.translate(x,y);c.rotate(angle);
   c.beginPath();c.arc(0,0,size,0,PI*2);c.clip();
   c.drawImage(img,sx-r,sy-r,r*2,r*2,-size,-size,2*size,2*size);
   c.restore()
 }
 function ruler(v,j){
   const pos=n=>112+73.6*n;
   rect(105,196,750,166,ink);
   c.drawImage(im.drydock,510,480,730,145,108,192,744,150);
   gradient(108,192,744,150,[[0,'#471915a9'],[.42,'#ebaa512e'],[1,'#260b0bf0']]);
   rect(108,191,744,3,gold);rect(108,342,744,3,'#b8824e');
   for(let n=1;n<=9;n++){
     const x=pos(n);
     line(x,196,x,232,3,ink);
     if(n<9)for(let a=1;a<8;a++)rect(x+9.2*a,196,2,a===4?25:13,ink);
     banner(String(n),x,273,36,ink,49,.5);
     if(n===5)diamond(x,290,7,gold)
   }
   const a=pos(v[0]),b=pos(v[1]);
   line(a,307,b,307,4,gold);
   for(let n=0;n<2;n++){
     const x=pos(v[n]),col=n===j?mint:paper;
     if(n===j)spot(x,313,68,'#33dcb7');
     rect(x-5,282,11,54,'#26131a');rect(x-3,285,6,43,col);
     diamond(x,309,13,ink);diamond(x,309,10,col);
   }
   type('Left stop   '+v[0],150,372,j?paper:mint);
   type('Right stop   '+v[1],810,372,j?mint:paper,1);
   return 'Grip length    '+(v[1]-v[0])+' in.        Center    '+(v[1]+v[0])/2+' in.'
 }
 function chart(v){
   const xy=n=>[212+134*(n%5),202+79*Math.floor(n/5)];
   const sheet=api.routePrint(true);
   c.drawImage(sheet,0,sheet.height*.34,sheet.width,sheet.height*.39,68,160,824,244);
   gradient(68,160,824,244,[[0,'#030620de'],[.5,'#04041ea1'],[1,'#030620ed']],true);
   for(let n=0;n<15;n++){
     if(water(n))continue;
     for(const a of [n+1,n+5]){
       if(!water(a)&&adjacent(n,a))line(...xy(n),...xy(a),3,'#fff6dfa0')
     }
   }
   for(let j=1;j<v.length;j++){
     line(...xy(v[j-1]),...xy(v[j]),9,ink);
     line(...xy(v[j-1]),...xy(v[j]),5,mint)
   }
   for(let n=0;n<15;n++){
     const [x,y]=xy(n),active=v.includes(n);
     if(water(n)){
       c.strokeStyle='#72b4eb';c.lineWidth=2;
       for(const dy of [-4,3]){
         c.beginPath();c.moveTo(x-17,y+dy);
         for(let a=-17;a<=17;a++)c.lineTo(x+a,y+dy+2*sin(a*.41));
         c.stroke()
       }
       continue
     }
     if(v.at(-1)===n){spot(x,y,41,'#3bffe6');ring(x,y,23,mint,3)}
     diamond(x,y,18,ink);
     if(chalk.includes(n)){
       for(const d of [-1,1])line(x-8,y-8*d,x+8,y+8*d,4,active?mint:gold)
     }else ring(x,y,8,active?mint:paper,4)
   }
   type('Start',173,351,paper,1);
   type('Landing',787,274,gold);
   return 'Chalk crosses    '+marks()+' / 3'
 }
 function stamps(v,cursor){
   const pics=[[im.works,407,0],[im.groveFloor,0,40],[im.millLane,610,66],[im.drydock,569,0],[im.pilgrim,780,0]];
   for(let n=0;n<5;n++){
     const x=168+n*156,chosen=cursor===n;
     if(chosen)spot(x,287,130,'#4a97ac');
     c.save();c.translate(x,279-(chosen?13:0));c.rotate((n%2?1:-1)*.046);
     const col=v[n]?mint:chosen?gold:paper;
     rect(-66,-83,132,173,ink);
     rect(-63,-83,126,167,col);
     for(let k=-57;k<=57;k+=12){
       for(const d of [-1,1])diamond(k,84*d,4,ink)
     }
     for(let k=-77;k<=77;k+=12)for(const d of [-1,1])diamond(d*63,k,4,ink);
     c.drawImage(pics[n][0],pics[n][1],pics[n][2],466,509,-53,-73,106,120);
     gradient(-53,-73,106,120,[[0,'#11082800'],[1,'#110828ae']]);
     banner(values[n]+'p',0,29,44,paper,93,.5);
     type(v[n]?'Affixed':'Pence',0,55,ink,.5,100,2);
     if(v[n]){
       c.rotate(-.29);ring(31,-41,33,ink,4);ring(31,-41,27,ink);
       for(let k=0;k<3;k++)line(-65,-36+k*7,54,-36+k*7,2,ink)
     }
     c.restore();if(chosen)diamond(x,383,9,gold)
   }
   const d=12-pennies();
   return stampCount()+' / 3 stamps         Paid    '+pennies()+' p         '+(d>=0?'Due    ':'Over    ')+Math.abs(d)+' p'
 }
 function wicks(v,cursor){
   for(let n=0;n<5;n++){
     const x=166+157*n,y=230+30*sin(n*PI/4),lit=v[n],selected=n===cursor;
     const col=selected?mint:lit?gold:paper;
     if(lit)spot(x,y,132,'#ef7217');
     line(x,160,x,y-50,2,'#d78c48');
     disc(im.groveFloor,296,85,40,x,y,58);
     if(!lit){
       c.fillStyle='#0b0b2dc0';c.beginPath();c.arc(x,y,58,0,PI*2);c.fill()
     }
     ring(x,y,58,lit?gold:'#705a70');
     if(selected)ring(x,y,64,mint,3);
     type(['Baker','Ferryman','Blank','Pilot','Miller'][n],x,346,col,.5,144);
     if(lit)banner('Lit',x,394,25,gold,86,.5)
   }
   return 'The two end wicks touch.     '+v.reduce((a,b)=>a+b,0)+' / 5 burning'
 }
 function gears(v){
   for(let n=0;n<3;n++){
     const x=217+n*263,y=265,a=v[n]*PI/3;
     if(!a)spot(x,y,136,'#56f5cc');
     disc(im.tideWorks,223,443,51,x,y,86,a);
     ring(x,y,86,ink,5);ring(x,y,89,gold,2);
     for(let j=0;j<6;j++)diamond(x+96*sin(j*PI/3),y-96*cos(j*PI/3),j?5:10,j?gold:mint);
     line(x,y,x+72*sin(a),y-72*cos(a),14,ink);
     line(x,y,x+72*sin(a),y-72*cos(a),7,a?paper:mint);
     diamond(x,y,12,ink);diamond(x,y,9,a?gold:mint);
     type(['Left','Return','Right'][n],x,379,a?paper:mint,.5,180,2)
   }
   return 'Left drives two teeth. Right reverses the middle wheel.'
 }
 function score(v){
   for(let n=0;n<5;n++)line(130,212+22*n,830,212+22*n,2,'#f3d7979c');
   for(let n=0;n<5;n++){
     const played=n<v.length,hot=listen>=0?n===beat:n===v.length;
     const col=played?mint:hot?gold:paper;
     const x=194+143*n,note=music[n],y=[300,234,257,267][note];
     if(hot){spot(x,y,82,'#cf7a5b');diamond(x,380,8,gold)}
     if(note===2){rect(x-13,y-1,26,11,col)}
     else{
       c.fillStyle=col;c.beginPath();c.ellipse(x,y,16,10,-.43,0,PI*2);c.fill();
       line(x+13,y,x+13,y-64,5,col)
     }
     type(labels[note],x,336,col,.5,131,2);
   }
   return listen>=0?'Listening     Beat '+(beat+1):'Your part     '+v.length+' / 5 beats'
 }
 function cargo(v,cursor){
   const x=n=>211+269*n;
   const [big,small,held]=v;
   function crate(n,px,py){
     const w=n?116:181;
     rect(px-w/2-3,py-61,w+6,62,ink);
     c.drawImage(im.drydock,533,505,303,92,px-w/2,py-58,w,56);
     rect(px-w/2,py-58,w,56,n?'#39161638':'#1911207a');
     for(const d of [-1,1]){
       const edge=px+d*(w/2-16);
       rect(edge-6,py-58,12,56,ink);
       for(const r of [7,52])diamond(edge,py-r,4,gold)
     }
     type(n?'Light':'Heavy',px,py-37,paper,.5)
   }
   const hook=x(cursor);
   for(let n=0;n<3;n++){
     rect(x(n)-109,351,218,5,gold);
     type(['Coat','Spare','Cargo'][n],x(n),373,n===cursor?mint:paper,.5,168,2)
   }
   rect(x(0)-86,328,172,19,'#1185cb');
   diamond(x(0)+65,336,6,gold);
   if(held!==0)crate(0,x(big),big?351:328);
   if(held!==1)crate(1,x(small),(small?351:328)-(big===small&&held!==0?62:0));
   if(held<0){
     line(hook,154,hook,177,3,gold);diamond(hook,185,10,mint)
   }else{
     for(const d of [-1,1])line(hook,145,hook+d*(held?41:66),166,3,gold);
     crate(held,hook,218)
   }
   return held<0?'Sling empty':held?'Carrying the light crate':'Carrying the heavy crate'
 }
 function signature(v){
   // Continuous nib position. Each gesture begins and ends on the same line.
   function inkLine(strokes,x,y,scale,col){
     c.save();c.translate(x,y);c.scale(scale,scale);
     c.strokeStyle=col;c.lineCap='round';c.lineWidth=4;
     for(const n of strokes){
       c.beginPath();c.moveTo(0,0);
       switch(n){
         case 0:c.bezierCurveTo(59,-23,53,-62,13,-41);c.bezierCurveTo(-31,-14,47,29,129,0);break;
         case 1:c.bezierCurveTo(52,-33,68,-96,83,-76);c.bezierCurveTo(95,-59,26,27,129,0);break;
         case 2:c.bezierCurveTo(103,-57,66,60,38,49);c.bezierCurveTo(6,33,109,17,129,0);break;
         case 3:c.bezierCurveTo(117,-59,98,15,71,21);c.bezierCurveTo(33,36,25,-50,129,0);break;
       }
       c.stroke();c.translate(129,0)
     }
     if(strokes.length===4){
       c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(106,-24,119,11,189,-35);c.stroke()
     }
     c.restore()
   }
   c.save();c.translate(480,283);c.rotate(-.032);
   rect(-343,-106,718,248,ink);
   c.drawImage(im.office,418,451,845,264,-359,-117,718,235);
   rect(-359,-117,718,235,'#ffedcde6');
   type('Clerk',-312,-80,ink);inkLine([1,1,3,3],-221,-72,.42,'#785457');
   line(-316,46,326,46,1,'#955b51aa');type('Hush',-312,23,ink);
   inkLine(v,-220,46,1,ink);
   if(v.length<4)diamond(-220+129*v.length,46,5,'#b22f34');
   c.restore();
   return 'Ink on paper    '+v.length+' / 4 strokes'
 }
 function draw(){
   const {art,name}=plan;
   c.save();c.imageSmoothingEnabled=true;
   c.drawImage(im[art],0,0,960,540);
   gradient(0,0,960,540,[[0,'#09081feb'],[.35,'#09081fce'],[.78,'#060419d6'],[1,'#070412fc']]);
   sweep(1,-123,81,806,107,-.055);headline(titles[i],35,67,581,55,-.055);
   type(name,918,43,gold,1,279,2);
   type(hint(),480,113,paper,.5,891);
   const status=[ruler,chart,stamps,wicks,gears,score,cargo,signature][i](m.work,m.cursor);
   type(warning||status,480,438,warning?'#ffad88':mint,.5,889);
   keys([...controls,['R','Reset'],['X','Back']],491);
   c.restore()
 }
 return {key,tick,draw,open,hint,active:()=>showing,
    state:()=>showing?{lock:'vow'+i,cursor:m.cursor,work:m.work.slice(),msg:warning}:{}}
};
