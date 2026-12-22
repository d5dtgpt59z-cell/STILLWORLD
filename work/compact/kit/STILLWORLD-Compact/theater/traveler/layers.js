// The waiting ridge. Character rig at the midpoint of the two heel tracks.
// 24 fps. Coordinates are native scene pixels, +x toward Larkwell and +y down.
window.VennApproach=(()=>{
 'use strict';
 const {floor,sin,cos,atan2,acos,hypot,max,min,round:R,PI}=Math, d=PI/180;
 const pins={hips:[30,23],jacket:[26,49],hood:[27,11],hair:[29,41],lock:[23,9],curl:[27,14],sleeve:[11,8],elbow:[11,4],farSleeve:[22,11],farElbow:[14,5],thigh:[15,2],farThigh:[26,2],shin:[12,0],farShin:[13,0],drape:[124,16],shoulderFold:[102,20],lining:[110,31],crest:[143,26],tail:[127,15],boot:[11,11],farBoot:[11,11],scarf:[102,2],brooch:[0,0],amber:[0,0]};
 const ease=(t)=>t*t*(3-2*t);
 function sample(keys,t){
   if(t<=keys[0][0])return keys[0][1];
   for(let i=1;i<keys.length;i++)if(t<=keys[i][0]){
     const [a,y]=keys[i-1],[b,z]=keys[i];
     return y+(z-y)*ease((t-a)/(b-a));
   }
   return keys[keys.length-1][1]
 }
 const wind=[[0,0],[11,.5],[22,.2],[43,.8],[60,0],[71,.19],[83,.11],[94,.32],[109,.19],[119,.52],[125,.4],[139,.8],[147,.6],[160,.82],[173,.51],[196,.75],[213,.24],[228,.3],[259,.08],[267,.22],[281,.16],[299,.82],[319,.62],[326,.87],[350,.21],[363,.46],[382,.07],[416,.27]];
 // The frayed silk breaks over its own shadow. The loose end reaches each
 // crest several exposures after the heavy cloth at the shoulder.
 const ripples=[[0,0],[11,1],[17,2],[23,1],[28,0],[34,1],[38,2],[43,3],[47,4],[53,3],[58,2],[61,1],[64,0],[74,1],[88,0],[96,1],[102,2],[107,1],[112,0],[118,1],[123,2],[135,3],[144,4],[150,3],[154,2],[159,3],[163,4],[172,3],[177,2],[192,3],[198,4],[203,3],[210,2],[215,1],[220,0],[233,1],[241,0],[256,1],[263,0],[276,1],[286,0],[293,1],[297,2],[301,3],[304,4],[317,3],[322,2],[327,3],[332,4],[340,3],[345,2],[351,1],[355,0],[360,1],[366,2],[376,1],[382,0]];
 function poses(stopping){
   const length=stopping?216:180;
   let ripple=0;
   const table=Array.from({length},(_,f)=>{
     const time=f+(stopping?180:0),s=time/24;
     const breeze=(lag=0)=>sample(wind,time-lag);
     while(ripple+1<ripples.length && ripples[ripple+1][0]<=time)ripple++;
     const settle=sample([[140,0],[164,1]],time);
     const stride=(s-.5)/.9,n=floor(stride),u=stride-n;
     const roll=cos(stride*PI)*(1-settle);
     const down=sample([[0,.4],[.16,2.1],[.5,-1.6],[.72,-2.9],[1,.4]],u)*(1-settle);
     const stow=sample([[137,0],[159,.7],[175,1]],time);
     const y=-119+down-settle*3;
     function leg(near){
       const planted=near===(n%2===0);
       const hipX=near?8:-9,hipY=y+(near?0:-5);
       let x=20.25-40.5*u,lift=0,angle=sample([[0,-6],[.115,0],[1,0]],u);
       if(!planted){
          // The heel peels up before the toe leaves the turf.
          x=sample([[0,-20.25],[.12,-21],[.28,-19],[.4,-10],[.58,7],[.76,20],[.89,23],[1,20.25]],u);
          lift=sample([[0,0],[.095,4],[.26,13],[.36,14],[.53,10],[.68,7],[.86,4],[1,0]],u);
          angle=sample([[0,0],[.12,19],[.33,38],[.45,30],[.61,7],[.82,-11],[1,-6]],u);
       }
       if(n===6){
         if(near){x=20.25*(1-u)*(1-u)}
         else{x=sample([[0,-20.25],[.12,-21],[.3,-20],[.61,-10],[.9,1],[1,0]],u);
           lift*=.69;angle*=.7}
       }
       if(n>6){x=lift=angle=0}
       const ax=hipX+x,ay=-18+(near?0:-5)-lift;
       const dx=ax-hipX,dy=ay-hipY,h=hypot(dx,dy);
       const a=atan2(dx,dy)+acos(min(1,(h*h+51*51-53.5*53.5)/(2*51*h)));
       const kx=hipX+sin(a)*51,ky=hipY+cos(a)*51;
       const calf=atan2(ax-kx,ay-ky);
       return {
          thigh:{x:hipX,y:hipY+4,r:-a/d+(near?2:-10)},
          shin:{x:kx+sin(calf)*13,y:ky+cos(calf)*13,r:-calf/d+(near?2:-7)},
          boot:{x:ax,y:ay,r:angle,c:angle>30?2:angle>10?1:0}
       }
     }
     const near=leg(true),far=leg(false);
     const breath=sample([[141,0],[158,1],[180,-1],[215,1],[247,-1],[284,1],[304,.2],[339,-1],[369,.6],[395,1]],time);
     const incline=sample([[0,2],[56,3],[135,2],[155,1],[178,0],[250,0],[305,-.6],[394,-1]],time);
     const look=sample([[0,1],[24,-1],[47,2],[78,4],[121,2],[150,0],[176,-4],[201,-3],[283,-4],[309,-6],[329,-5],[390,-6]],time);
     const body=y-20+breath;
     const nearAngle=14*roll-4.5+4*stow,farAngle=-12*roll-17;
     const B=nearAngle*d,A=farAngle*d;
     return {
       farThigh:far.thigh,farBoot:far.boot,farShin:far.shin,thigh:near.thigh,boot:near.boot,shin:near.shin,
       hips:{x:0,y,r:roll*1.4},
       jacket:{x:0,y:body,r:incline},
       farSleeve:{x:-19,y:-41,r:farAngle+17},
       farElbow:{x:-19-sin(A+.27)*27-7,y:-41+cos(A+.27)*27,r:farAngle+13},
       sleeve:{x:20,y:-39,r:nearAngle},
       elbow:{x:23-sin(B)*33,y:-39+cos(B)*33,r:nearAngle-7-2*roll+6*stow},
       head:{x:8,y:-60+down*.12,r:look},
       curl:{r:-2+11*breeze(3)},lock:{r:-4+17*breeze(5)},
       cloak:{x:25,y:-46,r:-4+7*breeze()+roll*1.2},
       shoulderFold:{r:3*breeze(6)-1+roll*.6},
       lining:{r:3*breeze(10)-1},
       crest:{r:4*breeze(12)-1.6},
       tail:{r:7*breeze(17)-3},
       scarf:{r:5+15*breeze(8),c:ripples[ripple][1]}
     }
   });
   function form(id,props={}){
     const o={id:'venn-'+id,...props};
     if(pins[id]){o.px=pins[id][0];o.py=pins[id][1];o.src='traveler/'+id+'.png'}
     if(table[0][id])for(const [key,dest] of [['x','x'],['y','y'],['r','rotation'],['c','cel']]){
       if(!(key in table[0][id]))continue;
       const track=[];
       for(let f=0;f<length;f++){
         const v=R(table[f][id][key]*100)/100;
         if(track.length && track[track.length-1][1]===v){
           if(key==='c')continue;
           if(track.length>1&&track[track.length-2][1]===v){track[track.length-1][0]=f;continue}
         }
         track.push([f,v])
       }
       o[dest]=track[0][1]===track[track.length-1][1]&&track.length<3?track[0][1]:track
     }
     return o
   }
   const shoe={sheet:{width:36,height:36,columns:3}};
   const cloak=form('cloak',{children:[
     form('lining',{x:-75,y:68}),form('tail',{x:-69,y:79}),form('shoulderFold',{x:-65,y:21}),
     form('crest',{x:-57,y:52}),form('drape',{x:0,y:0})
   ]});
   const sweep=(start,n)=>[[0,0],...Array.from({length:n},(_,i)=>[start+i*2,1+i]),[start+n*2,0]];
   const brooch=form('brooch',{x:20,y:-51,sheet:{columns:8,width:16,height:13},cel:sweep(stopping?113:133,7),opacity:.85});
   const amber=form('amber',{x:11,y:-35,sheet:{columns:6,width:20,height:26},cel:sweep(stopping?108:128,5),opacity:.73});
   const head=form('head',{children:[
    form('hair',{x:0,y:0}),form('lock',{x:-4,y:-19}),form('curl',{x:9,y:-29}),amber
   ]});
   const jacket=form('jacket');
   const upper={id:'venn-spine',x:jacket.x,y:jacket.y,rotation:jacket.rotation,children:[
    form('farElbow'),form('farSleeve'),{...jacket,x:0,y:0,rotation:0},form('elbow'),form('sleeve'),
    cloak,form('scarf',{x:-4,y:-55,sheet:{width:106,height:34,columns:1}}),head,form('hood',{x:7,y:-55}),brooch
   ]};
   return [form('farBoot',shoe),form('farShin'),form('farThigh'),form('boot',shoe),form('shin'),form('thigh'),form('hips'),upper]
 }
 return {walk:poses(false),hold:poses(true)}
})();

