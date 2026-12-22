  // Attack silhouettes double as warnings. Single hits travel from the rig
  // to the named ally, party attacks fall on each occupied lane together.
  function trialCast(key,q,sx,sy,targets,pulse,hit){
    if(!pulse)return;
    const u=ramp(q,-.3,0),v=step(q,0,.34);
    for(const [x,y] of targets){
      const ax=targets.length>1?x-47:sx,ay=targets.length>1?50:sy;
      const X=mix(ax,x,u),Y=mix(ay,y,u);
      let tint='#ffd75a';
      if(key==='mallet'||key==='sawdust'){
        const r=(key==='mallet'?47:32)*pulse;
        tint='#fc772c';
        const cy=y-154*(1-u*u)+44*v;
        for(let i=0;i<12;i++){
          const a=i*TAU/12-q*14;
          shard(x+cos(a)*(r+78*v),cy+sin(a)*(r+78*v),14*pulse,a+.68,tint,warm)
        }
        gear(x,cy,r,-q*14);
        streak(x,cy-r,x,cy-84,5*pulse,tint)
      }else if(key==='crosswind'||key==='whiteout'){
        tint='#86e8ff';
        for(const side of [-1,1]){
          const path=[];
          for(let j=0;j<=28;j++){
            const t=j/28,h=u*t;
            const xx=mix(ax,x,h)+64*v,yy=mix(ay,y,h)+side*sin(h*PI)*(54+16*sin(t*8+q*19));
            path.push([xx,yy,pulse*t*6]);
            if(j%4===1)shard(xx,yy+14*side,10*pulse,j+q*14,'#2878e4',white)
          }
          blade(path,'#278ada',tint)
        }
      }else if(key==='tariff'||key==='mailbag'){
        const cy=y-142*(1-u)+59*v;
        for(let i=0;i<7;i++){
          const a=i*2.41+q*7;
          const xx=x+cos(a)*(24+i*6),yy=cy+31*sin(a)-9*i;
          p.save();p.translate(xx,yy);p.rotate(a);p.globalAlpha*=pulse;
          polygon([-14,-9,14,-9,14,9,-14,9],'#ffeda8');
          polygon([-14,-9,14,-9,0,3],'#bd7721');polygon([-14,-9,14,-9,0,0],white);
          shard(0,2,6,0,'#912535','#eb6544');
          p.restore()
        }
        streak(x,cy-23,x,cy,18*pulse,tint)
      }else if(key==='wick'||key==='embers'){
        tint='#ee72ff';
        for(let j=0;j<13;j++){
          const a=q*16+j*TAU/13,r=(76*(1-u)+28+33*v);
          const xx=X+cos(a)*r,yy=Y+sin(a)*r*.76-98*v;
          streak(xx,yy,xx+12*sin(a),yy-29,5*pulse,'#8f42c7',tint);
          gleam(xx,yy,8*pulse,warm,1.76)
        }
      }else if(key==='kickback'||key==='bleed'){
        tint='#6effca';
        streak(ax,ay,X,Y,6*pulse,'#01a299',tint);
        for(const side of [-1,1]){
          const xx=X+side*(34+v*51);
          gear(xx,Y,34*pulse,side*q*13);
          gleam(xx,Y,24*pulse,tint)
        }
      }else if(key==='overtone'||key==='bass'){
        tint='#d7a4ff';
        for(const side of [-1,1]){
          const path=[];
          for(let j=0;j<=64;j++){
            const t=j/64,h=u*t;
            const xx=mix(sx,x,h),yy=mix(sy,y,h)+side*37*sin(q*27+t*24);
            path.push([xx,yy,3*pulse]);
            if(j%8===2)gleam(xx,yy,9*pulse,tint,1.75)
          }
          blade(path,'#51289b',tint)
        }
      }else if(key==='dredge'||key==='washout'){
        tint='#5fe4ec';
        for(let j=0;j<11;j++){
          const h=u*j/11;
          const xx=mix(ax,X,j/11),yy=mix(ay,Y,j/11)+58*sin(h*PI);
          shard(xx,yy,11*pulse,j*.2+q*4,'#3982b4',tint)
        }
        const path=[];
        for(let i=0;i<=23;i++){
          const a=-PI*.5+i*.2;
          path.push([X+31*cos(a),Y+31*sin(a),pulse*(23-i)*.34])
        }
        blade(path,'#204b89',tint)
      }else{
        tint='#a2b9ff';
        for(const side of [-1,1]){
          const path=[];
          for(let j=0;j<=44;j++){
            const h=j/44,m=u*h*2-1;
            const xx=x+62*m+side*12,yy=y+(44*sin(m*4)-21*m)*side-38*v;
            path.push([xx,yy,sin(h*PI)*pulse*8]);
            if(j%6===3)shard(xx,yy+25*side,6*pulse,j,'#12152d',tint)
          }
          blade(path,tint,'#11142c','#29315e')
        }
      }
      starburst(x,y,hit,tint)
    }
  }
