from pathlib import Path
def change(name,pairs):
 p=Path(name);t=p.read_text()
 for a,b in pairs:
  if a not in t:raise ValueError(a)
  t=t.replace(a,b)
 p.write_text(t)
p=Path('ridge/story.js')
s=p.read_text()
s=s[:s.index('    ridge:')]+r"""    ridge: say('venn','Larkwell. Home.\nDad should be ringing the bell.', 'race'),
    race: say('venn','I sent him a letter.\nI hope he got it.', 'listen', {action:'Listen'}),
    listen: {kind:'listen', next:'gone', cue:'listen', description:'Venn listens. Even the wind stops. No bell rings.'},
    gone: say('venn-shock','Dad?\nWhere is everyone?', 'stranger',{cue:'still'}),
    stranger: say('sable','Stop! The road ends there.\nThere was a whole town here.', 'reply',{cue:'return',speaker:'Stranger'}),
    reply: say('venn-shock','Larkwell. My home.\nMy father was in that tower.', 'sable'),
    sable: say('sable','I’m Sable. I draw maps.\nI was down there this morning.', 'paper'),
    paper: say('sable','The ink is coming off the page.\nQuick. Which house is his?', 'map',{action:'Unfold'}),
    map: {kind:'map',description:'Find the house with the blue door on Mill Lane.'},
    bridge: say('venn','The ferry landing. He’d wait for me\nthere when I missed the last boat.', 'map',{inspect:0,action:'Map'}),
    clock: say('venn','Dad kept that clock seven minutes\nfast. We still missed the ferry.', 'map',{inspect:1,action:'Map'}),
    home: say('venn','Number Eight. The blue door.\nThat’s my bedroom above it.', 'watch',{inspect:2}),
    watch: say('sable','Look. The shutters.', 'ink',{inspect:2,action:'Look'}),
    ink: {kind:'ink',cue:'listen',description:'The shutters open on the map. Someone lights a lamp.',next:'end'},
    end: say('sable','Someone’s writing on the paper.', 'show',{inspect:2,lit:true}),
    show: say('venn-shock','Venn. That’s my name.\nI know that hand. It’s Dad.', 'knock',{inspect:2,lit:true}),
    knock: say('venn','When I was little I’d knock twice\nto call him home.', 'again',{inspect:2,lit:true,action:'Knock'}),
    again: say('venn','Come on, Dad. Hear me.', 'fade',{inspect:2,lit:true,action:'Knock'}),
    fade: say('sable','His light’s going out.\nEven the street’s fading.', 'why',{inspect:2,lit:true,cue:'still'}),
    why: say('venn-shock','Did you see anybody get away?', 'boat'),
    boat: say('sable','The ferry left for Lantern Bay.\nI saw it from the orchard wall.', 'go'),
    go: say('venn','If he made it aboard, the pilot\nwill know. We’ve got to hurry.', 'leave',{action:'Go west'}),
"""+s[s.index('    leave:'):]
p.write_text(s)
change('ridge/art.js',[("page.signed?1:state.id==='end'?", "page.signed||['show','knock','again','fade'].includes(state.id)?1:state.id==='end'?"),('    c.drawImage(images.survey,x,y,sw,sh);',"""    const loss=state.id==='fade'?(f.motion?ease(age/1.85):1):0;
    if(loss) c.globalAlpha=1-.65*loss;
    c.drawImage(images.survey,x,y,sw,sh);
    c.globalAlpha=1;"""),("if(progress>0)windowLight(round(x+.858*sw),round(y+.695*sh),factor,progress);","""if(progress>0){
        const cx=round(x+.858*sw),cy=round(y+.695*sh);
        windowLight(cx,cy,factor,progress*(1-.38*loss));
        if(f.motion&&['again','fade'].includes(state.id)&&age<.6){
          c.save();c.globalAlpha=1-age/.6;c.strokeStyle='#ffe898';c.lineWidth=2;
          c.beginPath();c.arc(cx,cy,9+age*93,0,Math.PI*2);c.stroke();c.restore()
        }
      }"""),("if(scroll===1)signature(page.signed||!f.motion?1:ease((age-.52)/.9));","if(scroll===1){c.globalAlpha=1-loss;signature(page.signed||state.id!=='end'||!f.motion?1:ease((age-.52)/.9))}")])
change('scenes.js',[('window.SliceRidge=function(api){','window.SliceRidge=function(api,saved){'),(' let s=RoadStory.start(),age=0,t=0;',""" let s=RoadStory.start(),age=0,t=0;
 const valid=q=>q&&Object.hasOwn(RoadStory.pages,q.id)&&q.id!=='leave'&&[0,1,2].includes(q.landmark);
 if(valid(saved)){
   const old=q=>({id:q.id,visited:q.visited|0,landmark:q.landmark});
   s={...old(saved),history:Array.isArray(saved.history)?saved.history.filter(valid).slice(-48).map(old):[]};
   age=2.5;t=3.1
 }"""),("     s=RoadStory.step(s,k===", """     if(k!=='KeyX'&&['knock','again'].includes(s.id))api.fx('detent');
     s=RoadStory.step(s,k==="""),('     age=0;const p=RoadStory.pages[s.id];','     age=0;api.checkpoint();const p=RoadStory.pages[s.id];'),(' return {tick,key,afterFilm(){',' return {tick,key,bookmark:()=>s.id===\'leave\'?undefined:s,afterFilm(){'),("   age=0;t=3.1;api.music.cue", "   age=0;t=3.1;api.checkpoint();api.music.cue"),("  pip:'Find the courier beside the lighthouse.',ferry:'Read the log at the far end of the eastern pier.',boats:'Search the skiff from the lower dock.',","  pip:'Did Dad escape? Ask the courier by the lighthouse.',ferry:'Check the passenger list on the eastern pier.',boats:'The mail skiff may have a message from Dad.',"),("else api.tip('Take the ticket back to Pip by the lighthouse.')","else api.live('Pip will know what this ticket opens.')"),("api.tip('Pip joins. K opens gear and skills. Take the south stairs.',5)","api.live('Pip joins the party.')"),("api.mark('briefed');api.tip(goal())","api.mark('briefed');api.live(goal())")])
