from pathlib import Path
f=Path('index.html')
f.write_text(f.read_text().replace('<script src="world/stag.js"></script>', '<script src="world/landship.js"></script>\n<script src="world/cabin.js"></script>\n<script src="world/deck.js"></script>'))
f=Path('world/view.js')
s=f.read_text().replace('BriarStag','Landship').replace('Briar stag','Landship').replace('stag','mount')
s=s.replace('q.mounte','q.stage').replace("p.mode==='boat'?202:165","p.mode==='boat'?202:p.mode==='mount'?130:165")
f.write_text(s)
f=Path('world/travel.js')
s=f.read_text().replace("'stag'","'mount'").replace('stag:64','mount:64')
s=s.replace("let town=null,local=null","let cabin=null,fromRoad=false,town=null,local=null")
s=s.replace("if(!valid&&nearest(4)&&pass(h.x,h.y+8))", """if(!valid&&nearest(4)?.id==='rill')moveTo(227,397);
 else if(!valid&&nearest(4)&&pass(h.x,h.y+8))""")
s=s.replace("const q=nearest(37,true),xy=q?[q.x,q.y]:land(true,17);","const q=nearest(37,true),xy=q?.id==='rill'?[227,397]:q?[q.x,q.y]:land(true,17);")
s=s.replace("h.heading=q?.dock?","h.heading=q?.id==='rill'?PI:q?.dock?")
a=s.index('   h.helpText=');b=s.index('\n }',a)
s=s[:a]+"""   h.helpText=(pilot?'W S   Thrust    A D   Turn':h.mode==='mount'?'V   Park    Z   Cabin':'WASD   Move    V   Landship')+
     (boat&&!flying()?'    B   '+(afloat()?'Moor':'Boat'):'')+(flight?'    I   '+(flying()?'Land':'Fly'):'')+'    Y   Map    Tab   Return'"""+s[b:]
s=s.replace(' function key(k){',""" function board(savedDeck,road=false){
   rest();fromRoad=road;h.mode='mount';sync();
   const leave=()=>{
     cabin=null;rest();api.fx('door');
     if(fromRoad)return returnHome();
     h.help=4;sync();commit()
   };
   cabin=PostDeck(api,context,leave,()=>{rest();h.atlas=true},savedDeck);
   if(!savedDeck){api.fx('door');commit()}
 }
 function key(k){
   if(cabin&&!h.atlas){
     if(k==='KeyZ'||k==='KeyX'||k==='Tab'){
       cabin=null;rest();api.fx('door');
       if(fromRoad)return returnHome();
       h.help=4;sync();commit();return
     }
     if(k==='KeyY'){rest();h.atlas=true}
     else if(api.ok(k))cabin.use();
     return
   }""")
s=s.replace("if(k==='KeyX')return returnHome();","if(k==='KeyX')return returnHome();\n   if(k==='KeyZ'&&h.mode==='mount')return board();")
s=s.replace('if(h.atlas)return;\n   h.time','if(h.atlas)return;\n   if(cabin)return cabin.tick(dt);\n   h.time')
s=s.replace('return {x:h.x,y:h.y,mode:h.mode','return {deck:cabin?.info(),fromRoad,x:h.x,y:h.y,mode:h.mode')
s=s.replace(' if(valid&&saved.local',""" if(valid&&saved.deck&&h.mode==='mount')board(saved.deck,!!saved.fromRoad&&['coast','east','north'].includes(context.stage));
 if(valid&&saved.local&&!cabin""")
s=s.replace('return {tick,key,bookmark,draw(hidden){if(town)',"""return {tick,key,board,bookmark,draw(hidden){if(cabin&&!h.atlas)cabin.draw(hidden);else if(town)""")
s=s.replace("status:()=>({...h,local})","status:()=>({...h,local,cabin:!!cabin,deck:cabin?.info()})").replace("pause(open){rest();town", "pause(open){rest();cabin?.stop();town").replace("interior:()=>town","interior:()=>!!cabin||town").replace("goal:()=>town?.goal()", "goal:()=>cabin?.goal()||town?.goal()").replace("place:()=>town?.place()", "place:()=>cabin?'Landship':town?.place()")
s=s.replace('   const leave=()=>{','   const leave=leaveCabin;\n   function unusedLeave(){')
a=s.index('   function unusedLeave()');b=s.index('   cabin=PostDeck',a)
s=s[:a]+s[b:]
s=s.replace(' function key(k){\n   if(cabin&&!h.atlas){\n     if(k===\'KeyZ\'||k===\'KeyX\'||k===\'Tab\'){\n       cabin=null;rest();api.fx(\'door\');\n       if(fromRoad)return returnHome();\n       h.help=4;sync();commit();return\n     }',""" function leaveCabin(){
   cabin=null;rest();api.fx('door');
   if(fromRoad)return returnHome();
   h.help=4;sync();commit()
 }
 function key(k){
   if(cabin&&!h.atlas){
     if(k==='KeyZ'||k==='KeyX'||k==='Tab')return leaveCabin();""")
f.write_text(s)
f=Path('game.js')
s=f.read_text().replace("const api={c,im,keys,roam,", """const api={c,im,keys,roam,
  workbench(){
    if(!canTrain())return localLine('Workbench','A torn strap, a bent needle. We’ll need a courier’s kit to put these to use.');
    teamBook.open(false,'gear',voyage()>=8?TrailGrowth.active(growth)[0]:0);pause(true,3)
  },""")
s=s.replace("if(!travel&&k==='Tab'&&outdoors()){setOut();return}", """if(!travel&&outdoors()&&(k==='Tab'||k==='KeyZ'&&isRoad(stage)&&scene.state().mounted)){
     const aboard=isRoad(stage)&&scene.state().mounted;
     setOut();
     if(aboard){if(k==='KeyZ')travel.board(null,true);else travel.key('KeyV')}
     return
   }""")
s=s.replace("if(!travel&&!paused&&compass&&outdoors()&&isRoad(stage))","if(!travel&&!paused&&compass&&isRoad(stage)&&outdoors())")
f.write_text(s)
f=Path('journey.js')
s=f.read_text().replace('const stag=BriarStag','const ship=Landship').replace('z,z);stag(','z,z);ship(').replace("'WASD   Move     E   Inspect     V   Ride     Tab   World     Y   Map'", "mounted?'V   Park     Z   Cabin     Tab   World':'WASD   Move     E   Inspect     V   Landship     Tab   World'").replace('if(startAlpha>0&&hy<462)', 'if((startAlpha>0||mounted&&hero.idle>.6)&&hy<462)').replace('c.globalAlpha=startAlpha;', 'c.globalAlpha=mounted?1:startAlpha;').replace('hy-round(z*92)-39','hy-round(z*(mounted?139:92))-39')
f.write_text(s)
f=Path('pause.js')
s=f.read_text().replace("['V B I','Ride / boat / airship']","['V / Z','Landship / cabin'],['B / I','Boat / airship']").replace('rows.length>10?24:31','rows.length>10?22:31')
f.write_text(s)
