// Positions are in 1152 × 648 field coordinates. Targets are placed by hand.
window.TideScene=(()=>{
 const v=(face,line)=>({speaker:'Venn',face,line}),s=(face,line)=>({speaker:'Sable',face,line});
 const floor=[[58,363],[178,357],[200,363],[274,358],[279,330],[343,325],[353,332],[731,332],[754,323],[895,323],[901,345],[969,414],[1038,423],[1074,454],[1052,495],[973,522],[925,575],[726,593],[701,570],[687,560],[678,581],[472,581],[458,561],[438,590],[245,574],[211,535],[144,509],[143,473],[83,437],[54,410]];
 const points=[
  {id:'book',label:'Read the tide book',stop:[551,354],at:[559,241],reach:83,face:'N',hit:[461,190,689,319]},
  {id:'bell',label:'Pull the bell rope',stop:[829,343],at:[851,220],reach:81,face:'N',hit:[762,29,897,312]},
  {id:'sable',label:'Talk to Sable',stop:[677,405],at:[676,304],reach:87,face:'N',hit:[643,267,707,362]},
  {id:'well',label:'Touch the water',stop:[979,438],at:[1044,307],reach:80,face:'N',hit:[907,264,1152,413]},
  {id:'fire',label:'Check the kettle',stop:[115,382],at:[105,231],reach:87,face:'N',hit:[29,161,199,335]},
  {id:'stairs',label:'Listen downstairs',stop:[572,565],at:[573,588],reach:42,face:'S',hit:[441,558,709,648]},
  {id:'chart',label:'Examine the globe',stop:[399,350],at:[409,206],reach:58,face:'N',hit:[355,163,450,303]}
 ];
 function label(p,g){
   if(p.id==='book'&&g.read)return g.on?'Read the new entry':'Check the time';
   if(p.id==='bell'&&g.on)return 'Ring it again';
   return p.label
 }
 function story(id,g){
  switch(id){
   case 'sable':return g.on?[s(4,'I’ve drawn the road as far as the bridge.'),v(0,'I can draw the last bit.')]:
   g.read?[s(0,'The rope’s beside the window.\nGo on. I’ll count.')]:
   [s(0,'Could you pick out your own bell in a fog?'),v(0,'I could find my way home by it.'),s(0,'Then look at the last page of the tide book.')];
   case 'book':return g.on?[s(5,'There’s a new line under Larkwell.'),v(4,'“Heard in answer.”')]:
   g.read?[v(0,'Seven minutes fast. Just like home.'),s(0,'Try the bell rope, by the window.')]:
   [s(0,'The keeper writes down every bell he hears.\nLook. Larkwell, six o’clock.'),v(5,'That can’t be ours.'),s(3,'Are you sure?'),v(4,'Our clock ran seven minutes fast.\nMy father set it that way.'),s(0,'Then give it seven minutes.\nI’ll listen when you pull the rope.')];
   case 'bell':return g.read?[]:[v(0,'Which way do I turn the little brass key?'),s(0,'Check the tide book first.\nIt’s open on the desk.')];
   case 'reply':return [s(5,'That last sound. Did you hear it?'),v(4,'My father wore a heavy ring.\nHe’d tap it on the bell after the last stroke.'),s(4,'How far away could you hear that?'),v(0,'As far as our kitchen.'),v(5,'Never across the sea.')];
   case 'well':return g.on?[s(3,'There’s a light at the bottom.'),v(0,'That’s the lamp above our front door.')]:
   [v(0,'It’s warm.'),s(0,'It comes straight in from the sea.'),v(3,'I know.')];
   case 'fire':return [v(0,'The kettle’s been singing since we got here.'),s(0,'Tea?'),v(4,'I thought you’d never ask.')];
   case 'chart':return [s(0,'A globe for a sailor who never leaves port.'),v(0,'He gets to turn the whole world instead.')];
   case 'stairs':return g.on?[s(0,'I’ll finish the chart.\nYou can ring it once more if you like.')]:
   [v(0,'The last ferry’s gone.'),s(0,g.read?'Then we have time to try the bell.':'Then we have time to read the tide book.')];
  }
  return []
 }
 return {points,floor,label,story,sable:[676,358]}
})();
