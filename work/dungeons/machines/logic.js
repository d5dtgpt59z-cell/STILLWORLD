// Fourteen working instruments. Puzzle state is determined by input alone.
// Persist a loop-erased walk from the reset position. The same transition
// handles live keys, undo and playback, so a reload cannot manufacture a part.
(()=>{
'use strict';
const {min,max,sin,cos,PI,round:R,floor}=Math;
const mod=(n,m)=>(n%m+m)%m;
const pairs=(text)=>text.split('|').map(x=>x.split(':'));
const vec={A:[-1,0],D:[1,0],W:[0,-1],S:[0,1]};
const roman='I II III IV V VI VII VIII IX X XI XII XIII XIV XV'.split(' ');
function step(grid,k,t,opposite=false){
 const w=grid[0].length,[dx,dy]=vec[k],x=t%w+dx*(opposite?-1:1),y=floor(t/w)+dy;
 return grid[y]?.[x]==='.'?y*w+x:t
}
const path=['.#...','.....','..#..'];
const sea=['......','..#...','....#.','......'];
const left=['.#..','....','.#..','..#.'],right=['....','..#.','.#..','.#..'];
const tides=[1,2,3,4,3,2];
const depth=[3,4,2,1,3];
const score=[1,3,2,0,1];
const files=['11:42','11:58','12:06','12:22','12:31'];
const trace=[[1,3,5,2,4,4,2,5],[4,4,2,3,1,5,3,2]];
// Each page has two cut edges. Only one continuous match from cover to cover.
const edges=[[[2,3],[0,2],[1,4]],[[1,5],[4,0],[2,1]],[[2,4],[0,2],[1,3]],[[1,3],[3,5],[4,0]]];
const fits=b=>[0,1,2,3,4].map(i=>(i===0?0:edges[i-1][b[i-1]][1])===(i===4?5:edges[i][b[i]][0]));
const rate=b=>[6*(1+b[0])*(1+2*b[1]),(1+b[2])*(1+2*b[3])];
const two=n=>String(n).padStart(2,'0');
const hour=m=>floor(m/60)+':'+two(m%60);
const times=b=>b.map(hour).join('   /   ');
const line=a=>a.map(n=>n+1).join('   ');
const dir=k=>k==='W'||k==='D'?1:-1;
const asNum=x=>x?1:0;
const records={};
function plan(ch,title,hint,controls,start,count,change,won,read,clue,solution){
 records[ch]={ch,title,hint,controls:pairs(controls),start,count,change,won,read,clue,solution}
}
plan(2,'Root lights','Light all five lamps. A pull also switches the lamps on either side.',
 'A D:Lamp|W:Pull',[0,1,0,1,0],5,
 (v,i)=>{for(let j=max(0,i-1);j<=min(4,i+1);j++)v[j]^=1},
 v=>v.every(Boolean),v=>v.reduce((a,b)=>a+b,0)+' of 5 lamps lit. Follow the roots between them.',
 'Try the two outer lamps and the one in the middle.','WDDWDDWE');
plan(3,'Shoal passage','Cross each arch at its marked tide. Waiting and sailing both advance the tide.',
 'W:Wait|D:Sail',[0,0],0,
 (v,i,k)=>{
    if(k==='D'){
      if(v[0]===5)return 'The boat is through. Confirm at the far bank.';
      const diff=tides[v[1]]-depth[v[0]];
      if(diff)return diff>0?'Too high for that arch. Wait for the water to drop.':'Too shallow here. Wait for more water.';
      v[0]++
    }else if(k!=='W')return 'W waits. D sails through one arch.';
    v[1]=(v[1]+1)%6
 },v=>v[0]===5,v=>'Tide '+tides[v[1]]+' now. Next '+tides[(v[1]+1)%6]+'.   Arch '+(v[0]+1)+' needs '+depth[v[0]]+'.',
 'Wait until the tide matches the first arch ahead of the bow.','WWDDWDDWDE');
plan(4,'Bell canon','Answer the written phrase in reverse. Ring the last bell on the score first.',
 'A D:Bell|W:Ring|S:Erase',[],4,
 (v,i,k)=>{
    if(k==='S'){if(!v.length)return 'The answer line is empty.';v.pop();return}
    if(v.length===score.length)return 'Five notes already. Erase a note with S.';
    v.push(i)
 },v=>v.join()===score.join(),v=>v.length?'Your answer     '+line(v):'Ring five notes. You can read the score without sound.',
 v=>{const i=score.findIndex((n,i)=>v[i]!==n);return 'Check note '+(i+1)+' in your answer. Read from the right end of the score.'},
 'DWDDWAWAAWDWE');
plan(5,'Salvage crane','Move the rings to the right post. A heavy ring cannot rest on a lighter one.',
 'A D:Post|W:Lift|S:Lower',[[3,2,1],[],[],0],3,
 (v,i,k)=>{
    if(k==='W'){
      if(v[3])return 'Lower the ring on the hook first.';
      if(!v[i].length)return 'Nothing to lift here.';
      v[3]=v[i].pop()
    }else{
      if(!v[3])return 'Lift the top ring with W.';
      if(v[i].length&&v[i].at(-1)<v[3])return 'The ring underneath would crack. Pick a wider base.';
      v[i].push(v[3]);v[3]=0
    }
 },v=>v[2].length===3,v=>v[3]?'On the hook     '+v[3]+' stone. Move to another post and lower with S.':
 'Three posts. Only the top ring on a post can move.',
 'Free the heaviest ring by stacking the two lighter ones on the middle post.',
 'WASDWDSDWASAWASAWASDWDSDWASE');
plan(6,'Night file','Put the receipts in time order. The shift runs from eleven at night to one in the morning.',
 'A D:Pair|W:Swap',[3,1,4,0,2],4,
 (v,i)=>{[v[i],v[i+1]]=[v[i+1],v[i]]},
 v=>v.every((n,i)=>n===i),v=>'The earliest slip goes on the left. Receipts after midnight come last.',
 'Start with the two receipts stamped 11. Move the earlier one to the far left.',
 'DDWAWAWDWDDWAWE');
plan(7,'Drive belts','The spindle turns six times. Fit the belts so the crown turns four times.',
 'A D:Pulley|W:Shift belt',[0,1,0,0],4,
 (v,i)=>{v[i]^=1},
 v=>rate(v)[0]===4*rate(v)[1],
 v=>{const [a,b]=rate(v);return 'Crown turns     '+(a%b? a+' / '+b:a/b)+'     Goal   4     Wide wheels multiply. Narrow wheels divide.'},
 'Double the drive, then divide by three. Keep the other belts straight.',
 'WDWDDWE');
plan(8,'Post route','Visit every doorstep once, ending at the postbox. Follow the planks.',
 'W A S D:Walk',[0],0,
 (v,i,k)=>{
    const t=step(path,k,v.at(-1));
    if(t===v.at(-1))return 'The boards end here.';
    if(t===v.at(-2)){v.pop();return}
    if(v.includes(t))return 'You already called here. Retrace your last step.';
    if(t===4&&v.length<12)return 'Save the postbox for last.';
    v.push(t)
 },v=>v.length===13&&v.at(-1)===4,
 v=>(v.length-1)+' of 11 letters delivered. Backtrack to change the route.',
 'Go down the left side first. Save the right side for the return to the box.',
 'SSDWDWDSSDWWE');
plan(9,'Mooring line','Push the floating reel onto the gold mooring at the top right. Rocks block the way.',
 'W A S D:Row',[18,14],0,
 (v,i,k)=>{
    const next=step(sea,k,v[0]);
    if(next===v[0])return 'That channel is blocked.';
    if(next===v[1]){
      const reel=step(sea,k,v[1]);
      if(reel===v[1])return 'The reel is against a rock or the bank. Undo with Q.';
      v[1]=reel
    }
    v[0]=next
 },v=>v[1]===5,()=>'Push from behind. Use Q to undo a bad shove.',
 'Push right once. Row underneath, push to the top, then push right again.',
 'WDDSDWWSAAWWDDDE');
plan(10,'Sun graft','Turn the four mirrors to bring sunlight to the cutting on the right.',
 'A D:Mirror|W:Turn',[0,0,1,1],4,
 (v,i)=>{v[i]^=1},v=>v.join()==='1,1,0,0',
 v=>'The ray reaches '+(reflections(v).length-2)+' of 4 mirrors.',
 'The light must go up, across, down and finally right.',
 'WDWDWDWE');
plan(11,'Depth trace','Slide each echo until its tips meet the gold marks. Match both rows.',
 'A D:Echo|W:Slide right|S:Slide left',[6,2],2,
 (v,i,k)=>{v[i]=mod(v[i]+dir(k),8)},
 v=>!v[0]&&!v[1],v=>(v[0]?'Upper echo drifting.':'Upper echo matched.')+'     '+(v[1]?'Lower echo drifting.':'Lower echo matched.'),
 'The upper peaks belong at 3 and 8. The lower peak belongs at 6.',
 'WWDSSE');
plan(12,'Shunting yard','Send coaches out in order, 1 to 5. Only the last coach parked can leave the siding.',
 'W:Park|D:Pass|S:Release',[[4,1,3,2,5],[],[]],0,
 ([train,park,out],i,k)=>{
    if(k==='W'){
      if(!train.length)return 'The incoming track is empty.';
      if(park.length===2)return 'No more room on the siding. Undo with Q.';
      park.push(train.shift())
    }else if(k==='D'||k==='S'){
      const coach=k==='D'?train[0]:park.at(-1);
      if(!coach)return k==='D'?'The incoming track is empty.':'The siding is empty.';
      if(coach!==out.length+1)return 'Coach '+(out.length+1)+' must leave next.';
      out.push(k==='D'?train.shift():park.pop())
    }else return 'Choose W, D or S at the points.'
 },v=>v[2].length===5,v=>'Next out     '+(v[2].length+1)+'.     Park up to two coaches on the siding.',
 'Park 4 and 3 as they arrive. Let 1 and 2 pass, then release the parked coaches.',
 'WDWDSSDE');
plan(13,'Witness marks','Choose one slip per stack. Match each torn edge to the next, from cover to cover.',
 'A D:Stack|W S:Leaf through',[0,0,0,0],4,
 (v,i,k)=>{v[i]=mod(v[i]+dir(k),3)},
 v=>fits(v).every(Boolean),v=>fits(v).filter(Boolean).length+' of 5 joins match. A gold tear still needs its other half.',
 'Begin at the left binding. Look for the only matching edge in each stack.',
 'WDSDSDWE');
plan(14,'Twin locks','Bring both ferries to the gold docks. The right boat mirrors your left and right turns.',
 'W A S D:Steer',[12,15],0,
 (v,i,k)=>{
    const a=step(left,k,v[0]),b=step(right,k,v[1],true);
    if(a===v[0]&&b===v[1])return 'The stones stop both boats. Try another heading.';
    v[0]=a;v[1]=b
 },v=>v[0]===3&&v[1]===0,()=>'A boat facing a stone stays put while its partner moves.',
 'Row up twice. Then alternate sideways and up to get through the locks.',
 'WWDWDWDDE');
plan(15,'Seven minutes','Set the harbor clock to 5:53 and Larkwell to 6:00. The two keys turn both clocks.',
 'A D:Key|W:Wind|S:Unwind',[346,356],2,
 (v,i,k)=>{
    const a=v[0]+dir(k)*(i?2:1),b=v[1]+dir(k)*(i?-1:2);
    if([a,b].some(t=>t<330||t>375))return 'The spring is tight. Turn back or change keys.';
    v[0]=a;v[1]=b
 },v=>v[0]===353&&v[1]===360,
 (v,i)=>i?'Key II     W adds two minutes at the harbor and takes one from Larkwell.':
 'Key I     W adds one minute at the harbor and two at Larkwell.',
 'From reset, wind key I until Larkwell reads 6:02. Finish with key II.',
 'WWWDWWE');
function reflections(b){
 const knots=[[283,348],[283,184],[660,184],[660,348]],points=[[102,348]];
 let i=0;
 for(;i<4;i++){
   points.push(knots[i]);
   if(b[i]!==asNum(i<2))break
 }
 return [...points,[[283,404],[110,184],[660,135],[475,348],[842,348]][i]]
}
const blank=def=>({cursor:0,work:structuredClone(def.start)});
function apply(def,board,key){
 const n=def.count;
 if(n&&(key==='A'||key==='D')){
   board.cursor=mod(board.cursor+dir(key),n);
   return
 }
 if(!def.controls.some(([keys])=>keys.includes(key)))return 'Use the controls below.';
 return def.change(board.work,board.cursor,key)
}
function DeepMechanism(api,chapter,diary,onSolve,save,backdrop){
 const def=records[chapter];
 let live=false,warning='',t=0,motion=0,board,trail,steps,render;
 const solved=()=>def.won(board.work);
 const note=()=>warning||(solved()?'Ready. Press E to finish.':def.read(board.work,board.cursor));
 function announce(open=false){
   const controls=def.controls.map(([k,s])=>k+' '+s).join('. ');
   api.live?.((open?def.title+'. '+def.hint+' '+controls+'. Q undo. E confirm. R reset. X back. ':'')+
     (def.count?'Selected '+(board.cursor+1)+'. ':'')+note())
 }
 function reset(){
   board=blank(def);steps='';trail=[JSON.stringify(board)]
 }
 function move(k){
   const msg=apply(def,board,k);
   if(msg)return msg;
   const key=JSON.stringify(board),at=trail.indexOf(key);
   if(at!==-1){trail.length=at+1;steps=steps.slice(0,at)}
   else {trail.push(key);steps+=k}
 }
 function open(){
   if(live)return;
   reset();t=motion=0;warning='';
   const path=diary.path;
   if(typeof path==='string'&&path.length<=4096&&/^[WASD]*$/.test(path)){
     for(const k of path)if(move(k)){reset();break}
   }
   diary.path=steps;
   api.keys.clear();live=true;api.fx('open');announce(true)
 }
 function key(code){
   if(!live)return;
   const k=api.ok(code)?'E':code.replace(/^Key/,'');
   if(!/^[WASDREQX]$/.test(k))return;
   warning='';
   if(k==='X'||k==='E'&&solved()){
     live=false;api.keys.clear();
     if(k==='E'){api.fx('chime');onSolve()}
     else {api.fx('close');save()}
     return
   }
   if(k==='E')warning=typeof def.clue==='string'?def.clue:def.clue(board.work);
   else if(k==='R')reset();
   else if(k==='Q'){
     if(!steps.length)warning='No moves left to undo.';
     else {steps=steps.slice(0,-1);trail.pop();board=JSON.parse(trail.at(-1))}
   }else if(steps.length>=4096)warning='Undo or reset to keep going.';
   else warning=move(k)||'';
   if(warning)api.fx('empty');
   else {
     diary.path=steps;save();motion=api.reduced?0:1;
     api.fx(chapter===4&&k==='W'?'pipe:'+([60,64,67,72][board.cursor]):
       solved()?'brass':k==='Q'?'close':k==='R'?'turn':'detent')
   }
   announce()
 }
 const state=()=>live?{lock:'deep',chapter,title:def.title,cursor:board.cursor,work:structuredClone(board.work),ready:solved(),msg:warning}:null;
 const tick=dt=>{if(live&&!api.reduced){t+=dt;motion=max(0,motion-dt*4)}};
 function draw(){
   if(!live)return;
   render??=makePainter(api,def,backdrop);
   render(board,t,motion,note(),!!warning,solved())
 }
 return {open,key,state,tick,draw,active:()=>live,help:()=>def.hint}
}
DeepMechanism.answers=Object.freeze(Object.fromEntries(Object.values(records).map(r=>[r.ch,r.solution])));
DeepMechanism.titles=Object.freeze(Object.fromEntries(Object.values(records).map(r=>[r.ch,r.title])));
window.DeepMechanism=DeepMechanism;
})();
