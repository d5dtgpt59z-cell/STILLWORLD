import re,base64
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(__file__).resolve().parent/'checks'
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page()
    page.on("pageerror",lambda e:print(e,e.stack))
    page.on('console',lambda m:print(m.text) if m.type=='error' else None)
    def resolve(route):
        file=route.request.url[len("http://localhost/"):]
        if file and not Path(file).exists():return route.fulfill(path=Path('assets/cityArena.png'))
        if file:return route.fulfill(path=Path(file))
        html='<meta charset=utf-8><canvas id="stage" width="960" height="540"></canvas>'+''.join('<script src="'+s+'"></script>' for s in re.findall(r'<script src="([^"]+)',Path('index.html').read_text()) if s!='game.js' and Path(s).exists())
        return route.fulfill(content_type='text/html',body=html)
    page.route('http://localhost/**',resolve)
    page.goto('http://localhost/')
    page.evaluate("""async ()=>{
      const im={};await Promise.all(Object.entries({...ArtFiles,returnArena:'assets/returnArena.png',postmaster:'assets/postmaster.png'}).map(async([key,src])=>{
        if(/^(road_|room|district|works|bay|map|sea|.*Field|theater)/.test(key))return;
        const pic=new Image();pic.src=src;await pic.decode();im[key]=pic
      }));
      if(!im.returnArena)im.returnArena=im.cityArena;
      const stage=document.getElementById('stage'), c=stage.getContext('2d',{alpha:false});
      c.imageSmoothingEnabled=false;
      const paint=BellPaint(c),hud=BellHUD(c,im,paint);
      window.run=(id,reduced=false,loss=false)=>{
        const G=TrailGrowth,p=G.restore();G.beginChapter(p);G.recruit(p);
        for(let n=3;n<=8;n++){if(!G.beginVoyage(p,n))throw Error('Growth');if(n<7&&!G.join(p,n+1))throw Error('Party')}
        p.reunited=id!=='parasol';
        const sound={reset(){},cue(){},event(){}};
        const api={c,im,sound,mode:'wait',keys:new Set(),bonuses:()=>G.bonuses(p),voyage:8,reduced};
        const fight=SliceEncounter(api,id),shots={},stats=[];
        function snap(key){fight.draw();shots[key]=stage.toDataURL().split(',')[1]}
        const guide=FieldGuide(c,im);
        if(id==='postmaster'&&!reduced&&!loss){
          for(const freeze of [false,true]){
            guide.open([id],fight.study(),{},freeze);guide.draw();shots[freeze?'stillguide':'guide']=stage.toDataURL().split(',')[1]
          }
        }
        let n=0;for(;n<18000;n++){
           const s=fight.state();
           if(s.state==='command'){
             if(!s.commands)snap('idle');
             if(s.intent==='letters'&&!shots.letters_telegraph)snap('letters_telegraph');
             stats.push([s.actor,s.command,s.intent,s.party,s.enemies]);
             if(loss)fight.key('Digit1');else fight.key('KeyE')
           }else if(s.state==='target')fight.key('KeyE');
           if(s.state==='win'||s.state==='loss'){
             if(s.ending>1.3){snap(s.state);break}
           }
           fight.tick(1/30);
           if(n%3===0)fight.draw();
           if(s.state!=='action')continue;
           const key=s.action+(s.phase===2?'2':'')+(s.actionTime<.29?'wind':s.actionTime<.58?'drive':s.actionTime<.77?'impact':'ret');
           if(!shots[key]&&id==='postmaster'&&!loss&&!reduced&&['stamp','letters','phase'].includes(s.action))snap(key)
        }
        return {shots,state:fight.state(),stats}
      }
    }""")
    for id,reduced,loss in [('postmaster',False,False),('parasol',False,False),('ray',False,False),('postmaster',True,False),('postmaster',False,True),('parasol',True,True)]:
        result=page.evaluate(f'run("{id}",{str(reduced).lower()},{str(loss).lower()})')
        name=id+('_red' if reduced else '')+('_atk' if loss else '')
        for k,s in result['shots'].items():(out/f'{name}-{k}.png').write_bytes(base64.b64decode(s))
        s=result['state']
        print(name,s['state'],s['commands'],s['party'],s['enemies'])
        if s['state']!='win' and not loss:print(result['stats'])
    browser.close()
