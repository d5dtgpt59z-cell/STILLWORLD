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
   centered(readOnly?'Change the lineup between battles.':'E   Send in '+names[reserve]+' for '+name,480,392,readOnly?mist:gold);
   const links=prospect.filter(h=>G.has(p.skills[h],1)&&prospect.includes(G.links[h].with)).map(h=>G.links[h].name);
   centered(links.length?'After swap   '+links.join('   ·   '):'The reserve keeps all gear and earns the same XP.',480,428,blue);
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
   const index=slots.indexOf(bag),start=Math.max(0,Math.min(slots.length-7,index-3));
   words(({gear:'Accessories',armor:'Armor',weapon:'Weapons'})[kind],386,103,gold,2);
   words((index+1)+' / '+slots.length,886,103,blue,1,'right');
   for(let n=start;n<Math.min(slots.length,start+7);n++){
     const slot=slots[n],y=136+(n-start)*34,v=equipment(p,kind,slot),owner=v?p[kind].indexOf(slot):-1;
     if(slot===bag)select(385,y,498,30);
     if(v)icon(v,398,y+5);
     words(v?v.name:'No '+labels[kind].toLowerCase(),432,y+7,slot===bag?gold:cream);
     if(owner>=0)words(names[owner],865,y+7,cols[owner],1,'right')
   }
   const owner=bag>=0?p[kind].indexOf(bag):-1;
   const item=equipment(p,kind,bag);
   words(item?item.info:'Remove the current '+labels[kind].toLowerCase()+'.',386,389,cream);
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
