from pathlib import Path
from playwright.sync_api import sync_playwright
import re,sys
d=Path('../../work/ii').resolve()/'battles'
d.mkdir(exist_ok=True)
with sync_playwright() as p:
 b=getattr(p,sys.argv[1] if len(sys.argv)>1 else 'chromium').launch()
 q=b.new_page(viewport={'width':960,'height':540})
 q.on('pageerror',lambda exc:print(exc))
 q.goto(Path('assets/groveArena.png').resolve().as_uri())
 q.evaluate("""()=>{document.body.innerHTML='<canvas width="960" height="540"></canvas>';document.body.style='margin:0;display:block;background:#070612;'}""")
 for script in re.findall(r'<script src="(.*?)"></script>',Path('index.html').read_text()):
  if script not in ['type.js','encounter.js'] and not script.startswith('combat/'): continue
  q.add_script_tag(path=script)
 q.evaluate("""async()=>{window.c=document.querySelector('canvas').getContext('2d');c.imageSmoothingEnabled=false;
 const files=['meadow','groveArena', 'parasol','coffin','warden',...['venn','sable','pip','morrow'].flatMap(k=>[k,k+'Motion',k+'0',k+'1',k+'2',k+'3'])];
 window.im={};await Promise.all(files.map(async k=>{let a=im[k]=new Image();a.src=k+'.png';await a.decode()}));
 window.traces=[];window.G=TrailGrowth;window.P=BellPaint(c);
 window.start=(room='grove',order=[3,1,2],reduced=false,level=1)=>{
 window.g=G.restore();G.beginChapter(g);G.recruit(g);g.lineup=order;
 G.buy(g,6);G.buy(g,0,3);G.train(g,3,1);
 for(const id of ['mine','bridge','ray','parasol','coffin'].slice(0,level-1))G.award(g,id);
 window.api={c,im,sound:{reset(){},cue(){},event(a,d){traces.push([a,d])}},keys:new Set(),mode:'wait',mute:false,reduced,
 bonuses:()=>G.bonuses(g),reward:id=>G.award(g,id),done:()=>{}};
 window.fight=SliceEncounter(api,room,false);
 }
 window.snap=()=>{fight.draw();return fight.state()};
 window.step=(cmd='',ticks=1)=>{
   if(cmd)fight.key(cmd==='e'?'KeyE':cmd==='a'?'KeyA':cmd==='d'?'KeyD':'Digit'+cmd);
   for(let i=0;i<ticks;i++)fight.tick(1/60);
   return snap()
 };
 window.guide=new FieldGuide(c,im,()=>{});
 window.demo=(move=0)=>{
   guide.open(['warden'],null,{},false);
   for(let i=0;i<move;i++)guide.key('KeyS');
   guide.tick(1,false);guide.draw();
 }
 }""")
 def shot(name,s='snap()'):
  x=q.evaluate('()=>{return '+s+'}')
  q.screenshot(path=d/(name+'.png'))
  return x
 q.evaluate('start()')
 shot('grove')
 shot('split',"step('e',24)")
 shot('double',"step('',48)")
 q.evaluate('start("warden",[3,1,0])')
 shot('warden')
 shot('link',"step('5',32)")
 for i in range(3):
  shot('guide'+str(i),'demo('+str(i)+')')
 for i,(room,order,reduced) in enumerate([('grove',[0,3,1],False),('warden',[3,1,0],False),('warden',[1,2,3],True),('warden',[2,0,3],False),('warden',[0,1,2],False)]):
  q.evaluate('start("'+room+'",'+str(order)+','+str(reduced).lower()+',4)')
  saved=set()
  for j in range(150):
   x=q.evaluate("""()=>{for(let i=0;i<350;i++){
      const s=fight.state();let cmd='';
      if(['win','loss'].includes(s.state)){for(let j=0;j<95;j++)fight.tick(1/60);return snap()}
      if(s.state==='command'||s.state==='target')cmd='e';
      step(cmd,6);
      const a=fight.state();if(a.action&&a.actionTime>.5&&a.actionTime<.65)return a
     }return snap()}""")
   if x['action'] not in saved:
    shot(f"sample-{i}-{x['action'] or x['state']}")
    saved.add(x['action'])
   if x['state'] in ['win','loss']:
    print(room,order,x['state'],x['commands'],saved)
    break
  else: raise RuntimeError('Stall in '+room)
 b.close()
