from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json
root=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=getattr(pw,sys.argv[1]).launch(headless=True);p=b.new_page()
 p.goto((root/'studio.html').as_uri()+'#vow4')
 print(p.evaluate('ready'),flush=True)
 report={}
 for i in range(8):
  r=p.evaluate("""i=>{
   const s=Reels['vow'+i],a=StillTheater.create(s,project.im),d=[],res=[];
   const crc=f=>{const c=a.render(f).canvas.getContext('2d'),t=c.getImageData(0,0,640,360).data;
      const words=new Uint32Array(t.buffer);let h=2166136261;
      for(let i=0;i<words.length;i++)h=Math.imul(h^words[i],16777619);return h>>>0};
   for(let f=0;f<288;f++)d.push(crc(f));
   for(let f=287;f>=0;f--)if(crc(f)!==d[f])res.push(f);
   return {diff:res,changes:d.filter((h,k)=>d[k-1]!==h).length};
  }""",i)
  print(i,r,flush=True);report[i]=r
 (root/('allseek-'+sys.argv[1]+'.json')).write_text(json.dumps(report));b.close()
