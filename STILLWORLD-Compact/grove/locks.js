// Three matching seals and a working sluice. A channel has two mouths,
// stored as four compass bits. Only touching mouths carry water.
window.GroveLocks=function(api,book,finish){
 const {c,im}=api,{panel,gem,diamond,box,words,bead}=TideUI;
 const gold='#faca74',light='#fff3d0',aqua='#83f5ed',gray='#bac7dc';
 const crew=['Linn','Bryn','Hal'],signs=['Tree','Star','Flower'],answers=[2,0,1];
 const north=1,east=2,south=4,west=8;
 const plan=[east+south,east+west,south+west,north+west,east+south,west+north,west+east,north+east,west+east];
 const spin=m=>(m<<1&15)|(m>>3);
 let id='',cursor=0,fail='',cells=book.channels;
 function open(which){
   id=which;cursor=id==='tide'?3:0;fail='';api.keys.clear();api.fx('open');api.live(help())
 }
 const index=()=>['tree','star','flower'].indexOf(id);
 const help=()=>id==='tide'?'Turn the brass channels to carry water to the sea.':id==='pool'?'Choose Bryn’s lamp.':'Match the '+signs[index()]+' to its owner.';
 function wet(){
   const seen=new Set();
   function flood(i){
     if(seen.has(i))return;
     seen.add(i);
     for(const [here,there,j] of [[north,south,i-3],[south,north,i+3],[west,east,i%3?i-1:-1],[east,west,i%3===2?-1:i+1]]){
       if(cells[i]&here && cells[j]&there)flood(j)
     }
   }
   if(cells[3]&west)flood(3);
   return seen
 }
 function close(won){
   const old=id;id='';api.keys.clear();api.fx(won?'turn':'close');if(won)finish(old)
 }
 function key(k){
   if(k==='KeyX'){close(false);return}
   const d=api.direction(k);
   if(id!=='tide'){
      if(d){cursor=(cursor+d+3)%3;api.fx('detent');fail='';api.live((id==='pool'?signs:crew)[cursor])}
      if(!api.ok(k))return;
      if(cursor===(id==='pool'?2:answers[index()]))close(true);
      else{
        fail=id==='pool'?'Bryn pressed a flower into every sheet.':'Look at the home marks in the ferry book. Press J.';
        api.fx('empty');api.live(fail)
      }
      return
   }
   if(d){
     const change=k==='KeyW'||k==='KeyS'?d*3:d;
     cursor=(cursor+change+9)%9;api.fx('detent')
   }else if(api.ok(k)||k==='KeyR'){
     if(k==='KeyR'){
       // The keeper's ratchet aligns the first wrong plate along the route.
       cursor=[3,0,1,2,5,4,7,8].find(i=>cells[i]!==plan[i])??8;
       cells[cursor]=plan[cursor]
     }else cells[cursor]=spin(cells[cursor]);
     const flow=wet();
     api.fx('brass');api.checkpoint();
     if(flow.has(8)&&(cells[8]&east))close(true)
   }
 }
 function txt(s,x,y,col=light,spacing=1){words(c,x,y,s,col,spacing,.5)}
 function seal(){
   const pool=id==='pool',j=index();
   panel(c,97,64,766,412);txt(pool?'THE MEMORIAL POOL':'THE '+signs[j].toUpperCase()+' SEAL',480,99,gold,3);
   txt(pool?'Which lamp did Bryn’s family fold?':'Whose name belongs under this mark?',480,136);
   for(let i=0;i<3;i++){
      const x=258+i*222,lit=cursor===i;
      box(c,x-93,184,186,178,lit?gold:'#695065');
      box(c,x-90,187,180,172,lit?'#64333c':'#111832');
      const symbol=pool?i:j;
      c.save();c.imageSmoothingEnabled=true;
      c.drawImage(im.namesHall,[362,836,1311][symbol]-118,44,236,232,x-61,194,122,121);c.restore();
      if(!lit)box(c,x-61,194,122,121,'#0a071853');
      if(lit)gem(c,x-65,337,aqua);
      txt(pool?signs[i]:crew[i],x,329,lit?gold:light,2)
   }
   txt(fail||(pool?'Find the mark beside her name in the ferry book.':'The three brass lines meet at the bottom of the stairs.'),480,389,fail?'#ffa888':gray);
   txt('A D   Select        E   Confirm        J   Notes        X   Back',480,430,aqua)
 }
 function tide(){
   const flow=wet();
   panel(c,76,41,808,458);txt('THE LOWER GATE',480,73,gold,3);
   txt('Connect the river to the sea. Water flows through matching edges.',480,111);
   txt('River',247,261,aqua,2);txt('Sea',718,353,gold,2);
   box(c,289,266,53,8,aqua);box(c,616,358,66,8,gold);
   for(let i=0;i<9;i++){
     const x=388+92*(i%3),y=178+92*Math.floor(i/3),on=i===cursor,filled=flow.has(i);
     box(c,x-45,y-45,90,90,on?'#ffdc86':'#624043');
     box(c,x-42,y-42,84,84,on?'#704136':'#222038');
     for(const [col,w] of [['#271426',28],['#c38952',23],['#4c3038',19],[filled?'#37adbb':'#281f31',14],[filled?'#a6ffea':'#574154',5]]){
       const a=Math.round(w/2);
       if(cells[i]&north)box(c,x-a,y-46,w,46+a,col);
       if(cells[i]&south)box(c,x-a,y-a,w,46+a,col);
       if(cells[i]&east)box(c,x-a,y-a,46+a,w,col);
       if(cells[i]&west)box(c,x-46,y-a,46+a,w,col)
     }
     if(on)for(const side of [-1,1])for(const end of [-1,1])bead(c,x+side*36,y+end*36);
     diamond(c,x,y,4,filled?light:'#a47b57')
   }
   txt('WASD   Select      E   Turn      R   Align one plate      X   Back',480,446,aqua)
 }
 return {open,key,active:()=>id,help,draw(){box(c,0,0,960,540,'#040619a6');if(id==='tide')tide();else seal()},
    state:()=>({lock:id,cursor,flow:wet().size})}
};
