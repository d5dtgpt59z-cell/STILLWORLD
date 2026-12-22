from pathlib import Path
p=Path('index.html')
s=p.read_text()
s=s.replace('<script src="combat/scene.js">',''.join('<script src="combat/'+k+'.js"></script>\n' for k in ['puppet','keeper','mine-poses','road-poses'])+'<script src="combat/scene.js">')
p.write_text(s)
p=Path('combat/scene.js')
s=p.read_text()
i=s.index(' let eyeX=');j=s.index(' function light(',i)
s=s[:i]+""" const opponents=EnemyStage({...tools,im,shade,compass,star,gold,aqua,amber});
 const hit=[0,0,0],masks={};
"""+s[j:]
s=s.replace('actors.emit(e,d);','actors.emit(e,d);opponents.signal(e,d);').replace('         hurt[j]=.29;\n','').replace('death[j]=0;spray','spray').replace('actors.update(dt);','actors.update(dt);opponents.update(dt);')
i=s.index('   for(let i=0;i<2;i++){');j=s.index('   floats=',i)
s=s[:i]+s[j:]
i=s.index(' // A defeated enemy');j=s.index(' function heroPose(',i)
s=s[:i]+s[j:]
i=s.index('   if(mine){\n     drawBeast');j=s.index('   for(const i of [1,0,2])',i)
s=s[:i]+"""   let pins;
   if(mine){
     const bat=opponents.draw(s.enemies[1],a,motion);
     if(high)heroPose(f,s.team[0],z,t,contact);
     const slag=opponents.draw(s.enemies[0],a,motion);
     pins=a?.foe===1?bat:slag
   }else pins=opponents.draw(s.boss,a,motion);
"""+s[j:]
s=s.replace('creatures(a,z,t,eyeX,eyeY)','creatures(a,z,t,pins)').replace('fx.foreground(s,a,z,t,contact)','fx.foreground(s,a,z,t,contact,pins)')
p.write_text(s)
p=Path('combat/creature-fx.js')
s=p.read_text().replace('function whistle(q,x,y,support,t){','function whistle(q,x,y,support,t,bell){')
i=s.index('    const lunge=hold(q,-.35')
j=s.index('    const hue=',i)
s=s[:i]+"""    const [X,Y]=bell||[anchors.whistle[0]+54,anchors.whistle[1]+9];
"""+s[j:]
s=s.replace('function draw(a,z,t,eyeX,eyeY){',"function draw(a,z,t,pins){\n    const [eyeX,eyeY]=pins.eye||[330,207];").replace("whistle(q,x,y,key==='shift',t)","whistle(q,x,y,key==='shift',t,pins.bell)")
p.write_text(s)
p=Path('combat/effects.js')
s=p.read_text().replace('function foreground(s,a,z,t,contact){','function foreground(s,a,z,t,contact,pins){')
s=s.replace('function toll(s,q){','function toll(s,q,bell){').replace('c.translate(211,226);c.scale(1,.61)','c.translate(...(bell||[211,226]));c.scale(1,.61)').replace("if(m==='toll')toll(s,q);","if(m==='toll')toll(s,q,pins.bell);")
s=s.replace('function stones(x,y,q,crush){','function stones(x,y,q,crush,fist){').replace("else stones(x,y,q,m==='crush')","else stones(x,y,q,m==='crush',pins.fist)")
s=s.replace('     plume(275,105,422,148,x,y-64,16,',"""     const [px,py]=fist||[315,329],sx=mix(px,317,u),sy=mix(py,330,u);
     plume(sx,sy,(sx+x)*.5,min(sy-55,196),x,y-64,16,""").replace('plume(268,105,430,117,x,y-72,3','plume(sx-4,sy-5,(sx+x)*.5,min(sy-72,178),x,y-72,3')
p.write_text(s)
