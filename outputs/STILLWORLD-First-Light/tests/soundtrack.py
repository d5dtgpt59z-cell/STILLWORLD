"""Verify the packed score and the live pause, shopping, atlas and chapter routes."""
import argparse, hashlib, json, sys
from pathlib import Path
sys.dont_write_bytecode=True
from wardrobe import Wardrobe, CLOCK, HTML, sync_playwright

TAP="""(()=>{
  const connect=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(dst,...other){
    if(dst===this.context.destination && this.context.sampleRate===32000 && !this.context.startRendering){
      const node=this.context.createAnalyser();
      connect.call(this,node);
      const data=new Float32Array(node.fftSize);
      window.level=()=>{node.getFloatTimeDomainData(data);return data.reduce((p,x)=>Math.max(p,Math.abs(x)),0)}
    }
    return connect.call(this,dst,...other)
  }
})()"""

TRACK="""async id=>{
 const {src,start,end}=ScoreFiles[id], ac=new OfflineAudioContext(2,3200,32000);
 const clip=await ac.decodeAudioData(await (await fetch(src)).arrayBuffer());
 const source=ac.createBufferSource();
 source.buffer=clip;source.loop=true;source.loopStart=start;source.loopEnd=end;
 source.connect(ac.destination);source.start(0,end-.05);
 const audio=await ac.startRendering(), result=[];
 for(let i=0;i<2;i++){
  const x=audio.getChannelData(i);
  const peak=x.reduce((p,s)=>Math.max(p,Math.abs(s)),0);
  const avg=x.reduce((p,s,j)=>j?p+Math.abs(s-x[j-1]):p,0)/x.length;
  result.push({peak,seam:Math.abs(x[1600]-x[1599]),avg})
 }
 return {id,start,end,duration:clip.duration,result}
}"""

def run(page,opts,root):
    page.add_init_script(TAP)
    page.add_init_script(CLOCK)
    page.goto(opts.html.resolve().as_uri(),timeout=90000)
    page.wait_for_function('window.sliceReady',polling=80,timeout=90000)
    walk=Wardrobe(page,opts,root)
    walk.wait(3)
    records=[]
    def audible(track):
        page.wait_for_function("id=>GameScore.state().playing===id && window.level && level()>.001",arg=track,polling=35,timeout=10000)
        row=page.evaluate("()=>({...GameScore.state(),peak:level()})")
        assert len(row['cached'])<=2 and not row['paused'] and not row['failed'],row
        records.append(row)
    walk.tap('s')
    assert walk.s['titleMenu']['selected']=='Options'
    audible('title')
    walk.press('e','c')
    walk.wait(8)
    walk.shot('credits')
    row=page.evaluate('GameScore.state()')
    assert row['paused']
    walk.press('x','x')
    assert walk.mode=='title' and walk.s['pause'] is None
    audible('title')
    walk.tap('m')
    page.wait_for_timeout(310)
    assert page.evaluate("GameScore.state().muted && level()<.0001")
    walk.tap('m')
    audible('title')
    walk.tap('Digit7')
    walk.enter('spire')
    walk.dialogue()
    walk.wait(8)
    audible('spire')
    walk.tap('y')
    audible('road')
    walk.tap('h')
    audible('spire')
    walk.use('kitBoat',(813,697))
    audible('store')
    walk.use('kit')
    walk.book('shop',row=0)
    walk.press('Tab','Tab')
    walk.shot('buyer')
    audible('store')
    assert records[-1]['position']>=records[-2]['position'] and records[-1]['level']<1
    walk.press('x','h')
    assert page.evaluate('GameScore.state().paused')
    walk.tap('h')
    audible('store')
    ids=page.evaluate("Object.keys(ScoreFiles)")
    assert len(ids)==25
    tracks=[]
    for id in ids:
        data=page.evaluate(TRACK,id)
        assert 0<data['start']<data['end']<data['duration'],data
        assert all(.000001<c['peak']<1 and c['seam']<.175 for c in data['result']),data
        tracks.append(data)
    return dict(records=records,tracks=tracks)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--html',type=Path,default=HTML)
    p.add_argument('--out',type=Path,required=True)
    p.add_argument('--browsers',nargs='+',default=['chromium'])
    p.set_defaults(chapter=7,alternate=False,paced=None,all=False)
    args=p.parse_args()
    args.out.mkdir(parents=True,exist_ok=True)
    with args.html.open('rb') as f:report=dict(htmlHash=hashlib.file_digest(f,'sha256').hexdigest(),tests=[])
    with sync_playwright() as pw:
        for name in args.browsers:
            browser=getattr(pw,name).launch(**({'args':['--disable-audio-output']} if name=='chromium' else {}))
            root=args.out/name
            root.mkdir(exist_ok=True)
            page=browser.new_page(viewport={'width':960,'height':540})
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.on('request',lambda r:errors.append(r.url[:110]) if r.url.startswith('http') else None)
            try:
                result=run(page,args,root)
                assert not errors,errors
                report['tests'].append(dict(browser=name,passed=True,errors=errors,**result))
                (args.out/'score.json').write_text(json.dumps(report,indent=2)+'\n')
                print(name,'PASS',len(result['tracks']),'loop points, live routes and mute')
            except Exception:
                print(name,errors,page.evaluate('window.GameScore?.state()'))
                page.screenshot(path=root/'issue.png')
                raise
            finally:
                browser.close()
