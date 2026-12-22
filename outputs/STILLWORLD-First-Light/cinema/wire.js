/* STILLWORLD · One more minute
   The second knock opens the shot. All positions and the damped motion of
   the wire are functions of story time so video and playback can seek. */
window.WireFilm = function WireFilm(api,fx) {
  'use strict';
  const {c,im,road}=api, {ease,glow,portrait,caption}=fx;
  const {sin,cos,exp,round,floor,min,max,PI,abs,tan}=Math;
  const clamp=v=>min(1,max(0,v)), at=(t,start,d)=>ease((t-start)/d);
  const pulse=(t,rate)=>t>=0?exp(-rate*t):0;
  const sprite=(w,h)=>{
    const s=document.createElement('canvas');s.width=w;s.height=h;
    return s
  };
  const film=sprite(480,270),b=film.getContext('2d');
  const haze=sprite(1160,690),h=haze.getContext('2d');
  // Reuse the spool, lanterns and timber wall as deep, out-of-focus scenery.
  h.filter='blur(16px)';
  h.drawImage(im.mine,636,121,639,380,-46,-35,1252,760);
  const vignette=c.createRadialGradient(485,240,108,485,240,586);
  vignette.addColorStop(0,'#16072200');
  vignette.addColorStop(.68,'#10051d41');
  vignette.addColorStop(1,'#07041bdf');
  const border=()=>{c.fillStyle=vignette;c.fillRect(0,0,960,540)};
  function dust(t,dim=1,n=54) {
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<n;i++){
      const depth=(i%5)*.16+.3,u=(i*.612+t*(.032+depth*.041))%1;
      const x=round((i*353+48*sin(t*.91+i)+964)%964);
      const y=round(507-482*u+depth*6*cos(t*2.1+i));
      c.globalAlpha=dim*sin(PI*u)**2*(.32+.24*sin(i*12+t*4))*depth;
      c.fillStyle=i%3?'#ffb04e':'#fff7af';
      c.fillRect(x,y,i%5?2:4,i%4?2:3);
      if(i%7===0){c.globalAlpha*=.25;c.fillRect(x-3,y-3,9,9)}
    }
    c.restore()
  }
  function cross(x,y,r,k='#ffface'){
    if(r<.9)return;
    const n=round(r);x=round(x);y=round(y);
    c.fillStyle=k;c.fillRect(x-n,y,2*n+1,2);c.fillRect(x,y-round(n*1.4),2,n*2.8);
    c.fillRect(x-1,y-1,4,4)
  }
  function lift(t){
    const z=1.37+.58*at(t,-.7,2.8);
    c.save();c.translate(480,261);c.scale(z,z);c.translate(-476,-234);
    c.imageSmoothingEnabled=true;
    c.drawImage(im.mine,0,0,960,540);
    c.fillStyle='#0908223a';c.fillRect(0,0,960,540);
    for(const x of [443,536])glow(x,173,61,'#ffac39',.31+.05*sin(12*t+x)+.04*sin(23*t+x));
    // The wire hangs from the near side of the winding drum.
    for(let i=0;i<170;i++){
      const d=i/170,q=t-(1-d)*.42;
      const x=round(487+10*(1-d)+4*sin(q*30)*pulse(q,4)*sin(PI*d));
      const y=i+126,bright=abs(t-(1-d)*.42)<.056;
      c.fillStyle='#46192b';c.fillRect(x-2,y,4,1);
      c.fillStyle=bright?'#fff9cd':'#da772b';c.fillRect(x-1,y,2,1);
      if(i%6<4){c.fillStyle='#ffe493';c.fillRect(x-1,y,1,1)}
    }
    const lamps=[[487,226,185,'#ffd28c'],[406,248,131,'#ffce5f']];
    TideActors.draw(c,im,{who:'venn',dir:'E',x:469,y:282,time:t+50,idle:t,
      action:clamp(.42+t/.52),lamps});
    TideActors.draw(c,im,{who:'sable',dir:'E',x:389,y:303,time:t+50,idle:t,lamps});
    // Pip finishes winding in the loose end and stops by Venn's elbow.
    const step=at(t,0,.82),dist=round(29*step);
    const col=step>=.96||!step?0:1+floor(dist/9)%2;
    const px=581-dist,py=303-round(8*step);
    c.fillStyle='#18081d83';c.beginPath();c.ellipse(px,py,15,4,0,0,PI*2);c.fill();
    c.imageSmoothingEnabled=false;
    c.drawImage(im.pipField,96*col,96,96,96,px-57,py-106,114,114);
    glow(487,235,44,'#fff2b2',.65*pulse(t,4));
    cross(487,235,12*pulse(t,5));
    c.restore();border();dust(t)
  }
  function back(t,light) {
    c.save();c.imageSmoothingEnabled=true;
    c.drawImage(haze,round(-90+48*cos(.56*t)),round(-38-19*sin(.3*t)));
    c.fillStyle='#10081f9e';c.fillRect(0,0,960,540);
    for(let i=0;i<14;i++){
      const x=(191*i+75+74*sin(t*.41+i)+980)%980,y=49+(i*217)%439+12*cos(t*.75+i);
      glow(x,y,29+20*(i%3),'#ea671b',.16+.055*sin(t*3+i));
      c.fillStyle=i%3?'#ffcc7425':'#e8731829';
      c.beginPath();c.arc(x,y,6+6*(i%3),0,PI*2);c.fill()
    }
    glow(468,173,374,'#ff9a37',.26+light*.22);
    c.restore()
  }
  // Pixel copper. The two halves cross in the centre, wrap back under the
  // standing ends and catch green corrosion at the binding. Draw each stroke
  // in bands so the highlights turn over the cylinder with the coil.
  function strand(path,w,aged=false){
    const colors=aged?
      ['#190f1a','#24232f','#26404a','#217060','#50b28a','#bff5b1']:
      ['#130c20','#491d2a','#933722','#d3642d','#ffa946','#ffed98'];
    b.lineCap='round';b.lineJoin='round';
    for(let i=0;i<6;i++){
      const m=[1,.86,.68,.51,.26,.097][i],dy=[0,0,-.042,-.08,-.15,-.207][i];
      b.save();b.translate(round(dy*w*.39),round(dy*w));
      b.lineWidth=max(1,m*w);b.strokeStyle=colors[i];b.stroke(path);b.restore()
    }
  }
  const turns=[];
  for(let side of [-1,1]){
    const s=side,q=new Path2D();
    q.moveTo(s*108,0);q.bezierCurveTo(s*61,2,s*5,-58,-s*33,-24);
    q.bezierCurveTo(-s*75,16,-s*9,54,s*33,18);
    q.bezierCurveTo(s*60,-7,s*51,-17,s*94,-16);
    turns.push(q)
  }
  function knot(t,strike){
    const d=t-3.45,motion=sin(d*36)*strike;
    b.save();b.translate(248+round(8*motion),137+round(12*motion));
    b.rotate(-.28+.048*motion);
    strand(turns[0],16);
    strand(turns[1],16);
    const join=new Path2D('M-108 0 C-81 1 -52 -2 -32 -17 C-9 -34 21 -33 37 -13 Q62 8 108 0');
    strand(join,16);
    // Aged, tightly wound copper collars on either side of the central hitch.
    for(const side of [-1,1]){
      for(let j=5;j>=0;j--){
        const x=side*(58+7*j),i=new Path2D();
        i.moveTo(x,-19);i.bezierCurveTo(x+8,-15,x+8,4,x,9);
        strand(i,10,j===0||j===3||side<0&&j===1)
      }
    }
    strand(new Path2D('M-29 -15 Q-8 14 19 29 Q37 37 43 11'),15,true);
    strand(new Path2D('M-34 21 Q-1 27 33 -22 Q42 -29 50 -15'),16);
    strand(new Path2D('M-16 29 Q-30 22 -35 7'),11,true);
    for(let i=0;i<21;i++){
      b.fillStyle=['#20605b','#76ca8c','#5a956b','#234842'][i%4];
      const x=round(-4+i%8+16*sin(i*2.9));
      b.fillRect(x,round(4-x*1.03+3*sin(i)),1+i%3,1+i%2)
    }
    b.restore()
  }
  function macro(t) {
    const d=t-3.45,strike=pulse(d,3.3);
    back(t,strike);dust(t,1,76);
    const camera=at(t,1.16,3.2),z=1.04+.11*camera;
    b.clearRect(0,0,480,270);
    // The knot moves like a rigid mass at the joint. Match its position
    // and inclination inside the collars, then relax to the free string.
    const motion=sin(d*36)*strike,shiftX=round(8*motion),shiftY=round(12*motion);
    const slope=tan(-.28+.048*motion);
    function height(p){
      const q=d-p/1150;
      const v=9.9*sin(q*34)*pulse(q,3.3)+1.8*cos(8*t+p*.013)*pulse(t-1.13,2);
      const neck=shiftY+slope*(p-shiftX),free=-.287*p+v;
      return 137+neck+(free-neck)*at(abs(p-shiftX),104,102)
    }
    const wire=new Path2D();
    for(let i=-60;i<542;i+=2){
      wire.lineTo(i,height(i-248))
    }
    strand(wire,14);
    for(let x=-10;x<493;x+=5){
      const y=height(x-248);
      b.fillStyle=sin(x*2)>.2?'#ffdf88':'#f4a04e';
      b.fillRect(x,round(y)-3,3,1);
      b.fillStyle='#773025';b.fillRect(x+2,round(y)+2,1,3)
    }
    knot(t,strike);
    c.save();c.translate(480,260);c.scale(z,z);c.translate(round(-470-48*camera),-266);
    c.imageSmoothingEnabled=false;c.drawImage(film,0,0,960,540);
    const pass=clamp(1-abs(d*2.58)),x=496+2200*d,y=2*height(x/2-248);
    glow(x,y-5,139,'#fffaca',pass*.78);
    cross(x,y-3,16*pass);
    glow(492,253,170,'#f6e395',strike*.57);
    for(let i=0;i<27&&d>=0;i++){
      const u=d*2,p=round(484+(i%2?1:-1)*(66+u*(33+(i*41)%96)));
      const q=round(262-u*(40+70*sin(i*36))+.5*120*u*u);
      c.fillStyle=i%4?'#fdd383':'#9cd087';
      c.globalAlpha=clamp(1-u*.76);
      c.fillRect(p,q,1+i%4,2+i%3)
    }
    c.restore();border()
  }
  function witness(t){
    back(t,0);dust(t,.7);
    const exit=at(t,6.53,.23),shift=at(t,6.76,.24);
    glow(396,228,287,'#f39044',.36+.04*sin(t*5));
    // Pip faces into shot. Venn lowers his eyes as he recognizes the reply.
    if(exit<1){
      portrait('pip',t<4.61?5:0,'right',339,1-exit,8-round(23*at(t,4,1.44))+round(exit*28))
    }
    portrait('venn',t<5.14?3:t<6.78?4:0,'left',436,1,-32+round(28*at(t,4,3)));
    if(shift>0)portrait('sable',t<7.29?0:5,'right',400,shift,round(39*(1-shift)));
    border();dust(t,.61,18)
  }
  function paper(t) {
    // The upper window is already open. The draw age only controls the
    // downstairs lamp, at (446,182) in the map renderer's 768-wide space.
    const reveal=at(t,8.45,.67),settle=at(t,9.35,8.6);
    const z=1+.34*(1-settle);
    c.save();
    if(reveal<1){
      const edge=round(980*(1-reveal));
      c.beginPath();c.rect(edge,0,960,540);c.clip()
    }
    c.translate(480,228+18*(1-settle));c.scale(z,z);c.translate(-480-42*(1-settle),-228);
    road.draw({id:'ink'},max(0,t-8.95),t,true,true,{kind:'ink',signed:true,mill:false,map:im.district});
    const flick=at(t,9.39,.96)*(1-at(t,10.67,1.27));
    glow(558,228,104,'#ffdf6d',flick*(.31+.08*cos(t*11)));
    cross(556,223,flick*6);
    c.restore();
    if(reveal<1){
      const edge=round(980*(1-reveal));
      const fold=c.createLinearGradient(edge-21,0,edge+102,0);
      for(const [k,v] of [[0,'#00000000'],[.164,'#10061398'],[.17,'#834522'],[.217,'#ebc082'],[.32,'#fff4c9'],[.61,'#75442b77'],[1,'#30111e00']])fold.addColorStop(k,v);
      c.save();c.globalAlpha=1-at(reveal,.89,.11);c.fillStyle=fold;c.fillRect(edge-21,0,123,540);c.restore()
    }
    if(t>=12.12&&t<17.74){
      const p=at(t,12.12,.42)*(1-at(t,17.02,.72));
      portrait('venn',t<14.86?0:4,'left',350,p,round(-38+19*p))
    }
    if(t>=13.4&&t<15.31){
      const p=at(t,13.4,.42)*(1-at(t,14.86,.45));
      portrait('pip',t<14.9?3:4,'right',276,p,round(25-22*p))
    }
  }
  const lines=[
    [4.18,5.38,'Pip','One knock.'],
    [5.38,6.92,'Venn','Another minute.'],
    [6.92,8.74,'Sable','Venn. Look at the map.'],
    [9.72,12.35,'Sable','There’s a second light. Downstairs, by the blue door.'],
    [12.35,13.65,'Venn','That’s the kitchen.'],
    [13.65,14.97,'Pip','Can you see him?'],
    [14.97,17.90,'Venn','No. But he always left that lamp on for me.']
  ];
  return function draw(t){
    c.save();
    if(t<1.36)lift(t);
    else if(t<4.16)macro(t);
    else{
      if(t<9.12)witness(t);
      if(t>=8.45)paper(t)
    }
    c.restore();
    for(const [start,end,speaker,words] of lines)if(t>=start&&t<end){caption(speaker,words);break}
  }
};
