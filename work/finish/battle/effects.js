  // Late guardians use the same action clock as the painted poses. Ropes
  // follow the head, paper leaves the scales, and Recall folds back on itself.
  function guardianCast(a,q,x,y,floor,pins){
    const key=a.key,[sx,sy]=pins.bell||pins.eye||[232,193];
    const targets=a.intent.area?slots.map(([u,v])=>[u,v-68,v]):[[x,y,floor]];
    const pulse=hold(q,-.32,-.085,.04,.38),hit=hold(q,-.048,0,.065,.28);
    if(key==='tug'||key==='breakers'){
      surge(q,key==='tug'?'surge':'spume',x,y,floor);
      if(key==='tug'&&pulse>0){
        const path=[];
        for(let j=0;j<=38;j++){
          const u=j/38;path.push([mix(sx,x,u),mix(sy,y,u)-sin(u*PI)*49+9*sin(q*27+u*12),3*pulse])
        }
        blade(path,'#8e1822','#ec5346','#ffba74')
      }
    }else if(key==='sap'||key==='seeds'){
      for(const [X,Y] of targets){
        for(let i=0;i<13;i++){
          const u=step(q,-.45+i*.017,.016),v=step(q,.02,.39);
          const xx=key==='sap'?mix(X,sx,v):X+40*cos(11*i+q*4);
          const yy=key==='sap'?mix(Y,sy,v)-98*sin(PI*v):mix(83+i%4*19,Y,u);
          const angle=i*2.41+u*3+v*6;
          shard(xx+cos(angle)*(1-v)*28,yy+sin(angle)*(1-v)*36,12*pulse,angle,'#219463','#fdff81')
        }
        starburst(X,Y,hit,'#97fd68')
      }
    }else if(key==='vent'||key==='steam'){
      for(const [X,Y,F] of targets){
        for(let j=0;j<17;j++){
          const u=step(q,-.22+.012*j,.25+.012*j),v=sin(u*PI);
          const xx=X+cos(u*4+j*7)*42,yy=F-194*u;
          if(key==='steam')fireTongue(xx,yy,v*(14+j%5*3),13*cos(j),j+q*11);
          else light(xx,yy,16+u*45,'#a0fffc',.16*v)
        }
        starburst(X,Y,hit,key==='vent'?ice:'#ff9319')
      }
    }else if(key==='auger'||key==='express'){
      ground(q,226,354,x,floor,key==='express');
      chips(q,212,355,x,floor,key==='express');
      for(let j=0;j<3;j++)gear(x-32-53*j,y+j*8,(26-j*2)*pulse,q*11+j);
      starburst(x,y,hit,key==='auger'?ice:gold)
    }else if(key==='weigh'||key==='appeal'){
      ticket(q,key==='weigh'?'punch':'audit',x,y,pins.bell);
      if(key==='weigh')for(let j=0;j<2;j++){
        const XX=x+(j?1:-1)*41,u=step(q,-.35,0);
        streak(XX,111,XX,mix(112,y,u),pulse*5,'#d59cff',gold)
      }
    }else if(key==='keyring'||key==='deadbolt'){
      for(const [X,Y] of targets)turnkey(q,sx,sy,X,Y)
    }else{
      for(const [X,Y] of targets){
        const u=ramp(q,-.47,-.01),v=ramp(q,.04,.43);
        const cx=mix(sx,X,u-v),cy=mix(sy,Y,u-v)-52*sin((u-v)*PI);
        for(let j=0;j<12;j++){
          const angle=TAU*j/12+(key==='recall'?-q:q)*3.5;
          const radius=26+49*(1-pulse);
          gleam(cx+radius*cos(angle),cy+radius*sin(angle),pulse*(j%3?4:9),gold);
          if(j===0||j===7)streak(cx,cy,cx+cos(angle)*25,cy+sin(angle)*25,pulse*3,warm)
        }
        starburst(X,Y,hit,key==='roll'?ice:gold)
      }
    }
  }
