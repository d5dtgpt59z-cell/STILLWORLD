const fs=require('fs'),vm=require('vm'),scope={TideUI:{}};scope.window=scope;
vm.runInNewContext(fs.readFileSync('crossing/games.js','utf8'),scope);
const {CrossingGames}=scope;
for(const hints of [false,true])for(const restart of [false,true])for(const [k,seq] of Object.entries({ballast:'ededde',splice:'eddeaede',twins:'wwdse',press:'deaedde',gears:'edeede',load:'deaedde'})){
 let b={},done=null;
 const get=()=>CrossingGames({keys:new Set(),live(){},fx(){},checkpoint(){},ok:key=>key==='KeyE'},b,solved=>done=solved);
 let game=get();game.open(k);
 let actions=hints?k==='twins'?'rrre':'re'.repeat(14):seq;
 const key=s=>game.key('Key'+s.toUpperCase());
 if(restart&&['ballast','twins','gears'].includes(k)){
   let n=hints&&k!=='twins'?2:1;
   for(const step of actions.slice(0,n))key(step);
   key('x');actions=actions.slice(n);
   b=JSON.parse(JSON.stringify(b));game=get();game.open(k)
 }
 for(const step of actions){if(!game.active())break;key(step)}
 if(done!==k)throw Error('Fail '+JSON.stringify({k,hints,restart,b}));
}
console.log('24 puzzle variants pass');
