from playwright.sync_api import sync_playwright
from pathlib import Path
import base64
import sys
base=Path('../../work/enemy/keeper')
with sync_playwright() as pw:
 b=pw.chromium.launch()
 page=b.new_page()
 page.goto((Path('../STILLWORLD-First-Light.html').resolve()).as_uri())
 for n in ('puppet','keeper'):
  page.add_script_tag(path=str(Path('combat')/(n+'.js')))
 resp=page.evaluate("""async()=>{
 const frames=await Promise.all(Array.from({length:4},async(_,i)=>{
  const img=new Image();img.src=ArtFiles['bell'+i];await img.decode();return img
 }));
 const clamp=v=>Math.max(0,Math.min(1,v)),step=(t,a,b)=>clamp((t-a)/(b-a)),ramp=(t,a,b)=>{const v=step(t,a,b);return v*v*(3-2*v)},hold=(t,a,b,d,e)=>ramp(t,a,b)-ramp(t,d,e),mix=(a,b,u)=>a+(b-a)*u;
 const draw=KeeperPoses({...EnemyParts(frames),frames,clamp,step,ramp,hold,mix});
 const out=[];
 for(const rows of [
  [[0],[.6],[1.7],[2.5],[3.3,'toll',-.25],[3.6,'toll',0],[4,'crush',-.2],[4.23,'crush',0],[4.4,'crush',.13],[5,'fist',-.28],[6,'',0,2],[7,'',0,2,.5]],
  Array.from({length:12},(_,i)=>[i*.05,'crush',-.58+i*.05,1]),
  Array.from({length:12},(_,i)=>[i*.08,'toll',-.54+i*.08,1])
 ]){
  const sheet=document.createElement('canvas');sheet.width=4*384;sheet.height=3*358;const c=sheet.getContext('2d');c.imageSmoothingEnabled=false;
  for(const [i,[t,move='',q=0,stage=1,phase=-1,hurt=-1,fall=-1]] of rows.entries()){
   c.save();c.translate(i%4*384,Math.floor(i/4)*358);c.fillStyle='#47324f';c.fillRect(0,0,383,357);
   c.translate(24,49);c.fillStyle='#907a88';c.fillRect(-15,294,372,1);draw(c,{t,move,q,phase,stage,hurt,fall,power:1});c.restore()
  }out.push(sheet.toDataURL().split(',')[1])
 }
 return out
}""")
 for i,p in enumerate(resp):(base/('v'+str(i)+'.png')).write_bytes(base64.b64decode(p))
