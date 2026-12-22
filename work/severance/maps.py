from pathlib import Path
def patch(file,old,new):
 p=Path(file+'.js');s=p.read_text();assert old in s,old;p.write_text(s.replace(old,new,1))
patch('grove/scene','pic=window.StillTiles?.frame(im,art)??im[art]',"native=window.StillTiles?.frame(im,art)??im[art],pic=rooms[room].survey||LocalSurvey.build(api,room,rooms[room],native.width,native.height)")
patch('grove/scene','c.imageSmoothingEnabled=z<1;c.drawImage(pic','c.imageSmoothingEnabled=false;c.drawImage(pic')
patch('dungeons/view',"pic=window.StillTiles?.frame(im,id)??im[id],{nodes}=map;","native=window.StillTiles?.frame(im,id)??im[id],{nodes}=map;\n const pic=LocalSurvey.build(api,id,{field:map,name:map.name,unit:2},native.width,native.height);")
patch('dungeons/view','{art:id,name:map.name','{art:id,survey:pic,name:map.name')
patch('grove/inside','c.drawImage(window.StillTiles?.frame(im,plan.art)??im[plan.art],left,y,w,top+h-y,left,y,w,top+h-y);',"""c.fillStyle='#49253c';c.fillRect(left-5,y,w+10,top+h-y);c.fillStyle='#d7804a';c.fillRect(left-5,y,w+10,8);c.fillStyle='#ffce7e';c.fillRect(left-5,y,w+10,3);""")
patch('grove/inside','c.drawImage(pic,0,0);IndoorView','c.imageSmoothingEnabled=false;c.drawImage(LocalSurvey.build(api,id,room,pic.width,pic.height,"interior"),0,0);IndoorView')
patch('towns','plate=window.StillTiles','native=window.StillTiles')
patch('towns','  const life=LivingScene(api,id);',"""  const plate=LocalSurvey.build(api,id,{bounds:edge,holes,stops:points},native.width,native.height);
  const life=LivingScene(api,id);""")
patch('towns','life.paint(t,x,y,z);','')
patch('towns','c.imageSmoothingEnabled=z<1;\n    window.StillTiles','c.imageSmoothingEnabled=false;\n    window.StillTiles')
patch('journey','plate=window.StillTiles','native=window.StillTiles')
patch('journey','  function project(e,x,y){',"""  const plate=LocalSurvey.build(api,'district',{edges,stops:Object.entries(places).map(([k,[x,y]])=>[k,x,y,35,x,y-84])},native.width,native.height,'grove');
  function project(e,x,y){""")
patch('journey','wind.paint(t,ox,oy,z);','')
patch('neighborhoods/routes',"""   const picture=Object.assign(document.createElement('canvas'),{width:plan.width,height:plan.height});
   plan.paint(picture.getContext('2d'));""","""   const picture=LocalSurvey.build(api,route.id+'-'+variant+'-'+part,plan,plan.width,plan.height,inside?'interior':variant);
   plan.front=null;
   plan.animate=(c,t)=>{
     const local=plan.stops.local;
     if(!local)return;
     const [, , ,x,y]=local;
     const row=inside?3:0;
     c.drawImage(api.im.residents,64*(Math.floor(t*4)%17),96*row,64,96,x-32,y-4,64,96)
   };""")
patch('neighborhoods/view','c.imageSmoothingEnabled=zoom<1;c.drawImage(picture','c.imageSmoothingEnabled=false;c.drawImage(picture')
patch('combat/field',"room=window.StillTiles?.frame(im,id+'Field')??im[id+'Field'];","room=LocalSurvey.build(api,id+'Field',{open:(x,y)=>open(x,y),unit:2},960,540,id);") if False else None
patch('combat/field',"room=window.StillTiles?.frame(im,id+'Field')??im[id+'Field'];","native=window.StillTiles?.frame(im,id+'Field')??im[id+'Field'];")
patch('combat/field','const open=(x,y)=>inside(floor,x,y)&&(bridge||!inside(rock,x,y));',"""const open=(x,y)=>inside(floor,x,y)&&(bridge||!inside(rock,x,y));
 const room=LocalSurvey.build(api,id+'Field',{open,unit:2},960,540,id);""")
patch('lighthouse','ctx.drawImage(images.room,0,0);',"""ctx.imageSmoothingEnabled=false;ctx.drawImage(LocalSurvey.build(api,'lighthouse',{bounds:S.floor,unit:2,stops:[['spire',655,373,50,655,186],['lamp',106,370,40,106,251],['gear',1020,405,57,1020,311]]},1152,648,'interior'),0,0);""")
patch('world/depths',"const art=im['plates/lift-'+id+'.png'],u=(x-58)/844;","const u=(x-58)/844;")
patch('world/depths','h=R(w*art.height/art.width)','h=R(w*9/16)')
patch('world/depths','   c.drawImage(art,ox,oy,w,h);',"""   const art=LocalSurvey.build(api,'lift-'+id,{unit:2,
     bounds:[[left*960,back*540],[right*960,back*540],[right*960,front*540],[left*960,front*540]],
     stops:[[ship()?'desk':id==='vault'?'engine':id==='field'?'gate':'tower',480,back*540,50,480,back*540-71],
       ['lamp',left*960,back*540,40,left*960,back*540-31],['lamp',right*960,back*540,40,right*960,back*540-31]]},960,540,ship()?'interior':id);
   c.imageSmoothingEnabled=false;c.drawImage(art,ox,oy,w,h);""")
