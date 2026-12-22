// A separate bookmark inside Chapter I keeps every existing route number valid.
window.YoungVenn=function(api,data,adult){
 const {im,c,keys}=api,b={childhood:true,x:205,step:0,minutes:0,...data};
 let t=0,tread=0,facing=1,moving=false,line='',who='',wave=0;
 const spots=[205,490,650,1020,1210,205],labels=['Mum','Mrs. Fenn','Bryn','Bryn','Dad','Blue door'];
 const goal=()=>['Mum is whistling in the kitchen.','Pick up Dad’s lunch at the striped stall.','Meet Bryn at Bell Bridge.','Race Bryn across the bridge!','Help Dad set the tower seven minutes fast.','Take Dad’s note back to the blue door.','Knock again.'][b.step];
 function tell(name,s){who=name;line=s;api.live(name+'. '+s)}
 function advance(step,name,s,film){
   b.step=step;api.checkpoint();const done=()=>tell(name,s);
   if(film==='kettle'&&api.reduced)GameScore.kettle();
   if(!film||!api.playFilm('home_'+film,done))done()
 }
 const near=()=>b.step===3?b.x>=1020:Math.abs(b.x-spots[Math.min(5,b.step)])<89;
 function key(k){
   if(k==='KeyX'){adult();return}
   if(line){if(api.ok(k)){line='';api.live(goal())}return}
   if(b.step===4&&near()&&['KeyW','KeyS'].includes(k)){
     b.minutes=(b.minutes+api.direction(k)+12)%12;GameEffects.play('cursor');return
   }
   if(!api.ok(k))return;
   wave=.6;
   if(!near()){
     if(Math.abs(b.x-490)<85)tell('Mrs. Fenn','Bring the dish back, love. I only own the one.');
     else if(Math.abs(b.x-205)<85)tell('Mum','I can hear those boots from here, you know.');
     else if(Math.abs(b.x-1210)<85)tell('Dad','I’ll be here. I promised.');
     else api.live(goal());
     return
   }
   switch(b.step){
    case 0:return advance(1,'Mum','The kettle knows the first two notes. You’ll have to find the ending. Now fetch Dad’s pie.','kettle');
    case 1:return advance(2,'Mrs. Fenn','One hot pie. Bryn’s been waiting at the bridge. He swears he can beat you this year.');
    case 2:b.start=t;return advance(3,'Bryn','Ready? First one to the far post carries the letters! Hold Shift to run.');
    case 3:return advance(4,'Bryn',b.won?'You win! I’ll carry the pie.':'I win! You can still carry Dad’s note.');
    case 4:
      if(b.minutes!==7)return tell('Dad','It takes seven minutes to run to the ferry. Give them all seven, even Mrs. Fenn.');
      return advance(5,'Dad','Take this home. One knock means give me a minute. Two means I’m ready to come in.','tower');
    case 5:GameScore.knock();b.step=6;api.checkpoint();return;
    case 6:GameScore.knock();if(!api.playFilm('home_boots',()=>adult()))adult();return
   }
 }
 function tick(dt){
   if(line)return;
   t+=dt;wave-=dt;
   const dir=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
   moving=!!dir;if(!moving)return;
   facing=dir;
   const dx=dt*dir*(keys.has('ShiftLeft')||keys.has('ShiftRight')?315:174);
   b.x=Math.max(60,Math.min(1380,b.x+dx));tread+=Math.abs(dx);
   if(b.step===3&&b.x>=1020&&b.won==null)b.won=t-b.start<2.36;
 }
 // Both children follow the same stone arch, with Bryn in the far lane.
 const paving=x=>565-82*Math.max(0,Math.cos(Math.min(Math.PI/2,Math.abs(x-844)/100)));
 function draw(){
   const cam=Math.round(Math.max(0,Math.min(480,b.x-470))),x=b.x-cam;
   const y=paving(b.x);
   c.save();c.drawImage(im.home_village,-cam,-Math.min(270,Math.max(110,y-365)),1440,810);
   const top=Math.min(270,Math.max(110,y-365)),feet=y-top;
   if(!api.reduced){
     for(let i=0;i<12;i++){
       const a=t+i*5;c.globalAlpha=.8;
       c.drawImage(im['plates/leaf.png'],(i*177+t*33)%1510-cam,((a*41)%710)-top+Math.sin(a)*15,16,10)
     }
   }
   
   function local(pos,base,frame,h,turn=false,crowd=im.home_neighbors){
     // Each of the four cells was 543 × 724 before horizontal compression.
     const w=Math.round(h*.75);
     c.save();c.translate(Math.round(pos-cam),Math.round(base-top));
     c.fillStyle='#25102e61';c.beginPath();c.ellipse(0,0,w*.34,6,0,0,Math.PI*2);c.fill();
     if(turn)c.scale(-1,1);
     c.drawImage(crowd,frame*crowd.width/4,0,crowd.width/4,crowd.height,-Math.round(w/2),-h,w,h);c.restore()
   }
   local(415,565,1,146);
   const r=b.step<3?701:b.step>3?1082:Math.min(1082,701+(t-b.start)*161);
   const running=b.step===3&&r<1082;
   local(r,paving(r)-(running?16:2),running?[1,2,3,2][Math.floor(t*11)%4]:0,120,!running&&b.x<r,im.home_bryn);
   local(1305,565,0,160);
   c.globalAlpha=.36;c.fillStyle='#230f2e';c.beginPath();c.ellipse(x,feet,36,7,0,0,7);c.fill();c.globalAlpha=1;
   const sprite=im.home_walk,w=sprite.width/4,f=wave>0?3:moving?[0,1,2,1][Math.floor(tread/19)%4]:1;
   c.save();c.translate(Math.round(x),Math.round(feet));c.scale(facing,1);c.drawImage(sprite,w*f,0,w,sprite.height,-45,-114,90,115);c.restore();
   c.textAlign='center';c.font='bold 18px Georgia';
   function band(x,y,w,h){c.fillStyle='#110f23ec';c.beginPath();c.roundRect(x,y,w,h,8);c.fill();c.fillStyle='#ffe9ae'}
   band(235,20,490,38);c.fillText('LARKWELL     •     '+goal(),480,45,468);
   if(line){
     band(95,410,770,109);c.fillText(who,480,437);c.fillStyle='white';
     let rows=[''];for(const word of line.split(' ')){if(c.measureText(rows.at(-1)+word).width>695)rows.push('');rows[rows.length-1]+=word+' '}
     rows.forEach((s,i)=>c.fillText(s,480,466+i*25));c.fillText('E',837,498)
   }else{
     const cue=near()?b.step===4?'W / S    Set clock    + '+b.minutes+' min      E    Fit pin':b.step>4?'E    Knock':'E    '+labels[b.step]:'A / D    Walk       Shift    Run      '+(spots[Math.min(5,b.step)]>b.x?'→':'←');
     band(260,454,440,42);c.fillText(cue,480,481);c.font='15px Georgia';c.fillText('X   Skip childhood',870,519)
   }
   c.restore()
 }
 return {childhood:true,goal,key,tick,draw,bookmark:()=>({...b,start:b.step===3?b.start-t:0}),state:()=>({...b,state:'childhood',id:'childhood',speaker:who,line})}
};