change('game.js',[("stage,townWalk:scene?.townWalk?.()","stage,ridge:!film?scene?.bookmark?.():undefined,townWalk:scene?.townWalk?.()"),("scene=SliceRidge(api);playFilm('ridge',()=>scene.afterFilm())","scene=SliceRidge(api,resume?.ridge);if(!resume?.ridge)playFilm('ridge',()=>scene.afterFilm());else music.cue('return')"),("mark(intro);tip(scene.goal())","mark(intro);live(scene.goal())"),("['ridge','race','listen','gone','stranger','reply']","['ridge','race','listen','gone','stranger','reply']"),("[stage==='ridge'?'':'Larkwell','A blue door on Mill Lane. The tower ran seven minutes fast.']", """['Larkwell',stage==='ridge'?'My father rings the bell. Our house has a blue door.':'The town vanished. Dad wrote my name on Sable’s map.'],
   [stage==='coast'||stage==='bay'?'Last ferry':'',flags.ferry?'Nobody came across. Did Dad send word by post?':'Was Dad aboard the last ferry to Lantern Bay?']"""),("[tide.heard?'Last ferry'", "[tide.heard?'Tower bell'"),("const tip=(text,seconds=3)=>{notice=text;until=clock+seconds;live(text)};", """const tip=(text,seconds=3)=>{
 // Spoken directions remain available to screen readers and on demand in the journal.
 const instruction=text&&scene&&!combat&&text===scene.goal?.();
 notice=instruction?'':text;until=clock+seconds;live(text)
};"""),("tip((won?'Defeated ':'Passed ')+q.label+'. '+scene.goal(),3.6)","live(scene.goal())")])
p=Path('writing.js');s=p.read_text()
def lines(a,b,body):
 global s
 s=s[:s.index(a+':`')]+a+':`'+body+'`,\n'+s[s.index(b+':`'):]
lines('coastStop','pipAgain',"""S3 Venn. The orchard’s gone.
V0 The trees are right here.
S0 On my map. First the houses, then the trees. It’s following the road.
V4 That road goes straight to Lantern Bay.
S0 The pilot keeps a list of everyone who crossed. If your father got out, his name will be on it.
V0 And if this reaches the bay, there won’t be anyone left to ask.""")
s=s.replace('pipAgain:`',"""bayArrival:`V0 The ferry’s gone. Did we miss it?
S3 The mooring rope’s still tied to the post.
V0 That courier’s got a Larkwell bag. He might know what happened.`,
pip:`P0 Were you on the last ferry? I’ve been calling across the water for an hour.
V0 I came down from the ridge. I’m looking for my father. He rings the bell in Larkwell.
P5 I’ve got a letter for him.
V4 Let me see. That’s my writing.
P0 Then you’re Venn. I’m Pip. I tried your house this morning.
P4 I put my foot on the step. By the time I put my weight on it, it was gone.
S3 I bought a pear by that bridge at nine.
P0 Ten past nine. I wrote it down.
V0 Ten minutes. That’s all it took.
P0 The pilot left his passenger list on the long pier. I couldn’t bear to look on my own.`,
pipAgain:`""")
lines('ferry','towerEarly',"""S0 Twelve passengers last night. Two families, three mill hands and a woman with a crate of chickens.
V4 His name’s not here.
S3 This morning the pilot turned back. “Could see the slip. Couldn’t find the town.”
V0 Wait. There’s a second boat in the margin.
S0 The mail skiff. Down below us.
V0 Dad put his letters on that boat. Maybe he wrote back.""")
s=s.replace("towerEarly:`","""boats:`V0 Dad taught me to row in this skiff. He kept the mail under the seat.
S0 Here. Help me pull the bag free.
V0 One brass ticket. “Bell Bridge. East arch. Last collection held.”
S0 If he wrote to you, his letter never left the bridge.
V0 Pip will know how to get it out.`,
readyTower:`P0 That’s the claim ticket. The night mail is locked in the east arch.
V0 My father might have left a letter in there. Can you open it?
P0 I need the minute his bell struck six. The lock uses harbor time.
V0 His clock runs fast. How can we be sure?
S0 The lighthouse keeper records every bell. We can hear it for ourselves.
P0 I’ll stay here. If the road starts to go, I’ll ring every bell on this pier.`,
towerEarly:`""")
lines('joined','earlyExit',"""P0 Listen. The bell at the end of the pier just stopped.
S3 The water under it’s gone still.
V0 Come with us, Pip. We need that letter.
P0 Take the low road through Redpost. I can get us across Bell Bridge.""")
s=s.replace("earlyExit:`","""depart:`S0 I can still see the bridge on the map.
V0 Then we still have time.`,
earlyExit:`""")
p.write_text(s)
change('voyage/chapter.js',[('checkpoint();if(msg!==false)tip(msg||goal(),4)','checkpoint();if(msg)tip(msg,4);else if(msg!==false)api.live(goal())'),('   else tip(goal())\n }\n function points','   else api.live(goal())\n }\n function points')])
change('grove/chapter.js',[('book[key]=true;checkpoint();tip(goal(),4.4)','book[key]=true;checkpoint();api.live(goal())')])
