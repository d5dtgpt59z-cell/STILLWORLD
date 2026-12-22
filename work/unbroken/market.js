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
 // Quarter-turn swept locks with an asymmetric taper down to the tip.
 const curl=new T.CylinderGeometry(.5,.5,1,10,16),verts=curl.attributes.position;
 for(let q=0;q<verts.count;q++){
   let t=.5-verts.getY(q),r=Math.pow(1-t,.74)*(.68+1.4*t);
   verts.setX(q,verts.getX(q)*r+.56*Math.sin(t*4.5));
   verts.setZ(q,verts.getZ(q)*r+.2*Math.sin(t*3.14))
 }
 curl.computeVertexNormals();geo.push(curl);sizes.push(1500);
 // Tubular engraving, emissive eye glass and polished metal in separate batches.
 geo.push(geo[1],geo[1]);sizes.push(700,50);sizes[1]=8200;sizes[2]=5200;
 const bins=geo.map((g,i)=>{
  const m=new T.InstancedMesh(g,new T.MeshStandardMaterial({roughness:i===11?.26:.78,metalness:i===11?.39:0,emissive:i===12?0xffaa32:0,emissiveIntensity:1.9,flatShading:i==5||i==6}),sizes[i]);
  m.frustumCulled=false;m.castShadow=m.receiveShadow=true;world.add(m);return m
 });
 const shadowCanvas=document.createElement("canvas");shadowCanvas.width=shadowCanvas.height=64;
 const pen=shadowCanvas.getContext("2d"),fade=pen.createRadialGradient(32,32,1,32,32,32);
 fade.addColorStop(0,"rgba(255,255,255,.7)");fade.addColorStop(1,"rgba(255,255,255,0)");
 pen.fillStyle=fade;pen.fillRect(0,0,64,64);
 const shadeMesh=new T.InstancedMesh(new T.PlaneGeometry().rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}),4);
 shadeMesh.frustumCulled=false;bins.push(shadeMesh);world.add(shadeMesh);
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
 const brass=(...p)=>part(11,...p);
 function thread(c,r,points,taper=0){
  for(let v=1;v<points.length;v++){
   const p=points[v-1],q=points[v],x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2];
   const d=r*(1-taper*(v-1)/(points.length-1));
   bar(p[0]+x*.5,p[1]+y*.5,p[2]+z*.5,d,Math.hypot(x,y,z)+d*.31,d,c,Math.atan2(Math.hypot(x,z),y),Math.atan2(x,z))
  }
 }
 const arc=(n,f)=>Array.from({length:n+1},(_,v)=>f(v/n));
 function person(i,x,y,z,ang,k,age,walk=1,task=''){
  place(x,y,z,ang,k);
  const a=age*(5.42/k)+i,step=(.935*sin(a)-.065*sin(3*a))*walk,bob=.029*(1-step*step)*walk+.007*cos(age*3+i),side=.024*step;
  const venn=task==='venn',sable=task==='sable',hero=venn||sable;
  const coat=hero?0x412338:coats[i%coats.length],skin=hero?0xffb983:[0xffc18d,0xe39d71,0x985339,0xffc7a0,0xbe714d][i%5],hat=i%4,locks=venn?0x201637:sable?0x912019:hair[i%7],skirt=!hero&&i%3===1,bright=i%2?gold:0xf35237;
  const height=.81+bob,carry=(i%6===0&&!task)||task==='basket';
  if(hero)part(13,0,.033,0,1.12,.003,.712,0x392030);
  else oval(0,.012,0,.64,.014,.46,0x55404a);
  for(let j of [-1,1]){
   const lift=Math.max(0,cos(a)*j)*.113*walk,foot=hero?.063*j:step*.336*j,knee=foot*.5+lift*.93;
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
   const wave=task==='wave'&&j===1,handZ=sable&&j===1?.31:carry?.345:wave?.155:-step*.204*j+.045;
   const handY=sable&&j===1?1.018:carry?1.065:wave?1.51+.12*sin(age*3.5+i):.776+step*step*.086;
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
  const vendor=task==='wave',style=vendor?3:i%5;
  const ribbon=[0xf2c164,0xe9d6ba,0xd64331,0x167b86,0x4b253d][i%5];
  if(hero){
   const cloth=venn?0xb50929:0x005269,edge=venn?0xfd3533:0x0798a4;
   // Trouser seams, straps and glove plates.
   for(let j of [-1,1]){
    for(let k=0;k<3;k++){
     oval(.112*j,.46+k*.034,.118+j*.021,.157,.033,.055,k===1?leather:ink);
     box(.112*j,.301+k*.083,.099+.05*j,.068,.045,.023,gold);
     box(.112*j,.301+k*.083,.113+.05*j,.044,.024,.014,shoe)
    }
    oval(j*.113,.114,.241+.063*j,.168,.093,.073,leather);
    bar(j*.323,.888,j===1&&sable?.26:.032,.175,.114,.172,shoe);
    for(let q of [-1,1])bar(j*.323,.888+q*.052,j===1&&sable?.26:.032,.179,.021,.181,gold);
    for(let q=0;q<5;q++)brass(j*.186,.79+q*.066,.145,.027,.027,.03,gold)
   }
   for(let k=-2;k<=2;k++)box(.09*k,.885,.19-.012*k*k,.062,.111,.047,k===0?gold:leather,0,k*.21);
   box(0,.884,.221,.056,.069,.021,ink);
   // Split cloak, folded cowl, engraved solar clasp and brass boot buckles.
   for(let j of [-1,1]){
    for(let v=0;v<4;v++){
     const wind=.12*sin(age*4+v*.4+j);
     oval(j*(.33-v*.072),.846,-.117-v*.073,.25,1.21,.165,v%2?cloth:venn?0x820f26:0x07384c,.31+wind,0,j*.19+wind);
    }
    for(let b=0;b<2;b++){
     bar(j*.112,.32+b*.081,.043*j,.185,.068,.188,leather);
     box(j*.112,.32+b*.081,.092+.043*j,.052,.038,.012,gold)
    }
    oval(j*.202,1.22,.073,.56,.216,.482,cloth,0,j*.42,-j*.48);
    oval(j*.209,1.18,.102,.557,.051,.491,venn?edge:gold,0,j*.42,-j*.48);
   }
   for(let v=0;v<4;v++)oval(0,1.212+v*.053,.045,.759-v*.037,.162,.537,v%2?cloth:edge,0,0,v%2?.21:-.21);
   // Stitched folds radiate from the clasp across the cowl.
   for(let q=0;q<5;q++){
    const line=arc(20,u=>{
     const x=-.322+.642*u;
     return [x,1.158+q*.049+.133*u+.024*sin(6*u+q*.43),.073+.26*Math.sqrt(1-(x/.368)**2)]
    });
    thread(q===0||q===4?venn?0xf76542:gold:q%2?cloth:edge,q===0?.021:.013,line);
   }
   for(let j of [-1,1]){
    thread(gold,.015,arc(15,u=>[j*(.199+.256*u),1.239-.202*u,.314-.205*u*u]));
    for(let v=0;v<6;v++){
     const u=v/6;
     oval(j*(.256+.18*u),1.2-.138*u,.312-.151*u*u,.046,.014,.018,0xffbf58,0,j*.35,j*.65)
    }
   }
   if(sable){
    thread(0x93412a,.012,[[.089,1.155,.34],[.257,1.049,.379],[.361,1.218,.34]]);
    oval(.28,1.058,.39,.077,.077,.026,0xab1029);
    brass(.28,1.058,.407,.036,.038,.009,gold);
    cone(0,1.373,0,.327,.208,.314,white,PI);
    box(.235,1.096,.323,.292,.336,.032,0xffdb95,-.25,-.18,.21);
    for(let j of [-1,1])bar(.235,1.096+j*.154,.323-j*.038,.041,.35,.041,ochre,0,-.18,1.78);
   }
   for(const [d,c,z] of [[.194,ink,.313],[.169,gold,.332],[.122,leather,.348],[.077,sable?0x00dccc:gold,.359]])oval(.19,1.277,z,d,d,.035,c);
   part(4,.19,1.277,.364,.161,.161,.16,gold);
   brass(.199,1.293,.38,.026,.022,.014,white);
   for(let v=0;v<10;v++)oval(.19+.063*sin(v*.628),1.277+.063*cos(v*.628),.362,.02,.02,.018,0xffdf70)
  }else{
  const trim=[0xf2c164,0xe9d6ba,0xd64331,0x167b86,0x4b253d][i%5];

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
  }
  const turn=hero?Math.tanh((age-(venn?14.14:20.05))*2.2):0;
  A.multiply(M.makeTranslation(0,1.38,0)).multiply(M.makeRotationFromEuler(rot.set(-.056+.054*sin(age*2+i),hero?(venn?1:-1)*.59*turn:vendor?.18*sin(age*2+i):.32*sin(age*1.52+i),.046*cos(age*2+i)))).multiply(M.makeTranslation(0,-1.38,0));
  if(hero)A.multiply(M.makeTranslation(0,1.38,0)).multiply(M.makeScale(1.22,1.19,1.22)).multiply(M.makeTranslation(0,-1.38,0));
  part(7,0,1.568,0,.396,.464,.391,skin);
  const strand=(...args)=>part(8,...args),iris=hero?(venn?0x473695:0x008974):[0x0b5763,0x64361f,0x304384][i%3];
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
  if(hero){
   const mid=venn?0x3d2861:0xc64113,shine=venn?0x76539e:0xff8a25;
   for(let j of [-1,1]){
    for(let v=0;v<8;v++){
     const swing=.088*sin(age*3+v);
     const len=venn?.275+.017*v:.37+.048*v;
     part(10,j*(.168+.046*sin(v)),1.728-len*.37,.028-v*.038,.165,len,.164,v%2?locks:mid,.53+swing,j*.37,j*(.48+swing));
    }
    for(let v=0;v<5;v++){
     const x=j*(.038+v*.043),y=1.772-.017*v,z=.15-.026*v;
     part(10,x,y,z,.125,.369,.161,v%2?mid:locks,-.48,j*.34,j*(.74+v*.152));
     part(10,x,y+.023,z+.066,.045,.326,.041,v===2?shine:mid,-.48,j*.34,j*(.74+v*.152))
    }
   }
   for(let v=0;v<5;v++)part(10,.104-v*.046,1.702+.021*sin(v),.207,.103,.337,.083,v%2?locks:mid,-.09,0,-.48-.135*v);
   // Swept, overlapping fringe and flying wisps follow the head joint.
   for(let v=0;v<15;v++){
    const h=v/14,wind=.025*sin(4*age+h*4);
    const curve=arc(13,u=>[
     .128-.39*u+.055*sin(4*u+h)+h*.084-.11*u*h,
     1.823-.201*u-.078*h+.057*cos(5.83*u+h)+wind*u*u,
     .136+.101*sin(2.5*u)+h*.028-.155*u**6]);
    thread(v%3===0?locks:mid,.047,curve,.98);
    if(v%2===0)thread(v%4?shine:locks,.009,curve.map(([x,y,z])=>[x,y+.007,z+.022]),.98);
   }
   for(let j of [-1,1]){
    for(let k=0;k<10;k++){
     const h=k/9;
     thread(k%2?mid:locks,.031,arc(11,u=>[
       j*(.172+.04*sin(u*6+k*.32)+.085*u+.087*h*u),
       1.805-.153*h-u*(venn?.21:.51)+.048*sin(u*7+h)+.032*u*sin(age*3+k),
       .124-.274*u+.043*sin(u*8+k)]),.99)
    }
    thread(ink,.014,[[j*.038,1.582,.22],[j*.094,1.589,.221],[j*.143,1.594,.199],[j*.162,1.609,.18]],.7);
    oval(j*.086,1.538,.222,.024,.011,.01,sable?0x52d8b1:0x9b72cb);
    for(let q=0;q<3;q++)oval(j*(.107+q*.012),1.511,.18-.008*q,.006,.019,.008,0xbf6354,0,j*.34,-.27);
   }
   if(sable){
    for(let v=0;v<6;v++)oval(-.206,1.676-v*.036,.088-.024*v,.092,.085,.092,v%2?mid:locks);
    oval(-.215,1.682,.136,.082,.084,.045,gold);
    oval(-.216,1.682,.166,.039,.039,.023,0x00e9be);
    oval(-.221,1.447,.052,.044,.086,.045,0x00dcb9)
   }
   A.copy(B);return
  }
  const trim=ribbon;
  for(let m=-3;m<=3;m++){
   const y=1.734-.014*Math.abs(m)+.014*cos(m*4+i),x=.047*m;
   strand(x,y,.149-.004*m*m,.102,.202,.113,locks,-.47,0,.41+.25*sin(m+i));
   strand(x-.016,y+.022,.195-.004*m*m,.019,.087,.024,highlight,-.45,0,.44)
  }
  if(vendor){
   for(let j of [-1,1]){
    for(let q=0;q<4;q++)part(10,j*(.093+.034*q),1.759-.026*q,.15-.022*q,.106,.258,.131,locks,-.29,j*.28,j*.84);
    brass(j*.211,1.45,.021,.041,.064,.041,gold)
   }
   thread(0xf3dcaa,.033,arc(15,u=>[.228*cos(PI*u),1.68+.136*sin(PI*u),.102]));
   for(let q=0;q<6;q++)oval(-.202+.052*sin(q*1.047),1.716+.051*cos(q*1.047),.131,.069,.069,.042,0xe5253f);
   brass(-.202,1.716,.159,.063,.063,.031,gold)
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
 function messenger(t){
  const navy=0x122352,bronze=0xb76118,glint=0xffdf73;
  place(-8.41,2.834+.087*sin(5*t),29.59,1.15+.6*Math.tanh((t-14)*3),.91);
  for(let j of [-1,1]){
   for(let k=0;k<4;k++){
    brass(j*(.187+.013*k),.061-.048*k,.014,.148,.048,.155,k%2?gold:leather,0,0,j*.26);
    bar(j*.098,-.189-k*.031,.014,.128,.022,.128,k%2?ink:gold)
   }
   brass(j*.1,-.317,.121,.151,.109,.094,bronze);
   brass(j*.181,.039,.07,.104,.114,.074,gold);
   oval(j*.181,.039,.109,.051,.062,.017,ink);
   for(let q=0;q<10;q++){
    const a=q*PI/5;
    brass(j*.309,.406+.075*sin(a),.076*cos(a),.035,.042,.035,gold,a);
    brass(j*(.178+.018*cos(a)),.37+.041*sin(a),.191-.022*cos(a),.021,.021,.021,glint)
   }
   brass(j*.327,.406,0,.051,.093,.09,bronze);
   brass(j*.351,.406,0,.025,.051,.05,glint);
   for(let h of [0,1])thread(h?ink:glint,.013,arc(14,u=>[j*(.146+.068*sin(3.14*u)+h*.008),.528-.247*u,.235-.067*sin(3.14*u)-.034*u]));
   thread(gold,.012,arc(14,u=>[j*(.161-.089*u),.59+.172*u,.245-.163*u*u]));
   for(let h=0;h<4;h++)oval(j*(.058+h*.031),.642+h*.016,.281-h*.009,.082,.023,.025,gold,0,j*.34,j*.61)
  }
  for(let q=0;q<11;q++){
   const a=(q-5)*.24;
   brass(.284*sin(a),.565,.277*cos(a),.024,.024,.024,glint);
   brass(.181*sin(a),-.123,.154*cos(a),.027,.027,.026,gold)
  }
  for(let q=0;q<3;q++)oval(0,.131+q*.033,.025,.496,.064,.413,q===1?0x900f21:0xe42823,0,0,.18);
  box(.109,-.064,.191,.102,.085,.028,gold,0,0,-.74);
  box(.109,-.064,.209,.068,.051,.018,leather,0,0,-.74);
  oval(0,0,0,.361,.48,.33,navy);
  box(0,0,.16,.072,.43,.052,leather,0,0,-.74);
  for(let j of [-1,1]){
   for(let q=0;q<3;q++){
    const angle=.75+.64*sin(t*19)-q*.26;
    oval(j*(.132+.186*cos(angle)),.066+.186*sin(angle),-.111,.467,.111,.068,q===2?gold:white,0,0,j*angle)
   }
   bar(j*.097,-.229,0,.095,.211,.1,bronze);
   oval(j*.098,-.32,.043,.141,.108,.213,gold);
   oval(j*.201,.019,0,.126,.28,.146,bronze,0,0,j*.27);
   oval(j*.247,-.102,.03,.118,.141,.133,gold)
  }
  oval(0,.174,0,.462,.134,.419,0xc02020);
  oval(0,.412,0,.522,.52,.493,bronze);
  brass(0,.397,.079,.46,.459,.39,gold);
  for(let j of [-1,1]){
   oval(j*.101,.413,.252,.118,.163,.057,ink,0,j*.35);
   part(12,j*.101,.416,.275,.077,.128,.042,0xfff292,0,j*.35);
   oval(j*.248,.406,0,.079,.219,.219,leather);
   oval(j*.277,.406,0,.053,.167,.163,glint);
   oval(j*.304,.406,0,.032,.084,.085,ink);
  }
  oval(0,.304,.264,.067,.021,.021,ink);
  oval(0,.627,-.014,.628,.309,.579,navy);
  bar(0,.559,0,.586,.054,.547,gold);
  oval(0,.542,.196,.544,.056,.326,ink);
  for(let j of [-1,1])oval(j*.092,.661,.263,.153,.055,.031,glint,0,j*.28,j*.44);
  box(0,.641,.288,.104,.085,.024,gold);for(let j of [-1,1])box(j*.022,.655,.303,.064,.012,.009,leather,0,0,j*.61)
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
   person(90,-9.35,1.44,27.32,1.23,1.104,s,0,'venn');
   person(91,9.36,1.44,15.84,-1.12,1.067,s,0,'sable');
   messenger(s);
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
