// Six mechanisms. Keep the work in the chapter journal so leaving a room,
// changing the party or reloading never costs a move.
window.CrossingGames=function(api,b,finish){
 const {c,fx,keys,ok}=api,{words,box,diamond,panel,gem}=TideUI;
 const gold='#ffcd7c',white='#ffefcf',mint='#85f9d4',sky='#99cbec',red='#ff9989',ink='#100e21';
 const text=(s,x,y,col=white,k=1)=>words(c,x,y,s,col,k,.5);
 const {PI,sin,cos}=Math;
 const specs={
  ballast:['Trim the bell','Fit twelve stone to the rim.',[0,0,0,0],'Clip or remove'],
  splice:['The broken braid','Match the brass tags to the wire ends below.',[1,2,0],'Pick / swap'],
  twins:['Two sides of noon','Bring both clocks to twelve, then sound the bells.',[-2,1],'Ring'],
  press:['The return address','Stamp the houses from the river up to the hill.',[],'Stamp'],
  gears:['The gear train','Point all three arrows up. Each wheel turns the next one too.',[2,1,1],'Turn'],
  load:['Cut the drive','Draw off the steam before the governor comes free.',[],'Release']
 };
 let id='',i=0,hand=-1,msg='';
 const weight=[1,4,6,7],tags=['Shell','Star','Wave'],dye=[gold,mint,sky];
 const order=[1,0,2];
 const help=()=>specs[id][1];
 const pieces=()=>b.work[id];
 function open(which){
   id=which;keys.clear();b.work??={};b.work[id]??=specs[id][2].slice();
   i=0;hand=-1;msg='';fx('open');api.live(help())
 }
 function close(){id='';keys.clear();api.checkpoint()}
 function turn(a,j){
   const q=a.slice();q[j]=(q[j]+1)%4;q[(j+1)%3]=(q[(j+1)%3]+1)%4;return q
 }
 function shortest(a){
   const queue=[[a,null]],seen=new Set();
   for(const [v,first] of queue){
     if(v.every(x=>!x))return first;
     if(seen.has(v.join()))continue;
     seen.add(v.join());
     for(let n=0;n<3;n++)queue.push([turn(v,n),first??n])
   }
 }
 function tip(a){
   if(id==='ballast')i=a[2]?2:[0,1,3].find(j=>!a[j]);
   else if(id==='splice'){hand=a.findIndex((v,j)=>j!==v);i=a.indexOf(hand)}
   else if(id==='gears')i=shortest(a);
   else if(id==='twins'){
     const j=a.findIndex(x=>x!==0);if(j<0){msg='Both clocks are ready.';return}
     i=j;a[i]-=Math.sign(a[i]);msg='One tick closer to noon.';return
   }
   else i=order[a.length];
   msg='E   Try this move.'
 }
 function key(k){
    if(k==='KeyX'){close();return}
    if(!id)return;
    const a=pieces(),n=id==='twins'?2:id==='ballast'?4:3;
    msg='';
    if(k==='KeyA'||k==='KeyD'){i=(i+n+(k==='KeyA'?-1:1))%n;fx('detent');return}
    const confirm=ok(k);
    if(k==='KeyR'){tip(a);fx('detent');api.checkpoint();return}
    let solved=false;
    if(id==='twins'){
      if(k==='KeyW'||k==='KeyS')a[i]=(a[i]+18+(k==='KeyW'?1:-1))%12-6;
      else if(confirm){
        solved=a.every(x=>!x);
        if(!solved)msg='The two hands must both point straight up.'
      }else return
    }else if(!confirm)return;
    else if(id==='ballast'){
      a[i]=1-a[i];const total=a.reduce((v,x,j)=>v+x*weight[j],0);
      solved=total===12;
      if(total>12)msg='Too heavy. Unclip a shoe.'
    }else if(id==='splice'){
      if(hand<0)hand=i;
      else{
        [a[i],a[hand]]=[a[hand],a[i]];hand=-1;
        solved=a.every((v,j)=>v===j)
      }
    }else if(id==='gears'){
      b.work[id]=turn(a,i);solved=pieces().every(v=>!v)
    }else if(i===order[a.length]){
      a.push(i);solved=a.length===3
    }else msg=id==='press'?'Follow the water uphill. Look at the printed heights.':a.length===0?'The pressure is too high. Open the vent.':'Close the feed before lifting the pin.';
    fx(msg?'empty':'turn');
    if(solved){
      const which=id;
      // Commit the outcome in the story callback. An interruption while
      // reading the result must still leave a usable mechanism.
      b.work[id]=specs[id][2].slice();close();fx('brass');finish(which)
    }else api.checkpoint()
 }
 function line(x,y,u,v,col,w=2){
   c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 function ring(x,y,r,col,w=3,fill){
   c.beginPath();c.arc(x,y,r,0,2*PI);
   if(fill){c.fillStyle=fill;c.fill()}c.lineWidth=w;c.strokeStyle=col;c.stroke()
 }
 function dial(x,y,angle,teeth,lit){
   const col=lit?gold:sky;
   ring(x,y,72,'#824b39',7,ink);ring(x,y,69,col,2);ring(x,y,61,'#76484a',2);
   for(let j=0;j<teeth;j++){
     const h=j*2*PI/teeth;
     line(x+sin(h)*52,y-52*cos(h),x+61*sin(h),y-61*cos(h),j?col:mint,j?3:7)
   }
   const u=x+sin(angle)*44,v=y-44*cos(angle);
   line(x,y,u,v,!angle?mint:gold,5);diamond(c,u,v,6,!angle?mint:gold);diamond(c,x,y,7,white);
   if(lit)gem(c,x,153)
 }
 function draw(){
   const a=pieces(),n=a.length;
   c.save();
   box(c,0,0,960,540,'#060617b8');panel(c,86,39,788,464);
   c.save();c.translate(480,69);c.scale(1.5,1.5);text(specs[id][0],0,0,gold,2);c.restore();
   text(help(),480,111);
   let hint='';
   if(id==='ballast'){
     let total=0;
     weight.forEach((w,j)=>{
       const x=225+170*j,y=a[j]?219:205,col=j===i?gold:a[j]?mint:sky;
       if(a[j])total+=w;
       ring(x,y,21,col,6);
       for(let k=0;k<4;k++)box(c,x-40-k*5,y+11+k*21,80+10*k,21,['#9d624c','#774138','#633237','#492839'][k]);
       box(c,x-56,y+94,112,4,col);
       text(w+' st',x,y+41,white,2);text(a[j]?'On rim':'Free',x,344,a[j]?mint:sky);
       if(i===j)gem(c,x,y-44)
     });
     hint=total+' / 12 stone'
   }else if(id==='splice'){
     for(let j=0;j<3;j++){
       const x=267+j*213,u=267+a.indexOf(j)*213;
       for(const [col,w] of [[ink,14],[dye[j],7]]){
         c.beginPath();c.moveTo(x,203);c.bezierCurveTo(x,281,u,238,u,317);
         c.strokeStyle=col;c.lineWidth=w;c.stroke()
       }
       text(tags[j],x,162,dye[j],2);diamond(c,x,204,8,dye[j])
     }
     a.forEach((v,j)=>{
        const x=267+j*213;
        box(c,x-73,310,146,52,j===i?gold:j===hand?mint:'#524765');box(c,x-70,313,140,46,ink);
        text(tags[v],x,328,dye[v],2);if(j===i)gem(c,x,378)
     });
     hint=hand>=0?'Holding the '+tags[a[hand]].toLowerCase()+' end. Choose the other.':'Pick up a loose end.'
   }else if(id==='gears'||id==='twins'){
     a.forEach((v,j)=>{
       const x=n===2?332+j*296:248+j*232;
       dial(x,244,v*PI/(n===2?6:2),n===2?12:8,j===i);
       text(n===2?['West','East'][j]+'    '+((12+v)%12||12):['Ivory','Red','Jade'][j],x,345,!v?mint:white,2)
     });
     hint=n===2?'W   Advance one hour       S   Go back an hour':'The jade wheel also turns the ivory wheel.'
   }else{
     const mail=id==='press';
     const names=mail?['Mill Lane','Dyers’ Row','Bell Hill']:['Feed','Vent','Pin'];
     for(let j=0;j<3;j++){
       const x=252+j*228,col=a.includes(j)?mint:i===j?gold:sky;
       box(c,x-96,181,192,165,col);box(c,x-93,184,186,159,ink);
       if(mail){
         box(c,x-62,211,124,78,'#e9c28c');
         for(const s of [-1,1])line(x+s*60,213,x,253,'#9f6138');
         text([22,6,41][j]+' ft',x,260,'#643042')
       }else{
         const h=a.includes(j)?1:-1;
         for(const d of [-28,28])box(c,x+d-3,205,6,83,'#945838');
         box(c,x-43,240+h*29,86,16,col);box(c,x-41,242+h*29,82,4,white)
       }
       text(names[j],x,306,col);
       if(i===j)gem(c,x,160);
       if(a.includes(j))text('Done',x,360,mint)
     }
     hint=mail?'Lowest street first.':'Pressure    '+[100,25,0,0][n]+'%       '+(n?'Steam vented':'Boiler live')
   }
   text(msg||hint,480,402,msg?gold:mint);
   box(c,126,441,708,1,'#905e49');diamond(c,480,441,4,gold);
   text('A  D   Select      E   '+specs[id][3]+'      R   Help      X   Back',480,465,gold);c.restore()
 }
 return {active:()=>!!id,open,help,key,draw,tick(){},state:()=>({lock:id,cursor:i,held:hand})}
};
