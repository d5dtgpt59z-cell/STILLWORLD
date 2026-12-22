"""Record the game canvas, cutting between the Chapter III and IX title shortcuts."""
import argparse
from base64 import b64decode
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import sys
sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT/'outputs/STILLWORLD-First-Light/tests'))
from overland import CLOCK, Overland, sync_playwright

CAPTURE = """n=>{
 const c=document.getElementById('view'), batch=[];
 if(c.width!==960||c.height!==540)throw Error('Unexpected canvas size');
 let state;
 for(let i=0;i<n;i++){
   state=window.__walkSlice([1,[],false])[1];
   if((state.mode!=='travel'&&!state.travel?.cabin)||state.encounter)throw Error('Lost travel mode '+state.mode);
   batch.push(c.toDataURL('image/jpeg',.99).split(',')[1]);
 }
 return [state,batch];
}"""

class Reel(Overland):
    sink = None
    count = 0

    def wait(self, ticks=1, stop=()):
        if self.sink is None:
            return super().wait(ticks, stop)
        assert not stop
        while ticks:
            n = min(ticks, 6)
            self.s, batch = self.page.evaluate(CAPTURE, n)
            for frame in batch:
                self.sink.write(b64decode(frame))
            self.time += n
            self.count += n
            ticks -= n

    def cue(self, name):
        print(f'{self.count/20:.2f}s  {name}', flush=True)
        self.report['cues'].append(dict(label=name, seconds=self.count/20,
                                         chapter=self.slot, xy=self.position()))

    def play(self, output):
        self.title()
        self.start_story()
        self.film('ridge', [])
        for _ in range(75):
            if self.stage != 'ridge' or self.s['transition']:
                break
            self.tap('e', 3)
        self.enter('coast')
        self.dialogue()
        self.slot, self.home = 1, self.s
        self.tap('Tab', 3)
        self.expect('foot')
        self.sink = output
        self.cue('The western roads')
        self.wait(17)
        self.cue('Sable’s survey')
        self.tap('y', 40)
        self.check(self.travel['atlas'], 'Missing chart')
        self.tap('y', 7)
        self.cue('Landship to Lantern Bay')
        self.tap('v', 11)
        self.expect('mount')
        self.input('down', 'a')
        self.wait(17)
        self.hold('ShiftLeft', 7)
        self.wait(22)
        self.input('up', 'a')
        self.cue('Lantern Bay')
        self.check(self.travel['near']=='bay','Missed Lantern Bay')
        self.wait(10)
        self.tap('v', 21)
        # Two cuts separate three journeys launched from the title menu.
        self.sink = None
        self.depart(3, 'sound')
        self.sink = output
        self.cue('Rillport')
        self.wait(18)
        self.tap('v', 14)
        self.expect('mount')
        self.cue('Aboard the landship')
        self.tap('z', 13)
        self.check(self.travel.get('cabin'), 'Missing landship cabin')
        self.hold('d', 7)
        self.wait(9)
        self.hold('a', 7)
        self.wait(11)
        self.tap('z', 10)
        self.check(not self.travel['cabin'], 'Landship exit failed')
        self.tap('v', 9)
        self.cue('Packet boat')
        self.tap('b', 18)
        self.expect('boat')
        self.input('down','w')
        self.wait(12)
        self.hold('d', 18)
        self.wait(3)
        self.hold('d', 5)
        self.input('up','w')
        self.wait(22)
        self.sink = None
        self.depart(9, 'soundings')
        self.sink = output
        self.cue('Pilgrim Sound')
        self.wait(18)
        self.cue('The broken coast')
        self.tap('y', 45)
        self.check(self.travel['atlas'], 'Missing broken chart')
        self.tap('y', 10)
        self.cue('Airship')
        self.tap('i', 18)
        self.expect('air')
        self.input('down', 'w')
        self.wait(12)
        self.hold('d', 18)
        self.wait(2)
        self.hold('d', 19)
        self.wait(5)
        self.input('up', 'w')
        self.cue('Orison')
        self.check(self.travel['near']=='city','Missed Orison')
        self.wait(27)
        self.input('down', 'w')
        self.wait(14)
        self.hold('d', 19)
        self.cue('The Archive')
        self.wait(14)
        self.hold('d', 23)
        self.cue('The Drowned Line')
        self.wait(9)
        self.hold('ShiftLeft', 6)
        self.wait(5)
        self.input('up', 'w')
        self.wait(32)
        self.expect('air')
        self.report.update(frames=self.count, seconds=self.count/20)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--html',type=Path,required=True)
    parser.add_argument('--out',type=Path,default=Path(__file__).resolve().parent)
    parser.set_defaults(paced=None,alternate=False,bypass=True)
    opts = parser.parse_args()
    opts.out.mkdir(parents=True,exist_ok=True)
    target = opts.out/'STILLWORLD-Overland.mp4'
    report = dict(sha256=sha256(opts.html.read_bytes()).hexdigest(), fps=20,
                  size=[960,540], sound=False, cues=[], errors=[])
    cmd = ['ffmpeg','-y','-v','error','-f','image2pipe','-framerate','20','-vcodec','mjpeg',
           '-i','pipe:0','-an','-vf','scale=in_range=full:out_range=limited:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p',
           '-colorspace','bt709','-color_range','tv','-color_primaries','bt709','-color_trc','bt709',
           '-c:v','libx264','-preset','veryfast','-crf','15','-movflags','+faststart',str(target)]
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=['--disable-audio-output'])
        page = browser.new_page(viewport={'width':960,'height':540},offline=True)
        page.on('pageerror', lambda err: report['errors'].append(str(err)))
        page.add_init_script(CLOCK)
        driver = Reel(page,opts,None)
        driver.report = report
        with subprocess.Popen(cmd,stdin=subprocess.PIPE) as proc:
            try:
                driver.play(proc.stdin)
            finally:
                proc.stdin.close()
                browser.close()
        assert proc.returncode==0 and not report['errors'],report
    info = json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries',
                  'stream=codec_name,width,height,nb_frames,avg_frame_rate','-of','json',target]))
    assert len(info['streams'])==1
    data = info['streams'][0]
    assert data['codec_name']=='h264' and int(data['nb_frames'])==driver.count
    assert data['avg_frame_rate']=='20/1' and [data['width'],data['height']]==report['size']
    assert 20<=report['seconds']<=35
    report.update(bytes=target.stat().st_size,videoSha256=sha256(target.read_bytes()).hexdigest())
    target.with_suffix('.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
    print(report['frames'],'frames',report['seconds'],'seconds',report['bytes'],'bytes')

if __name__=='__main__':
    main()
