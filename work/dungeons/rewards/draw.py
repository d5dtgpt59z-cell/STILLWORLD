import base64,re,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
d=Path(__file__).resolve().parent
def route(r):
    path=r.request.url.removeprefix('http://localhost/')
    if path:
        assert '..' not in path
        return r.fulfill(path=Path(path).resolve())
    tags=re.findall(r'<script src="([^"]+)',Path('index.html').read_text())
    doc='<meta charset="utf-8"><canvas id="view" width=960 height=540></canvas>'+''.join(f'<script src="{t}"></script>' for t in tags if t.startswith('combat/') or t in ['type.js','assets.js','encounter.js','actors.js','pause/lettering.js'])
    r.fulfill(content_type='text/html',body=doc)
with sync_playwright() as pw:
  for kind in sys.argv[1:] or ['chromium']:
    b=getattr(pw,kind).launch()
    p=b.new_page()
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.route('http://localhost/**',route)
    p.goto('http://localhost/')
    p.evaluate("""async()=>{
      const im={};
      await Promise.all(Object.entries(ArtFiles).map(async([key,src])=>{
        if(!/^(venn|sable|pip|pause|poster|whistle|slag|coffin|parasol|ray|lacewing|meadow|.*Arena|saltmead|rootBridge|soundingGallery|sidingLate|scalesLate|gateLate|measure)/.test(key))return;
        const pic=new Image();pic.src=src;await pic.decode();im[key]=pic;
      }));
      const c=view.getContext('2d',{alpha:false});
      window.run=([id,reduced,auto])=>{
        const chapter=Number(id.slice(4));
        const G=TrailGrowth,p=G.restore();G.beginChapter(p);G.recruit(p);
        for(let n=3;n<=chapter;n++){
          G.beginVoyage(p,n);if(n<7)G.join(p,n+1);
          if(n===8)p.reunited=auto;
          if(n===9)G.recover(p,1)
        }
        const sound={reset(){},cue(){},event(){}},api={c,im,sound,mode:'wait',keys:new Set(),bonuses:()=>G.bonuses(p),grove:true,voyage:chapter,reduced,reward:id=>G.award(p,id)};
        const fight=SliceEncounter(api,id),shots={};
        function grab(key,paint=true){if(shots[key])return;if(paint)fight.draw();shots[key]=view.toDataURL('image/jpeg',.94).split(',')[1]}
        grab('idle');
        for(let n=0;n<5000;n++){
          const s=fight.state();
          if(s.state==='command')fight.key('KeyE');
          if(s.state==='target')fight.key('KeyE');
          if(s.actionActor===-1&&s.actionTime>.47&&s.actionTime<.52)grab(s.action);
          if(s.actionActor===-1&&s.actionTime>.60&&s.actionTime<.66)grab(s.action+'-impact');
          if(s.state==='win'||s.state==='loss'){
            if(s.ending>1.3){grab(s.state);break}
          }
          fight.tick(1/30);if(n%7===0)fight.draw();
        }
        return {shots,s:fight.state()}
      }
    }""")
    for args in [('deep'+str(n),motion,True) for n in range(2,16) for motion in [False,True]] + [('deep8',False,False)]:
      res=p.evaluate('args=>run(args)',args)
      s=res['s']
      print(kind,*args,s['state'],s['commands'],s['party'])
      assert not errors,errors
      assert s['state']=='win',s
      if kind=='chromium':
        for label,src in res['shots'].items():
          (d/(args[0]+('-reduced' if args[1] else '-attack' if not args[2] else '')+'-'+label+'.jpg')).write_bytes(base64.b64decode(src))
    b.close()
