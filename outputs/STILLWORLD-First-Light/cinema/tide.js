// Six strokes, then a small tap. The master clock, bell and pool are the
// same mechanisms as in the playable Tide Room. All cuts use scene seconds.
window.TideFilm=function(api,fx){
  'use strict';
  const {c,im}=api,{sin,cos,PI,exp,min,max,round,floor}=Math;
  const ease=fx.ease, tau=PI*2, still=!!api.reduced;
  const chimes=[1.70,2.58,3.46,4.34,5.22,6.10];
  const pulse=(age,k=3)=>age<0?0:exp(-k*age)*ease(age/.042);
  const moves=x=>still?0:ease(x);
  const shade=c.createRadialGradient(480,244,114,480,249,565);
  shade.addColorStop(0,'#11062500');shade.addColorStop(.59,'#0b0c2813');shade.addColorStop(1,'#06041b99');
  function frameShadow(){
    c.fillStyle=shade;c.fillRect(0,0,960,540)
  }
  // Register the reach cels at the wrist. This keeps direct seek, rewind, and playback in lockstep.
  function actor(venn,t){
    const x=venn?832:676,y=venn?344:358,turn=t>=1.53;
    const cycle=[0,0,1,2,3,0,8,0];
    let col=cycle[floor((t+(venn?0:.79))*2.4)%8],row=venn?(turn?15:10):3;
    if(venn&&t>=1.53&&t<1.64)col=15;
    if(venn&&t<.515){
      col=8+[0,1,2,3,2,1,0][[.044,.095,.147,.237,.296,.421,.515].findIndex(v=>t<v)];
      row=20;
    }
    c.save();c.scale(1672/1152,941/648);
    c.fillStyle='#11061e60';c.beginPath();c.ellipse(x,y,24,6,0,0,tau);c.fill();
    c.fillStyle='#11061e93';c.beginPath();c.ellipse(x,y,15,4,0,0,tau);c.fill();
    c.imageSmoothingEnabled=false;
    c.drawImage(venn?im.vennField:im.sableField,96*col,96*row,96,96,x-48,y-90,96,96);
    c.restore()
  }
  function room(t,x,y,z,people=false){
    const dx=round(480-x*z),dy=round(270-y*z);
    const age=t-.27,beat=chimes.filter(k=>k<=t).at(-1);
    const g={x:832,y:344,cam:{px:1-x/835,py:1-y/470},time:t+2.3,ticks:7,
      reduced:still,on:age>=0,keyflash:beat==null?0:pulse(t-beat),
      action:t<.515?t/.515:0,target:'bell',sinceBell:age<0?100:age,
      ripple:beat==null?100:t-beat};
    c.save();c.translate(dx,dy);c.scale(z,z);
    c.imageSmoothingEnabled=z<1.65||x<900;
    c.drawImage(im.room,0,0);
    TideLight.vista(c,im,g);TideLight.metal(c,im,g);
    if(people||x>1250)TideFx.draw(c,im,g);
    if(people){actor(true,t);actor(false,t)}
    TideLight.front(c,g);c.restore();
    return (a,b)=>[dx+a*z,dy+b*z]
  }
  // The sound starts as a reflection. It becomes a circle through the
  // clock and finally contracts to the size of the face on Sable's map.
  function wave(x,y,age,span,aspect,rgb){
    if(age<0||age>=1.34)return;
    const t=age/1.34,amp=(1-t)**1.8;
    fx.glow(x,y,span*.81,rgb,.46*pulse(age));
    fx.glow(x,y,span*.21,'#ffeab1',.81*pulse(age,4));
    if(still)return;
    c.save();c.translate(x,y);c.scale(1,aspect);
    c.globalCompositeOperation='lighter';
    for(let k=0;k<2;k++){
      const a=t-k*.085;if(a<=0)continue;
      const r=span*(1-(1-a)**1.5)+5;
      c.lineWidth=k?1.3:2.4;
      c.globalAlpha=amp*(k?.4:.74);c.strokeStyle=rgb;
      c.beginPath();c.ellipse(0,0,r,r,0,0,tau);c.stroke();
      if(k)break;
      for(let i=0;i<18;i++){
        let theta=i*2.401+a*.84,rad=r*(1-.14*sin(i*14)*a);
        c.globalAlpha=amp*(.68+.32*sin(3*i+a*14));c.fillStyle='#fff2be';
        c.fillRect(round(cos(theta)*rad),round(sin(theta)*rad),i%3===0?5:2,2/aspect)
      }
    }
    c.restore()
  }
  function glint(x,y,r){
    if(r<1)return;
    fx.glow(x,y,r*1.35,'#ffb72c',.57);
    c.save();c.globalCompositeOperation='lighter';c.translate(round(x),round(y));
    c.fillStyle='#fff9d0';c.globalAlpha=.89;
    for(const k of [1,.54,.28,.15,.08]){
      const w=round(1/k),h=round(k*r);
      if(h<w)break;
      c.fillRect(-w,-h,w*2,2*h);c.fillRect(-h*1.45,-w,2.9*h,2*w)
    }
    c.restore()
  }
  function tower(t){
    const u=moves((t-5.04)/1.91),z=1.82+u*.34;
    c.save();c.translate(480,254);c.scale(z,z);c.translate(-706,-346);
    c.imageSmoothingEnabled=true;
    c.drawImage(im.road_survey,0,0);
    // At this instant the two clock faces read 5:53 and 6:00.
    c.fillStyle='#f9d79d';c.beginPath();c.arc(706.5,345,6.7,0,tau);c.fill();
    c.fillStyle='#562919';
    c.fillRect(705.8,337.3,1.3,8);c.fillRect(705.4,345,2.2,5.2);
    c.beginPath();c.arc(706.5,345,1.65,0,tau);c.fill();
    c.restore();
    const dusk=c.createRadialGradient(480,254,8,480,254,545);
    dusk.addColorStop(0,'#050b3505');dusk.addColorStop(.5,'#10072464');dusk.addColorStop(1,'#070419e8');
    c.fillStyle=dusk;c.fillRect(0,0,960,540);
    // Lights rise in order from the riverside homes to the tower.
    for(let i=0;i<15;i++){
      const [x,y]=[[515,404],[559,407],[567,400],[609,378],[626,394],[647,377],[667,394],[694,362],
        [759,390],[770,391],[805,347],[841,356],[811,292],[693,289],[605,254]][i];
      const a=ease((t-5.22-.066*i)/.33),px=480+(x-706)*z,py=254+(y-346)*z;
      fx.glow(px,py,z*11,'#ff9025',a*.44);
      c.fillStyle='#ffd165';c.globalAlpha=a*(.72+.18*sin(t*9+i));c.fillRect(round(px),round(py),3,4);c.globalAlpha=1
    }
    for(let i=4;i<6;i++)wave(481,252,t-chimes[i],345,1,'#ffc664');
    glint(481,252,23*pulse(t-6.10,2.7))
  }
  function reaction(t,venn){
    const age=t-(venn?10.8:8.05),u=moves(age/(venn?3.2:2.75));
    // Reverse angle. Sable looks across the sea clock, Venn looks up at
    // the bell. The gilt lip catches a last reflection when he looks down.
    let pt;
    if(venn)pt=room(t,1052+u*25,202+u*7,1.47+u*.09);
    else pt=room(t,961-u*22,208,1.44+u*.09);
    c.fillStyle=venn?'#15082355':'#13092463';c.fillRect(0,0,960,540);
    if(venn)glint(...pt(1174,238),13*sin(PI*u));
    frameShadow();
    const x=venn?133:836;
    fx.glow(x,232,344,venn?'#bf5121':'#8c4763',.18);
    const h=440+round(10*u);
    fx.portrait(venn?'venn':'sable',venn?(age<.68?0:4):(age<1.23?5:0),venn?'left':'right',h,1,venn?-13:13);
    if(venn)fx.caption('Venn','Dad’s wedding ring. He always tapped it against the rim of the bell.');
    else fx.caption('Sable','Six strokes. What was that little tap at the end?')
  }
  return function draw(t){
    c.save();c.fillStyle='#11091c';c.fillRect(0,0,960,540);
    if(t<1.48){
      const u=moves(t/1.52);
      const pt=room(t,1170+u*30,320+u*6,1.05+u*.14,true);
      fx.glow(...pt(1191,242),230,'#ffda84',.44*pulse(t-.27,3))
    }else if(t<3.32){
      const u=moves((t-1.48)/1.84),z=1.68+.14*u;
      const pt=room(t,1672-481/z,433+u*17,z,true);
      for(let i=0;i<2;i++)wave(...pt(1527,448),t-chimes[i],221,.31,'#65fbff')
    }else if(t<5.04){
      const u=moves((t-3.32)/1.72);
      const pt=room(t,863-28*u,183-18*u,1.51+.22*u);
      for(let i=2;i<4;i++)wave(...pt(835,165),t-chimes[i],346,1,'#ffd785')
    }else if(t<6.92){
      tower(t)
    }else if(t<8.05){
      const u=moves((t-6.92)/1.13),pt=room(t,1195,208+u*18,2.53+.18*u);
      const age=t-7.2;
      const [x,y]=pt(1174,238);
      glint(x,y,pulse(age,4)*48);
      if(age>=0&&!still){
        c.save();c.globalCompositeOperation='lighter';
        for(let i=0;i<11;i++){
          const d=(87+i%3*40)*age,a=2.4*i;
          c.globalAlpha=(1-ease(age/.72))*(.5+.45*cos(i+age*8));c.fillStyle='#ffdb86';
          c.fillRect(round(x+cos(a)*d),round(y+sin(a)*d+84*age*age),3,3)
        }
        c.restore()
      }
    }else reaction(t,t>=10.8);
    if(t<8.05)frameShadow();
    c.restore()
  }
};
