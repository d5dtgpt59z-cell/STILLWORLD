// The fourth beat belongs to the listener. The score lights at every
// attack, including the silent rest. Keyboard entry is untimed.
window.OrganGame=function(api,b,done,ui){
 const {title,text,box,diamond,gem,gold,ivory,green,red,gray}=ui;
 const {c,im,fx,ok,checkpoint,music}=api;
 const keys=['C','D','E','F','G','A','B'],pitches=[60,62,64,65,67,69,71],phrase=[1,5,2,-1,1];
 let game='',pos=1,playing=-1,timer=0,pressed=-2,flash=0,error='';
 const help=()=>game==='organ'?'Play D, A, E. Rest for one beat, then play D.':'Move the second image until the clock faces match.';
 function open(id){
   game=id;error='';playing=-1;pressed=-2;pos=1;flash=0;
   if(game==='organ'){b.song??=[];music.cue('listen')}
   else b.offset??=[3,-2]
 }
 function close(){if(game==='organ')music.cue('grove');game='';playing=-1}
 function sound(i){
   pressed=i;flash=.42;
   if(i>=0)fx('pipe:'+pitches[i]);
   api.live(i<0?'Rest':keys[i])
 }
 function follow(){
   if(playing===phrase.length){playing=-1;pressed=-2;return}
   sound(phrase[playing]);timer=.75
 }
 function tick(dt){
   flash=Math.max(0,flash-dt);
   if(playing>=0&&(timer-=dt)<=0){playing++;follow()}
 }
 function key(k){
   error='';
   if(game==='focus'){
     const [x,y]=b.offset;
     if(ok(k)){
       if(x||y){error='The clock still has a double edge.';fx('empty')}
       else {fx('ignite');done()}
     }else if(k==='KeyR'){
       if(x)b.offset[0]-=Math.sign(x);else if(y)b.offset[1]-=Math.sign(y)
     }else{
       const limit=n=>Math.min(6,Math.max(-6,n));
       b.offset=[limit(x+(k==='KeyD')-(k==='KeyA')),limit(y+(k==='KeyS')-(k==='KeyW'))]
     }
     if(game==='focus'){fx('detent');checkpoint()}
     return
   }
   if(k==='KeyS'){playing=0;follow();return}
   if(playing>=0)return;
   if(k==='KeyA'||k==='KeyD'){pos=(pos+(k==='KeyA'?6:1))%7;fx('detent');return}
   if(k==='KeyR'){b.song=[];checkpoint();return}
   if(k!=='KeyW'&&!ok(k))return;
   const note=k==='KeyW'?-1:pos;
   sound(note);
   if(note!==phrase[b.song.length]){
     error=phrase[b.song.length]===-1?'Lift your hands. W gives the pipes a beat of silence.':'Try that beat again. Look for the gold mark.';
     return
   }
   b.song.push(note);
   if(b.song.length===phrase.length){b.song=[];done()}else checkpoint()
 }
 function drawOrgan(){
   title('The all clear','Three warning notes. One silent beat. Then the river can answer.');
   // Staff and matching key names. The moving gold bead shows one beat.
   for(let i=0;i<5;i++)box(c,210,162+12*i,540,1,'#676784');
   for(const [i,n] of phrase.entries()){
     const x=278+i*101,y=n<0?185:216-n*6;
     const current=i===(playing<0?b.song.length:playing);
     const col=current?gold:playing<0&&i<b.song.length?green:gray;
     if(n<0){
        box(c,x-9,y-5,18,5,col);box(c,x-4,y,8,8,col)
     }else{
        c.save();c.translate(x,y);c.rotate(-.3);
        c.fillStyle=col;c.beginPath();c.ellipse(0,0,9,6,0,0,2*Math.PI);c.fill();c.restore();
        box(c,x+6,y-32,3,31,col)
     }
     text(n===-1?'Rest':keys[n],x,233,col,2);
     if(current)gem(c,x,264,gold)
   }
   for(let i=0;i<7;i++){
     const x=235+i*70,selected=i===pos&&playing<0;
     box(c,x,285,70,102,'#130d23');box(c,x+2,287,66,97,selected?'#d48a42':'#9d7c66');
     box(c,x+2,287,66,91,flash&&i===pressed?green:selected?gold:ivory);
     RidgeType.draw(c,keys[i],x+30,353,'#372139',1)
   }
   for(const j of [1,2,4,5,6]){
     const x=235+j*70;box(c,x-18,286,36,58,'#110d21');box(c,x-15,287,30,49,'#353048');box(c,x-12,288,3,41,'#56445c')
   }
   text(error||(playing>=0?'Listen    ·    '+(pressed===-1?'Rest':keys[pressed]):'A  D   Select a key       E   Play       W   Rest'),480,407,error?red:ivory);
   text('S   Hear the phrase       R   Start again       X   Back',480,465,green)
 }
 function drawFocus(){
   title('The eclipse plate','Move the second exposure over the first. Watch the clock tower.');
   const [x,y]=b.offset,clear=!x&&!y;
   c.save();c.beginPath();c.rect(180,150,600,237);c.clip();
   c.imageSmoothingEnabled=true;
   c.drawImage(im.exposure,238,0,1196,472,180,150,600,237);
   if(!clear){
     box(c,180,150,600,237,'#101f452b');
     c.globalAlpha=.58;c.globalCompositeOperation='screen';
     c.drawImage(im.exposure,238-x*24,-y*24,1196,472,180,150,600,237)
   }
   c.restore();
   for(const u of [180,779])box(c,u,149,2,239,clear?green:gold);
   for(const v of [149,386])box(c,180,v,600,2,clear?green:gold);
   for(const [dx,dy,col] of [[0,0,gold],[x,y,green]]){
     diamond(c,480+dx*12,143,5,col);diamond(c,168,215+dy*12,5,col)
   }
   text(clear?'One image.   E   Lift the plate':error||'Align the two pairs of marks on the frame.',480,408,clear?green:error?red:ivory);
   text('W A S D   Align       R   One step       E   Check       X   Back',480,465,gold)
 }
 return {open,close,help,key,tick,draw:()=>game==='organ'?drawOrgan():drawFocus(),
   state:()=>game?{note:keys[pos],playing}:{}}
};
