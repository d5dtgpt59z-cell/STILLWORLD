import re,base64,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(__file__).resolve().parent/'summons'
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page()
    page.on("pageerror",lambda e:print(e,e.stack))
    def serve(route):
        file=route.request.url[len("http://localhost/"):]
        if file:return route.fulfill(path=Path(file) if Path(file).exists() else out.parent.parent/"fox"/Path(file).name)
        scripts=[s for s in re.findall(r'<script src="([^"]+)',Path('index.html').read_text()) if s in ['type.js','assets.js','encounter.js','actors.js'] or s.startswith('combat/')]
        html='<meta charset=utf-8><canvas id="stage" width="960" height="540"></canvas>'+''.join('<script src="'+s+'"></script>' for s in scripts)
        route.fulfill(content_type='text/html',body=html)
    page.route('http://localhost/**',serve)
    page.goto('http://localhost/')
    page.evaluate("""async ()=>{
      const im={};await Promise.all(Object.entries({...ArtFiles,returnArena:'assets/returnArena.png',postmaster:'assets/postmaster.png'}).map(async([key,src])=>{
        if(!/^(pip|venn|postmaster|returnArena)/.test(key))return;
        const pic=new Image();pic.src=src;await pic.decode();im[key]=pic
      }));
      const stage=document.getElementById('stage'),c=stage.getContext('2d',{alpha:false});c.imageSmoothingEnabled=false;
      window.test=async ([pet,reduced,evolved,all,faces])=>{
        const roster=[];
        for(const [id,trick] of Object.entries({nib:'fetch',purl:'rescue',loft:'pounce',sprig:'haste',cinder:'blaze',dew:'ward'})){
          if(!all&&!['nib','purl','loft'].includes(id))continue;
          const art=id+(evolved?'Evo':'');
          for(const suffix of ['', 'Face']){
            const key=art+suffix;
            if(suffix&&!faces.includes(key))continue;
            const pic=new Image();pic.src=ArtFiles[key]||'assets/'+key+'.png';await pic.decode();im[key]=pic;
          }
          roster.push(id);
        }
        const G=TrailGrowth,p=G.restore();G.beginChapter(p);G.recruit(p);
        for(let n=3;n<=8;n++){if(!G.beginVoyage(p,n))throw Error('Growth');if(n<7&&!G.join(p,n+1))throw Error('Party')}
        p.reunited=true;
        p.companion=pet;
        for(const id of roster){
          p.pets[id]={games:2,found:false,evolved:false};
          if(evolved&&!G.evolve(p,id))throw Error('Evolution '+id)
        }
        const team=G.restore(p),sound={reset(){},cue(){},event(){}};
        const api={c,im,sound,mode:'wait',keys:new Set(),bonuses:()=>G.bonuses(team),voyage:8,reduced};
        const fight=SliceEncounter(api,'postmaster'),shots={};
        function grab(key){fight.draw();shots[key]=stage.toDataURL().split(',')[1]}
        let age=0;grab('ready');
        for(let n=0;n<12000;n++){
           const s=fight.state();
           if(s.action==='summon'){
             if((!reduced&&[43,58,71].includes(age))||(reduced&&age===71))grab(age);
             age++
           }
           if(s.state==='command'){
             if(!s.pet.used&&(pet!=='purl'||s.party[0]<s.maxHP[0])){
               fight.key('Digit6');grab('picker');fight.key('KeyE');
               if(fight.state().action!=='summon')throw Error('Picker failed '+pet+' '+fight.state().summon.blocked);
             }else fight.key('KeyE')
           }else if(s.state==='target')fight.key('KeyE');
           if(s.state==='win'||s.state==='loss'){
             if(s.ending>1.3){grab(s.state);break}
           }
           fight.tick(1/60);if(n%24===0)fight.draw();
        }
        if(!age)throw Error('No assist '+pet);
        return {shots,state:fight.state()}
      }
    }""")
    for pet in (sys.argv[1:] or ['loft','purl','nib','sprig','cinder','dew']):
        for reduced in [False,True]:
            for evo in ([False,True] if all(Path('assets/%sEvo.png'%id).exists() for id in ['nib','purl','loft','sprig','cinder','dew']) else [False]):
                result=page.evaluate('args=>test(args)',[pet,reduced,evo,Path('assets/dew.png').exists(),[p.stem for p in Path('assets').glob('*Face.png')]])
                name=pet+('-evo' if evo else '')+('-red' if reduced else '')
                for k,s in result['shots'].items():(out/f'{name}-{k}.png').write_bytes(base64.b64decode(s))
                s=result['state']
                print(name,s['state'],s['commands'],s['party'],s['pet']['amount'])
    browser.close()
