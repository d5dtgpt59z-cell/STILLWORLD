// STILLWORLD · Sable’s western survey. Road beds follow the district plate.
// The map is traversed in art coordinates. A route is a hint, never a rail.
window.Journey=function(api,id){
  'use strict';
  const {c,im,keys}=api,plate=window.StillTiles?.frame(im,'district')??im.district;
  const {diamond,words,box,gem,panel,banner}=TideUI;
  const wind=LivingScene(api,'district');
  const {abs,min,max,round,floor,hypot,exp,sin,cos,PI}=Math;
  const clamp=(v,a,b)=>min(b,max(a,v));
  const key=id+'Stop',east=id==='east',coast=id==='coast';
  const passed=()=>api.flag(key);
  const [name,origin,middle,end]={
    coast:['The west road','ruins','orchard','bay'],
    east:['The post road','bay','redpost','bridge'],
    north:['The mill road','bridge','wire','works']
  }[id];
  const places={
    ruins:[1200,559,'Larkwell','Four front steps. Four empty squares.'],
    orchard:[675,550,'Orchard wall','A pear has rolled into the road.'],
    bay:[484,542,'Lantern Bay','Salt in the air. Tar on the ropes.'],
    redpost:[944,882,'Redpost','The mail slot is just high enough for Pip.'],
    bridge:[1325,556,'Bell Bridge','The flag is moving. The river is running.'],
    wire:[867,381,'The old line','The wire hums against the fence.'],
    works:[767,241,'Cinderwick','A copper rail winds into the mountain.'],
    rocks:[407,704,'Sea cliffs','White shells in the cracks between the stones.'],
    farm:[1305,840,'South field','Someone left a sickle on the fence post.'],
    four:[878,523,'The crossroads','West to the lighthouse. North to the mill.']
  };
  const target=()=>passed()?end:middle;
  const start=places[passed()?middle:origin];
  const hero={x:start[0],y:start[1],who:'venn',time:0,dir:east?(passed()?'N':'S'):passed()&&!coast?'N':'W',
    distance:0,stride:0,speed:0,idle:0,run:false,reduced:api.reduced};
  // Every bend is hand placed. The north side of the sorting gate stays
  // closed on the outbound trip until Pip has checked in at Redpost.
  const nodes=[],edges=[],named={};
  function node(p){
    if(typeof p==='string'&&named[p])return named[p];
    const [x,y]=typeof p==='string'?places[p]:p;
    const n={x,y,adj:[]};nodes.push(n);
    if(typeof p==='string')named[p]=n;
    return n;
  }
  function road(radius,...points){
    let a;
    for(const p of points){
      const b=node(p);
      if(a){
        const dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy);
        const line={a,b,dx,dy,d,r:radius};edges.push(line);
        a.adj.push([b,d,edges.length]);b.adj.push([a,d,edges.length])
      }
      a=b
    }
  }
  road(35,'bay',[512,573],[528,622],[505,663],[467,685],'rocks',
    [373,746],[377,779],[428,797],[523,815],[583,828],[677,852],[750,861],[862,878],[918,879],'redpost');
  road(33,'redpost',[982,887],[1055,872],[1162,860],[1245,845],'farm',
    [1366,824],[1400,800],[1412,774],[1396,755]);
  const postEdges=edges.length;
  road(40,'bay',[564,539],[621,552],'orchard',[725,543],[797,523],'four');
  road(44,'four',[966,528],[1022,554],[1090,574],[1176,579],'ruins',[1262,568],'bridge');
  road(39,'four',[883,484],[902,446],[888,414],'wire',[864,357],[889,326],[875,303],[831,285],[782,272],'works');
  road(36,'four',[883,572],[856,625],[864,657],[890,695],[875,740]);
  const bend=nodes.at(-1);
  road(20,'redpost',[944,845],[941,813],[915,785],[875,740]);
  const last=nodes.at(-1);
  last.adj.push([bend,0]);bend.adj.push([last,0]);
  const count=()=>east&&!passed()?postEdges:edges.length;
  // Find the closest permitted step, rather than rejecting both axes of
  // motion at banks and fences. Small increments also keep sprinting solid.
  function project(e,x,y){
    const u=clamp(((x-e.a.x)*e.dx+(y-e.a.y)*e.dy)/(e.d*e.d),0,1);
    const px=e.a.x+u*e.dx,py=e.a.y+u*e.dy;
    return {x:px,y:py,u,d:hypot(x-px,y-py)}
  }
  function footing(x,y){
    let best=Infinity,xx=x,yy=y;
    for(let i=0,n=count();i<n;i++){
      const e=edges[i],q=project(e,x,y);
      const delta=q.d-e.r;
      if(delta<=0)return {x,y}
      if(delta<best){
        best=delta;xx=x+(q.x-x)*delta/q.d;yy=y+(q.y-y)*delta/q.d
      }
    }
    return {x:xx,y:yy}
  }
  const party=TravelParty(api,id,hero,passed(),footing);
  function walk(dx,dy){
    const q=footing(hero.x+dx,hero.y+dy);
    hero.x=q.x;hero.y=q.y
  }
  // Shortest marked trail from the nearest road. Recompute the next turn
  // when a player doubles back or takes a side path.
  let lastTarget,trail=[];
  function plan(){
    const to=target();
    if(to!==lastTarget){
      lastTarget=to;
      for(const n of nodes){n.cost=Infinity;n.next=null}
      const finish=named[to];finish.cost=0;
      const queue=[finish];
      while(queue.length){
        const p=queue.shift();
        for(const [q,d,until] of p.adj){
          if(until>count())continue;
          if(q.cost<=p.cost+d)continue;
          q.cost=p.cost+d;q.next=p;queue.push(q)
        }
      }
    }
    let best=Infinity,nearest,line;
    for(let i=0;i<count();i++){
      const e=edges[i],p=project(e,hero.x,hero.y);
      if(p.d<best){best=p.d;nearest=p;line=e}
    }
    const {a,b,d}=line,du=nearest.u*d;
    let p=a.cost+du<b.cost+d-du?a:b;
    trail=[nearest];
    while(p){trail.push(p);p=p.next}
  }
  function near(){
    let which=null,best=Infinity;
    for(const k of Object.keys(places)){
      if(k===origin&&hero.distance<90)continue;
      if(east&&!passed()&&!['redpost','bay','rocks','farm'].includes(k))continue;
      const [x,y]=places[k],d=hypot(x-hero.x,y-hero.y);
      if(d<(k===target()?58:35)&&d<best){best=d;which=k}
    }
    return which;
  }
  const lens=()=>[.575,1,1.25][api.zoom]||1;
  let z=lens(),from=z,to=z,ease=1,fx=hero.x,fy=hero.y,ox=0,oy=0;
  function camera(dt){
    if(to!==lens()){from=z;to=lens();ease=0}
    ease=api.reduced?1:min(1,ease+dt/.38);
    z=from+(to-from)*ease*ease*(3-2*ease);
    const a=api.reduced?1:1-exp(-dt*7.7);
    fx+=(hero.x-fx)*a;fy+=(hero.y-fy)*a;
    ox=round(clamp(fx*z-480,0,round(plate.width*z)-960));
    oy=round(clamp(fy*z-313,0,round(plate.height*z)-540))
  }
  function tick(dt){
    hero.time+=dt;hero.reduced=api.reduced;
    const dx=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
    const dy=Number(keys.has('KeyS'))-Number(keys.has('KeyW'));
    const len=hypot(dx,dy),x=hero.x,y=hero.y;
    const run=keys.has('ShiftLeft')||keys.has('ShiftRight');
    if(len){
      const d=(run?130:72)*dt,n=max(1,Math.ceil(d/1.9));
      for(let i=0;i<n;i++)walk(dx*d/(len*n),dy*d/(len*n))
    }
    const vx=hero.x-x,vy=hero.y-y,d=hypot(vx,vy);
    let changed=false;
    if(d>.001){
      const old=floor(hero.stride+.04);
      hero.distance+=d;hero.idle=0;hero.stride+=d/(TideActors.stepDistance(run)*1.125);
      if(floor(hero.stride+.04)>old)api.step();
      changed=true
    }else hero.idle+=dt;
    if(len){
      // Sliding along a bank can turn a northward input west. Face the
      // distance actually traveled. A small dead band steadies diagonals.
      const xx=(abs(vx)>.001?vx:dx)<0?'W':'E',yy=(abs(vy)>.001?vy:dy)<0?'N':'S';
      if(abs(vx)>abs(vy)*1.09||(!changed&&!dy))hero.dir=xx;
      else if(abs(vy)>abs(vx)*1.09||(!changed&&!dx))hero.dir=yy;
      else if(hero.dir!==xx&&hero.dir!==yy)hero.dir=yy;
    }
    hero.speed=dt?d/dt:0;hero.run=run&&changed;
    party.tick(dt,vx,vy);
    camera(dt);if(changed||lastTarget!==target())plan()
  }
  function goal(){
    if(!passed())return coast?'Walk west to the orchard wall.':east?'Take the lower road south, then east to Redpost.':'Walk west to the crossroads, then north to the wire.';
    return coast?'Continue west to Lantern Bay.':east?'Go north through the arch. Turn east at the crossroads.':'Follow the mill road north to Cinderwick.'
  }
  function keypress(code){
    if(!api.ok(code))return;
    const k=near();
    if(k===target()){
      hero.speed=0;hero.run=false;
      if(passed())api.done();
      else api.say(key,()=>{api.mark(key);plan()});
    }else api.tip(k?places[k][3]:goal())
  }
  function state(){
    const k=near(),[x,y,label]=places[target()];
    return {id,mode:'travel',x:hero.x,y:hero.y,dir:hero.dir,speed:hero.speed,
      near:k===target()?(passed()?'end':'stop'):k,goal:{x,y,label},cam:{z,x:ox,y:oy}}
  }
  camera(0);plan();
  const lights=[[76,284,64],[450,468,22],[355,440,22],[420,430,20],
    [677,173,28],[781,182,25],[704,227,28],[1065,128,22],[942,767,32]];
  const water=[[24,103],[108,89],[40,197],[141,149],[134,274],[22,405],[16,556],
    [72,684],[129,682],[231,694],[255,648],[175,608],[218,647],[383,627],
    [396,579],[117,794],[182,875],[34,830],[139,906],[1506,126],[1575,193],
    [1585,237],[1483,285],[1458,357],[1533,393],[1607,393],[1497,462],
    [1480,500],[1436,580],[1482,622],[1551,633],[1402,678],[1537,709],
    [1507,795],[1459,858],[1584,825],[1586,888],[1651,738],[1651,503]];
  const gardens=[[542,728],[1124,679],[606,367],[521,298],[640,267],[1279,420],
    [920,620],[1180,590],[1080,247],[984,324],[297,722],[686,681],[524,496]];
  function shine(x,y,r,col,a){
    if(a<=0)return;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(.28,col+'89');g.addColorStop(1,col+'00');
    c.globalAlpha=a;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  function star(x,y,r,col){
    r=round(r);x=round(x);y=round(y);
    c.fillStyle=col;c.fillRect(x-r,y,2*r+1,1);c.fillRect(x,y-r,1,2*r+1);
    if(r>4)c.fillRect(x-1,y-1,3,3)
  }
  function atmosphere(t){
    c.save();c.globalCompositeOperation='screen';
    for(const [x,y,r] of lights){
      const q=x===76?.54+.45*sin(2*t):.34+.1*sin(y+5*t)+.06*cos(11*t+x);
      shine(x,y,r,'#ffb744',q);
      if(x===76&&q>.75)star(x,y,48*(q-.73),'#fffdcf')
    }
    if(api.reduced){c.restore();return}
    water.forEach(([x,y],i)=>{
      if(x*z<ox-100||x*z>ox+1060||y*z<oy-100||y*z>oy+640)return;
      for(let k=0;k<5;k++){
        const n=i*17+k*73,u=(t*(.39+.04*(i%4))+n*.117)%1;
        const v=sin(PI*u),sx=round(x+38*cos(n)+u*16),sy=round(y+18*sin(n*7)+u*5);
        const w=round(v*v*(10+4*(k%3)));
        c.globalAlpha=.15+.67*v*v;c.fillStyle=k%2?'#75d4f8':'#94ecff';
        c.fillRect(sx-w,sy,w,1);c.fillRect(sx-(w>>1),sy+2,w>>1,1);
        if(k===1&&u>.39&&u<.61)star(sx,sy,sin((u-.39)*14)*6,'#fffcd9')
      }
    });
    for(const [x,y] of gardens)for(let k=0;k<5;k++){
      const n=x*1.42+k*857,u=(t*(.19+k*.01)+n*.7)%1;
      const px=round(x+u*85+25*sin(n)),py=round(y+cos(n*9)*39+u*17+sin(u*9+n)*5);
      c.globalAlpha=sin(u*PI)**2*.72;
      star(px,py,1+(k%2),'#fff5a8')
    }
    c.restore()
  }
  // Space markers backwards from the destination. Their positions stay
  // fixed as Venn walks, even when he cuts across the bend of a road.
  function route(t){
    if(near()===target())return;
    let dist=0;
    for(let i=trail.length-1;i>0;i--){
      const a=trail[i],b=trail[i-1],dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy);
      for(let u=30-dist;u<d;u+=30){
        const x=a.x+u*dx/d,y=a.y+u*dy/d;
        if(hypot(x-hero.x,y-hero.y)<36)continue;
        const px=round(z*x)-ox,py=round(z*y)-oy;
        if(px<0||px>960||py<0||py>540)continue;
        const beat=api.reduced?0:max(0,sin(4*t+(.013*i+.014*u)))**3;
        const r=z<.8?3:4;
        diamond(c,px,py+1,r+1,'#4e291caa');
        diamond(c,px,py,r,'#763929');
        diamond(c,px,py,r-1,'#ffde92');
        if(r>3)diamond(c,px,py,1,'#fffcdf');
        if(beat>.64)star(px,py,(beat-.64)*17,'#fffac4')
      }
      dist=(dist+d)%30
    }
  }
  let gate;const outline=('M841 853L841 767 855 737 872 747 906 739 942 699 982 736 1013 755 1027 739 1044 767 1044 857 969 857 969 823Q944 778 919 823L919 857Z');
  function arch(actor){
    const {x,y}=actor;
    if(x<805||x>1081||y>859||y<704)return;
    // Each traveler disappears under the lintel on their own step.
    const amount=min(1,clamp((y-704)/41,0,1),clamp((859-y)/14,0,1));
    c.save();c.translate(-ox,-oy);c.scale(z,z);c.clip(gate??=new Path2D(outline));
    c.beginPath();c.rect(x-54,y-104,108,113);c.clip();
    c.globalAlpha=(actor===hero?.34:.56)*amount;c.imageSmoothingEnabled=z<1;
    c.drawImage(plate,0,0,round(plate.width*z)/z,round(plate.height*z)/z);c.restore()
  }
  function cues(t){
    const active=target(),[gx,gy,title]=places[active];
    const ahead=near(),hx=round(hero.x*z)-ox,hy=round(hero.y*z)-oy;
    const u=round(gx*z)-ox,v=round(gy*z)-oy;
    const on=u>24&&u<936&&v>100&&v<521;
    const cream='#fff1d1',gold='#ffd07d',mint='#8cfff0';
    const fade=c.createLinearGradient(0,0,0,100);
    fade.addColorStop(0,'#070820df');fade.addColorStop(.55,'#0a092475');fade.addColorStop(1,'#07081f00');
    box(c,0,0,960,100,fade);
    words(c,24,19,name.toUpperCase(),gold,3);
    const q=passed()?'To '+title:title;
    gem(c,917-RidgeType.width(q,2),26,mint);
    words(c,934,19,q,cream,2,1);
    const startAlpha=clamp((7-hero.time)*1.6,0,1)*clamp((340-hero.distance)/120,0,1);
    if(startAlpha>0&&hy<462){
      c.save();c.globalAlpha=startAlpha;
      const bottom=c.createLinearGradient(0,461,0,540);
      bottom.addColorStop(0,'#0a0d2200');bottom.addColorStop(1,'#05041cf3');
      box(c,0,461,960,79,bottom);
      words(c,480,501,'WASD   Move      Shift   Run      E   Inspect      - / +   Zoom      H   Pause',cream,1,.5);
      c.restore()
    }
    if(ahead===active){
      banner(c,passed()?'Enter '+title:title,hx,hy-round(z*92)-39)
    }else{
      const bounce=api.reduced?0:round(2.8*sin(4*t));
      if(on){
        diamond(c,u,v-22+bounce,11,'#161331');diamond(c,u,v-22+bounce,9,'#ffdf94');
        diamond(c,u,v-22+bounce,7,'#085261');diamond(c,u,v-22+bounce,4,mint);
        diamond(c,u,v-22+bounce,2,'#fbfff3');
        diamond(c,u,v-4,4,'#23122f');diamond(c,u,v-4,2,mint)
      }else{
        const dx=u-hx,dy=v-hy;
        const limit=startAlpha>0&&hy<462?457:511;
        const k=min(1,dx>0?(935-hx)/dx:dx<0?(24-hx)/dx:Infinity,
                      dy>0?(limit-hy)/dy:dy<0?(71-hy)/dy:Infinity);
        c.save();c.translate(round(hx+dx*k),round(hy+dy*k));c.rotate(Math.atan2(dy,dx)-PI/2);
        c.beginPath();c.moveTo(0,11);c.lineTo(-9,-8);c.lineTo(0,-4);c.lineTo(9,-8);
        c.closePath();c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#150d21';c.stroke();
        c.lineWidth=2;c.strokeStyle='#ffe1a5';c.stroke();c.fillStyle='#184561';c.fill();
        c.beginPath();c.moveTo(0,6);c.lineTo(-4,-3);c.lineTo(0,-1);c.lineTo(4,-3);
        c.fillStyle=mint;c.fill();c.restore()
      }
      if(ahead&&hero.idle>.35)banner(c,places[ahead][2],hx,hy-round(z*92)-39)
    }
  }
  function draw(hideUI=false,monsters=null){
    const t=api.reduced?0:hero.time;
    c.save();c.imageSmoothingEnabled=z<1;c.translate(-ox,-oy);
    window.StillTiles?.reveal(plate,ox,oy,z);
    c.drawImage(plate,0,0,round(plate.width*z),round(plate.height*z));
    c.scale(z,z);wind.paint(t,ox,oy,z);atmosphere(t);c.restore();
    if(!hideUI)route(t);
    c.save();monsters?.(hero,ox,oy,z);c.restore();
    party.draw(ox,oy,z,arch);
    if(!hideUI)cues(t)
  }

  function chart(){
    const points=Object.entries(places).map(([id,[x,y,label]])=>({id,x,y,label,used:id===origin||id===middle&&passed()}));
    return {plan:{name,art:'district'},hero,points,focus:target()}
  }
  return {tick,key:keypress,draw,state,goal,chart}
};
