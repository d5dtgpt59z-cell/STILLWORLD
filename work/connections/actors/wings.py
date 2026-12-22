from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch()
 page=b.new_page(viewport={"width":1000,"height":605})
 page.set_content('<body style="margin:0;background:#435c64"><canvas width="1000" height="605"></canvas></body>')
 page.add_script_tag(path=str(Path(__file__).parent/'before-wings.js'))
 page.evaluate('window.oldShip=Landship')
 for file in ['landship','skiff']:page.add_script_tag(path=str(Path('world')/(file+'.js')))
 print(page.evaluate("""()=>{
   const c=document.querySelector('canvas').getContext('2d'),mount=Landship(c,{}),ship=SurveySkiff(c,{});
   for(let i=0;i<3;i++)for(let k=0;k<4;k++){
     const x=125+250*k,y=183+200*i,dir=['S','E','W','N'][k];
     if(i===2){c.save();c.translate(x,y-80);ship(0,0,1,0,0);c.scale(.71,.71);mount(0,70,1,'N',0,'venn',true,true);c.restore()}
     else mount(x,y,1,dir,0,'venn',false,i===1)
   }
   function pixels(fn,winged,air){
      const tmp=document.createElement('canvas');tmp.width=256;tmp.height=190;
      const a=fn(tmp.getContext('2d'),{});const imgs=[];
      for(const d of ['W','S','N','E'])for(let i=0;i<8;i++){a(128,175,.1*i,d,.7,'venn',air,winged);imgs.push(tmp.toDataURL())}
      return imgs.join('')
   }
   return [pixels(oldShip,false,false)===pixels(Landship,false,false),pixels(oldShip,false,true)===pixels(Landship,true,true)]
 }"""))
 page.screenshot(path=str(Path(__file__).parent/'qa/wings.jpg'),quality=96)
 b.close()
