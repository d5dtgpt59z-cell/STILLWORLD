from pathlib import Path
from playwright.sync_api import sync_playwright
import json
w=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch();p=b.new_page(viewport={'width':960,'height':540})
 p.add_init_script('window.requestAnimationFrame=()=>0')
 p.goto((w/'preview.html').as_uri())
 p.wait_for_function('!!window.sliceReady',polling=80)
 r=p.evaluate('''()=>{
 const im=window.gallery,canvas=document.createElement("canvas");canvas.width=960;canvas.height=540;
 const c=canvas.getContext('2d',{willReadFrequently:true}),paint=BellPaint(c),hud=BellHUD(c,im,paint),mode='wait';c.imageSmoothingEnabled=false;
 const reports=[],issues=[];
 function test(id,chapter,trip=false,trial=false){
  try{
   const profile=BellScene.location(id,'',chapter,trip,false);
   const view=BellScene(c,im,paint,id,'',chapter,3,profile);
   const g=BellBattle(mode,(kind,d,s)=>view.emit(kind,d,s),id,trial?Object.assign([],{roam:{trial,roam:true,kind:id,chapter:14,level:24,target:25,fieldSize:3}}):undefined);
   const s=g.s,st=JSON.stringify(g.s);let prev=null;
   for(const [t,motion] of [[0,true],[1,true],[1,false],[2,false]]){
    const f={s,id,time:t,selected:0,foe:null,target:null,mode,mute:false,motion,commands:g.list(s.actor,0),note:''};
    view.scene(f);
    if(JSON.stringify(g.s)!==st)throw Error('changed resolver');
    const pix=c.getImageData(0,384,960,156).data;
    for(let i=0;i<pix.length;i+=4){
      if(pix[i]!==10||pix[i+1]!==10||pix[i+2]!==27)throw Error('HUD overdraw')
    }
    if(!motion){
      const pic=c.getImageData(0,0,960,384).data;
      if(prev&&prev.some((a,j)=>a!==pic[j]))throw Error('reduce motion changed');
      prev=pic
    }
    hud.draw(f)
   }
   reports.push([id,profile.place,profile.plate])
  } catch(e){issues.push([id,e.message])}
 }
 for(const id of Object.keys(BellBattle.rules.rooms))test(id,BellBattle.rules.patrols[id]?.chapter||BellBattle.rules.quests[id]?.chapter||0);
 for(const broken of [false,true]){
   const map=TideWorld.make(im,broken);
   for(const [mode,x,y] of [['boat',262,411],['foot',118,334],['foot',738,50],['foot',87,111]])test('ray',broken?10:3,{mode,x,y,map,heading:4});
 }
 for(const [trial,id] of [['tidePet','well'],['crownDeep','pit'],['starIron','vault'],['emberPet','nest']])test('ray',14,{below:{id}},trial);
 return {reports,issues};
}''')
 (w/'all.json').write_text(json.dumps(r,indent=2));print(len(r['reports']),r['issues']);b.close()
