from pathlib import Path
s=Path('../../work/ii/party-before.js').read_text()
s=s[s.index("     words('Training'"):s.index("   box(63,462,832,1,'#b78a5d88');")]
s=s.replace("words(readOnly?'Change skills and gear between battles.':msg||action,386,423,msg?red:blue)","""const hint=row&&side&&!G.active(p).includes(G.links[i].with)?partner+' must be active for this move.':action;
     words(readOnly?'Change skills and gear between battles.':msg||hint,386,423,msg?red:blue)""")
s+='''   footer(bag!==null?'W S   Select       E   Equip       X   Back':
     'W S   Row      '+(mode==='gear'?'':'A D   '+(row?'Branch':'Hero')+'      ')+(p.chapter2?'Tab   Hero      ':'')+
       (readOnly?'View only':'E   Choose')+'      K   Return')
 }
 return {draw,key,open,state}
};
'''
Path('combat/party.js').write_text(''.join(Path('../../work/ii/page%d.js'%n).read_text() for n in [1,2])+s)
