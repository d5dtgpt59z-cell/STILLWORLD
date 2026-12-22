import json,base64
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
with sync_playwright() as pw:
    with pw.webkit.launch(executable_path=str(Path.home()/'Library/Caches/ms-playwright/webkit-2272/pw_run.sh')) as b:
        p=b.new_page()
        print(b.version,flush=True)
        for file in [*root.glob('test.*'),root/'full.ogg']:
            if file.suffix in ['.html','.md']:continue
            print(file.name,p.evaluate("""async raw=>{try{
              const ac=new OfflineAudioContext(2,3200,32000);
              const clip=await ac.decodeAudioData(Uint8Array.from(atob(raw),x=>x.charCodeAt(0)).buffer);
              return [clip.duration,clip.numberOfChannels]
            }catch(e){return String(e)}}""",base64.b64encode(file.read_bytes()).decode()),flush=True)
