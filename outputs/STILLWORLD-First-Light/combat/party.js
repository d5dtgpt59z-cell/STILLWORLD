// Keyboard journal. Hero IDs are permanent even when their battle slots change.
window.PartyPage=function(c,im,changed){
 'use strict';
 const G=TrailGrowth,{box}=BellPaint(c);
 const kinds=['weapon','armor','gear'];
 const present=G.present;
 function cycle(p,dx){
   const heroes=present(p);
   return heroes[(heroes.indexOf(i)+dx+heroes.length)%heroes.length]
 }
 const isShop=()=>mode==='shop'||mode==='harbor';
 const stock=p=>mode==='harbor'?G.harborStock:G.catalog(p);
 const shops=[
   null,['Nell’s chandlery','chandlery'],['Tansy’s counter','tansyShop'],
   ['Nell’s chandlery','chandlery'],['Linnet’s music shop','luthier'],
   ['Kit’s salvage','salvageShop'],['Ivo’s stationers','quillShop'],['Kit’s outfitter','salvageShop']
 ];
 const outposts={9:7,10:2,11:3,13:6,15:7};
 const shopFor=p=>shops[mode==='harbor'?1:outposts[p.voyage]||p.voyage||2]||shops[7];
 const merchant=p=>shopFor(p)[0];
 let i=0,row=1,side=0,bag=null,msg='',readOnly=false,mode='training',confirm=false,counter=null,bench=0;
 function open(lock,page='training',first){
   if(first!==undefined)i=first;
   counter=null;selectPage(lock,page);art?.reset()
 }
 function selectPage(lock,page){
   readOnly=lock;bag=null;msg='';side=0;mode=page;confirm=false;bench=0;
   if(isShop())i=0;
   row=page==='training'?1:0
 }
 function state(){return {hero:i,row,side,bag,readOnly,mode,confirm,bench}}
 function choices(p,kind){
   return [-1,...(kind==='gear'?p.bag:p.pack).map((_,j)=>j)
     .filter(j=>kind==='gear'||G.wares[p.pack[j]].kind===kind&&(G.wares[p.pack[j]].owner??i)===i)
     .filter(j=>!(p.voyage>=8)||!p[kind].includes(j)||present(p).includes(p[kind].indexOf(j)))]
 }
 function equipment(p,kind,slot){
   if(slot<0)return null;
   if(kind==='gear'){
     const [name,info,icon,stats]=G.items[p.bag[slot]];
     return {kind,name,info,icon,stats}
   }
   return G.wares[p.pack[slot]]
 }
 // Only travelers present on this stretch of road can hand over an item.
 // Keep prices and ownership visible when the former party is separated.
 function worn(p,owner){
   const bound=G.wares[p.pack[row]]?.owner;
   if(bound!==undefined)return 'Personal weapons cannot be sold.';
   if(owner<0)return '';
   if(!present(p).includes(owner))return 'Wait for the wearer to return.';
   return 'Press 2 to unequip before selling.'
 }
 function trainingBlock(p,id,j){
   const mask=p.skills[id],tree=G.trees[id];
   if(G.has(mask,j))return G.has(mask,j+2)?'Refund '+tree[j+2][0]+' first.':'';
   if(j>=2&&!G.has(mask,j-2))return 'Learn '+tree[j-2][0]+' first.';
   if(G.spent(mask)<G.points(p))return '';
   const next=G.nextPoint(p);
   return next?'Refund a point or reach Lv. '+next+'.':'Refund another skill first.'
 }
 // A handled key has one sound, selected after the rules accept or refuse it.
 // Returning false leaves both closing the journal and its sound to the host.
 function feedback(cue){
   window.GameEffects?.play(cue);
   return true
 }
 function trade(p,ok,dx,dy,back,tab){
   if(back){
     if(!confirm)return false;
     confirm=false;return feedback('back')
   }
   if(!confirm){
     if(dx){side=1-side;row=0}
     const count=side?p.pack.length:stock(p).length;
     if(count)row=(row+dy+count)%count;
     if(tab)i=cycle(p,1)
     if(dx||tab||dy&&count)return feedback('cursor')
   }
   if(!ok)return true;
   const id=(side?p.pack:stock(p))[row],a=G.wares[id];
   if(!a)return feedback('reject');
   msg=side?worn(p,p[a.kind].indexOf(row)):G.canBuy(p,id,i);
   if(msg){confirm=false;return feedback('reject')}
   if(!confirm){confirm=true;return feedback('accept')}
   confirm=false;
   if(side){
     if(!G.sell(p,row))return feedback('reject');
     msg='Sold '+a.name+' for '+Math.floor(a.price/2)+' coins.';
     row=Math.min(row,Math.max(0,p.pack.length-1))
   }else{
     if(!G.buy(p,id,i))return feedback('reject');
     msg=a.kind==='supply'?'One more tonic each battle.':a.name+' equipped.'
   }
   changed();
   return feedback('coin')
 }
 function key(k,p){
   const ok=['KeyE','Space','Enter','KeyZ','NumpadEnter'].includes(k);
   const dx=+(k==='KeyD')-+(k==='KeyA'),dy=+(k==='KeyS')-+(k==='KeyW');
   const back=k==='KeyX'||k==='Escape',tab=k==='Tab';
   msg='';
   syncHero(p);
   if(ok&&readOnly)return feedback('reject');
   if(isShop()){
     if(k==='Digit2'&&!confirm){
       const owner=side&&p.pack.length?p[G.wares[p.pack[row]].kind].indexOf(row):-1;
       if(owner>=0&&!present(p).includes(owner)){msg=worn(p,owner);return feedback('reject')}
       counter={side,row,mode};
       if(owner>=0)i=owner;
       selectPage(readOnly,'gear');
       if(owner>=0)row=kinds.indexOf(G.wares[p.pack[counter.row]].kind);
       return feedback('page')
     }
     return trade(p,ok,dx,dy,back,tab)
   }
   if(back){
     if(bag!==null){bag=null;return feedback('back')}
     if(counter){
       const prev=counter,hero=i;
       open(readOnly,prev.mode);i=hero;row=prev.row;side=prev.side;return feedback('back')
     }
     return false
   }
   if(p.pack&&G.partySize(p)>2&&['Digit1','Digit2','Digit3'].includes(k)){
     if(k==='Digit3'&&G.reserve(p)<0)return feedback('reject');
     selectPage(readOnly,['training','gear','lineup'][Number(k[5])-1]);
     return feedback('page')
   }
   if(mode==='lineup'){
     const waiting=G.reserves(p);
     if(waiting.length>1){
       row=(row+dx+3)%3;
       bench=(bench+dy+Number(tab)+waiting.length)%waiting.length
     }else row=(row+dx+dy+Number(tab)+3)%3;
     if(ok){
       if(p.trip&&row===0)return feedback('reject');
       const old=p.lineup[row];
       if(G.swap(p,row,waiting[bench])){
         i=p.lineup[row];bench=G.reserves(p).indexOf(old);
         msg='Slot '+(row+1)+' changed.';changed();
         return feedback('equip')
       }
       return feedback('reject')
     }
     return dx||dy||tab?feedback('cursor'):true
   }
   if(tab){i=cycle(p,1);bag=null;return feedback('page')}
   if(bag!==null){
     const kind=mode==='gear'?kinds[row]:'gear',slots=choices(p,kind);
     bag=slots[(slots.indexOf(bag)+dx+dy+slots.length)%slots.length];
     if(ok){
       const same=p[kind][i]===bag;
       if(!G.equip(p,i,bag,kind))return feedback('reject');
       changed();bag=null;
       return feedback(same?'accept':'equip')
     }
     return dx||dy?feedback('cursor'):true
   }
   if(mode==='gear'){
     row=(row+dy+3)%3;i=cycle(p,dx);
     if(ok){bag=p[kinds[row]][i];return feedback('accept')}
     return dx||dy?feedback(dx?'page':'cursor'):true
   }
   if(dy)row=(row+dy+4)%4;
   if(dx){if(!row)i=cycle(p,dx);else side=1-side}
   if(ok){
     if(!row){bag=p.gear[i];return feedback('accept')}
     const j=(row-1)*2+side,m=p.skills[i];
     if(G.train(p,i,j)){
       changed();
       return feedback(G.has(m,j)?'back':'pickup')
     }
     msg=trainingBlock(p,i,j);
     return feedback('reject')
   }
   return dx||dy?feedback(dx&&!row?'page':'cursor'):true
 }
 function syncHero(p){
   if(!present(p).includes(i))i=present(p)[0];
   if(G.partySize(p)===2&&mode==='training')selectPage(readOnly,'gear')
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
   if(a.icon||a.kind==='supply')return BellIcon(c,BellIcon.itemKey(a.name,a.icon||'tonic'),x,y);
   const shape=shapes[G.wares.indexOf(a)];
   for(const [u,v] of shape)box(x+u-1,y+v-1,3,3,'#090918');
   for(const [u,v,col] of shape)box(x+u,y+v,1,1,col)
 }
 let art;
 function tick(dt,reduced){art?.tick(dt,reduced)}
 function draw(p,practice=false){
   syncHero(p);
   art??=PartyArt(c,im);
   art.draw({p,i,row,side,bag,msg,readOnly,mode,confirm,counter,bench,practice,choices,equipment,stock,merchant,icon,worn,trainingBlock})
 }
 return {draw,key,open,state,tick}
};
