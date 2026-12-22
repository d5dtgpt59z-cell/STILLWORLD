// Party, equipment and trade share a set of hand-lettered plates.
// All selections and mutations belong to PartyPage. This file only presents them.
window.PartyArt=function(c,im){
 'use strict';
 const {max,min,round:R}=Math;
 const {paper,gold,mint,ink,gradient,type,wrap,sweep,banner,keys,cursor,headline}=MenuInk(c,im);
 const G=TrailGrowth,units=BellBattle.rules.party;
 const names=units.map(a=>a[0]),posters=names.map((n,i)=>[0,2].includes(i)?'pause'+n:'poster'+n);
 const colors=['#ff9675','#73efe1','#ffce64','#caf597','#ffb563','#f3b8ff','#98dfff','#f9d497'];
 const soft='#d4d4ea',dim='#a3a1bd',red='#ff957f';
 const kinds=['weapon','armor','gear'];
 const label={weapon:'Weapon',armor:'Armor',gear:'Accessory',supply:'Supply'};
 const empty={weapon:'No weapon',armor:'No armor',gear:'No accessory'};
 const short={weapon:'Weapons',armor:'Armor',gear:'Accessories'};
 const {box,rhomb,star}=BellPaint(c);
 let age=0,turn=0,focus=0,previous='',page='',motion=false;
 const reveal=(time,duration)=>motion?1-(1-min(1,time/duration))**3:1;
 function tick(dt,reduced){
   motion=!reduced;age+=dt;turn+=dt;focus+=dt
 }
 function reset(){previous=page='';age=turn=focus=0;motion=false}
 function prose(str,x,y,width,color=paper){
   const lines=wrap(str,width);
   lines.forEach((line,i)=>type(line,x,y+i*21,color,0,width));
   return lines.length
 }
 function rule(x,y,w,t='#dbb99175'){
   gradient(x,y,w,1,[[0,t],[.8,t],[1,'#6c4b4800']],true)
 }
 function title(s,width=365,x=403,y=56){
   const x0=x+R(18*(1-reveal(age,.16)));
   sweep(1,x0-47,y+12,width+115,75,-.052);
   headline(s,x0,y,width,58,-.045)
 }
 function wallet(p){
   const amount=p.coins+' coins';
   sweep(2,765,43,305,44,-.032);
   type(amount,924,30,ink,1,134,2)
 }
 function band(x,y,w,h){
   const k=reveal(focus,.12);
   sweep(0,x-34-R(10*(1-k)),y+4,w+269,h,-.009);cursor(x-8,y)
 }
 function crest(icon,item,x,y,scale=1,slot){
   c.save();c.imageSmoothingEnabled=false;c.translate(x,y);c.scale(scale,scale);
   BellIcon.socket(c,0,0);
   if(item)icon(item,0,0);
   else{c.globalAlpha*=.47;BellIcon(c,slot==='weapon'?'attack':slot==='armor'?'guard':'lens',0,0)}
   c.restore()
 }
 // All character art is bound by stable hero ID, never by battle position.
 // The full-width pause paintings use their right square for this close-up.
 function print(id,x,y,size){
   const img=im[posters[id]];
   const n=min(img.width,img.height);
   c.drawImage(img,img.width-n,0,n,n,x,y,size,size)
 }
 function slant(x,y,w,h,s){
   c.beginPath();c.moveTo(x+s,y);c.lineTo(x+w+s,y);
   c.lineTo(x+w,y+h);c.lineTo(x,y+h);c.closePath();c.clip()
 }
 function ground(){
   box(0,0,960,540,ink);
   c.save();c.globalAlpha=.68;
   c.drawImage(im.pauseVenn,0,0,422,938,0,0,960,540);c.restore();
   gradient(0,0,960,540,[[0,'#0a081522'],[.53,'#130c2940'],[1,'#050311ed']])
 }
 // Feather each original print into the night sky. The crop always leaves
 // the eyes, jaw and silhouette clear of lettering, even during a page turn.
 const cuts=[[381,0,-18],[388,-7,-4],[365,0,0],[392,-4,-4],[388,-5,-6],[391,-4,-9],[387,-4,0],[385,0,0]];
 const prints=[];
 function poster(id){
   let layer=prints[id];
   if(!layer){
     const [n,x,y]=cuts[id],img=im[posters[id]],edge=min(img.width,img.height);
     layer=document.createElement('canvas');layer.width=n;layer.height=n;
     const b=layer.getContext('2d');
     b.imageSmoothingQuality='high';b.drawImage(img,img.width-edge,0,edge,edge,x,y,n,n);
     b.globalCompositeOperation='destination-in';
     const across=b.createLinearGradient(n+x-(id===2?13:43),0,n+x,0);
     across.addColorStop(0,'black');across.addColorStop(1,'transparent');
     b.fillStyle=across;b.fillRect(0,0,n,n);
     const down=b.createLinearGradient(0,212,0,355);
     down.addColorStop(0,'black');down.addColorStop(.58,'#0009');down.addColorStop(1,'transparent');
     b.fillStyle=down;b.fillRect(0,0,n,n);
     prints[id]=layer
   }
   const dx=R(12*(1-reveal(turn,.19)));
   c.drawImage(layer,-dx,0)
 }
 function badge(s,x,y,color=paper,w=250){
   type(s.toUpperCase(),x,y,color,0,w,2)
 }
 function attributes(p,id){
   const unit=units[id],b=G.stats(p,id);
   return {hp:unit[1]+b.hp,power:unit[3]+b.power,haste:b.haste,guard:36+b.guard}
 }
 const special=(p,i)=>p.clears['vow'+i]?BellBattle.rules.signatures[i]:null;
 const skill=(p,i)=>special(p,i)?.name||units[i][6];
 const left=(p,id)=>G.points(p)-G.spent(p.skills[id]);
 const count=n=>n+(n===1?' pt':' pts');
 function cameo(id,x,y,size){
   c.save();slant(x,y,size-7,size,7);
   print(id,x-size*.27,y-size*.1,size*1.31);c.restore()
 }
 // One shared purse. The trading illustration is independent of the recipient.
 function pack(p){
   sweep(1,-128,317,529,88,-.083);
   headline('Inventory',23,300,304,61,-.068);
   const rows=[['Weapons',p.pack.filter(id=>G.wares[id].kind==='weapon').length],
     ['Armor',p.pack.filter(id=>G.wares[id].kind==='armor').length],
     ['Accessories',p.bag.length],['Tonics per battle',4+p.stock]];
   rows.forEach(([name,n],j)=>{
     type(name,35,348+j*32,soft);type(n+'',338,348+j*32,j===3?mint:paper,1)
   })
 }
 function character(p,id,practice){
   const lv=G.level(p.xp),next=G.thresholds[lv],base=G.thresholds[lv-1],slot=G.active(p).indexOf(id);
   const stats=attributes(p,id),color=colors[id];
   const name=names[id],group=practice?'Practice':slot<0?'Reserve':'Slot '+(slot+1);
   const y=298;
   sweep(1,-128,y+22,529,88,-.083);
   headline(name,23,y+6,282,65,-.068);
   badge(group,35,340,color,146);type('Party Lv. '+lv,339,340,gold,1,152,2);
   type('XP   '+p.xp+(next?' / '+next:''),35,364,paper,0,175);
   type(next?(next-p.xp)+' to Lv. '+(lv+1):'Max level',339,364,soft,1,124);
   box(35,385,304,4,'#4c3a52');box(35,385,R(304*(next?(p.xp-base)/(next-base):1)),4,color);
   if(next){
     // Project through the same rules as the battle. Training and gear
     // stay fixed, so only the coming level's gains appear here.
     const now=G.levelGains(lv),then=G.levelGains(lv+1);
     const gains=['+'+(then.hp-now.hp)+' HP'];
     if(then.power>now.power)gains.push('+'+(then.power-now.power)+' ATK');
     if(G.nextPoint(p)===lv+1)gains.push('+1 point');
     type('Next',35,397,soft);type(gains.join('   /   '),339,397,mint,1,249)
   }
   for(const [x,r,head,value] of [[35,427,'Max HP',stats.hp],[194,427,'ATK',stats.power],
     [35,451,'Gauge',(units[id][2]/(1+stats.haste/100)).toFixed(2)+' s'],[194,451,'After Guard',stats.guard+'%']]){
     type(head,x,r,soft,0,97);type(String(value),x===35?163:339,r,paper,1)
   }
 }
 function footer(list){
   gradient(0,479,960,61,[[0,'#08051ac9'],[1,'#070413']]);
   rule(21,480,939);keys(list,501)
 }
 function tabs(p,mode){
   if(!p.pack||G.partySize(p)<3)return;
   const list=G.reserve(p)<0?['Training','Equipment']:['Training','Equipment','Lineup'];
   list.forEach((s,j)=>{
     const x=[410,577,768][j],active=['training','gear','lineup'][j]===mode;
     if(active){sweep(2,x-31,102,[168,193,151][j],35,-.019)}
     const w=TideUI.keycap(c,String(j+1),x,90);
     type(s,x+w+7,93,active?ink:paper,0,138,1)
   })
 }
 function training(m){
   const {p,i,row,side,readOnly,msg,equipment,icon}=m;
   const mask=p.skills[i],points=left(p,i),next=G.nextPoint(p);
   const buddy=G.links[i].with,partner=names[buddy];
   const item=equipment(p,'gear',p.gear[i]);
   title('Training',310,420);
   type(!points&&!next?'Fully trained':points+' / '+G.points(p)+' pts left',930,23,points?mint:gold,1,190,2);
   type(next?'Next point at Lv. '+next:'All points earned',930,49,soft,1,190);
   tabs(p,'training');
   if(!p.pack)badge('Party   /   '+names[i],421,93,colors[i],478);
   if(!row)band(419,149,494,54);
   crest(icon,item,428,137,1.2);
   type('Accessory',469,141,!row?ink:soft);
   type(item?.name||'None',885,141,!row?ink:paper,1,270,2);
   for(const [j,head] of [skill(p,i),'With '+partner].entries()){
     const x=419+262*j;
     badge(head,x,188,j?colors[buddy]:colors[i],225);rule(x,211,216)
   }
   for(let j=0;j<6;j++){
     const x=417+262*(j%2),y=238+48*Math.floor(j/2),on=j===(row-1)*2+side;
     const learned=G.has(mask,j),available=j<2||G.has(mask,j-2);
     if(j>=2)box(x+10,y-33,1,22,available?'#d5ac66':'#574663');
     if(on){
       sweep(0,x-28,y+3,288,53,-.016);cursor(x-9,y)
     }
     if(learned)star(x+10,y,7,on?'#1a5554':mint);
     else{rhomb(x+10,y,6,on?ink:available?gold:'#76638b');rhomb(x+10,y,4,on?'#ffbe47':ink)}
     type(G.trees[i][j][0],x+30,y-8,on?ink:learned?mint:available?paper:dim,0,192)
   }
   rule(402,364,520);
   const index=(row-1)*2+side,owned=row&&G.has(mask,index);
   const desc=row?G.trees[i][index][1].replace('once per battle',G.has(mask,5)?'twice per battle':'once per battle'):
     item?item.info+'.':'Wear one accessory. Each item can be worn by one hero.';
   prose(desc,404,380,510);
   const block=row&&m.trainingBlock(p,i,index);
   const action=!row?'Choose an accessory':block|| (owned?'Refund one point':'Learn for one point');
   const paired=G.active(p).includes(buddy)&&G.active(p).includes(i);
   const hint=row&&side&&!paired&&!block?action+'   /   Field both heroes to use it.':action;
   type(readOnly?'Skills and gear are locked during battle.':msg||hint,404,446,msg?red:block?gold:mint,0,525);
   footer([['W S','Row'],['A D',row?'Branch':'Hero'],['Tab','Hero'],...(!readOnly&&!block?[['E',row?owned?'Refund':'Learn':'Choose']]:[]),['K','Back']])
 }
 function gear(m){
   const {p,i,row,readOnly,equipment,icon,merchant,counter}=m;
   const kind=kinds[row],item=equipment(p,kind,p[kind][i]);
   title('Equipment',339,420);wallet(p);
   tabs(p,'gear');
   if(G.partySize(p)===2)badge('Lantern Bay   /   Outfitting',420,92,colors[i],474);
   for(const [j,k] of kinds.entries()){
     const y=167+j*73,on=row===j,a=equipment(p,k,p[k][i]);
     if(on)band(415,y,519,85);
     else rule(420,y+32,512,'#ccbcad49');
     crest(icon,a,429,y-18,1.8,k);
     type(label[k],483,y-7,on?ink:soft,0,115);
     const name=a?.name||'None';
     if(on)banner(name,911,y+8,28,ink,287,1);
     else type(name,911,y-7,a?paper:dim,1,289,2)
   }
   type(item?.info||(kind==='gear'?'Win battles to collect accessories.':[8,12,14,16].includes(p.voyage)?'Check the inventory for spare equipment.':'Buy equipment at '+merchant(p)+'.'),409,371,paper,0,517);
   type(readOnly?'Equipment is locked during battle.':'Choose '+(kind==='weapon'?'a weapon':kind==='armor'?'armor':'an accessory')+'.',409,414,mint,0,517);
   type((4+p.stock)+' tonics per battle',409,443,soft,0,238);
   if(G.partySize(p)>2)type(left(p,i)?count(left(p,i))+' for training':G.nextPoint(p)?'Next point at Lv. '+G.nextPoint(p):'Fully trained',925,443,left(p,i)?mint:soft,1,229);
   footer([['W S','Slot'],['A D','Hero'],['Tab','Next hero'],...(!readOnly?[['E','Choose']]:[]),[counter?'X':'K',counter?'Shop':'Back']])
 }
 // The same preview accounts for removing the previous item, for every slot.
 function compare(p,id,kind,item,equipment,x,y,w){
   const old=equipment(p,kind,p[kind][id]),v=attributes(p,id);
   const fields={hp:'Max HP',power:'Attack',haste:'Gauge speed',guard:'After Guard'};
   const keys=Object.keys(fields).filter(k=>(old?.stats[k]||0)!==(item?.stats[k]||0));
   if(!keys.length)return type('No change to stats.',x,y,soft);
   const count=keys.length>2?2:1;
   keys.forEach((k,index)=>{
     const a=v[k],b=a-(old?.stats[k]||0)+(item?.stats[k]||0);
     const u=k==='guard'||k==='haste'?'%':'',col=b>a?mint:b<a?red:paper;
     const step=w/count,px=x+step*(index%count),py=y+Math.floor(index/count)*26;
     const right=px+step-13;
     // Show the net change after taking off the old item. Four effects
     // share the same two rows when an accessory swaps two pairs of stats.
     type(fields[k],px,py,soft,0,step-(count>1?139:230));
     const at=right-(count>1?85:159);
     type(a+u,at,py,paper,1,49);type('>',at+10,py,gold);
     type(b+u,at+78,py,col,1,49);
     if(count===1)type((b>a?'+':'')+(b-a)+u,right,py,col,1,67)
   })
 }
 function inventory(m){
   const {p,i,row,bag,mode,choices,equipment,icon}=m;
   const kind=mode==='gear'?kinds[row]:'gear',slots=choices(p,kind),index=slots.indexOf(bag);
   const start=max(0,min(slots.length-6,index-2));
   title(short[kind],344,418);
   type((index+1)+' / '+slots.length,928,34,gold,1,117,2);
   const picked=equipment(p,kind,bag),owner=bag<0?-1:p[kind].indexOf(bag);
   for(let n=start;n<min(slots.length,start+6);n++){
     const slot=slots[n],a=equipment(p,kind,slot),y=111+(n-start)*39;
     const held=slot<0?-1:p[kind].indexOf(slot),on=slot===bag;
     if(on)band(422,y,489,49);
     crest(icon,a,429,y-10,1,kind);
     type(a?.name||empty[kind],467,y-7,on?ink:paper,0,290,2);
     if(held>=0)type(held===i?'Equipped':names[held],904,y-7,on?ink:colors[held],1,138)
   }
   rule(410,335,520);
   type(picked?.info||'Remove the current '+label[kind].toLowerCase()+'.',411,352,paper,0,513);
   compare(p,i,kind,picked,equipment,411,382,515);
   const worn=equipment(p,kind,p[kind][i]);
   const action=owner>=0&&owner!==i?worn&&worn.owner===undefined?names[owner]+' gets '+worn.name+' in return.':'Take from '+names[owner]+'.':p[kind][i]===bag?'Currently equipped.':bag<0?'Remove '+label[kind].toLowerCase()+'.':'Equip on '+names[i]+'.';
   if(owner>=0&&owner!==i){cameo(owner,410,429,43);type(action,465,443,mint,0,461)}
   else type(action,411,444,mint);
   footer([['W S','Select'],['E',bag<0?'Remove':owner>=0&&owner!==i?'Swap':'Equip'],['X','Cancel']])
 }

 function shop(m,owner){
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
     type(who>=0?'Equipped':label[b.kind],711,y-7,on?ink:who>=0?colors[who]:soft,0,120);
     type(b.owner!==undefined?'Bound':String(price(b)),908,y-7,on?ink:!side&&b.price>p.coins?red:gold,1,70,2)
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
     // Keep the recipient beside their current item. Bound weapons retain
     // an owner even in the pack, and tonics belong to the whole party.
     const subject=a.kind==='supply'?-1:!side?i:owner>=0?owner:a.owner??-1;
     const x=subject<0?411:474;
     if(subject>=0)cameo(subject,409,338,47);
     type(a.info,x,342,paper,0,924-x);
     if(side){
       type(owner<0?'In inventory':'Equipped   /   '+label[a.kind],x,366,owner<0?mint:colors[owner]);
       type(a.owner!==undefined?'Bound to this traveler.':'Half the original price',411,405,soft);
       hint=m.worn(p,owner)
     }else if(a.kind==='supply'){
       type('Tonics per battle',411,376,soft);
       type((4+p.stock)+' / 7',912,376,paper,1);
       type('Refills automatically. Final sale.',411,405,soft)
     }else{
       const last=equipment(p,a.kind,p[a.kind][i]);
       type('Equipped   '+(last?.name||'None'),x,365,soft,0,289);
       type('Owned   '+p.pack.filter(item=>item===id).length,910,365,soft,1,152);
       compare(p,i,a.kind,a,equipment,411,389,515)
     }
     if(!side)hint=G.canBuy(p,id,i);
     if(confirm)hint=(side?'Sell':a.kind==='supply'?'Buy':'Buy and equip')+' for '+price(a)+' coins?'
   }
   const line=msg||hint||(!a?'Choose Buy to see what’s for sale.':side?'Review the sale.':'');
   if(line)type(line,411,443,confirm?gold:hint&&(!msg||hint===msg)?red:mint,0,510);
   footer(confirm?[['E','Confirm'],['X','Cancel']]:[['W S','Item'],['A D','Buy / Sell'],...(!side?[['Tab','Compare']]:[]),['2','Gear'],...(a?[['E','Review']]:[]),['X','Leave']])
 }
 function lineup(m){
   const {p,row,bench,readOnly,msg}=m;
   const order=G.active(p),waiting=G.reserves(p),next=waiting[bench];
   title('Lineup',286,40,53);
   type('Lv. '+G.level(p.xp),357,41,gold,1,84,2);
   c.save();c.translate(0,-51);tabs(p,'lineup');c.restore();
   for(const [j,id] of order.entries()){
     const x=8+j*197,y=98,on=row===j,stats=attributes(p,id);
     c.save();slant(x,y,193,214,29);
     print(id,x-4,y,229);
     if(!on)box(x,y,225,215,'#08041f53');
     gradient(x,205,225,110,[[0,'#07051400'],[1,ink]]);c.restore();
     if(on){sweep(0,x-44,294,288,63,-.065);cursor(x+1,293)}
     headline(skill(p,id),x+12,289,167,38,-.061,on);
     type('Slot '+(j+1)+(j?'':p.trip?'   Quest lead':'   Lead'),x+19,330,colors[id],0,165);
     type('HP '+stats.hp+'    ATK '+stats.power,x+19,357,paper,0,171);
     type(left(p,id)?count(left(p,id))+' free':G.nextPoint(p)?'0 pts free':'Fully trained',x+19,381,left(p,id)?mint:soft,0,163)
   }
   badge('Reserve',658,93,gold);
   for(const [j,id] of waiting.entries()){
     const y=148+j*56,on=bench===j,stats=attributes(p,id);
     if(on){sweep(0,612,y+3,493,63,-.013);cursor(625,y)}
     c.save();slant(637,y-24,55,49,8);print(id,634,y-28,68);c.restore();
     banner(skill(p,id),711,y+6,23,on?ink:paper,110);
     type('HP '+stats.hp,932,y-19,on?ink:paper,1,102);
     type(count(left(p,id))+' free',932,y+3,on?ink:left(p,id)?mint:soft,1,102)
   }
   rule(23,417,924);
   const locked=readOnly||!!p.trip&&!row;
   const prospect=order.slice();if(!locked)prospect[row]=next;
   const links=prospect.filter(h=>G.has(p.skills[h],1)&&prospect.includes(G.links[h].with)).map(h=>G.links[h].name);
   const prompt=readOnly?'Lineup locked during battle.':locked?'The quest leader stays in slot 1.':msg||'Swap slot '+(row+1)+' with the selected reserve?';
   type(prompt,30,441,mint,0,455);
   type(links.length?(locked?'Team attacks   ':'After swap   ')+links.join('   /   '):'Reserves keep their gear and share XP.',932,441,soft,1,420);
   footer([...(waiting.length>1?[['A D','Field slot'],['W S','Reserve']]:[['W A S D','Field slot']]),...(!locked?[['E',msg?'Undo swap':'Swap']]:[]),['K','Back']])
 }
 function draw(m){
   const {p,i,mode,row,side,bag,bench,practice}=m;
   const trade=mode==='shop'||mode==='harbor',offer=trade&&side&&G.wares[p.pack[row]];
   const owner=offer?p[offer.kind].indexOf(row):-1,hero=owner<0?i:owner;
   const section=bag!==null?'inventory':trade?'shop':mode,selection=[section,trade?0:hero,row,side,bag,bench].join('/');
   if(page!==section){age=0;page=section}
   if(previous!==selection){
     if(!previous||previous.split('/')[1]!==String(trade?0:hero))turn=0;
     focus=0;previous=selection
   }
   c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
   ground();
   if(mode==='lineup')lineup(m);
   else if(trade){poster(0);pack(p);shop(m,owner)}
   else{
     poster(hero);character(p,hero,practice);
     if(bag!==null)inventory(m);
     else if(mode==='gear')gear(m);
     else training(m)
   }
   c.restore()
 }
 return {draw,tick,reset}
};
