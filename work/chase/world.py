from pathlib import Path
def patch(f,*pairs):
 p=Path(f);s=p.read_text()
 for a,b in pairs:
  assert a in s,(f,a)
  s=s.replace(a,b,1)
 p.write_text(s)
patch('game.js',('return {x,y,chapter,stage,book:','return {x,y,chapter,stage,patrols:wild?RoadRoster(stage,seed):[],book:'),('stage,travel:travel?.bookmark()', 'stage,localRoad:isRoad(stage)&&!travel,travel:travel?.bookmark()'),('if(resume?.travel&&!dialogue&&!film)setOut(resume.travel);',"""if(resume?.travel&&!dialogue&&!film)setOut(resume.travel);
 else if(isRoad(stage)&&!resume?.localRoad)setOut();"""),('monsters:wild?.all()||[]','monsters:travel?.status().patrols||wild?.all()||[]'))
patch('world/travel.js',(' function onward(q){',""" // Both views share the same Chapter I encounter receipts. The survey
 // uses five pursuit units per world unit and its own shoreline collision.
 const camps={east:[[130,198],[155,228],[224,269]],north:[[272,204],[177,179]]};
 const pack=FieldPursuit((x,y)=>pass(x/5,y/5),97);
 const patrols=(context.patrols||[]).map((q,i)=>{
   const [x,y]=camps[context.stage][i];
   return {...q,x:x*5,y:y*5,range:102}
 });
 function refresh(){
   h.patrols=patrols.filter(q=>!api.flag(q.slot)).map(q=>{
     const at=pack.position(q),x=at.x/5,y=at.y/5;
     return {...q,x,y,alert:distance(x,y)<21&&!here()}
   })
 }
 function encounter(q){
   rest();until=Math.max(until,80);
   api.fight(q,()=>{pack.retreat();refresh();commit()})
 }
 function onward(q){"""),("   if(!q)return say(h.helpText);","""   const enemy=h.patrols.find(m=>m.alert);
   if(!q&&enemy)return encounter(enemy);
   if(!q)return say(h.helpText);"""),("   if(d>.01&&until<=0&&!flying()&&!here()){","""   if(patrols.length){
     const hit=pack.step(dt,{x:5*h.x,y:5*h.y},patrols.filter(q=>!api.flag(q.slot)),!!here()||flying()||afloat());
     refresh();
     if(hit)return encounter(hit)
   }
   if(d>.01&&until<=0&&!flying()&&!here()&&!h.patrols.some(q=>q.alert)){"""),(' sync();\n if(valid&&saved.deck',' sync();refresh();\n if(valid&&saved.deck'),("return {tick,key,board,bookmark,draw(hidden)","return {tick,key,board,bookmark,study:()=>({id:h.patrols.find(q=>q.alert)?.kind}),draw(hidden)"),("+'    Y   Map    Tab   Return'","+'    Y   Map    Tab   '+(camps[context.stage]||context.stage==='coast'?'Local road':'Return')"))
patch('world/view.js',('   if(air||sea){\n     const x=480',"""   if(ground)for(const q of p.patrols||[]){
     const pt=project(q.x,q.y);if(!pt)continue;
     const [x,y,l]=pt,w=2*R(10/l),fly=q.kind==='ray';
     const frame=q.alert?2:floor(t*2+q.offset)%2;
     c.save();c.translate(x,y);
     c.fillStyle='#130f2977';c.beginPath();c.ellipse(0,0,w*.26,6,0,0,Math.PI*2);c.fill();
     if(x<480)c.scale(-1,1);
     c.drawImage(im[q.kind+'Field'],128*frame,0,128,128,-w/2,-R(w*(fly?1.08:.94)),w,w);
     c.restore();
     if(q.alert){
       const top=y-w-12;
       diamond(c,x,top,12,'#ffca76');diamond(c,x,top,10,'#9e2226');
       TideUI.words(c,x,top-7,'!','#fff6d7',1,.5)
     }
   }
   if(air||sea){
     const x=480"""))
patch('tests/run.py',('        self.enter(name)\n        self.dialogue()\n        seq =',"""        self.enter(name)
        self.check(self.s.get('travel',{}).get('mode')=='foot','Expected tileset travel')
        self.tap('Tab')
        self.dialogue()
        seq ="""))
patch('tests/pursuit.py',("self.enter(name)\n        self.dialogue()","self.enter(name)\n        self.tap('Tab')\n        self.dialogue()"))
patch('tests/landship.py',("self.enter('coast')\n        self.dialogue()","self.enter('coast')\n        self.expect_default_world()\n        self.tap('Tab')\n        self.dialogue()"),('    def west(self):',"""    def expect_default_world(self):
        self.check(self.travel.get('mode')=='foot','Missing default tileset world')
        self.record('default-world')

    def west(self):"""))
