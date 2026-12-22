// No puzzle relies on the audio device or on reaction time.
window.VoyageGames=function(api,b,finish){
 const {words,box,diamond,panel,gem}=TideUI,{c,fx,keys,ok}=api;
 const gold='#ffcf7f',ivory='#fff0cd',green='#8ef1cf',red='#ffa18b',gray='#bcbdd4',dark='#16162d';
 const text=(s,x,y,col=ivory,k=1)=>words(c,x,y,s,col,k,.5);
 const title=(s,sub)=>{
    box(c,0,0,960,540,'#0b09229c');panel(c,83,38,794,465);
    c.save();c.translate(480,69);c.scale(1.5,1.5);text(s,0,0,gold,2);c.restore();
    text(sub,480,113);
    box(c,122,443,716,1,'#835e43');diamond(c,480,443,4,gold)
 };
 const heading=['Bow','Stairs','Cabin'],strips=[2,0,1],cap=[8,5,3],labels=['Bay','River','Spare'];
 const pipe=window.OrganGame?.(api,b,done,{title,text,box,panel,diamond,gem,gold,ivory,green,gray,red});
 let which='',cursor=0,held=-1,msg='',time=0;
 const help=()=>which==='balance'?'Split eight measures into four and four.':which==='list'?'Trace the steward’s route through the ferry.':pipe?.help();
 function open(id){
   which=id;keys.clear();cursor=0;held=-1;msg='';time=0;
   if(id==='list')b.pieces??=[];
   else if(id==='balance'){b.tanks??=[8,0,0];b.undo??=[]}
   else pipe.open(id);
   fx('open');api.live(help())
 }
 function close(){
   if(which!=='list'&&which!=='balance')pipe.close();
   which='';keys.clear();api.checkpoint()
 }
 function done(){
   const key=which;close();fx('brass');finish(key)
 }
 function transfer(tanks,a,d){
   const n=Math.min(tanks[a],cap[d]-tanks[d]);
   if(!n||a===d)return;
   const t=tanks.slice();t[a]-=n;t[d]+=n;return t
 }
 function nextPour(){
   const queue=[[b.tanks,null]],seen=new Set();
   while(queue.length){
     const [v,first]=queue.shift(),key=v.join();
     if(seen.has(key))continue;
     seen.add(key);
     if(v[0]===4&&v[1]===4)return first;
     for(let i=0;i<3;i++)for(let j=0;j<3;j++){
       const to=transfer(v,i,j);if(to)queue.push([to,first||[i,j]])
     }
   }
 }
 function fill(i,j){
   const n=transfer(b.tanks,i,j);held=-1;
   if(!n){msg='Choose a different tank with room for water.';fx('empty');return}
   b.undo.push(b.tanks);if(b.undo.length>40)b.undo.shift();
   b.tanks=n;fx('water');
   if(n[0]===4&&n[1]===4){b.balanced=true;done()}else api.checkpoint()
 }
 function key(k){
   if(!['list','balance'].includes(which)){if(k==='KeyX')close();else pipe.key(k);return}
   msg='';
   const d=['KeyA','KeyD'].includes(k)?api.direction(k):0;
   if(d){cursor=(cursor+d+3)%3;fx('detent');return}
   if(k==='KeyX'){if(held>=0)held=-1;else close();return}
   if(which==='list'){
     if(!ok(k))return;
     if(strips[cursor]!==b.pieces.length){fx('empty');msg=['Start at the mailbag.','Take the steps next.','Finish under cover.'][b.pieces.length];return}
     b.pieces.push(strips[cursor]);fx('paper');
     if(b.pieces.length===3){b.pieces=[];done()}else {cursor=(cursor+1)%3;api.checkpoint()}
     return
   }
   if(k==='KeyW'&&b.undo.length){b.tanks=b.undo.pop();held=-1;api.checkpoint();fx('turn');return}
   if(k==='KeyR'){
     const next=nextPour();
     if(next){held=next[0];cursor=next[1];msg='Orrik suggests this pour.   E   Confirm'}
     return
   }
   if(!ok(k))return;
   if(held>=0){fill(held,cursor);return}
   if(!b.tanks[cursor]){fx('empty');msg='That tank is empty.';return}
   held=cursor;cursor=(cursor+1)%3;fx('brass')
 }
 function paper(){
   title('The ferry roll','Follow the steward from the mailbag to the cabin.');
   for(const [i,j] of strips.entries()){
     const x=252+i*228,y=i===cursor?170:180,on=b.pieces.includes(j);
     box(c,x-97,y+5,194,147,'#090c1b');
     box(c,x-96,y,192,146,on?'#87dbb9':i===cursor?gold:'#aa885c');
     box(c,x-91,y+5,182,136,on?'#173738':'#392234');
     for(let k=0;k<7;k++)box(c,x-87,y+6+k*20,174,19,on?'#275052':'#553340');
     text(heading[j],x,y+17,on?green:gold,2);
     // The ticket rack leaves one cut for every person in that section.
     for(let a=0;a<[12,16,12][j];a++){
       const u=x-63+a%8*18,v=y+60+Math.floor(a/8)*16;
       diamond(c,u,v,5,'#150e26');diamond(c,u,v,3,on?green:ivory)
     }
     text(['Night mail','Handrail','Under cover'][j],x,y+107);
     if(i===cursor)gem(c,x,y-11);
   }
   text([0,1,2].map(j=>b.pieces.includes(j)?heading[j]:'  —  ').join('     ·     '),480,352,green,2);
   text(msg||'Forty passengers. The three crew are on a separate sheet.',480,400,msg?red:ivory);
   text('A  D   Select       E   Add strip       X   Set aside',480,465,gold)
 }
 function balance(){
   title('Prime the gauge','Four measures in the bay tank. Four in the river tank.');
   for(let i=0;i<3;i++){
     const x=258+i*222,y=340,h=cap[i]*20,n=b.tanks[i],color=held===i?green:cursor===i?gold:gray;
     box(c,x-56,y-h-6,112,h+11,'#090b1d');box(c,x-50,y-h,100,h,'#264362');
     for(const side of [-1,1]){
       box(c,x+side*51-2,y-h,5,h,'#835438');box(c,x+side*51,y-h,2,h,'#f3b669')
     }
     for(const v of [y-h-7,y]){
       box(c,x-59,v,118,7,'#77402e');box(c,x-57,v+1,114,3,color)
     }
     if(n){
       const top=y-n*20;
       box(c,x-49,top,98,n*20,'#176990');box(c,x-48,top,96,5,'#76f4e7');
       box(c,x-43,top+5,7,n*20-6,'#41c7d870');
       for(let j=0;j<11;j++)box(c,x-34+(j*37%74),y-4-(Math.floor(time*13)+j*19)%(n*20-10),3,2,'#82f5ee')
     }
     for(let j=1;j<cap[i];j++){
       box(c,x+32,y-20*j,13,2,ivory);
       if(j===4){box(c,x-70,y-81,27,3,gold);diamond(c,x-72,y-80,5,gold)}
     }
     if(i===cursor)gem(c,x,y-h-19);
     text(labels[i]+'   '+n+' / '+cap[i],x,365,color,2);
     if(i===held)text('Pour from',x,y-h-33,green)
   }
   text(msg||(held<0?'Select a tank to pour from.':'Pour until the source empties or the other tank fills.'),480,404,msg?gold:ivory);
   text('A  D   Select     E   Confirm     W   Undo     R   Hint     X   Back',480,465,green)
 }
 return {open,key,help,active:()=>!!which,tick:dt=>{if(!api.reduced)time+=dt;pipe?.tick(dt)},
   state:()=>({lock:which,cursor,held,...(pipe?.state()||{})}),draw:()=>which==='list'?paper():which==='balance'?balance():pipe.draw()}
};

