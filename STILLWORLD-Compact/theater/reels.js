/* Chapter One and theatrical trailer. All shot lengths are exposure counts.
   The same photography can be held, trimmed and re-edited without re-rendering. */
window.Reels=(()=>{
 'use strict';
 const {base,img,move,light,flash,wash,mist,dust,mechanism,opening,ridge}=RoadNegative;
 const peak=(at,tail,high=1)=>[[0,0],[at-1,0],[at,high],[at+tail,0,'out']];
 const runs=(arr,n,amount)=>arr.flatMap(t=>[[t-1,0],[t,amount],[t+n,0,'out']]);
 const lift=[41,62,83,104,125,146];
 function bell(s,px,py,angle){
   return img('bell',px,py,s,{px:211,py:39,rotation:angle});
 }
 const nave={id:'The pull',frames:35,transition:{type:'fade',frames:6},camera:{x:move(-35,8,34),scale:move(1,1.11,34)},
   layers:[img('beacon',-52,-34,.9,{depth:.4}),mist('veil',-52,206,720,82,-23,35,.56,.58),
     bell(.745,327,-43,[[0,0],[5,.4],[19,-9,'in'],[34,8,'ease']]),
     dust(35,.86),light(122,68,2.3,.62)]};
 const pool={id:'First and second strokes',frames:45,camera:{scale:move(1,1.23,44)},
   layers:[img('pool',-95,-49),
    ...[6,27].map(at=>img('pool',320,169,[[at,1],[at+20,1.37,'out']],{px:415,py:216,blend:'screen',opacity:peak(at,20,.54)})),
    light(320,169,2,[[0,0],...runs([6,27],15,.9)]),dust(46,.48)]};
 const six={id:'The harbor recording',frames:86,camera:{x:move(46,-21,85),scale:move(.8,1.06,85),y:move(-8,-1,85)},
   layers:[{x:320,y:180,children:mechanism(5,53)},wash('#10306a',.46,'multiply'),
     light(319,177,3.2,[[0,0],...runs(lift.slice(2).map(t=>t-80),18,.88)]),
     flash(321,182,1.84,[[0,0],...runs([3,24,45,66],11,.93)]),dust(86)]};
 const tap={id:'A ring against the rim',frames:27,layers:[
    img('beacon',-166,-146,1.42),wash('#191630',.54),
    bell(1.33,319,-341,move(1.7,-1,26)),flash(420,145,1.38,peak(7,17)),
    light(411,155,1.8,peak(7,21,.89)),dust(28)]};
 function voiceShape(id,offset,n,rounds,poses){
   // Follow measured syllables in the recorded take. The rounded
   // vowels are specified by the shot and quiet intervals close the lips.
   const keys=[];
   for(let f=0;f<n;f+=2){
     const a=SpeechLevels[id][offset+f]||0,b=SpeechLevels[id][offset+f+1]||0;
     const level=(a+b)*.5;
     const cel=poses[level<1.8?0:rounds.some(([a,b])=>a<=f&&f<b)?3:level>8?2:1];
     if(keys.at(-1)?.[1]!==cel)keys.push([f,cel]);
   }
   return keys
 }
 function close(id,who,env,at,n,rounds=[],eyes,quiet=false){
    const isV=who==='Venn',isP=who==='Pip';
    const mouth=quiet?0:voiceShape(env,at,n,rounds,isV?[0,1,2,3]:isP?[0,3,2,3]:[0,4,1,2]);
    const actor=isV?VennPortrait({eyes,mouth}):isP?PipPortrait(eyes,mouth,n):SablePortrait(eyes,mouth,n);
    const back=env==='tide'?'beacon':'mine';
    return {id,frames:n,camera:{scale:move(1,1.046,n),px:isV?320:isP?288:424,py:135},
       layers:[img(back,move(isV?-332:-108,isV?-346:-86,n),-126,1.39,{depth:.49}),wash('#160c2d',.61),
        light(isV?490:188,121,2.66,.54),actor,dust(n,.45,1.18)]}
 }
 const question=close('Six strokes','Sable','tide',193,66,[[11,17],[38,46]],[[0,0],[13,4],[15,3],[18,0],[39,2],[58,0]]);
 const answer=close('The wedding ring','Venn','tide',259,77,[[13,18],[37,41],[53,58]],[[0,1],[20,0],[28,4],[30,2],[32,4],[35,0],[63,1]]);
 const tide={...base,title:'Six Strokes',shots:[nave,pool,six,tap,question,answer],
   audio:[{src:'tide'},{src:'voice-tide',voice:true}],
   captions:[[193,259,'Sable','Six strokes. What was that little tap at the end?'],
    [259,335,'Venn','Dad’s wedding ring. He always tapped it\nagainst the rim of the bell.']]};
 function wharf(n){return [img('mine',-94,-53),mist('smoke',258,175,143,170,-28,n,.78,.77),dust(n,.88)]}
 function braid(x,y,scale,rotation){return img('copper',x,y,scale,{px:480,py:75,rotation})}
 const knock={id:'One knock',frames:33,transition:{type:'fade',frames:3},camera:{scale:move(1.02,1.22,32)},
    layers:[...wharf(33),braid(349,230,.98,[[0,-13],[3,-11],[6,-14],[10,-12],[15,-13],[19,-12.3],[25,-12.7]]),
     light(367,220,1.35,peak(3,15)),flash(366,223,1.07,peak(3,15,.77))]};
 const response={id:'An answer',frames:67,camera:{scale:move(1.12,1.38,66),x:move(-40,32,66)},layers:[
     ...wharf(67),wash('#0d061f',.75),
     braid(320,[[0,175],[49,173],[50,186],[53,166],[55,178],[58,171],[61,176],[65,174]],1.39,-11),
     {mask:braid(320,174,1.39,-11),blend:'screen',children:[
       light([[0,654],[43,650],[58,-4]],180,2.48,[[0,0],[39,0],[48,1],[60,0]])]},
     flash(333,159,1.41,peak(50,16)),light(333,164,3.31,peak(50,20,.62)),dust(69,.7,1.56)]};
 const post=close('An ear to the wire','Pip','wire',100,29,[[3,7],[12,16]],[[0,0],[9,4],[21,0]]);
 const minute=close('Another minute','Venn','wire',129,37,[[6,13]],[[0,1],[8,4],[10,2],[13,0]]);
 const look=close('The survey','Sable','wire',166,37,[[6,10],[16,21]],[[0,2],[6,0],[14,4],[16,3],[18,5]]);
 // These apertures match the black ink windows drawn on the map plate.
 // A crop of the amber light cel provides the light inside each window.
 const lamp=(x,y,op)=>({id:'lamp',x,y,opacity:op,children:[
    img('sun',0,0,1,{crop:[66,43,64,47],width:37,height:41,blend:'screen'}),
    light(18,21,.73,.98),flash(19,22,.31,.77)
 ]});
 const paper={id:'A second light',frames:94,transition:{type:'dissolve',frames:8},
   camera:{x:move(-35,36,93),y:move(-17,18,93),scale:move(1.02,1.66,93)},layers:[
    {x:-95,y:-52,children:[
     img('ink',0,0),lamp(405,141,.91),lamp(453,235,[[0,0],[21,0],[30,.54],[34,.21],[44,1],[57,.77],[83,1]])]},
    dust(94,.48)]};
 const kitchen=close('Home','Venn','wire',297,31,[[9,13]],[[0,1],[8,0],[17,3]]);
 const see=close('Can you see him?','Pip','wire',328,31,[[5,11],[16,21]],[[0,2],[6,0],[9,1],[11,4]]);
 const final=close('The lamp','Venn','wire',359,73,[[0,8],[29,34],[49,54]],[[0,4],[9,1],[24,0],[48,4],[50,2],[55,4],[58,0]]);
 final.layers.push(wash('#070417',[[0,0],[66,0],[72,.75]]));
 const wire={...base,title:'Another Minute',shots:[knock,response,post,minute,look,paper,kitchen,see,final],
   audio:[{src:'wire'},{src:'voice-wire',voice:true}],captions:[
    [100,129,'Pip','One knock.'],[129,166,'Venn','Another minute.'],
    [166,213,'Sable','Venn. Look at the map.'],[228,297,'Sable','There’s a second light. Downstairs, by the blue door.'],
    [297,328,'Venn','That’s the kitchen.'],[328,359,'Pip','Can you see him?'],
    [359,431,'Venn','No. But he always left that lamp on for me.']]};
 const [walk,town,face,clock,name]=opening.shots;
 const promo={...base,title:'The Road Home · Theatrical trailer',
   shots:[walk,{...town,frames:168,rate:1.27},{...nave,transition:null},pool,six,{...tap,frames:26},
     close('Witness','Sable','tide',0,36,[],[[0,4],[3,3],[6,4],[8,0],[19,2]],true),
     {...knock,transition:null},response,
     close('The courier','Pip','wire',0,30,[],[[0,0],[12,1],[15,4]],true),
     {...paper,frames:74,rate:1.25},{...face,frames:84,offset:44},{...clock,frames:60,rate:2.57},{...name,frames:156,rate:1.154}],
   audio:[{src:'promo'}]};
 return {opening,ridge,tide,wire,promo}
})();
