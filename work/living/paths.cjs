const fs=require('fs'),game='../../outputs/STILLWORLD-First-Light/';
global.window=global;global.Path2D=class{lineTo(){}closePath(){}};
eval(fs.readFileSync(game+'living.js','utf8'));eval(fs.readFileSync(game+'towns.js','utf8').replace('return {tick,key,draw,state,points}','return {open}'));
const api={flag:()=>false,im:{bay:{width:1672,height:941},residents:true}};
const town=SliceTown(api,'bay'),scene=LivingScene(api,'bay');
let missed=[],n=0;
for(let i=0;i<3600;i++){
 for(let q of scene.crowd(i/60,{x:0,y:0})){
 if(!town.open(q.x,q.y)){
 n++;
 if(i%10===0&&missed.length<40)missed.push([q.x,q.y])
 }}}
console.log(n,missed)
