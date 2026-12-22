from playwright.sync_api import sync_playwright
import json
from pathlib import Path
trace=json.loads(Path('../../work/vfx/original.json').read_text())
with sync_playwright() as pw:
  for key in ('chromium','webkit','firefox'):
    b=getattr(pw,key).launch()
    p=b.new_page()
    p.on('pageerror',lambda e:print('ERROR',e))
    p.set_content('<button onclick="init()">start</button>')
    p.add_script_tag(path='combat/sound.js')
    p.evaluate("""() => {
      let connect=AudioNode.prototype.connect
      AudioNode.prototype.connect=function(node,...args){
       if(node===this.context.destination){
         window.ac=this.context;
         window.an=ac.createAnalyser();
         this.connect(an);
       }
       return connect.call(this,node,...args)
      }
      window.sound=BattleSound();
      window.init=()=>{ sound.unlock(); sound.reset(false,'bridge');sound.event('begin',{actor:0,key:'attack',impact:.42}) };
      window.level=()=>{const sig=new Float32Array(an.fftSize);an.getFloatTimeDomainData(sig);return [ac.state,ac.currentTime,Math.max(...sig)]}
    }""")
    p.locator('button').click()
    p.wait_for_timeout(420)
    p.evaluate("sound.event('impact',{actor:0,key:'attack',impact:.42})")
    for call in ('','sound.mute(true)','sound.mute(false)','sound.pause(true)','sound.pause(false)','sound.reset(true)'):
      if call:p.evaluate(call)
      p.wait_for_timeout(160)
      print(key,call,p.evaluate("level()"),flush=True)
    p.evaluate("sound.pause(true)")
    print('Preview',key,p.evaluate("""async(trace)=>{let buf=await BattlePreviewAudio(trace.count/60,trace.sounds);
      let max=0;for(let i of [0,1]){for(let v of buf.getChannelData(i)){max=Math.max(max,Math.abs(v))}}return [buf.duration,buf.length,max]}""",trace))
    b.close()
