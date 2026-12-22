from pathlib import Path
import re,base64
from playwright.sync_api import sync_playwright
ROOT=Path.cwd()
OUT=Path(__file__).parent
def serve(route):
 path=route.request.url.removeprefix("http://localhost/")
 if path:
  asset=(ROOT/path).resolve();assert ROOT in asset.parents
  return route.fulfill(path=asset)
 scripts = re.findall(r'<script src="([^"]+)', (ROOT/'index.html').read_text())
 shell='<meta charset=utf-8><canvas id="stage" width="960" height="540"></canvas>'
 for name in scripts:
  if name.startswith('combat/') or name in ('type.js','assets.js','encounter.js','actors.js','pause/lettering.js'):
   shell+=f'<script src="{name}"></script>'
 route.fulfill(content_type='text/html',body=shell)
with sync_playwright() as pw:
 b=pw.chromium.launch()
 page=b.new_page()
 errors=[]
 page.on("pageerror",lambda e:errors.append(str(e)))
 page.route('http://localhost/**',serve)
 page.goto('http://localhost/')
 page.evaluate("""async ()=>{
  await PauseLettering.loaded;
  const im={};window.im=im;
  await Promise.all(Object.entries(ArtFiles).map(async([key,src])=>{
    if(!/^(venn|sable|pip|morrow|orrik|vesper|noll|hush|pause|poster)/.test(key))return;
    const pic=new Image();pic.src=src;await pic.decode();im[key]=pic
  }));
  const stage=document.getElementById('stage'),c=stage.getContext('2d',{alpha:false});c.imageSmoothingEnabled=false;
  const hud=BellHUD(c,im,BellPaint(c)),G=TrailGrowth,B=BellBattle;
  const phases=B.rules.quests;
  window.test=(data)=>{
    if(data==='portraits'){
      for(let i=0;i<8;i++){
         const name=B.rules.party[i][0],image=im[[0,2].includes(i)?'pause'+name:'poster'+name];
         c.drawImage(image,image.width-image.height,0,image.height,image.height,i%4*240,Math.floor(i/4)*240,240,240)
      }
      return stage.toDataURL().split(',')[1]
    }
    let [id,i,kind,t,practice,reduced]=data;
    const bonuses=[{hero:i},{hero:i===0?1:0},{hero:2}];
    const {s}=B('wait',()=>{},id,bonuses);
    s.result='win';s.ending=t||1.48;s.finisher=0;s.commands=28;s.best=246;s.relays=3;
    const p=G.restore();let reward;
    if(kind==='quest'){
      G.beginChapter(p);G.recruit(p);
      for(let n=3;n<=phases[id].chapter;n++){
        G.beginVoyage(p,n);if(n<7)G.join(p,n+1);
        for(const h of ({9:[1],10:[3],11:[4,5],12:[6],13:[7]}[n]||[]))G.recover(p,h);
      }
      G.embark(p,i);p.quests[i].step=1;reward=G.award(p,id);
    }else if(kind==='early')reward=G.award(p,id);
    else if(kind==='normal')reward={item:12,name:G.items[12][0],old:1299,total:1373,xp:74,coins:120,level:G.level(1373),up:G.level(1299)!==G.level(1373)};
    else if(kind==='up')reward={item:10,name:G.items[10][0],old:113,total:256,xp:143,coins:160,level:G.level(256),up:true};
    else if(kind==='max')reward={item:27,name:G.items[27][0],old:18010,total:18310,xp:300,coins:200,level:50,up:false};
    else if(kind==='solo')reward={old:30,total:50,xp:20,coins:0,level:2,up:false};
    else if(kind==='loss')s.result='loss';
    s.reward=reward;c.fillStyle='#000';c.fillRect(0,0,960,540);
    hud.draw({s,time:s.ending,motion:!reduced,practice});
    return stage.toDataURL().split(',')[1]
  }
 }""")
 def save(name,data):
  (OUT/(name+'.png')).write_bytes(base64.b64decode(page.evaluate('args=>test(args)',data)))
 save('portraits','portraits')
 if not (OUT/'ready').exists():quit()
 for i in range(8):
  save('quest'+str(i),['vow'+str(i),i,'quest'])
  save('hero'+str(i),['coffin',i,'up'])
 for i,a in enumerate([['bridge',0,'early'],['mine',1,'early',1.18,True],['ray',6,'normal'],['coffin',2,'solo'],['archive',7,'max'],['parasol',3,'none'],['ray',2,'none',1.5,True],['bridge',0,'loss'],['bridge',1,'up',.86],['ray',3,'normal',1.1,False,True]]):
  save('result'+str(i),a)
 assert not errors,errors
 b.close()
