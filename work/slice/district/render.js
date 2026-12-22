  const lights=[[76,284,64],[450,468,22],[355,440,22],[420,430,20],
    [677,173,28],[781,182,25],[704,227,28],[1065,128,22],[942,767,32]];
  const water=[[24,103],[108,89],[40,197],[141,149],[134,274],[22,405],[16,556],
    [72,684],[129,682],[231,694],[255,648],[175,608],[218,647],[383,627],
    [396,579],[117,794],[182,875],[34,830],[139,906],[1506,126],[1575,193],
    [1585,237],[1483,285],[1458,357],[1533,393],[1607,393],[1497,462],
    [1480,500],[1436,580],[1482,622],[1551,633],[1402,678],[1537,709],
    [1507,795],[1459,858],[1584,825],[1586,888],[1651,738],[1651,503]];
  const gardens=[[542,728],[1124,679],[606,367],[521,298],[640,267],[1279,420],
    [920,620],[1180,590],[1080,247],[984,324],[297,722],[686,681],[524,496]];
  function shine(x,y,r,col,a){
    if(a<=0)return;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(.28,col+'89');g.addColorStop(1,col+'00');
    c.globalAlpha=a;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  function star(x,y,r,col){
    r=round(r);x=round(x);y=round(y);
    c.fillStyle=col;c.fillRect(x-r,y,2*r+1,1);c.fillRect(x,y-r,1,2*r+1);
    if(r>4)c.fillRect(x-1,y-1,3,3)
  }
  function atmosphere(t){
    c.save();c.globalCompositeOperation='screen';
    for(const [x,y,r] of lights){
      const q=x===76?.54+.45*sin(2*t):.34+.1*sin(y+5*t)+.06*cos(11*t+x);
      shine(x,y,r,'#ffb744',q);
      if(x===76&&q>.75)star(x,y,48*(q-.73),'#fffdcf')
    }
    if(api.reduced){c.restore();return}
    water.forEach(([x,y],i)=>{
      if(x*z<ox-100||x*z>ox+1060||y*z<oy-100||y*z>oy+640)return;
      for(let k=0;k<5;k++){
        const n=i*17+k*73,u=(t*(.39+.04*(i%4))+n*.117)%1;
        const v=sin(PI*u),sx=round(x+38*cos(n)+u*16),sy=round(y+18*sin(n*7)+u*5);
        const w=round(v*v*(10+4*(k%3)));
        c.globalAlpha=.15+.67*v*v;c.fillStyle=k%2?'#75d4f8':'#94ecff';
        c.fillRect(sx-w,sy,w,1);c.fillRect(sx-(w>>1),sy+2,w>>1,1);
        if(k===1&&u>.39&&u<.61)star(sx,sy,sin((u-.39)*14)*6,'#fffcd9')
      }
    });
    for(const [x,y] of gardens)for(let k=0;k<5;k++){
      const n=x*1.42+k*857,u=(t*(.19+k*.01)+n*.7)%1;
      const px=round(x+u*85+25*sin(n)),py=round(y+cos(n*9)*39+u*17+sin(u*9+n)*5);
      c.globalAlpha=sin(u*PI)**2*.72;
      star(px,py,1+(k%2),'#fff5a8')
    }
    for(const [x,y] of [[265,318],[411,412],[673,16],[842,131]]){
      for(let i=0;i<7;i++){
        const u=(t*.27+i/7+x*.142)%1,s=round(4+u*16);
        const a=round(x+u*u*41+sin(10*u+x)*4),b=round(y-u*66);
        c.fillStyle='#f9eada';c.globalAlpha=.26*(1-u);
        c.fillRect(a-(s>>1),b,s,s*.7);c.fillRect(a-(s>>2),b-s*.3,s*.6,s*.4)
      }
    }
    c.restore()
  }
  // Space markers backwards from the destination. Their positions stay
  // fixed as Venn walks, even when he cuts across the bend of a road.
  function route(t){
    if(near()===target())return;
    let dist=0;
    for(let i=trail.length-1;i>0;i--){
      const a=trail[i],b=trail[i-1],dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy);
      for(let u=30-dist;u<d;u+=30){
        const x=a.x+u*dx/d,y=a.y+u*dy/d;
        if(hypot(x-hero.x,y-hero.y)<36)continue;
        const px=round(z*x)-ox,py=round(z*y)-oy;
        if(px<0||px>960||py<0||py>540)continue;
        const beat=api.reduced?0:max(0,sin(4*t+(.013*i+.014*u)))**3;
        const r=z<.8?3:4;
        diamond(c,px,py+1,r+1,'#4e291caa');
        diamond(c,px,py,r,'#763929');
        diamond(c,px,py,r-1,'#ffde92');
        if(r>3)diamond(c,px,py,1,'#fffcdf');
        if(beat>.64)star(px,py,(beat-.64)*17,'#fffac4')
      }
      dist=(dist+d)%30
    }
  }
  const gate=new Path2D('M841 853L841 767 855 737 872 747 906 739 942 699 982 736 1013 755 1027 739 1044 767 1044 857 969 857 969 823Q944 778 919 823L919 857Z');
  function arch(){
    if(hero.x<805||hero.x>1081||hero.y>855||hero.y<700)return;
    // Reveal Venn's silhouette through the wall while crossing Redpost.
    const amount=min(1,clamp((hero.y-704)/41,0,1),clamp((859-hero.y)/14,0,1));
    c.save();c.translate(-ox,-oy);c.scale(z,z);c.clip(gate);
    c.globalAlpha=.52*amount;c.imageSmoothingEnabled=z<1;
    c.drawImage(plate,0,0,round(plate.width*z)/z,round(plate.height*z)/z);c.restore()
  }
  function cues(t){
    const active=target(),[gx,gy,title]=places[active];
    const ahead=near(),hx=round(hero.x*z)-ox,hy=round(hero.y*z)-oy;
    const u=round(gx*z)-ox,v=round(gy*z)-oy;
    const on=u>24&&u<936&&v>100&&v<521;
    const cream='#fff1d1',gold='#ffd07d',mint='#8cfff0';
    const fade=c.createLinearGradient(0,0,0,100);
    fade.addColorStop(0,'#070820df');fade.addColorStop(.55,'#0a092475');fade.addColorStop(1,'#07081f00');
    box(c,0,0,960,100,fade);
    words(c,24,19,name.toUpperCase(),gold,3);
    const q=passed()?'To '+title:title;
    gem(c,917-RidgeType.width(q,2),26,mint);
    words(c,934,19,q,cream,2,1);
    const startAlpha=clamp((7-hero.time)*1.6,0,1)*clamp((340-hero.distance)/120,0,1);
    if(startAlpha>0&&hy<462){
      c.save();c.globalAlpha=startAlpha;
      const bottom=c.createLinearGradient(0,461,0,540);
      bottom.addColorStop(0,'#0a0d2200');bottom.addColorStop(1,'#05041cf3');
      box(c,0,461,960,79,bottom);
      words(c,480,501,'WASD   Move      Shift   Run      E   Inspect      – / +   Zoom      H   Journal',cream,1,.5);
      c.restore()
    }
    if(ahead===active){
      banner(c,passed()?'Enter '+title:title,hx,hy-round(z*92)-39)
    }else{
      const bounce=api.reduced?0:round(2.8*sin(4*t));
      if(on){
        diamond(c,u,v-22+bounce,11,'#161331');diamond(c,u,v-22+bounce,9,'#ffdf94');
        diamond(c,u,v-22+bounce,7,'#085261');diamond(c,u,v-22+bounce,4,mint);
        diamond(c,u,v-22+bounce,2,'#fbfff3');
        diamond(c,u,v-4,4,'#23122f');diamond(c,u,v-4,2,mint)
      }else{
        const dx=u-hx,dy=v-hy;
        const k=min(1,dx>0?(935-hx)/dx:dx<0?(24-hx)/dx:Infinity,
                      dy>0?(511-hy)/dy:dy<0?(71-hy)/dy:Infinity);
        c.save();c.translate(round(hx+dx*k),round(hy+dy*k));c.rotate(Math.atan2(dy,dx)-PI/2);
        c.beginPath();c.moveTo(0,11);c.lineTo(-9,-8);c.lineTo(0,-4);c.lineTo(9,-8);
        c.closePath();c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#150d21';c.stroke();
        c.lineWidth=2;c.strokeStyle='#ffe1a5';c.stroke();c.fillStyle='#184561';c.fill();
        c.beginPath();c.moveTo(0,6);c.lineTo(-4,-3);c.lineTo(0,-1);c.lineTo(4,-3);
        c.fillStyle=mint;c.fill();c.restore()
      }
      if(ahead&&hero.idle>.35)banner(c,places[ahead][2],hx,hy-round(z*92)-39)
    }
  }
  function draw(hideUI=false,monsters=null){
    const t=api.reduced?0:hero.time;
    c.save();c.imageSmoothingEnabled=z<1;c.translate(-ox,-oy);
    c.drawImage(plate,0,0,round(plate.width*z),round(plate.height*z));
    c.scale(z,z);atmosphere(t);c.restore();
    if(!hideUI)route(t);
    c.save();monsters?.(hero,ox,oy,z);c.restore();
    c.save();c.translate(round(hero.x*z)-ox,round(hero.y*z)-oy);
    c.scale(z*1.125,z*1.125);TideActors.draw(c,im,{...hero,x:0,y:0});c.restore();
    arch();
    if(!hideUI)cues(t)
  }
