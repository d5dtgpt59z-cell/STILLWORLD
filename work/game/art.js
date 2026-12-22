/* Rendering only. The road, town and sky plates are registered at 2x.
   There is no RNG. The paths and timing of each gust are repeatable. */
window.RoadArt = function RoadArt(ctx, images) {
  const c=ctx, sin=Math.sin, floor=Math.floor, round=Math.round;
  const clamp=v=>Math.max(0,Math.min(1,v));
  const ease=v=>(v=clamp(v),v*v*(3-2*v));
  const draw=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(round(x),round(y),w,h);};
  function make(w,h) {
    const el=document.createElement('canvas');el.width=w;el.height=h;
    return el;
  }
  // Pre-filter the large transparent drawings only once, before nearest-neighbor display.
  function resize(key,w,h) {
    const s=make(w,h), b=s.getContext('2d');
    b.imageSmoothingQuality='high';
    b.drawImage(images[key],0,0,w,h);
    return s;
  }
  const sky=resize('sky',768,165), town=resize('town',768,147), road=resize('road',768,150);
  const field=resize('venn-field',82,84), friend=resize('sable-field',68,75);
  const facing=resize('venn-facing',82,84);
  const cape=window.capeFrames(field);
  const parchment=resize('survey',540,360);
  const portraits={};
  for (const name of ['venn','venn-shock','sable','sable-study']) {
    const s=name.startsWith('sable');
    portraits[name]=resize(name,s?246:266,s?246:256);
  }
  const stage = make(768,432), b=stage.getContext('2d');
  b.drawImage(sky,0,0);
  b.drawImage(town,0,150);
  b.drawImage(road,0,282);
  // The scenery loses warmth when the wind stops. Venn keeps his red.
  const hush=make(768,432), cold=hush.getContext('2d');
  cold.drawImage(stage,0,0);
  cold.globalCompositeOperation='saturation';
  cold.fillStyle='rgba(130,130,130,.72)';cold.fillRect(0,0,768,432);
  cold.globalCompositeOperation='color';
  cold.fillStyle='rgba(65,94,151,.25)';cold.fillRect(0,0,768,432);
  // Glints follow the bends in the river instead of protruding onto the banks.
  const ripples = [[320,160,4],[324,168,4],[312,173,5],[290,175,7],[261,182,4],[254,193,6],[270,199,6],[293,205,11],[301,212,7],[310,216,6],[353,249,8],[369,254,13],[375,258,6],[388,261,5]];
  const leaves = [
    [678,272,19,3,23,0],[742,295,26,7,34,1],[632,255,26,11,26,1],[318,296,17,4,18,1],[387,286,17,12,21,0],[190,242,23,7,19,0],
    [658,262,29,8,28,2],[758,168,22,11,45,0],[452,283,32,8,18,2],[276,295,17,0,12,1],[219,142,32,4,26,2],[704,281,17,10,31,0],
    [770,223,17,1,28,2],[550,291,24,6,32,1],[702,152,19,15,36,0],[289,255,23,12,40,0],[321,268,29,10,50,2],[496,284,18,7,9,2]
  ];
  function glimmer(t){
    c.save();
    for(let i=0;i<ripples.length;i++){
      const [x,y,n]=ripples[i],phase=t*(1.45+(i%3)*.36)+i*1.94;
      const v=Math.pow(Math.max(0,sin(phase)),4);
      if(v<.02)continue;
      c.globalAlpha=v*.73;
      const p=x+round(sin(phase*.56)*2);
      draw('#fff7bd',p-(n>>1),y,Math.max(1,round(n*v)),1);
      if(v>.84){draw('#fffdd8',p,y-1,1,3);draw('#ffd58c',p-3,y+2,3,1);}
    }
    c.restore();
  }
  function carry(t) {
    c.save();
    for(let i=0;i<leaves.length;i++){
      let [x,y,len,off,h,kind]=leaves[i],u=(t+off)%len/len;
      const a=6.2832*u+i;
      x=x-u*(kind===0?173:266)+6*sin(3*a);
      y=y+sin(2*a)*h*.32+sin(4*a)*3-u*h*.76;
      c.globalAlpha=.86*clamp(Math.min(u,1-u)*6);
      const spin=sin(4*a+t);
      if(kind===2){
        draw('#663035',x+1,y+1,3,1);draw('#e47439',x,y,3,1);
        draw('#ffc469',x+2,y+(spin>0?-1:1),2,1);
      } else {
        draw(kind===0?'#fff1ad':'#fdb552',x,y,1+(spin>.4?1:0),1);
      }
    }
    c.restore();
  }
  function actor(sprite,x,y,center,width){
    c.save();c.translate(x,y);
    // Cast shadow, stepped like the edges of the stones.
    for(let i=0;i<7;i++){
      const w=width-Math.abs(i-3)*3;
      draw('#26152cc4',i*2-w/2-4,i-4,w,1);
    }
    c.drawImage(sprite,-center,-sprite.height+2);
    c.restore();
  }
  const startsSable= new Set(['ridge','race','listen','gone']);
  function scene(f) {
    const {w,h,t,age,state,page,motion}=f;
    const join=!startsSable.has(state.id);
    const focus = state.id==='listen'?ease(age/2.2):state.id==='gone'?1:state.id==='stranger'?1-ease(age/.6):0;
    c.save();
    if(focus && motion){
      const z=1+.055*focus;
      c.translate(round((1-z)*418),round((1-z)*220));c.scale(z,z);
    }
    c.drawImage(stage,0,0);
    if(focus){
      c.save();c.globalAlpha=focus;c.drawImage(hush,0,0);c.restore();
    }
    glimmer(t);
    const turned=join && state.id!=='stranger' && state.id!=='end';
    const idle=cape[motion?floor(t*8)%cape.length:0];
    actor(turned?facing:idle,465,301,48,49);
    if(join){
      c.save();
      if(state.id==='stranger'&&motion)c.globalAlpha=ease(age/.55);
      actor(friend,518,302,30,42);c.restore();
    }
    carry(t);
    c.restore();
    const dim=(state.id==='listen'?ease(age/1.2):state.id==='gone'?1:state.id==='stranger'?1-ease(age/.75):0);
    if(dim){
      c.save();c.globalAlpha=dim;
      const v=c.createRadialGradient(w*.52,h*.45,h*.08,w*.52,h*.45,h*.85);
      v.addColorStop(0,'rgba(8,16,48,0.02)');v.addColorStop(1,'rgba(7,6,29,0.68)');
      draw(v,0,0,w,h);c.restore();
    }
  }
  function portrait(f) {
    const {page,w,h}=f;
    const study=['paper','watch'].includes(f.state.id);
    const img=portraits[study?'sable-study':page.face];
    if(!img)return;
    const right=page.face==='sable';
    const x=right?w-img.width+3:-5,y=h-img.height+12;
    c.save();
    c.drawImage(img,x,y);
    c.restore();
  }
  function layout(f) {
    const W=540, H=W/1.5;
    return {x:round((f.w-W)/2),y:round((f.h-H-52)*.5),w:W,h:H};
  }
  function map(f) {
    const {x,y,w,h}=layout(f);
    draw('rgba(6,6,23,.77)',0,0,f.w,f.h);
    c.drawImage(parchment,x,y,w,h);
  }
  // A detail from the drawing, still within the same shot. Casements are
  // individually drawn on the page at the first, half-open and open positions.
  function windowLight(x,y,s,progress) {
    c.save();c.translate(x,y);c.scale(s,s);
    draw('#291617',-24,-21,48,41);
    draw('#5c3323',-20,-18,40,37);
    draw('#28141b',-17,-16,34,35);
    if(progress>.61){
      const v=(progress-.61)/.39;
      c.save();c.globalAlpha=v;
      const g=c.createRadialGradient(1,12,2,0,4,59);
      g.addColorStop(0,'#fff3a6');g.addColorStop(.22,'#ffd964');g.addColorStop(.45,'#ff9715aa');g.addColorStop(1,'#fc921300');
      draw(g,-59,-59,118,118);
      draw('#fff6a9',-1,4,3,7);draw('#fffde8',0,3,1,5);
      draw('#a64b24',-2,12,5,7);draw('#ffdc85',-2,11,4,7);c.restore();
    }
    for(const dir of [1,-1]){
      c.save();c.scale(dir,1);
      const p=progress<.16?0:progress<.31?1:progress<.48?2:progress<.62?3:4;
      const l=[1,7,17,21,21][p],width=[20,14,4,10,18][p];
      const tilt=[0,1,2,2,1][p];
      draw('#351e19',l,-21-tilt,width,41+2*tilt);
      draw('#aa6631',l+1,-19-tilt,width-2,38+2*tilt);
      if(width>4){
        draw('#482621',l+2,-17-tilt,width-4,34+2*tilt);
        for(let r=-14;r<18;r+=6){
          draw('#bc8643',l+3,r,width-6,2);draw('#edbd6f',l+3+((r+14)%12===0?1:2),r,2,3);
        }
        draw('#743722',l+2,-1,width-4,3);
        draw('#deb060',l+2,-1,width-4,1);
      }
      c.restore();
    }
    c.restore();
  }
  function detail(f) {
    const {w,h,page,state,age}=f;
    const k=page.kind==='ink'?2:page.inspect;
    const L=window.RoadStory.landmarks[k];
    const cy=154;
    const cx=w/2;
    draw('rgba(6,5,21,.87)',0,0,w,h);
    const factor=k===2 ? .86 : 1.03;
    const sw=round(1536*factor),sh=round(1024*factor);
    const x=round(cx-sw*(k===2?.847:L.x)), y=round(cy-sh*(k===2?.731:L.y));
    c.save();
    c.drawImage(images.survey,x,y,sw,sh);
    if(k===2){
      const progress=page.lit?1:state.id==='ink'?(!f.motion?1:ease((age-.35)/1.65)):0;
      if(progress>0)windowLight(round(x+.858*sw),round(y+.695*sh),factor,progress);
    }
    c.restore();
    const v=c.createRadialGradient(cx,cy,55,cx,cy,445);
    v.addColorStop(0,'#11091400');v.addColorStop(.35,'#180d190f');v.addColorStop(.9,'#0b0816d3');v.addColorStop(1,'#070612fa');
    draw(v,0,0,w,h);
  }
  return {scene,portrait,map,layout,detail};
};
