// Keyboard journal. Hero IDs are permanent even when their battle slots change.
window.PartyPage=function(c,im,changed){
 'use strict';
 const G=TrailGrowth,P=BellPaint(c);
 const {frame,cut,words,centered,box,rhomb,star,ruby,gold,cream,grad,brass}=P;
 const blue='#95f3e4',mist='#c1c8e0',muted='#9aa3c1',red='#ff937b',line='#b78a5d88';
 const names=['Venn','Sable','Pip','Morrow','Orrik','Vesper','Noll','Hush'],ids=names.map(n=>n.toLowerCase());
 const cols=['#fcaa74','#6cebf1','#ffdc7e','#bcf499','#ffca85','#efb6ff','#ceafff','#efcf98'];
 const labels={weapon:'Weapon',armor:'Armor',gear:'Accessory',supply:'Supply'};
 const kinds=['weapon','armor','gear'];
 const width=s=>RidgeType.width(s,1);
 const isShop=()=>mode==='shop'||mode==='harbor';
 const stock=p=>mode==='harbor'?G.harborStock:G.catalog(p);
 const shops=[
   null,['Nell’s chandlery','chandlery'],['Tansy’s counter','tansyShop'],
   ['Nell’s chandlery','chandlery'],['Linnet’s music shop','luthier'],
   ['Kit’s salvage','salvageShop'],['Ivo’s stationers','quillShop'],['Kit’s outfitter','salvageShop']
 ];
 const shopFor=p=>shops[mode==='harbor'?1:p.voyage||2];
 const merchant=p=>shopFor(p)[0];
 let i=0,row=1,side=0,bag=null,msg='',readOnly=false,mode='training',confirm=false,counter=null,bench=0;
 function open(lock,page='training'){
   counter=null;selectPage(lock,page)
 }
 function selectPage(lock,page){
   readOnly=lock;bag=null;msg='';side=0;mode=page;confirm=false;bench=0;
   if(isShop())i=0;
   row=page==='training'?1:0
 }
 function state(){return {hero:i,row,side,bag,readOnly,mode,confirm,bench}}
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
     const count=side?p.pack.length:stock(p).length;
     if(count)row=(row+dy+count)%count;
     if(tab)i=(i+1)%G.partySize(p)
   }
   if(!ok||readOnly)return true;
   const id=(side?p.pack:stock(p))[row],a=G.wares[id];
   if(!a)return true;
   msg=side?(p[a.kind].includes(row)?'Press 2 to unequip before selling.':''):G.canBuy(p,id,i);
   if(msg){confirm=false;return true}
   if(confirm){
     if(side){
       if(G.sell(p,row)){
         msg='Sold '+a.name+' for '+Math.floor(a.price/2)+' coins.';
         row=Math.min(row,Math.max(0,p.pack.length-1));changed()
       }
     }else if(G.buy(p,id,i)){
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
   syncHero(p);
   if(isShop()){
     if(k==='Digit2'&&!confirm){
       counter={side,row,mode};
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
       open(readOnly,prev.mode);i=hero;row=prev.row;side=prev.side;return true
     }
     return false
   }
   if(p.pack&&G.partySize(p)>2&&['Digit1','Digit2','Digit3'].includes(k)){
     if(k!=='Digit3'||G.reserve(p)>=0)selectPage(readOnly,['training','gear','lineup'][Number(k[5])-1]);
     return true
   }
   if(mode==='lineup'){
     const waiting=G.reserves(p);
     if(waiting.length>1){
       row=(row+dx+3)%3;
       bench=(bench+dy+Number(tab)+waiting.length)%waiting.length
     }else row=(row+dx+dy+Number(tab)+3)%3;
     if(ok&&!readOnly){
       const old=p.lineup[row];
       if(G.swap(p,row,waiting[bench])){
         i=p.lineup[row];bench=G.reserves(p).indexOf(old);
         msg=names[i]+' is in slot '+(row+1)+'. '+names[old]+' is in reserve.';changed()
       }
     }
     return true
   }
   if(tab){i=(i+1)%G.partySize(p);bag=null;return true}
   if(bag!==null){
     const kind=mode==='gear'?kinds[row]:'gear',slots=choices(p,kind);
     bag=slots[(slots.indexOf(bag)+dx+dy+slots.length)%slots.length];
     if(ok&&!readOnly){G.equip(p,i,bag,kind);changed();bag=null}
     return true
   }
   if(mode==='gear'){
     row=(row+dy+3)%3;i=(i+dx+G.partySize(p))%G.partySize(p);
     if(ok&&!readOnly)bag=p[kinds[row]][i];
     return true
   }
   if(dy)row=(row+dy+4)%4;
   if(dx){if(!row)i=(i+dx+G.partySize(p))%G.partySize(p);else side=1-side}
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
 function syncHero(p){
   if(i>=G.partySize(p))i=0;
   if(G.partySize(p)===2&&mode==='training')selectPage(readOnly,'gear')
 }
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
 function portrait(hero,x,y,w,h,p){
   const local=p.chapter2||isShop();
   const shop=(isShop()||p.voyage)&&im[shopFor(p)[1]];
   const pic=shop||(local?im.underbough:im.meadow);
   c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
   c.imageSmoothingEnabled=true;
   const zone=local?pic.width*.45:725;
   c.drawImage(pic,(pic.width-zone)*[.02,.5,.97,.7,.22,.87,.58,.32][hero],shop?pic.height*.035:local?pic.height*.2:18,zone,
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
   if(isShop()){
     words(merchant(p),69,48,gold,2);
     for(let n=0;n<2;n++){
       const x=426+n*137;
       if(side===n){cut(x-57,39,114,33,4,'#854333b5');rhomb(x-44,55,3,gold);rhomb(x+44,55,3,gold)}
       centered(n?'Sell':'Buy',x,47,side===n?cream:mist,1,2)
     }
     wallet(p)
   }else if(G.partySize(p)===2){
     words('Gear',69,49,gold,2);words('Tab   Switch hero',280,49,blue);wallet(p)
   }else if(p.pack){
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
   ['#482653','#893763','#cc4961','#ff9962','#fff3bf'],
   ['#552a27','#a7592c','#e3912c','#ffe06a','#ffffd4'],
   ['#39206c','#6f47ad','#a880ee','#edc0ff','#fcf6ff'],
   ['#263860','#32748b','#3dc5b9','#b8f9eb','#fffbe5'],
   ['#25204b','#424574','#617bc1','#b0bcf3','#e6f5ff'],
   ['#6e2530','#c84e2d','#ff8b33','#ffdb61','#ffffcf']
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
     ..33323432333... ..24432323442... .3443344433443.. .3234222224323.. ..11.......11...`,
   // 6 uses the battle tonic icon. The bay pair share the same brass trim.
   null,
   `..........54.... .......4..43..4. .......45444443. .......4511133.. ......451...132. ....44541...1333
     ....33341...1322 ......34311133.. .....4533333331. ....45321132121. ...45321..32.... ..45321.........
     .45321.......... 45321........... 3321............ .11.............`,
   `......444....... ....453334...... ...45321133..... ...431...23..... ..442....123....
     .453322223341... 45333345533321.. 33244213244321.. 32432134134421.. .3432143214321..
     .34321142143.1.. .4432153214331.. 45432114214431.. 343214432143321. 33..111211..21..`,
   // The blade has twin tines. The matching coat carries a descending sash.
   `.............5.. ............54.. ...........54..5 ..........54..54 .........54..54. ........54..54..
     .......543354... ....5..43343.... ....4532332..... .....45321...... .....3444....... ....432.43......
     ...432...4...... ..432........... .542............ .32.............`,
   `....54....45.... ...4534..4354... ..453434434354.. .45323455432354.
     4532213443122354 3322214334322233 ..242143432142.. ..242154321342.. ..243543214342..
     ..244432143342.. ..443214321342.. .4432143321443.. .4321434321432.. .3214334321432..
     .2143243243212.. ..11..111..11...`,
   // Pearl Quay. A curved hook and a breastplate of scalloped shell.
   `............454. ...........43.53 ...........41.42 ...........3432.
     .......45..431.. .......435431... .......43.432... .......43..32...
     ........44332... ....34..3432.... ....4544321..... ...433312.......
     ..431..1........ .431............ 541............. 22..............`,
   `....53....35.... ...4542332454... .35452344325453. 4434543443454344
     3223345445433223 2132334554332312 .13232544523231. ..423234432324..
     ..342324423243.. ..233223322332.. ..123332233321.. ..233345543332..
     .34423244232443. .32243422434223. .11222333322211. ....11111111....`,
   // Orison. The blade splits at the nib. Mail hangs under a high collar.
   `............3445 ..........343454 .........3345432 .........2454332
     .......25454332. .......3454332.. .......453422... ......454321....
     .....452222..... ..4.45111....... ..343........... ..3542..........
     .432342......... 431..33......... 32.............. 1...............`,
   `...554....455... ...4533223354... ...4345445434... .34432233223443.
     4533423443243354 4423342442433244 3313323553233133 1123433443343211
     ..234233332432.. ..243222222342.. ..332345543233.. ..524323323425..
     .44232322323244. .343232..232343. .222321..123222. .11221....12211.`,
   // The Spindle. Sunburst spearhead and articulated plate.
   `............5..5 ............4354 ...........34543 ........4.345433
     ........34454321 .........454331. ......5454432... .......454213...
     .......342..34.. ......432....... .....432........ ....432.........
     ...432.......... ..532........... .432............ 532.............`,
   `....54....45.... ...4323443234... ..443432234344.. .54323455432345.
     4432345555432344 3223443553443223 .12334544543321. ..223435534322..
     ..433245542334.. ..343322223343.. ..223433334322.. ..334445544433..
     .34422344322443. .33234322343233. .122232..232221. ..1121....1211..`
 ].map((art,id)=>art?.split(/\s+/).flatMap((row,v)=>Array.from(row,(token,u)=>
   token==='.'?null:[u+2,v+2,trims[id>=7?(id-1)>>1:id%3][Number(token)-1]]).filter(Boolean)));
 function icon(a,x,y){
   if(a.icon||a.kind==='supply')return BellIcon(c,a.icon||'tonic',x,y);
   const shape=shapes[G.wares.indexOf(a)];
   for(const [u,v] of shape)box(x+u-1,y+v-1,3,3,'#090918');
   for(const [u,v,col] of shape)box(x+u,y+v,1,1,col)
 }
 function shop(p){
   const fromPack=side===1,list=fromPack?p.pack:stock(p),count=list.length;
   const id=list[row],a=G.wares[id],start=Math.max(0,Math.min(count-7,row-3));
   box(499,97,1,352,line);
   words((fromPack?'Pack':'Goods')+((fromPack&&count||count>7)?'    '+(row+1)+' / '+count:''),72,103,gold,2);
   words(fromPack?'Return':'Price',470,103,gold,1,'right');
   if(!count){
     words('No equipment to sell yet.',72,158,cream);
     wrap('Spare weapons and armor sell for half the price you paid.',72,204,383,mist)
   }
   for(let j=start;j<Math.min(start+7,count);j++){
     const b=G.wares[list[j]],y=134+(j-start)*45;
     const owner=fromPack?p[b.kind].indexOf(j):-1,focused=row===j;
     if(focused)select(68,y,405,37);else cut(68,y,405,37,4,'#232a43');
     icon(b,82,y+8);
     words(b.name,115,y+10,focused?gold:cream);
     words(owner>=0?names[owner]:labels[b.kind],335,y+10,owner>=0?cols[owner]:mist,1,'center');
     words(String(fromPack?Math.floor(b.price/2):b.price),452,y+10,!fromPack&&p.coins<b.price?red:gold,1,'right')
   }
   if(!fromPack&&mode==='harbor'){
     box(72,293,395,1,line);
     words('Nell',72,313,gold,2);
     const advice=[
       '“I wrap those in the same leather we use on the oars. Try it with wet hands.”',
       '“Go on, bend at the waist. See? The reeds give a little. That’s the trick.”',
       '“I’ll fill it for you. The stopper’s tied on. Lost enough of those overboard.”'
     ];
     wrap(advice[row],72,349,386,mist)
   }
   const owner=fromPack&&a?p[a.kind].indexOf(row):-1,hero=owner>=0?owner:i;
   portrait(hero,524,102,368,112,p);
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
     const reason=fromPack?(owner>=0?'Press 2 to unequip before selling.':''):G.canBuy(p,id,i);
     const tip=fromPack?'E   Review sale':a.kind==='supply'?'E   Review purchase':'E   Buy and equip '+names[i];
     wrap(confirm?ask:msg||reason||tip,526,408,362,confirm?gold:reason&&(!msg||msg===reason)?red:blue)
   }
   footer(confirm?'E   Confirm      X   Cancel':'A D   Buy or sell     W S   Item     Tab   Hero     2   Gear     E   Review     X   Leave')
 }
 function lineup(p){
   const waiting=G.reserves(p),many=waiting.length>1;
   const reserve=waiting[bench],order=G.active(p),prospect=order.slice();
   prospect[row]=reserve;
   words('On the field',76,105,gold,2);
   if(many){
     words('In reserve',620,105,blue,2);
     words((bench+1)+' / '+waiting.length,886,105,mist,1,'right')
   }else words('Reserve',794,105,mist,2,'center');
   box(many?600:683,100,1,277,line);
   const w=many?164:180;
   for(const [slot,hero] of (many?order:[...order,reserve]).entries()){
     const x=many?70+slot*174:[70,275,480,706][slot],on=slot===row;
     const col=cols[hero],stats=attributes(p,hero);
     if(on)select(x,144,w,227);else cut(x,144,w,227,5,'#232942');
     portrait(hero,x+3,150,w-6,121,p);
     centered(names[hero],x+w/2,281,col,1,2);
     centered(BellBattle.rules.party[hero][6],x+w/2,307,cream);
     centered('HP '+stats.hp+'    ATK '+stats.power,x+w/2,341,mist)
   }
   if(many)for(const [slot,hero] of waiting.entries()){
     const compact=waiting.length>=4;
     const h=[0,0,108,69,56,44][waiting.length],gap=compact?waiting.length===5?7:8:10;
     const y=(compact?132:144)+slot*(h+gap),on=slot===bench;
     const stats=attributes(p,hero),x=619,s=h-8,pw=compact?58:s,tx=x+pw+15;
     const top=compact?Math.round((h-37)/2):h>70?14:11;
     if(on)cut(x-2,y-2,277,h+4,6,blue);
     cut(x,y,273,h,4,on?grad(y,h,['#23545a','#172e42']):'#242b47');
     portrait(hero,x+4,y+4,pw,s,p);
     if(on)rhomb(x,y+h/2,5,blue);
     words(names[hero],tx,y+top,cols[hero],2);
     const role=BellBattle.rules.party[hero][6];
     if(h>70)words(role,tx,y+43,cream);else words(role,881,y+top,cream,1,'right');
     words('HP '+stats.hp+'   ATK '+stats.power,tx,y+(compact?top+20:h-31),mist)
   }
   const name=names[order[row]];
   const prompt=readOnly?'Change the lineup between battles.':'E   Send in '+names[reserve]+' for '+name;
   centered(msg||prompt,480,392,readOnly?mist:gold);
   const group=readOnly?order:prospect;
   const links=group.filter(h=>G.has(p.skills[h],1)&&group.includes(G.links[h].with)).map(h=>G.links[h].name);
   const hint=links.length?(readOnly?'Team attacks   ':'After swap   ')+links.join('   ·   '):'Travelers in reserve keep their gear and share XP.';
   centered(msg?'E   Undo swap':hint,480,428,blue);
   footer((many?'A D   Field slot      W S   Reserve':'W A S D   Pick a slot')+'      1   Training      2   Gear      K   Return')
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
   words(item?.info||(kind==='gear'?'Find accessories by winning battles.':'Visit '+(p.chapter2?merchant(p):'Nell’s chandlery')+' to buy equipment.'),386,345,cream);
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
   syncHero(p);
   header(p,practice);
   if(isShop())return shop(p);
   if(mode==='lineup')return lineup(p);
   const lv=G.level(p.xp),m=p.skills[i],points=lv-G.spent(m),col=cols[i];
   const unit=BellBattle.rules.party[i],b=G.stats(p,i),xpNext=G.thresholds[lv],item=G.items[p.bag[p.gear[i]]];
   portrait(i,63,98,275,167,p);
   if(G.reserves(p).includes(i)){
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
     'W S   Row      '+(mode==='gear'?'':'A D   '+(row?'Branch':'Hero')+'      ')+(p.pack?'Tab   Hero      ':'')+
       (readOnly?'View only':'E   Choose')+'      K   Return')
 }
 return {draw,key,open,state}
};
