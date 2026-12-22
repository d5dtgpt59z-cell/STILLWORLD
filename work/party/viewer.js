(() => {
'use strict';
const $=s=>document.querySelector(s), {actors,grid,frames,clips}=db;
const sets=Object.keys(grid),titles=['Portraits','Turnarounds','Field','Battle'];
const art={},motion=window.matchMedia('(prefers-reduced-motion: reduce)');
let kind='portrait',who=-1,frame=0,selected='south',playing=false,phase=0,actual=false,timer=null,canvases=[],thumbs=[];
const capital=s=>s.split('-').map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join(' ');
function fit(){
 $('#archive').style.transform='scale('+Math.min(innerWidth/1536,innerHeight/900)+')';
}
addEventListener('resize',fit);fit();
function el(tag,cn,label){
 const node=document.createElement(tag);node.className=cn||'';
 if(label!=null)node.textContent=label;return node;
}
function button(label,fn,parent,cn){
 const b=el('button',cn,label);b.onclick=fn;parent.append(b);return b;
}
function pressed(b,v){b.setAttribute('aria-pressed',String(v))}
function type(str,size,spacing=1,gold=false){
 const n=el('canvas','pixel');n.setAttribute('role','img');n.setAttribute('aria-label',str);
 n.width=RidgeType.width(str,spacing)+2;n.height=20;
 n.style.height=size*20+'px';n.style.width=size*n.width+'px';
 const c=n.getContext('2d'),g=c.createLinearGradient(0,1,0,16);
 g.addColorStop(0,'#fff7d9');g.addColorStop(.43,gold?'#ffdd91':'#fff1cb');g.addColorStop(1,gold?'#e8934c':'#ecc086');
 RidgeType.draw(c,str,1,3,'#0b0819',spacing);
 RidgeType.draw(c,str,0,1,g,spacing);return n;
}
function image(id,box,index,live){
 const [cols,w,h]=grid[kind],n=el('canvas','art'+(w<200?' small':''));
 n.width=w;n.height=h;n.style.width=Math.round(w*box/h)+'px';n.style.height=box+'px';
 const c=n.getContext('2d');c.imageSmoothingEnabled=false;
 const sheet=art[id][kind];
 function paint(i){
  c.clearRect(0,0,w,h);c.drawImage(sheet,(i%cols)*w,Math.floor(i/cols)*h,w,h,0,0,w,h);
  n.dataset.cel=frames[kind][i];n.setAttribute('aria-label',id+' — '+capital(n.dataset.cel));
 }
 paint(index);if(live)canvases.push(paint);
 return n;
}
function show(i){
 if(!animated()&&who===-1)Array.from($("#playbar").children).forEach((b,j)=>pressed(b,i===j));
 frame=i;
 canvases.forEach(paint=>paint(i));
 if(who>=0){
  const actor=actors[who];
  thumbs.forEach((b,n)=>pressed(b,i===n));
  $('#pose').textContent=kind==='battle'&&frame===5?actor.action:capital(frames[kind][i])+(kind==='turnaround'&&i===1?' · '+actor.profile:'');
 }
}
function animated(){return kind==='field'||kind==='battle'}
function refreshPlay(){
 if(!animated())return;
 $('#toggle').textContent=playing?'Ⅱ  Pause':'▶  Play';
 $('#toggle').title='Space';
 Array.from($('#playbar').children).slice(1).forEach(b=>pressed(b,b.dataset.clip===selected));
}
function schedule(){
 const clip=clips[kind][selected];
 show(clip.frames[phase]);
 timer=setTimeout(()=>{phase=(phase+1)%clip.frames.length;schedule()},clip.ms[phase]);
}
function play(key=selected){
 clearTimeout(timer);playing=true;phase=0;selected=key;refreshPlay();schedule();
}
function stop(){
 clearTimeout(timer);timer=null;playing=false;refreshPlay();
}
function toggle(){
 if(!animated())return;
 if(playing){stop();return}
 const clip=clips[kind][selected];
 phase=Math.max(0,clip.frames.indexOf(frame));playing=true;refreshPlay();schedule();
}
function setFrame(n){
 stop();n=(n+frames[kind].length)%frames[kind].length;
 if(kind==='field')selected=frames.field[n].split('-')[0];
 if(kind==='battle')selected=['skill','guard','hit','fall','skill','skill','skill','win'][n];
 refreshPlay();show(n);
}
function gallery(){
 const list=$('#gallery');list.replaceChildren();
 const height={portrait:267,field:250,battle:264,turnaround:267}[kind];
 actors.forEach((a,i)=>{
  const b=button('',()=>inspect(i),list,'tile');
  b.setAttribute('aria-label',a.name+' · '+a.role);b.title='Inspect '+a.name+' ('+(i+1)+')';
  b.style.setProperty('--accent',a.color);
  const title=el('span','actorTitle');title.append(type(a.name,1.65,2));
  b.append(image(a.id,height,frame,true),title,el('span','role',kind==='battle'?a.action:a.role));
 });
}
function detail(){
 const a=actors[who],idx=sets.indexOf(kind),sz=[558,573,480,522][idx],cols=[3,3,6,4][idx];
 $('#inspect').style.setProperty('--accent',a.color);
 $('#mainCel').replaceChildren(image(a.id,actual&&kind!=='turnaround'?grid[kind][2]:sz,frame,true));
 $('#actual').hidden=kind==='turnaround';
 $('#actual').textContent=actual?'Fit':'1×';
 $('#actual').title=actual?'Enlarge preview':'One source pixel per archive pixel';
 $('#page').textContent=String(who+1).padStart(2,'0')+' / 08';
 $('#identity').replaceChildren(type(a.name,3,2,true),el('span','role',a.role));
 $('#bio').textContent=a.description;
 $('#res').textContent=grid[kind].slice(1,3).join(' × ')+' px';
 $('#label').textContent=['Expressions','Model views','Walking cycle','Battle poses  ·  '+a.action][idx];
 const list=$('#thumbs');list.replaceChildren();list.style.setProperty('--cols',cols);
 thumbs=frames[kind].map((pose,i)=>{
  const b=button('',()=>setFrame(i),list,kind);
  const tag=kind==='field'?['Idle','A','B'][i%3]:capital(pose);
  const name=kind==='field'?['S','W','N','E'][Math.floor(i/3)]+' · '+tag:tag;
  b.setAttribute('aria-label',capital(pose));b.title=capital(pose);
  b.append(image(a.id,[104,240,73,97][idx],i,false),el('span','',name));
  return b;
 });
 const strip=$('#swatches');strip.replaceChildren();$('#color').textContent='';
 for(const hex of a.palette){
  const b=button('',()=>$('#color').textContent=hex.toUpperCase(),strip);
  b.style.background=hex;b.title=hex;b.setAttribute('aria-label','Show '+hex);b.onfocus=b.onmouseenter=b.onclick;
 }
}
function render(){
 const start=playing,restore=phase;
 clearTimeout(timer);canvases=[];thumbs=[];
 [...$('nav').children].forEach((b,i)=>pressed(b,sets[i]===kind));
 const all=who===-1,has=animated();
 $('#inspect').hidden=all;$('#gallery').hidden=!all;$('#paging').hidden=all;$('#castKeys').hidden=!all;
 $('#collection').hidden=has||all;$('#playbar').hidden=!has&&!all;
 $('#playbar').classList.toggle('labels',!has);
 $('#hint').innerHTML=all?'<span class="keys"><kbd>←</kbd><kbd>→</kbd> Change set</span>':'<span class="keys"><kbd>←</kbd><kbd>→</kbd> Frame</span><span class="keys"><kbd>Esc</kbd> Back</span>';
 if(all)gallery();else detail();
 if(has){
  const p=$('#playbar');p.replaceChildren();
  button('',toggle,p).id='toggle';
  for(const key of Object.keys(clips[kind])){
   const b=button(key==='skill'?'Signature':capital(key),()=>play(key),p);
   b.dataset.clip=key;
  }
  refreshPlay();
 }else if(all){
  const p=$('#playbar');p.replaceChildren();
  frames[kind].forEach((name,i)=>button(capital(name),()=>setFrame(i),p));
 }
 if(start&&has){phase=restore;schedule()}else show(frame);
}
function set(k){
 if(k===kind)return;
 clearTimeout(timer);kind=k;phase=0;frame=0;
 selected=kind==='battle'?'skill':'south';playing=animated()&&!motion.matches;render();
}
function inspect(i){who=i;render()}
function shift(delta){inspect((who+delta+actors.length)%actors.length)}
function flip(delta){set(sets[(sets.indexOf(kind)+delta+4)%4])}
function back(){
 if(who===-1){set('portrait');return}
 const i=who;inspect(-1);$('#gallery').children[i].focus({preventScroll:true});
}
function setup(){
 const download=(name,url)=>{const a=document.createElement('a');a.href=url;a.download=name+'.png';document.body.append(a);a.click();a.remove()};
 $('#actual').onclick=()=>{actual=!actual;render()};
 $('#sheet').onclick=()=>{const id=actors[who].id;download(id+'-'+kind,images[id][kind])};
 $('#save').onclick=()=>{const id=actors[who].id;download(id+'-'+kind+'-'+frames[kind][frame],$('#mainCel canvas').toDataURL('image/png'))};
 $('#logo').prepend(type('STILLWORLD',2.4,5,true));$('#logo').onclick=()=>{who=-1;if(kind==='portrait')render();else set('portrait')};
 sets.forEach((k,i)=>{const b=button('',()=>set(k),$('nav'));b.setAttribute('aria-label',titles[i]);b.append(type(titles[i],1.32,1))});
 $('#back').onclick=back;$('#prev').onclick=()=>shift(-1);$('#next').onclick=()=>shift(1);
 addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  const k=e.key;
  if(/^[1-8]$/.test(k))inspect(Number(k)-1);
  else if(k==='Escape')back();
  else if(k==='ArrowRight'||k==='ArrowLeft'){
   const d=k==='ArrowRight'?1:-1;
   if(who<0||e.shiftKey)flip(d);else setFrame(frame+d);
  }else if(k==='ArrowDown'||k==='ArrowUp'){
   const d=k==='ArrowDown'?1:-1;
   if(who>=0)shift(d);else if(!$('#gallery').contains(document.activeElement))$('#gallery').children[0].focus();
   else $('#gallery').children[([...$('#gallery').children].indexOf(document.activeElement)+4)%8].focus();
  }else if(k===' '&&animated())toggle();
  else if(kind==='field'&&('wasd'.split('').includes(k.toLowerCase())))play(({w:'north',a:'west',s:'south',d:'east'})[k.toLowerCase()]);
  else if(k==='Enter'&&who===-1&&document.activeElement===document.body)inspect(0);
  else return;
  e.preventDefault();
 });
 render();$('#err').hidden=true;document.body.dataset.ready='true';
}
const queue=[];
for(const a of actors){
 const items=art[a.id]={};
 for(const k of sets){
  const img=items[k]=new Image();
  queue.push(new Promise((ok,bad)=>{img.onload=ok;img.onerror=bad;img.src=images[a.id][k]}));
 }
}
Promise.all(queue).then(setup).catch(e=>{$('#err').textContent='The character archive could not load.';console.error(e)});
})();
