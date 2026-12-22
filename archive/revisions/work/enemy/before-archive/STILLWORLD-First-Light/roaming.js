// Road wildlife. An encounter belongs to an individual journey and stays
// visible before the decision to engage. The party can just keep walking.
window.Roadlife=function(api,id,seed){
 const {im,c}=api;
 let n=seed>>>0,t=0,near=null;
 const rnd=()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296};
 const names={parasol:'Veilcap',coffin:'Pallbear',ray:'Glass Ray'};
 const species=Object.keys(names);
 for(let i=2;i>0;i--){let j=Math.floor(rnd()*(i+1));[species[i],species[j]]=[species[j],species[i]]}
 const slots=id==='east'?
  [[[510,699],[418,754],[536,694]],[[657,817],[723,817],[770,829]],[[850,686],[903,667],[913,610]]]:
  [[[1138,533],[1058,522],[994,568]],[[824,352],[830,381],[907,339]]];
 let list=slots.map((choices,i)=>{
    const [x,y]=choices[Math.floor(rnd()*choices.length)];
    const kind=species[(i+(id==='east'?0:2))%3];
    return {kind,x,y,offset:rnd()*6.28,label:names[kind],slot:id+'Wild'+i}
 });
 function tick(dt,hero){
    t+=dt;let best=null;
    for(const q of list){
       if(api.flag(q.slot))continue;
       const k=q.offset+(api.reduced?0:t*.86);
       q.px=q.x+Math.sin(k)*9;q.py=q.y+Math.cos(k*.72)*4;
       q.d=Math.hypot(q.px-hero.x,q.py-hero.y);
       if(q.d<112&&(!best||q.d<best.d))best=q;
    }
    if(hero.near==='end'||hero.near==='stop')best=null;
    if(best&&best!==near)api.fx('brass');
    near=best
 }
 function draw(hero,ox,oy,z){
   for(const q of list){
     if(api.flag(q.slot))continue;
     const x=Math.round(q.px*z-ox),y=Math.round(q.py*z-oy);
     if(x<-100||x>1060||y<-20||y>660)continue;
     const hot=q===near,fly=q.kind==='ray',u=api.reduced?0:t;
     const w=Math.round((q.kind==='coffin'?104:89)*z),lift=fly?Math.round(z*(48+Math.sin(3*u)*5)):0;
     c.save();c.translate(x,y);c.fillStyle='#14081f66';c.beginPath();c.ellipse(0,0,w*.29,7*z,0,0,Math.PI*2);c.fill();
     c.imageSmoothingEnabled=z<1;
     c.save();if(hero.x>q.px)c.scale(-1,1);
     const cel=hot?2:Math.floor((u+q.offset)*2)%2;
     c.drawImage(im[q.kind+'Field'],128*cel,0,128,128,-Math.round(w/2),-Math.round(w*(fly?.5:.9375))-lift,w,w);
     c.restore();
     if(hot){
       const v=Math.round(-w-20*z);
       TideUI.diamond(c,0,v,14,'#1a0e1d');TideUI.diamond(c,0,v,12,'#ffc075');TideUI.diamond(c,0,v,10,'#9e2226');
       TideUI.words(c,0,v-7,'!','#fff6d7',1,.5)
     }
     c.restore()
   }
 }
 return {tick,draw,active:()=>near,all:()=>list.filter(q=>!api.flag(q.slot)).map(q=>({x:q.x,y:q.y,kind:q.kind,slot:q.slot}))}
};
