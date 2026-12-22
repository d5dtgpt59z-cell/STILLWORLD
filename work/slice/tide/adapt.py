from pathlib import Path
folder=Path('../STILLWORLD-First-Light')
tide=folder/'tide'
s=Path('scene.js').read_text()
s=s.replace("if(p.id==='book'&&g.read)return g.on?'Check the keeper’s notes':'Check the time';", """if(p.id==='book'&&g.read)return g.on?'Check the keeper’s notes':g.solved?'Check the time':'Set the dial';
   if(p.id==='stairs'&&g.heard)return 'Go down to Lantern Bay';""")
s=s.replace("if(g.read)return [s(0,'The dial’s set.","""if(g.read&&!g.solved)return [
      s(0,'When Larkwell struck six, the ferry had\\nseven minutes left before it sailed.'),
      s(0,'Find that minute on the dial above the desk.')
    ];
    if(g.solved)return [s(0,'The dial’s set.""")
s=s.replace("s(0,'Five fifty-three, then. Set the dial to that\\nand pull the red rope to play it back.')","""s(0,'Then the keeper listened too late.'),
      s(0,'Set the dial to the minute your bell rang,\\nby Lantern Bay time. The red rope plays it back.')""")
s=s.replace("return g.read?[]:[", """if(g.read&&!g.solved)return [
      s(0,'We still need to set the dial at the desk.')
    ];
    return g.solved?[]:[""")
s=s.replace("v(4,'I got to hold his coat.')","""v(4,'I got to hold his coat.')""")
s=s.replace("return g.on?[v(4,'Dad used to take the tower stairs\\ntwo at a time.')]:[","""return g.heard?[
      v(4,'Dad used to take the tower stairs\\ntwo at a time.'),
      s(0,'Do you want to stay a little longer?'),
      v(0,'No. Pip’s waiting.'),
      s(0,'Let’s tell him at the post. Five fifty-three\\nhere. Six in Larkwell.')
    ]:[""")
(tide/'scene.js').write_text(s)
s=Path('audio.js').read_text().replace("case 'turn':","""case 'detent':
        link(at,t,.63);
        mode(at,t,337,.017,.139,.004,234);
        break;
      case 'empty':
        wash(at,t,1130,.83,.095,.056,.68,355);
        mode(at,t,124,.021,.277,.008,106);
        break;
      case 'turn':""")
(tide/'audio.js').write_text(s)
s=Path('room.js').read_text()
def split(before,after,insert):
 global s
 a=s.index(before)
 b=s.index(after,a+len(before))
 s=s[:a]+insert+s[b:]
split('(()=>{',' const {hypot',"""window.SliceTide=function(api,save={}){
 'use strict';
 const {c:ctx,keys,im:images}=api,S=TideScene,A=TideAudio;
 const lamps=[[104,288,240,'#ff9d28'],[1032,354,260,'#59fafe'],[633,242,155,'#ffd779']];
 const live=str=>api.live?.(str);
""")
split(' const controls=', '   x:551', """ let near=null;
 const g={
   lamps,attempts:0,wrong:false,solved:!!(save.solved||save.heard),
""")
s=s.replace("on:false,read:false,heard:false,strokes:0,keyflash:0,ticks:0", "on:!!save.heard,read:!!(save.read||save.solved||save.heard),heard:!!save.heard,strokes:save.heard?6:0,keyflash:0,ticks:save.solved||save.heard?7:0")
s=s.replace("muted,reduced:media.matches","muted:api.mute,reduced:api.reduced")
s=s.replace(" });\n const project", """ };
 const checkpoint=()=>api.save({read:g.read,solved:g.solved,heard:g.heard});
 const project""")
split(' function reset()', ' function showPage()', '')
s=s.replace("live.textContent=q.speaker+' — '+q.line", "live(q.speaker+' — '+q.line)")
s=s.replace("g.speed=0;showPage()", "g.speed=0;g.run=false;showPage()")
split("g.mode='explore';g.idle=0;live.textContent=", " function use(p)", """g.mode='explore';g.idle=0;live('');g.pages=[];
   if(g.target==='book'&&!g.solved){
     g.read=true;checkpoint();openDial();return
   }
   if(g.target==='reply'){
     g.heard=true;checkpoint();note('Take the stairs down to Lantern Bay.')
   }
   A.cue('close');
   if(g.target==='stairs'&&g.heard)api.done()
 }
 function note(str){g.note=str;g.noteEnd=g.time+3.6;live(str)}
 function timeStr(){
   const minute=360-g.ticks;
   return floor(minute/60)+':'+String(minute%60).padStart(2,'0')
 }
 function openDial(){
   g.mode='dial';g.wrong=false;g.noteEnd=0;A.cue('brass');
   live('Lantern Bay time. '+timeStr()+'. A earlier, D later. E to set the dial. X to step away.')
 }
 function dialKey(k){
   if(k==='KeyX'){
     g.mode='explore';g.idle=0;g.wrong=false;A.cue('close');live('');return
   }
   if(k==='KeyA'||k==='KeyD'){
     const next=clamp(g.ticks+(k==='KeyA'?1:-1),-15,15);
     if(next===g.ticks){A.cue('close');return}
     g.ticks=next;g.keyflash=.67;g.wrong=false;g.actStart=g.time;
     live(timeStr());A.cue('detent');return
   }
   if(!confirm.includes(k))return;
   if(g.ticks!==7){
     if(!g.wrong)g.attempts++;
     g.wrong=true;A.cue('empty');live(hint());return
   }
   g.solved=true;g.mode='wind';g.start=g.time;g.actStart=g.time;g.keyflash=1;
   A.cue('turn');checkpoint();live('Five fifty-three. Pull the red rope beside the window.')
 }
 function hint(){
   if(g.attempts>=2)return 'Sable    “Try five fifty-three.”';
   if(g.wrong)return g.ticks>7?'Sable    “A little later. Closer to six.”':'Sable    “Earlier. Your clock was fast.”';
   return 'Larkwell struck six. Its clock ran seven minutes fast.'
 }
""")
s=s.replace("if(p.id==='book'||p.id==='bell'&&g.read)g.actStart=g.time;", """g.noteEnd=0;
   if(p.id==='book'||p.id==='bell'&&g.solved)g.actStart=g.time;
   if(p.id==='book'&&g.read&&!g.solved){openDial();return}""")
