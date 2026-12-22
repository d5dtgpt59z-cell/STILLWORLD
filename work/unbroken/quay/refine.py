from pathlib import Path
p=Path('cast.js')
s=p.read_text().replace(' const hair=[hairMesh',Path('cloth.txt').read_text()+' const hair=[hairMesh').replace(' reset(){',' cloak(A,id,t){cloaks[id](A,t)},reset(){')
s=s.replace('  for(let i=0;i<10;i++){','''  for(let j of [-1,1])for(let k=0;k<6;k++){
   let h=k/5;
   lock([[.05*j,.198,.016],[.15*j,.205-.145*h,.102-h*.13],[.245*j,.143-.193*h,.05-h*.125],[j*(.254+.038*cos(k)),.173-.261*h,-.092-h*.12]],.059)
  }
  lock([[.073,.24,.03],[.074,.304,.077],[-.08,.231,.147],[-.209,.111,.151]],.061);
  lock([[.089,.239,.055],[.015,.239,.167],[-.065,.128,.205],[-.13,.031,.174]],.04);
  for(let i=0;i<10;i++){''')
s=s.replace('let y=.224-k*.021','let y=.206-k*.021').replace('.15,.175','.15,.175').replace('-.26-.032*k','-.26-.032*k')
p.write_text(s)
p=Path('market.js')
s=p.read_text()
a=s.index('    for(let v=0;v<4;v++){',s.index('// Split cloak'));b=s.index('    oval(j*.202',a)
s=s[:a]+s[b:]
s=s.replace('   // Split cloak','   cast.cloak(A,venn?0:1,age);\n   // Split cloak')
a=s.index('   // Stitched');b=s.index('   if(sable){',a)
s=s[:a]+'''   for(let j of [-1,1]){
    oval(j*.203,1.182,.074,.569,.033,.491,venn?0xff5b2e:gold,0,j*.42,-j*.48)
   }
''' +s[b:]
s=s.replace('   if(sable){\n    thread(0x93412a','''   if(sable){
    const hand=new T.Matrix4().copy(A);
    A.multiply(M.makeTranslation(.232,1.061,.349)).multiply(M.makeRotationFromEuler(rot.set(-.2,-.13,.18+.055*step)));
    box(0,0,0,.296,.239,.025,0xffdd9d);
    thread(0x93412a,.012,[[-.147,.113,.015],[0,-.016,.018],[.147,.113,.015]]);
    oval(0,-.016,.023,.074,.075,.018,0xae0a19);
    brass(0,-.016,.034,.024,.023,.008,gold);
    A.copy(hand);
    cone(0,1.373,0,.327,.208,.314,white,PI);
   }
   if(false){
    thread(0x93412a''')
s=s[:s.index('   if(false)')]+s[s.index('   for(const [d,c,z]'):]
s=s.replace('0,.033,0,1.12','0,.025,0,1.12').replace('i==5||i==6','i==5||i==6').replace('sable?.49','sable?.49').replace('sable?-.49','sable?-.41').replace('1.104','1.104')
s=s.replace('   if(hero){\n    oval(hx','''   if(hero){
    for(let q=0;q<4;q++)oval(hx,handY-.127,handZ+.046-.025*q,.076,.101-.008*q,.035,skin)
    oval(hx-j*.048,handY-.067,handZ+.051,.062,.079,.055,skin);
    oval(hx''')
s=s.replace('-.076+.055*sin','-.049+.037*sin')
p.write_text(s)
