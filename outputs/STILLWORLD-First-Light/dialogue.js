window.TideUI=(()=>{
 'use strict';
 const colors=Object.freeze({paper:'#fff6df',gold:'#ffda83',mint:'#94f1e3',ink:'#0a0919',
   brass:'#c79253',rim:'#ffe8a0',navy:'#1f2944',mid:'#121b32',deep:'#0c1125'});
 const F=RidgeType,{paper:ivory,gold:brass,mint:sea,ink}=colors;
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
 // A single set of controls for the field, books, pause fan and combat.
 // Position the pointer by its centre. The page turn uses the same cut rotated.
 function cursor(c,x,y,down=false){
   c.save();c.translate(round(x),round(y));
   if(down)c.rotate(Math.PI/2);
   for(let dy=-7;dy<=7;dy++){
     const d=Math.abs(dy),l=-4-Math.floor(d/3),r=7-Math.floor(1.6*d);
     box(c,l-1,dy,r-l+3,1,ink);
     if(d>5)continue;
     box(c,l,dy,r-l,1,dy<0?colors.rim:colors.brass);
     box(c,l+1,dy,r-l-3,1,dy<0?ivory:brass)
   }
   diamond(c,-2,0,2,'#a6603f');diamond(c,-2,0,1,ink);
   c.restore()
 }
 const keyWidth=k=>Math.max(22,F.width(k)+13);
 function keycap(c,k,x,y){
   const w=keyWidth(k);x=round(x);y=round(y);
   shape(c,x-1,y-1,w+2,24,4,ink);
   shape(c,x,y,w,21,3,colors.brass);
   shape(c,x+1,y+1,w-2,18,2,colors.navy);
   box(c,x+3,y,w-6,1,colors.rim);
   box(c,x+3,y+18,w-6,1,colors.deep);
   F.draw(c,k,x+round((w-F.width(k))/2),y+3,ivory);
   return w
 }
 function hint(c,x,y,k,action,color=ivory,gap=24){
   const w=keycap(c,k,x,y);
   words(c,x+w+7,y+3,action,color);return x+w+7+F.width(action)+gap
 }
 function keys(c,list,y=501,x=480,limit=902,color=ivory,gap=24){
   const w=list.reduce((n,[k,s])=>n+keyWidth(k)+7+F.width(s)+gap,0)-gap;
   c.save();c.translate(x,y);c.scale(Math.min(1,limit/Math.max(1,w)),1);
   let left=-round(w/2);
   for(const [k,t] of list)left=hint(c,left,0,k,t,color,gap);
   c.restore()
 }
 function panel(c,x,y,w,h,ornate=true){
   let g=c.createLinearGradient(x,y,x,y+h);
   g.addColorStop(0,colors.navy);g.addColorStop(.6,colors.mid);g.addColorStop(1,colors.deep);
   for(const [j,k] of [[-2,'#060915'],[0,colors.brass],[1,colors.rim],[2,'#352234'],[4,'#997042'],[5,g]]){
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
  keycap(c,'E',x-w/2+10,y-11);
  words(c,x-w/2+41,y-7,p);
  diamond(c,x,y+23,4,ink);diamond(c,x,y+22,3,brass)
 }
 // Eyelids are drawn in the neutral portrait's native pixel coordinates.
 // Only replace the small eye region. Keep the eyebrow, scar and hair fixed.
 function blink(c,venn){
  const eyes=venn?[[165,101,25,6,2],[218,107,13,6,2]]:[[118,103,16,7,-1],[159,103,28,8,0]];
  const palette=venn?['#623139','#8f453d','#b66450','#4b2431','#200e1e']:['#773233','#aa4535','#e88653','#682632','#230c1c'];
  for(const [left,top,w,h,slant] of eyes){
    for(let j=0;j<w;j++){
      const u=j/(w-1),edge=4*u*(1-u);
      const y=top+round(u*slant),d=round(h*(.43+.65*edge)),x=left+j;
      const a=y-1-round(edge*2);
      box(c,x,a,1,y+d-a,palette[0]);
      box(c,x,a+1,1,y+d-a-1,palette[1]);
      if(edge>.35)box(c,x,a+round(d*.61),1,round(d*.34),palette[2]);
      box(c,x,y+d-2,1,4,palette[3]);box(c,x,y+d-2,1,2,palette[4])
    }
  }
 }
 function speech(c,a,g){
  const q=g.pages[g.page],morrow=q.speaker==='Morrow',guest=({Orrik:'orrikP',Vesper:'vesperP',Noll:'nollP',Hush:'hushP'})[q.speaker],isV=q.speaker==='Venn'||morrow||!!guest,pip=q.speaker==='Pip',ac=morrow?'#c2f99a':isV?brass:pip?'#fddd88':sea;
  const age=g.time-g.pageTime;
  if(age<-.12)return;
  c.save();
  if(age<0)c.globalAlpha=clamp(1+age/.12);
  const gradient=c.createLinearGradient(0,210,0,540);
  gradient.addColorStop(0,'rgba(4,7,26,0)');gradient.addColorStop(1,'rgba(4,5,19,.64)');box(c,0,210,960,330,gradient);
  let px=isV?235:35,tx=px+(isV?67:36);
  panel(c,px,378,690,133);
  const speaker=q.speaker==='Hush'?'HUSH    ·    IN INK':q.speaker.toUpperCase();
  words(c,tx,400,speaker,ac,3);
  const nameWidth=F.width(speaker,3);
  box(c,tx+nameWidth+18,407,88,1,'#806044');diamond(c,tx+nameWidth+17,407,2,ac);bead(c,tx+nameWidth+111,407);
  let str=q.line.slice(0,g.reveal);
  for(const [i,t] of str.split('\n').entries())words(c,tx,433+i*27,t,ivory);
  if(g.reveal>=q.line.length){
    let x=isV?884:648,y=482+(g.reduced?0:round(Math.sin(g.time*5)*1.5));
    cursor(c,x,y,true)
  }
  // Frame the dialogue only. Each shoulder terminates along the bottom canvas edge.
  let x=isV?-8:690,y=262,sz=278,im=guest?a[guest]:morrow?a.morrowP:isV?a.vennP:pip?a.pipP:q.speaker==='Sable'?a.sableP:q.speaker==='Tansy'?a.tansyP:null;
  if(!im){c.restore();return}
  let sx=q.face%3*320,sy=Math.floor(q.face/3)*320;
  c.save();
  c.imageSmoothingEnabled=true;
  c.shadowColor='#04071bce';c.shadowBlur=13;c.shadowOffsetX=isV?5:-5;
  if(im===a.tansyP)c.drawImage(im,x,y,sz,sz);
  else c.drawImage(im,sx,sy,320,320,x,y,sz,sz);
  const phase=age%(isV?4.7:4.2);
  if(!g.reduced&&(q.speaker==='Venn'||q.speaker==='Sable')&&q.face===0&&phase>1.06&&phase<1.18){
    c.shadowColor='transparent';c.translate(x,y);c.scale(sz/320,sz/320);
    blink(c,isV)
  }
  c.restore();
  c.restore()
 }
 function draw(c,a,g,near,project){
  if(g.mode==='dialogue')speech(c,a,g);
  if(g.mode==='explore'){
   const t=g.time;
   if(!g.touched || g.firstMove>t-.6){
    c.save();c.globalAlpha=g.touched?clamp(1-(t-g.firstMove)/.6):1;
    let grad=c.createLinearGradient(0,467,0,540);grad.addColorStop(0,'#03081800');grad.addColorStop(1,'#040819ee');box(c,0,467,960,73,grad);
    keys(c,[['WASD','Move'],['Shift','Run'],['E','Inspect'],['H','Pause']],500);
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
   if((!near||g.read&&near.id==='book') && g.touched && g.idle>4.8 && !g.on){
    const p=TideScene.points.find(p=>p.id===(g.read?'bell':'book'));
    const [x,y]=project(...p.at);c.save();c.globalAlpha=.75+.25*Math.sin(4*t);gem(c,x,y-21,sea);c.restore()
   }
   if(g.noteEnd>t){
    let w=F.width(g.note)+38;
    panel(c,round(480-w/2),478,w,39,false);words(c,480,490,g.note,ivory,1,.5)
   }
  }

  if(g.reset>0){box(c,391,12,178,6,ink);box(c,393,14,round(174*g.reset),2,brass)}
 }
 return {colors,cursor,keyWidth,keycap,hint,keys,draw,words,banner,gem,panel,speech,bead,box,diamond}
})();
