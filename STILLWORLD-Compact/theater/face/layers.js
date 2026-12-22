// Venn at the overlook. All channels are relative to the shot in frames at 24 fps.
(function(w){
 'use strict';
 const breath = [[0,0],[16,-3,'ease'],[34,-1,'ease'],[51,1,'ease'],[84,-1,'ease'],[97,-7,'ease'],[105,-5,'ease'],[131,-4,'ease']];
 const wind = [[0,.44],[7,.74],[16,.27],[23,.49],[40,-.06],[48,.19],[58,.94],[65,.68],[71,.84],[84,.1],[91,.25],[100,-.06],[108,.06],[118,.52],[125,.34],[131,.29]];
 // A drawn hold on alternating frames. The locks do not all catch the
 // same gust in the same exposure. Roots stay on the same registration.
 function gust(power,lag=0) {
  const keys=[];
  for(let f=0;f<132;f+=2){
   const t=Math.max(0,f-lag), b=wind.findIndex(k=>k[0]>=t);
   const [u,v]=wind[Math.max(0,b-1)],[end,value]=wind[b];
   const stride=(t-u)/(end-u||1),weight=stride*stride*(3-2*stride);
   keys.push([f,Math.round(power*(v+(value-v)*weight)*10)/10,'step'])
  }
  return keys
 }
 const src=name=>'face/'+name+'.png';
 function curl(name,x,y,px,py,power,lag){
   return {id:'venn-'+name,src:src(name),x:px,y:py,px:px-x,py:py-y,rotation:gust(power,lag)}
 }
 function performance({
   eyes=[[0,0],[20,1],[37,4],[38,2],[41,4],[42,0],[67,1],[78,0],[89,4],[91,0],[93,3]],
   mouth=[[0,0],[96,1],[101,2],[105,1]]
 }={}){
  return {id:'venn-portrait',x:-18,y:-69,children:[
   {id:'venn-hood',src:src('cowl'),x:339,px:24,y:breath.map(([t,h,e])=>[t,420+h,e||'linear']),py:74,rotation:gust(-1.7,4)},
   {id:'venn-head',x:[[0,184],[17,186,'ease'],[41,191,'ease'],[65,193,'ease'],[87,193],[99,188,'ease'],[131,186,'ease']],px:188,py:318,
    y:[[0,319],[18,315,'ease'],[50,321,'ease'],[85,322,'ease'],[97,315,'ease'],[104,316,'ease'],[131,318,'ease']],
    rotation:[[0,0],[21,-.5,'ease'],[54,1.1,'ease'],[88,1.4,'ease'],[97,-.52,'ease'],[113,-.15,'ease'],[131,.1,'ease']],children:[
       {id:'venn-face',src:src('venn')},
       {id:'venn-eyes',src:src('look'),sheet:{width:188,height:120,columns:5},x:244,y:126,cel:eyes},
       {id:'venn-mouth',src:src('speech'),sheet:{width:100,height:60,columns:4},x:292,y:288,cel:mouth},
       curl('back',0,220,98,284,6.6,6),
       curl('comb',0,106,153,187,5.7,4),
       curl('flight',0,41,245,104,3.8,2),
       curl('curl',175,124,196,158,4.1,3),
       curl('temple',222,88,251,130,3.3,1),
       curl('ember',403,136,439,173,6.8,5),
       curl('glint',400,92,421,117,4.4,3),
       curl('fringe',281,42,364,75,4.6,0)
    ]},
   {id:'venn-coat',src:src('mantle'),x:146,y:breath.map(([t,h,e])=>[t,437+h,e||'linear']),px:146,py:116,rotation:gust(4.1,6)}
  ]}
 }
 w.VennPortrait=performance;
 w.VennCloseup=[performance()];
})(window);

