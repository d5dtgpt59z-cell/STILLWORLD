from playwright.sync_api import sync_playwright
from pathlib import Path
import json
w=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page()
 for file in ['landmarks','relief','survey','land']:p.add_script_tag(path=str(w/f'staging/STILLWORLD-Compact/world/{file}.js'))
 checks=p.evaluate("""()=>{
 const result=[];
 for(const late of [false,true]){
  const world=TideWorld.make({},late);
  for(const [chapter,site,rooms] of [
   [3,'rill','salt path3 works3'],[5,'quay','dock path5 wreck'],[6,'city','walk path6 hall'],[7,'spindle','bridge path7 engine'],
   [8,'lane','cutting path8 platform'],[9,'pilgrim','pilgrim path9 saltmead'],[10,'wood','lanterns path10 crossing'],[11,'bay','beacon path11 pressure'],
   [12,'line','coach path12 siding'],[13,'city','canal path13 scales'],[14,'ferry','lock path14'],[14,'archive','threshold'],[15,'ferry','bellwalk path15'],[15,'archive','measure'],[16,'lane','laneDawn path16 hill']
  ]){
    if((chapter>=8)!==late)continue;
    const pt=world.pts.find(v=>v.id===site);
    for(const room of rooms.split(' ')){
      let [x,y]=TideWorld.locate('test',chapter,room,{});
      if(!pt||pt.x!==x||pt.y!==y||!world.ground[world.index(x,y)])throw Error([chapter,site,room,x,y]);
      result.push({chapter,site,room,x,y})
    }
  }
 }return result}""")
 (w/'qa/bearings.json').write_text(json.dumps(checks,indent=2))
 print('Checked',len(checks),'room positions')
 b.close()
