// A keyboard page in the field journal. Inventory slots identify individual
// copies, so trading a bell never takes another copy out of circulation.
window.PartyPage=function(c,im,changed){
 const G=TrailGrowth,P=BellPaint(c);
 const {frame,cut,words,centered,box,rhomb,star,ruby,gold,cream,grad,brass}=P;
 const blue='#95f3e4',mist='#c1c8e0',muted='#9aa3c1',dark='#101328',red='#ff937b';
 const names=['Venn','Sable','Pip'],ids=['venn','sable','pip'];
 const cols=['#fcaa74','#6cebf1','#ffdc7e'];
 const width=s=>RidgeType.width(s,1);
 let i=0,row=1,side=0,bag=null,msg='',readOnly=false;
 function open(lock){
    readOnly=lock;bag=null;msg='';row=1;side=0
 }
 function state(){return {hero:i,row,side,bag,readOnly}}
 function key(k,p){
   const ok=['KeyE','Space','Enter','KeyZ','NumpadEnter'].includes(k);
   const dx=+(k==='KeyD')-+(k==='KeyA'),dy=+(k==='KeyS')-+(k==='KeyW');
   msg='';
   if(k==='KeyX'||k==='Escape'){
     if(bag!==null){bag=null;return true}
     return false
   }
   if(k==='Tab'){i=(i+1)%3;bag=null;return true}
   if(bag!==null){
     const n=p.bag.length+1;
     if(dx||dy)bag=(bag+1+dx+dy+n)%n-1;
     if(ok){
       G.equip(p,i,bag);changed();bag=null
     }
     return true
   }
   if(dy)row=(row+dy+4)%4;
   if(dx){if(!row)i=(i+dx+3)%3;else side=1-side}
   if(ok&&!readOnly){
     if(!row)bag=p.gear[i];
     else{
       const j=(row-1)*2+side,m=p.skills[i];
       if(G.train(p,i,j))changed();
       else msg=G.has(m,j)?'Return the skill below this one first.':j>=2&&!G.has(m,j-2)?'Learn '+G.trees[i][j-2][0]+' first.':'Earn a level or return a skill for a point.'
     }
   }
   return true
 }
 function wrap(s,x,y,limit,col){
   let line='';
   for(const w of s.split(' ')){
     if(line&&width(line+' '+w)>limit){words(line,x,y,col);y+=21;line=''}
     line+=(line?' ':'')+w
   }
   if(line)words(line,x,y,col)
 }
 function select(x,y,w,h){
   cut(x-2,y-2,w+4,h+4,5,'#f3bc62');
   cut(x,y,w,h,4,grad(y,h,['#74413b','#452332']));
   box(x+7,y,w-14,1,cream);ruby(x,y+h/2,6)
 }
 function scene(){
   const x=63,y=98,w=275,h=167,pic=im.meadow;
   c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
   c.imageSmoothingEnabled=true;
   c.drawImage(pic,[15,630,1160][i],18,725,440,x,y,w,h);
   c.imageSmoothingEnabled=false;
   box(x,y,w,h,grad(y,h,['#0b0c2166','#1b153217','#0c112acb']));
   c.translate(203,y+68);c.scale(-1,1);
   c.drawImage(im[ids[i]+'0'],-85,-69,173,173);
   c.restore();
   box(x,y+h-1,w,1,brass);box(x,y,w,1,brass)
 }
 function draw(p,practice=false){
   const lv=G.level(p.xp),m=p.skills[i],points=lv-G.spent(m),col=cols[i];
   const unit=BellBattle.rules.party[i],b=G.bonuses(p)[i],xpNext=G.thresholds[lv],id=p.bag[p.gear[i]],item=G.items[id];
   box(0,0,960,540,'#050316b8');frame(34,21,892,498);
   words(practice?'PRACTICE':'THE PARTY',69,49,gold,2);
   for(let n=0;n<3;n++){
     const x=303+n*144;
     if(n===i){cut(x-62,40,124,34,5,'#854333b5');rhomb(x-53,57,3,cols[n]);rhomb(x+53,57,3,cols[n])}
     centered(names[n],x,49,n===i?cream:mist,1,2)
   }
   words('Tab   Switch hero',888,49,blue,1,'right');
   box(63,84,832,1,'#b78a5d88');scene();
   words(names[i],66,279,col,2);words('Level '+lv,334,279,gold,1,'right');
   words('XP',66,308,mist);words(p.xp+(xpNext?' / '+xpNext:'   MAX'),334,308,cream,1,'right');
   box(67,330,266,5,'#090d1b');
   box(67,330,Math.round(266*(xpNext?(p.xp-G.thresholds[lv-1])/(xpNext-G.thresholds[lv-1]):1)),5,col);
   words('HP '+(unit[1]+b.hp),66,348,cream);
   words('ATK '+(unit[3]+b.power),334,348,cream,1,'right');
   words('Gauge   '+(unit[2]/(1+b.haste/100)).toFixed(2)+' s',66,374,mist);
   if(row===0)select(65,403,270,43);else cut(65,403,270,43,4,'#282e48');
   if(item)BellIcon(c,item[2],77,414);else rhomb(87,424,5,brass);
   words(item?item[0]:'Equip accessory',108,416,row===0?gold:cream);
   box(358,96,1,353,'#ad834872');
   if(bag!==null){
     words('Accessories',386,103,gold,2);words('E   Equip',886,103,blue,1,'right');
     const start=Math.max(-1,Math.min(p.bag.length-7,bag-3));
     for(let n=start;n<Math.min(p.bag.length,start+7);n++){
       const y=136+(n-start)*34,v=G.items[p.bag[n]],owner=n>=0?p.gear.indexOf(n):-1;
       if(n===bag)select(385,y,498,30);
       if(v)BellIcon(c,v[2],398,y+5);
       words(v?v[0]:'No accessory',432,y+7,bag===n?gold:cream);
       if(owner>=0)words(names[owner],865,y+7,cols[owner],1,'right')
     }
     const owner=bag>=0?p.gear.indexOf(bag):-1;
     words(bag<0?'Remove the current accessory.':G.items[p.bag[bag]][1],386,389,cream);
     words(owner>=0&&owner!==i?'Swap accessories with '+names[owner]+'.':p.gear[i]===bag?'Currently equipped.':'E   Confirm      X   Cancel',386,423,blue)
   }else{
     words('Training',386,103,gold,2);
     words(points+' '+(points===1?'point':'points')+' left',885,103,points?blue:mist,1,'right');
     const partner=names[G.links[i].with];
     centered(unit[6],501,143,col);centered('With '+partner,765,143,cols[G.links[i].with]);
     for(let j=0;j<6;j++){
       const x=386+(j%2)*263,y=176+Math.floor(j/2)*58,owned=G.has(m,j),on=row&&j===(row-1)*2+side;
       const accessible=j<2||G.has(m,j-2);
       if(j>=2){box(x+116,y-15,2,15,accessible?col:'#535674');rhomb(x+117,y-8,3,accessible?col:'#626381')}
       if(on)select(x,y,234,41);
       else cut(x,y,234,41,5,owned?'#194348':accessible?'#293250':'#14182d');
       if(owned)star(x+19,y+20,7,blue);
       else{rhomb(x+19,y+20,6,accessible?brass:'#575977');rhomb(x+19,y+20,4,'#131527')}
       words(G.trees[i][j][0],x+37,y+13,on?gold:owned?blue:accessible?cream:muted)
     }
     const j=(row-1)*2+side,owned=G.has(m,j);
     const desc=row?G.trees[i][j][1].replace('once per battle',G.has(m,5)?'twice per battle':'once per battle'):item?item[1]+'.':'Wear one accessory. Each item can be worn by one hero.';
     box(385,351,501,1,'#9d724782');wrap(desc,386,366,496,cream);
     const action=!row?'E   Choose accessory':owned?'E   Return point':j>1&&!G.has(m,j-2)?'Requires '+G.trees[i][j-2][0]:points?'E   Learn for 1 point':'Earn XP to level up or return a point.';
     words(readOnly?'Change skills and gear between battles.':msg||action,386,423,msg?red:blue)
   }
   box(63,462,832,1,'#b78a5d88');
   const help=bag!==null?'W S   Select       E   Equip       X   Back':
     'W S   Row      A D   '+(row?'Branch':'Hero')+(readOnly?'      View only':'      E   Choose')+'      K   Return';
   centered(help,480,480,gold)
 }
 return {draw,key,open,state}
};
