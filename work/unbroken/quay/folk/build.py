from pathlib import Path as P
def read(f):return P('folk/original',f).read_text()
P('stage.html').write_text(read('stage.html').replace('<script src="cast.js"', '<script src="townsfolk.js"></script><script src="cast.js"'))
s=read('cast.js').replace(' function portrait(type,closed){',''' function portrait(type,closed){
  if(type>=2){
   const map=new T.CanvasTexture(townMap(type-2,closed));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
  }''').replace('q>10&&id===0?1.08:1','q>10?(id===0?1.08:id>=2?townsfolk[id-2].jaw:1):1').replace('heads=[0,1,2]','heads=[0,1,...townsfolk.map((_,i)=>i+2)]').replace('new T.Color(id<2?0xffffff:skin).lerp(new T.Color(0xffffff),id<2?0:.24)','new T.Color(0xffffff)')
s=s.replace(' cloak(A,id,t)', ' geometry(id){return heads[id][0].geometry},cloak(A,id,t)')
P('cast.js').write_text(s)
s=read('market.js').replace('function buildMarket(scene){','function buildMarket(scene,showcase=false){')
a=s.index('  const coat=');b=s.index('  const height=',a)
s=s[:a]+'''  const role=showcase?i:task==='wave'?([0,2,5,1,4,0][i%6]):(i+Math.floor(i/7))%6,npc=townsfolk[role];
  const coat=hero?0x412338:npc.coat,skin=hero?0xffb983:npc.skin,locks=venn?0x201637:sable?0x912019:npc.hair,skirt=!hero&&(role===0||role===2),bright=npc.trim;
''' +s[b:]
s=s.replace("style=vendor?3:i%5","style=[3,1,0,4,2,0][role]").replace('const ribbon=[0xf2c164,0xe9d6ba,0xd64331,0x167b86,0x4b253d][i%5]','const ribbon=npc.trim').replace('const trim=[0xf2c164,0xe9d6ba,0xd64331,0x167b86,0x4b253d][i%5]','const trim=ribbon')
s=s.replace('if(vendor)box','if(role===0||role===3)box').replace('.266,.31,.037,white)', '.266,.31,.037,role===3?leather:white)')
s=s.replace('  const angle=hero?', '  const angle=showcase?0:hero?').replace('highlight=[0x653a44,0x893d28,0xffdf84,0x624060,0xffedc6,0xd87332,0x333652][i%7]', 'highlight=npc.shine').replace('venn?0:sable?1:2,Math.abs','venn?0:sable?1:2+role,!showcase&&Math.abs')
a=s.index('  for(let m=-3;m<=3;m++){');b=s.index('  A.copy(B)',a)
s=s[:a]+'''  for(let m=-3;m<=3;m++){
   const y=1.744-.014*Math.abs(m)+.014*cos(m*4+role),x=.047*m;
   const lean=role===5?-.88:role===2?.81:role===3?-.18:.41+.25*sin(m+role);
   strand(x,y,.149-.004*m*m,.102,role===3?.143:.202,.113,locks,-.47,0,lean);
   strand(x-.016,y+.022,.195-.004*m*m,.019,.087,.024,highlight,-.45,0,lean)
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
   oval(0,1.854,-.138,.314,.265,.305,locks);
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
   oval(0,1.787,-.005,.539,.192,.491,coat,0,0,.147);
   oval(0,1.735,.18,.421,.038,.284,ink);
   box(0,1.784,.23,.127,.075,.018,gold);
   for(let j of [-1,1])box(.029*j,1.796,.243,.073,.011,.008,shoe,0,0,j*.57)
  }else{
   for(let j of [-1,1]){
    for(let q=0;q<4;q++)part(10,j*(.18+.016*q),1.525,.069-q*.052,.117,.494,.135,locks,.12,0,j*.12);
    brass(j*.215,1.442,.053,.039,.088,.038,trim)
   }
   bar(0,1.746,0,.49,.056,.456,trim);
   oval(.161,1.754,.171,.102,.111,.06,gold);
   oval(.16,1.756,.201,.061,.066,.03,trim)
  }
''' +s[b:]
s=s.replace('return (s)=>{','''if(showcase){
  for(let m of bins)m.count=0;
  cast.reset();
  for(let i=0;i<6;i++)person(i,(i%3-1)*1.05,-Math.floor(i/3)*1.04,0,(1-i%3)*.32,1,1.07,0,'model');
  cast.finish();
  for(let m of bins){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
  return cast
 }
 return (s)=>{''')
P('market.js').write_text(s)
