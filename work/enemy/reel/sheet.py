from pathlib import Path
import sys,json,subprocess
name=sys.argv[1]
meta=json.loads(Path(name+'.json').read_text())
ns=[]
for room,title,start,end,heroes,enemies,phase in meta['rows']:
 print(room,title,start,end,enemies,phase)
 ns+=list(range(start+8,end,24))
def capture(ns,width,columns,base):
 selector='+'.join(f'eq(n,{n})' for n in ns)
 vf=f"select='{selector}',scale={width}:-2,tile={columns}x{(len(ns)+columns-1)//columns}"
 subprocess.run(['ffmpeg','-y','-loglevel','error','-i',name+'.mkv','-vf',vf,'-frames:v','1',base+'.png'],check=True)
capture(ns,160,10,name+'-sheet')
