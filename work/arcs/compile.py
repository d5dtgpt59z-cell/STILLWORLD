from pathlib import Path
import re,json
kit=Path('staging/STILLWORLD-Compact')
def original(f):
 old=(Path('backup/source')/f).read_text()
 assert old==(Path('../../outputs/STILLWORLD-First-Light')/f).read_text()
 return old
f='quests/stories.js'
s=original(f);g=original('game.js')
raw=Path('../../narrative/SECOND_PASS.md').read_text()
entries=re.split(r'^## (.+)\n',raw,flags=re.M)
assert len(entries)==17
rules={};extra={};index={}
def js(obj):return json.dumps(obj,ensure_ascii=False,indent=1)
for i,(hero,block) in enumerate(zip(entries[1::2],entries[2::2])):
 items=dict((k,v.strip()) for k,v in re.findall(r'^### (.+)\n([^#]+)',block,re.M))
 assert len(items)==9
 for v in items.values():
  assert all(re.fullmatch('[VSPMCAGJY9K][0-5] .+',r) for r in v.splitlines())
  assert '`' not in v
 anchor,_,_,_,route,*_=items
 index[hero]=items
 for key in anchor.split():rules[key]=[i,'seed']
 for key in route.split():rules[key]=[i,'route']
 for key in ['seed','route','route0','route1','end0','end1']:
  extra['arc'+str(i)+key]=items[{'seed':anchor,'route':route}.get(key,key)]
 a=list(re.finditer(r"\{title:'",s))[i].start();b=s.index("  keeps:",a)
 part=s[a:b]
 for key in ['won','echo']:
  val='`'+items[key]+'`' if key=='won' else '[`'+items['echo0']+'`,`'+items['echo1']+'`]'
  part,count=re.subn(r'  '+key+r':.*?,\n  (?=question:|keeps:|$)',lambda m:'  '+key+':'+val+',\n  ',part+'  ',count=1,flags=re.S)
  assert count,(hero,key)
  part=part[:-2]
 s=s[:a]+part+s[b:]
for key in rules:
 assert any(key+':`' in x.read_text() for x in [kit/k for k in 'crossing/quay.js crossing/city.js crossing/spire.js returns/round.js sequel/early.js sequel/late.js sequel/finale.js'.split()]),key
s+="""
// Keep the host scene key for blocking, camera, and film cues.
window.PersonalArc=(()=>{
 const hooks="""+js(rules)+""";
 const lines="""+js(extra)+""";
 return (key,p,base)=>{
   const closing=/^vow([0-7])end$/.exec(key);
   if(closing){
     const i=Number(closing[1]);
     return lines['arc'+i+'end'+p.quests?.[i]?.reply]||base
   }
   const hook=hooks[key];if(!hook)return base;
   const [i,kind]=hook,q=p.quests?.[i];
   const suffix=kind==='route'&&q?.step===3?q.reply:'';
   return base+'\\n'+lines['arc'+i+kind+suffix]
 }
})();
"""
g=g.replace("const block=ChapterLines[key];if(!block)", "const block=PersonalArc(key,growth,ChapterLines[key]);if(!block)")
assert g!=original('game.js')
(kit/f).write_text(s);(kit/'game.js').write_text(g)
Path('qa/scenes.json').write_text(js(index))
