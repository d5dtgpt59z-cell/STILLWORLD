from pathlib import Path
p=Path('edit.py')
s=p.read_text().replace("edit('combat/hud.js',",'''edit('combat/hud.js',
 ("if(a.saved>=0)return [a.title,'The double takes the hit.'];","""if(s.boss.part?.left===0&&t.key==='appeal')return ['Backlash','The scales strike back.'];
       if(s.boss.part?.left===0&&t.key==='sap')return ['Reverse Sap','The roots heal the target.'];
       if(a.saved>=0)return [a.title,'The double takes the hit.'];"""),''')
s=s.replace("edit('world/depths.js',",'''edit('world/depths.js',
 (" function supper(){"," function supper(){\\n"+Path('table.js').read_text()),
 ("if(!film&&!hidden){\\n     const px=ax(left", "if(!film&&!hidden&&id!=='relay'){\\n     const px=ax(left"),
 ("if(id==='captain'){\\n     const px=ax(.5)", """if(id==='galley'&&aboard(2)&&aboard(0)&&!film&&!hidden){
     const a=ax(left+(right-left)*612/844),b=ay(back)+43;
     for(let j=0;j<3;j++)box(a-11+j*9,b-17+R(sin(t*3+j)*2),4,9,color);
     lamp(a,b-14,17+5*sin(t*3),color);
     if(abs(x-670)<80&&y>338)type('W   Inspect',a,b-133,paper,.5,183)
   }
   if(id==='captain'){
     const px=ax(.5)"""),''').replace("id==='galley'&&aboard(2));","id==='galley'&&aboard(2)&&aboard(0));")
p.write_text(s)
p=Path('room.js');p.write_text(p.read_text().replace("id==='galley'||id==='city'","id==='city'"))
