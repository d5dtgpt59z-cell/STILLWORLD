"""Run the expanded campaign and inspect real local maps on entry to each area."""
import sys,runpy
from pathlib import Path
sys.dont_write_bytecode=True
from run import Walk
from finish import run
WithQuests=runpy.run_path(str(Path(__file__).with_name('quest-campaign.py')))['WithQuests']
talk=Walk.dialogue

def check_chart(g):
    if g.mode not in ('walk','travel','town','field','interior','explore') or g.s.get('transition'):
        return
    if g.s.get('travel'):return
    area=g.d.get('inside') or g.d
    key=g.stage+'/'+(area.get('room') or area.get('id') or g.stage)
    if key in g.page.plans:return
    g.tap('y')
    g.check(g.s.get('mapView')=='local','No local map at '+key)
    if g.opts.shots:g.page.screenshot(path=g.opts.out/('map-'+key.replace('/','-')+'.png'))
    g.tap('Tab')
    g.check(g.s.get('mapView')=='world','No atlas at '+key)
    g.tap('Tab')
    g.check(g.s.get('mapView')=='local','Chart lost at '+key)
    g.tap('h')
    g.page.plans.add(key)
    print('Chart',key,flush=True)

def review(g):
    talk(g)
    check_chart(g)

class Charts(WithQuests):
    def play(self):
        self.page.plans=set()
        Walk.dialogue=review
        try:
            result=super().play()
        finally:
            Walk.dialogue=talk
        result['charts']=sorted(self.page.plans)
        self.check(all(any(k.endswith('/vow'+str(i)) for k in result['charts']) for i in range(8)),'Missing quest chart')
        return result

if __name__=='__main__':run(Charts)
