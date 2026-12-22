import json
from pathlib import Path
from playwright.sync_api import sync_playwright
out=[]
with sync_playwright() as p:
 for e in [p.chromium,p.webkit,p.firefox]:
  browser=e.launch()
  pg=browser.new_page()
  errors=[]
  pg.on("pageerror",lambda exc:errors.append(str(exc)))
  pg.add_init_script("""(()=>{let connect=AudioNode.prototype.connect;window.amps=[];AudioNode.prototype.connect=function(dst,...etc){
    if(this instanceof AudioBufferSourceNode&&this.buffer?.duration>14.9&&this.buffer?.duration<15.2){
     const a=this.context.createAnalyser();a.fftSize=1024;connect.call(this,a);const data=new Float32Array(1024);
     const iv=setInterval(()=>{a.getFloatTimeDomainData(data); window.amps.push(Math.max(...data));if(window.amps.length>300)clearInterval(iv)},33)
    }return connect.call(this,dst,...etc)
  }})()""")
  pg.goto(Path('../STILLWORLD-First-Light.html').resolve().as_uri())
  pg.wait_for_function('window.sliceReady === true',timeout=15000)
  pg.keyboard.press('KeyE')
  pg.wait_for_function('window.sliceState().film?.time>2.1',timeout=12000)
  x=pg.evaluate('({voice:window.sliceState().film.voiced,peak:Math.max(0,...window.amps)})')
  print(e.name,x,errors,flush=True)
  assert x['voice'] and x['peak']>.02 and not errors
  out.append(dict(engine=e.name,**x))
  browser.close()
Path('../../work/slice/cine/livecheck.json').write_text(json.dumps(out,indent=2))
