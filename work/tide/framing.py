from pathlib import Path
p=Path('room.js')
s=p.read_text().replace('z:.87,x:21,y:12,px:0,py:0','z:.87,x:21,y:12,px:0,py:0,rise:0')
s=s.replace('((x-S.sable[0])/30)**2+((y-S.sable[1])/19)**2','((x-S.sable[0])/38)**2+((y-S.sable[1])/43)**2')
s=s.replace("max(abs(g.x-833)/36,abs(g.y-345)/33)","max(abs(g.x-832)/27,abs(g.y-344)/22)")
s=s.replace("if(p.id!=='sable'&&p.id!=='stairs')","if(p.id!=='sable'&&p.id!=='stairs'&&(p.id!=='bell'||g.read))")
s=s.replace("   const z=g.reduced?.858:ring?1.07:wind?.958:speech?.99:g.touched?.904:.87;","""   const side=speech&&(g.target==='well'||g.target==='fire');
   const bottom=speech&&g.target==='stairs';
   const z=g.reduced?.858:ring?1.07:wind?.958:side?1.015:bottom?.965:speech?.99:g.touched?.904:.87;""")
s=s.replace("   c.y=round(clamp(h*(.5-c.py*.5),0,h))","""   // Compose the fireside and tidal well above the portrait silhouettes.
   // At the stairs the dark lower edge of the room dissolves into the panel.
   const base=clamp(h*(.5-c.py*.5),0,h);
   const lift=(side||bottom)?max(0,g.y*z-(bottom?332:269)-(g.reduced?h/2:h)):0;
   c.rise+=(lift-c.rise)*a;
   c.y=round(base+c.rise)""")
s=s.replace("   const c=g.cam;plate();","""   const c=g.cam;
   if(c.rise>.01){ctx.fillStyle='#080815';ctx.fillRect(0,0,960,540)}
   plate();""")
s=s.replace('   TideLight.finish(ctx,g);',"""   TideLight.finish(ctx,g);
   const edge=648*c.z-c.y;
   if(edge<540){
     const fade=ctx.createLinearGradient(0,edge-95,0,edge-1);
     fade.addColorStop(0,'#08081500');fade.addColorStop(.56,'#08081579');fade.addColorStop(1,'#080815');
     ctx.fillStyle=fade;ctx.fillRect(0,edge-95,960,640-edge)
   }""")
p.write_text(s)
p=Path('scene.js')
s=p.read_text().replace("at:[851,211],reach:81","at:[851,211],reach:27").replace("reach:80,face","reach:60,face").replace("reach:87,face:'N'},\n  {id:'stairs'","reach:65,face:'N'},\n  {id:'stairs'")
p.write_text(s)
p=Path('../../work/tide/extras.py')
s=p.read_text().replace('858,370','855,362').replace("('sable',677,406)","('sable',677,400)")
p.write_text(s)
