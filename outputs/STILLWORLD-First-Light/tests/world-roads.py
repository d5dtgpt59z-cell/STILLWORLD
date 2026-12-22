"""Follow the main story through the tileset world with normal keyboard input."""
from campaign import FirstRoad,run
import math
class Roads(FirstRoad):
    def road(self,name):
        self.enter(name)
        self.check(self.s['travel']['mode']=='foot','Missing tileset map')
        self.shot('depart-'+name)
        def goto(x,y):
            for _ in range(24):
                p=self.s['travel']
                dx,dy=x-p['x'],y-p['y']
                if max(abs(dx),abs(dy))<2:return
                keys=[]
                if abs(dx)>1.7:keys.append('d' if dx>0 else 'a')
                if abs(dy)>1.7:keys.append('s' if dy>0 else 'w')
                ticks=max(1,round(min(abs(z) for z in (dx,dy) if abs(z)>1.7)*math.sqrt(len(keys))/1.45))
                for k in keys:self.input('down',k)
                self.wait(ticks)
                for k in keys:self.input('up',k)
            self.check(False,'No access to '+str((x,y)))
        def enter(id):
            self.check(self.s['travel']['near']==id,'Missed '+id)
            self.shot('enter-'+id)
            self.tap()
            self.dialogue()
        if name=='coast':
            goto(85,196)
            enter('bay')
        if name=='east':
            goto(111,198)
            self.shot('patrol')
            self.tap()
            self.check(not self.s.get('encounter'),'E engaged an enemy from a distance')
            goto(130,198)
            self.check('eastWild0' in self.s['growth']['clears'],'No contact receipt')
            goto(155,228)
            goto(147,258)
            goto(186,270)
            goto(224,269)
            goto(264,254)
            enter('post')
            self.check(self.s['flags'].get('eastStop'),'No postmark')
            goto(300,248)
            enter('bridge')
        if name=='north':
            for pt in [(300,248),(278,225),(278,205),(272,204),(248,190),(207,187),(176,196),(177,179),(165,172),(152,156),(161,131)]:
                goto(*pt)
                if pt==(278,225):self.shot("mill-bridge")
            enter('works')
            self.enter('works')
            self.dialogue()
            self.check(all(self.s['flags'].get(k+'Stop') for k in ['coast','east','north']),'Missing road event')
            raise StopIteration
    def play(self):
        self.opts.wild=False
        self.page.goto(self.opts.html.resolve().as_uri())
        self.page.wait_for_function("!!window.sliceReady",polling=50)
        try:super().play()
        except StopIteration:
            self.check(self.stage=='works','Stopped before Cinderwick')
            return dict(roads=3,wins=self.victories)
        raise AssertionError('Missed Cinderwick')
if __name__=='__main__':run(Roads)
