from pathlib import Path
import sys,base64
sys.path.insert(0,str(Path.cwd()/'tests'))
from overland import *
w=Path(__file__).resolve().parent
src=Path('tests/overland.py').read_text()
src=src.replace("self.hold('d',6)","self.hold('d',6);self.page.evaluate('window.rec=true')").replace("win_battle(self, encounter)","win_battle(self, encounter);dump(self.page,'clash');return").replace("self.expect('air')","""self.expect('air')
        self.page.evaluate('window.rec=true')
        self.input('down','w');self.wait(15);self.hold('d',20);self.wait(20);dump(self.page,'sky');return""",1)
src=src.replace("page.add_init_script(CLOCK)", """page.add_init_script('window.framesOut=[];'+CLOCK.replace('n++;',"if(window.rec&&framesOut.length<240)framesOut.push(document.querySelector('#view').toDataURL('image/jpeg',.96).split(',')[1]);n++;"))""").replace("print('PASS', report['battle'], report['flight'])","print('PASS')")
def dump(p,k):
 n=p.evaluate('framesOut.length');print(k,n,flush=True)
 for j in range(0,n,12):
  for i,b in enumerate(p.evaluate('framesOut.slice(%d,%d)'%(j,j+12))):
   (w/f'{k}{j+i:03}.jpg').write_bytes(base64.b64decode(b))
exec(src)
