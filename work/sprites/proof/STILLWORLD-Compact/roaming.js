// Short local pursuit. Positions and timers belong to the current visit.
// Retrace the actual chase on losing sight so a return never cuts a corner.
window.FieldPursuit=function(open,speed=110,rx=24,ry=14,arrival=.45){
 const tracks=new Map(),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 let grace=arrival;
 function reset(){tracks.clear();grace=arrival}
 function position(q){
   const s=q&&tracks.get(q.slot);
   if(!s)return q;
   const {x,y}=s;
   return {...q,x,y,...(q.feet?{feet:[x,y],ax:x,ay:y-89}:{})}
 }
 function retreat(){
   grace=2;
   for(const s of tracks.values()){s.returning=true;s.safe=true}
 }
 function clear(a,b){
   const n=Math.ceil(dist(a,b)/3);
   for(let i=1;i<n;i++)if(!open(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;
   return true
 }
 function move(s,to,step){
   const d=dist(s,to),u=Math.min(1,step/(d||1));
   s.x+=(to.x-s.x)*u;s.y+=(to.y-s.y)*u;
   return d<=step
 }
 function step(dt,hero,mobs,blocked=false){
   grace=Math.max(0,grace-dt);
   let hit=null;
   for(const q of mobs){
     if(!q)continue;
     let s=tracks.get(q.slot);
     if(!s){
       const {x,y}=q;
       s={x,y,home:{x,y},path:[],age:0,cool:0};
       tracks.set(q.slot,s)
     }
     const range=Math.min(110,q.range||108),d=dist(s,hero);
     const visible=!blocked&&d<range*1.45&&clear(s,hero);
     if(d>42)s.safe=false;
     s.cool=Math.max(0,s.cool-dt);
     if(!s.returning&&!s.age&&!s.cool&&!grace&&!s.safe&&visible&&d<=range)s.age=.001;
     if(s.age&&!s.returning){
       s.age+=dt;
       if(!visible||s.age>2.15||dist(s,s.home)>=range*1.16)s.returning=true;
       else if(s.age>.36){
         s.path.push({x:s.x,y:s.y});
         const pace=q.kind==='coffin'?.82:q.kind==='ray'?1.12:1;
         move(s,hero,speed*pace*dt)
       }
     }
     if(s.returning){
       if(s.path.length&&move(s,s.path.at(-1),speed*dt))s.path.pop();
       if(!s.path.length){s.returning=false;s.age=0;s.cool=1.4}
     }
     if(!grace&&!s.safe&&visible&&Math.hypot((hero.x-s.x)/rx,(hero.y-s.y)/ry)<=1)hit=position(q)
   }
   return hit
 }
 return {position,step,retreat,reset}
};
window.RoadRoster=function(id,seed){
 let n=seed>>>0;
 const rnd=()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296};
 const names={parasol:'Veilcap',coffin:'Pallbear',ray:'Glass Ray'};
 const species=Object.keys(names);
 for(let i=2;i>0;i--){let j=Math.floor(rnd()*(i+1));[species[i],species[j]]=[species[j],species[i]]}
 const slots=id==='east'?
  [[[510,699],[418,754],[536,694]],[[657,817],[723,817],[770,829]],[[850,686],[903,667],[913,610]]]:
  [[[1138,533],[1058,522],[994,568]],[[824,352],[830,381],[907,339]]];
 return slots.map((choices,i)=>{
    const [x,y]=choices[Math.floor(rnd()*choices.length)];
    const kind=species[(i+(id==='east'?0:2))%3];
    return {kind,x,y,offset:rnd()*6.28,label:names[kind],slot:id+'Wild'+i}
 });
};
window.Roadlife=function(api,id,seed,footing){
 const pack=FieldPursuit((x,y)=>{const p=footing(x,y);return Math.hypot(x-p.x,y-p.y)<.01},62);
 const {im,c}=api,list=RoadRoster(id,seed);
 let t=0,near=null,marker=null;
 function tick(dt,hero){
    t+=dt;let best=null;
    const safe=hero.near==='end'||hero.near==='stop';
    const available=list.filter(q=>!api.flag(q.slot));
    // Some painted spawns sit on the shoulder. Start at the road edge.
    for(const q of available)if(!q.ready){Object.assign(q,footing(q.x,q.y,true));q.ready=true}
    const hit=pack.step(dt,hero,available,safe);
    for(const q of list){
       if(api.flag(q.slot))continue;
       const pos=pack.position(q);
       q.px=pos.x;q.py=pos.y;
       q.d=Math.hypot(q.px-hero.x,q.py-hero.y);
       // Once spotted, the creature can drift through its full idle cycle
       // without dismissing the prompt while the player decides.
       if(q.d<(q===near?133:112)&&(!best||q.d<best.d))best=q;
    }
    if(safe)best=null;else if(hit)best=list.find(q=>q.slot===hit.slot);
    if(best&&best!==near){best.woke=t;api.fx('brass')}
    near=best;return hit?best:null
 }
 function draw(hero,ox,oy,z,clean=false){
   marker=null;
   let subject;
   for(const q of list){
     if(api.flag(q.slot))continue;
     const x=Math.round(q.px*z-ox),y=Math.round(q.py*z-oy);
     if(x<-100||x>1060||y<-20||y>660)continue;
     const hot=q===near,fly=q.kind==='ray',bear=q.kind==='coffin',u=api.reduced?0:t;
     const w=Math.round((bear?104:89)*z),age=api.reduced?1:t-q.woke;
     const p=hot&&age<.38?Math.sin(Math.PI*age/.38):0;
     const lift=fly?Math.round(z*(48+Math.sin(3*u)*5+13*p)):0;
     if(hot)subject={id:q.kind,x,y:y-lift-(fly?0:w*.44),z};
     c.save();c.translate(x,y);c.fillStyle='#14081f66';c.beginPath();c.ellipse(0,0,w*.29,7*z,0,0,Math.PI*2);c.fill();
     c.imageSmoothingEnabled=z<1;
     if(q.flip==null||Math.abs(hero.x-q.px)>7)q.flip=hero.x>q.px;
     c.save();if(q.flip)c.scale(-1,1);
     if(p)c.rotate(p*(bear?.049:fly?.137:-.092));
     const cel=hot?2:Math.floor((u+q.offset)*2)%2;
     c.drawImage(im[q.kind+'Field'],128*cel,0,128,128,-Math.round(w/2),-Math.round(w*(fly?.5:.9375))-lift,w,w);
     if(hot){
       // The local glint follows the eye even when the field sprite turns.
       const [ex,ey]=bear?[36,57]:fly?[24,95]:[54,50];
       const a=Math.round((ex/128-.5)*w),b=Math.round((ey/128-(fly?.5:.9375))*w)-lift;
       const r=Math.round((p*10+2)*z);
       c.fillStyle=fly?'#93f5ff':bear?'#ffcf6a':'#8fffd7';
       c.fillRect(a-r,b,r*2+1,1);c.fillRect(a,b-r,1,2*r+1);
       c.fillStyle='#fff8cc';c.fillRect(a-1,b-1,3,3)
     }
     c.restore();
     if(hot&&!clean){
       const v=-w-(16+p*(fly?22:9))*z;
       // Offset toward the outside of the silhouette when Venn is
       // directly behind it, especially on narrow stretches of road.
       const side=q.flip?-1:1;
       const offset=Math.abs(hero.x-q.px)*z<51?side*(w*.35+10):0;
       marker=[Math.round(x+offset),Math.round(Math.max(106,y+v))]
     }
     c.restore()
   }
   return subject
 }
 function drawAlert(){
   if(!marker)return;
   const [x,y]=marker;
   TideUI.diamond(c,x,y,14,'#1a0e1d');TideUI.diamond(c,x,y,12,'#ffc075');TideUI.diamond(c,x,y,10,'#9e2226');
   TideUI.words(c,x,y-7,'!','#fff6d7',1,.5)
 }
 function approach(scene){
   if(!near||api.reduced)return null;
   let subject;
   // Capture the actual zoom, terrain, party positions and facing, with
   // both the journey markers and the encounter prompt out of frame.
   c.save();c.resetTransform();c.imageSmoothingEnabled=false;
   scene.draw(true,(hero,ox,oy,z)=>{subject=draw(hero,ox,oy,z,true)});
   c.restore();
   return subject?RoadApproach(api,subject):null
 }
 return {retreat:pack.retreat,tick,draw,drawAlert,approach,active:()=>near,all:()=>list.filter(q=>!api.flag(q.slot)).map(q=>({x:q.px,y:q.py,kind:q.kind,slot:q.slot}))}
};
