from pathlib import Path
root=Path(__file__).resolve().parents[3]/'outputs/STILLWORLD-First-Light'
def read(name):
 global f
 f=root/name
 return f.read_text()
def write(s):
 f.write_text(s)
s=read('combat/icons.js')
s=s.replace('  window.BellIcon = function',"""  // Accessories retain their silhouettes from the first drop through every grade.
  sprite('millPin',[2,2,`
...........YY...
....hg....IWYg..
...IYg...IYYG...
..IYYg..IYGg....
..IYGGgGYGg.....
...gGGYIYg......
....hgIWRgGh....
....gYRRrgYYGhh.
...IYYggh.gYYYg.
..IYGG....gGIYg.
.IYGG.....gGg...
.IGg..S..hg.....
.g...Lb.........
....Lb..........
...Sb...........
..b.............`]);
  sprite('ribbon',[1,2,`
..................
.SSL..........LSS.
.WSSUL......LUSSU.
.SSULbU....UblLUL.
.SULllbUYYUbbULUL.
.ULllbnGWIgUbblUb.
.UlnnblGYGgUlnbUb.
.lbULULbggbLULUlb.
..lllbnLUUbnUbbl..
....nULb..bULb....
....ULUb..bUULb...
...SULb....bUULb..
..SLLlb....blULUb.
..ll.bl....bb.bll.
..l..bl....b...bl.
.....b..........b.`]);
  sprite('silk',[1,2,`
..............SS..
............IWSSl.
.........ISSSLLlb.
......ISSWULlbbU..
...ISSWULlllbULl..
..SSWULllblUULLl..
..IULlbblUULLLlb..
..UllbULSSLLlllb..
..blUSWSLLlllllb..
..lSWSSLLllbbllb..
..SSSLLllbbllllg..
..SLLllbbllbgggg..
..LllbbllgGYYYg...
..lllgGGYYYg......
..gGYIYGg.........
..IYg.............`]);
  sprite('lens',[1,1,`
.......IIIY.......
.....IYGGGGYg.....
...IYGGhhhhGGYg...
..IYGhhCTTThhGYg..
..YGhCWWWTaaahGg..
.IYhCWTTTaaazzhGg.
.YGhCTTTaaazzzhGg.
.YGhCTTaaazzzbhGg.
.YGhCTaaazzzblhGg.
..YGhTaaazzblhGg..
..gYGhhaaTThhGg...
...gYGGhhhhGGg....
.....gGGYGGg......
.......gGg........
......IYGg........
......YGhg........
......gGhg........
.......gg.........`]);
  window.BellIcon = function""")
s=s.replace('  // Identical mounting',"""  const itemArt={'Mill pin':'millPin','Blue ribbon':'ribbon','Veil silk':'silk','Shrine bell':'bell','Prism lens':'lens'};
  window.BellIcon.itemKey=(name,defaultKey)=>itemArt[name.replace(/ [IVX]+$/,'')]||defaultKey;
  // Identical mounting""")
s=s[:s.index('      c.fillRect(-d,2,20+2*d,16)')]+"""      const r=d+1;
      c.fillRect(-d,1,20+2*d,18);
      for(let j=0;j<r;j++){
        c.fillRect(1-j,-d+j,18+2*j,1);
        c.fillRect(1-j,19+d-j,18+2*j,1)
      }
"""+s[s.index('    }\n    c.fillStyle=rim'):]
write(s)
s=read('combat/party.js').replace("if(a.icon||a.kind==='supply')return BellIcon(c,a.icon||'tonic',x,y);","if(a.icon||a.kind==='supply')return BellIcon(c,BellIcon.itemKey(a.name,a.icon||'tonic'),x,y);")
write(s)
s=read('combat/wardrobe.js').replace('function crest(icon,item,x,y,scale=1){','function crest(icon,item,x,y,scale=1,slot){')
s=s.replace("else{rhomb(10,10,7,'#633534');rhomb(10,10,4,'#ffe0a3');rhomb(10,10,2,ink)}","else{c.globalAlpha*=.47;BellIcon(c,slot==='weapon'?'attack':slot==='armor'?'guard':'lens',0,0)}")
s=s.replace("crest(icon,a,429,y-18,1.8);","crest(icon,a,429,y-18,1.8,k);")
s=s.replace("crest(icon,a,429,y-10);","crest(icon,a,429,y-10,1,kind);")
s=s.replace("type((j+1)+'  '+s,x,93,active?ink:paper,0,168,1)","const w=TideUI.keycap(c,String(j+1),x,90);\n     type(s,x+w+7,93,active?ink:paper,0,138,1)")
write(s)
s=read('combat/hud.js')
s=s[:s.index("   // Key legends")]+"""   const mode=s.mode==='wait'?'Wait':'Active',y=duo?108:59;
   plate(638,y,308,29,.89);
   const keys=[['T',mode],['B','Study'],['H','Pause']];
   if(f.mute)keys.splice(2,1,['M','Muted']);
   TideUI.keys(c,keys,y+4,792,288,cream,19);
"""+s[s.index(" }\n function status(f)"):]
s=s.replace("if(full)words(s.pet.used?s.pet.name+'   ·   Used':'6   Summon',491,396,s.pet.used?muted:gold);","if(full){\n     if(s.pet.used)words(s.pet.name+'   ·   Used',491,396,muted);\n     else TideUI.hint(c,491,393,'6','Summon',gold)\n   }")
s=s.replace("award('Item received',r.name||item[0],item?.[2],371);","award('Item received',r.name||item[0],item&&BellIcon.itemKey(item[0],item[2]),371);")
s=s.replace("words('E   Retry',680,408,gold);","TideUI.hint(c,680,405,'E','Retry',gold);").replace("words('Q   '+(f.practice?'Next battle':road?'Leave the fight':'Return to field'),680,443,cream);","TideUI.hint(c,680,440,'Q',f.practice?'Next battle':road?'Leave the fight':'Return to field',cream);").replace("words('T   Switch to '+(s.mode==='wait'?'Active':'Wait'),680,478,muted);","TideUI.hint(c,680,475,'T','Switch to '+(s.mode==='wait'?'Active':'Wait'),muted);")
write(s)
files=Path('files')
if 'combat/party.js' not in files.read_text():files.write_text(files.read_text()+' combat/party.js')
