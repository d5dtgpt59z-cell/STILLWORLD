"""Exercise each pair of doors on every applicable visit, including both sides
of story gates. This supplements towns.py's continuous keyboard walk. It uses
isolated scene fixtures from the real release with the game's assets and actors.
It does not read or replace player saves.
"""
from playwright.sync_api import sync_playwright
from pathlib import Path
from hashlib import sha256
import argparse,json
p=argparse.ArgumentParser()
p.add_argument('--html',type=Path,required=True)
p.add_argument('--out',type=Path,required=True)
p.add_argument('--shots',action='store_true')
args=p.parse_args()
args.out.mkdir(exist_ok=True,parents=True)
hook="""(()=>{
let init;
Object.defineProperty(window,'TownRoutes',{set(v){init=v},get(){return (api,...a)=>{window.host=api;return init(api,...a)}}})
})();"""
suite="""async (shots)=>{
 const G=TrailGrowth;
 const visits=[],errors=[],gates=[],paid=new Set(),doors=[];
 const capture=async name=>{if(shots){await record([name,host.c.canvas.toDataURL('image/jpeg',.90)])}};
 const assure=(ok,msg)=>{if(!ok)throw new Error(msg)};
 const noop=()=>{},flags={joined:true,broken:true},p=G.restore(),messages=[];
 G.beginChapter(p);G.recruit(p);
 for(let i=3;i<=14;i++){G.beginVoyage(p,i);if(i<=6)G.join(p,i+1)}
 p.pets.nib={games:0,found:true,evolved:false};p.companion='nib';
 let pick=0,crew=[2];
 const api={...host,keys:new Set(),passage:{},checkpoint:noop,step:noop,tip:noop,live:noop,fx:noop,
   crew:()=>crew,playFilm:()=>false,age:72,choose:(a,b,callback)=>callback(pick),remote:true,
   reduced:false,lineKey:null,say:noop,localLine:(a,b)=>messages.push(b),music:{cue:noop},flag:k=>flags[k],mark:(k,b)=>{flags[k]=true;Object.assign(flags,b)},harbor:()=>G.openHarbor(p)};
 const press=(g,n)=>{while(n--){g.key('KeyE');g.draw(false)}};
 const visited=[];
 const context={chapter:14,who:'venn'};
 for(const id of ['field','rail','city','vault','pit','well','nest','ruins','grotto','camp']){
   const g=PostalDepths(api,context,noop,{id,x:255,y:370});g.tick(.2);g.draw(false);
   pick=1;press(g,1);if(id==='rail'||id==='vault')await capture('record-'+id);
   press(g,id==='vault'?4:1);
   assure(flags['record_'+id],id);visited.push(id)
 }
 assure(flags.witnessWire,'wire');
 for(const solo of [true,false]){
   crew=solo?[2]:[0,1,2,3,4,5,6,7];
   const ctx=solo?{chapter:8,who:'pip'}:context;
   const g=PostalDepths(api,ctx,noop,{id:'galley',x:255,y:370});
   g.draw(false);await capture('supper-'+solo);press(g,solo?3:4);assure(flags.rested,'meal');
   const d=PostDeck(api,ctx,noop,noop,{x:778,y:270},p);
   d.tick(.2);d.draw(false);await capture('pet-'+solo);
   d.key('KeyV');d.draw(false);await capture('quarters-'+solo);d.key('KeyE');d.key('KeyX');
   d.use();d.draw(false);await capture('mail-'+solo);d.key('KeyA');d.draw(false);d.key('KeyX');
 }
 assure(flags.sharedPot,'supper');
 const seen=new Set();
 for(const stage of ['depths','works','branches','sound','cantor','quay','sender','round','soundings']){
   for(const r of TownLinks(stage)){
     if(seen.has(r.id))continue;
     seen.add(r.id);
     const station={room:r.main,state:()=>({state:'walk'}),snapshot:()=>({}),arrive:noop};
     const visit=async(part,target,shot)=>{
       const saved={id:r.id,part},room=TownRoutes(api,p,stage,station,saved);
       const q=room.state().points.find(q=>q.id===target);
       const g=TownRoutes(api,p,stage,station,{...saved,x:q.x,y:q.y});
       g.tick(.1);g.draw(false);if(shot)await capture(shot+'-'+r.id);
       assure(g.state().near===target,r.id+' '+part+' '+target);g.key('KeyE')
     };
     await visit('street','look','board');await visit('room','look');
     await visit('street','find');await visit('room','find');await visit('room','local');
     await visit('street','look');assure(flags['lanes_'+r.id+'_home'],r.id+' home '+messages.slice(-6));
     pick=0;await visit('street','look','stall');
     if(!p.stock){pick=1;await visit('room','look');assure(p.stock===1,'tonic')}
   }
 }
 assure(flags.familyPost&&seen.size===10,'towns '+Array.from(seen));
 return {visited,flags,towns:Array.from(seen),pet:p.companion}
}
"""
import base64
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=['--disable-audio-output'])
    page=browser.new_page(viewport={'width':960,'height':540},offline=False)
    page.add_init_script(hook)
    page.on('pageerror',lambda e:print(str(e),flush=True))
    page.goto('http://127.0.0.1:37243/index.html',timeout=90000)
    page.wait_for_function('!!window.sliceReady',timeout=90000)
    page.keyboard.press('2')
    page.wait_for_function('!!window.host',timeout=15000)
    page.expose_function('record',lambda data:(args.out/(data[0]+'.jpg')).write_bytes(base64.b64decode(data[1].split(',')[1])))
    result=page.evaluate(suite,args.shots)
    browser.close()
result['sha256']=sha256(args.html.read_bytes()).hexdigest()
(args.out/'links.json').write_text(json.dumps(result,indent=2)+'\n')
print({k:len(v) for k,v in result.items() if isinstance(v,list)})
