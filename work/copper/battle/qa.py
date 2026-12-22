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
        if(!/^(venn|sable|pip|pause|poster|mine|engineRoom|diver|whistle|conductor|slag|coffin|parasol|meadow|groveArena)/.test(key))return;
        const pic=new Image();pic.src=src;await pic.decode();im[key]=pic;
      }));
      const c=view.getContext('2d',{alpha:false});
      window.run=([id,reduced,auto])=>{
        const G=TrailGrowth,p=G.restore();G.openHarbor(p);G.joinPip(p);G.award(p,'bridge');G.progress(p,{joined:true});
        const sound={reset(){},cue(){},event(){}},api={c,im,sound,mode:'wait',keys:new Set(),copper:true,bonuses:()=>G.bonuses(p),grove:true,voyage:0,reduced,reward:id=>G.award(p,id,id==='stoker'?id:'copperWild0')};
        const fight=SliceEncounter(api,id),shots={};
        function grab(key,paint=true){if(shots[key])return;if(paint)fight.draw();shots[key]=view.toDataURL().split(',')[1]}
        if(id==='stoker'&&!reduced&&auto){
          const guide=FieldGuide(c,im);guide.open([id],fight.study(),{},false);guide.draw();
          grab('guide',false);
          c.fillStyle='#282840';c.fillRect(0,0,960,540);
          const field=FieldBoss(im,id);c.save();c.translate(480,504);field(c,1.4,false,512);c.restore();grab('field',false);
        }
        grab('idle');
        for(let n=0;n<5000;n++){
          const s=fight.state();
          if(s.backfire&&!s.action){
            grab('jammed');
            const guide=FieldGuide(c,im);guide.open([id],fight.study(),{},false);guide.draw();grab('jammed-guide',false);
          }
          if(s.state==='command')fight.key(auto?'KeyE':'Digit1');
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
    for args in [('stoker',False,True),('stoker',False,False),('parasol',False,True),('coffin',False,True),('stoker',True,True)]:
      res=p.evaluate('args=>run(args)',args)
      s=res['s']
      print(kind,*args,s['state'],s['commands'],s['party'])
      assert not errors,errors
      assert s['state']=='win',s
      if kind=='chromium':
        for label,src in res['shots'].items():
          (d/(args[0]+('-reduced' if args[1] else '-attack' if not args[2] else '')+'-'+label+'.png')).write_bytes(base64.b64decode(src))
    b.close()
