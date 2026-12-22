from pathlib import Path
s=Path('revision/seven/market.js').read_text().replace(' const bins=', ''' // Quarter-turn swept locks with an asymmetric taper down to the tip.
 const curl=new T.CylinderGeometry(.5,.5,1,10,16),verts=curl.attributes.position;
 for(let q=0;q<verts.count;q++){
   let t=.5-verts.getY(q),r=Math.pow(1-t,.74)*(.68+1.4*t);
   verts.setX(q,verts.getX(q)*r+.56*Math.sin(t*4.5));
   verts.setZ(q,verts.getZ(q)*r+.2*Math.sin(t*3.14))
 }
 curl.computeVertexNormals();geo.push(curl);sizes.push(1500);
 const bins=''')
s=s.replace('  const coat=','''  const venn=task==='venn',sable=task==='sable',hero=venn||sable;
  const coat=hero?0x412338:''').replace('skin=[','skin=hero?0xffb983:[').replace('locks=hair','locks=venn?0x201637:sable?0x912019:hair').replace('skirt=i%','skirt=!hero&&i%')
s=s.replace("const wave=task==='wave'&&j===1","const wave=task==='wave'&&j===1").replace('handZ=carry?', 'handZ=sable&&j===1?.31:carry?').replace('handY=carry?', 'handY=sable&&j===1?1.018:carry?')
s=s.replace('  const trim=', '''  if(hero){
   const cloth=venn?0xb50929:0x005269,edge=venn?0xfd3533:0x0798a4;
   // Split cloak, folded cowl, engraved solar clasp and brass boot buckles.
   for(let j of [-1,1]){
    for(let v=0;v<4;v++){
     const wind=.12*sin(age*4+v*.4+j);
     oval(j*(.33-v*.072),.846,-.117-v*.073,.25,1.21,.165,v%2?cloth:venn?0x820f26:0x07384c,.31+wind,0,j*.19+wind);
    }
    for(let b=0;b<2;b++){
     bar(j*.112,.32+b*.081,0,.185,.068,.188,leather);
     box(j*.112,.32+b*.081,.092,.052,.038,.012,gold)
    }
    oval(j*.202,1.22,.073,.56,.216,.482,cloth,0,j*.42,-j*.48);
    oval(j*.209,1.18,.102,.557,.051,.491,venn?edge:gold,0,j*.42,-j*.48);
   }
   for(let v=0;v<4;v++)oval(0,1.212+v*.053,.045,.759-v*.037,.162,.537,v%2?cloth:edge,0,0,v%2?.21:-.21);
   if(sable){
    cone(0,1.373,0,.327,.208,.314,white,PI);
    box(.235,1.096,.323,.292,.336,.032,0xffdb95,-.25,-.18,.21);
    for(let j of [-1,1])bar(.235,1.096+j*.154,.323-j*.038,.041,.35,.041,ochre,0,-.18,1.78);
   }
   for(const [d,c,z] of [[.194,ink,.313],[.169,gold,.332],[.122,leather,.348],[.077,sable?0x00dccc:gold,.359]])oval(.19,1.277,z,d,d,.035,c);
   for(let v=0;v<10;v++)oval(.19+.063*sin(v*.628),1.277+.063*cos(v*.628),.362,.02,.02,.018,0xffdf70)
  }else{
  const trim=''').replace("  const vendor=task==='wave',style=vendor?3:i%5;","").replace('  if(hero){','''  const vendor=task==='wave',style=vendor?3:i%5;
  if(hero){''').replace('  const trim=[','  const trim=[').replace("  if(hero){\n   const cloth","  const ribbon=0xe1aa58;\n  if(hero){\n   const cloth")
s=s.replace('  A.multiply(M.makeTranslation(0,1.38,0))','''  }
  const turn=hero?Math.tanh((age-(venn?14.14:20.05))*2.2):0;
  A.multiply(M.makeTranslation(0,1.38,0))''').replace('vendor?.18*sin','hero?(venn?1:-1)*.59*turn:vendor?.18*sin').replace('  part(7,0,1.568','''  if(hero)A.multiply(M.makeTranslation(0,1.38,0)).multiply(M.makeScale(1.22,1.19,1.22)).multiply(M.makeTranslation(0,-1.38,0));
  part(7,0,1.568''')
s=s.replace('iris=[','iris=hero?(venn?0x473695:0x008974):[').replace('  for(let m=-3;m<=3;m++){','''  if(hero){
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
   for(let v=0;v<5;v++)part(10,.104-v*.046,1.735+.021*sin(v),.184,.086,.322,.083,v%2?locks:mid,-.09,0,-.55-.156*v);
   if(sable){
    for(let v=0;v<6;v++)oval(-.206,1.676-v*.036,.088-.024*v,.092,.085,.092,v%2?mid:locks);
    oval(-.215,1.682,.136,.082,.084,.045,gold);
    oval(-.216,1.682,.166,.039,.039,.023,0x00e9be);
    oval(-.221,1.447,.052,.044,.086,.045,0x00dcb9)
   }
   A.copy(B);return
  }
  const trim=ribbon;
  for(let m=-3;m<=3;m++){''')
s=s.replace(' function stall(',''' function messenger(t){
  const navy=0x122352,bronze=0xb76118,glint=0xffdf73;
  place(-9.14,3.027+.087*sin(5*t),28.57,1.15+.6*Math.tanh((t-14)*3),.91);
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
  oval(0,.397,.079,.46,.459,.39,gold);
  for(let j of [-1,1]){
   oval(j*.101,.413,.252,.118,.163,.057,ink,0,j*.35);
   oval(j*.101,.416,.275,.077,.128,.042,0xfff292,0,j*.35);
   oval(j*.248,.406,0,.079,.219,.219,leather);
   oval(j*.277,.406,0,.053,.167,.163,glint);
   oval(j*.304,.406,0,.032,.084,.085,ink);
  }
  oval(0,.304,.264,.067,.021,.021,ink);
  oval(0,.627,-.014,.628,.309,.579,navy);
  bar(0,.559,0,.586,.054,.547,gold);
  oval(0,.542,.196,.544,.056,.326,ink);
  for(let j of [-1,1])oval(j*.092,.661,.263,.153,.055,.031,glint,0,j*.28,j*.44);
  box(0,.641,.288,.104,.085,.024,gold)
 }
 function stall(''').replace('   let i=0;','''   let i=0;
   person(90,-9.21,1.44,27.32,1.12,1.104,s,0,'venn');
   person(91,9.24,1.44,16.07,-1.12,1.067,s,0,'sable');
   messenger(s);''')
Path('market.js').write_text(s)
