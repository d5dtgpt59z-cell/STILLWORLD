from playwright.sync_api import sync_playwright
from pathlib import Path
import sys, base64
here=Path.cwd()
game=here.parents[2]/'outputs/STILLWORLD-First-Light'
def prep(browser):
 b=browser.launch()
 pg=b.new_page(viewport={'width':960,'height':540})
 html=(here.parent/'before/index.html').read_text().replace('src="game.js"','src="combat/creature-fx.js"').replace('<head>', '<head><base href="'+game.as_uri()+'/">')
 (here/'test.html').write_text(html)
 pg.on('pageerror',lambda e: print(e))
 pg.goto((here/'test.html').as_uri())
 old=(here.parent/'before/combat/scene.js').read_text()
 if 'baseline' not in sys.argv:old=old.replace("function effects(a,z,t,contact){","const creatures=CreatureFX({c,P,light,slots,anchors,step,ramp,hold,mix,clamp});function effects(a,z,t,contact){if(a.actor===-1){c.save();creatures(a,z,t,eyeX,eyeY);c.restore();return}").replace('scenery(s,t,mine,phase,z);',"scenery(s,t,mine,phase,z);box(0,0,960,390,'#100c304d');")
 pg.evaluate(old+";true")
 pg.evaluate("""async()=>{window.im={};await Promise.all(Object.entries(ArtFiles).map(async([k,u])=>{let i=new Image();i.src=u;await i.decode();im[k]=i}));document.getElementById('loading').remove();window.c=document.querySelector('canvas').getContext('2d');c.imageSmoothingEnabled=false;window.P=BellPaint(c);window.hud=BellHUD(c,im,P);window.st=BellScene(c,im,P)}""")
 return b,pg
with sync_playwright() as pw:
 b,pg=prep(getattr(pw,sys.argv[2] if len(sys.argv)>2 else 'chromium'))
 js="""([key,age])=>{
 const id=({curtain:'parasol',march:'coffin',glare:'ray',refract:'ray'})[key]||'mine';
 let st=BellScene(c,im,P),s=BellBattle('wait',()=>{},id).s,tgt=({shift:-1,refract:-1,shriek:1,glare:1})[key]??0;
 if(['march','curtain','glare','coals','shriek'].includes(key)&&%s!==null)tgt=%s;
 const a=s.action={actor:-1,key,foe:+['shift','shriek'].includes(key),title:BellBattle.rules.moves[key][0],defense:{},target:tgt,age:age,duration:1.28,impact:.6,intent:{...s.intent,key,target:tgt,name:BellBattle.rules.moves[key][0]},hit:age>=.6};
 s.actor=-1;s.ready=[];
 let f={s,mode:'wait',motion:true,time:age+2.34,selected:0,commands:[],foe:null,target:null,note:'',mute:false};st.scene(f);hud.draw(f);return true
 }"""%tuple([sys.argv[3] if len(sys.argv)>3 else 'null']*2)
 for k in ['glare','refract','curtain','march','coals','shift','shriek']:
  for age in (map(int,sys.argv[1].split(',')) if sys.argv[1]!='baseline' else [53]):
   raw=pg.evaluate(js,[k,age/100])
   (here/(k+str(age)+'.png')).write_bytes(pg.locator('canvas').screenshot())
 b.close()
