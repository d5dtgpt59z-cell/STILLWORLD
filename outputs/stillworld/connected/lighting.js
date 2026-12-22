// Each rotoscoped light lives in its painting's original pixel coordinates.
// Keep the artwork in the DOM. These transparent canvases carry the moving light only.
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const still = () => document.documentElement.classList.contains('quiet');
  const mobile = matchMedia('(max-width:700px)');
  const actors = [];
  let visible = true, running = 0, last = 0, time = 0;
  const clip = x => Math.min(1,Math.max(0,x));
  const noise = n => {const v=Math.sin(n*97.713+55.28)*43758.545;return v-Math.floor(v);};
  const breath = (a,t) => .74+.18*Math.sin(t*3+a)+.045*Math.sin(t*17+a);
  function bloom(c,x,y,r,color,amount) {
    if (amount<.002) return;
    const gradient=c.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,'rgba('+color+','+clip(amount)+')');
    gradient.addColorStop(.32,'rgba('+color+','+clip(amount*.46)+')');
    gradient.addColorStop(1,'rgba('+color+',0)');
    c.fillStyle=gradient;
    c.fillRect(x-r,y-r,r*2,r*2);
  }
  function glint(c,x,y,r,a) {
    bloom(c,x,y,r*5,'255,109,14',a*.75);
    bloom(c,x,y,r*1.9,'255,196,66',a);
    bloom(c,x,y,r,'255,251,221',a);
    c.fillStyle='rgba(255,244,197,'+clip(a)+')';
    c.fillRect(x-r*.3,y-r*.3,r*.6,r*.6);
  }
  function layer(el,w,h,draw,optional=false) {
    const canvas=el.tagName==='CANVAS'?el:document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');
    if(canvas!==el){el.append(canvas);canvas.style.mixBlendMode='screen';}
    const ctx=canvas.getContext('2d');
    if (!ctx) return;
    const actor={el,canvas,ctx,w,h,draw,optional,active:false};
    actors.push(actor);
    function size() {
      const scale=Math.min(2,devicePixelRatio||1);
      canvas.width=Math.min(w*2,Math.ceil(canvas.clientWidth*scale));
      canvas.height=Math.min(h*2,Math.ceil(canvas.clientHeight*scale));
      ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
      actor.draw(ctx,time,still());
      wake();
    }
    new ResizeObserver(size).observe(canvas);
    size();
    new IntersectionObserver(([entry])=>{actor.active=entry.isIntersecting;wake();},{rootMargin:'80px'}).observe(el);
  }
  function wake() {
    if (!running && visible && !document.hidden && !still()) running=requestAnimationFrame(frame);
  }
  function frame(now) {
    running=0;
    if (!visible || document.hidden || still()) return;
    const dt=now-last;
    if (!actors.some(a=>a.active)) return;
    if (dt>=32) {
      last=now;time+=Math.min(.075,dt/1000);
      for (const a of actors) {
        if (!a.active) continue;
        a.ctx.clearRect(0,0,a.w,a.h);
        a.draw(a.ctx,time,false);
      }
    }
    wake();
  }
  document.addEventListener('visibilitychange',wake);
  new MutationObserver(()=>{visible=!$('dialog[open]');wake();})
    .observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  document.addEventListener('motionchange',()=>{
    for(const a of actors){a.ctx.clearRect(0,0,a.w,a.h);a.draw(a.ctx,time,still());}
    wake();
  });

  // Light refracts in the lake and on the river below Bell Bridge.
  function reflection(c,t,x,y,w,h,warm) {
    for (let i=0;i<90;i++) {
      const f=noise(i+75), dx=noise(i+197);
      const shine=Math.pow(Math.max(0,Math.sin(t*(1.5+f)+i)),6);
      if (shine<.03) continue;
      const length=(.003+.033*noise(132+i))*w;
      c.fillStyle='rgba('+(warm?'255,174,93,':'215,247,255,')+shine*.62+')';
      c.fillRect(x+w*dx+4*Math.sin(i+t),y+f*h,length,1.5+f);
    }
  }
  function falls(c,seconds,x,y,width,height) {
    for (let i=0;i<width*1.25;i++){
      const pos=(noise(i)+seconds*(.54+.34*noise(i+100)))%1;
      const dy=.35*pos+.65*pos*pos;
      const opacity=(.2+.53*noise(i+300))*Math.sin(Math.PI*pos);
      c.fillStyle='rgba(208,246,255,'+opacity+')';
      c.fillRect(x+noise(i+60)*width-Math.sin(dy*5)*2,y+height*dy,1+noise(i+25),height*(.035+.16*dy));
    }
  }
  let chimed=false,coastTime=0,previous=0;
  layer($('.coast'),1510,1041,(c,t,quiet)=>{
    if (quiet) return;
    coastTime+=Math.min(.075,t-previous);
    previous=t;
    const phase=coastTime%12.4, strike=phase-3.1;
    if(!chimed && strike>=0){
      document.dispatchEvent(new Event('chime'));chimed=true;
    }
    // The water hangs for four seconds. Only the pumps below town keep moving.
    const water=phase-Math.min(Math.max(0,strike),4.2)+Math.floor(coastTime/12.4)*8.2;
    reflection(c,water,738,196,252,91,false);
    falls(c,water,817,379,33,80);
    falls(c,water,769,477,33,97);
    falls(c,water,1203,418,12,66);
    if (strike>=0 && strike<1.5) {
      glint(c,1052,239,33,1-strike/1.5);
      const ring=1-Math.pow(1-strike/1.5,3);
      c.strokeStyle='rgba(255,233,151,'+(.83*(1-ring))+')';
      c.lineWidth=3;
      c.beginPath();c.arc(1052,239,25+ring*210,0,Math.PI*2);c.stroke();
    }
    const beat=(t+.11)%1.48;
    const surge=Math.exp(-Math.pow((beat-.24)/.106,2))+.63*Math.exp(-Math.pow((beat-.53)/.16,2));
    const power=.2+.78*surge;
    bloom(c,1085,725,204,'255,43,10',power);
    bloom(c,1064,775,111,'255,109,12',power*.89);
    bloom(c,1108,698,49,'255,209,100',power);
    for(const [x,y] of [[944,622],[1240,696],[1095,487],[929,750],[1110,901],[1405,646],[734,767],[869,883]]){
      bloom(c,x,y,29,'255,146,32',breath(x,t)*power);
    }
    // Reflected light runs around the tilted brass orbits.
    for(let j=0;j<3;j++){
      const a=t*(j===1?-.62:.54)+2.1*j;
      const v=j===0?-.42:j===1?.71:-.73;
      const u=(j===2?224:190)*Math.cos(a), z=(j===2?62:119)*Math.sin(a);
      if(z<-58)continue;
      glint(c,1083+Math.cos(v)*u-Math.sin(v)*z,683+Math.sin(v)*u+Math.cos(v)*z,6,(z+115)/215);
    }
    for(let i=0;i<56;i++) {
      const age=(t/5+noise(i))%1;
      const x=800+noise(i+93)*594+13*Math.sin(i+age*4);
      const y=976-age*(115+noise(i+42)*379);
      glint(c,x,y,2+3*noise(i+147),.88*Math.sin(age*Math.PI));
    }
    for(let i=0;i<12;i++) {
      const x=1306+noise(i+2)*204;
      bloom(c,x,112-(x-1306)*.17+noise(i)*30,27,'255,83,0',Math.max(0,.34+.32*Math.sin(t*9+i)));
    }
  });

  layer($('.bridge'),1881,836,(c,t,quiet)=>{
    if(quiet)return;
    reflection(c,t,830,691,925,100,true);
    glint(c,700,424,16,.67+.25*Math.sin(t*4));
    for (const x of [1074,1213,1430,1548,1720]) glint(c,x,523+.055*(x-1074),3.8,.4*breath(x,t));
  });

  const faces=[[154,425],[362,390],[578,400],[814,495],[1098,415],[1327,393],[1385,615],[1630,421]];
  let seat=3,old=3,change=-1;
  document.addEventListener('speaker',e=>{
    old=seat;seat=e.detail;change=time;
    if(still()){
      const a=actors.find(x=>x.el.classList.contains('supper'));
      a.ctx.clearRect(0,0,a.w,a.h);a.draw(a.ctx,time,true);
    }
  });
  layer($('.supper'),1774,887,(c,t,quiet)=>{
    const amount=quiet?1:clip((t-change)*2.7);
    const light=quiet?.85:breath(1,t);
    bloom(c,1024,184,142,'255,144,27',light*.78);
    for(const [i,f] of [[old,1-amount],[seat,amount]]){
      const [x,y]=faces[i];
      bloom(c,x,y,163,'255,158,55',f*(.26+light*.13));
      bloom(c,x,680,96,'255,169,77',f*.21);
    }
    if(quiet)return;
    for(const [x,y] of [[403,625],[512,641],[1019,531],[1165,734],[1474,559]]){
      for(let i=0;i<3;i++){
        const age=(t*.34+noise(i+x))%1;
        bloom(c,x+Math.sin(age*8+x+i)*8,y-5-78*age,9+age*14,'255,235,204',.095*Math.sin(age*Math.PI));
      }
    }
    for(let i=0;i<22;i++){
      const phase=(t*.13+noise(i+700))%1;
      glint(c,900+noise(i)*265,101+phase*394,2+noise(i+400)*1.8,.62*Math.sin(phase*Math.PI));
    }
  });
  let arrival=-10;
  document.addEventListener('homecoming',()=>{arrival=time;});
  layer($('.cottage'),1750,899,(c,t,quiet)=>{
    if(quiet)return;
    const dt=t-arrival;
    const answer=Math.exp(-Math.pow((dt-.18)/.13,2))+Math.exp(-Math.pow((dt-.57)/.14,2));
    bloom(c,1391,96,125,'255,163,54',breath(7,t)*.49);
    bloom(c,1036,348,185,'255,145,23',.23*breath(3,t)+answer*.45);
    bloom(c,1452,488,72,'255,161,12',answer*.72);
    for(let i=0;i<14;i++){
      const a=(t/7+noise(i))%1;
      glint(c,810+noise(i+103)*404+Math.sin(t+i)*8,578-a*195,3,Math.sin(a*Math.PI)*.8);
    }
  });

  // The same copper filament separates the scenes and carries a moving signal.
  document.querySelectorAll('.thread').forEach((line,index)=>{
    const h=index?44:67;
    const points=[];
    const segments=index?[
      [0,17,120,61,159,-5,341,20],[341,20,530,50,507,-15,660,19],[660,19,690,25,703,19,725,12]
    ]:[
      [0,11,50,41,86,11,157,25],[157,25,260,52,331,67,461,58],[461,58,567,49,661,29,725,45]
    ];
    for(const s of segments){
      for(let i=0;i<=160;i++){
        const u=i/160,v=1-u;
        points.push([0,1].map(k=>v*v*v*s[k]+3*u*v*v*s[k+2]+3*v*u*u*s[k+4]+u*u*u*s[k+6]));
      }
    }
    function boundary(){
      if(mobile.matches){
        $('.coast').style.clipPath='none';
        $('#travelers').style.clipPath='none';
        return;
      }
      const coords=points.filter((p,i)=>i%3===0||i===points.length-1).map(([x,y])=>
        (x/7.25).toFixed(3)+'% calc(100% + '+((y-(index?22:55))/7.25).toFixed(4)+'cqw)');
      if(!index) $('.coast').style.clipPath='polygon(0 0,100% 0,'+coords.reverse().join(',')+')';
    }
    boundary();mobile.addEventListener('change',boundary);
    layer(line,725,h,(c,t,quiet)=>{
      c.lineWidth=1.3;c.strokeStyle='#df8126';
      c.beginPath();c.moveTo(...points[0]);
      for (const s of segments) c.bezierCurveTo(...s.slice(2));
      c.stroke();
      const start=index?.21:.18;
      const x=725*(quiet?start:(start+t*.069)%1);
      const point=points.find(p=>p[0]>=x)||points[0];
      glint(c,point[0],point[1],4.4,1);
    });
  });
})();
