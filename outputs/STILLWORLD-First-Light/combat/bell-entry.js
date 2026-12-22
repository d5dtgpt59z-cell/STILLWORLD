// The Broken Bell. Freeze the last presented field and the incoming
// battle separately. Neither scene advances while the strips separate.
window.BrokenBell=(()=>{
 const origins=new WeakMap();
 const ease=n=>{const u=Math.max(0,Math.min(1,n));return u*u*(3-2*u)};
 function create(api,accent='#f79e35'){
   const {c}=api;
   if(api.reduced)return null;
   const [cx,cy]=origins.get(c)||[480,304];
   function grab(){
     const a=document.createElement('canvas');a.width=960;a.height=540;
     a.getContext('2d').drawImage(c.canvas,0,0);return a
   }
   const field=grab(),extent=Math.hypot(Math.max(cx,960-cx),Math.max(cy,540-cy));
   let battle,age=0;
   function draw(scene,hud){
     if(!battle){scene();hud();battle=grab()}
     c.save();c.resetTransform();c.imageSmoothingEnabled=false;c.drawImage(battle,0,0);
     const ms=age*1000,r=2*Math.round(extent*.54*ease(ms/345));
     const shade='rgba(9,10,31,'+.77*ease(ms/275)+')';
     for(let y=0;y<540;y+=12){
       const i=y/12,dir=i%2?1:-1;
       const delay=78+Math.min(150,Math.abs(y-cy)*.45)+(i*13%7)*7;
       const shift=dir*2*Math.round(480*ease((ms-delay)/304));
       if(Math.abs(shift)>=960)continue;
       c.drawImage(field,0,y,960,12,shift,y,960,12);
       c.fillStyle=shade;c.fillRect(shift,y,960,12);
       if(r)for(let j=y;j<y+12;j+=2){
         const d=r*r-(j-cy)**2;if(d<0)continue;
         const dx=2*Math.round(Math.sqrt(d)/2);
         for(const side of [-1,1]){
           const x=cx+side*dx;if(x<5||x>954)continue;
           c.fillStyle=accent;c.fillRect(shift+x-4,j,10,2);
           c.fillStyle='#fff6bc';c.fillRect(shift+x-1,j,4,2)
         }
       }
       if(shift){
         const edge=shift+(dir===1?0:956);
         c.fillStyle=accent;c.fillRect(edge,y,4,12);
         c.fillStyle='#fff5ce';c.fillRect(edge+(dir===1?0:2),y,2,12)
       }
     }
     c.restore()
   }
   return {draw,get age(){return age},tick(dt){
     if(!age&&dt)api.sound.cue('brokenBell');
     age+=dt;return age>=.58||api.reduced
   }}
 }
 return {create,focus(c,x,y){origins.set(c,[Math.round(x),Math.round(y)])}}
})();
