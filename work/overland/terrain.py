from pathlib import Path
f=Path('index.html')
s=f.read_text().replace('<script src="world/land.js"></script>',''.join('<script src="world/'+k+'.js"></script>\n' for k in ['landmarks','relief','survey'])+'<script src="world/land.js"></script>')
f.write_text(s)
f=Path('world/view.js')
s=f.read_text().replace('painted surface','tile surface').replace('air?1.26:sea?.91:.65','air?.82:sea?.49:.254').replace('sea?170:154,pitch=air?1/120:sea?1/150:1/365,vertical=air?.62:sea?.67:.86','sea?174:152,pitch=air?1/117:sea?1/135:1/1200,vertical=air?.65:sea?.7:.95').replace('const horizon=f-1/pitch','const horizon=air?87:sea?76:0').replace('0xff957c95:0xffe4dab5','0xff9a82c3:0xffdec797').replace('if(l<=.05)','if(y<horizon)').replace('stride>1.08?1:2','stride>.78?1:4').replace('min(1,max(0,(d-60)/(ground?620:air?415:320)))','min(1,max(0,(d-46)/(ground?680:air?345:265)))').replace('h*h*(3-2*h)*256','h*h*(3-2*h)*209').replace('if(!ground&&y<horizon+8+arc[i])','const row=ground?30:y-horizon-arc[i];\n         if(row<0)').replace('buffer[k]=(r|z|0xff000000)','buffer[k]=r|z|((row<10?row*25:255)<<24)').replace('horizon*2+44','horizon*2+52')
s=s.replace("if(l<=0||d>375)return null;\n     return [R(480+2*(ax*u+ay*v)/l),R(2*(f-vertical*d/l))]","""if(l<=0||d>342)return null;
     const sx=R(480+2*(ax*u+ay*v)/l),sy=R(2*(f-vertical*d/l));
     if(sx< -68||sx>1028||sy<0||sy>690||!ground&&sy<2*horizon+26)return null;
     return [sx,sy,l,d]""")
a=s.index('   // A very small');b=s.index('   if(air||sea)',a)
s=s[:a]+"""   // Keep the skyline upright. Only the ground rotates underneath the craft.
   const visible=[];
   for(const q of map.pts){
     const pt=project(q.x,q.y);
     if(pt)visible.push([...pt,q])
   }
   for(const [x,y,l,d,q] of visible.sort((a,b)=>a[1]-b[1])){
     const z=max(12,min(124,2*R(12/l))),w=z/2;
     c.save();c.globalAlpha=max(.35,min(1,1-(d-64)/420));
     c.fillStyle='#15163366';c.beginPath();c.ellipse(x,y-2,w*.92,w*.25,0,0,Math.PI*2);c.fill();
     c.drawImage(q.icon,x-w,y-R(z*45/48),z,z);
     c.restore()
   }
"""+s[b:]
s=s.replace("const px=u=>x+R((u+X)*w/W),py=v=>y+R((v+Y)*h/H);","""const px=u=>x+R((u+X)*w/W),py=v=>y+R((v+Y)*h/H);
   c.imageSmoothingEnabled=false;
   for(const q of map.pts){
     const z=q.stage?32:22;
     c.drawImage(q.icon,px(q.x)-z/2,py(q.y)-z+3,z,z)
   }""").replace("const u=q.id==='post'?a-56:a,v=b+(q.id==='post'?7:q.id==='rill'?14:-27);","""const u=a+({post:-44,works:32,bay:-24,sky:14,city:15,pilgrim:16,wood:-17}[q.id]||0);
       const v=b+({post:7,rill:11,bay:8,works:-45,lane:-47,wood:7,sky:12,abbey:9,pilgrim:-48,spindle:-44}[q.id]||-48);""")
s=s.replace('if(p.near&&p.mode!==\'air\'&&p.nearAction)TideUI.banner(c,p.nearAction,480,164);',"if(p.near&&p.mode!=='air'&&p.nearAction&&!p.speed)TideUI.banner(c,p.nearAction,480,groundLine(p.mode));").replace('groundLine(p.mode)',"p.mode==='boat'?202:165")
f.write_text(s)
f=Path('pause.js')
s=f.read_text().replace('rows.forEach(([k,v],j)=>{type(k,x,190+j*31,mint);type(v,x+107,190+j*31,paper,0,297)})','const step=rows.length>10?24:31;\n     rows.forEach(([k,v],j)=>{type(k,x,190+j*step,mint);type(v,x+107,190+j*step,paper,0,297)})')
f.write_text(s)
