 function shop(m,hero,owner){
   const {p,i,row,side,mode,confirm,msg,merchant,stock,icon,equipment}=m;
   const list=side?p.pack:stock(p),id=list[row],a=G.wares[id];
   const price=b=>side?Math.floor(b.price/2):b.price;
   const start=max(0,min(list.length-6,row-2));
   title(merchant(p),315,422,52);wallet(p);
   for(let j=0;j<2;j++){
     const x=432+j*108;
     if(side===j)sweep(2,x-36,102,126,35,-.02);
     type(j?'Sell':'Buy',x,93,side===j?ink:paper,0,84,2)
   }
   if(list.length){
     type((row+1)+' / '+list.length,735,93,soft,1);
     type(side?'Return':'Price',908,93,gold,1)
   }else{
     banner('Your pack is empty',419,193,38,paper,493);
     prose('Spare weapons and armor sell for half the price you paid. Accessories stay with the party.',420,225,463,soft)
   }
   for(let j=start;j<min(start+6,list.length);j++){
     const b=G.wares[list[j]],who=side?p[b.kind].indexOf(j):-1,on=j===row;
     const y=143+(j-start)*34;
     if(on)band(417,y,499,44);
     crest(icon,b,427,y-10);
     type(b.name,465,y-7,on?ink:paper,0,232);
     type(who>=0?names[who]:label[b.kind],711,y-7,on?ink:who>=0?colors[who]:soft,0,120);
     type(String(price(b)),908,y-7,on?ink:!side&&b.price>p.coins?red:gold,1,70,2)
   }
   if(!side&&mode==='harbor'){
     const advice=[
       '“I wrap those in the same leather we use on the oars. Try it with wet hands.”',
       '“Go on, bend at the waist. See? The reeds give a little. That’s the trick.”',
       '“I’ll fill it for you. The stopper’s tied on. Lost enough of those overboard.”'
     ];
     prose(advice[row],422,249,492,soft)
   }
   rule(410,331,519);
   let hint='';
   if(a){
     type(a.info,411,342,paper,0,513);
     if(side){
       type(owner<0?'In your pack':'Worn by '+names[owner],411,376,owner<0?mint:colors[owner]);
       type('Half the original price',411,405,soft);
       if(owner>=0)hint='Press 2 to unequip before selling.'
     }else if(a.kind==='supply'){
       type('Tonics per battle',411,376,soft);
       type((4+p.stock)+' / 7',912,376,paper,1);
       type('Refills automatically. Final sale.',411,405,soft)
     }else{
       const last=equipment(p,a.kind,p[a.kind][i]);
       type('Wearing   '+(last?.name||'None'),411,365,soft,0,340);
       type('Owned   '+p.pack.filter(item=>item===id).length,910,365,soft,1,152);
       compare(p,i,a.kind,a,equipment,411,389,515)
     }
     if(!side)hint=G.canBuy(p,id,i);
     if(confirm)hint=(side?'Sell':'Buy')+' for '+price(a)+' coins'+(side||a.kind==='supply'?'?':' and equip '+names[hero]+'?')
   }
   type(msg||hint||(a?'Review the '+(side?'sale.':'purchase.'):'Choose Buy to see what’s for sale.'),411,447,confirm?gold:!msg&&hint?red:mint,0,510);
   footer(confirm?[['E','Confirm'],['X','Cancel']]:[['W S','Item'],['A D','Buy / Sell'],...(!side?[['Tab','Hero']]:[]),['2','Gear'],...(a?[['E','Review']]:[]),['X','Leave']])
 }
 function lineup(m){
   const {p,row,bench,readOnly,msg}=m;
   const order=G.active(p),waiting=G.reserves(p),next=waiting[bench],current=order[row];
   title('Lineup',286,40,53);
   c.save();c.translate(0,-51);tabs(p,'lineup');c.restore();
   for(const [j,id] of order.entries()){
     const x=8+j*197,y=98,on=row===j,stats=attributes(p,id);
     c.save();slant(x,y,193,214,29);
     print(id,x-4,y,229);
     if(!on)box(x,y,225,215,'#08041f53');
     gradient(x,205,225,110,[[0,'#07051400'],[1,ink]]);c.restore();
     const name=names[id];
     if(on)sweep(0,x-44,294,288,63,-.065);
     headline(name,x+12,289,167,38,-.061,on);
     type(units[id][6],x+19,330,colors[id],0,165);
     type('HP '+stats.hp,x+19,357,paper,0,163);
     type('ATK '+stats.power,x+19,381,soft,0,163)
   }
   badge('Reserve',658,93,gold);
   for(const [j,id] of waiting.entries()){
     const y=148+j*56,on=bench===j,stats=attributes(p,id);
     if(on)band(637,y,290,70);
     c.save();slant(637,y-24,55,49,8);print(id,634,y-28,68);c.restore();
     banner(names[id],711,y+6,23,on?ink:paper,118);
     type('HP '+stats.hp,933,y-7,on?ink:soft,1,96)
   }
   rule(23,417,924);
   const prospect=order.slice();if(!readOnly)prospect[row]=next;
   const links=prospect.filter(h=>G.has(p.skills[h],1)&&prospect.includes(G.links[h].with)).map(h=>G.links[h].name);
   const prompt=readOnly?'Lineup locked during battle.':msg||'Send in '+names[next]+' for '+names[current]+'?';
   type(prompt,30,441,mint,0,455);
   type(links.length?(readOnly?'Team attacks   ':'After swap   ')+links.join('   /   '):'Reserves keep their gear and share XP.',932,441,soft,1,420);
   footer([...(waiting.length>1?[['A D','Field slot'],['W S','Reserve']]:[['W A S D','Field slot']]),...(!readOnly?[['E',msg?'Undo swap':'Swap']]:[]),['K','Back']])
 }
 function draw(m){
   const {p,i,mode,row,side,bag,bench,practice}=m;
   const trade=mode==='shop'||mode==='harbor',offer=trade&&side&&G.wares[p.pack[row]];
   const owner=offer?p[offer.kind].indexOf(row):-1,hero=owner<0?i:owner;
   const section=bag!==null?'inventory':mode,selection=[section,hero,row,side,bag,bench].join('/');
   if(page!==section){age=0;page=section}
   if(previous!==selection){
     if(!previous||previous.split('/')[1]!==String(hero))turn=0;
     focus=0;previous=selection
   }
   c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
   ground();
   if(mode==='lineup')lineup(m);
   else{
     poster(hero);character(p,hero,practice);
     if(trade)shop(m,hero,owner);
     else if(bag!==null)inventory(m);
     else if(mode==='gear')gear(m);
     else training(m)
   }
   c.restore()
 }
 return {draw,tick,reset}
};
