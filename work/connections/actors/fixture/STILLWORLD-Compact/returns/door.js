// Two knocks mean come home. The earlier copper-line motif comes back on
// the brass flap. Re-use the wordless orchestral take from 21.00 to 32.50.
Reels.delivery=(()=>{
 const {base,move,light,flash,wash,dust,mist}=RoadNegative;
 const plate=(src,x,y,w,opts={})=>({src,x,y,width:w,height:Math.round(w*941/1672),...opts});
 const glow=t=>[[0,0],[t-1,0],[t,.82],[t+17,0,'out']];
 const bell={...Reels.tide.shots[3],frames:34,offset:0,
   id:'A thread of sound',transition:{type:'fade',frames:6},
   layers:Reels.tide.shots[3].layers.map(l=>({...l,origin:10}))};
 const ear={id:'Right outside',frames:35,camera:{scale:move(1,1.1,34),px:292,py:133},layers:[
   plate('laneAfter',-288,-145,1140,{depth:.43}),wash('#0b143f',.61),
   light(162,142,2.3,.61),PipPortrait([[0,0],[7,1],[13,4],[15,0],[29,1]],0,35),dust(35,.53,1.35)]};
 function flap(answer){
   const n=answer?54:33;
   const swing=answer?[[0,1],[3,.98],[8,.73,'out'],[27,.71],[33,.36],[50,.1,'ease']]:
     [[0,1],[3,.86],[7,1],[10,.95],[14,1]];
   // The hinged face is registered to the actual brass rim. The light
   // belongs to the smaller opening behind the flap, never to the wood.
   return {id:answer?'From inside':'One knock',frames:n,
     camera:{scale:move(answer?1.3:1.03,answer?1.72:1.16,n-1),px:349,py:192},
     layers:[plate('doorDetail',0,0,640),
       {src:'homeAfter',x:164,y:148,crop:[82,197,1500,312],width:377,height:79},
       {src:'doorDetail',x:163,y:147,crop:[426,384,989,209],width:379,height:81,sy:swing},
       light(345,225,2.2,answer?move(.03,.64,52):glow(3)),flash(330,226,1.9,glow(3)),
       mist('veil',-20,232,704,184,-24,n,.12,1.4),dust(n,.64,1.6)]}
 }
 const breath={id:'One more minute',frames:50,camera:{scale:move(1.06,1.14,49),px:313,py:152},
   layers:[plate('homeAfter',-280,-208,1204,{depth:.44}),wash('#1e1238',.61),
     VennPortrait({eyes:[[0,1],[10,4],[12,2],[26,4],[29,0],[41,1]],mouth:0}),
     wash('#0a1139',move(.44,.19,49),'multiply'),dust(50,.55,1.36)]};
 const look={id:'The latch gives',frames:70,transition:{type:'dissolve',frames:6},
   camera:{scale:move(1.15,1,69),x:move(9,-4,69)},
   layers:[plate('homeAfter',-291,-140,1205,{depth:.4}),wash('#140e2c',.38),
     light(102,190,3,.67),VennPortrait({eyes:[[0,2],[6,4],[9,0],[18,1],[37,0],[52,4],[56,0]],mouth:[[0,0],[25,1],[37,0]]}),
     light(551,241,3.21,move(.02,.51,46)),dust(70,.86,1.32),wash('#08091b',[[0,0],[60,0],[69,1]])]};
 return {...base,title:'On the other side',shots:[bell,ear,flap(false),breath,flap(true),look],
   audio:[{src:'promo',trim:504,to:276,volume:[[0,0],[6,.85],[259,.85],[276,0]]}]}
})();
