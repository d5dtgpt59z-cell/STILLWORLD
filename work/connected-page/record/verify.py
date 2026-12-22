from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[3]
out=root/'outputs/stillworld/connected'
with sync_playwright() as p:
    results={}
    for name in ['chromium','webkit']:
        b=getattr(p,name).launch()
        page=b.new_page()
        results[name]={}
        for x in ('rillport','sea','ray'):
            page.goto((out/(x+'.jpg')).as_uri())
            results[name][x]=page.evaluate('''async x=>{
            let v=document.createElement('video')
            v.muted=true;v.playsInline=true;document.body.replaceChildren(v)
            v.src=x+'.mp4'
            try{
              await v.play()
              await new Promise(res=>setTimeout(res,500))
              v.pause()
              return [v.videoWidth,v.videoHeight,v.duration,v.currentTime]
            }catch(e){return String(e)}
            }''',x)
        b.close()
    print(results); Path('video-qa.json').write_text(json.dumps(results,indent=2))
