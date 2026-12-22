from pathlib import Path
p=Path('Wayside.js')
s=p.read_text()
s=s[:s.index('       for(let j=0;j<4;j++){b(-25')]+Path('unique.js').read_text()+s[s.index('\n     }\n   }\n   c.restore()',s.index('       for(let j=0;j<4;j++){b(-25')):]
s=s.replace('const {props,unit,water,industrial,inside,dark,ripples}', 'const {props,unit,water,industrial,inside,dark,ripples,wheat}').replace('   if(!front)for(const [x,y,w]',"""   if(!front)for(const [x,y] of wheat){
     const sway=R(1.45*sin(x*.19+y*.08-t*2.6));
     b(x+sway,y-3,1,3,'#f3bb54');b(x+sway,y-4,2,1,'#ffdf79')
   }
   if(!front)for(const [x,y,w]""")
s=s.replace('   let flock=flights.get(p);',"""   if(front&&!inside&&t&&(dark||!industrial)){
     const count=dark?36:13;
     for(let j=0;j<count;j++){
       const x=bx*.17+(j*137+t*(j%3+1))%(p.width/unit),y=by*.14+(j*79+t*(dark?-7:3)+p.height/unit*100)%(p.height/unit);
       const u=sin(t*1.4+j*.31);
       c.globalAlpha=.28+.18*u;
       if(dark){b(x,y,1,5,'#b2e6ff');b(x-1,y+2,3,1,'#fdffff')}
       else{b(x,y+u*3,3,1,'#f4cc77');b(x+1,y+u*3-1,2,1,'#bcd958')}
     }
   }
   c.globalAlpha=1;
   let flock=flights.get(p);""")
p.write_text(s)
p=Path('patch.py')
s=p.read_text().replace("edit('local-survey.js',","""edit('local-survey.js',('const propList=[]','const propList=[],wheat=[]'),('box(x,b,2,6,', 'if(x%4===0)wheat.push([x,b]);box(x,b,2,6,'),""").replace('map.breeze={unit,','map.breeze={wheat,unit,')
s=s.replace('c.translate(-R(145*intro),-R(44*intro));c.globalAlpha*=1-intro*.9','c.translate(-R(78*intro),-R(32*intro));c.globalAlpha*=1-intro*.18')
s=s.replace("     if(has(r,'fixed'))return api.localLine(who,line);","""     if(has(r,'fixed'))return api.choose(name,['Talk to '+who,'Take the back way inside','Leave'],i=>{
       if(i===0)api.localLine(who,line);
       if(i===1)cross(()=>{load(r,'room','door');api.fx('door')})
     });""")
s=s.replace("const points=d.points||[];","const points=Array.isArray(d.points)?d.points:(d.targets||[]).filter(Array.isArray).map(([id,x,y])=>({id,x,y}));")
s=s.replace("const focus=points.find", "const focus=points.find")
s=s.replace("const kind=room+", "const kind=room+")
s=s.replace("('function start(to,resume){'", """(" if(!outing&&scene?.field)return", " if(travel?.interior?.()||current()?.state?.()?.district==='room')return 'wood';\\n if(!outing&&scene?.field)return"),('function start(to,resume){'""")
p.write_text(s)
