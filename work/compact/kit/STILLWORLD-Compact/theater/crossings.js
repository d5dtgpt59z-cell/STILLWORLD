// The return post. All tracks use the projector's 24 fps timebase.
(()=>{
 'use strict';
 const {base,move:m,wash,light,flash,dust,mist}=RoadNegative;
 const cuts=[[8,72,303,210],[323,58,299,235],[738,8,89,298],[942,39,312,240],
 [1,330,308,286],[327,354,288,224],[638,329,285,271],[945,395,303,180],
 [51,631,214,291],[315,692,307,175],[628,626,304,310],[1000,625,197,301],
 [6,967,295,265],[318,941,297,313],[618,984,330,236],[960,941,290,310]];
 const prop=(i,x,y,scale,opts={})=>{
   const crop=cuts[i];
   return {src:'plates/letters.png',crop,px:crop[2]/2,py:crop[3]/2,x,y,scale,...opts}
 };
 const place=(i)=>typeof i==='string'?{src:i,x:-25,y:-15,width:690,height:390,depth:.4}:
   {src:'plates/crossings.png',crop:[(i%2)*836+5,(i>>1)*470+5,825,459],
     x:-25,y:-15,width:690,height:390,depth:.5};
 const pulse=(t,h=1)=>[[0,0],[t-1,0],[t,h],[t+16,0,'out']];
 const fog=(n,y=167)=>mist('veil',-80,y,816,166,-65,n,.25,1.17);
 function shot(id,n,background,zoom,...layers){
   return {id,frames:n,camera:{scale:m(zoom<0?1-zoom:1,zoom<0?1:1+zoom,n-1),x:m(-9,9,n-1),px:320,py:169},
     layers:[place(background),wash('#0d0822',.23),...layers.flat(),dust(n,.58,1.2)]}
 }
 function film(id,title,src,shots,trim=0,extra=[]){
   const n=shots.reduce((a,b)=>a+b.frames,0);
   shots[0].transition={type:'fade',frames:8};
   shots.at(-1).layers.push(wash('#08051a',m(0,1,12).map(([t,...a])=>[t+shots.at(-1).frames-13,...a])));
   Reels[id]={...base,registration:4096,title,shots,audio:[{src,trim,volume:[[0,0],[10,.83],[n-36,.83],[n,0]]},...extra]}
 }
 const actor=(src,poses,x=318)=>({src,sheet:{width:320,height:320,columns:3},cel:poses,x,px:160,py:300,y:[[0,403],[28,397,'ease'],[61,404,'ease'],[98,397,'ease']],scale:1.44});
 const pip=n=>PipPortrait([[0,0],[18,1],[31,4],[34,0],[59,1]],0,n);
 const venn=()=>VennPortrait({mouth:0});
 // Both sides of the fold. Keep the wrist outside the frame as the fingers release.
 const father=(x,y,opts={})=>prop(0,x,y,1.42,{px:0,py:100,...opts});
 const son=(x,y,opts={})=>prop(1,x,y,1.45,{px:299,py:110,...opts});
 function handoff(taken){
   return [
    shot('Left a little',96,0,.19,
     prop(2,319,264,.76,{py:275,rotation:[[0,11],[28,12],[54,-11,'ease'],[93,-14]],y:[[0,264],[54,264],[69,226,'out'],[95,229]]}),
     father(m(291,270,47),m(150,132,67)),son(m(157,345,53),m(215,135,59)),light(314,160,1.45,pulse(57,.57))),
    shot(taken?'From his coat':'From the pouch',120,0,-.13,
     taken?son(352,252):prop(4,133,206,1.26,{rotation:-13}),
     prop(5,m(taken?154:100,352,82),m(303,181,86),1.1,{rotation:m(-27,4,88)}),
     father(m(580,409,95),m(106,187,93)),flash(340,171,.72,pulse(91))),
    shot('The fold',96,0,.09,venn(),prop(3,575,m(475,313,57),1.23,{rotation:-16,depth:1.4}),light(523,258,1.7,.34))
   ]
 }
 const detail=(crop,x,y,scale,opts={})=>({src:'plates/father.png',crop,x,y,scale,...opts});
 const dad={x:404,y:[[0,395],[28,392,'ease'],[54,399,'ease'],[77,397]],px:301,py:521,scale:.83,rotation:m(0,-2,74),
   children:[detail([12,10,601,594],0,0,1,{to:41}),detail([639,10,601,594],0,0,1,{from:41})]};
 const reply=()=>[
   shot('Wait for an answer',78,0,.09,dad,light(186,194,1.6,.29)),
   shot('Ready',42,0,.06,pip(42),light(82,178,1.5,.37)),
   shot('One bowl too many',120,0,-.14,prop(6,463,180,.57),prop(6,166,224,.88),fog(120,32),
     mist('smoke',70,45,176,163,32,120,.48,1.1)),
   shot('A kiss at the bottom',72,0,.15,detail([647,722,584,422],321,188,.70,{px:292,py:211,rotation:-5}),
     prop(15,[[0,422],[19,452],[27,423],[41,453],[70,578,'ease']],[[0,244],[19,273],[27,274],[41,241],[70,148,'ease']],.74,{px:8,py:294}),flash(441,252,.5,pulse(41)))
 ];
 film('postFold','The Letter','vow0',handoff(false));
 film('postPocket','The Letter','vow0',handoff(true));
 film('postReply','The Reply','morning',reply(),65);
 film('postLetter','The Letter','score',[...handoff(false),...reply()],30);
 film('postSleeve','The Sleeve','promo',[
   shot('Take my sleeve',96,1,.11,son(399,214),father(m(514,258,70),m(73,166,67)),light(376,139,1.16,pulse(74))),
   shot('The railway',120,1,-.18,prop(14,277,[[0,228],[44,228],[113,510,'in']],1.44,{rotation:[[0,0],[44,0],[112,33,'in']]}),
     wash('#ffdf9a',pulse(41,.76)),fog(120,201)),
   shot('Through the cloth',96,1,.24,son(m(400,292,70),m(217,259,75)),father([[0,237],[32,248],[78,662,'in']],m(161,42,78)),flash(323,180,2,pulse(37))),
   shot('Let go',72,1,.08,prop(4,m(174,437,71),[[0,-58],[29,116],[71,523,'in']],.88,{rotation:m(-27,95,70)}),fog(72)),
   shot('Anybody',48,'office',-.11,wash('#160e33',.53),pip(48))
 ],310);
 film('postSeven','Seven Envelopes','vow2',[
   shot('The clasp',74,'office',.15,prop(4,277,m(62,209,30),1.26,{rotation:m(-28,0,31)}),flash(321,201,1,pulse(31))),
   shot('Seven',111,0,-.12,...Array.from({length:7},(_,i)=>prop(5,m(310,98+74*i,33+i*9),m(355,145+Math.abs(i-3)*21,29+i*9),.57,{rotation:m(0,(i-3)*11,63)}))),
   shot('Number eight',79,'office',.14,pip(79),prop(5,128,m(424,262,46),1.05,{rotation:12}))
 ]);
 // A floating lamp and its reflection share the same horizontal channel.
 function lamp(i,n,big=false){
   const s=big?.82:.044+(i%7)*.012;
   const x=big?m(92,346,n-1):m(53+(i*91)%578,9+(i*91)%578,n-1);
   const y=big?264:228+1.92*i;
   const body=[prop(7,0,-44,1),prop(8,1,-121,[[0,.27],[17,.35],[39,.28],[54,.37],[81,.27]],{py:279}),light(0,-168,1.2,.91)];
   return [{x,y:y+1,scale:s,sy:-.47,opacity:.35,children:body},{x,y:[[0,y],[31,y-5],[62,y],[n,y-3]],scale:s,rotation:m(-4,5,n),children:body}]
 }
 film('postLamps','Forty-three','vow3',[
   shot('Against the current',87,2,.14,fog(87),lamp(0,87,true)),
   shot('No oil',76,2,.19,prop(7,320,197,1.39,{rotation:m(-5,16,70)}),prop(8,326,111,.45,{py:280}),light(312,77,1.6,.72)),
   shot('Still counting',54,2,.09,pip(54),light(152,273,1.5,.75)),
   shot('Forty-three',71,2,-.22,...Array.from({length:43},(_,i)=>lamp(i,71)))
 ]);
 film('postLine','The Second Line','tide',[
   shot('The wet sheet',83,'sea',.11,prop(3,316,m(346,185,70),1.21,{rotation:m(-9,1,72)}),fog(83,205)),
   shot('At the rail',95,'sea',.26,prop(3,320,213,1.62),mist('veil',77,199,498,78,26,95,.94,1.2),
     flash(342,m(249,147,80),2,.93),father(m(561,328,73),m(245,173,69))),
   shot('No change',86,'sea',-.1,actor('morrowP',[[0,0],[31,3],[59,4]]),fog(86,248))
 ]);
 film('postArms','Arms Down','vow3',[
   shot('Three doorways',108,2,-.13,...[0,1,2].flatMap(i=>[prop(13,144+i*177,165,.49,{opacity:m(.04,1,28).map(([f,...r])=>[f+29*i,...r])}),light(144+i*177,175,1.48,pulse(29+i*29))])),
   shot('The weight lifts',101,2,.1,actor('morrowP',[[0,4],[47,0],[78,1]]),...[-1,1].map(sign=>prop(7,322+sign*216,[[0,147],[38,192],[49,172],[93,466,'in']],.63,{rotation:sign*9}))),
   shot('Sign here',79,2,.09,pip(79),prop(3,124,m(255,332,67),.67),prop(15,209,m(169,243,67),.62))
 ]);
 film('postNote','The Fourth Note','threshold',[
   shot('The machine',95,'tideWorks',.17,prop(10,416,140,.88),prop(9,263,248,1.19),flash(m(139,366,88),218,.65,.97)),
   shot('Fourth groove',75,0,.28,prop(9,308,190,2.16),prop(2,336,149,.97,{py:285,rotation:m(21,9,68)}),light(342,158,.86,pulse(61))),
   shot('Upper landing dry',74,3,.11,prop(13,461,249,.68),wash('#072f63',m(.08,.76,71)),fog(74,133)),
   shot('Please wait',92,'tideWorks',.1,actor('orrikP',[[0,0],[34,3],[70,4]]),fog(92,247))
 ]);
 const stairs=wait=>[
   shot('The little boots',81,3,.15,prop(12,216,273,.64),light(478,98,2,.53)),
   shot(wait?'On the step':'Still talking',96,3,.1,VennPortrait({mouth:wait?0:[[0,1],[7,2],[14,0],[20,1],[24,2],[33,0]]})),
   shot('Two taps',72,3,.2,prop(11,320,20,1.1,{py:2,rotation:[[0,0],[11,0],[15,-9],[23,2],[33,0],[40,-9],[55,2],[71,0]]}),flash(325,286,1,pulse(15)),flash(325,286,1,pulse(40))),
   shot('This time',59,3,.15,son(m(196,413,58),m(286,195,58)),father(m(508,234,58),m(78,142,58))),
   shot('Hold fast',76,3,-.17,detail([10,682,606,531],320,[[0,315],[15,285,'out'],[75,211,'ease']],1.18,{px:303,py:266,rotation:m(-6,1,73)}),light(356,118,2.2,m(.03,.46,74)))
 ];
 for(const wait of [false,true])film(wait?'postTwo':'postTalk','Two','morning',stairs(wait),202,[{src:'promo',at:231,trim:504,to:275,volume:.44}]);
 window.PostFilms=['postLamps','postLine','postLetter','postSleeve','postSeven','postArms','postNote','postTwo'];
})();
