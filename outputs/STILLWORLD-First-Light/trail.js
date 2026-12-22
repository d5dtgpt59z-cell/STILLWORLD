// The west, post and mill roads. Keep companions on the route Venn
// actually walked, including stops at side paths and changes of mind.
window.TravelParty=function(api,id,hero,passed,footing){
  'use strict';
  const {im,c}=api;
  const {abs,cos,sin,PI,round:R,hypot,max,min,floor,exp}=Math;
  const clamp=(v,a,b)=>min(b,max(a,v)),mix=(a,b,u)=>a+(b-a)*u;
  const face={S:0,W:1,N:2,E:3};
  const troupe=[hero],dust=[],path=[];
  const zoom=1.125;
  function add(who,d,lag){
    const p={who,d,lag,dir:hero.dir,x:hero.x,y:hero.y,idle:0,speed:0,stride:who==='pip'?.2:1.47};
    troupe.push(p);
  }
  add('sable',60,.09);
  if(api.flag('joined'))add('pip',115,.15);
  // Approach from the last bend on checkpoint reload. The Bay party
  // regroups along the quay, the mill road party on the bridge deck.
  const arrival={
    coast:[[1325,556],[801,527]],
    east:[[362,527],[813,873]],
    north:[[1450,547],[883,509]]
  }[id][passed?1:0];
  const [sx,sy]=arrival;
  path.push({x:sx,y:sy,d:-hypot(hero.x-sx,hero.y-sy)},{x:hero.x,y:hero.y,d:0});
  function locate(d){
    let i=path.length-1;
    while(i>1&&path[i-1].d>d)i--;
    const a=path[i-1],b=path[i],u=clamp((d-a.d)/(b.d-a.d),0,1);
    return {x:mix(a.x,b.x,u),y:mix(a.y,b.y,u)}
  }
  function target(p){
    const d=hero.distance-p.d,a=locate(d-19),b=locate(d+19),to=locate(d);
    // Take alternate sides on steep trails so faces are still readable.
    const rise=abs(b.y-a.y)/max(1,hypot(b.y-a.y,b.x-a.x));
    const side=p.who==='sable'?-1:1;
    // On the quay, leave room for the water and the raised rail.
    const shore=id==='east'&&to.x<548&&to.y<660;
    const gate=id==='east'?clamp((to.y-752)/46,0,1)*clamp((895-to.y)/43,0,1)*clamp((68-abs(to.x-944))/48,0,1):0;
    to.x+=side*rise*rise*(shore?-19:23)*(1-.85*gate);
    to.y+=side*4*(1-rise);
    for(const mate of troupe){
      if(mate===p)break;
      const dx=to.x-mate.x,dy=to.y-mate.y;
      const cover=clamp(1-(dx/44)**2-(dy/52)**2,0,1);
      to.y+=side*cover*28;
      to.x+=side*cover*13
    }
    // Only the scripted arrivals are on the painted quay and span,
    // beyond the walkable centerline of each road.
    if(d<0)return to;
    return footing(to.x,to.y)
  }
  for(const p of troupe.slice(1))Object.assign(p,target(p));
  const cloth=Array.from({length:12},()=>({x:0,y:0}));
  function scarfTick(dt,dx,dy){
    // The high folds catch up first, then each fold follows the last.
    // A change of direction carries the free end across after the collar.
    let x=clamp(-dx/max(dt,.001)/128,-1,1),y=clamp(-dy/max(dt,.001)/128,-1,1);
    const drag=1-exp(-dt*37);
    for(const p of cloth){
      x=p.x=mix(p.x,x,drag);
      y=p.y=mix(p.y,y,drag)
    }
  }
  function tick(dt,dx,dy){
    const last=path.at(-1);
    if(hero.distance>last.d){
      const point={x:hero.x,y:hero.y,d:hero.distance};
      if(path.length>2&&last.d-path.at(-2).d<1.45)path.pop();
      path.push(point);
      while(path.length>2&&path[1].d<hero.distance-148)path.shift()
    }
    scarfTick(dt,dx,dy);
    for(const p of troupe.slice(1)){
      const goal=target(p);
      const x=goal.x-p.x,y=goal.y-p.y,gap=hypot(x,y);
      const travel=min(gap,dt*(hero.run?150:104),gap*(1-exp(-dt/p.lag)));
      p.speed=dt?travel/dt:0;
      p.run=p.speed>89;
      if(p.speed>2){
        p.x+=travel*x/gap;p.y+=travel*y/gap;p.idle=0;
        const vertical=p.dir==='N'||p.dir==='S';
        if(abs(x)>(vertical?1.16:.86)*abs(y))p.dir=x<0?'W':'E';
        else p.dir=y<0?'N':'S';
        p.stride+=travel/(p.who==='pip'?(p.run?27:21):(p.run?36:29))
      }else p.idle+=dt
    }
    while(dust.length&&hero.time-dust[0].t>.52)dust.shift();
    if(api.reduced){dust.length=0;return}
    for(const p of troupe){
      const beat=floor(p.stride+.04);
      if(p.run&&p.beat!==undefined&&p.beat!==beat)
        dust.push({x:p.x,y:p.y,t:hero.time,n:beat,scale:p===hero?1:p.who==='pip'?.55:.78});
      p.beat=beat
    }
  }
  function tracks(ox,oy,z){
    c.save();c.translate(-ox,-oy);c.scale(z,z);
    for(const puff of dust){
      const t=(hero.time-puff.t)/.52;
      for(let j=0;j<6;j++){
        const k=puff.n*19+j*5.7,s=R((1-t)*puff.scale*(2+j%3));
        if(!s)continue;
        const x=R(puff.x+cos(k)*(5+17*t)),y=R(puff.y+sin(k)*4-20*t*(.64+.35*sin(k)));
        c.globalAlpha=.66*(1-t);c.fillStyle=['#edaa68','#fff0b5','#ca794a'][j%3];
        c.fillRect(x,y,s+1,s)
      }
    }
    c.restore()
  }
  function scarf(){
    if(api.reduced)return;
    const side=hero.dir==='E'?-1:1,t=hero.time;
    // Two widths of woven red with an orange selvedge and dark lining.
    // Whole-texel placement keeps the free edge sharp at all camera scales.
    const ribbon=[];
    let x=0,y=-50;
    for(let i=0;i<cloth.length;i++){
      const link=cloth[i],speed=hypot(link.x,link.y),u=i/cloth.length;
      const tail=side*(.49+.19*sin(t*2.3-u*4))*(1-abs(link.x))+.95*link.x;
      const drop=.91-speed*.87+.33*link.y+.32*sin(t*(2+speed*5)-i*.64);
      const norm=2.91/max(.84,hypot(tail,drop));
      x+=norm*tail;y+=norm*drop;
      ribbon.push([x,y])
    }
    // Outline first, then the woven center. A single brass thread
    // crosses the fold near the end.
    for(let band=0;band<3;band++){
      for(let i=ribbon.length-1;i>0;i--){
        const [ax,ay]=ribbon[i-1],[bx,by]=ribbon[i];
        const d=(i===11?2:3)-(band?1:0);
        c.fillStyle=band===0?'#3b0c20':band===1?
          (i===10?'#ed8c3e':by<ay?'#a21934':'#7f122e'):
          (i===10?'#ffe09b':by<ay?'#f25a41':'#d22c3d');
        for(let j=3;j>=0;j--){
          const px=R(mix(ax,bx,j/3)),py=R(mix(ay,by,j/3));
          c.fillRect(px-d,py-d,2*d+1,band===2?1:2*d+1)
        }
      }
    }
  }
  function ground(w,lift){
    c.fillStyle='#150b2250';
    c.beginPath();c.ellipse(0,0,w-lift*.5,5,0,0,PI*2);c.fill();
    c.fillStyle='#11091972';c.beginPath();c.ellipse(0,-1,w*.61-lift*.3,3,0,0,PI*2);c.fill()
  }
  // Sable keeps her survey open. The field sheet provides her map,
  // leather boots, cuffs and the progressively wider sweep of her cape.
  function boots(cycle,up,run){
    const art=im.sableTrail;
    function limb(sx,sy,w,h,x,y,x2,y2){
      c.save();c.translate(R(x),R(y));c.rotate(Math.atan2(x-x2,y2-y));
      c.drawImage(art,sx,96+sy,w,h,-floor(w/2),-2,w,h);c.restore()
    }
    for(let n=0;n<2;n++){
      const f=(cycle+n)%2,g=f%1,swing=f>=1;
      const reach=run?15:13,heel=run?9:6;
      const ax=47+(swing?reach*cos(g*PI):(g*2-1)*reach);
      const ay=84-(swing?heel*sin(g*PI):0);
      const hx=47,hy=64+up,dx=ax-hx,dy=ay-hy;
      const len=hypot(dx,dy);
      const bend=Math.sqrt(max(0,13*13-len*len*.25));
      const kx=(ax+hx)/2-bend*dy/len,ky=(ay+hy)/2+bend*dx/len;
      limb(40,62,12,16,hx,hy,kx,ky);
      limb(40,72,12,15,kx,ky,ax,ay);
      c.save();c.translate(R(ax),R(ay));if(swing)c.rotate(-.38*sin(g*PI));
      c.drawImage(art,38,178,13,8,-9,-2,13,8);c.restore()
    }
  }
  function follower(p){
    const pip=p.who==='pip',t=api.reduced?0:hero.time;
    const active=p.speed>2,row=face[p.dir],cycle=p.stride%2,f=cycle%1;
    const frame=active&&(f<.25||f>.75)?1+(floor(cycle+.25)%2):0;
    const lift=active&&!api.reduced?R(sin(f*PI)*(p.run?pip?7:3:pip?3:2)):0;
    if(!pip&&(!active||!im.sableTrail)){
      TideActors.draw(c,im,{...p,x:0,y:0,time:t,reduced:api.reduced});return
    }
    ground(pip?16:21,lift);
    c.translate(-48,-90);
    if(pip){
      const bob=active?-lift:R(sin(t*3));
      // On longer bounds, the gilt satchel wings flick open together.
      if(p.run&&!api.reduced){
        const beat=sin(f*PI);
        for(const side of [-1,1]){
          if((row===1&&side<0)||(row===3&&side>0))continue;
          const hinge=row===1||row===3?10:9;
          c.save();c.translate(48+side*hinge,63+bob);c.scale(side,1);
          c.rotate(.72*sin(PI*2*f-.81));
          const span=R(6+8*beat);
          c.drawImage(im.pipField,54,155,7,6,-1,-5,span,6);c.restore()
        }
      }
      c.drawImage(im.pipField,frame*96,row*96,96,96,0,bob,96,96);
      return
    }
    const art=im.sableTrail;
    if(row===1||row===3){
      if(row===3){c.translate(96,0);c.scale(-1,1)}
      const up=1-lift;
      boots(cycle,up,p.run);
      // Mask the feet but keep the full hem and map arm.
      const k=p.run?2:1;
      c.save();c.translate(47,63+up);
      c.rotate(.035*sin(PI*cycle));c.translate(-47,-63-up);
      c.beginPath();c.moveTo(0,0);c.lineTo(96,0);
      c.lineTo(96,76+up);c.lineTo(57,72+up);c.lineTo(54,66+up);
      c.lineTo(43,66+up);c.lineTo(38,63+up);c.lineTo(0,63+up);c.closePath();c.clip();
      c.drawImage(art,k*96,96,96,96,0,up,96,96);c.restore()
    }else{
      c.drawImage(art,frame*96,row*96+60,96,36,0,60,96,36);
      c.drawImage(art,frame*96,row*96,96,65,0,-lift,96,65)
    }
  }
  function draw(ox,oy,z,arch){
    tracks(ox,oy,z);
    for(const p of [...troupe].sort((a,b)=>a.y-b.y)){
      c.save();c.translate(R(p.x*z)-ox,R(p.y*z)-oy);
      c.scale(z*zoom,z*zoom);c.imageSmoothingEnabled=false;
      if(p===hero){scarf();TideActors.draw(c,im,{...hero,x:0,y:0})}
      else follower(p);
      c.restore();arch?.(p)
    }
  }
  return {tick,draw}
};
