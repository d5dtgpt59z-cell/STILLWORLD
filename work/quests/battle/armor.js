// Dye the native artwork before cutting joints. The source remains untouched
// so opening a quest in the field guide cannot recolor an earlier encounter.
// Blend modes also work when a browser forbids pixel reads from local files.
window.TrialRig=(()=>{
 const pages=new WeakMap();
 return function trial(im,id,tools){
   const q=BellBattle.rules.quests[id],{base,dye,tint,hero}=q;
   const original=im[base];
   let sheets=pages.get(im);
   if(!sheets){sheets={};pages.set(im,sheets)}
   if(!sheets[id]){
     const atlas=document.createElement('canvas');
     const w=atlas.width=original.width,h=atlas.height=original.height;
     const g=atlas.getContext('2d');
     g.drawImage(original,0,0);
     for(const y of [0,h/2]){
       const wash=g.createLinearGradient(0,y,0,y+h/2);
       wash.addColorStop(0,tint);wash.addColorStop(.32,dye);wash.addColorStop(.7,dye);
       wash.addColorStop(1,hero===7?'#282042':tint);
       g.globalCompositeOperation='color';g.globalAlpha=.94;
       g.fillStyle=wash;g.fillRect(0,y,w,h/2)
     }
     g.globalCompositeOperation=hero===7?'multiply':'overlay';
     g.globalAlpha=hero===7?.65:.46;
     g.fillStyle=hero===1?'#e8ffff':dye;g.fillRect(0,0,w,h);
     g.globalCompositeOperation='screen';g.globalAlpha=hero===1?.33:.09;
     g.fillStyle=tint;g.fillRect(0,0,w,h);
     g.globalCompositeOperation='destination-in';g.globalAlpha=1;g.drawImage(original,0,0);
     sheets[id]=atlas
   }
   const copy=Object.create(im);
   copy[base]=sheets[id];
   const draw=window.GuardianArt?.plates[base]?GuardianArt.rig(copy,base,tools,tint):EnemyRig(copy,base,tools);
   // Translate the trial names into cues for each original articulated rig.
   return (c,f)=>{
     const move=!f.move?'':base==='slag'?'coals':base==='coffin'?'march':
       base==='postmaster'?(f.move==='mailbag'?'letters':'stamp'):
       base==='warden'?(f.move==='overtone'?'night':'snuff'):f.move;
     const pins=draw(c,{...f,move})||{};
     if(f.fall>=0)return pins;
     const [x,y]=pins.eye||pins.bell||[185,130];
     const hot=f.stage===2;
     const glow=c.createRadialGradient(x,y,3,x,y,hot?87:51);
     glow.addColorStop(0,tint);glow.addColorStop(1,tint+'00');
     c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=(hot?.64:.38)+.13*Math.sin(f.t*3.4);
     c.fillStyle=glow;c.fillRect(0,0,320,320);c.restore();
     return pins
   }
 }
})();
