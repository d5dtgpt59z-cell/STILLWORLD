"""One keyboard journey through all personal quests, starting with all eight travelers.
python3 -B tests/personal.py --html index.html --out ../review/quests --shots
Use --alternate --reduced for every other answer and reduced motion.
"""
import sys
sys.dont_write_bytecode=True
from finish import Finale,run
from journey import TRAVELERS,win_battle

ANSWERS=['ddsaae','wddwddse','ededddew','eddedde','aade','awsda','edeaeaeaede','awdse']
PATHS={}

class Personal(Finale):
    def checkpoint(self):
        growth=self.s['growth']
        active=self.s.get('quest')
        self.load_game()
        self.tap()
        self.enter('morning')
        self.check(self.s.get('quest')==active and self.s['growth']==growth,'Resume changed quest or payout')
        self.reloads+=1
    def menu(self,i):
        self.tap('l')
        self.check(self.s['questMenu'],'Missing quest page')
        for _ in range(8):
            if self.s['questMenu']['index']==i:break
            self.tap('s')
        self.wait(7)
        self.check(self.s['questMenu']['index']==i,'Quest cursor stuck')
    def act(self,i,key):
        self.go(*PATHS.get((i,key),[]),key)
        self.tap()
        self.wait(2)
    def play(self):
        self.load_game()
        self.from_book(16)
        self.enter('morning')
        self.dialogue()
        self.wait(9)
        base=self.s['growth']
        prior=self.progress
        self.check(len(base['recovered'])==8,'Missing a traveler')
        self.tap('h')
        self.check('quests' in self.s['pause']['items'],'Missing pause row')
        for _ in range(13):
            if self.s['pause']['selected']=='quests':break
            self.tap('s',4)
        self.wait(8)
        self.shot('pause')
        self.tap()
        self.check(self.s['questMenu'],'Missing quest log')
        self.press('x','h')
        rows=[]
        for i,answer in enumerate(ANSWERS):
            quest='vow'+str(i)
            print('Starting',quest,TRAVELERS[i],flush=True)
            self.menu(i)
            desc=self.s['questMenu']
            self.shot(quest+'-log')
            self.check(desc['status']=='Available',str(desc))
            self.tap()
            self.check(self.mode=='dialogue','No opening')
            self.shot(quest+'-start')
            self.dialogue()
            self.check(self.d['room']==quest and self.s['growth']['lineup'][0]==i,'Incorrect lead')
            self.wait(22)
            self.shot(quest+'-field')
            if i==3:
                self.press('k','Digit3','e')
                self.check(self.s['growth']['lineup'][0]==i,'Quest leader swapped')
                self.press('d','e','k')
                self.check(self.s['growth']['lineup'][1]!=0,'Could not bring in a reserve')
            self.act(i,'trail')
            if i==0:
                self.tap('x')
                self.check(self.progress==prior and self.s['quest'] is None,'Exit moved the main journey')
                self.menu(i)
                self.tap()
                self.check(self.d['trail'],'Lost the first clue')
            self.act(i,'tool')
            self.act(i,'trial')
            self.check(self.mode=='lock','No puzzle')
            self.wait(5)
            self.shot(quest+'-trial')
            if i==0:
                self.tap('d')
                self.tap('x')
                self.check(self.mode=='walk' and not self.d['monsters'],'Backing out counted as solving')
                self.checkpoint()
                self.act(i,'trial')
                answer=answer[1:]
            self.press(*answer)
            self.dialogue()
            self.check(self.d['step']==1 and self.d['monsters'],'Trial incomplete')
            if i==1:self.checkpoint()
            self.go(*PATHS.get((i,'boss'),[]),quest)
            self.wait(14)
            self.shot(quest+'-boss')
            self.tap('b')
            self.check(self.s['tab']==4,'Guide unreachable')
            self.shot(quest+'-guide')
            self.press('b','e')
            self.wait(9)
            self.check(self.s['encounter']==quest and self.d['heroes'][0]==TRAVELERS[i].lower(),'Wrong encounter')
            self.shot(quest+'-fight')
            win_battle(self,quest)
            receipt=self.d['reward']
            self.shot(quest+'-reward')
            self.check(receipt['ability']==desc['skill'] and receipt['name']==desc['weapon'],'Mismatched rewards')
            rows.append(dict(id=quest,hero=TRAVELERS[i],weapon=receipt['name'],ability=receipt['ability'],
                             commands=self.d['commands'],hp=self.d['party']))
            if i==2:
                self.checkpoint()
            else:self.tap()
            self.dialogue()
            if not self.opts.reduced:
                self.check(self.mode=='cinema' and self.s['film']['id']==quest,'No film '+quest)
                self.wait(76)
                self.shot(quest+'-film')
                if i==0:
                    self.tap('h')
                    t=self.s['film']['time']
                    self.wait(20)
                    self.check(self.s['film']['time']==t,'Film not frozen')
                    self.tap('h')
                if self.opts.skip_films:self.tap('x')
                else:self.wait(172)
            self.dialogue()
            self.wait(6)
            self.check(self.mode=='walk' and self.s['quest'] is None,'No return')
            p=self.s['growth']
            q=p['quests'][str(i)]
            self.check(q['reply']==int(self.opts.alternate) and q['step']==3,'Wrong answer or ending')
            self.check(self.progress==prior and p['lineup']==base['lineup'],'Changed main room or lineup')
            self.check(p['coins']==base['coins'] and p['xp']==base['xp'] and p['steps']==base['steps'],'Changed main progression')
            self.check(len(p['pack'])==i+1 and p['weapon'][i]==i and p['clears'][quest]==quest,'Lost prize')
            print('Complete',rows[-1],flush=True)
        self.checkpoint()
        self.menu(7)
        self.tap()
        self.check(self.s['questMenu']['details'],'Missing afterword')
        self.shot('complete')
        self.tap('r')
        if self.opts.reduced:self.dialogue()
        else:self.tap('x')
        self.check(self.s['questMenu'] and len(self.s['growth']['pack'])==8,'Replay duplicated rewards')
        self.tap('x')
        self.press('k','Digit2')
        self.shot('final-gear')
        self.tap('k')
        self.check(self.mode=='walk','Did not return from gear')
        self.lines.clear()
        self.use('garden')
        self.use('baker')
        self.use('survey')
        self.use('arch')
        self.use('stone')
        self.use('call')
        self.use('back',(834,623))
        self.use('reed')
        self.use('clerk')
        self.use('bill')
        self.use('tea')
        self.use('billfold')
        self.use('boots')
        self.use('meal')
        text=' '.join(' '.join(row['line'] for row in self.lines).split())
        answers=self.page.evaluate("PersonalStories.map((q,i)=>q.echo[sliceState().growth.quests[i].reply])")
        for i,answer in enumerate(answers):
            expected=' '.join(s[3:] for s in answer.splitlines())
            self.check(expected in text,'Missing morning exchange for '+TRAVELERS[i]+': '+expected)
        self.go('window')
        self.press('e','e')
        self.dialogue()
        if self.mode=='cinema':self.tap('x')
        self.wait(28)
        self.check(self.mode=='complete','Did not reach credits')
        self.checkpoint()
        self.check(self.mode=='complete' and len(self.s['growth']['pack'])==8,'Completed save failed')
        self.menu(0)
        self.check(self.s['questMenu']['step']==3,'Log missing after credits')
        return dict(ending=True,reloads=self.reloads,quests=rows,echoes=len(answers),answer=int(self.opts.alternate),slot=self.s['slot'])

if __name__=='__main__':run(Personal)
