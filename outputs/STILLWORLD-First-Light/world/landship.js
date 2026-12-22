// Redpost's walking branch. The roof and cabin are painted once per view.
// Pistons, passenger, chimney, pennant and lights run on separate clocks.
window.Landship=function(c,im){
 'use strict';
 const {floor,round:R,max,min,sin,cos,sqrt,hypot,PI}=Math,tau=PI*2;
 const ink='#160f25',night='#27213a',iron='#49415b',slate='#82768a',steel='#cbc3bd',
       tar='#3c1d2e',oak='#622b30',rust='#963f27',copper='#cf6432',brass='#ec993e',
       gilt='#ffcc60',cream='#ffe69c',ivory='#fff7cb',pine='#102d3c',lake='#15505a',
       teal='#167675',green='#2da28d',foam='#76dbaf',wine='#73172e',red='#d73232',rose='#ff7950';
 function sheet(){
   const el=document.createElement('canvas');el.width=112;el.height=96;
   const ctx=el.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.translate(56,87);return ctx
 }
 const frame=sheet(),views={};let p=frame;
 function box(k,x,y,w=1,h=1){
   p.fillStyle=k;p.fillRect(R(x),R(y),w,h)
 }
 function oval(k,x,y,w,h=w){
   w=R(w);h=R(h);
   for(let j=-h;j<=h;j++){
     const r=floor((w+.45)*sqrt(1-(j/(h+.4))**2));
     box(k,x-r,y+j,2*r+1)
   }
 }
 function line(k,width,...path){
   const r=width>>1;
   for(let i=2;i<path.length;i+=2){
     const x=path[i-2],y=path[i-1],dx=path[i]-x,dy=path[i+1]-y,n=max(1,Math.ceil(max(Math.abs(dx),Math.abs(dy))));
     for(let j=0;j<=n;j++)box(k,x+dx*j/n-r,y+dy*j/n-r,width,width)
   }
 }
 function pair(fn){for(const s of [-1,1]){p.save();p.scale(s,1);fn(s);p.restore()}}
 function joint(x,y,r,far=false){
   oval(ink,x,y,r);oval(far?oak:rust,x,y,r-1);
   line(far?copper:gilt,1,x-r+1,y,x-r+2,y-r+2,x,y-r+1,x+r-2,y-r+2);
   if(r>=4){oval(ink,x,y,r-2);oval(far?iron:brass,x,y,r-3)}
   box(far?slate:ivory,x-1,y-1,2);box(far?iron:copper,x,y)
 }
 function rail(x,y,w){
   box(ink,x,y,w,4);box(copper,x+1,y+1,w-2,2);
   box(gilt,x+1,y+1,w-3);box(cream,x+2,y+1,4);
   for(let j=3;j<w-1;j+=5)box(oak,x+j,y+2)
 }
 function pipe(...a){
   line(ink,5,...a);line(rust,3,...a);
   line(brass,2,...a);line(cream,1,...a.map((v,i)=>v-1))
 }
 function ladder(x,y,h){
   box(ink,x-1,y-1,8,h+2);box(tar,x+1,y,4,h);
   for(let j=y+2;j<y+h;j+=3){
     box(iron,x+1,j+1,4);box(steel,x+1,j,4)
   }
   for(const u of [x,x+5]){
     box(copper,u,y,1,h);box(gilt,u,y,1,h-1);
     for(const j of [y,y+(h>>1),y+h-1]){box(oak,u-1,j,3);box(cream,u,j)}
   }
 }
 function letter(x,y){
   // Winged service seal and the square of red wax.
   for(let j=0;j<3;j++){
     const w=5-j;box(ink,x-4-w,y-3+j*2,w,2);box(ink,x+5,y-3+j*2,w,2);
     box(gilt,x-4-w,y-3+j*2,w);box(gilt,x+5,y-3+j*2,w)
   }
   box(ink,x-6,y-4,13,9);box(brass,x-5,y-3,11,7);box(ivory,x-5,y-3,11,6);
   line(copper,1,x-5,y-3,x,y,x+5,y-3);line(brass,1,x-4,y+2,x-2,y,x+1,y,x+4,y+2);
   oval(wine,x,y,1);box(red,x,y-1,2,2);box(rose,x,y-1)
 }
 function glass(x,y,r){
   oval(ink,x,y,r+2);oval(copper,x,y,r+1);
   line(gilt,1,x-r-1,y,x-r,y-2,x-2,y-r,x,y-r-1,x+2,y-r,x+r,y-2);
   oval(tar,x,y,r);oval(brass,x,y,r-1);oval(cream,x,y,r-2);
   box(ivory,x-1,y-r+2,2);box(oak,x-r+1,y,2*r-1);box(rust,x,y-r+1,1,2*r-1);
   box(cream,x+r+1,y);box(cream,x-r-1,y)
 }
 function shingles(x,y,w){
   // Each course overhangs the one above. Lit upper edges are offset
   // by half a shingle on alternate courses.
   for(let i=0;i<4;i++){
     const a=x+5-i*2,b=x+w-6+i*2,v=y+i*3;
     box(ink,a-1,v-1,b-a+3,5);box(lake,a,v,b-a+1,3);
     for(let u=a;u<b;u+=5){
       const lit=u<x+w*.7,shade=((u+v)%7+7)%7;
       const n=min(4,b-u);
       box(lit?teal:lake,u,v,n,2);
       box(lit?shade<3?foam:green:teal,u,v,n);
       box(lit?green:teal,u,v+1,1);
       box(shade===2?teal:pine,u,v+2,n)
     }
     box(green,a,v,1,2);box(pine,b,v,1,3);
   }
   line(ink,3,x+5,y-1,x-2,y+10);line(gilt,1,x+5,y-1,x-2,y+10);
   line(ink,3,x+w-6,y-1,x+w+1,y+10);line(copper,1,x+w-6,y-1,x+w+1,y+10);
   rail(x-2,y+10,w+4);rail(x+3,y-3,w-6);
   for(const u of [x+3,x+w-4]){oval(ink,u,y-4,2);box(brass,u-1,y-5,3,3);box(ivory,u-1,y-5,2)}
 }
 function stack(x,y){
   box(ink,x-4,y,9,17);
   box(oak,x-3,y,7,16);box(copper,x-2,y+1,4,15);
   box(brass,x-2,y+1,2,14);box(cream,x-2,y+2,1,11);
   for(const j of [5,11]){
     box(ink,x-4,y+j,9,3);box(iron,x-3,y+j+1,7);box(steel,x-2,y+j+1,3)
   }
   rail(x-6,y,13);oval(ink,x,y,5,1);box(red,x-3,y,6);box(gilt,x-1,y,3)
 }
 function tank(x,y){
   oval(ink,x,y,6,11);box(ink,x-6,y-6,13,13);
   oval(rust,x,y,5,10);box(rust,x-5,y-6,11,13);
   box(copper,x-4,y-7,6,15);box(brass,x-3,y-8,2,17);box(gilt,x-3,y-6,1,12);
   for(const j of [-7,3])rail(x-6,y+j,13);
   joint(x,y,3)
 }
 function hull(half){
   for(const [dy,cut] of [[-24,0],[-21,2],[-18,5],[-15,10]]){
     const w=half-cut;
     box(ink,-w,dy,w*2+1,5);box(tar,-w+1,dy+1,w*2-1,3);
     box(rust,-w+1,dy+1,w*2-2);
     for(let x=-w+3;x<w;x+=5){
       box(iron,x,dy+1,3,2);box(slate,x,dy+1,2);box(copper,x+1,dy+2)
     }
   }
   rail(-half-1,-25,2*half+3);
   for(let u=-half+2;u<half;u+=6){
     box(tar,u,-22,4,4);box(brass,u,-22,3,3);box(copper,u+1,-21,2,2);box(ivory,u,-22)
   }
   box(ink,-6,-14,13,4);box(rust,-5,-13,11);box(brass,-3,-13,6)
 }
 function carriage(){
   // Boiler and returning steam pipe at the stern.
   pipe(-22,-20,-31,-28,-31,-39,-27,-43,-23,-43);
   stack(-25,-58);tank(-24,-34);pipe(-28,-34,-27,-28,-19,-26,-15,-25);
   // Timber sorting room between the two brass corner posts.
   box(ink,-20,-45,41,23);box(oak,-19,-43,39,19);
   for(let j=0;j<6;j++){
     box(j%2?rust:copper,-18,-42+j*3,36,2);
     box(brass,-17,-42+j*3,16)
   }
   for(const u of [-19,-6,6,17]){
     box(ink,u,-42,3,19);box(brass,u+1,-41,1,17)
   }
   // Bow window and the platform below the driver's seat.
   oval(ink,21,-34,8,11);oval(rust,21,-34,7,10);
   box(ink,16,-42,12,15);box(lake,17,-41,10,13);
   box(teal,18,-40,8,11);box(foam,18,-40,7);box(green,18,-39,2,4);
   rail(15,-30,15);
   for(let i=0;i<4;i++){
     box(ink,15+i,-46+i,10,2);box(i<2?green:teal,15+i,-46+i,9)
   }
   rail(15,-44,14);box(gilt,27,-40,1,10);
   glass(-11,-34,4);glass(10,-34,4);
   box(ink,-5,-38,11,15);box(wine,-4,-37,9,14);
   box(red,-3,-36,6,12);box(ink,-3,-29,7,2);box(gilt,-3,-30,7);
   shingles(-17,-53,33);
   // The post sign hangs from the raised central dormer.
   oval(ink,-1,-41,8,8);oval(brass,-1,-41,7,7);
   oval(pine,-1,-41,6,6);letter(-1,-41);
   line(gilt,1,-7,-45,-1,-49,5,-45);
   ladder(-21,-40,16);
   hull(28);joint(-1,-23,3);
   for(let j=0;j<4;j++)box(gilt,17+3*j,-27,2);
   box(ink,28,-33,4,9);box(brass,29,-32,2,7);
   line(ink,3,30,-25,33,-26,33,-29);box(gilt,33,-28,1,3);
   lamp(31,-31)
 }
 function lamp(x,y){
   box(ink,x-2,y-3,5,7);box(brass,x-2,y-2,5,5);
   box(cream,x-1,y-2,3,4);box(ivory,x-1,y-2,1,3);box(copper,x-1,y+2,3);
   box(ink,x,y-5,1,2);box(brass,x-1,y-4,3)
 }
 function endcap(rear){
   stack(rear?-12:12,-58);
   pair(()=>{
     pipe(13,-23,20,-27,20,-37,16,-41);
     tank(14,-33);
   });
   box(ink,-15,-43,31,22);box(rust,-14,-42,29,19);
   pair(()=>{box(copper,7,-42,5,18);box(gilt,12,-42,1,18);glass(13,-34,3)});
   shingles(-15,-53,31);
   if(rear){
     oval(ink,0,-34,9,9);box(ink,-9,-34,19,11);
     oval(brass,0,-34,8,8);box(brass,-8,-34,17,11);
     oval(pine,0,-34,7,7);box(pine,-7,-34,15,11);
     for(let j=-5;j<=5;j+=2)box(teal,j,-37,1,14);
     box(gilt,4,-30,2,2);letter(0,-36);
     rail(-10,-27,21);
   }else{
     // Forward observation bubble, brass rim and intake louvers.
     oval(ink,0,-37,10,11);oval(brass,0,-37,9,10);
     oval(ink,0,-37,8,9);oval(lake,0,-37,7,8);
     line(foam,1,-6,-37,-5,-41,-3,-43,2,-43);
     line(teal,2,4,-42,6,-40,6,-36);
     box(ink,-8,-33,17,10);box(oak,-7,-32,15,8);
     for(let y=-31;y<=-25;y+=2)box(copper,-6,y,13);
     letter(0,-27)
   }
   hull(20);
   if(rear){
     ladder(-3,-26,13);joint(-12,-22,3);joint(12,-22,3)
   }else{
     joint(0,-22,4);pair(()=>{box(ink,6,-22,8,3);box(gilt,7,-21,6)})
   }
   pair(()=>lamp(20,-30))
 }
 // In flight SurveySkiff supplies the spread vanes. On foot they fold
 // on the two brass sockets, red tips up and the propellers locked.
 function stow(side,port){
   // Project the same pair of folded panels against the side and end
   // elevations. Paint their edges on the native pixel grid.
   const xy=(u,v)=>side?[-9-R(.87*v+.35*u),-24-R(.61*v-.57*u)]:
                          [23+R(.39*v+.84*u),-24-v];
   function plate(col,...pts){
     const a=[];
     for(let i=0;i<pts.length;i+=2)a.push(xy(pts[i],pts[i+1]));
     for(let y=min(...a.map(q=>q[1]));y<=max(...a.map(q=>q[1]));y++){
       const cuts=[];
       for(let j=0;j<a.length;j++){
         const [x,v]=a[j],[u,w]=a[(j+1)%a.length];
         if((y>=v)!==(y>=w))cuts.push(R(x+(u-x)*(y-v)/(w-v)))
       }
       cuts.sort((a,b)=>a-b);
       for(let j=0;j<cuts.length;j+=2)box(col,cuts[j],y,cuts[j+1]-cuts[j]+1)
     }
     line(ink,1,...a.flat(),...a[0])
   }
   const seam=(k,w,a,b,u,v)=>line(k,w,...xy(a,b),...xy(u,v));
   // Ivory silk and teal underwing, matching the open flight rig.
   plate('#187881',0,0,6,27,14,31,14,20,11,9,5,0);
   seam('#73d8c9',1,12,29,9,8);seam(brass,1,13,22,9,16);
   plate('#fff3bd',-3,0,-4,21,-2,41,5,37,8,28,7,12,3,0);
   seam('#e69444',2,-2,4,-1,38);seam('#ffda80',1,-3,14,-2,37);
   seam(copper,1,5,14,6,31);seam('#ffda80',1,4,16,5,31);
   seam(ink,1,-2,26,6,23);seam(brass,1,-2,27,6,24);
   plate('#de4240',-2,41,5,37,6,32,-2,35);
   seam(rose,1,-1,39,4,37);
   oval(ink,...xy(0,39),2);oval(port?'#ff8c59':'#73d8c9',...xy(0,39),1);
   seam(ink,1,3,2,9,16);seam(ink,1,9,16,6,32);
   seam(ink,5,0,0,2,14);seam(brass,3,0,0,2,14);seam(cream,1,0,0,2,14);
   const [x,y]=xy(5,16);
   line(ink,3,x-4,y-6,x,y,x+5,y-3);
   line(gilt,1,x-4,y-6,x,y,x+5,y-3);
   line(ink,3,x,y,x-1,y+6);line(brass,1,x,y,x-1,y+6);
   joint(x,y,4);joint(...xy(0,0),4)
 }
 for(const dir of ['S','N','E']){
   p=sheet();if(dir==='E')carriage();else endcap(dir==='N');
   views[dir]=p.canvas;
   p=sheet();p.drawImage(views[dir],-56,-87);
   if(dir==='E')stow(true,false);
   else pair(s=>stow(false,dir==='N'?s<0:s>0));
   views[dir+'Fold']=p.canvas
 }
 p=frame;
 function glow(x,y,r,k){
   const g=p.createRadialGradient(x+.5,y+.5,.5,x+.5,y+.5,r);
   g.addColorStop(0,'rgba(255,245,176,'+k+')');g.addColorStop(.4,'rgba(255,171,55,'+k*.45+')');
   g.addColorStop(1,'rgba(255,126,30,0)');
   p.save();p.globalCompositeOperation='screen';box(g,x-r,y-r,2*r+1,2*r+1);p.restore()
 }
 function mast(x,y,t,m){
   line(ink,3,x,y-1,x,-52);line(brass,1,x,y,x,-52);
   line(ink,1,x,y+6,x-8,-55);line(gilt,1,x,y+5,x-8,-56);
   const wave=t*(5+m*4);
   for(let i=1;i<=17;i++){
     const z=wave-i*.41;
     const v=y+R((i/9)*sin(z)+i*(1-m)*.19);
     const d=i>11?R((i-11)*.53):0;
     const u=x-i;
     box(ink,u,v-1,1,9);
     box(cos(z)<-.35?wine:red,u,v,1,7);
     box(cos(z)<-.35?red:rose,u,v,1,2);
     box(wine,u,v+6);
     if(i<4)box(gilt,u,v,1,7);
     if(i===2)box(cream,u,v+1,1,5);
     if(d){p.clearRect(u,v+4-d,1,2*d-1);box(ink,u,v+3-d);box(ink,u,v+3+d)}
   }
   oval(ink,x,y-2,2);oval(brass,x,y-2,1);box(cream,x-1,y-3,2)
 }
 function steam(x,y,t,m,profile){
   // A puff starts hot and compact, then drifts aft as it loses its edge.
   p.save();
   for(let i=0;i<5;i++){
     const a=(t*.68+i*.2)%1,r=1+R(a*4);
     const u=R(x-a*(profile?7+m*14:5)+sin(i*4+3*t)*a*2);
     const v=R(y-2-a*20+sin(i+t)*a);
     p.globalAlpha=.84*(1-a);
     oval('#88859e',u,v,r,r-1);oval('#bfb4ac',u-1,v-1,r,r-1);
     oval('#ded7c1',u+1,v-r+1,r-1);oval(cream,u,v-r,r-1,r-1);
     if(r>2){oval('#dfd9c5',u-r,v-1,r-2);box(ivory,u+r,v-r,2)}
   }
   p.restore()
 }
 function pilot(side,who,t){
   const pip=who==='pip',atlas=pip?im.pipField:im.vennField;
   if(!atlas)return;
   const y=side?-40:-43,x=side?18:-5;
   const top=pip?36:9,sy=(side?(pip?3:15)*96:0)+top;
   const r=side?8:10,h=side?10:11;
   p.drawImage(atlas,32,sy,32,pip?32:40,x,y,r,h);
   box(gilt,x-1,y+h,r+2);box(ink,x-1,y+h+1,r+2);
   if(side)box('#83eabc',x+8,y+1,1,6);
   else{box(foam,-6,y+3,1,4);box(foam,5,y+4,1,2)}
 }
 // Cosine swing and a linear stance keep a foot planted while the hull
 // advances. Each tripod waits for its partner before leaving the ground.
 function gait(tripod,m,phase){
   const a=(phase+.5*tripod)%1,q=.53,u=max(0,(a-q)/(1-q));
   const d=a<q?1-2*a/q:-cos(PI*u);
   return [d*(3.5+3.2*m)*min(1,3*m),sin(PI*u)*(4+3*m)*min(1,3*m)]
 }
 function strut(x,y,u,v,far=false){
   const a=R(x+(u-x)*.49),b=R(y+(v-y)*.49);
   line(ink,5,x,y,u,v);
   line(far?iron:slate,3,x,y,u,v);
   line(far?slate:ivory,1,x-1,y-1,u-1,v-1);
   line(ink,7,x,y,a,b);line(far?tar:rust,5,x,y,a,b);
   line(far?oak:copper,3,x,y,a,b);
   line(far?rust:gilt,2,x-1,y-1,a-1,b-1);
   line(far?copper:cream,1,x-1,y-2,a-1,b-2);
   box(ink,a-2,b-1,5,2);box(far?iron:brass,a-1,b-1,3)
 }
 function leg(x,y,u,v,sign,far){
   // Two pinned links and a telescoping shin. Solve the knee outwards
   // from the hip and ankle. Only the piston rod changes length.
   const dx=u-x,dy=v-y,d=max(.1,hypot(dx,dy)),l=11;
   const shin=min(19,max(13,d-l+1));
   const along=(l*l-shin*shin+d*d)/(2*d);
   const offset=sqrt(max(0,l*l-along*along))*sign;
   const a=R(x+(dx*along+dy*offset)/d),b=R(y+(dy*along-dx*offset)/d);
   if(v>=-4)box('#150e2a6b',u-5,v+2,11,2);
   strut(a,b,u,v,far);
   line(ink,7,x,y,a,b);line(far?iron:oak,5,x,y,a,b);
   line(far?slate:copper,3,x,y-1,a,b-1);
   line(far?iron:gilt,1,x,y-2,a,b-2);
   joint(x,y,4,far);joint(a,b,3,far);joint(u,v,3,far);
   // Splayed brass toe and broad rubber sole.
   const left=u-(sign<0?5:3);
   box(ink,left,v+1,9,3);box(far?oak:rust,left+1,v+1,7,2);
   box(far?copper:gilt,left+2,v+1,5);box(far?rust:brass,left+(sign<0?1:6),v+2,2);
   box(ink,u,v+2)
 }
 let tick,phase=0;
 return function(x,y,t,dir,speed=0,who='venn',aloft=false,winged=false){
   const m=min(1,max(0,speed)),side=dir==='W'||dir==='E',rear=dir==='N';
   const dt=tick===undefined?0:min(.1,max(0,t-tick));tick=t;
   phase=m?(phase+dt*(.96+m*.9))%1:0;
   const pulse=sin(t*2.31),roll=sin(tau*phase);
   const bounce=m?R(-1.4*cos(tau*phase*2)):R(.57*pulse);
   const tilt=R(m*roll),chimney=side?-25:rear?-12:12;
   p.clearRect(-56,-87,112,96);
   p.save();
   // Three joints face the camera in profile. At either end the three
   // left and right pairs fan out behind the observation platform.
   function tripod(i,far){
     if(aloft){
       // Piston feet fold in pairs beneath the original postal carriage.
       const sign=far?-1:1;
       leg(sign*(12+i),bounce-18+2*i,sign*(17+i*2),-13+3*i,sign,i<1);
       return
     }
     const [d,h]=gait((i+1+(far?1:0))%2,m,phase);
     if(side){
       const foot=i*31+(far?-5:1),sign=i||(far?1:-1);
       leg(i*16+(far?-3:0),bounce+(far?-16:-18),R(foot+d),(far?-7:-3)-R(h),sign,far)
     }else{
       const sign=far?-1:1,z=rear?-1:1;
       leg(sign*(12+i),bounce-18+2*i,sign*R(24-4*i+h*.36),-7+4*i+R(z*d*.35-h),sign,i<1)
     }
   }
   if(side)for(let i=-1;i<=1;i++)tripod(i,true);
   else for(let i=-1;i<1;i++){tripod(i,false);tripod(i,true)}
   p.save();p.translate(side?0:tilt,bounce);
   steam(chimney,-58,t,m,side);mast(side?5:0,-69,t,m);
   p.drawImage(views[(side?'E':dir)+(winged&&!aloft?'Fold':'')],-56,-87);
   if(!rear)pilot(side,who,t);
   const light=.52+.12*sin(4*t)+.06*sin(7*t);
   if(side){
     for(const u of [-11,10])glow(u,-34,8,light);
     glow(31,-31,8,light+.25)
   }else{
     for(const s of [-1,1]){glow(13*s,-34,6,light);glow(s*20,-30,8,light+.26)}
   }
   p.restore();
   if(side)for(let i=-1;i<=1;i++)tripod(i,false);
   else{tripod(1,false);tripod(1,true)}
   p.restore();
   c.save();c.translate(R(x),R(y));c.imageSmoothingEnabled=false;
   if(!aloft){c.fillStyle='rgba(20,9,31,.42)';c.beginPath();c.ellipse(0,-7,side?71:56,13,0,0,tau);c.fill()}
   if(dir==='W')c.scale(-1,1);
   c.drawImage(frame.canvas,-112,-174,224,192);c.restore()
 }
};
