from pathlib import Path
f=Path('index.html')
f.write_text(f.read_text().replace('<script src="combat/scene.js">','<script src="combat/cels.js"></script>\n<script src="combat/actors.js"></script>\n<script src="combat/scene.js">'))
f=Path('build-battles.cjs')
f.write_text(f.read_text().replace("'venn','sable','pip'];","'venn','sable','pip','vennMotion','sableMotion','pipMotion'];"))
f=Path('combat/scene.js')
s=f.read_text().replace(' let eyeX='," const actors=BattleActors({...tools,im,fx});\n let eyeX=").replace("'sable','pip','venn','bell0'","'bell0'")
s=s.replace(' function emit(e,d,s){',' function emit(e,d,s){\n   actors.emit(e,d);').replace(' function update(dt){',' function update(dt){\n   actors.update(dt);')
s=s.replace("step(stun,.17,.29)*(['venn','sable','pip'].includes(id)?.21:.36)","step(stun,.17,.29)*.36")
i=s.index('   const move=a?.key,counter=')
j=s.index('   const selected=',i)
s=s[:i]+"""   // Reduced motion retains the original still silhouettes and fixed feet.
   const animated=motion?actors.pose(s,hero,contact):null;
   const x=animated?.x??baseX,y=animated?.y??baseY;
   const floor=animated?.base??baseY,jump=max(0,floor-y);
"""+s[j:]
s=s.replace('shade(x,y+jump-1,dead?84:69,12,.9-jump*.007);','shade(x,floor-1,dead?84:69-jump*.16,12-jump*.045,max(.27,.9-jump*.007));')
i=s.index('   const W=R(scale*160)')
j=s.index('   if(selected',i)
s=s[:i]+"""   if(animated){
     actors.paint(hero.id,scale,animated.clip,animated.n,x,y,hit[i])
   }else{
     let pose=guard?1:0;
     if(own)pose=['guard','counter'].includes(a.key)?1:z<a.impact-.15?4:z<a.impact+.16?5:6;
     if(a?.actor===-1&&i===0&&a.returnType&&a.returnType!=='mail'){
       const beat=z-a.impact;pose=beat<.22?1:beat<.39?4:beat<.67?5:beat<.96?6:0
     }
     if(hit[i]>.06)pose=2;
     else if(dead)pose=3;
     else if(s.result==='win'&&s.ending>.41+i*.15)pose=7;
     const W=R(scale*160),H=R(scale*144);
     c.drawImage(im[hero.id],pose%4*160,(pose>>2)*144,160,144,x-R(W/2),y-R(scale*134),W,H)
   }
"""+s[j:]
f.write_text(s)
f=Path('combat/effects.js')
s=f.read_text().replace('function wake(x,y,X,Y,u,at,relay,im){','function wake(x,y,u,at,relay,echo){')
i=s.index('      const p=clamp(u-.159*i)')
j=s.index('    c.globalAlpha=.85;',i)
s=s[:i]+"""      c.globalAlpha=.11+(3-i)*.055;c.globalCompositeOperation='source-over';
      echo(c,i)
    }
    lens(relay?aqua:flame,x+76,y-76,120,34,.67);
"""+s[j:]
s=s.replace('const cast=ramp(z,.01,.253),sx=attack?665:mix(666,605,cast),sy=attack?204:mix(215,160,cast);',"""const cast=ramp(z,.067,.26),sx=attack?652:mix(666,605,cast),sy=attack?215:mix(215,160,cast);""").replace('u=step(q,-.335,.002);','u=step(q,attack?-.262:-.328,.002);')
s=s.replace('post(807,280,X,Y,step(q,-.387,0)','post(805,295,X,Y,step(q,-.262,0)').replace('const u=ramp(z,0,a.impact);\n       if(u<.92)envelope(x-40-68*sin(PI*u),y-91-69*sin(TAU*u),.9*(1-u*u),-.29,17*u);',"""const u=ramp(z,.13,a.impact);
       if(u>0&&u<.92)envelope(x-47-68*sin(PI*u),y-65-55*sin(PI*u),.9*(1-u*u),-.29,17*u);""")
f.write_text(s)
