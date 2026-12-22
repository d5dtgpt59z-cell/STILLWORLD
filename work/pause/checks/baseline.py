from pause import PauseWalk, CLOCK, sync_playwright, Path
from types import SimpleNamespace
class Legacy(PauseWalk):
 def menu(self,page='home'):
   assert self.mode=='paused',self.mode
   return {'selected':'resume','items':['resume','settings','controls']}
 def resume(self,key,mode):
   self.tap(key,0)
   self.check(self.mode==mode,'failed '+mode)
 def open_item(self,name):
   self.tap({'party':'k','guide':'b'}[name])
 def grove(self):
   self.tap('Digit2')
   self.enter('bough')
   self.tap('p')
   self.resume('p','dialogue')
   self.dialogue()
   self.press('h','r')
   self.enter('title')
 def tap(self,key='e',ticks=1):
   old=bool(self.s.get('book')) and self.s['book']['readOnly']
   super().tap(key,0 if old and key=='x' else ticks)
   if old and key=='x' and self.mode!='paused':super().tap('h')
opts=SimpleNamespace(html=Path('index.html'),paced=False,alternate=False)
with sync_playwright() as pw:
 for name in ['chromium','webkit','firefox']:
    b=getattr(pw,name).launch()
    p=b.new_page(viewport={'width':960,'height':540})
    t=Legacy(p,opts,None)
    print(name,t.play())
    b.close()
