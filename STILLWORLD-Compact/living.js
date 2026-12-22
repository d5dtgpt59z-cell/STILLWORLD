// The tide, winds and market streets. Native painting coordinates, in the
// same clock and camera as the field actors. No separate animation loop.
window.LivingScene=function(api,id){
  'use strict';
  const {c,im}=api,plate=window.StillTiles?.frame(im,id)??im[id],bay=id==='bay',road=id==='district';
  const {round:R,floor:F,sin,cos,max,min,hypot,PI}=Math;
  const fit=u=>max(0,min(1,u)),ease=u=>u*u*(3-2*u);
  const air=bay?[
    [455,506,1],[478,506,.62],[240,491,.73],[116,462,.62],
    [554,138,.83],[576,138,.56],[803,16,.52],[1095,31,.62],[1276,15,.53]
  ]:road?[
    [207,465,.49],[285,390,.48],[424,384,.49],[165,345,.41],[214,352,.36],
    [605,108,.35],[657,55,.41],[815,126,.43]
  ]:[
    [151,311,1],[1591,130,.9],[1584,409,1.2],[1124,48,.72]
  ];
  // Each swatch covers the tips of a single tree, hedge, or climbing vine.
  // Hold the root in place. Upper leaves catch the gust first. The wind
  // reaches the opposite bank a little later than the open headland.
  const boughs=bay?[
    [106,88,25,50],[189,278,17,26],[218,262,25,21],[265,233,22,21],
    [263,145,35,21],[234,158,13,24],[414,146,26,26],[458,169,24,22],
    [547,108,20,17],[574,96,15,13],[454,97,25,15],[715,110,19,14],
    [757,128,18,18],[612,191,30,13],[313,482,22,12],[414,453,15,13],
    [214,495,41,20],[324,424,20,19],[390,406,15,15],[149,407,21,18],
    [190,370,17,22],[564,493,26,24],[614,501,29,17],[51,405,19,14]
  ]:road?[
    [795,96,35,25],[711,141,33,29],[671,142,25,23],[560,164,26,25],[501,166,20,15],
    [457,16,13,21],[367,171,14,28],[272,131,16,24],[292,228,17,32],[310,251,17,29],
    [180,147,20,16],[139,180,20,20],[449,187,22,13],[462,211,15,26],[335,332,23,16],
    [394,347,42,25],[465,324,24,15],[373,360,24,18],[568,332,16,24],[546,350,12,22],
    [313,406,12,23],[393,453,29,21],[445,473,25,18],[694,447,24,16],[736,410,17,30],
    [798,202,24,21],[842,74,26,14],[524,139,18,15],[237,438,18,18],[159,440,19,16],
    [321,509,16,23],[830,222,17,16],[599,153,19,27],[354,430,24,16]
  ]:[
    [15,60,28,59],[145,94,31,49],[160,146,19,17],[112,378,21,21],[231,334,17,18],
    [165,437,19,36],[45,415,35,19],[229,463,31,15],[304,464,20,13],[350,468,18,31],
    [323,495,30,17],[294,212,17,13],[407,216,21,15],[314,279,18,21],[455,269,17,18],
    [612,472,29,38],[656,493,22,24],[751,441,27,41],[793,403,17,29],[840,381,24,18],
    [930,353,18,20],[873,170,21,17],[892,51,23,42],[534,247,22,21],[746,520,27,18],
    [564,486,26,15],[32,326,26,45],[149,280,22,16]
  ];
  const unit=plate.width/962;
  const leaves=boughs.map(([x,y,w,h],i)=>{
    x=R(x*unit);y=R(y*unit);w=R(w*unit);h=R(h*unit);
    const path=new Path2D();
    // Irregular edges break the glint up into small pixel clusters.
    for(let j=0;j<28;j++){
      const a=PI*j/14,k=.91+.08*cos(i*2.7+j*71);
      path.lineTo(R(x+cos(a)*w*k),R(y+sin(a)*h*k))
    }
    path.closePath();
    return {x,y,w,h,path}
  });
  // The sea is made of short wave trains. Draw from the original reflection
  // under each crest. Keep the jetty, posts, boat and exposed rocks dry.
  const ripples=bay?[
    [1325,582,142,76],[1505,582,159,142],[1288,672,202,51],[1322,718,148,54],
    [1412,643,240,49],[1207,780,182,67],[1310,775,95,57],[1520,825,114,40],
    [1082,665,87,21],[1161,677,111,62],[1103,648,150,18],[10,128,77,68],
    [7,213,96,54],[60,65,95,65],[1556,106,107,41]
  ]:road?[
    [202,644,90,33],[302,636,88,37],[308,571,46,24],[112,720,82,83],[8,535,42,280],
    [1412,654,70,28],[1526,506,36,35],[1484,452,70,33],[1530,217,36,50],
    [1514,320,58,46],[1369,748,74,34],[1500,732,68,29],[1478,846,83,29],
    [28,18,105,30],[15,213,28,88],[32,314,60,26],[1517,130,36,16]
  ]:[];
  // Harvest rows. Keep fences and paths beyond the cut, and send the
  // same breeze through the pennants at Redpost and on both bridge towers.
  const plots=road?[
    [560,379,723,438,[[562,404],[656,382],[682,384],[692,396],[724,411],[596,436]]],
    [613,421,839,484,[[613,448],[748,421],[839,443],[698,482],[655,478]]],
    [696,690,843,751,[[697,724],[781,690],[840,702],[813,751]]],
    [998,668,1155,733,[[998,712],[1091,668],[1155,674],[1067,733]]],
    [1080,686,1222,752,[[1080,736],[1158,686],[1222,697],[1160,752]]]
  ].map(([x,y,X,Y,vertices])=>{
    const path=new Path2D();
    for(const [u,v] of vertices)path.lineTo(u,v);
    path.closePath();
    return {x,y,X,Y,path}
  }):[];
  const flags=[[943,673],[1377,465],[1605,460]];
  function harvest(t,visible){
    for(const {x,y,X,Y,path} of plots){
      if(!visible(x,y,X-x,Y-y))continue;
      c.save();c.clip(path);
      for(let i=x;i<X;i+=6){
        const gust=cos(t*2.92-.031*i-.016*y);
        const dx=R(2.74*gust+sin(t*4-.07*i)),dy=R(1.3*gust);
        c.drawImage(plate,i-dx,y-dy,6,Y-y,i,y,6,Y-y);
      }
      c.restore()
    }
    for(const [x,y] of flags){
      if(!visible(x,y,50,45))continue;
      for(let i=0;i<48;i+=2){
        const k=i/46,beat=t*5.8-i*.177+x;
        const dy=R(k*(4.1*sin(beat)+1.5*cos(2*beat)));
        if(dy)c.drawImage(plate,x+i,y-5-dy,2,36,x+i,y-5,2,36)
      }
    }
  }
  // Small rolling curls, with the wind taking their tops to the east.
  function plume(x,y,k,t){
    const a=t*(.265+.06*(1-k))+x*.127;
    for(let i=9;i>=0;i--){
      const u=(a+i*.1)%1,q=u*u,alpha=.68*(1-u)**1.12;
      if(alpha<.025)continue;
      const gust=.68+.27*cos(t*1.5+x-3*u);
      const px=R(x+k*(64*q*gust+13*u*sin(7*u+t*.68+y)));
      const py=R(y-k*(109*u+3*sin(5*u+a)));
      const r=R((5+u*20)*k);
      // Offset lobes make one lifting column rather than isolated puffs.
      for(let j=0;j<3;j++){
        const xx=px+R((j-1)*r*.69),yy=py+R(r*(.39*cos(j*4+a-6*u)+.3*(j===0)));
        const w=R(r*(j===1?.88:.55)),h=R(w*.87);
        c.globalAlpha=alpha*(j===1?.88:.52);
        c.fillStyle=bay?'#c5c8d7':'#afaabb';
        c.fillRect(xx-w,yy-R(h*.46),w*2,h+2);
        c.fillStyle=bay?'#e5e2ec':'#d8cecb';
        c.fillRect(xx-w,yy-R(h*.5),w*2,h);
        c.fillRect(xx-R(w*.75),yy-h,R(w*1.5),R(h*.52));
        c.fillStyle='#fff5dd';c.fillRect(xx-R(w*.5),yy-h-R(k*2),w,max(1,R(4*k)));
        c.fillRect(xx-R(w*.72),yy-h+R(k*2),max(1,R(w*.38)),max(1,R(h*.48)));
        c.fillStyle='#adabb9';c.fillRect(xx-R(.78*w),yy+R(.45*h),R(1.4*w),R(.27*h));
      }
    }
  }
  // In Cinderwick the flue smoke bends in the wind but supper is
  // caught mid-breath. The fly is held a few pixels short of the bowl.
  function stillLife(){
    c.save();
    for(let i=0;i<2;i++)for(let j=0;j<19;j++){
      const x=R(411+7*i+(1.1+j*.12)*sin(j*.39+i*2)),y=618-j*2;
      c.fillStyle='#fff4cf';c.globalAlpha=.72*(1-j/19);
      c.fillRect(x,y,2,2);c.globalAlpha*=.38;c.fillRect(x-1,y,5,2)
    }
    c.globalAlpha=1;c.fillStyle='#614c6b';c.fillRect(419,601,7,1);
    c.fillRect(420,598,2,3);c.fillRect(424,597,2,3);
    c.fillStyle='#d4ffff';c.fillRect(420,598,1,2);c.fillRect(424,598,1,2);
    c.fillStyle='#28142d';c.fillRect(421,600,3,3);c.fillRect(420,601,2,2);
    c.fillStyle='#88cc8b';c.fillRect(422,600,1,1);c.restore()
  }
  function paint(t,ox,oy,z){
    if(id==='works')stillLife();
    if(api.reduced)return;
    const left=ox/z,top=oy/z,right=(ox+960)/z,bottom=(oy+540)/z;
    const visible=(x,y,w,h)=>x+w>left&&x-w<right&&y+h>top&&y-h<bottom;
    c.save();c.imageSmoothingEnabled=z<1;
    for(const [x,y,w,h] of ripples){
      if(!visible(x,y,w,h))continue;
      const turn=1.71*t+.059*x;
      for(let j=0;j<h;j+=4){
        const phase=turn+.21*j;
        const sway=R((road?2.4:4.7)*sin(phase)*cos(.071*j+t)),u=R(1.16*cos(phase));
        if(!sway&&!u)continue;
        const begin=R(5+sin(.31*j)*5),end=R(w-5+cos(.25*j)*5);
        c.globalAlpha=.63+.24*cos(.17*j+t*.9);
        c.drawImage(plate,x+begin+sway,y+j+u,end-begin,3,x+begin,y+j,end-begin,3);
      }
    }
    c.globalAlpha=1;
    for(const {x,y,w,h,path} of leaves){
      if(!visible(x,y,w,h))continue;
      const wave=t*2.17-x*.012+y*.008;
      const wind=sin(wave)*(.68+.41*cos(t*.96-x*.006))+.25*sin(4.1*t+y*.29);
      c.save();c.clip(path);
      for(let i=0;i<5;i++){
        const a=R(h*i*.4),b=R(h*(i+1)*.4),k=1-.2*i;
        const dx=R(k*(road?2.9:4.1)*wind),dy=R(.85*k*sin(wave*1.78));
        if(dx||dy)c.drawImage(plate,x-w-dx,y-h+a-dy,w*2,b-a,x-w,y-h+a,w*2,b-a)
      }
      c.restore()
    }
    if(road)harvest(t,visible);
    for(const [x,y,k] of air)if(visible(x,y,76,123))plume(x,y,k,t);
    c.restore()
  }
  // Routes stay on the harbor's inhabited side. The jetty is deserted.
  // The apple seller walks between the cottages, the fisherman crosses
  // the square and stops twice to look down the road toward the lighthouse.
  function routine(type,points,speed,delay,size){
    const legs=[];let total=0;
    for(let i=0;i<points.length;i++){
      const [x,y,pause,look]=points[i],[xx,yy]=points[(i+1)%points.length];
      const dx=xx-x,dy=yy-y,len=hypot(dx,dy),duration=len/speed;
      const dir=Math.abs(dx)>Math.abs(dy)?dx>0?'E':'W':dy>0?'S':'N';
      legs.push({x,y,dx,dy,start:total,pause,look,dir,len,duration});
      total+=pause+duration
    }
    let sidestep=null;
    return (time,hero,open)=>{
      const t=(time+delay)%total;
      let i=legs.length-1;
      while(i&&t<legs[i].start)i--;
      const leg=legs[i],u=t-leg.start-leg.pause;
      const dist=max(0,u/leg.duration);
      let x=leg.x+leg.dx*dist,y=leg.y+leg.dy*dist;
      const dir=u<0?leg.look:leg.dir;
      const frame=u<=0?0:1+F(dist*leg.len/(47*size)*16)%16;
      // Yield a little room without blocking a doorway or steering the player.
      const d=hypot(hero.x-x,hero.y-y);
      if(d>=76||api.reduced)sidestep=null;
      else{
        if(!sidestep){
          // Choose the freer side of the lane once, and hold that
          // shoulder while passing. The cobble edge bounds the step.
          const lateral=Math.abs(leg.dx)>Math.abs(leg.dy)?[0,1]:[1,0];
          const side=(x-hero.x)*lateral[0]+(y-hero.y)*lateral[1]<0?-1:1;
          sidestep=lateral.map(q=>q*side);
          if(!open(x+sidestep[0]*24,y+sidestep[1]*24))
            sidestep=sidestep.map(q=>-q)
        }
        let step=ease(fit((76-d)/56))*32;
        while(step>0&&!open(x+sidestep[0]*step,y+sidestep[1]*step))step-=2;
        x+=max(0,step)*sidestep[0];y+=max(0,step)*sidestep[1]
      }
      return {x:R(x),y:R(y),dir,frame,type,size}
    }
  }
  const locals=bay?[
    routine(0,[[588,476,2.6,'N'],[748,507,1.7,'W'],[818,593,3.4,'S'],[750,491,0],[658,447,2,'N']],43,3.95,.9),
    routine(1,[[834,400,3.7,'S'],[900,315,1.2,'N'],[1126,269,4.6,'N'],[980,318,0],[897,372,1,'W']],47,1.65,.87)
  ]:[];
  function crowd(t,hero,open){
    if(!im.residents)return [];
    TownCast.follow(hero);return locals.map(f=>f(t,hero,open))
  }
  function resident({x,y,dir,frame,type,size}){
    const row=(dir==='N'?2:dir==='S'?0:1)+type*3;
    c.save();c.translate(x,y);c.imageSmoothingEnabled=false;
    c.scale((dir==='E'?-1:1)*size,size);
    c.fillStyle='rgba(28,15,36,.32)';c.beginPath();c.ellipse(0,0,20,5,0,0,2*PI);c.fill();
    c.fillStyle='rgba(11,9,27,.33)';c.fillRect(-12,-2,24,3);
    if(frame||dir==='N')c.drawImage(im.residents,frame*64,row*96,64,96,-32,-90,64,96);
    else TownCast.draw(c,im,'residents',row,-32,-90,64,96,x,y);c.restore()
  }
  return {paint,crowd,resident}
};
