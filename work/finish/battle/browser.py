import base64,re,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(__file__).resolve().parent/'proof'
out.mkdir(exist_ok=True)
ids=['leviathan','briar','diver','conductor','bailiff','sentinel','archive']
with sync_playwright() as pw:
    b=pw.chromium.launch()
    p=b.new_page()
    p.on("pageerror",lambda e:print(e,e.stack))
    def serve(route):
        f=route.request.url[len("http://localhost/"):]
        if f:return route.fulfill(path=Path(f))
        scripts=[s for s in re.findall(r'<script src="([^"]+)',Path('index.html').read_text()) if s in ['type.js','assets.js','encounter.js','actors.js'] or s.startswith('combat/')]
        html='<meta charset=utf-8><canvas id="stage" width="960" height="540"></canvas>'+''.join('<script src="'+s+'"></script>' for s in scripts)
        route.fulfill(content_type='text/html',body=html)
    p.route('http://localhost/**',serve);p.goto('http://localhost/')
    p.evaluate("""async ()=>{
      const im={},bosses=BellBattle.rules.guardians,ids=Object.keys(bosses);
      await Promise.all(Object.entries(ArtFiles).map(async([key,src])=>{
        if(!ids.includes(key)&&!ids.some(k=>bosses[k].arena===key)&&!/^(venn|sable|pip|nib|pauseVenn|pauseInk|posterSable)/.test(key))return;
        const pic=new Image();pic.src=src;await pic.decode();im[key]=pic
      }));
      const stage=document.getElementById('stage'),c=stage.getContext('2d',{alpha:false});c.imageSmoothingEnabled=false;
      window.test=([id,reduced])=>{
        const chapter=ids.indexOf(id)+9,G=TrailGrowth,p=G.restore();G.beginChapter(p);G.recruit(p);
        for(let n=3;n<=chapter;n++){
           if(!G.beginVoyage(p,n))throw Error('Growth '+n);
           if(n<7&&!G.join(p,n+1))throw Error('Party');
           if(n===9&&!G.recover(p,1))throw Error('Sable');
        }
        p.pets.nib={games:2,found:true,evolved:true};p.companion='nib';
        const sound={reset(){},cue(){},event(){}},api={c,im,sound,mode:'wait',keys:new Set(),bonuses:()=>G.bonuses(p),voyage:chapter,reduced};
        const fight=SliceEncounter(api,id),shots={},seen=new Set();
        function grab(key){fight.draw();shots[key]=stage.toDataURL().split(',')[1]}
        if(!reduced){
          const guide=FieldGuide(c,im);guide.open([id],fight.study(),{},false);guide.draw();
          shots.guide=stage.toDataURL().split(',')[1];
          const field=FieldBoss(im,id);
          c.save();c.clearRect(0,0,960,540);c.translate(480,507);field(c,1.4,false,512);c.restore();
          shots.field=stage.toDataURL().split(',')[1];
        }
        grab('idle');
        for(let n=0;n<12000;n++){
          const s=fight.state();
          seen.add(s.phase);
          if(s.state==='command'){
             if(!s.pet.used){fight.key('Digit6');fight.key('KeyE')}
             else fight.key('KeyE')
          }
          if(s.state==='target')fight.key('KeyE');
          if(s.actionActor===-1&&s.actionTime>.52&&s.actionTime<.56&&!reduced&&!shots[s.action])grab(s.action);
          if(s.actionActor===-2&&s.actionTime>.87&&!shots['phase'+s.phase]&&!reduced)grab('phase'+s.phase);
          if(s.state==='win'||s.state==='loss'){
            if(s.ending>1.3){grab(s.state);break}
          }
          fight.tick(1/30);if(n%13===0)fight.draw();
        }
        return {shots,state:fight.state(),phases:[...seen]}
      }
    }""")
    for id in sys.argv[1:] or ids:
       for reduced in [False,True]:
         q=p.evaluate("args=>test(args)",[id,reduced]);s=q['state']
         for k,img in q['shots'].items():(out/(id+('-still' if reduced else '')+'-'+k+'.png')).write_bytes(base64.b64decode(img))
         assert s['state']=='win' and s['pet']['used'] and q['phases'][-1]==(3 if id=='archive' else 2)
         print(id,reduced,s['state'],s['heroes'],s['commands'],s['party'],q['phases'])
    b.close()
