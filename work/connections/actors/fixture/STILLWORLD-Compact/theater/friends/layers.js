// Speaking close-ups. Mouth timing comes from the edited line and the
// actor's eyes follow the action in the shot, separately from the wind.
(function(w){
 'use strict';
 const art=(id,x=0,y=0,opts={})=>({id,src:'friends/'+id+'.png',x,y,...opts});
 const strip=(id,x,y,width,height,columns,cel)=>art(id,x,y,{sheet:{width,height,columns},cel});
 const catchlight=(x,y,scale,f)=>({id:'reflection',src:'plates/flash.png',x,y,scale,px:78,py:30,blend:'screen',opacity:[[0,0],[f-1,0],[f,.64],[f+11,0,'out']]});
 const draft=[[0,.15],[5,.72],[11,.43],[22,-.23],[30,.91],[36,.48],[43,.69],[56,-.15],[63,.3],[72,.16]];
 function lock(name,x,y,px,py,amount,late){
  const rotation=draft.map(([f,a])=>[f+late,amount*a,'ease']);
  return art('sable-'+name,px,py,{px:px-x,py:py-y,rotation})
 }
 w.SablePortrait=(eyes,mouth,n)=>({
  id:'Sable',x:[[0,501],[n,493,'ease']],y:[[0,180],[14,175,'ease'],[24,179,'ease'],[43,176,'ease'],[66,178,'ease']],
  px:273,py:240,rotation:[[0,-1.4],[Math.min(19,n-1),.4,'ease'],[n,.15,'ease']],
  children:[
    art('sable'),
    strip('sableEyes',176,128,133,65,6,eyes),
    strip('sableMouth',183,216,57,47,6,mouth),
    lock('low',50,203,143,228,6.8,5),
    lock('high',53,90,143,116,4.1,0),
    lock('light',37,124,147,173,6.2,2),
    lock('wisp',259,145,317,174,2.3,1),
    art('pendant',340,242,{px:10,py:6,rotation:[[0,7],[9,-10,'ease'],[20,8,'ease'],[30,-5,'ease'],[40,4,'ease'],[51,-3,'ease'],[62,1,'ease']]}),
    catchlight(371,114,.26,15)
  ]
 });
 w.PipPortrait=(eyes,mouth,n)=>({
  id:'Pip',x:209,y:[[0,400],[9,393,'ease'],[n,400,'ease']],px:126,py:320,scale:1.21,
  rotation:[[0,-5],[n,1,'ease']],children:[
   art('wing',64,217,{px:64,py:55,rotation:[[0,-6],[4,14,'out'],[8,-2,'ease'],[12,9,'ease'],[18,-4,'ease'],[24,5,'ease'],[31,0,'ease']]}),
   art('pip'),
   art('escapement',111,162,{px:28,py:29,rotation:[[0,0],[4,2],[6,19,'out'],[8,17],[14,17],[16,35,'out'],[18,34],[23,34],[25,50,'out'],[27,48]]}),
   strip('pipEyes',155,98,120,79,5,eyes),
   strip('pipMouth',210,169,51,34,4,mouth),
   catchlight(196,150,.41,14)
  ]
 });
})(window);

