from pathlib import Path
src=Path('outputs/STILLWORLD-The-Tide-Room/production/pack-actors.cjs')
s=src.read_text().replace('height=rows*4*96','height=(rows*4+(venn?1:0))*96')
s=s.replace("settle:{frames:[14,15,0],ms:[60,90,80]},", """settle:{frames:[14,15,0],ms:[60,90,80]},
   clasp:{frames:[80,81,82,83,82,81,80],ms:[75,85,100,175,115,75,75],atlasRow:20,columnsPerDirection:4},
   bellPull:{frames:[80,81,82,83,82,81,80],ms:[55,60,70,145,70,60,55],atlasRow:20,columnsPerDirection:4},""")
s=s.replace("const l=i%cols*96,t=(row*rows+Math.floor(i/cols))*96","const l=(i<80?i%cols:4*row+i-80)*96,t=(i<80?row*rows+Math.floor(i/cols):20)*96")
s=s.replace(" const dy=p.up,gesture=p.gesture||0"," const dy=p.up,gesture=p.gesture||0\n if(p.lift)arm(im,p.elbow,58,45+dy,...p.lift,.94)")
s=s.replace("  if(i===0&&gesture){","  if(i===1&&p.lift)continue\n  if(i===0&&gesture&&!k.north){")
s=s.replace("  for(let i=0;i<4;i++){\n   const near", """  const elbow=sideKit(art(3))
  for(let i=0;i<4;i++){
   const lift=d==='N'?[[0,0],[-31,-46],[-50,-74],[-58,-96]][i]:null
   const overhead=d==='N'?[[0,0],[-53,-84],[-73,-136],[-91,-174]][i]:null
   const tuck=[[0,-25],[-12,-82],[-26,-127],[-30,-158]][i]
   write(80+i,pose({feet:[[-4,0,0],[3,0,0]],arms:[[7,4],tuck],lean:0,up:i>2?-1:0,nod:i>0?1:0,wind:i-1,cape:0,gesture:i,lift:overhead,elbow}))
   const near""")
s=s.replace("wind:i-1,cape:0,gesture:i}))","wind:i-1,cape:0,gesture:i,lift,elbow}))")
src.write_text(s)
src=src.parents[1]/'actors.js'
s=src.read_text().replace("frame=select(action*515,[10,11,12,13,12,11,10],[55,60,70,145,70,60,55])", """const offset=s.target==='bell'&&dir==='N'?70:0
      frame=offset+select(action*515,[10,11,12,13,12,11,10],[55,60,70,145,70,60,55])""")
s=s.replace("frame=select(glance,[5,6,7,8],[100,280,120,150])", """frame=hero&&dir!=='N' ? select(glance,[80,81,82,83,82,81,80],[65,75,95,150,105,85,75])
            : select(glance,[5,6,7,8],[100,280,120,150])""")
s=s.replace("const sx=96*(pose.frame%colCount)", "const sx=96*(pose.frame<80?pose.frame%colCount:4*row+pose.frame-80)")
s=s.replace("const sy=96*(row*(hero?5:1)+Math.floor(pose.frame/colCount))", "const sy=96*(pose.frame<80?row*(hero?5:1)+Math.floor(pose.frame/colCount):20)")
src.write_text(s)
