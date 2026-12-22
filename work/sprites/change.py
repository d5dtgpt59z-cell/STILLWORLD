from pathlib import Path
p=Path('journey.js');s=p.read_text().replace('let mounted=false,encounterAt=1850+Math.random()*690;','let mounted=false;').replace(',until:Math.max(1,encounterAt-hero.distance)','')
s=s[:s.index('      if(saved.until')]+s[s.index('\n',s.index('      if(saved.until')):]
s=s[:s.index('    if(changed&&hero.distance')]+s[s.index('  }\n  function goal()'):]
p.write_text(s)
p=Path('roaming.js');s=p.read_text().replace('function(open,speed=110)','function(open,speed=110,rx=24,ry=14)').replace('(hero.x-s.x)/24,(hero.y-s.y)/14','(hero.x-s.x)/rx,(hero.y-s.y)/ry');p.write_text(s)
p=Path('world/travel.js');s=p.read_text().replace('=>pass(x/5,y/5),97);','=>pass(x/5,y/5),97,16,13);')
s=s.replace(' function refresh(){',''' // Distance schedules a visible traveler ahead. Only its collision
 // can start combat. Use local coordinates across the world seam.
 let visitor=null;
 function scout(vx,vy){
   const sea=afloat(),length=hypot(vx,vy);
   if(!length)return;
   const lead=sea?42:h.mode==='mount'?32:27;
   const x=h.x+vx*lead/length,y=h.y+vy*lead/length;
   if(!pass(x,y,!sea)||map.pts.some(q=>hypot(delta(x-q.x,W),delta(y-q.y,H))<24)){
     until=12;return
   }
   const choices=sea?['ray']:y>300?['parasol','parasol','coffin']:['coffin','ray','parasol'];
   const mob={slot:'visitor',kind:choices[floor(Math.random()*choices.length)],range:110,x:x*5,y:y*5,offset:0};
   visitor={sea,mob,ai:FieldPursuit((a,b)=>pass(a/5,b/5,!sea),sea?152:97,sea?30:16,sea?30:13)};
   until=roll()
 }
 function refresh(){''').replace('   })\n }\n function encounter(q){','''   });
   if(visitor&&!flying()&&visitor.sea===afloat()){
     const at=visitor.ai.position(visitor.mob),x=at.x/5,y=at.y/5;
     h.patrols.push({...visitor.mob,x,y,sea:visitor.sea,alert:distance(x,y)<22&&!here()})
   }
 }
 function encounter(q){''')
s=s.replace("   const enemy=h.patrols.find(m=>m.alert);\n   if(!q&&enemy)return encounter(enemy);\n","")
s=s.replace("rest();h.mode=mode;h.tip='';","rest();h.mode=mode;if(flying()||visitor&&visitor.sea!==afloat())visitor=null;refresh();h.tip='';")
i=s.index('   if(d>.01&&until<=0');j=s.index('   if(travelled&&',i)
s=s[:i]+'''   if(visitor){
     const {mob,ai}=visitor;
     const dx=delta(h.x-mob.x/5,W),dy=delta(h.y-mob.y/5,H);
     const hit=ai.step(dt,{x:mob.x+dx*5,y:mob.y+dy*5},[mob],!!here());
     if(hit){
       visitor=null;until=roll();rest();refresh();commit();api.roam(hit.kind);return
     }
     if(hypot(dx,dy)>85)visitor=null;
     refresh()
   }else if(d>.01&&until<=0&&!flying()&&!here()&&!h.patrols.some(q=>q.alert)){
     scout(vx,vy);refresh()
   }
'''+s[j:]
p.write_text(s)
p=Path('world/view.js');s=p.read_text().replace(' const ship=SurveySkiff',' const sprite=SurveySprites();\n const ship=SurveySkiff')
i=s.index('   if(ground)for(const q of p.patrols');j=s.index('   if(air||sea){',i)
s=s[:i]+'''   if(!air)for(const q of p.patrols||[]){
     if(!!q.sea!==sea)continue;
     const pt=project(q.x,q.y);if(!pt)continue;
     const [x,y,l]=pt,w=24*max(2,R(1/l)),fly=q.kind==='ray';
     const frame=[0,1,0,2][floor(t*(q.alert?9:5)+q.offset)%4];
     c.save();c.translate(x,y);c.fillStyle='#19142b66';
     c.beginPath();c.ellipse(0,0,w*.29,w*.065,0,0,Math.PI*2);c.fill();
     if(x<480)c.scale(-1,1);
     c.drawImage(sprite(q.kind,'S',frame,q.alert),-w/2,-w-(fly?R(w*.05):0),w,w);
     c.restore();
     if(q.alert){
       const top=y-w-12;
       diamond(c,x,top,12,'#ffca76');diamond(c,x,top,10,'#9e2226');
       TideUI.words(c,x,top-7,'!','#fff6d7',1,.5)
     }
   }
'''+s[j:]
i=s.index("     else if(p.who==='pip')");j=s.index('\n   }\n }\n function pinpoint',i)
s=s[:i]+'''     else{
       const frame=p.speed&&!api.reduced?[0,1,0,2][floor(p.steps/2.8)%4]:0;
       const w=24*R(1/scale);
       c.fillStyle='#19142b66';c.beginPath();c.ellipse(x,y,w*.26,w*.06,0,0,Math.PI*2);c.fill();
       c.drawImage(sprite(p.who,p.dir,frame),x-w/2,y-w,w,w)
     }'''+s[j:]
p.write_text(s)
