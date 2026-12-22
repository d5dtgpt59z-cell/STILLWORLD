// A separate bookmark inside Chapter I keeps every existing route number valid.
window.YoungVenn=function(api,data,adult){
 const {im,c,keys}=api,b={childhood:true,x:205,step:0,minutes:0,...data};
 let t=0,tread=0,facing=1,moving=false,line='',who='',wave=0;
 let acting=0,spokenAt=0,idle=0;
 const start=607,finish=1082,pace=(1020-start)/2.36;
 let bryn=b.step<3?start:b.step===3?Math.min(finish,start-b.start*pace):finish;
 const spots=[205,490,650,1020,1210,205],labels=['Mum','Mrs. Fenn','Bryn','Bryn','Dad','Blue door'];
 const goal=()=>['Mum is whistling in the kitchen.','Pick up Dad’s lunch at the striped stall.','Meet Bryn at Bell Bridge.','Race Bryn across the bridge!',near()?(idle>=12?'The ferry run takes seven minutes.':'Set the tower clock ahead.'):'Find Dad by the tower.','Take Dad’s note back to the blue door.',idle>=9?'Two knocks mean you’re ready.':'Remember Dad’s signal.'][b.step];
 function tell(name,s){who=name;line=s;spokenAt=acting;api.live(name+'. '+s)}
 function advance(step,name,s,film){
   b.step=step;api.checkpoint();const done=()=>tell(name,s);
   if(film==='kettle'&&api.reduced)GameScore.kettle();
   if(!film||!api.playFilm('home_'+film,done))done()
 }
 const near=()=>b.step===4?b.x>1120&&b.x<1395:b.step===1?b.x>=345&&b.x<=575:b.step===3?b.x>=1020:Math.abs(b.x-spots[Math.min(5,b.step)])<89;
 function key(k){
   if(k==='KeyX'&&!line){adult();return}
   if(line){if(api.ok(k)){line='';api.live(goal())}return}
   if(b.step===4&&near()&&['KeyW','KeyS'].includes(k)){
     b.minutes=(b.minutes+api.direction(k)+12)%12;GameEffects.play('cursor');return
   }
   if(!api.ok(k))return;
   idle=0;wave=.6;
   if(!near()){
     if(b.x>=345&&b.x<=575)tell('Mrs. Fenn','Bring the dish back, love. I only own the one.');
     else if(Math.abs(b.x-205)<85)tell('Mum','I can hear those boots from here, you know.');
     else if(Math.abs(b.x-1305)<94)tell('Dad','I’ll be here. I promised.');
     else api.live(goal());
     return
   }
   switch(b.step){
    case 0:return advance(1,'Mum','The kettle knows the first two notes. You’ll have to find the ending. Now fetch Dad’s pie.','kettle');
    case 1:return advance(2,'Mrs. Fenn','One hot pie. Bryn’s been waiting at the bridge. He swears he can beat you this year.');
    case 2:wave=0;b.start=t;return advance(3,'Bryn','Ready? Last one to the far post carries my bag! Hold Shift to run.');
    case 3:return advance(4,'Bryn',b.won?'You win! I’ll carry it. I should’ve left the rocks at home.':'I win! Mind the rocks. They’re for skipping.');
    case 4:
      if(b.minutes!==7)return tell('Dad','It takes seven minutes to run to the ferry. Give them all seven, even Mrs. Fenn.');
      return advance(5,'Dad','Take this home. One knock means give me a minute. Two means I’m ready to come in.','tower');
    case 5:GameScore.knock();b.step=6;api.checkpoint();return;
    case 6:GameScore.knock();if(!api.playFilm('home_boots',()=>adult()))adult();return
   }
 }
 function tick(dt){
   acting+=dt;
   // Keep running to the far landing even if Venn starts talking first.
   if(b.step>3||b.step===3&&!line)bryn=Math.min(finish,bryn+dt*pace);
   if(line)return;
   t+=dt;idle+=dt;wave-=dt;
   const dir=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
   moving=!!dir;if(!moving)return;idle=0;
   facing=dir;
   const dx=dt*dir*(keys.has('ShiftLeft')||keys.has('ShiftRight')?315:174);
   b.x=Math.max(60,Math.min(1380,b.x+dx));tread+=Math.abs(dx);
   if(b.step===3&&b.x>=1020&&b.won==null)b.won=t-b.start<2.36;
 }
 // Profile of the stone deck, in the 1440 × 810 village painting.
 const path=[[580,565],[610,565],[646,534],[685,514],[750,490],[805,477],
             [845,473],[890,477],[950,495],[992,517],[1030,539],[1064,562],[1092,565]];
 function paving(x){
   for(let i=1;i<path.length;i++){
     const [a,h]=path[i-1],[z,k]=path[i];
     if(x<a||x>z)continue;
     const u=(x-a)/(z-a),prev=path[i-2],next=path[i+1];
     const m=prev?(k-prev[1])/(z-prev[0]):0,n=next?(next[1]-h)/(next[0]-a):0;
     return h+(k-h)*u*u*(3-2*u)+(z-a)*u*(1-u)*(m*(1-u)-n*u)
   }
   return 565
 }
 // Redraw the near side from the original painting. Leave the arches
 // between the balusters open so passing legs show through.
 const wall=new Path2D(`M49 313V237L76 231V225L93 220V215H79V205L83 204
 Q79 185 99 185L103 182H114Q128 184 128 200H130V206
 Q184 187 241 181V173L258 170V168H274V170L288 173V181
 Q342 186 389 205L389 201H374Q373 185 390 185L399 183
 Q422 179 425 200H428V210H425V220L448 226V232L474 235V244L499 246V313Z`);
 for(const [x,y] of [[152,233],[179,226],[205,220],[231,214],[297,214],[322,219],[347,226],[373,234]]){
   wall.moveTo(x-6,y);wall.lineTo(x-6,y-13);wall.quadraticCurveTo(x,y-23,x+5,y-13);wall.lineTo(x+5,y);wall.closePath()
 }
 function railing(cam,top){
   c.save();c.translate(580-cam,240-top);
   c.clip(wall,'evenodd');c.drawImage(im.home_village,-580,-240,1440,810);c.restore();
   for(const x of [107,393]){
     c.save();c.translate(580-cam+x,240-top);
     c.clip(new Path2D('M-3 184L-6 169L-2 164V82H-5L0 60L5 82H3V164L7 171L5 184Z'));
     c.drawImage(im.home_village,-580-x,-240,1440,810);c.restore()
   }
 }
 // All three layers use village coordinates. The axle is the tiny gold
 // rivet in the painting. Leave the numeral ring and the hub untouched.
 let clockLayers;
 function clockwork(cam,top){
   const cx=1216.5,cy=281.5;
   if(!clockLayers){
     const layer=()=>{
       const el=document.createElement('canvas');el.width=el.height=192;
       const g=el.getContext('2d');g.scale(3,3);g.translate(32,32);return g
     };
     const plate=g=>g.drawImage(im.home_village,-cx,-cy,1440,810);
     const dial=layer();plate(dial);
     function lift(outline){
       const hand=layer(),mask=new Path2D(outline);
       hand.clip(mask);plate(hand);
       // Sample the matching lower sector in the same painted brass.
       dial.save();dial.clip(mask);dial.scale(1,-1);plate(dial);dial.restore();
       return hand.canvas
     }
     const hour=lift('M-3 -1 L-13 -5 L-23 -16 L-11 -13 L0 -4 Z');
     const minute=lift('M-1 -4 L22 -20 L26 -14 L11 -2 L4 1 Z');
     clockLayers={dial:dial.canvas,hour,minute}
   }
   const {dial,hour,minute}=clockLayers;
   c.save();c.translate(cx-cam,cy-top);c.imageSmoothingEnabled=true;
   c.beginPath();c.arc(0,0,29,0,7);c.clip();
   c.drawImage(dial,-32,-32,64,64);
   for(const [hand,period] of [[hour,720],[minute,60]]){
     c.save();c.rotate(b.minutes*2*Math.PI/period);c.drawImage(hand,-32,-32,64,64);c.restore()
   }
   c.beginPath();c.arc(0,0,4.5,0,7);c.clip();
   c.drawImage(im.home_village,-cx,-cy,1440,810);c.restore()
 }
 function draw(){
   const cam=Math.round(Math.max(0,Math.min(480,b.x-470)));
   const speaker={'Mrs. Fenn':415,Bryn:bryn,Dad:1305}[who];
   const staged=line&&speaker&&Math.abs(b.x-speaker)<80;
   const x=(staged?speaker+(who==='Mrs. Fenn'?83:-78):b.x)-cam;
   const y=paving(b.x),top=Math.round(200-(565-y)*.36),feet=y-top;
   c.save();c.drawImage(im.home_village,-cam,-top,1440,810);
   if(b.minutes)clockwork(cam,top);
   if(!api.reduced){
     c.save();c.globalAlpha=.8;
     for(let i=0;i<12;i++){
       const a=t+i*5;
       c.drawImage(im['plates/leaf.png'],(i*177+t*33)%1510-cam,((a*41)%710)-top+Math.sin(a)*15,16,10)
     }
     c.restore()
   }
   // The three rows have different boot baselines. Anchor every pose
   // at the feet so a nod or a hand gesture never slides the body.
   function local(pos,base,row,frame,h,turn=false){
     const run=row===-1,crowd=run?im.home_bryn:im.home_neighbors;
     const sw=crowd.width/4,sh=crowd.height/(run?1:3);
     const w=Math.round(h*sw/sh);
     const sole=run?.914:[.955,.937,.932][row];
     const center=run?.5:[[.63,.63,.63,.63],[.5,.5,.5,.5],[.54,.5,.49,.5]][row][frame];
     c.save();c.translate(Math.round(pos-cam),Math.round(base-top));
     c.fillStyle='#25102e61';c.beginPath();c.ellipse(0,0,w*.30,6,0,0,Math.PI*2);c.fill();
     if(turn)c.scale(-1,1);
     c.drawImage(crowd,frame*sw,run?0:row*sh,sw,sh,-Math.round(w*center),-Math.round(h*sole),w,h);c.restore()
   }
   function pose(name,period,offset,nearby){
     const talking=line&&who===name;
     if(api.reduced)return talking?3:0;
     if(talking){
       const age=acting-spokenAt;
       if(age<.16)return 1;
       if(age<.36)return 2;
       if(name==='Mrs. Fenn')return 3;
       if(name==='Bryn'&&b.step===3&&age>1.2)return 1;
       return age<1.45?3:2
     }
     const beat=(acting+offset)%period;
     if(beat<.26)return 1;
     if(!nearby||beat<1.6||beat>2.95)return 0;
     if(beat<1.82||beat>2.72)return 2;
     return name==='Bryn'&&beat>2.1&&beat<2.3?2:3
   }
   local(415,565,1,pose('Mrs. Fenn',5.7,1.3,Math.abs(b.x-415)<195&&b.step<=1),149);
   const running=bryn>start&&bryn<finish;
   if(running)local(bryn,paving(bryn)-6,-1,[1,2,3,2][Math.floor((bryn-start)/16)%4],120);
   else local(bryn,paving(bryn)-6,2,pose('Bryn',4.1,.3,Math.abs(b.x-bryn)<280),114,b.x<bryn);
   local(1305,565,0,pose('Dad',6.3,3.1,Math.abs(b.x-1305)<290),159);
   c.globalAlpha=.36;c.fillStyle='#230f2e';c.beginPath();c.ellipse(x,feet,36,7,0,0,7);c.fill();c.globalAlpha=1;
   const sprite=im.home_walk,w=sprite.width/4,f=wave>0?3:moving?[0,1,2,1][Math.floor(tread/19)%4]:1;
   c.save();c.translate(Math.round(x),Math.round(feet));c.scale(staged?(x+cam<speaker?1:-1):facing,1);c.drawImage(sprite,w*f,0,w,sprite.height,-45,-114,90,115);c.restore();
   if(b.step>=4&&b.won!=null){
     const pos=b.won?bryn-cam:x,base=b.won?paving(bryn)-top-6:feet;
     c.save();c.translate(pos+(b.won?19:-18),base-49);
     c.rotate(api.reduced?0:.12*Math.sin(tread/10));c.fillStyle='#2c1927';c.fillRect(-17,-9,34,26);
     c.fillStyle='#9c492b';c.fillRect(-15,-7,30,22);c.fillStyle='#e6a451';c.fillRect(-15,-6,30,7);
     c.fillStyle='#ffe399';c.fillRect(-3,-1,6,6);c.restore()
   }
   railing(cam,top);
   c.textAlign='center';c.font='bold 18px Georgia';
   function band(x,y,w,h){c.fillStyle='#110f23ec';c.beginPath();c.roundRect(x,y,w,h,8);c.fill();c.fillStyle='#ffe9ae'}
   if(!line){const left=b.step>=4?20:235;band(left,20,490,38);c.fillText('LARKWELL     •     '+goal(),left+245,45,468)}
   if(line){
     band(95,410,770,109);c.fillText(who,480,437);c.fillStyle='white';
     let rows=[''];for(const word of line.split(' ')){if(c.measureText(rows.at(-1)+word).width>695)rows.push('');rows[rows.length-1]+=word+' '}
     rows.forEach((s,i)=>c.fillText(s,480,466+i*25));c.fillText('E',837,498)
   }else{
     const cue=near()?b.step===4?'W −    S +      Clock   + '+b.minutes+' min      E    Fit pin':b.step>4?'E    Knock':'E    '+labels[b.step]:'A / D    Walk       Shift    Run      '+(spots[Math.min(5,b.step)]>b.x?'→':'←');
     band(260,454,440,42);c.fillText(cue,480,481);c.font='15px Georgia';c.fillText('X   Skip childhood',870,519)
   }
   c.restore()
 }
 return {childhood:true,goal,key,tick,draw,bookmark:()=>({...b,start:b.step===3?b.start-t:0}),state:()=>({...b,state:'childhood',id:'childhood',speaker:who,line})}
};
