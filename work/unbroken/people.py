from pathlib import Path
p=Path('market.js')
s=Path('revision/market-v1.js').read_text().replace(' const sizes=[2200,4900,1450,1300,750,500,1100];',''' // Narrow jaw and swept, pointed locks, both lit in the same space as the quay.
 const face=new T.SphereGeometry(.5,24,18),pos=face.attributes.position;
 for(let q=0;q<pos.count;q++){
  const y=pos.getY(q),z=pos.getZ(q);
  pos.setX(q,pos.getX(q)*(1+.43*Math.min(0,y)));
  pos.setZ(q,z+(z>0?.11*z*(1-4*y*y):0)-.12*y)
 }
 face.computeVertexNormals();
 geo.push(face,new T.CylinderGeometry(.5,.012,1,9),new T.CylinderGeometry(.5,.34,1,16));
 const sizes=[2500,6000,1600,1500,750,500,1100,100,1500,500];''')
s=s.replace('age*6.18+i','age*(5.42/k)+i').replace('step=sin(a)*walk','step=(.935*sin(a)-.065*sin(3*a))*walk').replace('.041*Math.abs(step)','.029*(1-step*step)*walk').replace('*.142*walk','*.113*walk').replace('step*.298','step*.336').replace('i%6===0','(i%6===0&&!task)').replace('step*.259','step*.204').replace('A.multiply(M.makeTranslation(side,bob,0));','A.multiply(M.makeTranslation(side,bob,0));A.multiply(M.makeRotationY(-step*.122));')
s=s.replace('1.74+.055*sin(age*6)','1.51+.12*sin(age*3.5+i)').replace('wave?1.439','wave?1.26').replace('wave?.5+.096*sin(7*age)','wave?.53+.109*sin(5*age+i)').replace('.157,.171,.154','.146,.089,.142')
a=s.index('  oval(0,1.335')
b=s.index('  A.copy(B)',a)
s=s[:a]+'''  const trim=[0xf2c164,0xe9d6ba,0xd64331,0x167b86,0x4b253d][i%5];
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
''' +s[b:]
s=s.replace('for(let j=0;j<6;j++){','for(let j of [0,2,3,5]){').replace('sign>0?36.51:32.52,.36*sin(j),.866,s,0,j%2?\'wave\':\'basket\'','(sign>0?36.51:32.52)-.38*(j%3),j===2?sign*1.01:j===3?-sign*1.15:-sign*.53,.82+.12*cos(j),s,0,j===0?"basket":j===5?"wave":"chat"')
p.write_text(s)