s=s.replace("if(p.id==='bell'&&g.read){","if(p.id==='bell'&&g.solved){")
split("     const ticks=clamp(", "   }else if(g.mode==='ignite')", """     if(elapsed>1.1){
       g.mode='explore';g.idle=0;g.keyflash=.75;A.cue('ignite');
       note('5:53    ·    Pull the red rope beside the window.')
     }
""")
s=s.replace("else {g.heard=true;g.dir='W';talk('reply')}","else {g.dir='W';talk('reply')}")
s=s.replace("wind=g.mode==='wind';","wind=g.mode==='wind'||g.mode==='dial';")
split("   if(keys.has('KeyR'))", "   g.time+=dt;", "   g.reduced=api.reduced;g.muted=api.mute;\n")
s=s.replace("const other={who:", "const other={lamps,who:")
s=s.replace("   const c=g.cam;\n   if(c.rise", "   ctx.save();\n   const c=g.cam;\n   if(c.rise")
split("   TideUI.draw(ctx", "   const [u,v]=project", """   // Hide the rope cue while the time hasn't been set yet.
   const read=g.read;if(!g.solved)g.read=false;
   TideUI.draw(ctx,images,g,near,project);
   g.read=read;
   if(g.mode==='dial'||g.mode==='wind')dialPanel();
   if(g.mode==='explore'&&g.heard&&near?.id!=='stairs'&&g.noteEnd<=g.time){
     const [x,y]=project(572,553);
     TideUI.gem(ctx,x,min(499,y-25),'#91e4dc')
   }
   ctx.restore()
 }
 function dialPanel(){
   const {panel,words,gem}=TideUI,blue='#91e4dc',gold='#f8c675',cream='#fff1d1';
   const done=g.solved;
   ctx.save();ctx.imageSmoothingEnabled=false;
   panel(ctx,129,352,702,164);
   ctx.fillStyle='#805f40';ctx.fillRect(162,462,636,1);ctx.fillRect(334,374,1,72);
   words(ctx,240,374,'LANTERN BAY',gold,2,.5);
   ctx.save();ctx.translate(240,404);ctx.scale(2,2);
   words(ctx,0,0,timeStr(),done?blue:cream,1,.5);ctx.restore();
   words(ctx,574,374,done?'The dial clicks into place.':hint(),g.wrong?'#ffbb93':cream,1,.5);
   // The scale and minute hand share a single value. Each long mark spans five minutes.
   for(let i=-15;i<=15;i++){
     const x=574+i*14,major=i%5===0;
     ctx.fillStyle=major?'#d7ab6a':'#7e6148';ctx.fillRect(x,408,major?2:1,major?13:6);
     if(major){
       const t=i===0?'6:00':String((60+i)%60).padStart(2,'0');
       words(ctx,x,429,t,i===0?gold:'#cbbfa8',1,.5)
     }
   }
   gem(ctx,574-14*g.ticks,407,blue);
   words(ctx,480,479,done?'Pull the red rope beside the window.':'A    Earlier       D    Later       E    Set the dial       X    Step away',blue,1,.5);
   ctx.restore()
 }
 function key(k){
   if(g.mode==='dial'){dialKey(k);return}
   if(confirm.includes(k)){
     if(g.mode==='dialogue')advance();
     else if(g.mode==='explore'){
       touch();
       if(near)use(near);
       else g.idle=5
     }
   }else if(directions.includes(k)&&g.mode==='explore')touch()
 }
 function goal(){
   if(g.heard)return 'Take the stairs down to Lantern Bay.';
   if(g.mode==='ignite'||g.target==='reply')return 'Listen to the recording.';
   if(g.solved)return 'Pull the red rope by the right window.';
   if(g.mode==='dial')return 'Set the dial to Lantern Bay time.';
   return g.read?'Set the dial at the desk.':'Read the tide book under the clock.'
 }
 function state(){
""")
s=s.replace("on:g.on,read:g.read,", "on:g.on,read:g.read,solved:g.solved,attempts:g.attempts,")
s=s[:s.index(' const assets=')]+""" near=nearest();
 return {tick:simulate,draw,key,state,goal}
};
"""
(folder/'lighthouse.js').write_text(s)
