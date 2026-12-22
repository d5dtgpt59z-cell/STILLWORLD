window.LiftLines={
galley:[
      ['Pip','You put a fork at the empty place again.'],['Venn','Dad always came in late. If I put it away, it feels like I’ve decided he won’t.'],
      ['Pip','I’ll do the washing up. Leave that one.']
    ],
supper:[['Pip','The soup went cold while we waited.'],['Venn','We can warm it up.'],['Pip','That’s what I wanted to hear.']],
sky:[['Pip','A light’s coming up through the waves.'],['Venn','Those are platforms. Someone down there still knows the timetable.'],['Pip','When we reach the Drowned Line, let’s go down.']],
field:[['Venn','All these stones have the same date.'],['Pip','Read the little line at the bottom.'],['Venn','“Everyone who came up alive.”'],['Pip','They put their names here so the next town would trust the lift.']],
rail:[['Pip','Seven tickets. Eight coats on the hooks.'],['Venn','The conductor stayed behind to work the pump.'],['Pip','Should I ring twice?'],['Venn','Three times. That was the signal to tell her they all got out.']],
city:[['Venn','They built this city below the tide. Each house had its own bell rope.'],['Pip','Someone tied the ropes together.'],['Venn','During the shelling. One pull brought everyone down. Nobody untied them.']],
vault:[['Pip','That little glove fits the eighth hole.'],['Venn','The conductor’s glove. The eighth switch let one house stay behind.'],['Pip','The wire’s been cut.'],['Venn','Take the key. We’ll carry the answers up ourselves.']],
ruins:[['Pip','The people who lived here drew their doors on the wall before they left.'],['Venn','There’s a bow behind this one. Look at the string.'],['Pip','It’s a bell rope.'],['Venn','The Tidebow. It’ll give us a head start.']],
camp:[['Pip','If we take the fire upstairs, the light here goes out.'],['Venn','Then we leave my lamp.'],['Pip','Your dad made it.'],['Venn','He made it so somebody walking home in the dark could see.']]
};
// Postal lifts. 24 exposures per second. Props have individual pivots, including
// the signal bell, which must settle before its next stroke.
(()=>{
 const {base,move:m,wash,mist,dust,light,flash}=RoadNegative;
 const files=k=>'plates/lift-'+k+'.png';
 const cuts=[[10,0,388,399],[431,1,400,400],[838,39,416,327],[48,402,340,400],[406,442,426,325],[895,377,303,449],[76,818,275,436],[401,846,408,389],[810,845,444,386]];
 function prop(i,x,y,scale,attrs={}){
   const crop=cuts[i];return {src:files('props'),crop,px:crop[2]/2,py:crop[3]/2,x,y,scale,depth:1.2,...attrs}
 }
 const bg=(k,z=1,a=.5,b=.5)=>({src:files(k),width:704*z,height:392*z,x:320-704*z*a,y:180-392*z*b,depth:.54});
 const fog=(n,y=137)=>mist('veil',-50,y,855,250,-85,n,.31,1.3);
 const steam=(x,y,n)=>mist('smoke',x,y,156,184,47,n,.64,1.15);
 const flare=(f)=>[[0,0],[f-1,0],[f,1],[f+17,0,'out']];
 const pulse=[[0,.26],[17,.53],[28,.34],[42,.49],[53,.23],[82,.41]];
 const bell=(x,y,s)=>prop(0,x,y,s,{px:190,py:23,rotation:[[0,-9],[6,11,'out'],[13,-6,'ease'],[21,3,'ease'],[34,0,'ease']]});
 const rope=(x,y,s)=>prop(6,x,y,s,{py:0,rotation:[[0,7],[22,-4,'ease'],[58,3,'ease'],[104,-2,'ease']]});
 const lamp=(x,y,s)=>[prop(5,x,y,s,{py:18,rotation:[[0,-5],[31,4,'ease'],[75,-3,'ease']]}),light(x,y+s*252,2*s,pulse)];
 const track=(n,end)=>[[0,0],[14,1],[26,4],[29,0],[Math.max(35,n-14),end]];
 function performer(speaker,n,text,listen=false){
   const mouth=[[0,0]];
   let f=6;
   if(!listen)for(const w of text.split(' ')){
     const d=(n-14)*(w.length+1)/(text.length+1);
     if(d>3)mouth.push([Math.round(f),/[ou]/i.test(w)?3:2],[Math.round(f+d*.64),1]);
     f+=d;mouth.push([Math.round(f),0])
   }
   const eyes=track(n,listen?1:0);
   return speaker==='Pip'?{x:640,sx:-1,children:[PipPortrait(eyes,mouth,n)]}:VennPortrait({eyes,mouth})
 }
 window.HomeRig={performer,prop,bell,rope,lamp,steam,fog};
 function shot(id,n,plate,zoom,planes=[],shade=.15){
   return {id,frames:n,camera:{scale:m(zoom<0?1-zoom:1,zoom<0?1:1+zoom,n-1),x:m(-10,10,n-1),px:320,py:155},
     layers:[typeof plate==='string'?bg(plate):plate,wash('#0b1024',shade),...planes.flat(3),dust(n,.49,1.6)]}
 }
 const key=(x,y)=>prop(1,x,y,.68,{rotation:m(-42,13,79)});
 const shots={
  galley:['A Place Kept','morning','galley', [steam(244,9,58),lamp(563,-38,.66)],'supper', [prop(3,117,m(344,227,41),.67,{rotation:m(-17,-39,45)})]],
  supper:['Still Warm','score','supper',[steam(123,81,52)],'galley',[prop(4,320,229,.84),steam(226,-30,70)]],
  sky:['A Light Below','promo','sky',[light(410,142,2,pulse),fog(80,223)],'rail',[fog(76),flash(425,116,1.3,flare(21))]],
  field:['Those Who Came Up','score','field',[fog(65),lamp(57,38,.75)],'field',[prop(7,331,203,.84),light(242,151,1.5,pulse)]],
  rail:['The Last Signal','score','rail',[steam(375,-26,80),fog(70,181)],'glove',[prop(2,m(575,419,46),m(365,192,54),.68,{rotation:m(32,-17,63)})]],
  city:['One Pull','morning','city',[rope(76,-44,1.1),rope(554,-92,1.4)],'city',[prop(8,342,210,.77,{rotation:m(-12,-6,70)}),prop(7,100,275,.42)]],
  vault:['The Eighth Key','promo','vault',[fog(67,170),light(317,96,1.6,pulse)],'glove',[key(m(216,330,82),m(226,153,76))]],
  ruins:['The Door They Drew','morning','ruins',[fog(78,168),rope(560,-87,1.2)],'grotto',[rope(315,m(-202,-32,55),.92),light(314,144,2,pulse)]],
  camp:['Leave the Lamp','score','camp',[steam(113,83,72),light(174,232,1.8,pulse)],'camp',[lamp(348,m(-198,-9,70),.78),fog(65,201)]]
 };
 const marks={galley:163,supper:68,sky:322,field:12,rail:241,city:280,vault:443,ruins:42,camp:346};
 for(const [k,[title,music,opening,front,insert,props]] of Object.entries(shots)){
   const cuts=[],captions=[],extra=[];
   let frame=0;
   const add=s=>{cuts.push(s);frame+=s.frames};
   add(shot('Establish · '+title,54,opening,.14,front));
   LiftLines[k].forEach(([who,line],i)=>{
     const n=Math.max(63,Math.ceil(line.length*1.47)+15);
     let words=line.split(' '),best=0,diff=Infinity;
     for(let j=1;j<words.length;j++){
       const delta=Math.abs(words.slice(0,j).join(' ').length-line.length/2);
       if(delta<diff){best=j;diff=delta}
     }
     if(line.length>44)words[best-1]+='\n';
     captions.push([frame+3,frame+n-2,who,words.join(' ').replace('\n ','\n')]);
     if(i===1){
       const cut=Math.min(48,Math.floor(n*.58));
       if(['galley','city','rail','camp','sky'].includes(k)){
         add(shot('What remains',cut,insert,-.11,props,.29));
         add(shot('Answer',n-cut,opening,.08,[performer(who,n-cut,line),fog(n-cut,270)],.41))
       }else add(shot('What remains',n,insert,-.11,props,.29))
     }else{
       let face=performer(who,n,line);
       if(i===2&&['camp','city','galley','supper'].includes(k)){
         const other=performer(who==='Venn'?'Pip':'Venn',n,'',true);
         const pair=who==='Venn'?[face,other]:[other,face];
         face=[{children:[pair[0]],scale:.77,x:-30,y:85},{children:[pair[1]],scale:.75,x:187,y:90}]
       }
       const behind=i===2?insert:opening;
       add(shot(who+' · '+i,n,bg(behind,1.29),i?.086:.045,
         [face,light(who==='Pip'?435:125,144,1.27,pulse),fog(n,293)],.44))
     }
     if(i===1&&['field','ruins','vault'].includes(k)){
       const listener=LiftLines[k][1][0];
       add(shot('Listen',29,opening,.055,[performer(listener,41,'',true)],.5))
     }
   });
   if(k==='rail'){
     for(let j=0;j<3;j++){
       extra.push({src:'signalChime',at:frame+6,volume:.78});
       add(shot('Stroke '+(j+1),j===2?58:24,bg('rail',1.24),.07,[bell(320,15,.84),flash(350,242,1.4,flare(6))],.48))
     }
   }else if(k==='vault'){
     extra.push({src:'signalChime',at:frame+28,volume:.48});
     add(shot('Unlock',70,'vault',.28,[prop(1,318,130,m(.88,.13,29),{rotation:m(-50,131,30)}),flash(316,125,2,flare(29)),light(314,130,2.4,flare(31))]))
   }else if(k==='camp'){
     add(shot('The way home',93,'camp',-.23,[lamp(182,104,.35),mist('veil',-96,173,816,190,89,93,.38)]))
   }else add(shot('Hold',49,k==='sky'?'rail':opening,-.13,[fog(49,202),light(317,118,1,pulse)]));
   cuts[0].transition={type:'fade',frames:9};
   const last=cuts.at(-1);last.layers.push(wash('#060415',[[0,0],[last.frames-17,0],[last.frames-1,1]]));
   Reels['lift_'+k]={...base,title,registration:4096,shots:cuts,captions,audio:[
     {src:music,trim:marks[k],volume:[[0,0],[19,.72],[frame-39,.72],[frame,0]]},...extra]}
 }
})();
