global.window=global;global.TideUI={};global.TideActors={stepDistance:()=>28};
require('../../../outputs/STILLWORLD-First-Light/journey.js');
const keys=new Set();let visited=false;
const api={keys,im:{district:{width:1672,height:941}},flag:k=>visited,mark:k=>visited=true,say:(k,cb)=>cb(),ok:k=>k==='KeyE',done:()=>{},tip:()=>{},step(){}};
function check(id,seq){
  visited=false;
  let s=window.Journey(api,id),ticks=0;
  for(let item of seq.split(' ')){
   if(item==='!'){
    console.log("press",s.state().near);s.key("KeyE");continue
   }
   const [_,k,n]=item.match(/^([wasd]+)(\d+)$/);
   for(let key of k)keys.add("Key"+key.toUpperCase());
   for(let j=0;j<+n;j++)s.tick(.05);
   ticks+=Number(n);
   keys.clear();
   const {x,y,near}=s.state();console.log(id,item,Math.round(x),Math.round(y),near);
  }
  console.log(ticks/20)
}
check('coast','a98 wa7 a44 ! a49 !')
check('east','s30 as40 s12 sd15 d38 sd13 d38 sd10 d48 ! w19 aw23 w62 d39 sd13 d75 !')
check('north','a78 aw13 a40 w36 ! w24 aw19 a18 !')
