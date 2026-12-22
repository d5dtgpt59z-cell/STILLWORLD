// Chapter scenes use the same surface, dialogue renderer and input clock.
window.OpeningView=function(c,im){
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=432;
 const b=canvas.getContext('2d');b.imageSmoothingEnabled=false;
 const assets=Object.fromEntries(Object.keys(im).filter(x=>x.startsWith('road_')).map(x=>[x.slice(5),im[x]]));
 const art=RoadArt(b,assets),ui=RoadInterface(b,art);
 function draw(state,age,t,motion,bare=false,detail=null){
   const page=detail||RoadStory.pages[state.id],f={page,state,w:768,h:432,age,t,clock:t,motion};
   art.scene(f);
   if(page.kind==='map')art.map(f);
   if(page.kind==='ink'||page.inspect!==undefined)art.detail(f);
   if(!bare)ui(f);
   c.save();c.imageSmoothingEnabled=true;c.drawImage(canvas,0,0,960,540);c.restore()
 }
 return {draw}
};
window.SliceRidge=function(api,saved){
 let s=RoadStory.start(),age=0,t=0;
 const valid=q=>q&&Object.hasOwn(RoadStory.pages,q.id)&&q.id!=='leave'&&[0,1,2].includes(q.landmark);
 if(valid(saved)){
   const old=q=>({id:q.id,visited:q.visited|0,landmark:q.landmark});
   s={...old(saved),history:Array.isArray(saved.history)?saved.history.filter(valid).slice(-48).map(old):[]};
   age=2.5;t=3.1
 }
 function key(k){
   const map=s.id==='map';
   if(map&&api.direction(k))s=RoadStory.step(s,'select',s.landmark+api.direction(k));
   else if(api.ok(k)||k==='KeyX'){
     if(api.ok(k)&&['ink','listen'].includes(s.id)&&age<1.8&&!api.reduced){age=2.4;return}
     if(k!=='KeyX'&&['knock','again'].includes(s.id))api.fx('detent');
     s=RoadStory.step(s,k==='KeyX'?'back':'advance');
     if(s.id==='leave'){api.done();return}
     age=0;api.checkpoint();const p=RoadStory.pages[s.id];
     api.music.cue(p.cue||(k==='KeyX'?'return':'page'));
     api.live(p.line||p.description||'')
   }
 }
 function tick(dt){
   age+=dt;
   if(!api.reduced&&!['gone','impossible','last','name'].includes(s.id))
     t+=dt*(['listen','ink'].includes(s.id)?Math.max(0,1-age*1.5):1);
 }
 return {tick,key,bookmark:()=>s.id==='leave'?undefined:s,afterFilm(){
   while(s.id!=='stranger')s=RoadStory.step(s,'advance');
   age=0;t=3.1;api.checkpoint();api.music.cue('return');api.live(RoadStory.pages[s.id].line)
 },draw(){
   if(s.id!=='leave')api.road.draw(s,age,t,!api.reduced);
   if(s.id==='ridge'){TideUI.panel(api.c,694,18,241,38,false);TideUI.words(api.c,814,30,'E   Continue   ·   H   Pause','#ffe0a2',1,.5)}
 },state:()=>({mode:'ridge',id:s.id,landmark:s.landmark,line:RoadStory.pages[s.id]?.line,age}),
 goal:()=>s.id==='map'?'Use A and D to find Venn’s home. Press E to inspect.':'Press E to continue. X goes back one line.'}
};
window.SliceSettlement=function(api,stage,spawn){
 const bay=stage!=='works',post=stage==='post',f=api.flag;
 const doors=CoastDoors(api,bay,spawn?.inside);
 const labels={lighthouse:'Climb the lighthouse',pip:'Talk to Pip',bells:'Check the bells',blue:'Look at the blue door',chandlery:'Enter Nell’s shop',boats:'Search the mail skiff',ferry:'Read the pilot’s log',exit:'Take the south road',mill:'Inspect the mill',wheel:'Trace the chain',lift:'Enter Copperworks',cart:'Read the brass tag',forge:'Check the forge',supper:'Look at the table',house:'Enter the kitchen'};
 const tasks={
  pip:'Did Dad escape? Ask the courier by the lighthouse.',ferry:'Check the passenger list on the eastern pier.',boats:'The mail skiff may have a message from Dad.',
  lighthouse:'Climb the striped lighthouse to the west.',exit:'Take the south stairs to the post road.',
  supper:'Check the table on the left.',cart:'Read the tag on the coal cart.',forge:'Inspect the forge east of the cart.',
  wheel:'Trace the chain to the wheel beside the mill.',mill:'Climb the short steps to the mill.',lift:'Follow the rails into the tunnel.'
 };
 function next(){
   if(post)return f('joined')?'exit':'pip';
   if(bay)return ['pip','ferry','boats'].find(x=>!f(x))||'lighthouse';
   return ['supper','cart','forge','wheel'].find(x=>!f(x))||(f('brake')?'lift':'mill')
 }
 const goal=()=>post&&!f('joined')?'Give Pip the time of the last bell.':tasks[next()];
 const finishStation=()=>{
    if(next()==='mill')api.challenge('signal',()=>api.say('millReady',()=>api.mark('brake')));
    else api.tip(goal())
 };
 function use(id){
   if(id==='chandlery'||id==='house'){
     doors.enter()
   }else if(id==='exit'){
     if(!f('joined'))api.say('earlyExit',()=>api.tip(goal()));
     else api.say('depart',api.done);
   }else if(id==='lighthouse'){
     if(!bay||post){api.tip('The keeper’s clock reads 5:53.');return}
     if(next()!=='lighthouse'){api.say('towerEarly',()=>api.tip(goal()));return}
     api.done()
   }else if(id==='pip'&&post){
     api.say('returnPip',()=>api.choose('The letter to the bell tower',['Let Pip deliver it','Take it back'],i=>{
       api.say([i?'takeLetter':'keepLetter','joined'],()=>{
          api.mark('joined',{taken:!!i});api.live('Pip joins the party.')
       })
     }))
   }else if(id==='lift'){
     if(f('brake'))api.done();
     else api.tip('The brake is down. '+goal())
   }else if(id==='mill'&&f('brake'))api.tip(goal());
   else if(id==='mill'&&f('mill')&&next()==='mill')finishStation();
   else{
     let text=id;
     if(f(id)&&ChapterLines[id+'Again'])text=id+'Again';
     if(['pip','boats','ferry'].includes(id)&&f('briefed')){api.tip(goal());return}
     if(id==='pip'&&!f('pip'))text='pip';
     api.say(text,()=>{
        api.mark(id);
        if(bay&&!post&&next()==='lighthouse'&&!f('briefed')){
           // Let Pip speak only when the group is back at the shed.
           if(id==='pip')brief();
           else api.live('Pip will know what this ticket opens.')
        }else if(id==='mill')finishStation();
        else api.tip(goal())
     })
   }
 }
 function brief(){api.say('readyTower',()=>{api.mark('briefed');api.live(goal())})}
 const needsBrief=()=>bay&&!post&&next()==='lighthouse'&&!f('briefed');
 const town=SliceTown(Object.assign(Object.create(api),{
   use(p){
     if(needsBrief()&&p==='lighthouse')return api.localLine('Venn','Pip can read the stamp on this ticket. He’s at the sorting shed.');
     if(needsBrief()&&p==='pip'){
       brief();return
     }
     use(p)
   },
   target:()=>needsBrief()?['pip']:[next()],
   label:id=>id==='pip'&&!f('pip')?'Meet the courier':id==='mill'&&next()==='mill'?'Call the stations':id==='pip'&&needsBrief()?'Show Pip the ticket':id==='lighthouse'&&post?'Check the clock':labels[id]
 }),bay?'bay':'works',spawn??(post?'lighthouse':undefined));
 const chart=()=>({plan:{art:bay?'bay':'works',name:bay?'Lantern Bay':'Cinderwick'},hero:town.state(),
    points:town.points.map(q=>({...q,label:labels[q.id],used:!!f(q.id)})),focus:needsBrief()?'pip':next()});
 return doors.wrap({...town,chart,goal:()=>needsBrief()?'Show the ticket to Pip at the sorting shed.':goal(),state:()=>({...town.state(),mode:'town',target:needsBrief()?'pip':next()})})
};
// The far arch and the lower lift are shared story stops on either route.
window.SliceStory=function(api,stage){
 const {c,im}=api,box=TideUI.box,wire=stage==='wire';
 let t=0,phase='conversation',count=0,age=0,lit=false;
 function begin(){
   if(!wire){
     api.say([api.flag('bridgeWon')?'crossWin':'crossQuiet','register'],()=>{
       api.challenge('sort',()=>{api.mark('pouch');api.say(['inBox','letter'],api.done)})
     })
   }else{
     api.say([api.flag('mineWon')?'mineWin':'mineQuiet','wire'],()=>{phase='knock';age=0})
   }
 }
 function key(code){
   if(phase!=='knock'||!api.ok(code))return;
   count++;age=0;
   if(count===2){
     phase='waiting';
     if(api.playFilm('wire',skipped=>{
       phase='conversation';age=3;lit=true;
       const close=[api.flag('taken')?'lastTake':'lastSend','last'];
       api.say(skipped?['reply','light',...close]:close,api.done)
     }))return
   }
   api.fx('detent')
 }
 function tick(dt){
   t+=dt;age+=dt;
   if(phase==='waiting'&&age>=1.85){
     api.fx('ring');phase='answer';age=0
   }
   if(phase==='answer'&&age>=1.05){
     phase='conversation';api.say('reply',()=>{
       lit=true;age=0;phase='window'
     })
   }
   if(phase==='window'&&age>=2.45){
     phase='conversation';
     api.say(['light',api.flag('taken')?'lastTake':'lastSend','last'],api.done)
   }
 }
 function draw(hide=false){
   if(lit){api.road.draw({id:'ink'},age,t,!api.reduced,true,{kind:'ink',signed:true,mill:api.finalMap(),map:im.district});return}
   c.save();
   const n=api.reduced?0:Math.min(1,t/5),z=1.04+.04*n;
   c.translate(480,260);c.scale(z,z);c.imageSmoothingEnabled=true;
   c.drawImage(wire?im.mine:im.bridge,-480,-260,960,540);c.restore();
   const x=469;
   TideActors.draw(c,im,{who:'venn',x,y:wire?282:314,dir:'N',time:t,idle:t,action:count&&age<.5?age*2:0,reduced:api.reduced});
   const g=c.createLinearGradient(0,0,0,540);g.addColorStop(0,'#050613b8');g.addColorStop(.33,'#080b1700');g.addColorStop(1,'#090619bb');box(c,0,0,960,540,g);
   if(!hide)TideUI.words(c,480,38,wire?'THE COPPER LINE':'THE EAST ARCH','#ffde9b',3,.5);
   if(['knock','waiting','answer'].includes(phase)){
     const response=phase==='answer';
     const glow=(response||count>0)?Math.max(0,1-age*1.48):0;
     if(glow&&!api.reduced){
       c.save();c.globalAlpha=glow;c.strokeStyle=response?'#8cfff4':'#ffde91';c.lineWidth=3;
       c.beginPath();c.ellipse(471,286,20+age*174,7+age*54,0,0,Math.PI*2);c.stroke();c.restore()
     }
     TideUI.panel(c,236,393,488,111);TideUI.words(c,480,414,response?'One knock comes back.':phase==='waiting'?'The wire goes still.':'E    Knock on the line','#ffdfad',2,.5);
     if(!response){
       for(let i=0;i<2;i++)TideUI.gem(c,465+30*i,453,i<count?'#82ffdf':'#523337');
       TideUI.words(c,480,473,'What did Venn do when he wanted Dad home?','#eee0c5',1,.5)
     }else TideUI.gem(c,480,462,'#74fbe0')
   }
 }
 return {tick,draw,key,begin,state:()=>({mode:phase,age,count,lit}),goal:()=>wire?'Knock twice to call Venn’s father.':'Trace the outgoing round, from Mill Lane to the bridge.'}
};
