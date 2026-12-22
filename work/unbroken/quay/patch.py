from pathlib import Path
s=Path('../market.js').read_text().replace(' const M=new',' const cast=buildCast(world);\n const M=new').replace('   let i=0;', '   cast.reset();let i=0;').replace('   for(let m of bins){','   cast.finish();for(let m of bins){')
s=s.replace('  const coat=', '''  if(hero)A.multiply(M.makeScale(.83,1.04,.88));
  else A.multiply(M.makeScale(.87,1.015,.92));
  const coat=''')
s=s.replace('foot=hero?.063*j:step*.336*j','foot=step*.329*j').replace('  B.copy(A);','  B.copy(A);')
a=s.index('   for(let k=0;k<3;k++){',s.index('// Trouser'))
b=s.index('    for(let q=0;q<5;q++)brass',a)
s=s[:a]+s[b:]
a=s.index('    for(let b=0;b<2;b++){')
b=s.index('    oval(j*.202',a)
s=s[:a]+s[b:]
s=s.replace('   limb(.01,height', '''   if(hero){
    for(let q=0;q<3;q++){
     const y=.208+.082*q+lift,zz=foot+(knee-foot)*(.22+.24*q);
     bar(j*.112,y,zz,.165,.062,.178,leather,Math.atan2(knee-foot,.305));
     box(j*.112,y,zz+.087,.058,.042,.016,gold);
    }
    oval(j*.112,.099+lift,foot+.172,.154,.091,.109,leather)
   }
   limb(.01,height''')
s=s.replace('   if(wave){','''   if(hero){
    oval(hx,handY+.042,handZ,.166,.155,.156,shoe);
    bar(hx,handY,handZ,.167,.023,.157,gold);
   }
   if(wave){''')
s=s.replace('A.multiply(M.makeRotationY(-step*.122))','A.multiply(M.makeRotationY(-step*.122+(venn?.49:sable?-.49:0)))')
a=s.index('  const turn=');b=s.index('   const x=.083*j',a)
s=s[:a]+'''  const turn=hero?Math.tanh((age-(venn?14.18:20.44))*1.6):0;
  const angle=hero?(venn?1:-1)*(.51+.56*turn):vendor?.18*sin(age*2+i):.32*sin(age*1.52+i);
  A.multiply(M.makeTranslation(0,1.372,0)).multiply(M.makeRotationFromEuler(rot.set(-.076+.055*sin(age*2+i),angle,.034*cos(age*2+i)))).multiply(M.makeScale(1.012,1.01,1.025)).multiply(M.makeTranslation(0,-1.335,0));
  const strand=(...args)=>part(8,...args),highlight=[0x653a44,0x893d28,0xffdf84,0x624060,0xffedc6,0xd87332,0x333652][i%7];
  cast.add(A,venn?0:sable?1:2,Math.abs(sin(age*1.17+i))<.056,age,skin);
  oval(0,1.624,-.068,.441,.459,.434,locks);
  for(let j of [-1,1]){
   oval(.185*j,1.531,0,.063,.107,.065,skin);
   oval(.21*j,1.49,.018,.031,.048,.031,gold);
''' +s[s.index('   strand(j*.181',b):]
a=s.index('  oval(0,1.502');b=s.index('  const trim=ribbon',a)
s=s[:a]+'''  if(hero){
   if(sable){
    for(let v=0;v<7;v++)oval(.19+.019*cos(v*3),1.695-.033*v,.11-.024*v,.069,.076,.077,v%2?0xc54113:locks);
    thread(gold,.013,[[.101,1.715,.204],[.217,1.672,.131]]);
    brass(.181,1.689,.181,.052,.052,.033,gold);
    for(let j of [-1,1])brass(j*.217,1.441,.02,.036,.077,.036,gold)
   }
   A.copy(B);return
  }
'''+s[b:]
s=s.replace("person(90,-9.35,1.44,27.32,1.23,1.104,s,0,'venn');","person(90,-9.157,1.44,27.03+1.12*Math.max(-1,Math.min(1.87,s-13.9)),0,1.115,s,Math.max(0,Math.min(1,(s-12.91)*5,(15.77-s)*4)),'venn');")
s=s.replace("person(91,9.36,1.44,15.84,-1.12,1.067,s,0,'sable');","person(91,9.152,1.44,15.915+1.11*Math.max(-1.1,Math.min(.91,s-20.12)),0,1.085,s,Math.max(0,Math.min(1,(s-19.02)*5,(21.03-s)*5)),'sable');")
s=s.replace('2.834+.087*sin(5*t),29.59','2.814+.106*sin(5*t),29.57+.42*Math.tanh((t-13.9)*1.6)')
Path('market.js').write_text(s)
