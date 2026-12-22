from pathlib import Path
s=Path('revision/cast1.js').read_text()
s=s.replace(' const bins=', ''' // Tubular engraving, emissive eye glass and polished metal in separate batches.
 geo.push(geo[1],geo[1]);sizes.push(700,50);sizes[1]=8200;sizes[2]=5200;
 const bins=''').replace('roughness:.78','roughness:i===11?.26:.78,metalness:i===11?.39:0,emissive:i===12?0xffaa32:0,emissiveIntensity:1.9')
s=s.replace(' function person(',''' const brass=(...p)=>part(11,...p);
 function thread(c,r,points,taper=0){
  for(let v=1;v<points.length;v++){
   const p=points[v-1],q=points[v],x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2];
   const d=r*(1-taper*(v-1)/(points.length-1));
   bar(p[0]+x*.5,p[1]+y*.5,p[2]+z*.5,d,Math.hypot(x,y,z)+d*.31,d,c,Math.atan2(Math.hypot(x,z),y),Math.atan2(x,z))
  }
 }
 const arc=(n,f)=>Array.from({length:n+1},(_,v)=>f(v/n));
 function person(''')
s=s.replace('   // Split cloak', '''   // Trouser seams, straps and glove plates.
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
   // Split cloak''')
s=s.replace('   if(sable){\n    cone','''   // Stitched folds radiate from the clasp across the cowl.
   for(let q=0;q<5;q++){
    const line=arc(20,u=>{
     const x=-.322+.642*u;
     return [x,1.158+q*.049+.133*u+.024*sin(6*u+q*.43),.073+.26*Math.sqrt(1-(x/.368)**2)]
    });
    thread(q===0||q===4?venn?0xf76542:gold:q%2?cloth:edge,q===0?.021:.013,line);
   }
   for(let j of [-1,1]){
    thread(gold,.015,arc(15,u=>[j*(.199+.256*u),1.272-.202*u,.324-.205*u*u]));
    for(let v=0;v<6;v++){
     const u=v/6;
     oval(j*(.256+.18*u),1.238-.138*u,.312-.151*u*u,.046,.014,.018,0xffbf58,0,j*.35,j*.65)
    }
   }
   if(sable){
    for(let v=0;v<5;v++)box(.222,1.013+v*.032,.38-v*.008,.209,.009,.008,v===2?0xbb241d:0xad6633,-.22,-.18,.21);
    oval(.28,1.058,.39,.077,.077,.026,0xab1029);
    brass(.28,1.058,.407,.036,.038,.009,gold);
    cone''')
s=s.replace('   for(let v=0;v<10;v++)oval','''   part(4,.19,1.277,.364,.161,.161,.16,gold);
   brass(.199,1.293,.38,.026,.022,.014,white);
   for(let v=0;v<10;v++)oval''')
s=s.replace('   if(sable){\n    for(let v=0;v<6;v++)oval','''   // Swept, overlapping fringe and flying wisps follow the head joint.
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
    for(let v=0;v<6;v++)oval''')
s=s.replace('  oval(0,0,0,.361','''  for(let j of [-1,1]){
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
  oval(0,0,0,.361''').replace('oval(j*.101,.416','part(12,j*.101,.416').replace('oval(0,.397,.079','brass(0,.397,.079')
Path('market.js').write_text(s)
