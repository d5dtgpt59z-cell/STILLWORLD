const im={},G=TrailGrowth,c=document.querySelector('canvas').getContext('2d');
let fight,charge=0,action='',type='',clock=0;
const sounds=[];
Promise.all(Object.entries(assets).map(async([k,url])=>{
  const p=new Image();p.src=url;await p.decode();im[k]=p
})).then(()=>{ChoirArmor(im,'Field');window.done=true});
function start(id){
  const p=G.restore(),chapter=['latch','tidebell'].includes(id)?3:4;
  const sound={reset(){},cue(){},event(type,d){if(['bolt','begin','impact','response'].includes(type)&&!sounds.some(e=>e[1]===type&&e[2].hero===d.hero&&e[2].key===d.key&&e[2].link?.name===d.link?.name))sounds.push([sounds.length*.39,type,{...d},id])}};
  G.beginChapter(p);G.recruit(p);G.beginVoyage(p,3);G.join(p,4);G.swap(p,0,4);
  if(chapter===4){G.beginVoyage(p,4);G.join(p,5);G.swap(p,0,5);G.swap(p,1,4);G.train(p,5,1)}
  G.train(p,4,1);
  const api={im,c,grove:true,voyage:chapter,mode:'wait',keys:new Set(),reduced:location.href.includes('firefox-replay'),sound,bonuses:()=>G.bonuses(p),reward:id=>G.award(p,id)};
  fight=SliceEncounter(api,id,false);
  charge=0;action='';type='';
}
function step(){
 for(let j=0;j<12;j++){
   const s=fight.state();let label;
   if(['win','loss'].includes(s.state)){
     fight.tick(1.42);fight.draw();clock+=1.42;return s.state
   }
   if(s.state==='command'){
     if(action!=='cmd'){fight.draw();action='cmd';return 'menu'+s.actor}
     if(!s.commands&&s.links[0])fight.key('Digit5');
     else fight.key('KeyE');
     action=''
   }
   else if(s.state==='target')fight.key('KeyE');
   fight.tick(.05);clock+=.05;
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
 g.open(['lacewing','choir','ray','whistle'],{...fight.study(),id},{},false);
 g.tick(.72);g.draw();
}
async function music(){
 const buffer=await BattlePreviewAudio(sounds.length*.39+1.4,sounds);
 let peak=0;
 for(let i=0;i<2;i++)for(const e of buffer.getChannelData(i)){if(!Number.isFinite(e))throw Error('Bad PCM');peak=Math.max(peak,Math.abs(e))}
 return {peak,events:sounds.length}
}
