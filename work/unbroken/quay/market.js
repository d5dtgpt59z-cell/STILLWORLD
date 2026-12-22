// Port folk. Every pose is evaluated from the shutter time. Feet plant along
// the quay while the bag, elbows and sleeves follow the body's rotation.
function buildMarket(scene,showcase=false){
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
 const cast=buildCast(world);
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
  if(hero)A.multiply(M.makeScale(.83,1.04,.88));
  else A.multiply(M.makeScale(.87,1.015,.92));
  const role=showcase?i:task==='wave'?({8:0,9:2,10:1,38:3,39:5,40:0}[i]??1):(i+Math.floor(i/9))%6,npc=townsfolk[role];
  const coat=hero?0x412338:npc.coat,skin=hero?0xffb983:npc.skin,locks=venn?0x201637:sable?0x912019:npc.hair,skirt=!hero&&(role===0||role===2),bright=npc.trim;
  const height=.81+bob,carry=(i%6===0&&!task)||task==='basket';
  if(hero)part(13,0,.025,0,1.12,.003,.712,0x392030);
  else oval(0,.012,0,.64,.014,.46,0x55404a);
  for(let j of [-1,1]){
   const lift=Math.max(0,cos(a)*j)*.113*walk,foot=step*.329*j,knee=foot*.5+lift*.93;
   const limb=(u,v,w,b,r,c)=>{
    const h=v-b,d=u-w;
    bar(.112*j,(v+b)*.5,(u+w)*.5,r,Math.hypot(h,d)+.065,r,c,Math.atan2(d,h))
   };
   if(hero){
    for(let q=0;q<3;q++){
     const y=.208+.082*q+lift,zz=foot+(knee-foot)*(.22+.24*q);
     bar(j*.112,y,zz,.165,.062,.178,leather,Math.atan2(knee-foot,.305));
     box(j*.112,y,zz+.087,.058,.042,.016,gold);
    }
    oval(j*.112,.099+lift,foot+.172,.154,.091,.109,leather)
   }
   limb(.01,height,knee,.44+lift*.52,.185,ink);
   limb(knee,.44+lift*.52,foot,.135+lift,.133,skirt?white:0x374464);
   cone(.112*j,.205+lift,foot,.17,.23,.17,shoe);
   bar(.112*j,.302+lift,foot,.169,.045,.17,leather);
   oval(.112*j,.097+lift,foot+.056,.18,.17,.315,shoe,.13*lift);
  }
  B.copy(A);A.multiply(M.makeTranslation(side,bob,0));A.multiply(M.makeRotationY(-step*.122+(venn?.49:sable?-.41:0)));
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
   if(hero){
    for(let q=0;q<4;q++)oval(hx,handY-.127,handZ+.046-.025*q,.076,.101-.008*q,.035,skin)
    oval(hx-j*.048,handY-.067,handZ+.051,.062,.079,.055,skin);
    oval(hx,handY+.042,handZ,.166,.155,.156,shoe);
    bar(hx,handY,handZ,.167,.023,.157,gold);
   }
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
  const vendor=task==='wave',style=[3,1,0,4,2,0][role];
  const ribbon=npc.trim;
  if(hero){
   const cloth=venn?0xb50929:0x005269,edge=venn?0xfd3533:0x0798a4;
   // Trouser seams, straps and glove plates.
   for(let j of [-1,1]){
     for(let q=0;q<5;q++)brass(j*.186,.79+q*.066,.145,.027,.027,.03,gold)
   }
   for(let k=-2;k<=2;k++)box(.09*k,.885,.19-.012*k*k,.062,.111,.047,k===0?gold:leather,0,k*.21);
   box(0,.884,.221,.056,.069,.021,ink);
   cast.cloak(A,venn?0:1,age);
   // Split cloak, folded cowl, engraved solar clasp and brass boot buckles.
   for(let j of [-1,1]){
    oval(j*.202,1.22,.073,.56,.216,.482,cloth,0,j*.42,-j*.48);
    oval(j*.209,1.18,.102,.557,.051,.491,venn?edge:gold,0,j*.42,-j*.48);
   }
   for(let v=0;v<4;v++)oval(0,1.212+v*.053,.045,.759-v*.037,.162,.537,v%2?cloth:edge,0,0,v%2?.21:-.21);
   for(let j of [-1,1]){
    oval(j*.203,1.182,.074,.569,.033,.491,venn?0xff5b2e:gold,0,j*.42,-j*.48)
   }
   if(sable){
    const hand=new T.Matrix4().copy(A);
    A.multiply(M.makeTranslation(.232,1.061,.349)).multiply(M.makeRotationFromEuler(rot.set(-.2,-.13,.18+.055*step)));
    box(0,0,0,.296,.239,.025,0xffdd9d);
    thread(0x93412a,.012,[[-.147,.113,.015],[0,-.016,.018],[.147,.113,.015]]);
    oval(0,-.016,.023,.074,.075,.018,0xae0a19);
    brass(0,-.016,.034,.024,.023,.008,gold);
    A.copy(hand);
    cone(0,1.373,0,.327,.208,.314,white,PI);
   }
   for(const [d,c,z] of [[.194,ink,.313],[.169,gold,.332],[.122,leather,.348],[.077,sable?0x00dccc:gold,.359]])oval(.19,1.277,z,d,d,.035,c);
   part(4,.19,1.277,.364,.161,.161,.16,gold);
   brass(.199,1.293,.38,.026,.022,.014,white);
   for(let v=0;v<10;v++)oval(.19+.063*sin(v*.628),1.277+.063*cos(v*.628),.362,.02,.02,.018,0xffdf70)
  }else{
  const trim=ribbon;

  // Lapels, embroidered shoulder cape, brooch and fastenings.
  if(style===0||style===2){
   cone(0,1.249,0,.783,.198,.521,ink);
   bar(0,1.141,0,.783,.018,.521,role===5?trim:gold);
  }else{
   for(const j of [-1,1])box(j*.082,1.225,.176,.104,.284,.044,white,0,j*.33,-j*.52);
   if(role===0||role===3)box(0,1.029,.226,.304,.331,.037,role===3?leather:white)
  }
  oval(0,1.336,0,.427,.115,.354,trim);
  oval(0,1.286,.196,.091,.091,.043,gold);
  oval(0,1.286,.22,.055,.055,.024,0x029a98);
  for(let j of [-1,1])box(.057*j,1.216,-.215,.08,.323,.027,trim,.36+.14*sin(age*5+j),0,j*.33);
  }
  if(!hero){
   if(role===1){
    for(const j of [-1,1])box(.078*j,1.21,.206,.052,.233,.054,0xae2522,0,j*.24,-j*.6)
    oval(0,1.123,.236,.082,.093,.063,0xe34127)
   }
   if(role===3){
    for(const j of [-1,1]){
     box(.135*j,1.263,.197,.064,.208,.046,leather,0,j*.18,-j*.24)
     brass(.14*j,1.196,.252,.044,.044,.023,gold)
    }
   }
   if(role===5||role===2){
    for(let j of [-1,1])for(let q=0;q<2;q++)oval(j*(.072+.042*q),1.235-.015*q,.224-.016*q,.063,.019,.024,role===5?gold:0x7da847,0,j*.21,j*.68)
   }
  }
  const turn=hero?Math.tanh((age-(venn?14.18:20.44))*1.6):0;
  const angle=showcase?0:hero?(venn?1:-1)*(.51+.56*turn):vendor?.18*sin(age*2+i):.32*sin(age*1.52+i);
  A.multiply(M.makeTranslation(0,1.372,0)).multiply(M.makeRotationFromEuler(rot.set(-.049+.037*sin(age*2+i),angle,.034*cos(age*2+i)))).multiply(M.makeScale(1.012,1.01,1.025)).multiply(M.makeTranslation(0,-1.335,0));
  const strand=(...args)=>part(8,...args),highlight=npc.shine;
  cast.add(A,venn?0:sable?1:2+role,!showcase&&Math.abs(sin(age*1.17+i))<.056,age,skin);
  oval(0,1.624,-.068,.441,.459,.434,locks);
  for(let j of [-1,1]){
   oval(.185*j,1.531,0,.063,.107,.065,skin);
   if(![3,4].includes(role)||hero)oval(.21*j,1.49,.018,.031,.048,.031,gold);
   strand(j*.181,1.603,.099,.086,.24,.112,locks,-.29,0,-j*.19);
   for(let m=0;m<3;m++)strand(j*(.171+.01*m),1.56,-.045*m,.099,.226+m*.036,.132,locks,.32,0,-j*.19)
  }
  if(hero){
   if(sable){
    for(let v=0;v<7;v++)oval(.19+.019*cos(v*3),1.695-.033*v,.11-.024*v,.069,.076,.077,v%2?0xc54113:locks);
    thread(gold,.013,[[.101,1.715,.204],[.217,1.672,.131]]);
    brass(.181,1.689,.181,.052,.052,.033,gold);
    for(let j of [-1,1])brass(j*.217,1.441,.02,.036,.077,.036,gold)
   }
   A.copy(B);return
  }
  const trim=ribbon;
  for(let m=-3;m<=3;m++){
   const y=(role===4?1.715:1.744)-.014*Math.abs(m)+.014*cos(m*4+role),x=.047*m;
   const lean=role===5?-.88:role===2?.81:role===3?-.18:.41+.25*sin(m+role);
   strand(x,y,.149-.004*m*m,.102,role===3?.143:.202,.113,locks,-.47,0,lean);
   if(role!==4)strand(x-.016,y+.022,.195-.004*m*m,.019,.087,.024,highlight,-.45,0,lean)
  }
  if(role===0||role===2||role===5){
   for(let j of [-1,1])for(let v=0;v<3;v++)part(10,j*(.174+.012*v),1.618,.061-v*.054,.094,.245,.096,locks,.23,j*1.35,j*.15)
  }
  if(role===0){
   for(let j of [-1,1]){
    for(let q=0;q<4;q++)part(10,j*(.093+.034*q),1.759-.026*q,.15-.022*q,.106,.258,.131,locks,-.29,j*.28,j*.84);
    brass(j*.211,1.45,.021,.041,.064,.041,gold)
   }
   thread(0xf3dcaa,.033,arc(15,u=>[.228*cos(PI*u),1.68+.136*sin(PI*u),.102]));
   for(let q=0;q<6;q++)oval(-.202+.052*sin(q*1.047),1.716+.051*cos(q*1.047),.131,.069,.069,.042,0xe5253f);
   brass(-.202,1.716,.159,.063,.063,.031,gold)
   for(let m=0;m<6;m++)oval(.034*cos(m*3)+.014*m*sin(age*4),1.59-m*.064,-.261-.014*m,.141-.009*m,.137,.14,locks);
  }else if(role===1){
   bar(0,1.743,0,.501,.101,.467,white);
   oval(0,1.817,-.016,.609,.179,.545,coat,0,0,-.072);
   bar(0,1.711,0,.51,.029,.47,coat);
   part(4,0,1.757,.241,.077,.077,.064,gold);
   box(0,1.745,.247,.016,.08,.013,gold);
  }else if(role===2){
   oval(0,1.828,-.138,.288,.217,.305,locks);
   bar(0,1.796,-.127,.313,.035,.3,coat);
   for(let j of [-1,1]){
    part(4,.084*j,1.529,.181,.159,.135,.131,leather,0,.48*j);
    box(.162*j,1.532,.068,.012,.016,.192,leather,0,-j*.32);
   }
   box(0,1.534,.213,.05,.014,.015,leather);
   for(let q=0;q<3;q++)oval(.178+.027*q,1.791+.031*q,-.104,.05,.138,.043,q===1?0x85b048:0x237855,0,0,-.42-.3*q)
  }else if(role===3){
   for(let j of [-1,1]){
    oval(.117*j,1.775,.151,.205,.182,.092,leather,0,j*.45);
    part(4,.117*j,1.775,.182,.19,.17,.143,gold,0,j*.45);
    oval(.117*j,1.775,.184,.151,.141,.064,0x1f5667,0,j*.45);
    oval(.11*j,1.801,.219,.049,.019,.023,white)
   }
   box(0,1.77,.177,.088,.038,.044,leather);
   for(let q=-2;q<=2;q++)strand(.036*q,1.374+.012*Math.abs(q),.118,.089,.122,.094,locks,0,0,.08*q)
  }else if(role===4){
   oval(0,1.793,-.006,.556,.211,.539,coat,0,0,.052);
   oval(0,1.735,.18,.421,.038,.284,ink);
   box(0,1.79,.279,.127,.075,.018,gold);
   for(let j of [-1,1])box(.029*j,1.802,.291,.073,.011,.008,shoe,0,0,j*.57)
  }else{
   for(let j of [-1,1]){
    for(let q=0;q<4;q++)part(10,j*(.18+.016*q),1.525,.069-q*.052,.117,.494,.135,locks,.12,0,j*.12);
    brass(j*.215,1.442,.053,.039,.088,.038,trim)
   }
   bar(0,1.746,0,.526,.056,.486,trim);
   oval(.161,1.754,.171,.102,.111,.06,gold);
   oval(.16,1.756,.201,.061,.066,.03,trim)
  }
  A.copy(B)
 }
 function messenger(t){
  const navy=0x122352,bronze=0xb76118,glint=0xffdf73;
  place(-8.41,2.814+.106*sin(5*t),29.57+.42*Math.tanh((t-13.9)*1.6),1.15+.6*Math.tanh((t-14)*3),.91);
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
 if(showcase){
  for(let m of bins)m.count=0;
  cast.reset();
  person(showcase.id,0,0,0,showcase.angle,1,1.07,0,'model');
  cast.finish();
  for(let m of bins){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
  return cast
 }
 return (s)=>{
   world.visible=s>4.5;if(!world.visible)return;
   for(let m of bins)m.count=0;
   cast.reset();let i=0;
   person(90,-9.157,1.44,27.03+1.12*Math.max(-1,Math.min(1.6,s-13.9)),0,1.115,s,Math.max(0,Math.min(1,(s-12.91)*5,(15.5-s)*4)),'venn');
   person(91,9.152,1.44,15.915+1.11*Math.max(-1.1,Math.min(.56,s-20.12)),0,1.085,s,Math.max(0,Math.min(1,(s-19.02)*5,(20.68-s)*5)),'sable');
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
   cast.finish();for(let m of bins){if(m.count>m.instanceMatrix.count)throw Error('crowd batch capacity '+m.count);m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 }
}
