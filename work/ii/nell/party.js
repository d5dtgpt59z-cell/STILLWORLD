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
 let i=0,row=1,side=0,bag=null,msg='',readOnly=false,mode='training',confirm=false,counter=null;
 function open(lock,page='training'){
   counter=null;selectPage(lock,page)
 }
 function selectPage(lock,page){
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
   msg=side?(p[a.kind].includes(row)?'Press 2 to unequip before selling.':''):G.canBuy(p,row,i);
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
   if(mode==='shop'){
     if(k==='Digit2'&&!confirm){
       counter={side,row};
       const owner=side&&p.pack.length?p[G.wares[p.pack[row]].kind].indexOf(row):-1;
       if(owner>=0)i=owner;
       selectPage(readOnly,'gear');
       if(owner>=0)row=kinds.indexOf(G.wares[p.pack[counter.row]].kind);
       return true
     }
     return trade(p,ok,dx,dy,back,tab)
   }
   if(back){
     if(bag!==null){bag=null;return true}
     if(counter){
       const prev=counter,hero=i;
       open(readOnly,'shop');i=hero;row=prev.row;side=prev.side;return true
     }
     return false
   }
   if(p.chapter2&&['Digit1','Digit2','Digit3'].includes(k)){
     if(k!=='Digit3'||G.reserve(p)>=0)selectPage(readOnly,['training','gear','lineup'][Number(k[5])-1]);
     return true
   }
   if(mode==='lineup'){
     row=(row+dx+dy+Number(tab)+3)%3;
     if(ok&&!readOnly){
       const old=p.lineup[row];
       if(G.swap(p,row)){i=p.lineup[row];msg=names[i]+' is in slot '+(row+1)+'. '+names[old]+' is in reserve.';changed()}
     }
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
   const shop=mode==='shop'&&im.tansyShop;
   const pic=shop||(local?im.underbough:im.meadow);
   c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
   c.imageSmoothingEnabled=true;
   const zone=local?pic.width*.45:725;
   c.drawImage(pic,(pic.width-zone)*[.02,.5,.97,.7][hero],shop?pic.height*.035:local?pic.height*.2:18,zone,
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
 function footer(help){
   centered(counter?help.replace('K   Return','X   Shop'):help,480,480,gold)
 }
 function attributes(p,hero){
   const u=BellBattle.rules.party[hero],b=G.stats(p,hero);
   return {hp:u[1]+b.hp,power:u[3]+b.power,haste:b.haste,guard:b.guard+36}
 }
 function compare(p,kind,a,x,y,w){
   const prev=equipment(p,kind,p[kind][i]);
   const v=attributes(p,i),keyNames={hp:'Max HP',power:'Attack',haste:'Gauge speed',guard:'After Guard'};
   const keys=kind==='weapon'?['power','haste']:['hp','guard'];
   for(const k of keys){
     const old=v[k],next=old-(prev?.stats[k]||0)+(a?.stats[k]||0);
     const suffix=['haste','guard'].includes(k)?'%':'',prefix=k==='haste'?'+':'';
     words(keyNames[k],x,y,mist);
     words(prefix+old+suffix,x+w-120,y,cream,1,'right');
     words('>',x+w-92,y,brass);words(prefix+next+suffix,x+w,y,next===old?cream:next>old?blue:red,1,'right');
     y+=26
   }
 }
 // Weapons and armor use the same 20-pixel grid as the battle commands.
 // An ink rim keeps the sprites readable on the red selection highlight.
 const trims=[
   ['#613542','#95433a','#d77a42','#ffd566','#fff0bb'],
   ['#233462','#266496','#41b7c4','#8cf5e9','#f7f7dd'],
   ['#482653','#893763','#cc4961','#ff9962','#fff3bf']
 ];
 const shapes=[
   `..............32 ...........33432 ..........34321. .........45221.. .....4..34212... .....53.32.2....
     .....453212..... ......4521..33.. .......321253... ......321335.... .....431..45.... ....321....4....
     ...431.......... ..321........... .543............ .32.............`,
   `.........33..... .......34.43.... ......34...43... .....34...44.... ....34...43.35.. ....43..431.23..
     .....34421.34... .....1232145.... ....3454321..... ...344112....... ..3441213....... .34412.123......
     .4312..1234..... .321....2345.... 21........34.... 1...............`,
   `..............45 ............3445 ...........34454 ..........345433 .........345433. .....4..3454331.
     .....543454331.. .....35443331... ......354331.... .....335431..... ....321.343..4.. ...431...35443..
     ..321.....33.... .531............ 343............. 33..............`,
   `...44.....44.... ..453.....354... .35321...12353.. .342321.123243.. .23.2321232.32..
     .13.1232321.31.. ..34454545443... ..33234443233... ..23123432132... ..23223432232...
     ..24224342242... ..43423232434... .3443344433443.. .3233222223323.. ..11.......11...`,
   `...44.....44.... ..4553...3554... .454321.123454.. .3424321234243.. .2312423242132..
     .13.1234321.31.. ..33325552333... ..32435553423... ..24324442342... ..33423232433...
     ..24231213242... ..43323333234... .3543345433453.. .3234322234323.. ..21.......12...`,
   `...344...443.... ..45542124554... .4543421243454.. 354224323422453. 442332454233244.
     333223454322333. .2234334334322.. ..34424442443... ..23235553232... ..12324442321...
     ..33323432333... ..24432323442... .3443344433443.. .3234222224323.. ..11.......11...`
 ].map((art,id)=>art.split(/\s+/).flatMap((row,v)=>Array.from(row,(token,u)=>
   token==='.'?null:[u+2,v+2,trims[id%3][Number(token)-1]]).filter(Boolean)));
 function icon(a,x,y){
   if(a.icon||a.kind==='supply')return BellIcon(c,a.icon||'tonic',x,y);
   const shape=shapes[G.wares.indexOf(a)];
   for(const [u,v] of shape)box(x+u-1,y+v-1,3,3,'#090918');
   for(const [u,v,col] of shape)box(x+u,y+v,1,1,col)
 }
 function shop(p){
   const fromPack=side===1,count=fromPack?p.pack.length:G.wares.length;
   const a=G.wares[fromPack?p.pack[row]:row],start=Math.max(0,Math.min(count-7,row-3));
   box(499,97,1,352,line);
   words(fromPack&&count?'Pack    '+(row+1)+' / '+count:fromPack?'Pack':'Goods',72,103,gold,2);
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
   const owner=fromPack&&a?p[a.kind].indexOf(row):-1,hero=owner>=0?owner:i;
   portrait(hero,524,102,368,112,true);
   cut(526,182,109,30,4,'#0b1125e6');words(names[hero],538,188,cols[hero]);
   if(!a){
     words('Buyback',526,237,gold);words('Accessories stay with the party.',526,274,mist);
     if(msg)words(msg,526,323,blue)
   }else{
     words(a.name,526,232,gold,2);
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
     const reason=fromPack?(owner>=0?'Press 2 to unequip before selling.':''):G.canBuy(p,row,i);
     const tip=fromPack?'E   Review sale':a.kind==='supply'?'E   Review purchase':'E   Buy and equip '+names[i];
     wrap(confirm?ask:msg||reason||tip,526,408,362,confirm?gold:reason&&(!msg||msg===reason)?red:blue)
   }
   footer(confirm?'E   Confirm      X   Cancel':'A D   Buy or sell     W S   Item     Tab   Hero     2   Gear     E   Review     X   Leave')
 }
 function lineup(p){
   const reserve=G.reserve(p),order=G.active(p),prospect=order.slice();
   prospect[row]=reserve;
   words('On the field',76,105,gold,2);
   words('Reserve',794,105,mist,2,'center');
   box(683,100,1,277,line);
   for(const [slot,hero] of [...order,reserve].entries()){
     const x=[70,275,480,706][slot],on=slot===row;
     const col=cols[hero],stats=attributes(p,hero);
     if(on)select(x,144,180,227);else cut(x,144,180,227,5,'#232942');
     portrait(hero,x+3,150,174,121,true);
     centered(names[hero],x+90,281,col,1,2);
     centered(BellBattle.rules.party[hero][6],x+90,307,cream);
     centered('HP '+stats.hp+'    ATK '+stats.power,x+90,341,mist)
   }
   const name=names[order[row]];
   const prompt=readOnly?'Change the lineup between battles.':'E   Send in '+names[reserve]+' for '+name;
   centered(msg||prompt,480,392,readOnly?mist:gold);
   const group=readOnly?order:prospect;
   const links=group.filter(h=>G.has(p.skills[h],1)&&group.includes(G.links[h].with)).map(h=>G.links[h].name);
   const hint=links.length?(readOnly?'Team attacks   ':'After swap   ')+links.join('   ·   '):'The reserve keeps all gear and earns the same XP.';
   centered(msg?'E   Undo swap':hint,480,428,blue);
   footer('W A S D   Pick a slot      1   Training      2   Gear      K   Return')
 }
 function gear(p){
   const kind=kinds[row],item=equipment(p,kind,p[kind][i]);
   words('Equipment',386,103,gold,2);
   words((4+p.stock)+' tonics per fight',885,103,mist,1,'right');
   for(const [j,k] of kinds.entries()){
     const x=386,y=144+62*j,v=equipment(p,k,p[k][i]);
     if(j===row)select(x,y,498,47);else cut(x,y,498,47,5,'#282e48');
     if(v)icon(v,x+17,y+13);else rhomb(x+27,y+23,5,brass);
     words(labels[k],x+58,y+15,mist);words(v?.name||'None',x+470,y+15,j===row?gold:cream,1,'right')
   }
   words(item?.info||(kind==='gear'?'Find accessories by winning battles.':'Visit Tansy to buy equipment.'),386,345,cream);
   box(386,381,496,1,line);
   words(readOnly?'Change your gear between battles.':'E   Choose '+labels[kind].toLowerCase(),386,411,blue)
 }
 function inventory(p){
   const kind=mode==='gear'?kinds[row]:'gear',slots=choices(p,kind);
   const count=kind==='gear'?7:6,index=slots.indexOf(bag),start=Math.max(0,Math.min(slots.length-count,index-3));
   words(({gear:'Accessories',armor:'Armor',weapon:'Weapons'})[kind],386,103,gold,2);
   words((index+1)+' / '+slots.length,886,103,blue,1,'right');
   for(let n=start;n<Math.min(slots.length,start+count);n++){
     const slot=slots[n],y=136+(n-start)*34,v=equipment(p,kind,slot),owner=v?p[kind].indexOf(slot):-1;
     if(slot===bag)select(385,y,498,30);
     if(v)icon(v,398,y+5);
     words(v?v.name:'No '+labels[kind].toLowerCase(),432,y+7,slot===bag?gold:cream);
     if(owner>=0)words(names[owner],865,y+7,cols[owner],1,'right')
   }
   const owner=bag>=0?p[kind].indexOf(bag):-1;
   const item=equipment(p,kind,bag);
   if(kind==='gear')words(item?item.info:'Remove the current accessory.',386,389,cream);
   else{
     box(386,349,497,1,line);
     compare(p,kind,item,386,362,497)
   }
   words(owner>=0&&owner!==i?'Swap with '+names[owner]+'.':p[kind][i]===bag?'Currently equipped.':'E   Confirm      X   Cancel',386,423,blue)
 }
 function draw(p,practice=false){
   if(!member(p))i=0;
   header(p,practice);
   if(mode==='shop')return shop(p);
   if(mode==='lineup')return lineup(p);
   const lv=G.level(p.xp),m=p.skills[i],points=lv-G.spent(m),col=cols[i];
   const unit=BellBattle.rules.party[i],b=G.stats(p,i),xpNext=G.thresholds[lv],item=G.items[p.bag[p.gear[i]]];
   portrait(i,63,98,275,167,p.chapter2);
   if(G.reserve(p)===i){
     cut(65,232,100,30,4,'#0b1125e6');words('Reserve',76,238,cream)
   }
   words(names[i],66,279,col,2);words('Level '+lv,334,279,gold,1,'right');
   words('XP',66,308,mist);words(p.xp+(xpNext?' / '+xpNext:'   MAX'),334,308,cream,1,'right');
   box(67,330,266,5,'#090d1b');
   box(67,330,Math.round(266*(xpNext?(p.xp-G.thresholds[lv-1])/(xpNext-G.thresholds[lv-1]):1)),5,col);
   words('HP '+(unit[1]+b.hp),66,348,cream);
   words('ATK '+(unit[3]+b.power),334,348,cream,1,'right');
   words('Gauge   '+(unit[2]/(1+b.haste/100)).toFixed(2)+' s',66,374,mist);
   if(mode==='training'){
     if(row===0)select(65,403,270,43);else cut(65,403,270,43,4,'#282e48');
     if(item)BellIcon(c,item[2],77,414);else rhomb(87,424,5,brass);
     words(item?item[0]:'Equip accessory',108,416,row===0?gold:cream)
   }else{
     words('After Guard',66,406,mist);words((36+b.guard)+'%',334,406,cream,1,'right');
     const slot=p.lineup.indexOf(i);
     words(slot<0?'Reserve':'Battle slot   '+(slot+1),66,432,col)
   }
   box(358,96,1,353,'#ad834872');
   if(bag!==null)inventory(p);
   else if(mode==='gear')gear(p);
   else{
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
     const hint=row&&side&&!G.active(p).includes(G.links[i].with)?partner+' must be active for this move.':action;
     words(readOnly?'Change skills and gear between battles.':msg||hint,386,423,msg?red:blue)
   }
   footer(bag!==null?'W S   Select       E   Equip       X   Back':
     'W S   Row      '+(mode==='gear'?'':'A D   '+(row?'Branch':'Hero')+'      ')+(p.chapter2?'Tab   Hero      ':'')+
       (readOnly?'View only':'E   Choose')+'      K   Return')
 }
 return {draw,key,open,state}
};
