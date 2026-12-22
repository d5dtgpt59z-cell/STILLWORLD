window.LanternStreets=[
    [695,918],[714,826],[704,797],[670,792],[618,785],[571,783],[603,768],
    [609,755],[642,755],[653,768],[688,763],
    [719,741],[704,635],[658,574],[552,546],[427,511],[354,499],[254,480],
    [166,429],[126,380],[161,350],[199,410],[261,437],[294,436],[348,441],
    [394,456],[429,438],[460,421],[550,420],[611,412],[689,408],[722,386],
    [792,386],[834,376],[870,307],[873,226],[908,224],[924,293],[987,293],
    [1090,264],[1148,249],[1226,261],[1324,273],[1391,254],[1468,244],
    [1552,189],[1546,223],[1472,262],[1322,281],[1234,282],[1144,282],
    [1082,302],[1017,330],[978,370],[997,401],[1030,407],[1080,389],
    [1188,379],[1619,382],[1624,427],[1246,431],[1227,453],[1246,550],
    [1251,601],[1129,601],[1095,575],[1155,557],[1162,514],[1148,442],
    [1113,427],[1016,425],[944,449],[904,485],[865,590],[856,773],
    [875,857],[895,918]
  ];
// STILLWORLD · The harbor and the mill square
// Geometry is hand traced in native plate pixels. Each point names a standing
// spot on the pavement and a separate place to light on the object itself.
window.SliceTown=function(api,id,spawn) {
  'use strict';
  const {c,im,keys}=api,bay=id==='bay',plate=window.StillTiles?.frame(im,id)??im[id];
  const {abs,min,max,sin,cos,round,hypot,exp,floor,PI}=Math,TAU=2*PI;
  const clip=(v,lo,hi)=>min(hi,max(lo,v));
  // The same eighty-pixel pose has to fit a 65-pixel harbor doorway and
  // a 100-pixel mill doorway. Scale around the feet, never around the head.
  const actorScale=bay?.77:1;
  const points=(bay?[
    ['lighthouse',303,458,71,303,316,'N'],
    ['pip',493,463,68,465,347,'N'],
    ['bells',629,441,64,617,274,'N'],
    ['blue',888,234,76,889,104,'N'],
    ['chandlery',627,770,65,624,684,'N'],
    ['boats',1172,588,64,1122,554,'S'],
    ['ferry',1561,413,85,1569,330,'E'],
    ['exit',794,902,81,794,887,'S']
  ]:[
    ['mill',635,442,73,608,295,'N'],
    ['wheel',913,491,81,907,220,'N'],
    ['lift',1157,445,73,1157,277,'N'],
    ['cart',1159,667,83,1181,502,'N'],
    ['forge',1360,611,94,1434,424,'N'],
    ['supper',423,730,86,418,575,'N'],
    ['house',275,688,65,265,545,'N']
  ]).map(([id,x,y,reach,ax,ay,dir])=>({id,x,y,reach,ax,ay,dir}));

  // The retaining wall, workshop, pier stair, tower steps, forge and side
  // lanes are all distinct edges. The isolated cart and table have their
  // own footprints so Venn can approach them from either side.
  const edge=bay?LanternStreets:[
    [745,920],[727,854],[687,813],[624,786],[531,762],[366,760],[318,730],
    [249,716],[189,698],[252,680],[319,651],[438,608],[449,575],[423,532],
    [390,459],[428,494],[517,531],[606,545],[634,532],[615,422],[651,420],
    [674,439],[705,531],[778,545],[858,498],[887,476],[945,464],[1044,442],
    [1117,436],[1140,406],[1185,420],[1224,454],[1214,500],[1234,555],
    [1293,589],[1397,568],[1454,573],[1467,601],[1397,644],[1358,660],
    [1248,716],[1165,751],[1041,758],[951,796],[890,828],[863,920]
  ];
  const holes=bay?[]:[
    [[1113,570],[1147,551],[1214,565],[1279,617],[1239,652],[1172,641],[1104,601]],
    [[314,653],[390,614],[465,617],[502,692],[421,709],[316,697]]
  ];
  function inside(poly,x,y) {
    let yes=false;
    for(let i=0,j=poly.length-1; i<poly.length;j=i++){
      const [u,v]=poly[i],[a,b]=poly[j];
      if((v>y)!==(b>y)&&x<(a-u)*(y-v)/(b-v)+u) yes=!yes;
    }
    return yes;
  }
  function open(x,y){
    if(!inside(edge,x,y))return false;
    if(bay&&!api.flag('joined')&&hypot(x-465,y-429)<26)return false;
    for(const obstacle of holes)if(inside(obstacle,x,y))return false;
    return true;
  }
  const start=spawn==='lighthouse'?[303,465]:bay?[794,790]:[805,853];
  const h={who:'venn',x:start[0],y:start[1],dir:spawn==='lighthouse'?'S':'N',
    time:0,distance:0,idle:0,speed:0,run:false,stride:0};
  if(spawn&&typeof spawn==='object'&&open(spawn.x,spawn.y)){
    h.x=spawn.x;h.y=spawn.y;h.dir=spawn.dir||'N';
  }
  function nearest(){
    let best,score=1.0001;
    for(const point of points) {
      if(point.id==='pip'&&api.flag('joined'))continue;
      const d=hypot(h.x-point.x,h.y-point.y)/point.reach;
      if(d<score){best=point;score=d}
    }
    return best;
  }
  function move(dt) {
    const dx=Number(keys.has('KeyD'))-Number(keys.has('KeyA')),
          dy=Number(keys.has('KeyS'))-Number(keys.has('KeyW'));
    const run=keys.has('ShiftLeft')||keys.has('ShiftRight');
    const n=hypot(dx,dy),x=h.x,y=h.y;
    if(n){
      const distance=(run?216:128)*dt, count=max(1,Math.ceil(distance/1.5));
      const a=dx*distance/count/n,b=dy*distance/count/n;
      for(let i=0;i<count;i++){
        if(open(h.x+a,h.y+b)){h.x+=a;h.y+=b}
        else if(a&&open(h.x+a,h.y))h.x+=a;
        else if(b&&open(h.x,h.y+b))h.y+=b;
        else break;
      }
    }
    const vx=h.x-x,vy=h.y-y,d=hypot(vx,vy);
    if(d>.001){
      h.distance+=d; h.idle=0;
      const old=floor(h.stride+.04);
      h.stride+=d/(actorScale*TideActors.stepDistance(run));
      if(floor(h.stride+.04)>old)api.step();
    }else h.idle+=dt;
    if(n){
      const horiz=dx<0?'W':'E',vert=dy<0?'N':'S';
      if(!dy||abs(vx)>abs(vy)+.001)h.dir=horiz;
      else if(!dx||abs(vy)>abs(vx)+.001)h.dir=vert;
      else if(h.dir!==vert&&h.dir!==horiz)h.dir=vert;
    }
    h.speed=dt?d/dt:0;h.run=run&&d>.001;
  }

  // Track in plate pixels, independent of zoom. Both ends of the lens
  // transition use the same world focus, so zooming never shifts Venn to
  // the edge. Only the camera changes. Collision and footsteps stay fixed.
  const levels=[bay?.756:.774,1.4,1.725];
  const preferred=()=>levels[api.zoom]||levels[1];
  let left=0,top=0,z=preferred(),focusX=h.x,focusY=h.y;
  let origin=z,dest=z,lens=1;
  function camera(snap,dt){
    if(preferred()!==dest){origin=z;dest=preferred();lens=0}
    const still=snap||api.reduced;
    lens=still?1:min(1,lens+dt/.38);
    z=origin+(dest-origin)*lens*lens*(3-2*lens);
    const k=still?1:1-exp(-dt*7.7);
    focusX+=(h.x-focusX)*k;focusY+=(h.y-focusY)*k;
    // Looking down the short dock brings the beached rowboat into view,
    // even at the nearest lens setting. Leave room for Venn and the prompt.
    const dock=bay?clip((focusX-960)/134,0,1)*clip((focusY-434)/134,0,1):0;
    const center=clip(270+z*68,328,360)-dock*(z>1?(min(1,(z-1)/.4)*131):0);
    left=clip(focusX*z-480,0,round(plate.width*z)-960);
    top=clip(min(focusY*z-center,h.y*z-220),0,round(plate.height*z)-540);
  }
  camera(true,0);
  function tick(dt) {
    h.time+=dt;h.reduced=api.reduced;
    if(api.lineKey)keys.clear();
    move(dt);camera(false,dt)
  }
  function key(code){
    if(!['KeyE','KeyZ','Space','Enter','NumpadEnter'].includes(code))return;
    const p=nearest();
    if(!p){h.idle=6;return}
    h.dir=p.id==='pip'&&abs(h.x-465)>35?(h.x>465?'W':'E'):p.dir;h.speed=0;h.run=false;
    api.use(p.id)
  }

  const foam=[
    [1367,612,69],[1543,595,94],[1468,692,116],[1578,720,55],
    [1341,739,91],[1254,779,77],[1397,660,88],[1206,705,55],
    [1331,797,71],[1604,653,48],[1484,571,51],[1274,707,45],
    [104,249,43],[59,113,48],[36,299,30],[135,133,39],[38,145,26]
  ];
  const windows=bay?[
    [246,364,60],[359,353,51],[615,321,50],[848,135,48],[1196,150,44],
    [1608,117,52],[74,295,52],[578,300,51]
  ]:[
    [381,510,70],[556,350,67],[655,354,65],[1115,325,70],[1206,322,68],
    [1269,468,71],[1484,570,76],[1080,237,52],[1235,238,63]
  ];
  h.lamps=windows.map(([x,y,r])=>[x,y,r*2.8]);
  if(!bay)h.lamps.push([1444,493,240,'#ff8a4b']);
  const life=LivingScene(api,id);
  const fields=bay?[[449,358],[770,189],[1002,176],[1307,239],[393,377],[767,287],[162,705]]:
    [[459,366],[719,378],[558,464],[1413,653],[1478,293],[306,242],[122,178]];
  function glow(x,y,r,col,p){
    if(p<.007)return;
    c.save();c.globalCompositeOperation='screen';c.globalAlpha=min(1,p);
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(.35,col+'9f');g.addColorStop(1,col+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
  }
  function spark(x,y,s,col){
    x=round(x);y=round(y);s=round(s);
    c.fillStyle=col;c.fillRect(x-s,y-1,1+2*s,2);c.fillRect(x-1,y-s,2,1+2*s);
    if(s>=5)c.fillRect(x-2,y-2,4,4)
  }
  function water(t){
    // Reflected bars drift inside the bay. The original surf and stone never
    // move with them. Two sets cross to keep the swell from cycling in sync.
    c.save();c.globalCompositeOperation='screen';
    foam.forEach(([x,y,r],i)=>{
      for(let k=0;k<6;k++){
        const seed=i*43+k*71,phase=(t*(.28+.025*(i%5))+seed*.0473)%1;
        const l=sin(PI*phase),a=round(x+r*.83*cos(seed)+30*phase),
              b=round(y+24*sin(seed*4)+phase*9),w=round(l*l*(8+10*(k%3)));
        c.globalAlpha=.12+.47*l*l;c.fillStyle=k%2?'#98edff':'#428eff';
        c.fillRect(a-w,b,w,2);c.fillRect(a-2*w/3,b+3,w/2,1);
        if(k===2&&l>.88)spark(a,b,(l-.88)*57,'#fff8ce');
      }
    });
    c.restore();
    for(const [x,y] of [[1096,647],[1274,660],[1413,553],[1552,539]]){
      const u=(t*.65+x*.3)%1;
      c.save();c.globalAlpha=.55*(1-u);c.lineWidth=2;c.strokeStyle='#b7f5ff';
      c.beginPath();c.ellipse(x,y,14+u*34,4+u*6,0,.22,2.91);c.stroke();c.restore();
    }
    // A little moving flare on the glazed lantern.
    const pulse=.5+.5*sin(t*2.02);
    glow(276+50*pulse,104,116,'#ffbd60',.36+.21*pulse);
    spark(248+103*pulse,95,5+3*sin(7*t),'#fff8c8');
  }
  function mill(t){
    const p=.6+.18*sin(t*15)+.15*sin(t*23.1)+.07*cos(19*t);
    glow(1442,505,94,'#ff5722',p*.82);
    glow(1377,579,120,'#ffa23c',p*.35);
    glow(410,632,52,'#ffc367',.2);
    for(const [x,y] of [[1233,57],[1447,883],[163,58],[138,833],[1337,322],[911,294]]){
      const a=sin(.88*t+x*.02);
      if(a>.79){glow(x,y,43,'#ffd55b',(a-.78)*2);spark(x,y,(a-.79)*44,'#fff6bc')}
    }
    c.save();
    for(let i=0;i<13;i++){
      const u=(t*(.9+.018*i)+.394*i)%1;
      const x=round(1446+18*sin(671*i+2*u)-u*12),y=round(506-52*u);
      c.fillStyle=i%2?'#ffdf6b':'#fff7b0';c.globalAlpha=(1-u)*.94;
      c.fillRect(x,y,2,5)
    }
    c.restore()
  }
  function atmosphere(t) {
    for(const [x,y,r] of windows) glow(x,y,r,'#ffbf33',.24+.047*sin(t*5+x)+.043*sin(t*13+y));
    if(api.reduced)return;
    if(bay)water(t);else mill(t);
    c.save();
    for(const [x,y] of fields){
      const phase=(x*.042+t*.148)%1;
      c.globalAlpha=sin(phase*PI)*.94;
      const u=round(x+124*phase+8*sin(phase*19)),v=round(y+84*phase+10*cos(phase*12));
      c.fillStyle='#e1454d';c.fillRect(u,v,4,2);c.fillStyle='#ffaf85';c.fillRect(u+2,v-2,3,2)
    }
    c.restore()
  }
  function courier(t) {
    const x=465,y=429;
    const row=abs(h.x-x)<45||hypot(h.x-x,h.y-y)>151?0:h.x<x?1:3;
    const bob=api.reduced?0:round(1.6*sin(t*3.6));
    c.save();
    c.fillStyle='rgba(14,8,33,.45)';c.beginPath();c.ellipse(x,y,18,5,0,0,TAU);c.fill();
    c.imageSmoothingEnabled=false;
    c.drawImage(im.pipField,0,row*96,96,96,x-53,y-101+bob,106,106);
    c.restore();
  }
  // A brass shop bracket and enamel flask hang from the east corner of
  // Nell's cottage. The other blue door is Venn's optional story stop.
  function sign(t){
    c.save();c.translate(648,637);
    const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
    const ink='#211327',wood='#683538',gold='#dfa045',edge='#ffe295';
    fill(-3,-3,8,24,ink);fill(-1,-2,4,21,wood);fill(0,0,2,18,gold);
    fill(-1,0,51,6,ink);fill(0,1,48,3,wood);fill(1,1,46,1,edge);
    for(let i=0;i<6;i++){
      fill(i*2+3,14-2*i,4,5,ink);fill(i*2+3,15-2*i,3,2,gold)
    }
    c.translate(32,5);if(!api.reduced)c.rotate(.044*sin(2.4*t));
    for(const x of [-9,9]){
      fill(x-1,0,3,11,ink);fill(x,2,1,7,gold)
    }
    for(let i=0;i<=30;i++){
      const half=min(15,10+i,40-i);
      fill(-half,9+i,2*half+1,2,ink);
      if(i>0&&i<30)fill(2-half,9+i,2*half-3,2,i<4?edge:gold);
      if(i>3&&i<27)fill(4-half,9+i,2*half-7,2,i<9?'#30445a':'#132043')
    }
    BellIcon(c,'tonic',-10,14);
    c.restore()
  }
  function text(str,x,y,col,spacing=1){
    RidgeType.draw(c,str,x+1,y+2,'#070625',spacing);
    RidgeType.draw(c,str,x,y,col,spacing)
  }
  const titleOpacity=()=>clip((4.25-h.time)/.72,0,1)*clip((164-h.distance)/110,0,1);
  function title(){
    c.save();c.globalAlpha*=titleOpacity();
    const v=c.createLinearGradient(0,0,304,0);
    v.addColorStop(0,'#060921f2');v.addColorStop(.62,'#130e29dc');v.addColorStop(1,'#0c082400');
    c.fillStyle=v;c.fillRect(0,24,304,78);
    text(bay?'LANTERN BAY':'CINDERWICK',28,39,'#ffce72',3);
    c.fillStyle='#e5ae65';c.fillRect(28,63,169,1);spark(197,63,4,'#ffce72');
    text(bay?'The ferry landing':'Mill Square',28,73,'#fff1d1',2);
    c.restore();
  }
  function cues(t,x,y,p) {
    const targets=api.target()||[],placed=[];
    const bx=round(h.x*z)-x,by=round(h.y*z)-y;
    // Beyond the frame, point toward the walking surface. On screen, pin
    // the clue itself. Project a ray so distant points retain their bearing.
    function pin(o,u,v){
      if(u>20&&u<940&&v>25&&v<506)return [u,v,false];
      const dx=round(o.x*z)-x-bx,dy=round(o.y*z)-y-by;
      const k=min(1,
        dx>0?(934-bx)/dx:dx<0?(26-bx)/dx:Infinity,
        dy>0?(503-by)/dy:dy<0?(31-by)/dy:Infinity);
      let a=round(clip(bx+k*dx,26,934)),b=round(clip(by+k*dy,31,503));
      if(titleOpacity()>.4&&a<220&&b<115)b=128;
      if(placed.some(([qx,qy])=>hypot(qx-a,qy-b)<32)){
        const wall=a===26||a===934;
        for(const n of [34,-34,68,-68,102,-102]){
          const u=a+(wall?0:n),v=b+(wall?n:0);
          if(u<26||v<31||u>934||v>503)continue;
          if(placed.every(([qx,qy])=>hypot(qx-u,qy-v)>=32)){
            a=u;b=v;break
          }
        }
      }
      placed.push([a,b]);
      return [a,b,true]
    }
    for(const o of points){
      if(p===o||o.id==='pip'&&api.flag('joined'))continue;
      const main=targets.includes(o.id);
      if(!main&&h.idle<3.1&&hypot(h.x-o.x,h.y-o.y)>196)continue;
      const k=api.reduced?1:.5+.5*cos(t*3.25+o.ay);
      const u=round(o.ax*z)-x,v=round(o.ay*z)-y;
      if(!main&&titleOpacity()>.4&&u<226&&v<112)continue;
      if(main){
        const [ax,ay,outside]=pin(o,u,v);
        if(!outside&&titleOpacity()>.4&&ax<220&&ay<115)continue;
        const cy=round(ay-3*k);
        c.save();c.translate(ax,cy);
        // A turquoise survey pin identifies the exact object. Off screen
        // use an arrow so the ground beneath it never looks interactive.
        if(outside){
          c.rotate(Math.atan2(o.y-h.y,o.x-h.x)-PI/2);
          c.beginPath();c.moveTo(0,11);c.lineTo(-9,-8);
          c.lineTo(0,-4);c.lineTo(9,-8);c.closePath();
          c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#150d21';c.stroke();
          c.lineWidth=2;c.strokeStyle='#ffe1a5';c.stroke();
          c.fillStyle='#184561';c.fill();
          c.beginPath();c.moveTo(0,6);c.lineTo(-4,-3);c.lineTo(0,-1);c.lineTo(4,-3);
          c.fillStyle='#64ffef';c.fill();c.restore();
          continue
        }
        for(let j=-8;j<=11;j++){
          const d=round(j<0?8+j:8-j*8/11);
          c.fillStyle='#1c1326';c.fillRect(-d-1,j,2*d+3,1);
          if(d>0){c.fillStyle='#ffda84';c.fillRect(-d,j,d*2+1,1)}
          if(d>2){c.fillStyle='#09273e';c.fillRect(2-d,j,d*2-3,1)}
          if(d>3){c.fillStyle='#62ffec';c.fillRect(4-d,j,d*2-7,1)}
        }
        c.restore();spark(ax,cy-1,2,'#fffbd9');
      }else if(k>.42){
        const r=round((k-.42)*10);
        spark(u+1,v+1,r+1,'#5c3428');spark(u,v,r,'#fff3a8')
      }
    }
    if(p){
      const label=api.label(p.id);
      if(label) {
        const px=p.id==='pip'?round(p.ax*z)-x:bx;
        const head=round(by-z*80*actorScale-44);
        const cueY=p.id==='chandlery'?623:p.ay;
        const py=p.id==='exit'||p.id==='boats'?head:min(head,round(cueY*z)-y-25);
        TideUI.banner(c,label,px,py)
      }
    }
  }
  // Native cut lines on the pier post, coal tub and table. When passing
  // behind them, only the opaque foreground pixels mask the actor's feet.
  const foreground=bay?[
    [678,58,845,[[658,788],[658,773],[664,767],[681,765],[691,769],
      [696,774],[696,788],[694,791],[695,838],[657,838]]]
  ]:[
    [1159,161,592,[[1130,555],[1145,551],[1151,543],[1164,544],[1179,532],
    [1196,533],[1201,541],[1211,536],[1226,548],[1232,553],[1232,565],
    [1222,568],[1218,606],[1187,619],[1143,605]]],
    [418,115,669,[[320,636],[379,628],[387,614],[403,608],[425,616],
    [434,600],[444,597],[452,603],[462,601],[463,614],[451,629],[470,635],
    [472,647],[463,648],[455,659],[461,677],[379,678],[322,662]]]
  ];
  function occlude(){
    for(const [cx,rx,fy,outline] of foreground){
      if(abs(h.x-cx)>rx||h.y>fy||h.y<fy-100)continue;
      c.save();c.beginPath();
      for(const [xx,yy] of outline)c.lineTo(xx,yy);
      c.closePath();c.clip();c.imageSmoothingEnabled=z<1;
      c.drawImage(plate,0,0,round(plate.width*z)/z,round(plate.height*z)/z);
      c.restore()
    }
  }
  function draw(hideUI=false){
    const x=round(left),y=round(top),t=api.reduced?0:h.time;
    c.save();c.translate(-x,-y);
    c.imageSmoothingEnabled=z<1;
    window.StillTiles?.reveal(plate,x,y,z);
    c.drawImage(plate,0,0,round(plate.width*z),round(plate.height*z));
    c.scale(z,z);c.imageSmoothingEnabled=false;
    life.paint(t,x,y,z);
    atmosphere(t);
    if(bay)sign(t);
    api.passage?.paint?.(h,t);
    const people=life.crowd(t,h,open);
    if(bay&&!api.flag('joined'))people.push({courier:true,y:429});
    people.push({leader:true,y:h.y});
    people.sort((a,b)=>a.y-b.y);
    for(const person of people){
      const px=person.leader?h.x:person.courier?465:person.x,py=person.y;
      c.save();
      if(actorScale!==1){
        c.translate(px,py);c.scale(actorScale,actorScale);c.translate(-px,-py)
      }
      if(person.leader)TideActors.draw(c,im,h);
      else if(person.courier)courier(t);
      else life.resident(person)
      c.restore()
    }
    occlude();
    c.restore();
    if(!hideUI){
      if(titleOpacity()>0)title();
      cues(t,x,y,nearest())
    }
  }
  function state(){
    return {id,x:h.x,y:h.y,dir:h.dir,speed:h.speed,time:h.time,near:nearest()?.id||null,
      run:h.run,points,actorScale,cam:{x:round(left),y:round(top),z}}
  }
  function relocate(x,y,dir){
    if(!open(x,y))throw Error('Unreachable doorstep in '+id);
    Object.assign(h,{x,y,dir,idle:1,speed:0,run:false});camera(true,0)
  }
  return {tick,key,draw,state,points,relocate}
};
