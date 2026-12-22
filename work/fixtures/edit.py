from pathlib import Path
base=Path('backup/source')
out=Path('staging/STILLWORLD-Compact')
def edit(name,*edits):
 s=(base/name).read_text()
 for a,b in edits:
  assert s.count(a)==1,a
  s=s.replace(a,b)
 (out/name).write_text(s)
edit('world/landmarks.js',("     if(kind==='tree'){",Path('props.js').read_text()+"     }else if(kind==='tree'){"))
edit('local-survey.js',('   for(const item of stops){',Path('mapping.js').read_text()+'   for(const item of stops){'),
 ('     if(inside&&k===\'door\'){','     let px=ax/unit,py=ay/unit;\n'+Path('place.js').read_text()+"     if(inside&&k==='door'){"),
 ('     let px=ax/unit,py=ay/unit;\n     if(/','     if(/'),
 ("k==='trail'?'shelf':'table'","k==='trail'?'shelf':'lever'"),
 ("?'beacon':'table';","?'beacon':'arrow';"))
s=(out/'local-survey.js').read_text().replace('[1478,684],','').replace('[558,766],','').replace('[1190,796],','')
s=s.replace('prop(u,v,\'skiff\',54)',"prop(u,v,'skiff',54)").replace("if(rnd()<.01&&clear(u,v,22,42))","if(rnd()<.01&&clear(u,v,22,42)&&room(u,v,36))")
s=s.replace('if(!room(u,v,10)||','if(!room(u,v,16)||').replace('if(water){\n         // Dock','if(water){\n         // Dock')
s=s.replace("if(plan.desk){const [,x,y]=plan.desk;for(let a=-1;a<=1;a++)prop(x/unit+a*28,y/unit+12,'table',50)}","if(plan.desk){const [,x,y]=plan.desk;prop(x/unit,y/unit+12,'ledger',64)}")
(out/'local-survey.js').write_text(s)
edit('world/land.js',
 (' function locate(stage,chapter,room,d){',Path('regions.js').read_text()+' function locate(stage,chapter,room,d){'),
 ('const q=cities.find(a=>a.id===id)||cities.find(a=>a.id===starts[chapter])||cities[0];','const q=chapter===1?region(chapter,id):region(chapter,room);'),
 ('make,locate,sites','make,locate,sites,region'))
s=(out/'local-survey.js').read_text()
s=s.replace('   const inside=',"""   const portChapter=({salt:3,works3:3,dock:5,wreck:5,platform:8,pilgrim:9,saltmead:9,beacon:11,siding:12,canal:13,lock:14,bellwalk:15,path3:3,path5:5,path9:9,path11:11,path12:12,path14:14,path15:15})[id];
   const factory=['bridge','pressure','threshold','scales','measure'].includes(id);
   const inside=""")
s=s.replace('const industrial=/','const industrial=factory||!portChapter&&/').replace('const water=!inside&&/','const water=!!portChapter||!factory&&!inside&&/')
s=s.replace('const forest=!inside','const forest=!inside').replace('   const propList=[];',Path('coast.js').read_text()+'   const propList=[];')
s=s.replace('if(rnd()<.01&&clear','if(!portChapter&&rnd()<.01&&clear').replace('if(rnd()<.17){box(u,v','if(!portChapter&&rnd()<.17){box(u,v')
s=s.replace("if(!arena&&!forest&&!inside", "if(!arena&&!forest&&!inside").replace("if(!arena&&!forest&&!inside&&!water&&!industrial&&!field&&!plan.edges)", "if(!arena&&!forest&&!inside&&!water&&!industrial&&!field&&!plan.edges)")
s=s.replace('[[487,750],[1100,800],[166,655]]','[[487,783],[1100,833]]')
(out/'local-survey.js').write_text(s)
