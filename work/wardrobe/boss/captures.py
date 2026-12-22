from pathlib import Path
import base64, re, sys
from PIL import Image
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
out=root/sys.argv[1]
out.mkdir(exist_ok=True)
main=['bridge','mine','warden','tidebell','chorus','winch','clerk','governor']
side=['ray','escort','trawl','latch','coffin','parasol','echo','watch','grove']
def show(group,rooms):
    board=Image.new('RGB',(960,192*((len(rooms)+1)//2)))
    for i,room in enumerate(rooms):
        pic=Image.open(out/f'{group}-{room}.png').crop((0,0,960,384)).resize((480,192))
        board.paste(pic,(i%2*480,i//2*192))
    board.save(out/f'{group}.png')
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page()
    page.on("pageerror",lambda e:print(e,e.stack))
    page.on('console',lambda m:print(m.text) if m.type=='error' else None)
    def resolve(url):
        file=Path(url[len("http://localhost/"):])
        alt=root/'before'/file.name
        return alt if sys.argv[1]=='base' and file.parent.name=='combat' and alt.exists() else file
    page.route('http://localhost/**',lambda route:route.fulfill(path=resolve(route.request.url)) if not route.request.url.endswith('/') else route.fulfill(content_type='text/html',body='<meta charset=utf-8><canvas id="stage" width="960" height="540"></canvas>'+''.join('<script src="'+s+'"></script>' for s in re.findall(r'<script src="([^"]+)',Path('index.html').read_text()) if s!='game.js')))
    page.goto('http://localhost/')
    page.evaluate("""async ()=>{
      const im={};await Promise.all(Object.entries(ArtFiles).map(async([key,src])=>{
        if(/^(road_|room|district|works|bay|map|sea|.*Field|theater)/.test(key))return;
        const pic=new Image();pic.src=src;await pic.decode();im[key]=pic
      }));
      const stage=document.getElementById('stage'), c=stage.getContext('2d',{alpha:false});
      c.imageSmoothingEnabled=false;
      const paint=BellPaint(c),hud=BellHUD(c,im,paint);
      window.run=(id,motion,full)=>{
        const scene=BellScene(c,im,paint,id),game=BellBattle('wait',(kind,d,s)=>scene.emit(kind,d,s),id),s=game.s;
        let t=0,shots={};
        function tick(){if(s.freeze<=0)scene.update(1/60);game.tick(1/60);t+=1/60}
        function capture(key,foe=0){
          const f={s,time:t,motion,selected:0,target:null,foe,id,mode:s.mode,mute:false,commands:game.list(),note:''};
          c.save();scene.scene(f);hud.draw(f);c.restore();shots[key]=stage.toDataURL().split(',')[1];
        }
        for(let i=0;i<36;i++)tick();
        capture('idle');
        if(full){
          if(s.enemies[1])capture('aux',1);
          capture('command',null);
          s.boss.mark=3;s.boss.phase=2;capture('marked',null);s.boss.phase=1;s.boss.mark=0;
          
          let aux=false;

          for(let n=0;n<6400&&!s.result;n++){
            if(game.canAct()){
              if(s.enemies[1]?.hp&&s.actor===0&&shots.hero&&!aux){game.choose(0,1);aux=true}
              else game.choose(0,s.enemies.findIndex(e=>e.hp));
            }
            tick();const a=s.action;
            // Restore health between attacks so every turn of the enemy pattern is reachable.
            if(!a)s.team.forEach(p=>p.hp=p.max);
            if(!a)continue;
            const key=a.actor===-2?'phase':a.actor===-1?a.foe===0?'enemy':'small':a.actor===0?a.foe===1?'auxhit':'hero':'';
            if(a.actor===-1&&a.foe===0&&a.age-a.impact>-.22&&!shots.windup)capture('windup',null);
            if(!key||shots[key])continue;
            if(a.age-a.impact>=(key==='phase'?-.12:.01))capture(key,null)
          }
        }
        return shots;
      }
    }""")
    for motion in [True,False]:
        keys={}
        for room in main+side:
            shots=page.evaluate('args=>run(...args)',[room,motion,room in main and 'full' in sys.argv])
            for key,img in shots.items():
                if not motion:key+='-reduced'
                (out/f'{key}-{room}.png').write_bytes(base64.b64decode(img))
                if room in main:keys.setdefault(key,[]).append(room)
        for key,rooms in keys.items():show(key,rooms)
    browser.close()
