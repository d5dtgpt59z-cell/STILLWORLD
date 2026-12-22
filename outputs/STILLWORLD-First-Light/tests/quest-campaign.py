"""All 16 chapters on the main save. Take each outing as its cast comes back."""
import sys
sys.dont_write_bytecode=True
from campaign import Campaign,run
from personal import Personal,ANSWERS
from journey import TRAVELERS

class WithQuests(Campaign):
    def do_quest(self,i):
        before=self.s['growth']
        status=self.progress
        active=self.mode
        n='vow'+str(i)
        Personal.menu(self,i)
        self.check(self.s['questMenu']['status']=='Available','Locked '+n)
        self.tap()
        self.dialogue()
        self.check(self.d['room']==n and self.s['growth']['lineup'][0]==i,'Wrong leader')
        for key in ('trail','tool','trial'):Personal.act(self,i,key)
        self.press(*ANSWERS[i])
        self.dialogue()
        self.check(self.d['step']==1,'Puzzle unfinished '+n)
        self.late_fight(n)
        if self.mode=='cinema':self.tap('x')
        self.dialogue()
        after=self.s['growth']
        self.check(after['quests'][str(i)]['step']==3,'Unfinished '+n)
        self.check(self.progress==status and self.mode==active and before['lineup']==after['lineup'],'Return changed journey')
        self.check(before['coins']==after['coins'] and before['xp']==after['xp'] and before['steps']==after['steps'],'Unexpected reward')
        self.check(after['pack'][after['weapon'][i]]==23+i,'Missing weapon '+TRAVELERS[i])
        print('Returned from',n,flush=True)
    def late_fight(self,slot):
        for i in {'leviathan':[0,1,2],'briar':[3],'conductor':[6],'bailiff':[7]}.get(slot,[]):
            self.do_quest(i)
        super().late_fight(slot)
    def record_chapter(self):
        # Orrik and Vesper must hear the cylinder first. Take their quests
        # from the end card to exercise both entry points.
        if self.stage=='depths':
            self.do_quest(4)
            self.do_quest(5)
        super().record_chapter()
    def play(self):
        report=super().play()
        g=self.s['growth']
        self.check(len(g['quests'])==8 and all(r['step']==3 for r in g['quests'].values()),'Lost a quest')
        self.check(all(g['pack'][g['weapon'][i]]==23+i for i in range(8)),'Lost equipment')
        # Pursuing patrols make the final count depend on the route and road seed.
        self.check(report['battles']==len(g['clears']) and report['battles']>=(33 if self.opts.alternate else 25),'Battle count')
        report.update(quests=g['quests'],weapons=g['weapon'],pack=g['pack'])
        return report

if __name__=='__main__':run(WithQuests)
