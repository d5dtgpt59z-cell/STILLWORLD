from pathlib import Path
import json
def adjust(file,*pairs):
 p=Path(file);s=p.read_text()
 for a,b in pairs:
    assert a in s,(a,file)
    s=s.replace(a,b,1)
 p.write_text(s)
adjust('audio/score.js',("if(stage==='bay'&&inside)","if((stage==='bay'||stage==='post')&&inside)"),("if(stage==='post'&&inside)","if(stage==='works'&&inside)"),("const resume=attacks.has(requested)||requested==='store';","const resume=attacks.has(requested)||requested==='store'||requested==='road';"),
("fade(!id?.055:attacks.has(id)?.18:.65);","fade(!id ? .055 : attacks.has(id) ? .18 : .65);"))
for f in ['audio/album.json','audio/CREDITS.md']:
 adjust(f,('Redpost before the loss','Lantern Bay after the tower'),('Millworks and dry dock','Cinderwick and the dry dock'),('Sorting shed and wire room','East arch and wire room'))
adjust('game.js',
 ("const id=atb?sound.score:GameScore.place", """const atlas=paused&&tab===1&&!flags.broken&&!atb;
 const id=atlas?'road':atb?sound.score:GameScore.place"""),
 ("paused&&!shop;","paused&&!shop&&!atlas;"),
 ("mute,dialogue?.63:shop?.78:1","mute,dialogue ? .63 : shop||atlas ? .78 : 1"),
 ("if(!receipt)return null;", "if(!receipt)return null;\n GameEffects.play('pickup');"),
 ("if(k==='KeyX'&&o.steps){o.steps.pop();","if(k==='KeyX'&&o.steps){GameEffects.play('back');o.steps.pop();"),
 ("if(o.kind==='choice'){overlay=null;","if(o.kind==='choice'){GameEffects.play('accept');overlay=null;"),
 ("fx:k=>fx.cue(k),step:", """fx:k=>['door','coin','chest','pickup'].includes(k)?GameEffects.play(k):fx.cue(k),step:"""),
 ("let selectedPage='resume',option=0,backToMenu=false;","let selectedPage='resume',option=0,backToMenu=false,credits=false;"),
 ("const wasPaused=paused;","const wasPaused=paused;credits=false;"),
 ("pauseView.draw({...pauseState(),title","pauseView.draw({...pauseState(),credits,title"),
 (" if(tab===7){",""" if(tab===5&&(credits||k==='KeyC')){
   if(k==='KeyC'||back||ok(k)){
     credits=!credits;PauseChimes.play(credits?'enter':'back',mute);
     live(credits?'Music by Jonathan Shaw. Sound effects by Kenney and Peludo. X to return.':'Settings')
   }
   return
 }
 if(tab===7){"""),
 ("validKeys.add('KeyB');","validKeys.add('KeyC');validKeys.add('KeyB');"))
adjust('grove/chapter.js',("checkpoint();fx('turn');","checkpoint();fx('door');"),("if(G.grant(p,key,coins)){fx('brass');","if(G.grant(p,key,coins)){fx('coin');"),("case 'cache':say","case 'cache':fx('chest');say"),("case 'parcel':say","case 'parcel':fx('pickup');say")) if "case 'parcel':say" in Path('grove/chapter.js').read_text() else adjust('grove/chapter.js',("checkpoint();fx('turn');","checkpoint();fx('door');"),("if(G.grant(p,key,coins)){fx('brass');","if(G.grant(p,key,coins)){fx('coin');"),("case 'cache':say","case 'cache':fx('chest');say"))
adjust('grove/coast.js',("api.fx('turn')","api.fx('door')"),("api.fx('turn')","api.fx('door')"))
adjust('voyage/chapter.js',("if(G.grant(p,key)){fx('brass');","if(G.grant(p,key)){fx('coin');"),("if(!begin){checkpoint();fx('turn')}","if(!begin){checkpoint();fx('door')}"))
adjust('crossing/quay.js',("case 'chest':hear","case 'chest':api.fx('chest');hear"))
adjust('pause.js',(" function options(m){", """ function scoreCard(m){
   backdrop(m,'Music & sound');
   gradient(0,125,960,354,[[0,'#08061600'],[.15,'#080616dc'],[.92,'#080616e8'],[1,'#08061600']]);
   type('RPG Orchestral Essentials',55,152,gold,0,390,2);
   type('Composed by Jonathan Shaw   /   www.jshaw.co.uk',905,152,paper,1,509);
   const selected=GameScore.state().requested;
   Object.entries(ScoreFiles).forEach(([key,{title}],j)=>{
     const x=55+Math.floor(j/13)*448,y=185+j%13*19;
     type(title,x,y,selected===key?gold:paper,0,406)
   });
   type('Edited loops   /   CC BY 3.0',503,413,mint,0,400);
   type('Effects   /   Kenney and Peludo (RNAn)   /   CC0',54,448,mint,0,835)
 }
 function options(m){
   if(m.credits)return scoreCard(m);"""),
 ("hint(hint(55,449,'W S','Select'),449,'A D','Change')","hint(hint(hint(55,449,'W S','Select'),449,'A D','Change'),449,'C','Music credits')"),
 ("type(m.broken?'Pip’s route   ·   After the loss':'Sable’s first survey   ·   Before the disappearance',81,511,gold);","""sweep(1,-64,524,333,49,-.032);
   banner('Atlas',41,530,32,paper,138);
   type(m.broken?'Pip’s route   ·   After the loss':'Sable’s first survey   ·   Before the disappearance',182,511,gold,0,428);"""))

