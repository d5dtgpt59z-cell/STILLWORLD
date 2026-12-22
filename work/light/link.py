from pathlib import Path
import re
def mod(name,old,new):
 p=Path(name);s=p.read_text();assert old in s;p.write_text(s.replace(old,new,1))
p=Path('world/depths.js')
s=p.read_text()
dialogue=re.findall(r"\[\s*\['(?:Pip|Venn)'.*?\]\s*\]",s,re.S)
print(len(dialogue))
assert len(dialogue)==9
out=[]
for key,line in zip('galley supper sky field rail city vault ruins camp'.split(),dialogue):
 out.append(key+':'+line)
 s=s.replace(line,'LiftLines.'+key)
Path('theater/lifts.js').write_text('window.LiftLines={\n'+',\n'.join(out)+'\n};\n')
s=s.replace('   stop();film={lines,index:0,t:0,done};',"""   stop();
   const key=Object.keys(LiftLines).find(k=>LiftLines[k]===lines);
   if(key&&api.playFilm('lift_'+key,()=>{done?.();api.checkpoint()}))return;
   film={lines,index:0,t:0,done};""")
s=s.replace("const art=im[room[1]],r=names.indexOf(id),","const art=im['plates/lift-'+id+'.png'],")
s=re.sub(r"(  \w+:\['[^']+',)'[^']+',",r"\1",s,count=14)
s=s.replace('const dest=i=>i===5?\'grotto\':rooms[id][i]',"const dest=i=>i===5?'grotto':rooms[id][i-1]").replace("rooms[room[i]]?.[0]||room[i]","rooms[room[i-1]]?.[0]||room[i-1]")
s=s[:s.index('     captain:[')]+"""     captain:[.18,.81,.50,.79],galley:[.29,.75,.52,.80],engine:[.18,.81,.57,.82],
     sky:[.23,.8,.54,.82],field:[.18,.83,.58,.79],rail:[.14,.86,.59,.82],
     city:[.19,.80,.57,.80],vault:[.21,.79,.61,.84],pit:[.15,.86,.54,.81],
     well:[.21,.79,.57,.80],nest:[.17,.84,.47,.78],camp:[.4,.8,.54,.81],
     grotto:[.23,.72,.49,.8],ruins:[.21,.81,.56,.8]
"""+s[s.index('   };\n   const [left,right,back,front]'):]
s=s.replace('sx=ax(.446),sy=ay(.41)','sx=ax(.28),sy=ay(.652)').replace('sx=ax(.54),sy=ay(.07)','sx=ax(.66),sy=ay(.23)').replace("engine:[[.5,.12]]","engine:[[.5,.419]]").replace("galley:[[.48,.26]]","galley:[[.51,.385]]").replace("if(id==='vault'||id==='sky')","if(id==='sky')").replace('ay(.63)','ay(.677)')
s=s[:s.index('     for(let i=0;i<13;i++)')]+s[s.index('     for(let j=0;j<44;j++)'):]
s=s[:s.index("   if(id==='field'){")]+"""   if(id==='field'&&flag('stone'))for(let j=0;j<7;j++)lamp(ax(.135+j*.12),ay(.45+.02*abs(j-3)),14,gold);
   if(id==='vault'&&flag('deepKey'))lamp(ax(.49),ay(.33),68,mint);
"""+s[s.index("   if(id==='field'||id==="):]
s=s.replace("flag('photo')?im['plates/homes.png']","flag('photo')?im['plates/lift-supper.png']")
p.write_text(s)
mod('index.html','<script src="theater/crossings.js"></script>','<script src="theater/crossings.js"></script>\n<script src="theater/lifts.js"></script>')
mod('theater/stage.html','<script src="screen.js">','<script src="lifts.js"></script><script src="screen.js">')
mod('combat/scene.js',"im[({starIron:'rootVault',tidePet:'wreck',emberPet:'cutting'})[s.arena]||'mine']","im['plates/lift-'+(({starIron:'vault',tidePet:'well',emberPet:'nest'})[s.arena]||'pit')+'.png']")
