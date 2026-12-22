import sys
sys.dont_write_bytecode=True
from pathlib import Path
sys.path.insert(0,str(Path('../../../../outputs/STILLWORLD-First-Light/tests').resolve()))
from wardrobe import Wardrobe,sync_playwright
from practice import CLOCK
from types import SimpleNamespace
import json,collections,hashlib
probe="""(()=>{
 let mod;
 const trace=window.__trace={calls:[],starts:[],peak:0,keys:0,decodes:[]};
 document.addEventListener('keydown',()=>trace.keys++,true);
 Object.defineProperty(window,'GameEffects',{configurable:true,get:()=>mod,set:value=>{
   mod=value;const orig=mod.play;mod.play=(k)=>{trace.calls.push([trace.keys,k]);orig(k)};
 }});
 const decoded=new WeakSet(),decode=AudioContext.prototype.decodeAudioData;
 AudioContext.prototype.decodeAudioData=async function(bytes){
   const result=await decode.call(this,bytes);
   if(result.duration<4){trace.decodes.push(result.duration);decoded.add(result)}
   return result
 };
 const original=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(...args){
   if(decoded.has(this.buffer)){
     trace.starts.push(this.buffer.duration);
     const meter=this.context.createAnalyser();
     this.connect(meter);
     const silent=this.context.createGain();silent.gain.value=0;
     meter.connect(silent);silent.connect(this.context.destination);
     const samples=new Float32Array(4096);
     const id=setInterval(()=>{meter.getFloatTimeDomainData(samples);trace.peak=Math.max(trace.peak,...samples)},16);
     this.addEventListener('ended',()=>{clearInterval(id);meter.disconnect();silent.disconnect()});
   }
   return original.apply(this,args);
 };
})();"""
class AudioWalk(Wardrobe):
 def shot(self,*args):pass
 def restore(self):
    pages.append(self.page.evaluate('__trace'))
    super().restore()
 def battle(self):
    heroes=super().battle()
    self.wait(25)
    return heroes
root=Path('../../../../outputs/STILLWORLD-First-Light').resolve()
stage=Path('../..').resolve()
source={'source':root/'index.html','packed':stage/'STILLWORLD-First-Light.html','practice':stage/'STILLWORLD-Battle-Practice.html'}
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--disable-audio-output'])
 for edition in sys.argv[1:]:
    path=source[edition]
    report=Path('gameplay-'+edition+'.json')
    pages=[];errors=[]
    opts=SimpleNamespace(chapter=7,alternate=False,all=False,check_art=False,html=path,paced=None)
    pg=b.new_page(viewport={'width':960,'height':540})
    pg.on('pageerror',lambda error:errors.append(str(error)))
    pg.set_default_timeout(120000)
    pg.add_init_script(probe)
    if edition=='practice':
       pg.add_init_script('('+CLOCK+')()')
       pg.goto(path.as_uri());pg.wait_for_function('window.practiceState',polling=80)
       def key(k,n=4):
          pg.keyboard.press(k);pg.evaluate('(n)=>stepPractice(n)',n);pg.wait_for_timeout(110)
       key('k');key('e');key('d');key('e');key('Tab');key('w');key('e');key('s');key('e');key('k')
       key('1',5);key('k');key('e');key('k',23)
       keys=['pickup','cursor','reject','page','equip','swing','strike']
    else:
       route=AudioWalk(pg,opts,None).review()
       keys=['stepWood','stepGrass','cursor','shop','accept','reject','coin','pickup','equip','swing','strike']
    pg.wait_for_timeout(380)
    pages.append(pg.evaluate('__trace'))
    counts=collections.Counter(k for page in pages for _,k in page['calls'])
    report.write_text(json.dumps(dict(edition=edition,hash=hashlib.sha256(path.read_bytes()).hexdigest(),counts=counts,pages=pages,errors=errors),indent=2))
    print(edition,dict(counts),[(len(p['starts']),round(p['peak'],3)) for p in pages],errors,flush=True)
    assert not errors
    assert all(p['peak']>.01 for p in pages)
    assert not set(keys)-counts.keys(),set(keys)-counts.keys()
    pg.close()
 b.close()
