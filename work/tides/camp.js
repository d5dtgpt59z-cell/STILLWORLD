// Use the actual roster, including split parties and the return journey.
const voices=['Venn','Sable','Pip','Morrow','Orrik','Vesper','Noll','Hush'];
const roadsides=[
 ['I could walk this road blindfolded.','Then why did you stop at the bend?'],
 ['The lanterns go out in pairs.','Like someone is walking ahead of us.'],
 ['I can hear another tide under this one.','Give it a minute. It might be listening too.'],
 ['Everyone here whispers. Even the cook.','I heard her shout at the bread.'],
 ['That boat still has washing on the line.','Bring the dry things. Someone will need them.'],
 ['How do they sort a letter with no address?','Ask the oldest person on the street.'],
 ['I thought the house would be smaller.','You were hoping it would be.'],
 ['There were eight hooks by the door.','Leave the coats where they were.'],
 ['Every island looks like a roof from up here.','I keep counting the chimneys.'],
 ['The roots have grown through the old trail.','Look where the little ones have been walking.'],
 ['The light skipped a beat.','I saw it. Someone up there is tired.'],
 ['I saved a window seat.','Keep the one beside it too.'],
 ['My name is still on the duty board.','I crossed it off twice. It keeps coming back.'],
 ['I thought the last door would be bigger.','We can go through one at a time. I’ll wait.'],
 ['When it stops, what will we hear?','If we’re lucky, somebody getting the kettle on.'],
 ['The clock’s wrong again.','Let it be. We have all morning.']
];
const habits=['I’ll take the first watch.','Give me a minute to draw this.','I saved you the crust.','These beans need a bigger pot.','That hinge could use a drop of oil.','Can you hear the high note?','There’s room for one more chair.','I can still hear your steps.'];
let lastWord='',lastRemark=-100;
function company(){
 if(paused||transition||film||overlay||dialogue||combat||outing||scene?.childhood||['title','end','wire','register','bridge','mine'].includes(stage))return;
 const trip=travel?.status(),d=current()?.state?.();
 if(trip?.atlas||trip?.below||(!trip&&!['travel','walk','field','town','explore','interior'].includes(d?.state||d?.mode))||scene?.busy?.())return;
 const n=TrailGrowth.chapterOf(growth)||1;
 const rest=trip?.cabin?'ship':/inn|loft|galley|kitchen|lodge|bedroom/i.test(d?.name||d?.room||'')?'inn':'road';
 const crew=api.crew().filter(i=>voices[i]);if(!crew.length)return;
 const count=Number(flags['talk_'+n]||0),a=crew[(n+count)%crew.length],b=crew[(n+count+1)%crew.length];
 let pair=roadsides[n-1]||roadsides[0];
 if(rest==='ship')pair=trip.mode==='air'?['I still brace for the next footstep.','So do I. Hold the cup with both hands.']:['Three steps. A pause. Three more.','The engine knows a waltz.'];
 if(rest==='inn')pair=['I asked for a table for eight.','Good. We can spread the maps out.'];
 if(count%2)pair=[habits[a],habits[b]];
 return {a,b,pair,n,rest}
}
function talk(){
 const q=company();if(!q)return;
 const {a,b,pair,n}=q;
 flags['talk_'+n]=(flags['talk_'+n]||0)+1;
 moveFocus();lastRemark=clock;
 const pages=(a===b?[a]:[a,b]).flatMap((i,j)=>textPages('townLamp',voices[i],0,pair[j]));
 dialogue={pages,page:0,reveal:0,pageTime:clock,after:null,seen:new Set()};
 fx.cue('open');announce()
}
function roadside(){
 if(clock-lastRemark<48||stageTime<7||notice&&clock<until||earned||wild?.active())return;
 const q=company();if(!q)return;
 const tag=stage+q.rest;if(lastWord===tag)return;
 lastWord=tag;lastRemark=clock;
 tip(voices[q.a]+'   '+q.pair[0]+'    0   Talk',4.4)
}
