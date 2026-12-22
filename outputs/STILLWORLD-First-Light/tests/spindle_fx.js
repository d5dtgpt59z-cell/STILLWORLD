// Play the actual encounter and capture the first instance of each cue.
// Desktop browser tracks are loaded by spindle_fx.py, independently of saves.
const im={},G=TrailGrowth,c=document.querySelector('canvas').getContext('2d');
let fight,action='';
const sounds=[];
Promise.all(Object.entries(assets).map(async([k,url])=>{
  const p=new Image();p.src=url;await p.decode();im[k]=p
})).then(()=>{SpindleArmor(im,'Field'); window.done=true});
function start(id){
  const p=G.restore(),chapter=['trawl','winch'].includes(id)?5:['watch','clerk'].includes(id)?6:7;
  const sound={reset(){},cue(){},event(type,d){
    if(!['bolt','begin','impact','response'].includes(type))return;
    if(sounds.some(e=>e[1]===type&&e[2].hero===d.hero&&e[2].key===d.key&&e[2].link?.name===d.link?.name))return;
    sounds.push([sounds.length*.39,type,{...d},id])
  }};
  G.beginChapter(p);G.recruit(p);
  for(let j=3;j<=chapter;j++){G.beginVoyage(p,j); if(j<7)G.join(p,j+1)}
  const order=chapter===5?[6,4,2]:[7,5,6];
  for(const [i,j] of order.entries()){if(p.lineup[i]!==j&&!G.swap(p,i,j))throw Error('Bad lineup')}
  G.train(p,order[0],1);G.train(p,order[1],0);G.train(p,order[2],0);
  if(!G.buy(p,chapter*2+1,order[0]))throw Error('weapon');
  if(chapter===7&&!G.buy(p,14,order[1]))throw Error('armor');
  const api={im,c,grove:true,voyage:chapter,mode:'wait',keys:new Set(),reduced:window.reduced||false,sound,bonuses:()=>G.bonuses(p),reward:id=>G.award(p,id)};
  fight=SliceEncounter(api,id,false);
  action='';
}
function step(){
 for(let j=0;j<12;j++){
   const s=fight.state();let label;
   if(['win','loss'].includes(s.state)){
     fight.tick(1.42);fight.draw();return s.state
   }
   if(s.state==='command'){
     if(action!=='cmd'){fight.draw();action='cmd';return 'menu'+s.actor}
     let cmd=1;
     const id=s.heroes[s.actor],w=s.party.findIndex(p=>p<=67);
     if(!s.commands&&s.links[0])cmd=5;
     else if(s.tonics&&w>=0)cmd=4;
     else if((s.commands<6||id==='noll'||id==='hush'||id==='orrik'||id==='vesper'&&s.enemyTimes[0]>.24)&&!s.disabled[1])cmd=2;
     fight.key('Digit'+cmd);if(fight.state().foe===0&&s.enemies[1]>0)fight.key('KeyD');
     action=''
   }
   else if(s.state==='target')fight.key('KeyE');
   fight.tick(.05);
   if(s.action){
     if(s.actionTime<.085)label='aim'+s.action;
     if(s.actionTime>=.35&&s.actionTime<.40)label='cast'+(s.link||s.action);
     if(s.actionTime>=.50&&s.actionTime<.55)label='peak'+(s.link||s.action);
     if(s.actionTime>=.63&&s.actionTime<.68)label='fire'+(s.link||s.action);
     if(s.actionTime>=.75&&s.actionTime<.80)label='end'+(s.link||s.action);
   }
   if(j%4===0||label)fight.draw();if(label)return label
 }
 return '';
}
function study(id){
 const g=FieldGuide(c,im);
 g.open(['breaker','inspector','regent','lacewing','coffin','ray','whistle'],{...fight.study(),id},{},window.reduced);
 g.tick(.72);g.draw();
}
async function music(){
 const buffer=await BattlePreviewAudio(sounds.length*.39+1.4,sounds);
 const peaks=[0,0];
 for(let i=0;i<2;i++)for(const e of buffer.getChannelData(i)){
   if(!Number.isFinite(e))throw Error('Bad PCM');
   peaks[i]=Math.max(peaks[i],Math.abs(e))
 }
 return {peaks,events:sounds.length}
}
