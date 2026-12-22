from pathlib import Path
def patch(f,*pairs):
 p=Path(f);s=p.read_text()
 for a,b in pairs:
  assert a in s,a
  s=s.replace(a,b,1)
 p.write_text(s)
patch('journey.js',('function footing(x,y){','function footing(x,y,all=false){'),('i=0,n=count();','i=0,n=all?edges.length:count();'))
patch('roaming.js',('footing(q.x,q.y)','footing(q.x,q.y,true)'))
patch('game.js',('Dodge or fight','Avoid contact'))
patch('tests/run.py',("if(stop.includes(s.mode))break;", """if(stop.includes(s.mode)||stop.includes('contact')&&s.encounter)break;"""),('self.last_input = 0','self.last_input = 0\n        self.held = set()'),('self.last_input = self.time',"""self.last_input = self.time
        if action=='down':self.held.add(key)
        if action=='up':self.held.discard(key)"""),("        n, self.s, self.age =", """        walking=self.mode in ('travel','walk') and self.held and not self.s.get('encounter')
        if walking:stop=[*stop,'contact']
        n, self.s, self.age ="""),("                self.route.append(['wait', n])","""                self.route.append(['wait', n])
        if walking and self.s.get('encounter'):
            from journey import win_battle
            keys=sorted(self.held)
            for k in keys:self.input('up',k)
            name=self.s['encounter']
            print('Contact',self.stage,name,flush=True)
            self.shot('caught-'+name)
            win_battle(self,name)
            self.tap()
            self.check(self.mode in ('walk','travel'),'Failed to resume after contact')
            for k in keys:self.input('down',k)
            if ticks>n:self.wait(ticks-n,stop)"""))
patch('tests/lantern.py',("if isinstance(pt,str):","if isinstance(pt,str):\n                if pt in self.s['growth']['clears']:continue"),("self.walkto(*xy)","self.walkto(*xy)\n                if pt in self.s['growth']['clears']:continue"))
patch('tests/campaign.py',("print('Battle',slot,flush=True)","if slot in self.s['growth']['clears']:return\n        print('Battle',slot,flush=True)"),("self.check(self.d['near']==slot","if slot in self.s['growth']['clears']:return\n            self.check(self.d['near']==slot"),("self.shot(slot+'-field')","if slot in self.s['growth']['clears']:return\n        self.shot(slot+'-field')"))
