// The path is a union of walkable strips of variable width. Walking is
// free within each strip. At the shoulder, project onto the nearest edge
// so that holding a cardinal key will also climb a gently curved stair.
window.FieldWalk=function(api,p,map,save){
 const {hypot,min,max,abs,floor,ceil}=Math;
 const edges=[],nodes=map.nodes;
 const point=q=>typeof q==='string'?nodes[q]:q;
 for(const [w,...chain] of map.paths)for(let i=1;i<chain.length;i++){
   const [ax,ay]=point(chain[i-1]),[bx,by]=point(chain[i]);
   const dx=bx-ax,dy=by-ay,len=hypot(dx,dy);
   if(len)edges.push({ax,ay,bx,by,dx:dx/len,dy:dy/len,len,r:w/2})
 }
 const hero={x:0,y:0,dir:'N',stride:0,distance:0,speed:0,walking:false,idle:0,run:false};
 let trail=[],moved=false;
 function reset(x,y,dir='N',below=false){
   Object.assign(hero,{x,y,dir,distance:0,stride:0,speed:0,walking:false,idle:0,under:!!below});
   trail=[{x,y,d:0,dir,under:!!below}];moved=false;api.keys.clear()
 }
 function rest(){hero.speed=0;hero.walking=false;api.keys.clear()}
 function footstep(ux,uy){
   const {x,y}=hero,tx=x+ux,ty=y+uy;
   let sx=x,sy=y,best=.001;
   for(const e of edges){
     // On the two-level bridge the same projected pixels belong to two
     // different floors. Only the trail from the south goes below.
     if(map===FieldAtlas[2]&&x>525&&x<820&&y<632){
       const high=e.ay<500&&e.by<500;
       if(hero.under&&high||!hero.under&&!high)continue
     }
     const t=min(e.len,max(0,(tx-e.ax)*e.dx+(ty-e.ay)*e.dy));
     const px=e.ax+t*e.dx,py=e.ay+t*e.dy,rx=tx-px,ry=ty-py,d=hypot(rx,ry);
     if(d>e.r+3)continue;
     if(d<=e.r){sx=tx;sy=ty;break}
     const u=px+rx*e.r/d,v=py+ry*e.r/d;
     const benefit=ux*(u-x)+uy*(v-y);
     if(benefit>best&&hypot(u-x,v-y)<=hypot(ux,uy)+.01){sx=u;sy=v;best=benefit}
   }
   if(map===FieldAtlas[2]){
     if(y>=632&&sy<632&&sx>625&&sx<797)hero.under=true;
     if(sy>=632)hero.under=false
   }
   hero.x=sx;hero.y=sy
 }
 function move(dt){
   const k=api.keys,a=hero,x=a.x,y=a.y;
   const u=+k.has('KeyD')-k.has('KeyA'),v=+k.has('KeyS')-k.has('KeyW');
   a.run=k.has('ShiftLeft')||k.has('ShiftRight');
   if(u||v){
     const span=(a.run?245:144)*dt,steps=ceil(span/1.6),speed=span/(steps*hypot(u,v));
     for(let j=0;j<steps;j++)footstep(u*speed,v*speed)
   }
   const d=hypot(a.x-x,a.y-y);a.speed=d/(dt||1);a.walking=d>.026;
   if(a.walking){
     moved=true;a.idle=0;a.dir=abs(a.x-x)>abs(a.y-y)?a.x>x?'E':'W':a.y>y?'S':'N';
     const last=floor(a.stride);a.stride+=d/(a.run?22:17);
     if(floor(a.stride)!==last)api.step();
     a.distance+=d;
     if(a.distance-trail.at(-1).d>=1.2)trail.push({x:a.x,y:a.y,d:a.distance,dir:a.dir,under:a.under});
     while(trail.length>2&&trail[1].d<a.distance-212)trail.shift()
   }else{
     a.idle+=dt;
     if(moved&&a.idle>.19){moved=false;save()}
   }
 }
 function party(){
   const active=TrailGrowth.active(p);if(p.companion)active.push(-1);
   return active.map((id,i)=>{
     const d=hero.distance-37*i;
     let a=hero;
     if(i){
       let j=0;while(j<trail.length-1&&trail[j+1].d<=d)j++;
       a=trail[j];
       if(d<0){
         // At a doorway let followers file in from the same approach.
         const t=min(1,-d/35),b=map.nodes.start,h=map.nodes.exit;
         const nearStart=hypot(b[0]-a.x,b[1]-a.y)<65,nearEnd=hypot(h[0]-a.x,h[1]-a.y)<65;
         const across=[0,-25,25,0][i],behind=i===3?53:nearStart?23:18;
         const sign=nearEnd&&a.y>100?-1:1;
         a={...a,x:a.x+t*across,y:min(1014,a.y+t*sign*behind)}
       }
     }
     return {...hero,...a,hero:id,animal:id<0?p.companion:null,stride:hero.stride+i*.49}
   })
 }
 function open(x,y){
   return edges.some(e=>{
     if(map===FieldAtlas[2]&&x>525&&x<820&&y<632&&(e.ay>=500||e.by>=500))return false;
     const t=min(e.len,max(0,(x-e.ax)*e.dx+(y-e.ay)*e.dy));
     return hypot(x-e.ax-t*e.dx,y-e.ay-t*e.dy)<=e.r
   })
 }
 return {hero,move,reset,rest,party,open}
};

