from pathlib import Path
import re,json,shutil,collections
root=Path('../..')
game=root/'outputs/STILLWORLD-First-Light'
kit=Path('staging/STILLWORLD-Compact')
src=Path('backup/source')
files='writing.js homecoming.js grove/script.js voyage/line.js voyage/rest.js crossing/quay.js crossing/city.js crossing/spire.js returns/round.js sequel/early.js sequel/late.js sequel/finale.js sequel/morning.js game.js neighborhoods/stories.js world/depths.js'.split()
code={}
for f in files:
 old=src/f
 if not old.exists():
  assert (kit/f).read_bytes()==(game/f).read_bytes(),f
  old.parent.mkdir(exist_ok=True,parents=True)
  shutil.copyfile(game/f,old)
 code[f]=old.read_text()
def sub(f,a,b):
 assert code[f].count(a)==1,(f,a[:60])
 code[f]=code[f].replace(a,b)
def splice(f,a,b,repl):
 s=code[f];i=s.index(a);j=s.index(b,i)
 sub(f,s[i:j],repl)
def js(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'))
cast='VSPMCAGJ'
names='Venn Sable Pip Morrow Orrik Vesper Noll Hush'.split()
routes=collections.defaultdict(list)
pairs={'06':'owner','09':'scarf','10':'chartPublic','13':'witnessFirst','14':'handRoute','16':'waited'}
text=(root/'narrative/SCENES.md').read_text()
items=re.findall(r'^### (\w+)\n([^#]+)',text,re.M)
assert len(dict(items))==len(items)==text.count('### ')
log={}
for key,block in items:
 block=block.strip()
 assert '`' not in block and '${' not in block
 lines=block.splitlines()
 if block.startswith('street '):
  f='neighborhoods/stories.js'
  seg=code[f].split(' '+key+':{')[1].split('}')[0]
  for line in lines:
   pos,val=line.split(' ',1)
   arr=re.findall("'([^']*)'",seg.split(pos+':[')[1].split(']')[0])
   assert len(arr)==5 and "'" not in val
   sub(f,arr[4 if key=='works' else 2],val)
 else:
  assert all(re.fullmatch('[VSPMCAGJ9TBUYZX][0-5] .+',l) for l in lines),key
  if key.startswith(('road','table','fire')):
   roles=[cast.index(l[0]) for l in lines]
   turns=[[names[i],l[3:]] for l,i in zip(lines,roles)]
   if key.startswith('road'):
    f='game.js';n=key[4:6];cond=''
    if n in pairs and key[-1] in 'ab':cond=('!' if key.endswith('b') else '')+pairs[n]
    if key=='road02c':cond='taken'
    routes[int(n)].append(dict(id=key,when=cond,lines=lines))
   else:
    f='world/depths.js'
    if key.startswith('table'):
     sub(f,'     14:[[7,2]', '     '+key[5:]+':'+js([sorted(set(roles)),turns])+',\n     14:[[7,2]')
    elif key=='fireLeft':left=turns
    else:splice(f,"if(flag('fireKeeper'))return scene(", "   scene([['Sable','Leave the lamp.", "if(flag('fireKeeper'))return scene(flag('leaveLamp')?"+js(left)+":"+js(turns)+");\n")
  else:
   hits=[(f,m[0]) for f,s in code.items() for m in re.finditer(r'(?<!\w)'+key+r':`[^`]*`',s)]
   assert len(hits)==1,(key,len(hits))
   f,old=hits[0];sub(f,old,key+':`'+block+'`')
 log[key]=[f,len(lines)]
f='game.js'
splice(f,'const roadsides=[','let lastWord=',"""const roadsideCast='VSPMCAGJ';
const roadsides={
"""+',\n'.join(' '+str(i)+':['+',\n  '.join(js(x) for x in entries)+']' for i,entries in routes.items())+'\n};\n')
splice(f," const count=Number(flags['talk_'"," dialogue={pages,page:0,reveal:", """ const count=Number(flags['talk_'+n]||0);
 const choices=(roadsides[n]||[]).filter(({id,when,lines})=>{
   if(id==='road08a'&&crew.includes(0))return false;
   if(when&&(when[0]==='!'?flag(when.slice(1)):!flag(when)))return false;
   return lines.every(row=>crew.includes(roadsideCast.indexOf(row[0])))
 });
 if(!choices.length)return;
 const {lines,id}=choices[count%choices.length];
 return {id,lines,n,rest}
}
function talk(){
 const q=company();if(!q)return;
 const {lines,n}=q;
 flags['talk_'+n]=Number(flags['talk_'+n]||0)+1;
 moveFocus();lastRemark=clock;
 const pages=lines.flatMap(row=>textPages('townLamp',voices[roadsideCast.indexOf(row[0])],Number(row[1]),row.slice(3)));
""")
sub(f,"tip(voices[q.a]+'   '+q.pair[0]+'    0   Talk',4.4)","const opening=q.lines[0];\n tip(voices[roadsideCast.indexOf(opening[0])]+'   '+opening.slice(3)+'    0   Talk',4.4)")
for f,s in code.items():
 assert s!=(src/f).read_text(),f
 (kit/f).write_text(s)
Path('qa/keys.json').write_text(json.dumps(log,indent=1))
print(len(items),sum(v[1] for v in log.values()),collections.Counter(v[0] for v in log.values()))
