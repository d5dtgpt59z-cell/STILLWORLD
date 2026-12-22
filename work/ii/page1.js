// Keyboard journal. Hero IDs are permanent even when their battle slots change.
window.PartyPage=function(c,im,changed){
 'use strict';
 const G=TrailGrowth,P=BellPaint(c);
 const {frame,cut,words,centered,box,rhomb,star,ruby,gold,cream,grad,brass}=P;
 const blue='#95f3e4',mist='#c1c8e0',muted='#9aa3c1',red='#ff937b',line='#b78a5d88';
 const names=['Venn','Sable','Pip','Morrow'],ids=['venn','sable','pip','morrow'];
 const cols=['#fcaa74','#6cebf1','#ffdc7e','#bcf499'];
 const labels={weapon:'Weapon',armor:'Armor',gear:'Accessory',supply:'Supply'};
 const kinds=['weapon','armor','gear'];
 const width=s=>RidgeType.width(s,1);
 let i=0,row=1,side=0,bag=null,msg='',readOnly=false,mode='training',confirm=false;
 function open(lock,page='training'){
   readOnly=lock;bag=null;msg='';side=0;mode=page;confirm=false;
   if(page==='shop')i=0;
   row=page==='training'?1:0
 }
 function state(){return {hero:i,row,side,bag,readOnly,mode,confirm}}
 function choices(p,kind){
   return [-1,...(kind==='gear'?p.bag:p.pack).map((_,j)=>j)
     .filter(j=>kind==='gear'||G.wares[p.pack[j]].kind===kind)]
 }
 function equipment(p,kind,slot){
   if(slot<0)return null;
   if(kind==='gear'){
     const [name,info,icon,stats]=G.items[p.bag[slot]];
     return {kind,name,info,icon,stats}
   }
   return G.wares[p.pack[slot]]
 }
 function trade(p,ok,dx,dy,back,tab){
   if(back){
     if(!confirm)return false;
     confirm=false;return true
   }
   if(!confirm){
     if(dx){side=1-side;row=0}
     const count=side?p.pack.length:G.wares.length;
     if(count)row=(row+dy+count)%count;
     if(tab)i=(i+1)%p.skills.length
   }
   if(!ok||readOnly)return true;
   const a=G.wares[side?p.pack[row]:row];
   if(!a)return true;
   msg=side?(p[a.kind].includes(row)?'Unequip it in Gear before selling.':''):G.canBuy(p,row,i);
   if(msg){confirm=false;return true}
   if(confirm){
     if(side){
       if(G.sell(p,row)){
         msg='Sold '+a.name+' for '+Math.floor(a.price/2)+' coins.';
         row=Math.min(row,Math.max(0,p.pack.length-1));changed()
       }
     }else if(G.buy(p,row,i)){
       msg=a.kind==='supply'?'One more tonic each battle.':a.name+' equipped on '+names[i]+'.';
       changed()
     }
   }
   confirm=!confirm;
   return true
 }
 function key(k,p){
   const ok=['KeyE','Space','Enter','KeyZ','NumpadEnter'].includes(k);
   const dx=+(k==='KeyD')-+(k==='KeyA'),dy=+(k==='KeyS')-+(k==='KeyW');
   const back=k==='KeyX'||k==='Escape',tab=k==='Tab';
   msg='';
   if(!member(p))i=0;
   if(mode==='shop')return trade(p,ok,dx,dy,back,tab);
   if(back){
     if(bag!==null){bag=null;return true}
     return false
   }
   if(p.chapter2&&['Digit1','Digit2','Digit3'].includes(k)){
     if(k!=='Digit3'||G.reserve(p)>=0)open(readOnly,['training','gear','lineup'][Number(k[5])-1]);
     return true
   }
   if(mode==='lineup'){
     row=(row+dx+dy+Number(tab)+3)%3;
     if(ok&&!readOnly&&G.swap(p,row)){i=p.lineup[row];changed()}
     return true
   }
   if(tab){i=(i+1)%p.skills.length;bag=null;return true}
   if(bag!==null){
     const kind=mode==='gear'?kinds[row]:'gear',slots=choices(p,kind);
     bag=slots[(slots.indexOf(bag)+dx+dy+slots.length)%slots.length];
     if(ok&&!readOnly){G.equip(p,i,bag,kind);changed();bag=null}
     return true
   }
   if(mode==='gear'){
     row=(row+dy+3)%3;i=(i+dx+p.skills.length)%p.skills.length;
     if(ok&&!readOnly)bag=p[kinds[row]][i];
     return true
   }
   if(dy)row=(row+dy+4)%4;
   if(dx){if(!row)i=(i+dx+p.skills.length)%p.skills.length;else side=1-side}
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
 function member(p){return i<p.skills.length}
 function wrap(s,x,y,limit,col){
   let wordsSoFar='';
   for(const w of s.split(' ')){
     if(wordsSoFar&&width(wordsSoFar+' '+w)>limit){words(wordsSoFar,x,y,col);y+=21;wordsSoFar=''}
     wordsSoFar+=(wordsSoFar?' ':'')+w
   }
   if(wordsSoFar)words(wordsSoFar,x,y,col)
 }
 function select(x,y,w,h){
   cut(x-2,y-2,w+4,h+4,5,'#f3bc62');
   cut(x,y,w,h,4,grad(y,h,['#74413b','#452332']));
   box(x+7,y,w-14,1,cream);ruby(x,y+h/2,6)
 }
 function portrait(hero,x,y,w,h,local=false){
   const pic=local?im.underbough:im.meadow;
   c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
   c.imageSmoothingEnabled=true;
   const zone=local?pic.width*.45:725;
   c.drawImage(pic,(pic.width-zone)*[.02,.5,.97,.7][hero],local?pic.height*.2:18,zone,
     Math.min(zone*h/w,pic.height*.8),x,y,w,h);
   c.imageSmoothingEnabled=false;
   box(x,y,w,h,grad(y,h,['#0b0c2166','#1b153217','#0c112acb']));
   c.translate(x+Math.round(w/2),y);c.scale(-1,1);
   const size=Math.min(w,h+8);
   c.drawImage(im[ids[hero]+'0'],-Math.round(size/2),-1,size,size);
   c.restore();
   box(x,y+h-1,w,1,brass);box(x,y,w,1,brass)
 }
 function wallet(p){
   const value=p.coins+' coins',x=889-width(value)-18;
   rhomb(x,56,9,'#582c20');rhomb(x,55,9,brass);rhomb(x,54,7,gold);
   rhomb(x,54,5,'#bd7839');star(x,54,4,cream);words(value,889,47,gold,1,'right')
 }
 function header(p,practice){
   box(0,0,960,540,'#050316b8');frame(34,21,892,498);
   if(mode==='shop'){
     words('Tansy’s counter',69,48,gold,2);
     for(let n=0;n<2;n++){
       const x=426+n*137;
       if(side===n){cut(x-57,39,114,33,4,'#854333b5');rhomb(x-44,55,3,gold);rhomb(x+44,55,3,gold)}
       centered(n?'Sell':'Buy',x,47,side===n?cream:mist,1,2)
     }
     wallet(p)
   }else if(p.chapter2){
     for(const [n,page] of ['training','gear','lineup'].entries()){
       if(n===2&&G.reserve(p)<0)continue;
       const x=147+165*n,on=page===mode;
       if(on){cut(x-74,39,148,33,4,'#854333b5');rhomb(x-62,55,3,gold);rhomb(x+62,55,3,gold)}
       centered((n+1)+'  '+['Training','Gear','Lineup'][n],x,47,on?cream:mist,1,2)
     }
     wallet(p)
   }else{
     words(practice?'PRACTICE':'THE PARTY',69,49,gold,2);
     for(let n=0;n<3;n++){
       const x=303+n*144;
       if(n===i){cut(x-62,40,124,34,5,'#854333b5');rhomb(x-53,57,3,cols[n]);rhomb(x+53,57,3,cols[n])}
       centered(names[n],x,49,n===i?cream:mist,1,2)
     }
     words('Tab   Switch hero',888,49,blue,1,'right')
   }
   box(63,84,832,1,line);box(63,462,832,1,line)
 }
 function footer(help){centered(help,480,480,gold)}
 function attributes(p,hero){
   const u=BellBattle.rules.party[hero],b=G.stats(p,hero);
   return {hp:u[1]+b.hp,power:u[3]+b.power,haste:b.haste,guard:b.guard+36}
 }
 function compare(p,kind,a,x,y,w){
   const prev=equipment(p,kind,p[kind][i]);
   const v=attributes(p,i),keyNames={hp:'Max HP',power:'Attack',haste:'Gauge speed',guard:'After Guard'};
   const keys=kind==='weapon'?['power','haste']:kind==='armor'?['hp','guard']:Object.keys(keyNames);
   for(const k of keys){
     const old=v[k],next=old-(prev?.stats[k]||0)+(a?.stats[k]||0);
     if(old===next&&kind==='gear')continue;
     const suffix=['haste','guard'].includes(k)?'%':'',prefix=k==='haste'?'+':'';
     words(keyNames[k],x,y,mist);
     words(prefix+old+suffix,x+w-120,y,cream,1,'right');
     words('>',x+w-92,y,brass);words(prefix+next+suffix,x+w,y,next===old?cream:next>old?blue:red,1,'right');
     y+=26
   }
 }
 function icon(a,x,y){
   BellIcon(c,a.icon||({weapon:'attack',armor:'guard',supply:'tonic'})[a.kind],x,y)
 }
 function shop(p){
   const fromPack=side===1,count=fromPack?p.pack.length:G.wares.length;
   const a=G.wares[fromPack?p.pack[row]:row],start=Math.max(0,Math.min(count-7,row-3));
   box(499,97,1,352,line);
   words(fromPack?'Pack':'Goods',72,103,gold,2);
   words(fromPack?'Return':'Price',470,103,gold,1,'right');
   if(!count){
     words('No equipment to sell yet.',72,158,cream);
     wrap('Tansy buys spare weapons and armor for half the price you paid.',72,204,383,mist)
   }
   for(let j=start;j<Math.min(start+7,count);j++){
     const b=G.wares[fromPack?p.pack[j]:j],y=134+(j-start)*45;
     const owner=fromPack?p[b.kind].indexOf(j):-1,focused=row===j;
     if(focused)select(68,y,405,37);else cut(68,y,405,37,4,'#232a43');
     icon(b,82,y+8);
     words(b.name,115,y+10,focused?gold:cream);
     words(owner>=0?names[owner]:labels[b.kind],335,y+10,owner>=0?cols[owner]:mist,1,'center');
     words(String(fromPack?Math.floor(b.price/2):b.price),452,y+10,!fromPack&&p.coins<b.price?red:gold,1,'right')
   }
   portrait(i,524,102,368,112,true);
   cut(526,182,109,30,4,'#0b1125e6');words(names[i],538,188,cols[i]);
   if(!a){
     words('Buyback',526,237,gold);words('Accessories stay with the party.',526,274,mist)
   }else{
     words(a.name,526,232,gold,2);
     const owner=fromPack?p[a.kind].indexOf(row):-1;
     words(labels[a.kind],890,232,mist,1,'right');words(a.info,526,260,cream);
     box(526,289,364,1,line);
     if(fromPack){
       words(owner<0?'In your pack.':'Worn by '+names[owner]+'.',526,308,owner<0?blue:cols[owner]);
       words('Half the original price.',526,338,mist)
     }else if(a.kind==='supply'){
       words('Tonics per battle',526,308,mist);
       words((4+p.stock)+'  /  7',888,308,cream,1,'right');
       words('Refills automatically. Final sale.',526,338,muted)
     }else{
       const prev=equipment(p,a.kind,p[a.kind][i]);
       compare(p,a.kind,a,526,301,360);
       words('Wearing   '+(prev?.name||'None'),526,358,mist);
       words('Owned   '+p.pack.filter(id=>G.wares[id]===a).length,889,358,mist,1,'right')
     }
     box(526,389,364,1,line);
     const ask=fromPack?'Sell for '+Math.floor(a.price/2)+' coins?':a.kind==='supply'?'Buy a flask for 10 coins?':
       'Buy for '+a.price+' coins and equip '+names[i]+'?';
     const reason=fromPack?(owner>=0?'Unequip it in Gear before selling.':''):G.canBuy(p,row,i);
     const tip=fromPack?'E   Review sale':a.kind==='supply'?'E   Review purchase':'E   Buy and equip '+names[i];
     wrap(confirm?ask:msg||reason||tip,526,408,362,confirm?gold:reason&&(!msg||msg===reason)?red:blue)
   }
   footer(confirm?'E   Confirm      X   Cancel':'A D   Buy or sell      W S   Item      Tab   Hero      E   Review      X   Leave')
 }
