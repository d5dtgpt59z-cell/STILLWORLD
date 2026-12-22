// The Road Home · exposure sheet. Units are 24 fps frames and 640 × 360 pixels.
// A positive camera x trucks right, so the nearest planes move left fastest.
window.RoadNegative=(()=>{
 'use strict';
 const img=(name,x,y,scale=1,opts={})=>({src:'plates/'+name+'.png',x,y,scale,...opts});
 const move=(a,b,n,kind='ease')=>[[0,a],[n,b,kind]];
 const wash=(color,opacity,blend='source-over')=>({wash:color,opacity,blend,depth:0});
 function mist(name,x,y,w,h,dx,duration,opacity,depth=1){
   return img(name,move(x,x+dx,duration,'linear'),y,1,{width:w,height:h,blend:'screen',opacity,depth})
 }
 const flash=(x,y,s,opacity)=>img('flash',x,y,s,{px:78,py:30,blend:'screen',opacity});
 const light=(x,y,s,opacity)=>img('sun',x,y,s,{px:100,py:67,opacity,blend:'screen'});
 // Each row is one individual track. The height, drift and lifespan of a
 // falling leaf are determined by the wind in that shot, never by a seed.
 function fall(rows,depth=1){
   return {id:'leaves',depth,particles:{stamp:{px:22,py:21},paths:rows.map(([birth,life,x,y,dx,dy,a,turn,scale,crest,leaf])=>({
     birth,life,src:'plates/'+(leaf||'leaf')+'.png',scale,
     x:[[0,x],[life*.6,x+dx*.48],[life,x+dx]],y:[[0,y],[life*.38,y+crest,'out'],[life*.71,y+dy*.74,'ease'],[life,y+dy,'in']],
     rotation:move(a,a+turn,life,'linear'),sy:[[0,1],[life*.33,.14,'ease'],[life*.65,-1,'ease'],[life,.8,'ease']],
     opacity:[[0,0],[6,1],[life-6,1],[life,0]]
   }))}}
 }
 const flecks=[[1,57,32],[49,328,24],[80,141,10],[127,276,44],[158,110,12],[210,345,45],[243,237,24],[279,184,29],[327,60,8],[362,320,33],[405,118,19],[440,188,2],[480,272,37],[530,122,11],[572,62,28],[610,223,15],[642,321,4],[705,221,27],[737,101,18],[796,303,27]];
 function dust(frames,factor=1,depth=.5){
   const paths=[];
   for(const [x,y,delay] of flecks){
     const life=94+delay;
     for(let birth=delay*2-life;birth<frames;birth+=life)paths.push({
       birth,life,x:move(x,x-32-delay,life,'linear'),y:move(y,y-10-delay/3,life),
       scale:.018+delay*.0008,opacity:[[0,0],[life*.4,.98*factor,'ease'],[life*.62,.52*factor],[life,0,'ease']]
     })
   }
   return {id:'pollen',depth,blend:'screen',particles:{stamp:{src:'plates/sun.png',px:100,py:65},paths}}
 }
 function grasses(x,y,size,depth=1.35){
   const breeze=[[0,-1],[16,-5],[30,-1],[45,-9],[64,-3],[86,-6],[98,-1],[118,-7],[127,-5],[145,-10],[170,-4],[202,-9],[240,-3]];
   return {id:'verge',x,y,scale:size,depth,children:[['fox',4,7,1],['aster',74,25,.89],['wheat',-87,12,.69]].map(([name,x,y,s],i)=>
     img(name,x,y,s,{px:149,py:136,rotation:breeze.map(([f,r])=>[f+i*3,r*(1-i*.22)-i*5,'ease'])}))}
 }
 const walkX=[[0,158],[142,424.25],[163,444,'out']];
 function actor(walk,x,y,scale){
   const children=walk?VennApproach.walk:VennApproach.hold;
   return {id:'traveler',x,y,scale,children:[
     {id:'dusk-shadow',children,sy:-.28,shear:2.55,silhouette:'#150c21',opacity:.72},
     {id:'Venn',children}
   ]}
 }
 // The same route marker appears in Venn's childhood memory and on the
 // game's lookout. The scrap of red cloth lifts before the larger cloak.
 function marker(x,y,scale,offset){
   const folds=[[0,0],[10,1],[17,0],[25,3],[32,2],[42,4],[47,3],[53,1],[59,0]];
   const cel=Array.from({length:5},(_,i)=>folds.map(([f,v])=>[60*i+f-offset,v])).flat();
   return {id:'milepost',x,y,scale,children:[
    img('mile',0,0,1,{px:69,py:240}),
    {id:'ribbon',src:'traveler/scarf.png',sheet:{width:106,height:34,columns:1},cel,
     x:-2,y:-153,px:102,py:2,scale:.7,rotation:[[0,0],[20,11,'ease'],[41,-9,'ease'],[58,21,'ease'],[87,2,'ease'],[139,-6,'ease'],[154,15,'ease'],[175,0,'ease'],[199,18,'ease']]}
   ]}
 }
 const arrival={id:'Footsteps',frames:180,transition:{type:'fade',frames:21},
   camera:{x:[[0,0],[142,177],[175,191,'out']],scale:move(1.16,1,175),px:223,py:218},
   layers:[
    img('town',-767,-20,1.66,{depth:.09}),
    mist('cloud',215,88,660,52,-104,180,.92,.16),
    mist('veil',-30,137,850,94,-120,180,.44,.22),
    img('pine',19,275,.67,{px:295,py:339,depth:.53,silhouette:'#141328',opacity:.94}),
    img('house',841,285,.83,{px:240,py:210,depth:.74}),
    mist('bank',5,140,951,126,-232,180,.48,.82),
    img('stones',-106,215),marker(578,291,.64,0),
    actor(true,walkX,314,1),
    dust(180),light(485,98,1.65,[[0,.25],[89,.58],[131,.23],[176,.46]]),
    fall([[-14,105,673,192,-642,-20,38,-316,.36,-127],[32,113,728,262,-547,-96,-40,310,.24,-115,'maple'],[88,89,896,90,-730,151,38,200,.52,76],[117,90,960,238,-543,29,22,254,.25,-81]],1.1),
    grasses(49,390,1.29),grasses(330,434,.86,1.62),grasses(745,391,1.09),grasses(1047,445,1.16,1.75),
    img('pine',move(54,51,179),418,1.76,{px:266,py:352,depth:1.71,rotation:move(-2,1,179)}),
    wash('#261136',.14,'multiply')
   ]};
 const reveal={id:'The missing streets',frames:216,
   camera:{x:[[0,0],[147,154,'ease'],[215,159,'out']],y:[[0,0],[150,9,'ease']],scale:move(1.105,1,175),px:386,py:214},
   layers:[
    img('town',-11,-4,.64,{depth:.31}),
    mist('cloud',163,23,496,32,-108,216,.61,.27),
    mist('veil',398,126,455,38,-130,216,.38,.36),
    mist('bank',-143,123,642,105,-275,210,[[0,.89],[107,.54],[204,.38]],.4),
    mist('veil',153,167,676,89,-205,216,.49,.48),
    light(423,220,.61,[[0,.2],[120,.41],[174,.24]]),
    img('stones',-52,295,.68),
    img('gates',897,325,1.21,{px:224,py:346,depth:.79}),
    mist('bank',334,196,694,132,-211,216,.37,.84),
    marker(373,339,.46,4),actor(false,276,354,.72),dust(216,.68),
    grasses(135,390,.71),grasses(821,390,.87),
    img('pine',-41,482,1.54,{px:275,py:330,depth:1.6,silhouette:'#100c23',opacity:.97}),
    fall([[33,140,828,217,-658,-90,22,268,.34,-128],[64,98,756,128,-312,114,-30,-251,.16,75,'maple']]),
    wash('#263c6c',move(.03,.37,196),'multiply'),wash('#46519e',move(0,.41,195),'color')
   ]};
 const faceBG=()=>[
    img('town',-1155,-42,2.29,{depth:.2}),
    mist('cloud',140,115,870,94,-105,132,.78,.3),
    mist('veil',130,174,810,107,-131,132,.38,.44),
    wash('#391f52',.29,'multiply'),light(627,143,1.82,.47)
 ];
 function face(voice=false){
    const features=voice?[VennPortrait({mouth:[[0,0],[34,1],[40,2],[46,0],[49,1],[55,2],[58,1],[61,3],[67,1],[75,0],[97,1]]})]:VennCloseup;
    return {id:'Recognition',frames:132,camera:{scale:[[0,1],[79,1.063,'out'],[101,1.126,'ease'],[131,1.14]],px:318,py:135},
      layers:[...faceBG(),...features,dust(132,.71,1.42),
        fall([[0,50,700,312,-808,-173,13,336,1,-141]],1.18),
        wash('#252052',move(0,.23,124),'multiply')]}
 }
 function mechanism(hour,minutes){
   const hands=[img('hour',0,0,.55,{px:30,py:26,rotation:hour*30+minutes*.5-90}),
                img('minute',0,0,.75,{px:30,py:29,rotation:minutes*6-90})];
   return [img('dial',0,0,1,{px:504,py:272}),
     {id:'shadow',x:-3,y:5,children:hands,silhouette:'#090716',opacity:.82},
     ...hands,img('hub',0,0,.52,{px:54,py:55})]
 }
 // Larkwell's tower struck six when the harbor recorded 5:53.
 const clock={id:'The missing chime',frames:156,
   camera:{scale:[[0,.73],[117,.78,'ease']],x:move(36,-12,117),y:move(-10,-13,117)},
   layers:[
     {id:'frozen',x:320,y:180,children:mechanism(6,0)},
     mist('veil',43,255,930,142,-269,139,.43),
     light(570,42,2,move(.74,.12,109)),dust(156,.61,.89),
     flash(322,177,.84,[[0,0],[48,0],[54,.7],[72,0]]),
     wash('#111c49',move(0,.47,123),'multiply'),
     wash('#050414',[[0,0],[120,0],[143,1,'ease']])
   ]};
 const logo=img('name',320,180,.465,{px:543,py:98,id:'wordmark',depth:0});
 const title={id:'STILLWORLD',frames:180,transition:{type:'fade',frames:26},
   layers:[
    img('town',-604,-38,1.31,{opacity:.15}),
    mist('cloud',-30,128,780,78,-95,180,.31),
    wash('#080621',.49),
    mist('veil',40,190,820,184,-130,180,.52),
    mist('bank',-150,260,956,161,-116,180,.32),
    dust(181,.6),
    {...logo,opacity:[[0,0],[12,.13],[36,1,'ease']]},
    {id:'gilding',depth:0,blend:'screen',mask:logo,children:[light(move(10,613,80,'linear'),181,2.54,.98)]},
    flash(385,153,.84,[[0,0],[31,0],[38,1,'out'],[68,0,'ease']]),
    wash('#050413',[[0,0],[141,0],[179,1,'ease']])
   ]};
 const base={width:640,height:360,fps:24,background:'#09071b'};
 const opening={...base,title:'The Road Home',shots:[arrival,reveal,face(),clock,title],
    audio:[{src:'score'},{src:'sound'}]};
 // Before Venn reaches the ridge. Follow the horizontal light from the
 // river to the bell rim to the doorstep. The last shot loses the house.
 const valley={id:'Larkwell at first light',frames:82,transition:{type:'fade',frames:9},
   camera:{x:move(-4,34,81),scale:move(1,1.17,81),px:434,py:115},
   layers:[
     img('homes',-27,-11,.421),
     mist('cloud',182,38,528,43,-64,82,.62,1.08),
     mist('veil',-118,106,688,81,-98,82,.37,1.21),
     ...[[195,170],[445,121],[338,165]].map(([x,y],i)=>
       img('smoke',move(x,x-24,81),move(y,y-13,81),.24+i*.025,{opacity:.56,blend:'screen'})),
     light(454,38,1.68,[[0,.24],[44,.62],[81,.27]]),
     flash(187,268,.57,[[0,.18],[21,.87],[35,0]]),
     flash(623,111,.67,[[0,0],[67,0],[78,.95],[81,.29]]),
     dust(82,.58,1.35),grasses(58,418,1.1,1.56),
     fall([[-8,76,689,129,-474,-16,3,270,.19,-58,'maple'],[17,84,763,286,-649,-36,56,-317,.41,-116]],1.47)
   ]};
 // Tide's distant answering bell strikes at 1.70 + .88n seconds. The
 // first cut lands one exposure before the first stroke. The heavy bell
 // changes direction on the strike and swings back under its own weight.
 const strokes=[1,22,43,64,85,106];
 const bronze={id:'His father’s bell',frames:111,
   camera:{scale:move(1,1.145,110),x:move(18,-11,110),px:325,py:169},
   layers:[
     {id:'six',x:453,y:183,scale:.94,children:mechanism(6,0),depth:.61},
     img('beacon',-24,-42,1.31,{blend:'screen',opacity:.17,depth:.48}),
     wash('#250e28',.37,'multiply'),
     mist('veil',-87,184,940,147,-213,111,.33,.67),
     img('bell',315,-43,.812,{px:211,py:39,rotation:[[0,-12],...strokes.map((f,i)=>[f,i%2?13:-13,'ease']),[127,-12,'ease']]}),
     light(83,55,2.18,[[0,.61],...strokes.flatMap(f=>[[f,.92],[f+15,.39,'out']])]),
     ...strokes.map((f,i)=>flash(i%2?171:314,198,.81,[[f-1,0],[f+1,.78],[f+12,0,'out']])),
     dust(111,.84,1.22)
   ]};
 const doorstep={id:'Number Eight, Mill Lane',frames:95,
   camera:{scale:move(1.11,1,94),px:315,py:176},
   layers:[
     img('town',-709,-446,1.5),
     wash('#173067',.36,'multiply'),
     {id:'the missing step',opacity:[[0,1],[22,1],[46,0,'ease']],children:[
       {src:'laneAfter',x:-524,y:-90,width:1580,height:889},
       light(319,145,1.41,move(.71,.18,27)),light(323,227,1.87,move(.63,.11,24))
     ]},
     flash(322,229,1.46,[[0,0],[20,0],[23,.91],[37,0,'out']]),
     mist('bank',-166,113,997,204,-197,95,[[0,.09],[28,.7],[72,.22]],1.24),
     fall([[-6,91,668,108,-391,152,30,288,.39,-9,'maple']],1.33),
     wash('#050411',[[0,0],[72,0],[94,1,'ease']])
   ]};
 const before=[valley,bronze,doorstep],lead=before.reduce((n,s)=>n+s.frames,0);
 // Keep the original mix, dialogue cuts and volume automation locked to
 // the first footstep shot. Trims always refer to the source recording.
 const speech=[[52,134,'Venn','The bell should have rung by now.\nI could always hear it from here.'],
   [199,290,'Venn','We used to race it. From this post to the bridge\nbefore the sixth chime.'],
   [428,478,'Venn','Where is everyone?']];
 const level=[[0,1],[47,1],[51,.47],[134,.47],[150,1],[194,1],[199,.46],[291,.46],[311,1],[419,1],[427,.44],[471,.44],[491,1]];
 const ridge={...opening,shots:[...before,arrival,reveal,face(true),clock,title],
   captions:[[11,79,'Narrator','Larkwell. This morning.'],
     [88,186,'Narrator','Venn’s father rang the town bell.'],
     [195,283,'Narrator','Venn sent his father a letter.\nBy the time it arrived, Larkwell was gone.'],
     ...speech.map(([a,b,...text])=>[a+lead,b+lead,...text])],
   audio:[{src:'score',to:89,volume:[[0,0],[11,.68],[63,.68],[89,0]]},
     {src:'tide',at:66,trim:24,to:lead,volume:[[66,0],[81,.92],[216,.92],[265,.37],[281,0]]},
     {src:'score',at:lead,volume:level.map(([f,v])=>[f+lead,v])},
     {src:'sound',at:lead},
     ...[[52,10,136],[199,95,292],[428,275,478]].map(([at,trim,to])=>({src:'voice-ridge',voice:true,at:at+lead,trim,to:to+lead}))]
 };
 return {img,move,wash,fall,light,flash,dust,mist,mechanism,logo,opening,ridge,base};
})();
