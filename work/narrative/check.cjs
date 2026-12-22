const fs=require('fs'),vm=require('vm'),assert=require('assert'),read=f=>fs.readFileSync(f,'utf8'),dir='staging/STILLWORLD-Compact/',g=read(dir+'game.js'),html=read('candidate.html'),keys=JSON.parse(read('qa/keys.json'));
let ctx={window:{},ChapterLines:{},clock:150,stageTime:12,stage:'bough',moveFocus(){},announce(){},fx:{cue(){}},api:{crew:()=>ctx.crew},flag:k=>ctx.flags[k],TrailGrowth:{chapterOf:()=>ctx.n},growth:{},current:()=>({state:()=>({state:'town'})}),tip(){},travel:null};
for(const key of 'paused transition film overlay dialogue combat outing scene notice earned wild'.split(' '))ctx[key]=null;
const run=s=>vm.runInNewContext(s,ctx);
run(html.slice(html.indexOf('  const face = Object.create(null);'),html.indexOf('  window.RidgeType ='))+'this.RidgeType={width};this.glyphs=face;');
run(g.slice(g.indexOf('function storyPages('),g.indexOf('function localLine('))+g.slice(g.indexOf('const voices='),g.indexOf('function press(k)')));
let pages=0, turns=0, checks=0, seen=new Set(), unknown=new Set(),splits=[];
function verify(arr,id){
 assert(arr.length>0);
 for(const p of arr){
  assert(p.speaker&&p.line&&Number.isFinite(p.face),id);
  for(const ch of p.line)if(ch!=='\n'&&!ctx.glyphs[ch])unknown.add(ch);
  const l=p.line.split('\n');assert(l.length<=2&&l.every(t=>ctx.RidgeType.width(t)<=544),id);
 }
}
for(let [id,[file,count]] of Object.entries(keys)){
 if(['game.js','world/depths.js','neighborhoods/stories.js'].includes(file))continue;
 const text=read(dir+file).split(id+':`')[1].split('`')[0];
 ctx.ChapterLines[id]=text;assert.equal(text.split('\n').length,count);
 const p=run("storyPages('"+id+"')");verify(p,id);pages+=p.length;turns+=count;
 if(p.length>count)splits.push(id);
}
for(let n=1;n<=16;n++)for(let branch of [false,true])for(let late of [false,true]){
 ctx.n=n;
 let order=[0,1,2,3,4,5,6,7];
 ctx.crew=n<=6?order.slice(0,n+1+Number(late)):n===7?order:n===8?(late?[2,0]:[2]):order.slice(0,({9:2,10:3,11:4,12:6,13:7}[n]||8)+(late?(n===11?2:1):0));
 ctx.flags={taken:branch,owner:branch,chartPublic:branch,scarf:branch,waited:branch,handRoute:branch,witnessFirst:branch};
 for(let i=0;i<5;i++){
  ctx.dialogue=null;
  let q=run('company()');assert(q,[n,branch,late]);seen.add(q.id);
  if([6,9,10,13,14,16].includes(n)&&!q.id.endsWith('c'))assert(q.id.endsWith(branch?'a':'b'));
  if(q.id==='road02c')assert(branch);
  run('talk()');let p=ctx.dialogue.pages;verify(p,q.id);
  for(let row of p)assert(ctx.crew.includes(run('voices').indexOf(row.speaker)));
  checks++;
 }
}
assert.equal(seen.size,39);
run(read(dir+'neighborhoods/stories.js'));
for(let rec of Object.values(ctx.window.LampStories))for(let k of ['street','room'])assert(rec[k].length===5);
let report={pages,turns,checks,distinctTalk:seen.size,unknown:[...unknown],splits};console.log(report);
fs.writeFileSync('qa/dialogue.json',JSON.stringify(report,null,2));
