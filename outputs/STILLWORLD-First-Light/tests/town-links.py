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
 const fixture=(stage,n,room,x,y,unlock,saved)=>{
   const f={joined:true},p=G.restore(),noop=()=>{};
   if(n>1){G.beginChapter(p);G.recruit(p)}
   for(let i=3;i<=n;i++){G.beginVoyage(p,i);if(i<=6)G.join(p,i+1)}
   if(n>=8){p.reunited=true;p.pets.nib={games:0,found:true,evolved:false};p.companion='nib'}
   if(n>8)for(const id of [1,3,4,5,6,7])G.recover(p,id);
   const seed=47,reading=[];
   const api={...host,keys:new Set(),passage:{},checkpoint:noop,step:noop,tip:noop,live:noop,fx:noop,
    reduced:false,lineKey:null,say:noop,localLine:(a,b)=>reading.push(b),music:{cue:noop},flag:k=>f[k],mark:(k,b)=>{f[k]=true;Object.assign(f,b)},harbor:()=>G.openHarbor(p)};
   const b={room,x,y,arrived:true,['seen_'+room]:true,...unlock};
   let base;
   if(n===1){
     const inside=['chandlery','kitchen'].includes(room);
     base=SliceSettlement(api,stage,inside?{inside:{id:room,x,y}}:{x,y})
   }else{
     base=FieldRoute(api,p,n,b,(a,s)=>n===2?LanternGrove(a,p,seed,s):Voyage(a,p,seed,s,n));
     base.begin()
   }
   const game=TownRoutes(api,p,stage,base,saved);
   return {api,p,game,base,reading}
 };
 for(const stage of ['bay','post','works',...Object.values(StillCampaign.shortcuts)]){
   const n=StillCampaign.voyages[stage]||(stage==='bough'?2:1);
   for(const r of TownLinks(stage)){
     const unlocked=Object.fromEntries((r.gate?.[0].split(' ')||[]).map(id=>[id,true]));
     for(const [part,ends] of Object.entries(r.ends)){
       for(const [end,[id,x,y,label]] of Object.entries(ends)){
         const k=[stage,r.variant,part,end].join('-');
         try{
           const {game:g,base,api,p}=fixture(stage,n,id,x,y,unlocked);
           const a=g.chart(),h=a.hero;
           assure(Math.hypot(h.x-x,h.y-y)<1,'landing moved to '+[h.x,h.y]);
           assure(a.points.some(q=>q.x===x&&q.y===y&&q.id.startsWith('to_')),'no map pin');
           g.tick(.05);g.draw(false);await capture(k+'-base');
           g.key('KeyE');g.tick(.35);
           const s=g.state(),q=s.points?.find(z=>z.id===end);
           assure(s.district===part&&s.near===end,'blocked or overlapping: '+JSON.stringify([s.near,s.room,s.id]));
           assure(s.x===q.x&&s.y===q.y,'door position');
           for(const z of [0,2,1]){
             api.zoom=z;g.tick(.4);g.draw(false);api.chart(g.chart(),g.goal())
           }
           if(end==='west')await capture(r.variant+'-'+part+'-map');
           g.draw(false);await capture(k+'-arrival');
           const saved=g.townWalk();
           const again=fixture(stage,n,id,x,y,unlocked,saved).game;
           assure(JSON.stringify(again.townWalk())===JSON.stringify(saved),'resume mismatch');
           g.key('KeyE');g.tick(.35);g.draw(false);
           const b=g.chart();
           assure(!g.townWalk()&&Math.hypot(b.hero.x-x,b.hero.y-y)<1,'return mismatch '+[b.hero.x,b.hero.y]);
           visits.push(k);
           if(part==='street'&&end==='west'){
             const [_,dx,dy]=s.targets.find(t=>t[0]==='door');
             const door=fixture(stage,n,id,x,y,unlocked,{...saved,x:dx,y:dy}).game;
             assure(door.state().near==='door','missing street door');
             for(const to of ['room','street']){
               door.key('KeyE');door.tick(.35);door.draw(false);
               assure(door.state().district===to&&door.state().near==='door','wrong doorstep '+to);
               await capture([stage,r.variant,'door',to].join('-'))
             }
             assure(door.state().x===dx&&door.state().y===dy,'door return moved');
             doors.push(stage+'-'+r.variant)
           }
           if(part==='room'&&end==='west'&&r.gate){
             const [town,u,v]=r.ends.street.west;
             const z=fixture(stage,n,town,u,v,{},saved);
             z.game.key('KeyE');assure(z.game.townWalk()&&z.reading[0]===r.gate[1],'gate bypassed');
             gates.push(k)
           }
           if(!paid.has(r.id)){
             const was=p.coins;
             assure(G.lightTown(p,r.id)&&!G.lightTown(p,r.id)&&p.coins===was+12,'reward');
             const copy=G.restore(JSON.parse(JSON.stringify(p)));
             assure(copy.coins===p.coins&&!G.lightTown(copy,r.id),'reward restore');
             paid.add(r.id)
           }
         }catch(e){errors.push([k,e.stack])}
       }
     }
   }
 }
 return {visits,doors,gates,paid:[...paid],errors}
}"""
import base64
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=['--disable-audio-output'])
    page=browser.new_page(viewport={'width':960,'height':540},offline=True)
    page.add_init_script(hook)
    page.on('pageerror',lambda e:print(str(e),flush=True))
    page.goto(args.html.resolve().as_uri(),timeout=90000)
    page.wait_for_function('!!window.sliceReady',timeout=90000)
    page.keyboard.press('2')
    page.wait_for_function('!!window.host',timeout=15000)
    page.expose_function('record',lambda data:(args.out/(data[0]+'.jpg')).write_bytes(base64.b64decode(data[1].split(',')[1])))
    result=page.evaluate(suite,args.shots)
    browser.close()
result['sha256']=sha256(args.html.read_bytes()).hexdigest()
(args.out/'links.json').write_text(json.dumps(result,indent=2)+'\n')
print({k:len(v) for k,v in result.items() if isinstance(v,list)})
for tag,msg in result['errors'][:10]:
    print(tag,msg[:440])
assert not result['errors'] and len(result['visits'])==72 and len(result['doors'])==18 and len(result['gates'])==6 and len(result['paid'])==10
