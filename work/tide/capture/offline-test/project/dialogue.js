window.TideUI=(()=>{
 'use strict';
 const F=RidgeType,ivory='#fff1d1',brass='#efba64',sea='#91e4dc',ink='#0a0716';
 const clamp=(v)=>Math.max(0,Math.min(1,v)),round=Math.round;
 function box(c,x,y,w,h,k){c.fillStyle=k;c.fillRect(round(x),round(y),w,h)}
 function words(c,x,y,str,color=ivory,space=1,align=0){
  x-=round(align*F.width(str,space));F.draw(c,str,x+1,y+2,ink,space);F.draw(c,str,x,y,color,space)
 }
 function diamond(c,x,y,r,t){for(let j=-r;j<=r;j++){let d=r-Math.abs(j);box(c,x-d,y+j,1+d*2,1,t)}}
 function gem(c,x,y,t=brass){
   diamond(c,x,y,6,'#211828');diamond(c,x,y,5,'#ae804b');diamond(c,x,y,4,'#f8d27f');diamond(c,x,y,3,'#452539');diamond(c,x,y,2,t);box(c,x-1,y-1,2,1,'#fffadf')
 }
 function bead(c,x,y){box(c,x-3,y,7,1,brass);box(c,x,y-3,1,7,brass);diamond(c,x,y,1,ivory)}
 function shape(c,x,y,w,h,r,col){
  box(c,x+r,y,w-2*r,h,col);
  for(let j=0;j<r;j++){box(c,x+j,y+r-j,1,h-2*(r-j),col);box(c,x+w-1-j,y+r-j,1,h-2*(r-j),col)}
 }
 function panel(c,x,y,w,h,ornate=true){
   let g=c.createLinearGradient(x,y,x,y+h);
   g.addColorStop(0,'#1f2944');g.addColorStop(.6,'#121b32');g.addColorStop(1,'#0c1125');
   for(const [j,k] of [[-2,'#060915'],[0,'#a07146'],[1,'#ffe8a0'],[2,'#352234'],[4,'#997042'],[5,g]]){
     if(!ornate&&j>1)continue;
     shape(c,x+j,y+j,w-2*j,h-2*j,(ornate?11:6)-Math.min(j,4),!ornate&&j===1?g:k)
   }
   if(ornate){
    for(let side of [1,-1])for(let top of [-1,1]){
     c.save();c.translate(side===1?x:x+w-1,top===1?y:y+h-1);c.scale(side,top);
     box(c,13,4,26,1,brass);box(c,14,7,10,1,'#b88242');box(c,4,12,1,13,brass);
     gem(c,8,8,'#c95837');bead(c,29,5);c.restore()
    }
   }
 }
 function banner(c,p,x,y){
  let w=F.width(p)+57;x=Math.max(w/2+10,Math.min(950-w/2,x));y=Math.max(48,Math.min(y,491));
  panel(c,round(x-w/2),y-18,w,36,false);
  box(c,x-w/2+10,y-11,22,22,brass);words(c,x-w/2+21,y-7,'E','#171328',1,.5);
  words(c,x-w/2+41,y-7,p);
  diamond(c,x,y+23,4,ink);diamond(c,x,y+22,3,brass)
 }
 function speech(c,a,g){
  const q=g.pages[g.page],isV=q.speaker==='Venn',ac=isV?brass:sea;
  const age=g.time-g.pageTime;
  c.save();
  const gradient=c.createLinearGradient(0,210,0,540);
  gradient.addColorStop(0,'rgba(4,7,26,0)');gradient.addColorStop(1,'rgba(4,5,19,.64)');box(c,0,210,960,330,gradient);
  let px=isV?235:35,tx=px+(isV?67:36);
  panel(c,px,378,690,133);
  words(c,tx,400,q.speaker.toUpperCase(),ac,3);
  const nameWidth=F.width(q.speaker.toUpperCase(),3);
  box(c,tx+nameWidth+18,407,88,1,'#806044');diamond(c,tx+nameWidth+17,407,2,ac);bead(c,tx+nameWidth+111,407);
  let str=q.line.slice(0,g.reveal);
  for(const [i,t] of str.split('\n').entries())words(c,tx,433+i*27,t,ivory);
  if(g.reveal>=q.line.length){
    let x=isV?884:648,y=482+(g.reduced?0:round(Math.sin(g.time*5)*1.5));
    for(let i=0;i<6;i++)box(c,x-6+i,y+i,13-i*2,1,i<2?ivory:brass)
  }
  // Frame the dialogue only. Each shoulder terminates along the bottom canvas edge.
  let x=isV?-8:690,y=262,sz=278,im=isV?a.vennP:a.sableP;
  let sx=q.face%3*320,sy=Math.floor(q.face/3)*320;
  c.save();
  c.imageSmoothingEnabled=true;
  c.shadowColor='#04071bce';c.shadowBlur=13;c.shadowOffsetX=isV?5:-5;
  c.drawImage(im,sx,sy,320,320,x,y,sz,sz);
  c.restore();
  c.restore()
 }
 function help(c,g){
  box(c,0,0,960,540,'rgba(4,6,18,.55)');panel(c,219,70,522,400);
  words(c,480,103,'THE TIDE ROOM',brass,3,.5);box(c,282,138,396,1,'#8b6640');gem(c,480,138,sea);
  const lines=[['Move','WASD  /  Arrow keys'],['Run','Hold Shift'],['Inspect or continue','E  /  Enter  /  Space'],['Walk or examine','Left click'],['Sound '+(g.muted?'off':'on'),'M'],['Fullscreen','F'],['Restart the scene','Hold R']];
  lines.forEach(([a,b],i)=>{words(c,268,162+i*32,a);words(c,488,162+i*32,b,sea)});
  box(c,282,398,396,1,'#8b6640');words(c,480,425,'Esc   ·   Return',brass,1,.5)
 }
 function draw(c,a,g,near,project){
  if(g.mode==='dialogue')speech(c,a,g);
  if(g.mode==='explore'){
   const t=g.time;
   if(!g.touched || g.firstMove>t-.6){
    c.save();c.globalAlpha=g.touched?clamp(1-(t-g.firstMove)/.6):1;
    let grad=c.createLinearGradient(0,467,0,540);grad.addColorStop(0,'#03081800');grad.addColorStop(1,'#040819ee');box(c,0,467,960,73,grad);
    words(c,480,503,'WASD   Move     ·     Shift   Run     ·     E   Inspect     ·     H   Controls',ivory,1,.5);
    c.restore()
   }
   if(t<4.5&&(!g.touched||g.firstMove>t-.48)){
    c.save();c.globalAlpha=Math.min(clamp((4.5-t)/.8),g.touched?clamp(1-(t-g.firstMove)/.48):1);
    let grad=c.createLinearGradient(0,0,286,0);grad.addColorStop(0,'#060819ed');grad.addColorStop(.69,'#090919bc');grad.addColorStop(1,'#0b091700');box(c,0,26,286,79,grad);
    words(c,32,43,'LANTERN BAY',brass,3);box(c,32,66,158,1,'#c69a58');bead(c,190,66);
    words(c,32,76,'The Tide Room',ivory,2);c.restore()
   }
   if(near){
    const [x,y]=project(near.at[0],near.at[1]);
    banner(c,TideScene.label(near,g),x,near.id==='stairs'?y-119:y-24)
   }
   if(!near && g.touched && g.idle>4.8 && !g.on){
    const p=TideScene.points.find(p=>p.id===(g.read?'bell':'book'));
    const [x,y]=project(...p.at);c.save();c.globalAlpha=.75+.25*Math.sin(4*t);gem(c,x,y-21,sea);c.restore()
   }
   if(g.noteEnd>t){
    let w=F.width(g.note)+38;
    panel(c,round(480-w/2),478,w,39,false);words(c,480,490,g.note,ivory,1,.5)
   }
  }
  if(g.mode==='help')help(c,g);
  if(g.reset>0){box(c,391,12,178,6,ink);box(c,393,14,round(174*g.reset),2,brass)}
 }
 return {draw}
})();
