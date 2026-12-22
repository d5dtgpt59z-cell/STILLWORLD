// STILLWORLD · The Tide Room. Effects in the original 1672 × 941 painting space.
// Timelines sample game time directly, so scrubbing and replay have no hidden state.
window.TideFx = (() => {
  'use strict';
  const {sin,cos,PI,max,min,abs,floor} = Math;
  const tau = 2*PI;
  const frac = x => x-floor(x);
  const clamp = x => max(0,min(1,x));
  const pool = new Path2D('M1383 433 Q1418 417 1494 414 L1592 413 Q1645 423 1672 444 L1672 450 Q1657 454 1655 484 L1636 496 Q1549 501 1468 496 L1457 490 L1456 477 L1432 461 L1416 461 Z');
  const boards = new Path2D('M1120 449 L1311 446 L1315 474 L1446 595 L1553 595 L1554 605 L1599 640 L1588 682 L1519 685 L1470 756 L1084 795 Z');
  // Keep both the iron grate and the suspended kettle in front of the flames.
  const grate = new Path2D('M89 419 L90 367 Q99 337 137 331 L147 353 L144 369 Q132 384 153 392 L191 395 L204 409 L174 419 L172 416 L159 422 L158 419 L155 418 L152 423 L149 423 L148 417 L145 417 L144 424 L137 425 L136 420 L132 420 L130 426 L122 428 L121 419 L116 414 L110 418 L111 430 L100 430 L100 417 L97 416 L93 419 Z');
  const lamps = [
    [164,145,14],[542,210,9],[482,353,7],[272,344,7],[923,316,15],
    [1362,382,10],[1486,146,14],[1510,257,6],[1605,759,15]
  ];
  const embers = Array.from({length:26},(_,i) => [
    101+frac(i*.618)*71, .46+frac(i*.37)*.77, frac(i*.712), 57+frac(i*.821)*59
  ]);
  const sinTable = Float32Array.from({length:2048},(_,i)=>sin(i*tau/2048));
  const wave = a => sinTable[(a*325.95|0)&2047];
  const surface = (w,h) => {
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d');
    return {canvas,ctx,w,h,rgba:ctx.createImageData(w,h),tick:-1};
  };
  let flame, tide, cast;
  const tongue = [
    [13,34,4,427],[25,40,6,427],[33,59,9,427],[38,78,7,428],
    [44,56,8,425],[52,40,8,424],[62,40,6,422],[72,29,6,420],[84,19,5,417]
  ];
  function glow(c,x,y,rx,ry,color,alpha){
    if(alpha<=0)return;
    c.save();c.translate(x,y);c.scale(rx,ry);
    const gd=c.createRadialGradient(0,0,0,0,0,1);
    gd.addColorStop(0,color);gd.addColorStop(1,color+'00');
    c.globalAlpha=alpha;
    c.fillStyle=gd;c.fillRect(-1,-1,2,2);
    c.restore();
  }
  function flicker(t){
    return .46+.22*sin(7.3*t)+.14*sin(17.1*t)+.1*sin(25.8*t)+.07*sin(13.7*t);
  }
  // A vertical column of fire narrows and sheds independently rising tongues.
  // Each row samples the same gas velocity at a slightly earlier time.
  function paintFlame(t) {
    const {ctx,w,rgba}=flame, a=rgba.data;
    a.fill(0);
    for (let i=0;i<tongue.length;++i){
      const [base,size,width,foot]=tongue[i];
      const pulse=6.6*t+i*4.5;
      const height=size*(.86+.22*sin(pulse)+.14*cos(pulse*1.62));
      for(let j=0;j<height;j++){
        const u=j/height;
        const x=base+(2+u*4)*sin(j*.138-pulse)+u*(4*sin(j*.237-t*11.1+i)-3);
        const r=max(.8,width*(1-u**1.42)*(1+.36*sin(j*.257-11*t+i)));
        for(let col=max(0,floor(x-r));col<min(w,x+r);col++){
          const k=((foot-j-325)*w+col)*4;
          const heat=(1-u*.79)*(1-((col-x)/r)**2)+.065*sin(col*1.3+j*.35+t*14);
          if(heat<.09)continue;
          const opacity=clamp(heat*2.16)*221;
          if(a[k+3]>=opacity)continue;
          a[k]=255;a[k+1]=min(255,37+heat*296);a[k+2]=max(0,(heat-.49)*334);
          a[k+3]=opacity;
        }
      }
    }
    ctx.putImageData(rgba,0,0);
  }
  function hearth(c,t,still){
    const pulse=flicker(t);
    flame ||= surface(118,107);
    const n=floor(t*18);
    if(flame.tick!==n){paintFlame(n/18);flame.tick=n}
    c.save();c.clip(grate);
    c.globalAlpha=.95;c.drawImage(flame.canvas,88,325);
    c.restore();
    c.save();c.globalCompositeOperation='lighter';
    glow(c,139,406,84,81,'#ff6d16',.094+.15*pulse);
    glow(c,144,450,94,33,'#ff8a17',.07+.24*flicker(t+.15));
    glow(c,204,573,108,74,'#ff6712',.032+.12*pulse);
    for(let i=0;i<12;i++){
      const x=173+23*sin(i*45.1),y=543+8*i;
      c.fillStyle='#ffad35';c.globalAlpha=.14*flicker(t+.48*i);
      c.fillRect(x,y,27+i%5*7,1.3);
    }
    if(!still) for(const [bx,s,off,d] of embers){
      const u=frac(t*s+off),x=bx+u*(10*sin(u*9+off*21)-7),y=426-u*d;
      if(x>141&&y<394)continue;
      c.globalAlpha=.94*sin(u*PI);
      c.fillStyle=u<.55?'#ffdd72':'#ff7811';
      c.fillRect(floor(x),floor(y),1.6,1.4+s);
    }
    c.restore();
    // A thin warm curl escapes either side of the kettle lid. Adjacent
    // wisps trail the leading edge, then disperse beneath the mantel.
    c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
    for(let i=0;i<3;i++){
      const phase=i*1.94, u=frac(t*.34+i/3), origin=i===1?160:178;
      for(let j=0;j<25;j++){
        const v=j/25;
        const x=d=>origin+d*(8*sin(d*6-2.8*t+phase)+6*cos(d*10-t)-6);
        const y=d=>363-53*d;
        c.beginPath();c.moveTo(x(v),y(v));c.lineTo(x(v+.04),y(v+.04));
        c.strokeStyle='#ffdfb1';c.lineWidth=1.2+4*v;
        c.globalAlpha=(1-v)*(.078+.215*max(0,1-abs(v-u)*3))*sin(PI*u);
        c.stroke();
      }
    }
    c.restore();
  }

  // Three intersecting trains of waves focus light into broken, changing
  // ridges. Project the same phases onto the boards at a much lower angle.
  function lightMesh(s,t,floorLight){
    const {ctx,w,h,rgba}=s, data=rgba.data;
    const sc=floorLight?2.13:1;
    for(let y=0,k=0;y<h;y++){
      const v=y*sc, a=wave(v*.137+t*1.33), b=wave(v*.25-t*2.11);
      for(let x=0;x<w;x++,k+=4){
        const u=x*sc, p=wave(u*.088+v*.042-t*.85);
        const z=wave(.052*u+1.22*a+.62*wave(1.2*t+v*.37+u*.088)+t*.83)
          +.83*wave(.135*v+1.44*p+.37*b-t*1.31)
          +.46*wave(u*.095-v*.192-t*1.35+.46*a);
        const ridge=max(0,1-abs(z-.44)*3.8);
        const shine=ridge*ridge*(.65+.35*b);
        if(floorLight){
          const swath=1-abs((x-47-y*.72)/66);
          const fade=clamp(swath)*clamp(y*.22)*clamp((h-y)/44);
          data[k]=29;data[k+1]=239;data[k+2]=226;
          data[k+3]=(shine*126+17*max(0,z))*fade;
        }else{
          data[k]=15+shine*134;data[k+1]=232;data[k+2]=244;
          data[k+3]=max(0,12+17*z+shine*141);
        }
      }
    }
    ctx.putImageData(rgba,0,0);
  }
  function ripple(c,t,age,cx,cy,maxR,alpha) {
    if(age<0||age>=1)return;
    const rx=4+maxR*(1-(1-age)**1.3),ry=rx*.267;
    const amp=alpha*sin(PI*age)**.61;
    let px,py;
    for(let i=0;i<=88;i++){
      const a=i/88*tau;
      const r=rx+sin(9*a+t*2)*1.9+sin(15*a-3*t)*1.2;
      const x=cx+cos(a)*r,y=cy+sin(a)*ry+sin(a*11+2*t)*.82;
      if(i){
        const light=.48+.29*cos(6*a-3*t)+.24*sin(a*13+t*1.5);
        c.globalAlpha=max(0,light*amp);
        c.lineWidth=1.2+light;
        c.strokeStyle=light>.68?'#abffff':'#46e9ff';
        c.beginPath();c.moveTo(px,py);c.lineTo(x,y);c.stroke();
      }
      px=x;py=y;
    }
  }
  function basin(c,t,on,age,still){
    tide ||= surface(296,92);
    cast ||= surface(234,160);
    const n=floor(t*18);
    if(tide.tick!==n){
      lightMesh(tide,n/18,false);
      lightMesh(cast,n/18,true);
      tide.tick=n;
    }
    c.save();c.clip(pool);
    c.globalAlpha=.16+.09*sin(t*1.86);c.fillStyle='#041e37';
    c.fillRect(1376,410,296,92);
    if(on){
      // An amber lamp shows the recording is cued. Its light scatters at the surface.
      const cx=1527+2.3*sin(t*1.82)+sin(t*4.67);
      const cy=448+1.5*cos(t*1.91);
      const light=flicker(t*.68);
      glow(c,cx,cy,64,29,'#ef6220',.68);
      glow(c,cx,cy,32,16,'#ffbe4b',.71+.14*light);
      glow(c,cx,cy,11,12,'#fff9b2',.93);
      for(let i=-4;i<13;i++){
        const k=i+4, reach=4+sin(k*4.36+t*1.27)*2+max(i,0)*.46;
        c.fillStyle=i<3?'#fff6a7':'#ffcc6a';
        c.globalAlpha=(.57+.34*sin(k*1.85-t*3.28))*(1-k/18);
        c.fillRect(cx-reach+3*sin(k*2.42+t*2.3),cy+i*2.25,2*reach,1.46);
      }
    }
    c.globalCompositeOperation='lighter';
    c.globalAlpha=on ? .86 : .7;
    c.drawImage(tide.canvas,1376,410);
    for(let i=0;i<3;i++)ripple(c,t,frac(i/3+t*.31),1532,462,126,.46);
    if(age>=0&&age<3.6&&!still){
      for(let i=0;i<4;i++)ripple(c,t,(age-.236*i)/2.8,1492,466,188,.97-i*.13);
      glow(c,1492,466,122,29,'#23fbea',.48*clamp(1-age/1.7));
    }
    for(let i=0;i<27;i++){
      const k=frac(t*.51+i*.638);
      const x=1393+frac(i*.3987)*278+7*sin(t*1.3+i);
      const y=423+frac(i*.223)*73+2*cos(t+i*3);
      const light=sin(k*PI)**7;
      c.fillStyle='#cefffe';c.globalAlpha=light*.94;c.fillRect(x,y,2+light*7,1.4);
      if(i%3===1)c.fillRect(x+3,y-2,1.2,5.5);
    }
    c.restore();
    c.save();c.clip(boards);c.globalCompositeOperation='lighter';
    c.globalAlpha=on ? .83 : .66;c.drawImage(cast.canvas,1120,444,498,341);
    glow(c,1261+25*sin(t),485,136,46,'#20d7d4',.067+.036*cos(t*2.2));
    glow(c,1400+18*sin(t*1.3),576,157,71,'#11cecb',.07+.042*sin(t*1.8));
    glow(c,1462+9*cos(t*1.32),644,84,59,'#18fae6',.09+.07*sin(t*2.44));
    c.restore();
  }
  function glass(c,t){
    c.save();c.globalCompositeOperation='lighter';
    lamps.forEach(([x,y,r],i)=>{
      const k=flicker(t+i*.43), base=i===4?.18:.1;
      glow(c,x,y,r*2.72,r*3.05,'#ff9a29',base+.235*k);
      const tx=x+1.6*sin(t*7+i),ty=y+2.1*sin(t*11.16+i*.41);
      glow(c,tx,ty,r*.57,r*.98,'#fff6b9',.19+.44*k);
      c.fillStyle='#fff6df';c.globalAlpha=.46+.36*k;
      c.fillRect(tx,ty-r*.32,1.5,r*.53);
      const glint=clamp((sin(t*1.43+i*1.74)-.85)/.15)**2;
      if(glint>0){
        c.globalAlpha=.57*glint;
        c.fillRect(x-r*.91-4,y-r,8,1.1);c.fillRect(x-r*.91,y-r-2.5,1,5.8);
      }
    });
    c.restore();
  }

  // New growth at the vine tips flexes about its petiole. Dark versions cast
  // onto the brick beneath it follow the lantern's changing intensity.
  const shoots=[
    [225,267,5,31,1],[241,248,6,35,1],[212,240,5,26,1],
    [1330,122,7,40,-1],[1315,84,6,29,-1],[1340,83,5,24,-1],
    [49,412,5,29,1],[34,391,5,20,1]
  ];
  function shoot(c,rootX,rootY,n,len,side,t,i,shadow,force){
    const phase=i*1.67;
    const bend=side*(2+sin(t*1.14+phase)*2.9+1.41*sin(2.34*t+phase)+force);
    c.strokeStyle=shadow?'#230e14':'#715423';c.lineWidth=1.06;
    c.beginPath();c.moveTo(rootX,rootY);
    c.quadraticCurveTo(rootX+side*2,rootY+len*.42,rootX+bend,rootY+len);c.stroke();
    for(let j=1;j<=n;j++){
      const u=j/n;
      const x=rootX+bend*u*u+4*side*(1-u)*u;
      const y=rootY+len*u;
      const d=(j%2?-1:1), a=d*(.83+.22*sin(t*1.69+j+i))-.08*bend*u;
      c.save();c.translate(x,y);c.rotate(a);
      c.fillStyle=shadow?'#2a101a':j%3===0?'#4f691b':'#778a1d';
      c.beginPath();c.moveTo(0,0);
      c.bezierCurveTo(3,-1,3,5,.6,10);c.bezierCurveTo(0,7,-5,2,0,0);c.fill();
      if(!shadow){
        c.fillStyle=j%3===0?'#889728':'#c4b93b';
        c.beginPath();c.moveTo(0,.5);c.quadraticCurveTo(2.3,1,.4,7);c.fill();
      }
      c.restore();
    }
  }
  function foliage(c,t,s){
    c.save();
    for(let i=0;i<shoots.length;i++){
      const v=shoots[i], dx=s.x*1672/1152-v[0],dy=s.y*941/648-v[1];
      const force=s.reduced?0:clamp(1-Math.hypot(dx,dy-115)/170)*sin(t*2.74)*2.67;
      c.save();c.translate(v[4]*-4+sin(t+i),5);
      c.globalAlpha=.29+.08*flicker(t+i);
      shoot(c,...v,t,i,true,force);c.restore();
      c.globalAlpha=.93;shoot(c,...v,t,i,false,force);
    }
    c.restore();
  }
  return {
    draw(c,images,state) {
      const {time,on,reduced,ripple=100}=state;
      const t=reduced?1.34:time;
      c.save();c.imageSmoothingEnabled=false;
      hearth(c,t,reduced);
      basin(c,t,on,ripple,reduced);
      glass(c,t);
      foliage(c,t,state);
      c.restore();
    }
  };
})();
