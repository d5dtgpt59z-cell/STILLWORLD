// Two final negatives. 24 exposures a second, seeking uses no live scene state.
(function(){
 const {base,img,move,wash,light,flash,mist,fall,dust,mechanism}=RoadNegative;
 const plate=(src,x,y,w,depth=.4)=>({src,x,y,width:w,height:w*941/1672,depth});
 const sparks=(t,a=1)=>[[0,0],[t-1,0],[t,a],[t+15,0,'out']];
 const bright=()=>({...plate('measure',-46,-26,732),depth:.52});
 const wings=(x,y,s,cel,props={})=>({id:'Seven windows',src:'archive',
   x,y,px:313,py:314,scale:s,sheet:{width:627,height:627,columns:2},cel,...props});
 Reels.threshold={...base,title:'The Seven Windows',audio:[{src:'threshold'}],shots:[
   {id:'Beyond the gate',frames:68,transition:{type:'fade',frames:12},
    camera:{scale:move(1.36,1,67),py:116},layers:[
      bright(),wash('#171032',.36,'multiply'),
      wings(320,move(193,166,67),.52,1,{silhouette:'#150e2b'}),
      mist('veil',-8,182,802,203,-147,68,.58,1.46),
      light(320,150,4.2,sparks(12,.51)),light(320,163,5.1,sparks(30,.72)),dust(68,.58)]},
   {id:'Intake of breath',frames:40,camera:{scale:move(1,1.12,39),px:280,py:137},layers:[
      bright(),wash('#180a21',.71),VennPortrait({eyes:[[0,1],[5,4],[7,2],[10,4],[12,0],[29,3]],mouth:[[0,0],[31,1]]}),
      light(537,131,3.3,move(.06,.92,39)),dust(40,.78,1.25)]},
   {id:'A light at every door',frames:96,
    camera:{scale:move(1.06,1.28,95),y:move(6,24,95)},layers:[
      bright(),wash('#0e091e',.5),wings(322,329,1.14,[[0,1],[11,0]]),
      ...[0,1,2,3,4,5,6].map(i=>flash(215+i*35,i===3?335:353,1.31,sparks(12+i*9))),
      mist('veil',-270,261,989,198,159,96,.35),dust(96,.89,1.36)]},
   {id:'The weight of the wings',frames:84,camera:{scale:move(1.14,1,83)},
    layers:[bright(),wash('#110823',.46,'multiply'),light(320,89,4.8,.88),
      wings(320,move(143,178,83),.58,[[0,2],[64,0]]),
      mist('smoke',-212,211,634,293,-124,84,.47,1.51),mist('smoke',419,201,634,263,122,84,.49,1.33),
      dust(84,.87),wash('#ffdf87',sparks(1,.65),'screen'),wash('#090515',[[0,0],[72,0],[83,1]])]}
 ]};
 // The sash edges pivot away from center. Drive the forearms from their
 // handles. Keep the elbow below the line of the shoulder through the push.
 const lift=[ [0,1],[10,.985],[15,.90],[30,.49,'ease'],[57,.21,'out'],[69,.17,'ease'],[87,.19,'ease'] ];
 const stick=[ [0,1],[17,1],[21,.96],[24,1],[27,.97],[35,.72,'ease'],[57,.26,'out'],[76,.18,'ease'],[91,.21,'ease'] ];
 function casement(sign,track){
   return {id:'hinge',x:320+sign*251,y:-20,depth:1.04,children:[
     img('sashes',0,0,1,{crop:[185,76,521,869],width:253,height:431,sx:track.map(([t,s,e])=>[t,-sign*s,e])})]}
 }
 function linen(sign){
   const ripple=[[0,0],[15,0],[28,6],[43,-3],[56,8],[70,-1],[91,4],[119,-3]];
   return img('sashes',320+sign*317,-50,1,{crop:[845,38,527,947],width:220,height:461,sx:-sign,
     px:0,py:0,rotation:ripple.map(([at,r])=>[at,r*sign,'ease']),depth:1.27})
 }
 function arm(sign,track){
   const upper=[],lower=[],ex=[],ey=[];
   const sx=sign*19;
   for(let f=0;f<120;f+=2){
     const x=sign*(251-235*StillTheater.value(track,f))/2.35;
     const release=StillTheater.value([[0,0],[72,0],[103,1,'ease']],f);
     const dx=(x-sx)*(1-release)+sign*6*release,dy=-7+78*release;
     const distance=Math.min(77,Math.hypot(dx,dy));
     const angle=Math.atan2(dy,dx)+sign*Math.acos(Math.max(-1,Math.min(1,(distance*distance+34*34-44*44)/(68*distance))));
     const ax=34*Math.cos(angle),ay=34*Math.sin(angle);
     upper.push([f,Math.atan2(-ax,ay)*180/Math.PI]);
     lower.push([f,Math.atan2(ax-dx,dy-ay)*180/Math.PI+(sign===1?-7:7)]);
     ex.push([f,sx+ax]);ey.push([f,-40+ay])
   }
   // Use one continuous turn across the -180 boundary.
   for(const a of [upper,lower])for(let j=1;j<a.length;j++)a[j][1]+=360*Math.round((a[j-1][1]-a[j][1])/360);
   return [
     {src:'traveler/elbow.png',x:ex,y:ey,rotation:lower,sx:sign,px:11,py:4},
     {src:'traveler/sleeve.png',x:sx,y:-40,rotation:upper,sx:sign,px:11,py:8}
   ]
 }
 const spine=VennApproach.hold.find(o=>o.id==='venn-spine');
 const back={id:'At the window',x:320,y:622,scale:2.35,depth:1.04,children:[...VennApproach.hold.filter(l=>l.id!=='venn-spine'),{
   ...spine,children:[
     ...arm(-1,lift),...arm(1,stick),
     ...spine.children.filter(l=>!/(elbow|sleeve|cloak)/i.test(l.id))
   ]}]};
 function valley(){
   const layers=[img('homes',-35,-16,1,{width:708,height:398,depth:.43})];
   for(const [x,y,d] of [[239,153,0],[442,140,44],[196,214,62],[509,203,20],[56,157,38]]){
     for(let j=-1;j<=1;j++){
       const birth=j*82+d;
       layers.push(img('smoke',move(x,x+30,82),move(y,y-45,82),1,{from:birth,to:birth+82,origin:birth,
         px:20,py:50,width:44,height:53,blend:'screen',opacity:[[0,0],[18,.58],[82,0]],depth:.43}))
     }
   }
   return layers
 }
 const hands=mechanism(6,0);
 // One tooth through the escapement, one minute gained. Both cast shadows
 // and the actual hands share the same exposure track.
 hands[3].rotation=[[0,-90],[35,-90],[36,-82.7],[38,-84.4],[42,-84]];
 hands[2].rotation=[[0,90],[35,90],[38,90.5]];
 Reels.morning={...base,title:'The Morning Shift',audio:[{src:'morning'}],shots:[
   {id:'The bag comes off',frames:72,transition:{type:'fade',frames:8},camera:{scale:move(1.1,1,71),px:292,py:136},layers:[
     plate('homeAfter',-328,-80,1068),wash('#190b2f',.42),
     PipPortrait([[0,0],[14,1],[30,4],[33,0],[47,1],[58,0]],0,72),
     mist('veil',-85,242,790,163,60,72,.17),light(122,233,3.1,.55),dust(72,.62,1.14)]},
   {id:'Where to put your hands',frames:96,camera:{scale:move(1,1.09,95),px:284,py:136},layers:[
     plate('homeAfter',-201,-215,1140),wash('#1b0d26',.53),
     VennPortrait({eyes:[[0,1],[24,0],[43,4],[45,2],[48,4],[50,0],[77,1]],mouth:[[0,1],[20,0]]}),
     light(543,161,3.33,.33),dust(96,.8,1.4)]},
   {id:'The right one sticks',frames:120,camera:{scale:move(1.08,1,119)},
     layers:[...valley(),casement(-1,lift),casement(1,stick),linen(-1),linen(1),back,
       wash('#080d35',[[0,.42],[17,.3],[63,0]],'multiply'),
       flash(338,93,2.73,sparks(27,.69)),light(431,83,4.3,[[0,0],[23,0],[37,.92],[75,.37]]),dust(120,.71,1.56)]},
   {id:'The first tick',frames:96,camera:{scale:move(.95,.76,95),y:move(-8,0,95)},layers:[
     {x:320,y:180,children:hands},wash('#161738',move(.45,0,78),'multiply'),
     light(527,36,2.44,move(.1,.73,95)),dust(96,.76),flash(322,175,1,sparks(36,.83))]},
   {id:'The streets remember',frames:120,camera:{scale:move(1.57,1,119),x:move(34,0,119)},layers:[
      ...valley(),mist('veil',-89,210,899,170,141,120,.27,.84),
      light(456,36,2.52,move(.21,.56,119)),fall([[4,96,685,226,-756,156,20,270,1,-93]],1.27)]},
   {id:'An answer',frames:84,camera:{scale:move(1.12,1.03,83),px:289,py:157},layers:[
      ...valley(),wash('#522231',.33),VennPortrait({eyes:[[0,0],[13,4],[15,2],[38,4],[40,0],[60,1]],mouth:[[0,1],[12,0]]}),
      light(509,47,3.13,move(.73,.37,83)),dust(84,.71,1.48)]},
   {id:'Seven minutes fast',frames:132,transition:{type:'dissolve',frames:12},camera:{scale:move(1.13,1,131),x:move(-17,12,131)},layers:[
      ...valley(),mist('cloud',-68,14,754,56,55,132,.5,.2),
      img('pine',-133,388,1.11,{px:295,py:339,depth:1.42}),
      img('wheat',112,401,.85,{px:149,py:136,rotation:[[0,0],[47,9],[80,-3],[116,2]],depth:1.53}),
      light(447,35,2.73,.51),fall([[9,108,723,213,-811,173,53,330,.73,-82],[30,96,664,251,-551,145,13,244,.48,-19,'maple']],1.55),
      wash('#0b0715',[[0,0],[91,0],[131,1,'ease']])]}
 ]};
})();
