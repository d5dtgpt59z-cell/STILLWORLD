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
  // Venn knows this hand by its long V and the way the last e trails off.
  const pen = new Path2D(
    'M1 6 Q6 -3 9 1 L9 17 Q14 4 20 0 Q24 -2 19 6 L15 13 '+
    'M14 14 Q23 12 22 8 C21 6 15 12 17 16 Q19 19 26 10 '+
    'M27 8 L24 17 C32 4 35 5 31 13 Q28 20 38 9 '+
    'M39 8 L36 17 C44 4 48 5 43 13 Q40 20 51 12 '+
    'M60 10 L60 11 M68 17 C74 17 78 3 75 2 C71 1 68 8 71 7 '+
    'M75 2 L78 17 L89 1 Q85 22 94 11 M95 8 Q89 23 101 12 M97 4 L97.4 4 '+
    'M100 12 Q111 -2 106 1 Q93 24 107 12 Q119 -2 114 1 Q101 23 117 12 '+
    'M123 16 Q130 13 133 4 C136 -6 122 6 130 9 M122 17 Q124 14 132 17 Q135 18 138 14 '+
    'M146 9 C145 4 134 15 138 17 Q140 18 147 8 Q141 23 152 10 '+
    'M153 8 L150 17 C158 4 162 5 157 13 Q154 20 164 11 '+
    'M162 14 Q171 12 170 8 C169 6 163 12 165 16 Q167 20 181 12');
  function signature(progress){
    if(progress<=0)return;
    c.save();c.translate(292,280);c.rotate(-.033);
    c.beginPath();c.rect(-9,-8,210*progress,37);c.clip();
    c.strokeStyle='#471d0d';c.lineCap='round';c.lineJoin='round';
    c.lineWidth=1.96;c.stroke(pen);
    c.lineWidth=1.1;c.beginPath();c.moveTo(4,23);c.quadraticCurveTo(80,17,168,24);c.stroke();
    c.restore();
  }
  function kitchenLight(s){
    if(s<=0)return;
    c.save();c.translate(446,182);c.globalAlpha=s;
    const halo=c.createRadialGradient(0,0,2,0,0,64);
    halo.addColorStop(0,'#ffffad');halo.addColorStop(.25,'#ffad33ba');halo.addColorStop(.55,'#ff8d1a60');halo.addColorStop(1,'#ffa31c00');
    c.globalCompositeOperation='screen';draw(halo,-64,-64,128,128);
    c.globalCompositeOperation='source-over';
    for(const dx of [-9,1])for(const dy of [-12,2]){
      draw('#ad5e1f',dx,dy,8,11);draw('#ffd55a',dx+1,dy+1,7,10);draw('#ffffae',dx+2,dy+3,5,7);
    }
    draw('#8e5019',-10,0,21,2);draw('#965619',-1,-13,2,28);
    draw('#ee9628',-7,9,3,4);draw('#b85b19',-8,12,5,1);draw('#fffff2',-6,6,1,3);
    c.restore();
  }

  // The ink on the mill's blades turns counterclockwise independently
  // of the stationary tower, mountain, mine cars and trestle.
  let frozen,rotor;
  function millDetail(f){
    const src=f.page.map;
    if(!frozen){
      frozen=make(768,432);
      const g=frozen.getContext('2d');
      g.imageSmoothingEnabled=false;
      g.drawImage(src,481,0,768,432,0,0,768,432);
      rotor=make(144,144);
      const b=rotor.getContext('2d');
      b.imageSmoothingEnabled=false;
      b.translate(72,72);
      const blades=[
        [[-4,0],[-14,-10],[-46,-38],[-23,-58],[-1,-12],[3,0]],
        [[0,-4],[12,-18],[34,-48],[54,-26],[14,-2],[0,2]],
        [[5,2],[19,12],[45,36],[25,52],[5,13],[0,4]],
        [[-3,4],[-36,45],[-53,22],[-12,3]]
      ];
      for(const pts of blades){
        b.save();b.beginPath();for(const pt of pts)b.lineTo(...pt);b.closePath();b.clip();
        b.drawImage(src,-863,-71);b.restore();
      }
      b.save();b.beginPath();b.arc(0,0,10,0,Math.PI*2);b.clip();b.drawImage(src,-863,-71);b.restore();
      g.save();g.translate(382,71);
      // Continue the mountain and pines behind the old blade positions.
      g.save();g.beginPath();
      for(const [x,y] of [[-67,-38],[-56,-61],[-21,-68],[2,-42],[27,-55],[42,-55],[65,-32],
        [57,-8],[51,14],[55,36],[35,57],[23,57],[-17,55],[-43,50],[-57,43],[-60,24],[-53,11],[-61,-13]]){
        g.lineTo(x,y)
      }
      g.closePath();g.clip();g.drawImage(src,723,0,89,91,-68,-71,136,130);g.restore();
      // The roof behind the hub stays fixed as the brass pin turns.
      g.beginPath();g.moveTo(-32,11);g.lineTo(0,-20);g.lineTo(32,11);
      g.lineTo(22,15);g.lineTo(16,31);g.lineTo(-16,31);g.lineTo(-22,15);g.closePath();
      g.fillStyle='#703522';g.fill();g.strokeStyle='#452028';g.lineWidth=2;g.stroke();
      g.fillStyle='#cf6427';g.beginPath();g.moveTo(-30,10);g.lineTo(-1,-18);g.lineTo(4,8);g.closePath();g.fill();
      g.drawImage(src,851,97,22,30,-17,12,34,40);
      g.drawImage(src,853,120,17,7,-20,50,38,8);
      g.restore();
      function inked(layer){
        const panel=make(layer.width,layer.height),d=panel.getContext('2d');
        d.filter='sepia(85%) saturate(118%)';d.drawImage(layer,0,0);
        return panel;
      }
      frozen=inked(frozen);rotor=inked(rotor);
    }
    c.save();c.imageSmoothingEnabled=true;
    c.drawImage(frozen,0,0);
    c.save();c.translate(382,71);c.rotate(f.motion?-Math.floor(f.t*20)*.043:0);c.drawImage(rotor,-72,-72);c.restore();
    c.filter='none';
    const shade=c.createRadialGradient(382,120,75,382,120,440);
    shade.addColorStop(0,'#ffcf7c16');shade.addColorStop(.46,'#4c221836');shade.addColorStop(1,'#0a0413ed');draw(shade,0,0,768,432);
    c.restore();
  }
  function detail(f) {
    const {w,h,page,state,age}=f;
    const k=page.kind==='ink'?2:page.inspect;
    const L=window.RoadStory.landmarks[k];
    if(page.mill&&page.map){millDetail(f);return}
    const scroll=page.signed||['show','knock','again','fade'].includes(state.id)?1:state.id==='end'?(!f.motion?1:ease(age/.56)):0;
    const cy=154-round(scroll*45);
    const cx=w/2;
    draw('rgba(6,5,21,.87)',0,0,w,h);
    const factor=k===2 ? .86 : 1.03;
    const sw=round(1536*factor),sh=round(1024*factor);
    const x=round(cx-sw*(k===2?.847:L.x)), y=round(cy-sh*(k===2?.731:L.y));
    c.save();
    const loss=state.id==='fade'?(f.motion?ease(age/1.85):1):0;
    if(loss) c.globalAlpha=1-.65*loss;
    c.drawImage(images.survey,x,y,sw,sh);
    c.globalAlpha=1;
    if(k===2){
      const progress=page.lit||page.signed?1:state.id==='ink'?(!f.motion?1:ease((age-.35)/1.65)):0;
      if(progress>0){
        const cx=round(x+.858*sw),cy=round(y+.695*sh);
        windowLight(cx,cy,factor,progress*(1-.38*loss));
        if(f.motion&&['again','fade'].includes(state.id)&&age<.6){
          c.save();c.globalAlpha=1-age/.6;c.strokeStyle='#ffe898';c.lineWidth=2;
          c.beginPath();c.arc(cx,cy,9+age*93,0,Math.PI*2);c.stroke();c.restore()
        }
      }
    }
    if(page.signed)kitchenLight(f.motion?ease((age-.45)/1.28):1);
    if(scroll===1){c.globalAlpha=1-loss;signature(page.signed||state.id!=='end'||!f.motion?1:ease((age-.52)/.9))}
    c.restore();
    const v=c.createRadialGradient(cx,cy,55,cx,cy,445);
    v.addColorStop(0,'#11091400');v.addColorStop(.35,'#180d190f');v.addColorStop(.9,'#0b0816d3');v.addColorStop(1,'#070612fa');
    draw(v,0,0,w,h);
  }
  return {scene,portrait,map,layout,detail};
};
