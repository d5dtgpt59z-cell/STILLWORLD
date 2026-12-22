// The Last Dispatch. All offsets, including the Foley cues, are 24 fps frames.
(()=>{
 const {base,move:m,wash,dust,light,flash,mist,fall}=RoadNegative;
 const {steam,rope,bell,lamp,fog}=HomeRig;
 const fuse=t=>[[0,0],[t-2,0],[t,.86],[t+17,0,'out']];
 const glow=[[0,.16],[19,.38],[26,.12],[51,.43],[62,.14],[99,.29],[131,.07]];
 const smoke=(n,y)=>mist('smoke',-86,y,675,289,178,n,.41,1.6);
 const sparks=(x,y,f)=>({blend:'screen',particles:{stamp:{src:'plates/sun.png',px:100,py:67},
   paths:Array.from({length:28},(_,j)=>{const d=17+j%13,a=j*9.3,r=24+j*2;return {birth:f+j%7,life:d,scale:.022+j%4*.014,x:m(x,x+r*Math.cos(a),d,'out'),y:[[0,y],[8,y-24+r*Math.sin(a)],[d,y+33+r*Math.sin(a),'in']],opacity:m(1,0,d)}})}});
 const shots=[],captions=[];let at=0;
 function take(id,frames,who,line,fx=[],pan=0,rise=0,z=1,transition=0){
   const src='war_'+({bridge:'siege',answer:'heart',order:'command',command:'command'}[id]||id);
   const layers=[{src,x:-56,y:-32,width:752,height:423,depth:.64},...fx.flat(3),dust(frames,.37,1.2)];
   const s={id,frames,camera:{x:m(-pan,pan,frames-1),y:m(rise,-rise,frames-1),scale:m(z,1,frames-1)},layers};
   if(transition)s.transition={type:shots.length?'dissolve':'fade',frames:transition};
   shots.push(s);captions.push([at+12,at+frames-9,who,line,id]);at+=frames
 }
 take('siege',144,'Narrator','The War of Severance began with a shot\nacross the river.',[smoke(141,113),light(253,132,2,fuse(44))],41,0,1.15,19);
 take('bridge',111,'Narrator','By winter, there wasn’t a bridge left to cross.',[flash(477,175,2.2,fuse(20)),sparks(477,175,20),fog(110,194)],-21,8,1.48);
 take('foundry',158,'Narrator','Deep beneath the Spindle, engineers built\nthe Preservation Machine.',[sparks(481,181,19),sparks(124,172,64),steam(345,147,157),rope(60,-55,1.25)],19,40,1.26,14);
 take('heart',143,'Narrator','They gave it a voice.\nThey called it the Archive.',[light(363,147,2.6,glow),fog(141,226)],0,26,1.4);
 take('rescue',94,'Conductor','This way! Get the children into the mail lift!',[flash(221,78,1.3,fuse(9)),smoke(91,245)],-30,0,1.09);
 take('shaft',99,'Girl','Wait! My mum’s still up there!',[rope(565,m(-34,-304,85),1.6),fog(98,227)],0,-42,1.08);
 take('girl',114,'Conductor','She’ll hear the bell. I promise.',[light(90,97,1.8,glow)],20,3,1.18);
 take('ropes',174,'Narrator','They tied the bell ropes together.\nOne pull could shelter a whole street.',[lamp(577,-23,.63),fog(171,251)],-19,38,1.13);
 take('lever',117,'Engineer','Hold them in this moment!\nUntil the shelling stops!',[steam(66,41,100),sparks(451,281,81),flash(457,270,1.9,fuse(81))],17,-20,1.14);
 take('answer',97,'Archive','What are my instructions?',[light(364,146,3.3,fuse(23)),light(364,146,2,glow)],0,0,1.6);
 take('order',133,'Engineer','Keep them safe.',[light(499,96,2.3,glow),wash('#070412',[[0,0],[81,0],[125,1]])],-15,0,1.13);
 take('peace',153,'Narrator','When the war ended, the bells rang\nfor three days.',[fall([[2,121,583,-18,-160,367,0,194,.36,56]]),light(173,67,1.8,glow)],35,7,1.09,18);
 take('relay',153,'Narrator','Far below, the machine kept its promise.',[light(208,80,1.1,glow),fog(150,251)],-30,0,1.27,13);
 take('crane',157,'Narrator','Generations later, in a little town\ncalled Larkwell…',[steam(389,-103,148),light(186,104,1.6,glow)],18,11,1.08,23);
 Reels.severance={...base,title:'The War of Severance',registration:4096,shots,captions,audio:[{src:'warScore'}]};
})();
