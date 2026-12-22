/* A small set of pixel ornaments, built on the same grid as the type. */
window.RoadInterface = function RoadInterface(c, art) {
  const glyph=window.RidgeType, {landmarks}=window.RoadStory;
  const cream='#fff2d5',gold='#ffdc8b',ink='#0b0716',brass='#c79253',low='#6b463c';
  const round=Math.round;
  function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(round(x),round(y),w,h);}
  function grad(y,h,colors){
    let g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
  }
  function words(str,x,y,fill=cream,space=1,align='left'){
    if(align!=='left')x-=round(glyph.width(str,space)/(align==='center'?2:1));
    glyph.draw(c,str,x+1,y+2,ink,space);
    glyph.draw(c,str,x,y,fill,space);
  }
  function rhomb(x,y,r,col){
    for(let j=-r;j<=r;j++){let a=r-Math.abs(j);box(x-a,y+j,a*2+1,1,col);}
  }
  function ruby(x,y,r=6,color='#db4432'){
    rhomb(x,y+1,r+1,ink);rhomb(x,y,r,brass);rhomb(x,y-1,r-1,'#ffe7a2');rhomb(x,y,r-1,'#533236');
    rhomb(x,y,r-2,ink);rhomb(x,y,r-3,color);rhomb(x,y-1,r-4,'#ffad66');
    box(x-1,y-2,2,1,'#fff6cf');
  }
  function star(x,y,r,color=gold) {
    for(let d=1;d<=r;d++){
      const a=round(r*.56*(1-d/r)**2);
      box(x-a,y-d,a*2+1,1,color);box(x-a,y+d,a*2+1,1,color);
    }
    box(x-r+1,y,r*2-1,1,color);
  }
  function corner(x,y,dx,dy){
    c.save();c.translate(x,y);c.scale(dx,dy);
    const col=['#ffdfa1','#edbc74','#b88048','#84513d'];
    for(let i=0;i<2;i++){
      box(6,0,28,1,col[2]);box(6,1,12,1,col[0]);
      box(10,3,11,1,col[2]);box(20,4,5,1,col[1]);
      box(25,5,4,1,col[2]);box(29,6,6,1,col[3]);box(37,6,1,1,col[2]);
      box(0,5,8,3,col[2]);box(1,6,5,1,col[0]);box(8,9,5,1,col[1]);
      box(14,10,2,1,col[2]);box(16,11,2,1,col[3]);box(21,9,2,1,col[1]);
      for(let j=0;j<5;j++){box(1+j,4-j,1,2,col[0]);box(10+j,9-j,2,1,col[2]);}
      c.transform(0,1,1,0,0,0);
    }
    rhomb(6,6,5,ink);rhomb(6,6,4,brass);rhomb(6,6,3,'#503034');star(6,6,3,'#fee496');
    c.restore();
  }
  function cut(x,y,w,h,n,col){
    box(x,y+n,w,h-2*n,col);
    for(let i=0;i<n;i++){box(x+n-i,y+i,w-2*n+i*2,1,col);box(x+n-i,y+h-1-i,w-2*n+i*2,1,col);}
  }
  function frame(x,y,w,h,ornate=true){
    cut(x-3,y-2,w+6,h+6,9,'#080814de');
    cut(x-1,y-1,w+2,h+2,7,low);
    cut(x,y,w,h,7,grad(y,h,['#ffebac','#d4a161','#92603d','#f6d289']));
    cut(x+1,y+1,w-2,h-2,6,ink);
    cut(x+3,y+3,w-6,h-6,5,'#875944');
    cut(x+4,y+4,w-8,h-8,5,grad(y,h,['#2f344d','#191e37','#111529','#0b0f21']));
    c.save();
    for(let j=8;j<h-7;j+=3){
      box(x+7,y+j,w-14,1,j%2?'#9087b208':'#02030c14');
      if(j%2)for(let i=10+((j%4)*2);i<w-8;i+=8)box(x+i,y+j,1,1,'#d1baac12');
    }
    c.restore();
    if(ornate) {
      for(let dx of [-1,1])for(let dy of [-1,1])corner(dx>0?x:x+w,dy>0?y:y+h,dx,dy);
      for(let xx of [x+3,x+w-4]){
        const ym=round(y+h/2);rhomb(xx,ym,6,ink);rhomb(xx,ym,5,brass);
        rhomb(xx,ym,4,'#3a2430');star(xx,ym,4,'#fbd582');
      }
    }
  }
  function rule(x,y,n,left){
    c.save();c.translate(round(x),round(y));if(!left)c.scale(-1,1);
    const g=c.createLinearGradient(0,0,n,0);
    g.addColorStop(0,'#deac64');g.addColorStop(.5,'#ad784d99');g.addColorStop(1,'#deae6400');
    box(0,0,n,1,g);rhomb(1,0,2,brass);box(1,0,1,1,gold);
    rhomb(9,0,1,'#eda655');
    c.restore();
  }
  function pointer(x,y,f) {
    y+=f.motion?round(Math.sin(f.clock*3.9)*1.6):0;
    for(let i=0;i<7;i++){
      box(x-7+i,y+i,15-2*i,2,'#080712');
      box(x-6+i,y+i,13-2*i,1,i<2?'#fff1ae':i<5?'#f2bb62':'#cd7a35');
    }
  }
  function dialogue(f) {
    const {page,w,h}=f;
    const left=page.face!=='sable';
    const tx=left?270:45;
    const y=311;
    const x=left?65:14;
    const width=w-79;
    frame(x,y,width,107);
    art.portrait(f);
    const ty=y+18, speaker=page.speaker;
    const titleColor=grad(ty,16,['#fff5b8','#ffd278','#df9042']);
    ruby(tx+5,ty+7,7,left?'#d34233':'#20c7bf');
    words(speaker,tx+21,ty,titleColor,2);
    const lineX=tx+21+glyph.width(speaker,2)+13;
    rule(lineX,ty+7,Math.min(160,tx+377-lineX),true);
    const lines=page.line.split('\n'),spacing=2;
    // Preserve the writer’s line breaks.
    for(let i=0;i<lines.length;i++){
      const line=lines[i], ly=ty+27+i*24;
      words(line,tx,ly,cream,spacing);
    }
    const right=left?w-44:w-258;
    const py=y+82;
    if(page.action)words(page.action,right-17,py-5,gold,1,'right');
    pointer(right,py,f);
  }
  function pin(x,y,hot,done,f){
    let bob=hot&&f.motion?round(Math.sin(4*f.clock)*2):0;
    const yy=y-18+bob;
    rhomb(x,yy,hot?11:8,ink);rhomb(x,yy,hot?10:7,hot?'#fff0a9':'#edc884');
    rhomb(x,yy,hot?8:6,'#3d2431');rhomb(x,yy,hot?6:4,hot?'#c23827':done?'#558e86':'#695044');
    star(x,yy,hot?5:3,cream);
    for(let i=0;i<6;i++)box(x-5+i,yy+10+i,11-i*2,1,'#302233');
    rhomb(x,y,2,'#ac3521');
  }
  function keyline(label,x,y,f) {
    const width=glyph.width(label)+62;
    frame(x-Math.floor(width/2),y-15,width,46,false);
    words(label,x-7,y,gold,1,'center');pointer(round(x+width/2-21),y+5,f);
  }
  function mapUI(f) {
    const {w,h,state}=f;const m=art.layout(f);
    landmarks.forEach((l,i)=>pin(round(m.x+l.x*m.w),round(m.y+l.y*m.h),state.landmark===i,!!(state.visited&(1<<i)),f));
    const y=m.y+m.h+24;
    frame(round(w/2)-137,y-18,274,50,false);
    words(landmarks[state.landmark].name,w/2,y,cream,2,'center');
    for(let a of [-1,1]){
      const x=w/2+113*a;words(a<0?'<':'>',x,y,gold,1,'center');
    }
  }
  function end(f){
    const {w,h,age}=f;
    const a=f.motion?Math.min(1,age/.65):1;
    box(0,0,w,h,'rgba(6,6,23,'+(.66*a)+')');
    c.save();c.globalAlpha=a;
    const y=round(h*.37),scale=3;
    c.save();c.translate(w/2,y);c.scale(scale,scale);
    words('STILLWORLD',0,0,grad(0,14,['#fff5cb','#ffdb97','#da9455']),4,'center');c.restore();
    const ny=y+14*scale+25;
    rule(w/2-73,ny+7,134,false);rule(w/2+73,ny+7,134,true);
    words('The Road Home',w/2,ny,cream,2,'center');
    keyline('Replay',w/2,h-68,f);c.restore();
  }
  function controls(f){
    box(0,0,f.w,f.h,'rgba(6,6,23,.65)');
    frame(157,46,454,340);
    rule(310,83,85,false);rule(458,83,85,true);
    words('Controls',384,76,gold,3,'center');
    const actions=[
      ['Advance', 'Enter, Space or click'],
      ['Choose a landmark', 'Arrows or mouse'],
      ['Previous line','Backspace'],
      ['Show the landscape','H'],
      ['Sound','M'],
      ['Full screen','F'],
      ['Restart','R']
    ];
    actions.forEach(([label,key],i)=>{
      const y=115+29*i;
      words(label,194,y,cream);words(key,574,y,gold,1,'right');
    });
    keyline('Resume',384,339,f);
  }
  return function drawUI(f){
    if(f.help){controls(f);return;}
    if(f.hidden)return;
    if(f.page.kind==='end')end(f);
    else if(f.page.kind==='map')mapUI(f);
    else if(f.page.kind==='ink'||f.page.kind==='listen'){
      if(f.age>1.65||!f.motion) keyline(f.page.kind==='listen'?'Call out':'Continue',f.w/2,f.h-51,f);
    }else dialogue(f);
  };
};
