from pathlib import Path
path=Path('combat/party.js')
s=path.read_text()
s=s.replace("readOnly=false,mode='training',confirm=false;", "readOnly=false,mode='training',confirm=false,counter=null;")
s=s.replace("function open(lock,page='training'){", "function open(lock,page='training'){\n   counter=null;selectPage(lock,page)\n }\n function selectPage(lock,page){")
s=s.replace("if(mode==='shop')return trade(p,ok,dx,dy,back,tab);","""if(mode==='shop'){
     if(k==='Digit2'&&!confirm){
       counter={side,row};
       const owner=side&&p.pack.length?p[G.wares[p.pack[row]].kind].indexOf(row):-1;
       if(owner>=0)i=owner;
       selectPage(readOnly,'gear');
       if(owner>=0)row=kinds.indexOf(G.wares[p.pack[counter.row]].kind);
       return true
     }
     return trade(p,ok,dx,dy,back,tab)
   }""")
s=s.replace("if(bag!==null){bag=null;return true}","""if(bag!==null){bag=null;return true}
     if(counter){
       const prev=counter;
       open(false,'shop');row=prev.row;side=prev.side;return true
     }""")
s=s.replace("if(k!=='Digit3'||G.reserve(p)>=0)open(readOnly,", "if(k!=='Digit3'||G.reserve(p)>=0)selectPage(readOnly,")
s=s.replace("if(ok&&!readOnly&&G.swap(p,row)){i=p.lineup[row];changed()}","""if(ok&&!readOnly){
       const old=p.lineup[row];
       if(G.swap(p,row)){i=p.lineup[row];msg=names[i]+' takes '+names[old]+'’s place.';changed()}
     }""")
s=s.replace('Unequip it in Gear before selling.', 'Press 2 to unequip before selling.')
s=s.replace("function footer(help){centered(help,480,480,gold)}","""function footer(help){
   centered(counter?help.replace('K   Return','X   Shop'):help,480,480,gold)
 }""")
s=s.replace("const keys=kind==='weapon'?['power','haste']:kind==='armor'?['hp','guard']:Object.keys(keyNames);","const keys=kind==='weapon'?['power','haste']:['hp','guard'];")
s=s.replace("     if(old===next&&kind==='gear')continue;\n",'')
s=s.replace("words(fromPack?'Pack':'Goods',72,103,gold,2);","words(fromPack&&count?'Pack    '+(row+1)+' / '+count:fromPack?'Pack':'Goods',72,103,gold,2);")
s=s.replace("words('Buyback',526,237,gold);words('Accessories stay with the party.',526,274,mist)","""words('Buyback',526,237,gold);words('Accessories stay with the party.',526,274,mist);
     if(msg)words(msg,526,323,blue)""")
s=s.replace("A D   Buy or sell      W S   Item      Tab   Hero      E   Review      X   Leave","A D   Buy or sell     W S   Item     Tab   Hero     2   Gear     E   Review     X   Leave")
s=s.replace("centered(links.length?'After swap   '+links.join('   ·   '):'The reserve keeps all gear and earns the same XP.',480,428,blue);", """centered(msg||(links.length?'After swap   '+links.join('   ·   '):'The reserve keeps all gear and earns the same XP.'),480,428,blue);""")
s=s.replace("words(names[i],66,279,col,2);", """if(G.reserve(p)===i){
     cut(65,232,100,30,4,'#0b1125e6');words('Reserve',76,238,cream)
   }
   words(names[i],66,279,col,2);""")
s=s.replace("width('", "width('")
path.write_text(s)
