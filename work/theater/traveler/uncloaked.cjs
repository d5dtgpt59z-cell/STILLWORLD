'use strict';
const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs'),vm=require('vm');
const root='../../../outputs/STILLWORLD-First-Light/theater/';
const w={window:{}},out=process.argv[2]||'review';
vm.runInNewContext(fs.readFileSync(root+'traveler/layers.js','utf8'),w);
const {walk,hold}=w.window.VennApproach;
let images={};
function reg(o){for(let p of o){if(p.src)images[p.src]=null;if(p.children)reg(p.children)}}reg(walk);reg(hold);
const property=(value,f,def=0,step=false)=>{
 if(!Array.isArray(value))return value??def;
 if(!value.length)return def;
 for(let i=0;i<value.length;i++){
  const [F,V,easing]=value[i];
  if(F===f||F>f&&!i)return V;
  if(F<f)continue;
  const [start,s]=value[i-1];
  if(step||easing==='step')return s;
  let p=(f-start)/(F-start);if(easing==='ease')p=p*p*(3-2*p);return s+(V-s)*p
 }
 return value[value.length-1][1]
};
function draw(g,arr,t){
 for(const p of arr){
  if(['venn-cloak','venn-scarf'].includes(p.id))continue; if(t<(p.from||0)||t>=(p.to||1e3))continue;
  g.save();g.translate(Math.round(property(p.x,t)),Math.round(property(p.y,t)));g.rotate(property(p.rotation,t)*Math.PI/180);
  let sc=property(p.scale,t,1);g.scale(sc,sc);
  g.globalAlpha*=property(p.opacity,t,1);
  g.translate(-(p.px||0),-(p.py||0));
  if(p.children)draw(g,p.children,t);
  else if(p.sheet){
    const {width:w,height:h,columns:n}=p.sheet,i=property(p.cel,t,0,true);
    g.drawImage(images[p.src],(i%n)*w,Math.floor(i/n)*h,w,h,0,0,w,h);
  } else g.drawImage(images[p.src],0,0);
  g.restore();
 }
}
function display(f,full=false){
 const a=createCanvas(full?600:276,280),g=a.getContext('2d');
 g.imageSmoothingEnabled=false;
 let grad=g.createLinearGradient(0,30,0,270);
 grad.addColorStop(0,'#f2ad6d');grad.addColorStop(.46,'#ffcf8c');
 grad.addColorStop(.85,'#8e7a83');grad.addColorStop(1,'#27203e');
 g.fillStyle=grad;g.fillRect(0,0,a.width,a.height);
 if(full){for(let x=2;x<600;x+=10) {g.fillStyle=x%50===2?'#bc9b7a':'#875a60';g.fillRect(x,268,1,x%50===2?10:5)}}
 let secs=f/24;
 const travel=secs<5.9?secs*45:secs<6.8?5.9*45+20.25*(1-((6.8-secs)/.9)**2):5.9*45+20.25;
 g.translate(183+(full?Math.round(travel):0),266);draw(g,f<180?walk:hold,f<180?f:f-180);return a
}
(async()=>{
 for (const file in images)images[file]=await loadImage(root+file);
 let list=process.argv[3]?.split(',').map(Number)||[12,17,21,25,29,34,38,42,47,51,55,60,68,75,85,100,110,120,141,154,162,179,205,288];
 if(out==='raw'){for(let i=0;i<396;i++)process.stdout.write(display(i,true).data());return}
 const N=Math.min(5,list.length),scale=list.length===1?3:1;
 const c=createCanvas(276*N*scale,280*Math.ceil(list.length/N)*scale),g=c.getContext('2d');
 g.imageSmoothingEnabled=false;g.scale(scale,scale);
 list.forEach((f,i)=>{g.drawImage(display(f),(i%N)*276,Math.floor(i/N)*280);g.fillStyle='#433e53';g.font='12px Helvetica';g.fillText(''+f,(i%N)*276+3,Math.floor(i/N)*280+15)});
 fs.writeFileSync(out+'.png',c.toBuffer('image/png'));
})();
