// Positions are in 1152 × 648 field coordinates. Targets are placed by hand.
window.TideScene=(()=>{
 const v=(face,line)=>({speaker:'Venn',face,line}),s=(face,line)=>({speaker:'Sable',face,line});
 const floor=[[58,363],[178,357],[200,363],[274,358],[279,330],[343,325],[353,332],[731,332],[754,323],[895,323],[901,345],[969,414],[1038,423],[1074,454],[1052,495],[973,522],[925,575],[726,593],[701,570],[687,560],[678,581],[472,581],[458,561],[438,590],[245,574],[211,535],[144,509],[143,473],[83,437],[54,410]];
 const points=[
  {id:'book',label:'Read the tide book',stop:[551,354],at:[559,208],reach:68,face:'N'},
  {id:'bell',label:'Pull the bell rope',stop:[829,343],at:[851,211],reach:27,face:'N'},
  {id:'sable',label:'Talk to Sable',stop:[677,405],at:[676,242],reach:87,face:'N'},
  {id:'well',label:'Look into the well',stop:[979,438],at:[1044,307],reach:60,face:'N'},
  {id:'fire',label:'Check the kettle',stop:[115,382],at:[105,231],reach:65,face:'N'},
  {id:'stairs',label:'Listen downstairs',stop:[572,565],at:[573,588],reach:42,face:'S'},
  {id:'chart',label:'Examine the globe',stop:[399,350],at:[409,206],reach:58,face:'N'}
 ];
 function label(p,g){
   if(p.id==='book'&&g.read)return g.on?'Check the keeper’s notes':g.solved?'Check the time':'Set the dial';
   if(p.id==='stairs'&&g.heard)return 'Go down to Lantern Bay';
   if(p.id==='bell'&&g.on)return 'Play it again';
   return p.label
 }
 // The lighthouse uses harbor time. Larkwell's clock was fast, so its
 // six strokes are on the earlier part of the recording. The tap is diegetic.
 function story(id,g){
  switch(id){
   case 'sable':
    if(g.on)return [
      s(0,'Could you hear that tap from Mill Lane?'),
      v(0,'Only with the kitchen window open.')
    ];
    if(g.read&&!g.solved)return [
      s(0,'When Larkwell struck six, the ferry had\nseven minutes left before it sailed.'),
      s(0,'Find that minute on the dial above the desk.')
    ];
    if(g.solved)return [s(0,'The dial’s set. Pull the red rope\nbeside the window.')];
    return [
      s(0,'Would you know Larkwell’s bell\nif you heard it again?'),
      v(0,'I’d know it. We used to race it to the bridge.'),
      s(0,'Come look at the tide book.\nIt’s open on the desk.')
    ];
   case 'book':
    if(g.on)return [
      s(0,'I’ll put the right time in the margin.\nFive fifty-three. Six strokes.'),
      v(0,'Leave room for the little tap.')
    ];
    if(g.read)return [
      v(0,'Five fifty-three here. Six back home.'),
      s(0,'One pull on the red rope will play it back.')
    ];
    return [
      s(0,'The lighthouse keeper collected recordings\nfrom every bell tower on the ferry route.'),
      v(3,'Any from Larkwell?'),
      s(0,'One. From the night before the town vanished.\nHe marked the time of the last ferry.'),
      s(0,'Listen to what he wrote.\n“Six o’clock, Lantern Bay time. No bell.”'),
      v(0,'The ferries ran on lighthouse time.\nOur clock was seven minutes fast.'),
      v(4,'Dad set it that way. When we heard the bell,\nwe still had time to run.'),
      s(0,'Then the keeper listened too late.'),
      s(0,'Set the dial to the minute your bell rang,\nby Lantern Bay time. The red rope plays it back.')
    ];
   case 'bell':
    if(g.read&&!g.solved)return [
      s(0,'We still need to set the dial at the desk.')
    ];
    return g.solved?[]:[
      v(0,'What’s this rope for?'),
      s(0,'There’s a diagram in the tide book.\nLet’s check the desk first.')
    ];
   case 'reply':
    return [
      s(5,'Six strokes. What was that little tap\nat the end?'),
      v(4,'Dad’s wedding ring. He always tapped it\nagainst the rim of the bell.'),
      s(0,'You used to go up there with him?'),
      v(0,'Every Sunday. He said he needed a hand\nringing the bell.'),
      v(4,'I got to hold his coat.')
    ];
   case 'well':
    return g.on?[
      s(0,'The lamp’s still lit. We can play it again.'),
      v(4,'Give me a minute.')
    ]:[
      s(0,'See the little lamp at the bottom?'),
      v(0,'I thought that was a coin.'),
      s(0,'It lights up when you play a recording.')
    ];
   case 'fire':
    return [
      v(0,'The kettle’s boiling.'),
      s(1,'How do you take your tea?'),
      v(0,'In the biggest cup you can find.')
    ];
   case 'chart':
    return [
      s(0,'See that little island? Took me three days\nto walk around it.'),
      v(0,'And you just did it with one finger.')
    ];
   case 'stairs':
    return g.heard?[
      v(4,'Dad used to take the tower stairs\ntwo at a time.'),
      s(0,'Do you want to stay a little longer?'),
      v(0,'Pip’s still waiting at the post.'),
      s(0,'Then let’s tell him when the bell rang.\nFive fifty-three by the harbor clock.')
    ]:[
      v(0,'Is someone coming up the stairs?'),
      s(0,'It’s the water under the landing.\nListen. It happens with every wave.')
    ];
  }
  return []
 }
 return {points,floor,label,story,sable:[676,358]}
})();
