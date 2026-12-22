from pathlib import Path
p=Path('integrate.py')
s=p.read_text().replace('const site=BellScene.location(id,api.chamber,api.voyage,api.battleTravel,api.copper);','const site=BellScene.location?.(id,api.chamber,api.voyage,api.battleTravel,api.copper);').replace('create(api,site.accent)','create(api,site?.accent)').replace('terrain:site.place','terrain:site?.place')
p.write_text(s)
p=Path('profiles.js')
s=p.read_text().replace("area=['field','mill'","area=['field','field'").replace("base=map.rock[ix]||0","base=map.rock[ix]||0").replace("(14+base*6)*30","(13+base*6+3*Math.sin(i*.12)+3*Math.sin(i*.041)+2*Math.sin(i*.4))*30")
p.write_text(s)
p=Path('battlefloor.js')
s=p.read_text().replace('[[440,136],[46,117]]','[[250,136],[46,117]]').replace('x===440','x===250').replace('right?-.95:.58','right?1.34:.58').replace('c.translate(811,71','c.translate(481,103').replace('c.scale(2,2);','c.scale(1.9,1.9);').replace('const y=148+sw','const y=138+sw').replace('for(let i=0;i<121;i++)','for(let i=0;i<188;i++)').replace("if(pt.y>3)box(2*pt.x,y-4,2,5,late?'#b07773':'#438477')","""if(pt.y>3){
       box(2*pt.x,y-4,2,5,late?'#b07773':'#438477');
       if(pt.x%3===0)box(2*pt.x,y-pt.y*2-2,2,pt.x%5+2,col)
     }""").replace("if(x%8<4)rect", """if(x%12<8)rect(x,y+2,1,1,'#e99446');
     if(x%11<2)rect(x,y+21+(x%2)*9,1,1,'#d5824b');
     if(x%6===1)rect(x,y+25,2,1,'#501c2b');
     if(x%8<4)rect""")
s=s.replace("   return a\n }\n function packet(t)", """   // Rig stays at the sides. Each lantern uses a hood of hammered brass.
   for(let y=0;y<=114;y++){
     for(const x of [481,489]){
       const dx=R(y*.33);
       rect(x-dx,y,2,1,'#200e24');
       if(y%3)rect(x-dx,y,1,1,'#a0663c')
     }
   }
   return a
 }
 function packet(t)""")
s=s.replace('if(ice){box(x,y,2+i%3,2,cream);','if(ice){box(x,y,2+i%3,2,cream);')
s=s.replace("   if(place==='sea')packet(t);", """   if(place==='sea')packet(t);
   if(place==='wood'||place==='field'){
     box(-16,175,992,214,grad(175,214,['#12485800','#1b515350','#0c152c98']));
     for(let i=0;i<59;i++){
       const x=i*83%954,y=212+i*61%170;
       box(x,y,6,2,'#1c1c35a1');box(x+2,y-2,3,2,'#7b93427e')
     }
   }""")
p.write_text(s)
