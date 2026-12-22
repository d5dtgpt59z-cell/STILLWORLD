window.AbbeyView={
 light(c,b,room,t,shine,drops,key){
   if(room==='abbey'){
     for(const x of [221,1420])drops(x,103,43,t,292,74,'#dcfaff9e');
     if(b.joined)shine(844,255,96,'#ffbd61')
   }
   if(room==='cloister'){
     if(b.peal?.length||b.unlatched){
       const lit=b.unlatched?3:b.peal.length;
       for(let j=0;j<lit;j++)shine(837,[684,514,365][j],73,j===1?'#82eeff':'#ffce72')
     }
   }
   if(room==='choir'){
     for(const x of [355,1202])drops(x,33,53,t,312,127,'#dcfaff89');
     if(b.wind)shine(179,418,88,'#ffcb83');
     if(b.chain)shine(1559,337,89,'#8cf2ee');
     if(b.played||key==='aAnswer'){
       for(let i=0;i<7;i++)shine(572+i*88,270+Math.sin(i+t*4)*13,61,'#ffd780')
     }
   }
   if(room==='sky'){
     for(let i=0;i<100;i++){
       const x=(i*263+t*23+12*Math.sin(t+i))%1672,y=(i*197+t*(19+i%13))%942;
       TideUI.box(c,x,y,2+i%3,2+i%3,'#fffaffab')
     }
     shine(455,391,92,'#ffc574')
   }
   if(room==='lens'){
     shine(1394,291,140,'#ff371c');
     for(let i=0;i<18;i++){
       const a=t*.12+i*Math.PI/9;
       TideUI.diamond(c,Math.round(835+Math.cos(a)*121),Math.round(102+Math.sin(a)*119),2,'#fff1d2')
     }
   }
 },
 people(b,room,cast,npc,key){
   if(room==='abbey'){
     if(!b.joined){
       cast.push({x:834,y:451,hero:5,dir:'S',stride:0});
       if(key==='aVesper'||key==='aAsk'||Math.hypot(cast[0].x-834,cast[0].y-538)<112)
          for(const [i,q] of cast.slice(0,3).entries())Object.assign(q,{x:[835,757,913][i],y:561+i*16,dir:'N'})
     }
     npc(1076,487,4)
   }
   if(room==='sky'){npc(893,450,0);npc(1169,374,3)}
 },
 // The eclipse plate fills the stage when the negative comes into focus.
 shot(api,b,t){
   const k=api.lineKey;
   if(!['aPlate','aBoots','aKettle','aPocket','aPouch','aCall','aHere','aWhere','aResolve'].includes(k))return false;
   const {c,im}=api;
   const close=['aBoots','aKettle','aPocket','aPouch','aHere'].includes(k);
   c.save();c.imageSmoothingEnabled=true;
   const w=close?1342:978;
   c.drawImage(im.exposure,Math.min(0,480-w*.47),Math.max(540-w*941/1672,227-w*.254),w,w*941/1672);
   for(let i=0;i<76;i++){
     const x=(i*191+8*Math.sin(t+i))%960,y=(i*63+610-t*8)%540;
     TideUI.box(c,x,y,i%3+1,2,'#fffcc798')
   }
   c.restore();return true
 }
};
