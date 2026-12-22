// Native room coordinates. A separate depth plane is traced along the rear
// edge of each counter. Hats and working hands sit on the far side, lower
// bodies are masked by the original counter. No NPC is part of a backdrop.
window.IndoorView=(()=>{
  const {round:R,floor,min,max,sin}=Math;
  function keeper(c,im,plan,time){
    const [row,x,y,scale]=plan.desk;
    const w=R(64*scale),h=R(96*scale),left=R(x-w/2),top=R(y-56*scale);
    c.save();c.imageSmoothingEnabled=true;
    if(im.keepers){
       const n=floor(time*8)%32;
       c.drawImage(plan.staff?im[plan.staff]:im.keepers,n*64,row*96,64,96,left,top,w,h)
    }else c.drawImage(im.residents,0,288,64,96,left,top,w,h);
    c.fillStyle='#49253c';c.fillRect(left-5,y,w+10,top+h-y);c.fillStyle='#d7804a';c.fillRect(left-5,y,w+10,8);c.fillStyle='#ffce7e';c.fillRect(left-5,y,w+10,3);
    c.restore()
  }
  function light(c,x,y,r,hue,t){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,hue+'69');g.addColorStop(.4,hue+'28');g.addColorStop(1,hue+'00');
    c.save();c.globalAlpha=.87+.09*sin(t*6)+.04*sin(t*9);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
  }
  function draw(c,im,room,t){
    if(room.desk)keeper(c,im,room,t);
    for(const [x,y,r,k] of room.lights||[])light(c,x,y,r,k,t+x);
    for(let i=0;i<24;i++){
       c.fillStyle=i%3?'#fff8b566':'#ffdea766';
       c.fillRect(R(135+(i*769%1327)+19*sin(i+t*.4)),R((1688+137*i-t*(3+i%5))%831),2,2)
    }
  }
  function camera(room,im,hero,zoom,hidden){
    const pic=window.StillTiles?.frame(im,room.art)??im[room.art],z=max(960/pic.width,540/pic.height,[.65,.79,1.05][zoom]);
    const centered=room.desk&&Math.abs(hero.x-room.desk[1])<200&&hero.y<room.desk[2]+355;
    const px=R(min(pic.width*z-960,max(0,hero.x*z-480)));
    const top=room.desk?(room.desk[2]-48*room.desk[3])*z-47:0;
    const follow=hero.y*z-(centered?(hidden?322:365):(hidden?304:353));
    // Keep the host in frame from the threshold as long as both fit.
    const py=R(min(pic.height*z-540,max(0,room.desk?max(hero.y*z-463,min(top,follow)):follow)));
    return {x:px,y:py,z}
  }
  return {draw,camera}
})();

// Lantern Bay and Cinderwick remain in their own settlements. A room
// handoff stores both the doorway and the position inside it.
window.TownInterior=function(api,id,spawn,onUse){
  const {c,im,keys,ok}=api,room=GrovePlaces[id];
  const {round:R,min,max,hypot,floor,abs,ceil}=Math;
  const {words,gem,box,banner}=TideUI;
  const open=(x,y)=>{
    let yes=false;const poly=room.bounds;
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
       const [u,v]=poly[i],[a,b]=poly[j];
       if((v>y)!==(b>y)&&x<(a-u)*(y-v)/(b-v)+u)yes=!yes
    }
    return yes
  };
  const h={who:'venn',dir:'N',x:room.spawn[0],y:room.spawn[1],distance:0,speed:0,stride:0,time:0,run:false,idle:1};
  if(spawn&&open(spawn.x,spawn.y))Object.assign(h,{x:spawn.x,y:spawn.y,dir:spawn.dir||'N'});
  let stopped=true;
  const points=room.stops.map(([id,x,y,reach,ax,ay,label])=>({id,x,y,reach,ax,ay,label}));
  function nearest(){
    let best=null,limit=1;
    for(const q of points){
      const dist=hypot(h.x-q.x,h.y-q.y)/q.reach;
      if(dist<=limit){best=q;limit=dist}
    }
    return best
  }
  function tick(dt){
    h.time+=dt;
    const dx=+keys.has('KeyD')-keys.has('KeyA'),dy=+keys.has('KeyS')-keys.has('KeyW');
    const n=hypot(dx,dy),x=h.x,y=h.y;h.run=keys.has('ShiftLeft')||keys.has('ShiftRight');
    if(n&&dt){
      const d=(h.run?309:190)*dt,k=ceil(d/1.75);
      const a=dx*d/k/n,b=dy*d/k/n;
      for(let i=0;i<k;i++){
        if(open(h.x+a,h.y+b)){h.x+=a;h.y+=b}
        else if(dx&&open(h.x+a,h.y))h.x+=a;
        else if(dy&&open(h.x,h.y+b))h.y+=b;
        else break
      }
    }
    const dist=hypot(h.x-x,h.y-y);h.speed=dist/(dt||1);
    if(dist>.01){
      h.idle=0;stopped=false;
      h.dir=abs(h.x-x)>abs(h.y-y)?(dx>0?'E':'W'):(dy>0?'S':'N');
      h.distance+=dist;
      const k=floor(h.stride);h.stride+=dist/TideActors.stepDistance(h.run)/room.scale;
      if(floor(h.stride)>k)api.step()
    }else if((h.idle+=dt)>.19&&!stopped){stopped=true;api.checkpoint()}
  }
  function key(k){
    if(!ok(k))return;
    const q=nearest();
    if(!q){api.tip(room.tip);return}
    keys.clear();h.speed=0;h.idle=1;
    h.dir=q.id==='left'?'W':q.id==='right'?'E':q.id==='out'?'S':'N';
    api.checkpoint();onUse(q.id)
  }
  function draw(hidden=false){
    const t=api.reduced?0:h.time;
    const {x,y,z}=IndoorView.camera(room,im,h,api.zoom,hidden);
    c.save();c.translate(-x,-y);c.scale(z,z);c.imageSmoothingEnabled=true;
    const pic=window.StillTiles?.frame(im,room.art)??im[room.art];
    window.StillTiles?.reveal(pic,x,y,z);
    c.imageSmoothingEnabled=false;c.drawImage(LocalSurvey.build(api,id,room,pic.width,pic.height,"interior"),0,0);IndoorView.draw(c,im,room,t);api.passage?.paint?.(h,t,room.scale);
    c.translate(R(h.x),R(h.y));c.scale(room.scale,room.scale);
    TideActors.draw(c,im,{...h,x:0,y:0,reduced:api.reduced});c.restore();
    if(hidden)return;
    const n=nearest();
    for(const q of points){
      if(q===n)continue;
      const u=R(q.ax*z-x),v=R(q.ay*z-y);
      if(!(q.id==='desk'&&room.desk)&&v>40&&v<516)gem(c,u,v,q.id==='desk'?'#86efdb':'#f3c472')
    }
    if(n){
       const px=n.id==='desk'?h.x:n.x;
       const top=n.id==='desk'?468:min(n.y,h.y)*z-y-110*room.scale*z;
       banner(c,n.label,R(px*z-x),R(max(60,top)))
    }else if(h.time<3.5){
       const g=c.createLinearGradient(0,0,0,74);g.addColorStop(0,'#050719e6');g.addColorStop(1,'#05071900');
       box(c,0,0,960,74,g);words(c,28,23,room.name,'#ffdf98',2)
    }
  }
  function state(){return {id,x:h.x,y:h.y,dir:h.dir,near:nearest()?.id||null,points,cam:IndoorView.camera(room,im,h,api.zoom,false)}}
  return {key,tick,draw,state}
};
