// The feet follow the edges traced on each illustration. Companions
// retrace distance on the same route, even after a turn or a change in zoom.
window.TrailWalk=function(api,p,site,size){
 const {keys,checkpoint}=api,{abs,min,max,floor,ceil,hypot}=Math,G=TrailGrowth;
 const hero={x:0,y:0,dir:'N',stride:0,distance:0,speed:0,run:false,idle:1,walking:false};
 let path=[],standing=false;
 function rest(){hero.walking=false;hero.speed=0;hero.idle=1;keys.clear()}
 function reset(x,y,dir='N'){
   if(!Number.isFinite(x+y)||!open(x,y))[x,y]=site().spawn;
   Object.assign(hero,{x,y,dir,distance:0,stride:0,run:false});
   rest();path=[{x,y,d:0}];standing=false
 }
 function inside(poly,x,y){
   let yes=false;
   for(let i=0,j=poly.length-1;i<poly.length;j=i++){
     const [u,v]=poly[i],[a,b]=poly[j];
     if((v>y)!==(b>y)&&x<(a-u)*(y-v)/(b-v)+u)yes=!yes
   }
   return yes
 }
 const open=(x,y)=>site().open?site().open(x,y):inside(site().bounds,x,y)&&!(site().holes||[]).some(poly=>inside(poly,x,y));
 function move(dt){
   const dx=+keys.has('KeyD')-keys.has('KeyA'),dy=+keys.has('KeyS')-keys.has('KeyW');
   const run=keys.has('ShiftLeft')||keys.has('ShiftRight'),n=hypot(dx,dy);
   const x=hero.x,y=hero.y;
   if(n){
     const span=dt*(run?250:151)*(site().speed||(site().desk?1.23:1)),steps=ceil(span/2),a=dx*span/(n*steps),b=dy*span/(n*steps);
     for(let i=0;i<steps;i++){
       if(open(hero.x+a,hero.y+b)){hero.x+=a;hero.y+=b}
       else if(dx&&open(hero.x+a,hero.y))hero.x+=a;
       else if(dy&&open(hero.x,hero.y+b))hero.y+=b;
       else if(!dy&&open(hero.x+a,hero.y+abs(a))&&!open(hero.x+a,hero.y-abs(a))){hero.x+=a;hero.y+=abs(a)}
       else if(!dy&&open(hero.x+a,hero.y-abs(a))&&!open(hero.x+a,hero.y+abs(a))){hero.x+=a;hero.y-=abs(a)}
       else break
     }
   }
   const dist=hypot(hero.x-x,hero.y-y);hero.speed=dist/(dt||1);hero.walking=dist>.01;
   if(hero.walking){
     hero.idle=0;hero.dir=abs(hero.x-x)>abs(hero.y-y)?(dx>0?'E':'W'):(dy>0?'S':'N');
     hero.distance+=dist;hero.run=run;
     const last=floor(hero.stride);hero.stride+=dist/TideActors.stepDistance(run)/size();if(floor(hero.stride)>last)api.step();
     const a=path.at(-1);
     if(hero.distance-a.d>2)path.push({x:hero.x,y:hero.y,d:hero.distance});
     while(path.length>2&&path[1].d<hero.distance-max(270,140*size()))path.shift();
     standing=false
   }else{
     hero.idle+=dt;
     if(!standing&&hero.idle>.2){standing=true;checkpoint()}
   }
 }
 function party(){
   const active=G.active(p);
   if(p.companion)active.push(-1);
   return active.map((id,j)=>{
     if(!j)return {...hero,hero:id};
     const d=hero.distance-j*62*size();
     let x,y,dir=hero.dir;
     if(d<=0||path.length===1){
       const a=path[0],side=j===1?-1:j===3?0:1,k=min(1,max(0,-d/43));
       x=a.x+k*side*56*size();y=a.y+k*(a.y>795?-23:30)*(j===3?2.3:1);
       if(!open(x,y)){x=a.x+k*side*29;y=a.y}
       if(site().open&&!open(x,y)){
         // Stay inside a narrow threshold while the party files through.
         x=a.x;
         for(const offset of [36,-36,18,-18])if(open(x,a.y+k*offset)){y=a.y+k*offset;break}
       }
     }else{
       let i=1;while(i<path.length-1&&path[i].d<d)i++;
       const a=path[i-1],b=path[i],u=min(1,(d-a.d)/(b.d-a.d));
       x=a.x+(b.x-a.x)*u;y=a.y+(b.y-a.y)*u;
       dir=abs(b.x-a.x)>abs(b.y-a.y)?(a.x<b.x?'E':'W'):(a.y<b.y?'S':'N')
     }
     return {...hero,x,y,dir,hero:id,stride:hero.stride+j*.44,...(id<0?{animal:p.companion}:{})}
   })
 }
 return {hero,move,party,rest,reset,open}
};
