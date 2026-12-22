// Port folk. Every pose is evaluated from the shutter time. Feet plant along
// the quay while the bag, elbows and sleeves follow the body's rotation.
function buildMarket(scene){
 const T=THREE,{cos,sin,PI}=Math;
 const world=new T.Group();scene.add(world);
 const geo=[new T.BoxGeometry(),new T.SphereGeometry(.5,12,9),new T.CylinderGeometry(.5,.5,1,12),new T.CylinderGeometry(.32,.5,1,14),new T.TorusGeometry(.445,.055,6,18),new T.OctahedronGeometry(.5),new T.CylinderGeometry(.47,.5,1,8)];
 const sizes=[2200,4900,1450,1300,750,500,1100];
 const bins=geo.map((g,i)=>{
  const m=new T.InstancedMesh(g,new T.MeshStandardMaterial({roughness:.78,flatShading:i==5||i==6}),sizes[i]);
  m.frustumCulled=false;m.castShadow=m.receiveShadow=true;world.add(m);return m
 });
 const M=new T.Matrix4(),A=new T.Matrix4(),B=new T.Matrix4(),vec=new T.Vector3(),quat=new T.Quaternion(),rot=new T.Euler(),s=new T.Vector3();
 const pigments=new Map();
 function place(x,y,z,angle,k=1){A.makeRotationY(angle).scale(vec.setScalar(k)).setPosition(x,y,z)}
 function part(i,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
  const o=bins[i],n=o.count++;
  M.compose(vec.set(x,y,z),quat.setFromEuler(rot.set(rx,ry,rz,'YXZ')),s.set(w,h,d));
  o.setMatrixAt(n,M.premultiply(A));
  if(!pigments.has(c))pigments.set(c,new T.Color(c));
  o.setColorAt(n,pigments.get(c))
 }
 const box=(...p)=>part(0,...p),oval=(...p)=>part(1,...p),bar=(...p)=>part(2,...p),cone=(...p)=>part(3,...p);
 const ink=0x241930,shoe=0x461f24,leather=0x8c4124,white=0xffefcf,gold=0xffb539,wood=0x904630,ochre=0xc8783f;
 const coats=[0x0c687d,0xc03429,0x2454a1,0xda7530,0x347c65,0x7c3154,0x3b354b,0x9e3053,0x6164ab];
 const hair=[0x3c2132,0x572029,0xffb94d,0x371836,0xe7d7be,0xa5491f,0x151b37];
 function person(i,x,y,z,ang,k,age,walk=1,task=''){
  place(x,y,z,ang,k);
  const a=age*6.18+i,step=sin(a)*walk,bob=.041*Math.abs(step)+.007*cos(age*3+i),side=.024*step;
  const coat=coats[i%coats.length],skin=[0xffc18d,0xe39d71,0x985339,0xffc7a0,0xbe714d][i%5],hat=i%4,locks=hair[i%7],skirt=i%3===1,bright=i%2?gold:0xf35237;
  const height=.81+bob,carry=i%6===0||task==='basket';
  oval(0,.012,0,.64,.014,.46,0x55404a);
  for(let j of [-1,1]){
   const lift=Math.max(0,cos(a)*j)*.142*walk,foot=step*.298*j,knee=foot*.5+lift*.93;
   const limb=(u,v,w,b,r,c)=>{
    const h=v-b,d=u-w;
    bar(.112*j,(v+b)*.5,(u+w)*.5,r,Math.hypot(h,d)+.065,r,c,Math.atan2(d,h))
   };
   limb(.01,height,knee,.44+lift*.52,.185,ink);
   limb(knee,.44+lift*.52,foot,.135+lift,.133,skirt?white:0x374464);
   cone(.112*j,.205+lift,foot,.17,.23,.17,shoe);
   bar(.112*j,.302+lift,foot,.169,.045,.17,leather);
   oval(.112*j,.097+lift,foot+.056,.18,.17,.315,shoe,.13*lift);
  }
  B.copy(A);A.multiply(M.makeTranslation(side,bob,0));
  if(skirt){cone(0,.633,0,.647,.508,.522,coat);bar(0,.394,0,.651,.047,.527,bright);box(0,.631,.211,.293,.43,.045,white,.23)}
  else cone(0,.782,0,.51,.28,.394,coat);
  cone(0,1.065,0,.49,.49,.381,coat,PI);oval(0,1.24,0,.552,.238,.358,coat);
  bar(0,.884,0,.474,.088,.382,shoe);box(0,.892,.203,.102,.076,.024,gold);
  for(let u=0;u<3;u++)oval(.047,.978+.086*u,.177,.034,.034,.032,gold);
  box(0,1.103,.184,.062,.616,.043,leather,0,0,-.70);
  oval(-.224,.861,.036,.176,.286,.321,shoe);
  box(-.236,.918,.055,.172,.127,.265,leather);box(-.328,.874,.039,.021,.063,.061,gold);
  for(let j of [-1,1]){
   const wave=task==='wave'&&j===1,handZ=carry?.345:wave?.155:-step*.259*j+.045;
   const handY=carry?1.065:wave?1.74+.055*sin(age*6):.776+step*step*.086;
   const elbow=wave?1.439:carry?1.006:.999,ez=wave?.067:carry?.1:handZ*.4-.057;
   const hx=j*(wave?.5+.096*sin(7*age):carry?.234:.32),mx=j*(wave?.48:.326);
   oval(j*.262,1.217,0,.205,.231,.225,coat);
   function sleeve(x,y,z,u,v,w,r,c){
    const h=Math.hypot(x-u,y-v,z-w),dx=x-u,dy=y-v,dz=z-w;
    bar((x+u)/2,(y+v)/2,(z+w)/2,r,h+.041,r,c,Math.atan2(Math.hypot(dx,dz),dy),Math.atan2(dx,dz))
   }
   sleeve(j*.26,1.22,0,mx,elbow,ez,.17,coat);
   sleeve(mx,elbow,ez,hx,handY,handZ,.133,coat);
   oval(hx,handY,handZ,.157,.171,.154,white);oval(hx,handY+(wave?.108:-.08),handZ+.018,.126,.169,.139,skin)
  }
  if(carry){
   box(0,1.023,.369,.42,.236,.321,ochre);
   for(let h of [.92,1.115])box(0,h,.369,.461,.045,.352,wood);
   for(let j=-1;j<2;j++)oval(.125*j,1.152,.374,.14,.132,.14,j?gold:0xe04021)
  }
  bar(0,1.332,0,.177,.222,.157,skin);
  oval(0,1.335,0,.442,.151,.376,bright);box(.133,1.256,-.219,.108,.334,.047,bright,.43,-.18,.33);
  A.multiply(M.makeRotationY(.31*sin(age*1.52+i)));
  oval(0,1.567,0,.451,.495,.436,skin);
  oval(0,1.637,-.063,.502,.462,.455,locks);
  for(let j of [-1,1]){
   oval(.212*j,1.54,0,.069,.127,.086,skin);
   oval(.091*j,1.56,.195,.048,.065,.029,ink);
   oval(.095*j,1.574,.208,.016,.018,.01,white);
   box(.093*j,1.623,.191,.078,.019,.02,locks,0,0,j*.11);
   oval(.16*j,1.662,.099,.122,.224,.144,locks,0,0,j*.24)
  }
  oval(0,1.502,.209,.052,.056,.054,skin);
  oval(0,1.449,.181,.072,.019,.015,0x983728);
  for(let m=-2;m<3;m++)oval(m*.069,1.733-.018*Math.abs(m),.121,.116,.213,.131,locks,-.36,0,-.54);
  if(skirt)oval(0,1.514,-.268,.205,.432,.217,locks,-.46,0,.29*sin(age*4));
  if(hat){
    const c=hat===2?0xd29149:hat===1?ink:coat;
    bar(0,1.743,.03,hat===2?.711:.54,.033,hat===2?.734:.571,c);
    cone(0,1.819,0,.514,.161,.469,c);bar(0,1.778,0,.527,.048,.486,bright);
    oval(0,1.787,.246,.062,.073,.02,gold)
  }
  A.copy(B)
 }
 function stall(sign,z,i,t){
  place(sign*9.44,1.44,z,-sign*PI*.5);
  const shade=[0xc33034,0x057b85,0xd57229,0x4162a8][i%4];
  for(let j of [-1,1]){
   bar(j*1.12,1.134,0,.076,2.29,.076,wood);
   oval(j*1.12,2.325,0,.145,.164,.145,gold);
   for(let h of [.11,.76,1.99,2.24])bar(j*1.12,h,0,.099,.055,.099,gold)
  }
  box(0,.394,0,2.23,.788,.71,wood);
  for(let j=-5;j<=5;j++){
   box(j*.2,.42,.37,.193,.736,.04,j%2?ochre:leather);
   box(j*.223,2.161,0,.222,.065,1.43,j%2?white:shade,.15);
   box(j*.223,1.964,.68,.221,.191,.051,j%2?white:shade);
   oval(j*.223,1.868,.68,.221,.154,.054,j%2?white:shade)
  }
  box(0,.81,0,2.48,.092,.878,ochre);
  for(let j=-1;j<=1;j++){
   box(j*.761,.896,0,.73,.15,.674,0x71372a);
   for(let a=-2;a<=2;a++)for(let b=-1;b<=1;b++){
    let c=[0x8bc53f,0xec4223,0xffab23,0x71317a][(i+j+1)%4];
    oval(j*.76+a*.129,1.028+.032*sin(a*3+b),b*.18,.136,.155,.148,c)
   }
  }
 }
 return (s)=>{
   world.visible=s>4.5;if(!world.visible)return;
   for(let m of bins)m.count=0;
   let i=0;
   for(let sign of [-1,1]){
     const front=sign<0?24.8:35.9;
     for(let z of [front,front-9,front-18]){
      stall(sign,z,i++,s);
      person(7+i,sign*10.04,1.44,z,-sign*1.57,.968,s,0,'wave')
     }
     for(let h=0;h<2;h++)for(let k=0;k<10;k++){
      const n=++i,d=h===0?1:-1,span=sign>0?61:57;
      const z=(span*3+k*span/10+d*(s-12)*1.16+sign*1.3)%span-25;
      person(n,sign*(h?11.065:10.58),1.44,z,h?PI:0,.86+.157*(.5+.5*sin(n*7.813)),s)
     }
     for(let j=0;j<6;j++){
      person(++i,sign*(9.3+1.81*j),1.44,sign>0?36.51:32.52,.36*sin(j),.866,s,0,j%2?'wave':'basket')
     }
     for(let j=0;j<4;j++)person(++i,sign*(8.04+.55*(j%2)),.77,41+j*2.34,-sign*1.46,.874,s,0,j===2?'wave':'basket')
   }
   for(let m of bins){if(m.count>m.instanceMatrix.count)throw Error('crowd batch capacity '+m.count);m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 }
}
