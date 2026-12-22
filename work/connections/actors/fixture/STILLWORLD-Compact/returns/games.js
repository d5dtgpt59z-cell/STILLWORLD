// Leave each mechanism with X. Only a confirmed answer advances the story.
window.ReturnGames=function(api,b,solved){
 const {c,im,fx,keys,checkpoint,ok}=api;
 const I=MenuInk(c,im),{paper,gold,ink,mint,gradient,type,headline,sweep,banner}=I;
 const specs={
   signal:['Stop the line','Halt incoming traffic first, then outgoing. Lock the points last.','cutting'],
   stamp:['A letter for Venn','Set the stamp to Lantern Bay time when Larkwell struck six.','doorDetail'],
   manifest:['Return to sender','Match each parcel to the shop that made it.','platform']
 };
 const names=['East','West','Lock'],shops=['Music shop','Smithy','Bakery'];
 let id='',cursor=0,msg='',miss=0;
 const work=()=>b.mechanisms[id];
 function open(name){
   id=name;cursor=miss=0;msg='';keys.clear();
   b.mechanisms??={};
   b.mechanisms[id]??={signal:[],stamp:[360],manifest:[0,0]}[id];
   api.live(specs[id][1]);fx('open')
 }
 function key(k){
   const w=work(),dx=Number(k==='KeyD')-Number(k==='KeyA'),dy=Number(k==='KeyS')-Number(k==='KeyW');
   if(k==='KeyX'){id='';keys.clear();checkpoint();fx('close');return}
   if(!dx&&!dy&&!ok(k))return;
   msg='';
   if(!ok(k)){
     if(id==='signal')cursor=(cursor+dx+dy+3)%3;
     if(id==='stamp')w[0]=330+((w[0]-330+dx*5-dy+60)%60);
     if(id==='manifest'){
       cursor=(cursor+dy+2)%2;
       w[cursor]=(w[cursor]+dx+3)%3
     }
     fx('detent')
   }else{
     let yes=false;
     if(id==='signal'){
       if(w.length===cursor){
         if(cursor===2)yes=true;
         else{w.push(cursor);fx('brass')}
       }else{
         w.length=0;msg='The levers sprang back. Start with the east signal.'
       }
     }else if(id==='stamp'){
       yes=w[0]===353;
       if(!yes)msg=miss?'Seven minutes before six is 5:53.':'The letter comes back. Subtract seven minutes from six.'
     }else{
       yes=w[0]===1&&w[1]===0;
       if(!yes)msg=w[0]!==1?'Who could forge a fish hook?':'Which shop would keep strings in stock?'
     }
     if(yes){
       // A reload in the following scene can always repeat the last input.
       const which=id;id='';keys.clear();checkpoint();fx('turn');solved(which);return
     }
     if(msg){miss++;fx('empty')}
   }
   checkpoint();api.live(msg||read())
 }
 const time=min=>Math.floor(min/60)+':'+String(min%60).padStart(2,'0');
 function read(){
   const w=work();
   return id==='signal'?names[cursor]+'. '+w.length+' signals sent.':id==='stamp'?time(w[0]):['Fish hooks','Lute strings'][cursor]+'. '+shops[w[cursor]]
 }
 function draw(){
   const w=work(),[title,instruction,art]=specs[id];
   c.save();c.imageSmoothingEnabled=true;
   c.drawImage(im[art],0,0,960,540);
   gradient(0,0,960,540,[[0,'#06041be9'],[.32,'#070720a3'],[.50,'#11092a79'],[.76,'#0a071ff4'],[1,'#070619']]);
   sweep(1,-86,83,762,96,-.047);headline(title,48,72,584,65,-.041);
   type(instruction,52,128,paper,0,853,2);
   let hints;
   if(id==='signal'){
     names.forEach((n,j)=>{
       const x=191+j*284;
       sweep(cursor===j?0:1,x-135,266,285,78,-.043);
       banner(n,x,279,42,w.includes(j)?mint:paper,228,.5);
       type(w.includes(j)?'STOPPED':cursor===j?'PULL':'',x,319,gold,.5,210,2)
     });
     type('Incoming   /   East                Outgoing   /   West',480,385,mint,.5,852,2);
     hints=[['A D','Choose'],['E','Pull lever'],['X','Leave']]
   }else if(id==='stamp'){
     banner(time(w[0]),510,291,76,paper,296,.5);
     type('Larkwell    6:00        ·        Seven minutes fast',480,376,gold,.5,800,2);
     hints=[['A D','Five minutes'],['W S','One minute'],['E','Post'],['X','Leave']]
   }else{
     ['Fish hooks','Lute strings'].forEach((a,j)=>{
       const y=239+j*89;
       sweep(cursor===j?0:1,112,y-3,762,80,-.02);
       banner(a,176,y+9,34,paper,283);
       banner(shops[w[j]],761,y+9,34,cursor===j?gold:paper,285,1)
     });
     hints=[['W S','Parcel'],['A D','Sender'],['E','Sign'],['X','Leave']]
   }
   if(msg)type(msg,480,436,'#ffb49b',.5,871);
   I.keys(hints,494);c.restore()
 }
 return {open,key,draw,tick(){},active:()=>!!id,help:()=>id?specs[id][1]:'',
    state:()=>id?{lock:id,cursor,work:work().slice(),msg}:{}}
};
