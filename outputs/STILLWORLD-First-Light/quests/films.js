// Eight keepsakes. Shot clocks start at zero, in integer frames at 24 fps.
// Each 288-frame edit has a separate performance in theater/audio/vows.hpp.
(function(){
 'use strict';
 const {base,img,wash,light,flash,mist,dust,fall}=RoadNegative;
 const pan=(x,y,n)=>[[0,x],[n-1,y,'ease']];
 const pulse=(at,tail,strength=1)=>[[0,0],[at-1,0],[at,strength],[at+tail,0,'out']];
 const move=(x,y,a,b,n)=>({x:pan(x,y,n),scale:pan(a,b,n)});
 const cut=(id,frames,camera,...layers)=>({id,frames,camera,layers});
 const plate=(src,px,py,scale,options={})=>({src,id:src,x:320,y:180,px,py,scale,depth:.42,...options});
 const rig=(id,x,y,scale,children,options={})=>({id,x,y,scale,children,...options});
 const shade=(l,x,y,opacity=.53)=>({id:l.id+' shadow',x,y,children:[l],silhouette:'#100b24',opacity});
 const cast=(l,a=8,b=8)=>[shade(l,a,b),l];
 const hazy=(dx,y,frames,opacity)=>mist('veil',dx>0?-240:-60,y,949,142,dx,frames,opacity,1.25);
 function film(i,title,...shots){
   shots[0].transition={type:'fade',frames:9};
   const last=shots.at(-1);
   last.layers.push(wash('#070516',[[0,0],[last.frames-15,0],[last.frames-1,1,'ease']]));
   Reels['vow'+i]={...base,title,shots,registration:4096,audio:[{src:'vow'+i}]}
 }
 // Optical centers of the registered props, in their original unscaled atlas.
 const propCuts={
   hammer:[74,1,167,312],pegs:[318,95,305,129],chart:[628,33,311,262],pencil:[966,16,279,292],
   card:[5,370,307,213],button:[336,331,266,278],lamp:[694,316,180,300],plaque:[936,387,318,169],
   wrench:[101,625,113,317],wheel:[318,623,306,312],pipe:[733,625,96,316],feather:[957,634,297,303],
   coat:[0,947,313,301],diver:[339,948,265,305],paper:[666,946,242,307],pen:[946,959,308,289]
 };
 function prop(id,x,y,scale,options={}){
   const crop=propCuts[id];
   return {id,src:'quests/art/heirlooms.png',crop,x,y,scale,px:crop[2]/2,py:crop[3]/2,...options}
 }
 function face(name,cells,x,y,size,options={}){
   return {id:name,src:name+'P',sheet:{width:320,height:320,columns:3},cel:cells,
     x,y,px:160,py:308,scale:size,...options}
 }
 // The ink and nib are on the same registration. Each pen stroke is drawn
 // once to a transparent exposure. The order of playback cannot change it.
 function label(text,color,x,y,scale,options={}){
   const image=document.createElement('canvas');
   image.width=RidgeType.width(text,2)+2;image.height=21;
   const c=image.getContext('2d');
   RidgeType.draw(c,text,0,2,'#3d1a25',2);RidgeType.draw(c,text,0,0,color,2);
   return {image,id:text,px:image.width/2,py:8,x,y,scale,...options}
 }
 function written(lines,color,start,step){
   const ink=[],xx=[],yy=[];
   let x,y;
   for(const [i,[w,px,py,...controls]] of lines.entries()){
     const f=start+i*step;
     if(w){
       const l=Math.min(x,px,...controls.filter((_,k)=>!(k%2)))-5;
       const t=Math.min(y,py,...controls.filter((_,k)=>k%2))-5;
       const image=document.createElement('canvas');
       image.width=Math.max(x,px,...controls.filter((_,k)=>!(k%2)))-l+6;
       image.height=Math.max(y,py,...controls.filter((_,k)=>k%2))-t+6;
       const c=image.getContext('2d');
       c.translate(-l,-t);c.beginPath();c.moveTo(x,y);
       if(controls.length===4)c.bezierCurveTo(...controls,px,py);
       else if(controls.length===2)c.quadraticCurveTo(...controls,px,py);
       else c.lineTo(px,py);
       c.lineCap='round';c.strokeStyle=color;c.lineWidth=w;c.stroke();
       ink.push({image,id:'stroke-'+i,from:f,x:l,y:t})
     }
     xx.push([f,px,'step']);yy.push([f,py,'step']);x=px;y=py
   }
   return {ink,xx,yy}
 }
 // VENN • Two levels of pegs. The hammer goes back on the LOWER one.
 const wood=()=>plate('office',735,577,1.92);
 const peg=(x,y,s)=>prop('pegs',x,y,s);
 const hammer=(x,y,s,rotation)=>prop('hammer',x,y,s,{px:86,py:21,rotation});
 const twine=[[0,1],[15,-1,'ease'],[18,-17,'in'],[25,-9,'ease'],[51,6,'ease']];
 const hook=[[0,12],[30,4,'ease'],[34,-4,'ease'],[41,2,'ease'],[48,-.8,'ease'],[57,.2,'ease'],[62,0]];
 const mill=plate('works',655,267,.73);
 film(0,'The Short Handle',
   cut('The little mill',62,move(-48,38,1.24,1.04,62),
     mill,light(484,27,3.2,pan(.24,.61,62)),hazy(-95,181,62,.37),dust(62,.94),
     fall([[0,79,511,0,-229,304,-17,91,.68,72],[13,62,673,143,-258,152,53,-111,1.16,16]],1.73),
     img('pine',-79,-10,1.37,{depth:1.9,rotation:pan(-2,1,62)})),
   cut('Leather loop',52,move(39,-11,1.12,1.38,52),
     wood(),wash('#201027',.32),...cast(peg(322,65,1.53)),...cast(hammer([[0,206],[13,206],[21,239],[51,492,'in']],
       [[0,77],[12,77],[20,40,'out'],[51,97,'in']],.96,twine),12,8),
     light(247,78,1.28,pulse(20,17,.6)),flash(241,100,.56,pulse(20,15)),dust(52)),
   cut('Beside him',72,{scale:pan(1.28,1.05,72),px:306,py:151},
     plate('kitchen',415,211,1.04),wash('#270e22',.66),light(468,104,2.74,.81),
     VennPortrait({eyes:[[0,1],[19,4],[21,2],[29,4],[31,0],[49,1]],mouth:[[0,1],[15,0]]}),
     hammer(528,pan(300,222,71),1.17,pan(24,12,72)),dust(72,.86,1.4)),
   cut('Low enough to reach',102,{y:pan(-43,32,102),scale:pan(1.31,1.04,102)},
     wood(),wash('#180e24',.31),...cast(peg(276,-44,1.51)),...cast(hammer(166,-32,1.17,1)),
     ...cast(peg(396,102,1.29)),...cast(hammer([[0,580],[29,503,'ease'],[34,489,'ease']],
       [[0,-46],[22,92,'out'],[29,89],[34,112,'in']],.77,hook),9,6),
     light(488,138,1.84,pulse(34,35,.48)),flash(478,153,.56,pulse(34,14,.94)),
     dust(102,.77,1.57),light(32,28,3.1,pan(.1,.45,96))));
 // SABLE • The track is pencilled around three islands. Her pencil stays.
 const route=written([
   [0,0,64],[2,7,65],[2,16,62,13,65],[2,22,58],[2,28,56],
   [2,35,55],[2,42,57],[2,49,60],[2,57,62],[2,67,57,65,62],
   [2,70,52],[2,72,46],[2,72,40],[2,74,32],[2,81,26],[2,89,27,86,25],
   [2,98,31],[2,106,35],[2,114,35],[2,121,32],[2,127,27],
   [2,130,23],[2,134,16],[2,140,12],[2,145,9],[2,154,8],[2,164,10],
   [2,171,8],[2,177,3],[2,182,0],[1.8,178,3],[2,180,6]
 ],'#492246',4,2);
 function chart(progress){
   return rig('Pilots’ copy',0,0,1,[
     prop('chart',0,0,1),rig('A corrected shoreline',-94,-6,1,route.ink,{origin:progress?0:-100}),
     ...(progress?[prop('pencil',route.xx.map(([f,x,k])=>[f,x-94,k]),route.yy.map(([f,y,k])=>[f,y-6,k]),.88,
      {px:7,py:286,rotation:[[0,-7],[18,9,'ease'],[31,-11,'ease'],[54,4,'ease'],[68,10,'ease']]})]:[])
   ])
 }
 const shore=()=>plate('sea',817,535,.59);
 film(1,'The Shore in Pencil',
   cut('Chalk Head',72,move(62,-51,1.02,1.24,72),
      shore(),mist('cloud',-100,20,922,113,103,72,.62,.77),light(128,150,2.3,.72),
      mist('veil',-65,218,872,93,-122,72,.43,1.2),prop('chart',76,pan(567,407,72),1.89,{rotation:-14,depth:1.45})),
   cut('Between the shoals',78,{x:pan(-50,45,78),y:pan(26,-26,78),scale:pan(1.11,1.36,78)},
      plate('pilgrim',755,249,.85),wash('#1d1c42',.52),rig('chart table',310,182,2.15,[chart(true)],{rotation:-6}),
      dust(78,.52,1.2)),
   cut('Another pair of eyes',65,{scale:pan(1.15,1,65),px:448,py:136},
      shore(),wash('#250e29',.39),light(126,143,2.88,.71),hazy(115,190,65,.56),
      SablePortrait([[0,2],[12,4],[14,3],[19,4],[21,0],[36,1],[49,0]],0,65),
      prop('chart',93,pan(339,473,65),1.37,{rotation:14,depth:1.52}),dust(65,.65,1.25)),
   cut('Leave it open',73,move(-57,17,1.32,.99,73),
      plate('pilgrim',833,284,.78),wash('#15172b',.54),
      rig('Open chart',298,203,1.48,[chart(false)],{rotation:-12}),
      prop('pencil',[[0,728],[25,530,'out'],[29,526]],[[0,12],[29,189,'in'],[32,186],[34,189]],.92,
        {rotation:[[0,26],[29,-21,'ease'],[41,-19,'ease']]}),
      light(529,240,1.55,pulse(29,18,.5)),hazy(72,309,73,.28),dust(73,.78,1.27)));
 // PIP • The card outruns its courier. The button bounces twice.
 function postcard(x,y,s,r){
   return rig('Postage due',x,y,s,[prop('card',0,0,1),
     label('Venn','#44213a',-48,12,1.48,{rotation:-7,shear:-.27}),
     label('1d due','#752534',72,53,1,{rotation:4})],{rotation:r})
 }
 const office=()=>plate('office',773,262,.79);
 film(2,'One Stamp Short',
   cut('The bottom pigeonhole',58,move(-34,55,1.04,1.28,58),
     office(),wash('#301327',.24),dust(58,1),
     postcard([[0,150],[26,158],[57,351,'out']],[[0,603],[24,533],[57,275,'out']],1.24,pan(-23,11,58))),
   cut('One stamp short',59,{scale:pan(1.01,1.22,59),px:253,py:144},
     office(),wash('#111126',.58),light(144,89,2.04,.57),
     PipPortrait([[0,0],[10,4],[18,0],[36,4],[40,0]],[[0,0],[10,3],[23,0],[39,2],[43,0]],59),
     postcard(pan(501,584,59),pan(231,241,59),1.08,[[0,-9],[26,11,'ease'],[58,-5,'ease']]),dust(59,.64)),
   cut('Exact change',48,move(12,-4,1.08,1.21,48),
     office(),wash('#1c0e20',.64),light(462,105,2.32,.92),
     VennPortrait({eyes:[[0,0],[9,1],[19,4],[21,2],[25,4],[27,1]],mouth:[[0,1],[17,0]]}),
     prop('button',510,pan(468,289,48),.59,{rotation:pan(-45,11,48),depth:1.34}),dust(48)),
   cut('Payment in copper',123,{scale:pan(1.46,1,123),x:pan(48,0,123)},
     plate('office',809,351,1.29),wash('#371122',.48),...cast(postcard(313,178,1.54,-4)),
     ...cast(prop('button',[[0,692],[28,497,'in'],[37,470],[42,457],[69,436,'out']],
       [[0,-62],[28,233,'in'],[32,192,'out'],[37,235,'in'],[39,222,'out'],[42,237,'in']],
       .54,{rotation:[[0,140],[28,18],[37,-20],[42,-4],[65,5,'ease']],sy:[[0,.33],[22,.98],[28,.39],[34,.76],[37,.62],[44,1]]}),5,5),
     flash(461,211,.81,pulse(42,19,.87)),light(428,206,1.5,pulse(43,31,.47)),dust(123,.7,1.44),
     hazy(-65,306,123,.32)));
 // MORROW • The reflection is still there when he lifts his head.
 function lantern(x,y,s,angle,strength=1){
   return rig('Orchard lamp',x,y,s,[
     prop('lamp',0,0,1,{py:37}),prop('lamp',0,0,1,{py:37,silhouette:'#130d2e',opacity:.86}),
     prop('lamp',0,0,1,{py:37,opacity:strength}),
     light(0,168,1.23,strength)
   ],{rotation:angle})
 }
 const wick=()=>plate('groveFloor',397,402,.9);
 const nameplate=rig('The last name',383,212,.93,[prop('plaque',0,0,1),label('Morrow','#ffe99c',0,-1,2.18)]);
 film(3,'The Blank Lamp',
   cut('On the way out',69,move(-44,57,1.22,.95,69),
     wick(),wash('#070e33',.32),hazy(-113,228,69,.57),dust(69,.98),
     lantern(65,-28,.74,pan(4,-3,69),.62),lantern(568,42,.94,pan(-8,5,69),.88),
     lantern(321,pan(435,211,69),.64,pan(-13,4,69),.02)),
   cut('Bryn’s question',61,{scale:pan(1.15,1.5,61),px:319,py:198},
     wick(),wash('#0a0725',.79),lantern(325,-12,1.24,[[0,-6],[23,3,'ease'],[46,-1,'ease'],[60,0,'ease']],
       [[0,0],[45,0],[49,.6],[51,.14],[55,1]]),
     light(321,200,3.26,[[0,0],[44,0],[48,.16],[51,.06],[60,.91,'in']]),dust(61)),
   cut('Finding the way back',75,{scale:pan(1.12,1.27,75),px:269,py:162},
     wick(),wash('#27132f',.52),hazy(136,94,75,.38),
     face('morrow',[[0,4],[10,1],[16,0],[43,1],[47,0]],pan(185,195,75),pan(476,447,75),1.61,
       {rotation:[[0,6],[21,-1,'ease'],[55,1,'ease']]}),
     lantern(557,-20,1.25,pan(8,2,75),.61),light(512,205,2.17,pan(.95,.55,75)),dust(75,.98,1.28)),
   cut('Leave it burning',83,{scale:pan(1.18,1,83),y:pan(57,-2,83)},
     wick(),wash('#050520',.71),
     {...nameplate,y:311,sy:-.36,shear:pan(.37,-.14,83),opacity:.47},
     rig('Water',154,305,.8,[lantern(0,0,.89,pan(1,-2,83),.49)],{sy:-.41,shear:pan(.6,-.08,83),opacity:.68}),
     nameplate,lantern(134,10,.92,[[0,3],[22,-1,'ease'],[54,1,'ease'],[82,0]]),
     light(150,217,2.17,pan(.42,.16,83)),flash(302,202,.57,pulse(20,24,.77)),
     hazy(-95,261,83,.59),dust(83,.93,1.26)));
 // ORRIK • The rotation stops on frame 115. Listen to the right at 169.
 const pump=()=>plate('tideWorks',849,267,.78);
 const turn=[[0,0],[67,134],[76,150],[86,164],[98,175],[115,181,'out']];
 function tools(x,y,size){
   return rig('Bench',x,y,size,[
     prop('wrench',-94,0,1,{py:53,rotation:[[0,-22],[24,0,'out'],[43,12,'ease'],[46,11]]}),
     prop('wrench',94,0,1,{py:53,rotation:[[0,-14],[96,-14],[97,-5],[101,-7,'ease']]}),
     flash(110,3,.63,pulse(97,15)),light(100,14,1.39,pulse(97,17,.59))
   ])
 }
 film(4,'A Place at the Bench',
   cut('Backlash',72,move(61,-18,1.26,1.08,72),
     pump(),wash('#12142b',.31),hazy(-79,222,72,.65),
     prop('wheel',462,225,1.27,{rotation:turn,isolate:true}),prop('wheel',179,119,.78,{rotation:turn.map(([f,a])=>[f,5-a*1.62])}),
     prop('wrench',462,225,1.57,{py:55,rotation:pan(24,-34,72)}),light(386,105,2.17,.54),dust(72)),
   cut('Return spring',76,{scale:pan(1.34,1.06,76),y:pan(-21,38,76)},
     pump(),wash('#111430',.67),prop('wheel',320,197,1.54,{rotation:turn,origin:-72,opacity:.51}),
     tools(321,75,1.11),flash(214,71,.98,pulse(43,9,.73)),hazy(-66,312,76,.29),dust(76,.54)),
   cut('One short tooth',75,{scale:[[0,1.05],[21,1.08],[32,1.27,'out'],[74,1.3]],px:251,py:137},
     pump(),wash('#1a1022',.72),
     face('orrik',[[0,4],[15,2],[21,5],[40,0]],200,[[0,443],[20,444],[27,432,'out'],[54,440,'ease']],1.68,
       {rotation:[[0,4],[20,4],[29,-2,'out'],[67,-1,'ease']]}),
     prop('wrench',529,130,1.23,{py:53,rotation:[[0,-14],[20,-14],[21,-5],[24,-7]]}),
     flash(548,126,.81,pulse(21,13)),light(324,116,1.79,pulse(21,28,.67)),dust(75,.56)),
   cut('Side by side',65,{scale:pan(1.31,.99,65),y:pan(-24,1,65)},
     pump(),wash('#0a1021',.53),prop('wheel',320,182,1.32,{rotation:181,opacity:.36}),
     rig('Two equals',320,195,1,[...[-1,1].map(d=>prop('wrench',d*80,0,1,
       {rotation:[[0,d===1?-7:11],[38,0,'ease']]}))]),
     light(304,26,2.67,pan(.17,.54,65)),hazy(-92,274,65,.4),dust(65)));
 // VESPER • A breath of air, a turning page, the second line.
 const organ=()=>plate('organHall',839,258,.83);
 const feather=(x,y,s,rotation)=>prop('feather',x,y,s,{rotation,px:111,py:198});
 // Teo’s second part. Two staves in brown ink, low, high, rest, middle, low.
 function scorePage(right){
   const image=document.createElement('canvas');image.width=230;image.height=206;
   const c=image.getContext('2d'),ink='#492740';
   RidgeType.draw(c,right?'Teo':'Vesper',88,6,ink,2);
   for(const y of [49,120]){
     c.save();c.translate(0,y);
     c.strokeStyle='#7a4835';c.fillStyle=ink;c.lineWidth=1.4;
     for(let line=0;line<5;line++){
       c.beginPath();c.moveTo(5,8*line);c.bezierCurveTo(29,8*line+1,142,8*line-1,224,8*line+1);c.stroke()
     }
     const notes=right?(y===49?[28,4,null,16,28]:[20,8,4,12,20]):[16,8,20,16,24];
     notes.forEach((pitch,i)=>{
       c.save();c.translate(30+41*i,pitch||13);
       c.fill(new Path2D(pitch===null?'M-4 -9 L4 0 L-1 7 L5 13 C-4 7 -7 14 0 18 Q-11 15 -6 8 L1 9 L-6 4 L0 -3 Z':
        'M6 -1 C4 7 -7 6 -6 1 C-5 -4 1 -6 4 -3 L4 -23 L6 -24 Z'));c.restore()
     });
     c.restore()
   }
   return rig('Second part',right?488:151,265,1,[prop('paper',0,0,1.34),{image,x:-115,y:-152,id:'Score'}],{rotation:right?10:-11})
 }
 const pipes=Array.from({length:7},(_,i)=>prop('pipe',44+i*92,192+Math.abs(i-3)*41,1.13,
   {depth:1.15,sy:1.66,rotation:0,opacity:.88}));
 film(5,'The Missing Rest',
   cut('The west gallery',72,{x:pan(-81,91,72),scale:pan(1.28,1.1,72),rotation:pan(-4,0,72)},
     organ(),wash('#0b1223',.62),...pipes,light(pan(83,612,72),86,2.4,.62),
     flash(pan(166,497,72),132,.77,pan(.37,.69,72)),hazy(63,252,72,.53),dust(72,.91)),
   cut('Lift the hands',79,{scale:pan(1.32,1,79),px:329,py:150},
     organ(),wash('#191033',.59),light(115,124,2.87,pan(.92,.24,79)),
     face('vesper',[[0,5],[18,3],[32,4],[54,0],[73,3]],351,pan(446,431,79),1.52,
       {rotation:[[0,-3],[33,6,'ease'],[57,-3,'ease'],[78,-1,'ease']]}),
     feather(pan(496,123,79),pan(-181,206,79),.48,pan(-14,88,79)),dust(79,.84,1.43)),
   cut('A page turned',62,{scale:pan(1.09,1.29,62),y:pan(-19,21,62)},
     organ(),wash('#1a1033',.57),
     scorePage(false),scorePage(true),
     ...cast(prop('paper',321,275,1.36,{px:0,rotation:pan(12,-10,62),sx:[[0,1],[16,.87],[32,.03],[52,-1,'out']]}),9,4),
     feather([[0,108],[24,259],[61,433]],[[0,111],[28,76,'ease'],[61,211,'in']],.52,
       [[0,79],[28,161,'ease'],[61,118,'ease']]),light(317,93,2.7,.43),dust(62,.82)),
   cut('Teo’s part',75,move(29,-13,1.07,1.21,75),
     organ(),mist('veil',-130,214,949,155,119,75,.71,1.13),light(304,111,2.66,pan(.54,.94,75)),
     face('vesper',[[0,0],[18,4],[22,0],[44,1]],127,pan(419,412,75),1.21,{rotation:pan(5,-1,75)}),
     feather(pan(418,546,75),pan(207,386,75),.54,pan(118,196,75)),dust(75,1,1.33)));
 Reels.vow5.captions=[[123,181,'Teo','Turn the page.']];
 // NOLL • The coat crosses the bench. The little brass anchor stays.
 const dock=()=>plate('drydock',819,307,.7);
 // The missing button matches the tiny remaining anchors on the blue coat.
 const brass=(x,y,size,rotation)=>rig('Brass anchor',x,y,size,[
   {src:'quests/art/heirlooms.png',crop:[109,1112,34,37],width:266,height:278,x:-133,y:-139}
 ],{rotation,mask:prop('button',0,0,1)});
 film(6,'Property of Nobody',
   cut('The bottom of the crate',58,{scale:pan(1.18,1,58),y:pan(-51,40,58)},
     dock(),wash('#261121',.32),hazy(-91,100,58,.46),
     prop('coat',295,262,1.13,{rotation:-8}),img('copper',-119,398,1.05,{rotation:-8,depth:1.37}),
     light(458,78,2.06,.51),dust(58,.74)),
   cut('One for the pocket',81,move(36,-23,1.26,1,81),
     dock(),wash('#141130',.55),face('noll',[[0,3],[19,0],[38,1],[53,0],[68,1]],215,pan(406,397,81),1.29,
       {rotation:[[0,9],[22,-2,'ease'],[53,1,'ease']]}),
     prop('coat',528,303,1.03,{rotation:12}),
     brass([[0,583],[23,583],[46,314,'out'],[79,279]],[[0,341],[23,341],[48,231,'out'],[80,257]],[[0,.13],[23,.13],[48,.27,'ease']],pan(9,-16,81)),
     flash(311,226,.83,pulse(47,20)),light(300,224,1.29,pulse(47,24,.6)),dust(81,.66)),
   cut('The next size down',73,move(-45,40,1.15,1,73),
     dock(),wash('#150f26',.46),light(490,136,2.1,.6),
     prop('diver',457,[[0,196],[21,146,'ease'],[47,139],[54,154,'ease'],[63,138,'ease']],.81,
       {sx:-1,rotation:pan(10,-4,73)}),
     prop('coat',[[0,104],[17,167],[45,426,'ease'],[61,455,'ease']],
      [[0,321],[27,254,'ease'],[52,343,'ease'],[66,334]],.96,{rotation:[[0,-18],[26,12,'ease'],[55,-4,'ease']]}),
     flash(432,138,.56,pulse(49,14)),hazy(-101,236,73,.39),dust(73,.69)),
   cut('Anchor button',76,{scale:pan(1.32,1.12,76),px:293,py:171},
     dock(),wash('#09132e',.64),light(303,148,2.47,.76),
     face('noll',[[0,0],[23,1],[57,0]],310,pan(471,430,76),1.52,{rotation:pan(5,-4,76)}),
     brass(271,pan(324,269,76),.32,pan(32,4,76)),flash(257,269,.67,pulse(30,19,.89)),dust(76,.94,1.28)));
 // HUSH • The H doubles back once before the pen finds its own line.
 const hand=written([
   [0,4,35],[2,19,13,1,0],[4,20,34,23,22],[5,17,49,13,43],[4,14,64],[3,11,82],
   [0,58,3],[2,65,17,72,0],[4,54,55],[4,55,85,49,77],[2,64,82,59,91],
   [0,3,59],[2,32,47,9,47,22,51],[2.6,67,43,53,42],[1.9,76,31,76,43],
   [4,69,69,69,56],[3,91,48,71,83,89,52],[3,96,69,89,75],[1.8,118,34,107,61],
   [3.5,129,52,116,43],[4,114,73,150,79],[2,148,48,96,65,137,58],
   [1.8,169,4,166,31],[2.5,155,19,168,-7],[4.5,145,67],[2,166,40,150,52],
   [3.6,175,66,179,38,158,78],[2,206,44,187,61],
   [0,199,79],[2,70,94,167,67,119,80],[1.5,209,81,130,79,146,70]
 ],'#281336',6,2);
 const carbon=()=>plate('indexHall',831,273,.76);
 const nib=(x,y,s,rotation)=>prop('pen',x,y,s,{px:9,py:278,rotation});
 function invitation(){
   return [prop('paper',314,199,2.21,{rotation:-4}),
      label('Dear Pip,','#402337',210,67,1.61,{rotation:-5,shear:-.24}),
      label('A walk?','#402337',291,122,1.59,{rotation:-3,shear:-.24})]
 }
 film(7,'In My Own Hand',
   cut('The last carbon',70,{scale:pan(1.01,1.14,70),x:pan(-36,12,70)},
     carbon(),wash('#211033',.26),prop('paper',304,209,.97,{rotation:8}),
     prop('paper',[[0,297],[32,297],[69,-177,'ease']],pan(203,96,70),.97,{rotation:pan(4,-23,70),silhouette:'#261843',opacity:.89}),
     prop('paper',[[0,291],[40,291],[69,853,'in']],pan(203,162,70),.96,{rotation:pan(3,32,70)}),
     hazy(-92,178,70,.28),dust(70,.66)),
   cut('My day off',73,{scale:pan(1.21,1.03,73),px:238,py:148},
     carbon(),wash('#150e29',.52),light(442,143,2.9,.72),
     face('hush',[[0,4],[20,2],[29,1],[49,0]],289,pan(442,407,73),1.51,
       {rotation:[[0,3],[31,-4,'ease'],[65,1,'ease']]}),dust(73,.88),
     prop('paper',557,pan(395,464,73),1.21,{rotation:-14})),
   cut('An invitation',47,{scale:pan(1.39,1.05,47),px:254,py:96,y:pan(-21,43,47)},
     carbon(),...invitation(),nib(pan(412,199,47),pan(163,239,47),1.54,pan(-11,7,47)),
     flash(392,155,.54,pulse(8,16,.84))),
   cut('The wobble',98,{scale:pan(1.21,.91,98),px:302,py:221},
     carbon(),...invitation(),rig('Handwriting',177,181,1.23,[
       ...hand.ink,nib([[0,24],[4,4],...hand.xx,[76,274,'out'],[86,414]],[[0,29],[4,35],...hand.yy,[77,52,'out'],[86,-56]],1.28,
        [[0,7],[21,5],[37,-4],[49,3],[65,0],[87,13]])],{rotation:-3}),
     light(48,53,2.97,.4),dust(98,.58)));
})();
