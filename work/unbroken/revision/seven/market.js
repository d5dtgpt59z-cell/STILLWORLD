// Port folk. Every pose is evaluated from the shutter time. Feet plant along
// the quay while the bag, elbows and sleeves follow the body's rotation.
function buildMarket(scene){
 const T=THREE,{cos,sin,PI}=Math;
 const world=new T.Group();scene.add(world);
 const geo=[new T.BoxGeometry(),new T.SphereGeometry(.5,12,9),new T.CylinderGeometry(.5,.5,1,12),new T.CylinderGeometry(.32,.5,1,14),new T.TorusGeometry(.445,.055,6,18),new T.OctahedronGeometry(.5),new T.CylinderGeometry(.47,.5,1,8)];
 // Narrow jaw and swept, pointed locks, both lit in the same space as the quay.
 const face=new T.SphereGeometry(.5,24,18),pos=face.attributes.position;
 for(let q=0;q<pos.count;q++){
  const y=pos.getY(q),z=pos.getZ(q);
  pos.setX(q,pos.getX(q)*(1+.43*Math.min(0,y)));
  pos.setZ(q,z+(z>0?.11*z*(1-4*y*y):0)-.12*y)
 }
 face.computeVertexNormals();
 geo.push(face,new T.CylinderGeometry(.5,.012,1,9),new T.CylinderGeometry(.5,.34,1,16));
 const sizes=[2500,6000,1600,1500,750,500,1100,100,1500,500];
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
  const a=age*(5.42/k)+i,step=(.935*sin(a)-.065*sin(3*a))*walk,bob=.029*(1-step*step)*walk+.007*cos(age*3+i),side=.024*step;
  const coat=coats[i%coats.length],skin=[0xffc18d,0xe39d71,0x985339,0xffc7a0,0xbe714d][i%5],hat=i%4,locks=hair[i%7],skirt=i%3===1,bright=i%2?gold:0xf35237;
  const height=.81+bob,carry=(i%6===0&&!task)||task==='basket';
  oval(0,.012,0,.64,.014,.46,0x55404a);
  for(let j of [-1,1]){
   const lift=Math.max(0,cos(a)*j)*.113*walk,foot=step*.336*j,knee=foot*.5+lift*.93;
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
  B.copy(A);A.multiply(M.makeTranslation(side,bob,0));A.multiply(M.makeRotationY(-step*.122));
  if(skirt){cone(0,.633,0,.647,.508,.522,coat);bar(0,.394,0,.651,.047,.527,bright);box(0,.631,.211,.293,.43,.045,white,.23)}
  else cone(0,.782,0,.51,.28,.394,coat);
  cone(0,1.065,0,.49,.49,.381,coat,PI);oval(0,1.24,0,.552,.238,.358,coat);
  bar(0,.884,0,.474,.088,.382,shoe);box(0,.892,.203,.102,.076,.024,gold);
  for(let u=0;u<3;u++)oval(.047,.978+.086*u,.177,.034,.034,.032,gold);
  box(0,1.103,.184,.062,.616,.043,leather,0,0,-.70);
  oval(-.224,.861,.036,.176,.286,.321,shoe);
  box(-.236,.918,.055,.172,.127,.265,leather);box(-.328,.874,.039,.021,.063,.061,gold);
  for(let j of [-1,1]){
   const wave=task==='wave'&&j===1,handZ=carry?.345:wave?.155:-step*.204*j+.045;
   const handY=carry?1.065:wave?1.51+.12*sin(age*3.5+i):.776+step*step*.086;
   const elbow=wave?1.26:carry?1.006:.999,ez=wave?.067:carry?.1:handZ*.4-.057;
   const hx=j*(wave?.53+.109*sin(5*age+i):carry?.234:.32),mx=j*(wave?.48:.326);
   oval(j*.262,1.217,0,.205,.231,.225,coat);
   function sleeve(x,y,z,u,v,w,r,c){
    const h=Math.hypot(x-u,y-v,z-w),dx=x-u,dy=y-v,dz=z-w;
    bar((x+u)/2,(y+v)/2,(z+w)/2,r,h+.041,r,c,Math.atan2(Math.hypot(dx,dz),dy),Math.atan2(dx,dz))
   }
   sleeve(j*.26,1.22,0,mx,elbow,ez,.17,coat);
   sleeve(mx,elbow,ez,hx,handY,handZ,.133,coat);
   oval(hx,handY,handZ,.146,.089,.142,white);oval(hx,handY+(wave?.085:-.08),handZ+.018,.115,.134,.083,skin);
   if(wave){
    for(let f=-1;f<=2;f++)oval(hx+(f-.5)*.031,handY+.157-.009*f*f,handZ+.021,.031,.104,.036,skin,0,0,-.13*(f-.5));
    oval(hx-.067,handY+.101,handZ+.031,.044,.087,.051,skin,0,0,.63)
   }
  }
  if(carry){
   box(0,1.023,.369,.42,.236,.321,ochre);
   for(let h of [.92,1.115])box(0,h,.369,.461,.045,.352,wood);
   for(let j=-1;j<2;j++)oval(.125*j,1.152,.374,.14,.132,.14,j?gold:0xe04021)
  }
  bar(0,1.332,0,.177,.222,.157,skin);
  const trim=[0xf2c164,0xe9d6ba,0xd64331,0x167b86,0x4b253d][i%5];
  const vendor=task==='wave',style=vendor?3:i%5;
  // Lapels, embroidered shoulder cape, brooch and fastenings.
  if(style===0||style===2){
   cone(0,1.249,0,.783,.198,.521,ink);
   bar(0,1.153,0,.784,.023,.523,gold);
  }else{
   for(const j of [-1,1])box(j*.082,1.225,.176,.104,.284,.044,white,0,j*.33,-j*.52);
   if(vendor)box(0,1.026,.201,.266,.31,.037,white)
  }
  oval(0,1.336,0,.427,.115,.354,trim);
  oval(0,1.286,.196,.091,.091,.043,gold);
  oval(0,1.286,.22,.055,.055,.024,0x029a98);
  for(let j of [-1,1])box(.057*j,1.216,-.215,.08,.323,.027,trim,.36+.14*sin(age*5+j),0,j*.33);
  A.multiply(M.makeTranslation(0,1.38,0)).multiply(M.makeRotationFromEuler(rot.set(-.056+.054*sin(age*2+i),vendor?.18*sin(age*2+i):.32*sin(age*1.52+i),.046*cos(age*2+i)))).multiply(M.makeTranslation(0,-1.38,0));
  part(7,0,1.568,0,.396,.464,.391,skin);
  const strand=(...args)=>part(8,...args),iris=[0x0b5763,0x64361f,0x304384][i%3];
  const blink=Math.min(1,Math.abs(sin(age*.87+i*3.4))*19+.04);
  const highlight=[0x653a44,0x893d28,0xffdf84,0x624060,0xffedc6,0xd87332,0x333652][i%7];
  oval(0,1.624,-.068,.467,.464,.416,locks);
  for(let j of [-1,1]){
   oval(.185*j,1.531,0,.063,.107,.065,skin);
   oval(.211*j,1.49,.018,.031,.048,.031,gold);
   const x=.083*j,y=1.555;
   oval(x,y,.198,.09,.068*blink,.027,white,0,j*.41);
   oval(x,y,.207,.057,.07*blink,.025,iris,0,j*.41);
   oval(x,y+.005,.213,.042,.056*blink,.022,ink,0,j*.41);
   oval(x-.009,y+.015*blink,.225,.019,.019*blink,.012,white);
   oval(x+j*.007,y+.03*blink,.201,.107,.018,.028,ink,0,j*.41,j*.12);
   oval(x,1.62,.187,.094,.017,.025,locks,0,j*.45,j*.16);
   oval(j*.117,1.507,.165,.059,.023,.019,i%5===2?0x944431:0xe58870,0,j*.69);
   strand(j*.181,1.603,.099,.086,.24,.112,locks,-.29,0,-j*.19);
   for(let m=0;m<3;m++)strand(j*(.171+.01*m),1.56,-.045*m,.099,.226+m*.036,.132,locks,.32,0,-j*.19)
  }
  oval(0,1.502,.216,.037,.045,.042,skin);
  for(let j of [-1,1])oval(j*.019,1.45,.193,.046,.013,.014,0x7d3131,0,j*.19,j*.25);
  for(let m=-3;m<=3;m++){
   const y=1.734-.014*Math.abs(m)+.014*cos(m*4+i),x=.047*m;
   strand(x,y,.149-.004*m*m,.102,.202,.113,locks,-.47,0,.41+.25*sin(m+i));
   strand(x-.016,y+.022,.195-.004*m*m,.019,.087,.024,highlight,-.45,0,.44)
  }
  if(style===3||skirt){
   oval(0,1.716,-.24,.251,.24,.216,locks);
   bar(0,1.65,-.244,.222,.044,.215,trim);
   for(let m=0;m<6;m++)oval(.034*cos(m*3)+.014*m*sin(age*4),1.59-m*.064,-.261-.014*m,.141-.009*m,.137,.14,locks);
   oval(0,1.26,-.346,.11,.052,.118,trim);
   for(let j of [-1,1])oval(.19*j,1.69,.128,.078,.099,.072,trim)
  }else if(style===1){
    bar(0,1.748,.008,.682,.034,.679,0xd29149);
    cone(0,1.82,0,.471,.164,.455,0xe1a753);bar(0,1.783,0,.461,.052,.453,trim);
  }else if(style===2){
    oval(0,1.787,-.005,.517,.172,.461,coat,0,0,.147);
    oval(0,1.746,.18,.391,.036,.284,ink);
    oval(0,1.79,.212,.072,.071,.031,gold)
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
     for(let j of [0,2,3]){
      person(++i,sign*([9.3,0,12.35,13.42][j]),1.44,(sign>0?36.53:32.53)-.05*(j%3),j===2?sign*1.35:j===3?-sign*1.35:-sign*.53,.82+.12*cos(j),s,0,j===0?"basket":j===5?"wave":"chat")
     }
     for(let j=0;j<4;j++)person(++i,sign*(8.78+.65*(j%2)),.77,41+j*2.34,-sign*1.46,.874,s,0,j===2?'wave':'basket')
   }
   for(let m of bins){if(m.count>m.instanceMatrix.count)throw Error('crowd batch capacity '+m.count);m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 }
}
