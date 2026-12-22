from pathlib import Path
from playwright.sync_api import sync_playwright
import json,base64,sys
root=Path('../../../../outputs/STILLWORLD-First-Light')
source=['audio/effects.js','combat/sound.js','tide/audio.js']
files={p.stem:'data:audio/mpeg;base64,'+base64.b64encode(p.read_bytes()).decode() for p in sorted((root/'audio/effects').glob('*.mp3'))}
page=Path('audio-events.html').resolve()
probes="""
const heard=[],peaks=[],meters=new Map();
const connect=AudioNode.prototype.connect;
AudioNode.prototype.connect=function(dst,...args){
 if(dst===this.context.destination&&this.context instanceof AudioContext){
   let meter=meters.get(this.context);
   if(!meter){
      const index=meters.size;
      peaks[index]=0;
      meter=this.context.createAnalyser();meters.set(this.context,meter);
      const silent=this.context.createGain();silent.gain.value=0;
      connect.call(meter,silent);connect.call(silent,dst);
      const samples=new Float32Array(2048);
      setInterval(()=>{meter.getFloatTimeDomainData(samples);peaks[index]=Math.max(peaks[index],...samples)},12);
   }
   return connect.call(this,meter);
 }
 return connect.call(this,dst,...args);
};
const play=GameEffects.play;GameEffects.play=(name)=>{heard.push(name);play(name)};
const b=BattleSound(),t=TideAudio;
onkeydown=e=>{if(e.code==='KeyE'){GameEffects.unlock();t.start();b.unlock();b.reset(false,'bridge')}};
"""
page.write_text('<!doctype html><meta charset="utf-8"><body><script>window.EffectFiles='+json.dumps(files)+';</script>'+''.join('<script>'+ (root/f).read_text()+'</script>' for f in source)+'<script>'+probes+'</script></body>')
res={}
with sync_playwright() as pw:
 for engine in (sys.argv[1:] or ['chromium','webkit','firefox']):
    browser=getattr(pw,engine).launch()
    pg=browser.new_page()
    errors=[]
    pg.on('pageerror',lambda error:errors.append(str(error)))
    pg.goto(page.as_uri())
    pg.keyboard.press('e')
    pg.wait_for_timeout(120)
    assert not errors,errors
    def check(code,expected):
      prior=pg.evaluate('heard.length')
      pg.evaluate('()=>{'+code+'}')
      log=pg.evaluate('(n)=>heard.slice(n)',prior)
      assert log==expected,(code,expected,log)
    for mat in ['grass','wood','dirt','water','stone','rug']:
        check(f"t.step(true,'{mat}');t.step(true,'{mat}')",[] if mat=='rug' else ['step'+mat.title()])
        pg.wait_for_timeout(170)
    check("for(const x of ['detent','empty','page','paper','turn','brass','pipe:69','ring','chime'])t.cue(x)",['cursor','reject','page','page','lever'])
    check("t.mute(true);t.step(false,'wood');t.mute(false);t.pause(true);t.cue('page');",[])
    check("b.cue('step');b.cue('move');b.cue('back');b.cue('heal');b.cue('toll');",['stepWood','cursor','back','pickup','bell'])
    pg.wait_for_timeout(150)
    check("b.event('begin',{actor:0,hero:0,key:'attack',impact:.46});",['swing'])
    check("b.event('impact',{actor:0,hero:0,key:'attack'});",[])
    check("b.event('damage',{target:-1,damage:42})",['strike'])
    check("b.event('block',{target:1,kind:'relay'})",['block'])
    check("b.event('damage',{target:1,guarded:true,damage:28})",['block'])
    check("b.event('damage',{target:-1,damage:118})",['heavy'])
    check("b.event('damage',{target:-1,damage:104,marked:true})",['break'])
    check("b.event('heal',{target:0})",['heal'])
    check("b.event('begin',{actor:1,hero:1,key:'map',impact:.45})",['magic'])
    check("b.event('defeat',{foe:0})",['defeat'])
    check("b.mute(true);b.cue('toll');b.event('heal',{target:1});b.mute(false);b.pause(true);b.event('damage',{target:-1,damage:50});",[])
    prior=pg.evaluate('heard.length')
    rendered=pg.evaluate("""async()=>{const x=await BattlePreviewAudio(.9,[[0,'reset',{},'bridge'],[.04,'begin',{actor:0,hero:0,key:'attack',impact:.4}],[.44,'impact',{actor:0,hero:0,key:'attack'}],[.44,'damage',{target:-1,damage:62}],[.68,'heal',{target:1}]]);return Math.max(...x.getChannelData(0))}""")
    report=pg.evaluate('({heard,peaks})')
    assert prior==len(report['heard']),report
    assert rendered>.001 and not errors,(rendered,errors)
    assert len(report['peaks'])==3 and min(report['peaks'])>.001,report
    print(engine,len(report['heard']),report['peaks'],'offline',rendered,flush=True)
    res[engine]=dict(offline=rendered,errors=errors,**report)
    Path('events-report.json').write_text(json.dumps(res,indent=2)+'\n')
    browser.close()
