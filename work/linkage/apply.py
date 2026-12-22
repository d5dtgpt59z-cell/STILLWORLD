from pathlib import Path
s=Path('backup/source/machines.js').read_text()
rig=Path('rig.js').read_text().replace('const rig={body:hull.canvas,parts}',"""const inset=layer();inset.drawImage(pic,0,0);
   inset.globalCompositeOperation='source-atop';inset.fillStyle='#100818bb';inset.fillRect(0,0,w,h);
   const rig={body:hull.canvas,parts,inset:inset.canvas}""").replace('const {body,parts}=','const {body,parts,inset}=').replace('c.drawImage(pic,W*.038','c.drawImage(inset,W*.038')
s=s.replace(' function paint(',rig+' function paint(').replace('flash=0,field=false){','flash=0,field=false,impact=0){')
s=s.replace('   c.drawImage(pic,X,Y,W,H);',"""   if(field||!t)c.drawImage(pic,X,Y,W,H);
   else {
     const load=clamp(charge-impact);
     animate(c,pic,id,X,Y,W,H,t,load,impact,flash,col);
     discharge(c,id,ex,ey,X,Y,W,H,t,load,impact,col)
   }""").replace('load+hit,stage,recoil);','load+hit,stage,recoil,false,hit);')
Path('../../outputs/STILLWORLD-First-Light/machines.js').write_text(s)
