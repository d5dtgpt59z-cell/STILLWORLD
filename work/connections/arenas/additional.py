from pathlib import Path
from playwright.sync_api import sync_playwright
import base64
w=Path(__file__).resolve().parent
with sync_playwright() as pl:
 b=pl.chromium.launch();p=b.new_page(viewport={'width':960,'height':540})
 p.add_init_script('window.requestAnimationFrame=()=>0')
 p.goto((w/'preview.html').as_uri())
 p.wait_for_function('!!window.sliceReady',polling=80)
 p.evaluate('''()=>{window.demo=name=>{
 const im=window.gallery,c=document.getElementById("view").getContext("2d"),G=TrailGrowth;
 c.imageSmoothingEnabled=false;
 const p=G.restore();G.beginChapter(p);G.recruit(p);
 const page=PartyPage(c,im,()=>{});page.open(false,name);
 if(name==='shop'||name==='gear'){
   if(name==='gear'){p.pack.push(0,5);p.weapon[0]=0;p.armor[0]=1;p.gear[0]=0}
   page.draw(p);page.tick(.4,true);page.draw(p)
 }else if(name==='gearlist'){
   p.bag=[0,1,2,3,4,5];page.open(false,'gear');page.key('KeyS',p);page.key('KeyS',p);page.key('KeyE',p);page.key('KeyS',p);page.key('KeyS',p);page.key('KeyS',p);
   page.draw(p);page.tick(.4,true);page.draw(p)
 }else if(name==='controls'){
   const pause=PauseScreen(c,im);pause.draw({page:'controls',chapter:3,chapterTitle:'The crossing',reduced:true});
 }else if(name==='guide'){
   const guide=FieldGuide(c,im,()=>{});guide.open(['ray','bridge','keeper','stoker'],{id:'ray'}, {}, true);
   guide.draw()
 }else if(name==='dialogue'){
   c.drawImage(im.twilight,0,0,960,540);
   TideUI.banner(c,'Inspect',327,243);
   TideUI.speech(c,im,{pages:[{speaker:'Venn',face:0,line:'I used to race that bell.\\nI liked it better when it stayed put.'}],page:0,time:1,reduced:true,pageTime:0,reveal:100});
 }
 return c.canvas.toDataURL('image/png').split(',')[1]
 }}''')
 for name in ['shop','gear','gearlist','guide','dialogue','controls']:
  try:
   data=p.evaluate('a=>demo(a)',name)
   (w/'menu'/('test-'+name+'.png')).write_bytes(base64.b64decode(data))
  except Exception as e:print(str(e)[:530])
 b.close()
