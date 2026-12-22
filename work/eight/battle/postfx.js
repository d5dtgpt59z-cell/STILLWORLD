  // Use the very same envelope and wax relief worn by the Postmaster.
  // The wing sheds five letters per traveler with staggered release times.
  let envelope,seal;
  function mail(q,pins,volley,x,y){
    if(!seal){
      function crop(w,h,sx,sy,clip){
        const a=document.createElement('canvas');a.width=w;a.height=h;
        const g=a.getContext('2d');g.beginPath();clip(g);g.clip();
        g.drawImage(api.im.postmaster,-sx,-sy);return a
      }
      envelope=crop(100,46,667,722,g=>{
        g.moveTo(1,0);g.lineTo(89,0);g.lineTo(99,38);g.lineTo(19,45);g.closePath()
      });
      seal=crop(104,104,244,288,g=>g.arc(52,52,51,0,TAU))
    }
    const [sx,sy]=pins.bell||anchors.postmaster;
    if(volley){
      for(const [i,[dx,dy]] of slots.entries()){
        const tx=dx-16,ty=dy-61;
        for(let j=0;j<5;j++){
          const u=step(q-j*.026,-.51,-.052);
          if(u<=0||u>=1)continue;
          const X=mix(sx-45,tx,u),Y=mix(sy-64,ty,u)-sin(PI*u)*(33+14*j+9*i);
          const size=29+24*sin(u*PI);
          p.save();p.globalAlpha=hold(u,0,.15,.83,1);
          streak(X-83,Y+16*sin(PI*(.5-u)),X,Y,2.7,rose,warm);
          p.translate(X,Y);p.rotate(.12+(u-.5)*1.4+.25*sin(u*12+j));
          p.drawImage(envelope,-size/2,-size*.23,size,size*.46);p.restore()
        }
        starburst(tx,ty,hold(q,-.055,.01,.08,.26),gold)
      }
    }else{
      const u=hold(q,-.105,0,.083,.36);
      if(!u)return;
      const size=74+53*ramp(q,.034,.37);
      light(x,y,123,rose,u*.68);
      p.save();p.globalAlpha=u;p.translate(x-9,y);
      p.rotate(-.34+.45*u);p.drawImage(seal,-size/2,-size/2,size,size);p.restore();
      if(q>0)for(let j=0;j<12;j++){
        const a=j*TAU/12,r=47+q*(115+j%4*62);
        shard(x-9+r*cos(a),y+r*sin(a),11*u,a,rose,warm)
      }
    }
  }
