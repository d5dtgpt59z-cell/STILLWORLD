from pathlib import Path
def change(f,src,dst):
 p=Path(f)
 s=p.read_text()
 assert src in s,src
 p.write_text(s.replace(src,dst))
change('production/pack-actors.cjs','   verify(im,who+',"""   // Sable stands against warm, dark drawers. Bring the sea-blue fabric
   // forward, then pick out upward-facing strands in the high window light.
   if(!venn)for(let y=2;y<85;y++)for(let x=0;x<W;x++){
     let k=idx(x,y)
     if(!im[k+3])continue
     if(y<42 && !im[k-4*W+3] && im[k]>im[k+2]*.8) {
       im[k]=clamp(im[k]+88,0,242);im[k+1]=clamp(im[k+1]+52,0,172);im[k+2]=clamp(im[k+2]+15,0,121)
     }
     if(y>39 && y<78 && im[k+2]>im[k]+3 && im[k+1]>im[k]*.92 && im[k+2]>38) {
       im[k+1]=clamp(im[k+1]*1.47,0,194);im[k+2]=clamp(im[k+2]*1.39,0,219)
     }
   }
   verify(im,who+""")
change('scene.js',"s(0,'Tea?')","s(1,'Tea?')")
change('scene.js',"v(5,'That can’t be ours.'),s(3,'Are you sure?')","v(3,'That can’t be ours.'),s(0,'Are you sure?')")
change('dialogue.js',' function speech(c,a,g){',""" // Eyelids are drawn in the neutral portrait's native pixel coordinates.
 // Only replace the small eye region. Keep the eyebrow, scar and hair fixed.
 function blink(c,venn){
  const eyes=venn?[[165,101,25,6,2],[218,107,13,6,2]]:[[118,103,16,7,-1],[159,103,28,8,0]];
  const palette=venn?['#623139','#8f453d','#b66450','#4b2431','#200e1e']:['#773233','#aa4535','#e88653','#682632','#230c1c'];
  for(const [left,top,w,h,slant] of eyes){
    for(let j=0;j<w;j++){
      const u=j/(w-1),edge=4*u*(1-u);
      const y=top+round(u*slant),d=round(h*(.43+.65*edge)),x=left+j;
      const a=y-1-round(edge*2);
      box(c,x,a,1,y+d-a,palette[0]);
      box(c,x,a+1,1,y+d-a-1,palette[1]);
      if(edge>.35)box(c,x,a+round(d*.61),1,round(d*.34),palette[2]);
      box(c,x,y+d-2,1,4,palette[3]);box(c,x,y+d-2,1,2,palette[4])
    }
  }
 }
 function speech(c,a,g){""")
change('dialogue.js','  c.drawImage(im,sx,sy,320,320,x,y,sz,sz);',"""  c.drawImage(im,sx,sy,320,320,x,y,sz,sz);
  const phase=age%(isV?4.7:4.2);
  if(!g.reduced&&q.face===0&&phase>1.06&&phase<1.18){
    c.shadowColor='transparent';c.translate(x,y);c.scale(sz/320,sz/320);
    blink(c,isV)
  }""")
change('room.js','// shared by the field, painted layers, screen-space prompts.','// shared by the field, painted layers and screen-space prompts.')
change('room.js','g.dir=direction(g.x-ox,g.y-oy);',"""// On a diagonal, preserve the current facing where possible. Tiny
     // floating-point differences between axes must not flip the pose.
     const vx=g.x-ox,vy=g.y-oy;
     if(abs(abs(vx)-abs(vy))<.001){
       if(g.dir!==(vx<0?'W':'E')&&g.dir!==(vy<0?'N':'S'))g.dir=vy<0?'N':'S'
     }else g.dir=direction(vx,vy);""")
change('room.js','g.x>716?', 'g.x>716?')
change('room.js','const d=g.reduced?0:wind||ring?-1:clamp((g.y-437)/142,-1,1);','const d=g.reduced?0:wind||ring?-1:speech?clamp((g.y-360)/65,-.76,1):clamp((g.y-437)/142,-1,1);')
change('dialogue.js','  let x=isV?-8:690,y=262,sz=278,im=isV?a.vennP:a.sableP;',"""  let x=isV?-8:690,y=262,sz=278,im=isV?a.vennP:a.sableP;""")
