"""Record the real 960x540 canvas, one image per simulation frame, across one reload."""
import sys
from pathlib import Path
sys.path.insert(0,'tests')
import base64, subprocess
from towns import *

EXTRACT = """count => {
    const canvas=document.getElementById('view');
    if(canvas.width!==960 || canvas.height!==540)throw Error('Wrong canvas');
    const batch=[];
    let result;
    for(let i=0;i<count;i++){
        result=window.__walkSlice([1,[],false]);
        batch.push(canvas.toDataURL('image/jpeg',0.975).split(',')[1]);
    }
    return [result[1],batch];
}"""

class Capture(Towns):
    sink=None
    frames=0
    def wait(self,ticks=1,stop=()):
        if self.sink is None:
            return super().wait(ticks,stop)
        assert not stop
        while ticks:
            n=min(ticks,8)
            self.s,batch=self.page.evaluate(EXTRACT,n)
            for sample in batch:
                self.sink.write(base64.b64decode(sample))
            self.frames+=n
            self.time+=n
            ticks-=n

    def cue(self, label):
        print(f'{self.frames/20:.2f}s  {label}',flush=True)
        self.report['cues'].append(dict(seconds=self.frames/20,label=label,stage=self.stage,mode=self.mode))

    def buy(self):
        self.approach('desk')
        self.wait(12)
        self.tap('e',2)
        self.cue("Nell's counter")
        self.check(self.s['speaker']=='Nell','Talk to Nell')
        while self.mode=='dialogue':
            line=self.s.get('line','')
            self.wait(max(27,round(20*len(line.split())/4)))
            if self.s['reveal']<len(line): self.tap('e',12)
            self.tap('e',2)
        self.check(self.s['book']['mode']=='harbor','Harbor merchant')
        self.cue('Buy Sable a weapon')
        self.wait(17)
        self.tap('Tab',24)
        self.tap('e',28)
        self.check(self.s['book']['confirm'],'Weapon confirmation')
        self.tap('e',23)
        self.check(self.s['growth']['coins']==5 and self.s['growth']['weapon']==[-1,0,-1],'Purchase not saved')
        self.tap('x',20)

    def reload(self):
        self.cue('Reload the same local file')
        pose = self.position()
        before = self.s['growth']
        self.page.reload(timeout=90000)
        self.page.wait_for_function('!!window.sliceReady', polling=30, timeout=90000)
        self.wait(28)
        self.check(self.s['titleMenu']['selected']=='Continue','Continue missing')
        self.tap('e',24)
        self.cue('Resume at the counter')
        self.check(self.position()==pose and self.mode=='interior' and self.s['growth']==before,'Failed Continue')

    def play(self, sink, probe=False):
        self.page.goto(self.opts.html.resolve().as_uri(),timeout=120000)
        self.page.wait_for_function('!!window.sliceReady', polling=30, timeout=90000)
        if probe:
            for name in ('harbor','interiors'): self.page.add_script_tag(path='neighborhoods/'+name+'.js')
        self.plans={v:Plan(self.page,v,8) for v in ('square','shop','bay','stores')}
        self.wait(3)
        self.enter('title')
        self.start_story()
        self.film('ridge',[])
        for _ in range(75):
            if self.stage!='ridge' or self.s.get('transition'): break
            self.tap('e',3)
        self.road('coast')
        self.enter('bay')
        self.dialogue()
        self.wait(102)
        self.sink=sink
        self.cue('Lantern Bay')
        self.wait(16)
        if probe:
            self.move((627,770))
            self.change(None,'Front steps')
        else:
            self.move((1340,407),run=True)
            self.wait(8)
            self.cue('Eastern pier')
            self.change('street','Lantern Reach')
            self.wait(10)
            self.cue('Lantern Reach local map')
            self.tap('y',50)
            self.check(self.s.get('mapView')=='local','Missing Lantern Reach map')
            self.tap('h',8)
            self.stop('door',run=True)
            self.wait(13)
            self.cue('Through the blue door')
            self.change('room','Store room')
            self.wait(7)
            self.stop('west')
            self.wait(9)
            self.cue('West stairs')
            self.change(None,'Chandlery')
        self.buy()
        self.reload()
        self.approach('out')
        self.cue('South steps')
        self.wait(10)
        self.change(None,'Back in Lantern Bay')
        self.check(self.mode=='town' and self.d.get('near')=='chandlery','Wrong doorstep')
        front=self.position()
        self.wait(20)
        self.cue('Return through the front entrance')
        self.change(None,'Front entrance')
        self.check(self.mode=='interior' and self.s['growth']['coins']==5,'Paid twice')
        self.wait(12)
        self.approach('out')
        self.wait(5)
        self.change(None,'Same step')
        self.check(self.position()==front,'Doorstep moved')
        self.wait(10)
        self.move((794,567))
        self.wait(20)
        self.report.update(frames=self.frames,seconds=self.frames/20,coins=self.s['growth']['coins'],
                           weapon=self.s['growth']['weapon'],doorstep=front)

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--html',type=Path,default=Path('../../work/towns/candidate.html'))
    parser.add_argument('--probe',action='store_true')
    parser.add_argument('--out',type=Path,default=Path('../../work/towns/testhelper'))
    parser.set_defaults(wild=False,paced=None,alternate=False,bypass=True)
    opts=parser.parse_args()
    name='probe-film' if opts.probe else 'Lantern-Bay'
    target=opts.out/(name+'.mp4')
    report=dict(sha256=sha256(opts.html.read_bytes()).hexdigest(),fps=20,size=[960,540],sound=False,
                cues=[],landings=[],errors=[])
    with sync_playwright() as pw:
        browser=pw.chromium.launch(args=['--disable-audio-output'])
        page=browser.new_page(viewport={'width':960,'height':540},offline=True)
        page.on('pageerror',lambda error:report['errors'].append(str(error)))
        page.add_init_script(CLOCK)
        driver=Capture(page,opts,None)
        driver.report=report
        with subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-framerate','20','-vcodec','mjpeg',
                               '-i','pipe:0','-an','-vf','scale=in_range=full:out_range=limited:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p',
                               '-colorspace','bt709','-color_range','tv','-color_primaries','bt709','-color_trc','bt709',
                               '-c:v','libx264','-preset','veryfast','-crf','15','-movflags','+faststart',target],stdin=subprocess.PIPE) as proc:
            try:
                driver.play(proc.stdin,opts.probe)
            finally:
                proc.stdin.close()
                browser.close()
        assert proc.returncode==0 and not report['errors'],report
    report.update(bytes=target.stat().st_size,videoSha256=sha256(target.read_bytes()).hexdigest())
    (opts.out/(name+'.json')).write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
    print(report['frames'],'frames',report['seconds'],'seconds',report['bytes'],'bytes')
if __name__=='__main__': main()
