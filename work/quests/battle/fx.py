from edit import *
edit("combat/creature-fx.js",[
('  function guardianCast(',(d/'casts.js').read_text()+'  function guardianCast('),
("    if(key==='tug'||key==='breakers'){","""    if(BellBattle.rules.trialMoves[key])return trialCast(key,q,sx,sy,targets,pulse,hit);
    if(key==='tug'||key==='breakers'){""")])
edit("combat/sound.js",[
("roll:'toll'};","""roll:'toll',
    mallet:'crush',sawdust:'coals',crosswind:'surge',whiteout:'spume',tariff:'stamp',mailbag:'letters',
    wick:'curtain',embers:'coals',kickback:'punch',bleed:'spume',overtone:'night',bass:'snuff',
    dredge:'march',washout:'spume',blot:'borrow',copies:'audit'};"""),
("if(d.actor>=0)cue('choose');","""if(d.actor>=0)cue('choose');
        if(d.signature)ping([[64,71,76],[71,78,85],[69,73,81],[74,81,85],[66,73,78],
          [62,69,76,81],[76,73,81],[86,81,74]][role],src,.106,.016,.061);""")])
edit("combat/effects.js",[
('shadowPlay(x-65*k,y-64*k,aim[2],aim[3],q,a.copy)',"""shadowPlay(x-65*k,y-64*k,aim[2],aim[3],q,a.copy);
         if(a.signature)shadowPlay(x-65*k,y-96*k,aim[2],aim[3],q-.29,a.copy)"""),
("     }else ward(x-48,y-(id===2?53:75),q,m);","""     }else ward(x-48,y-(id===2?53:75),q,m);
     if(a.signature){
       const hue=a.signature.tint,u=step(q,-.36,.08),r=74-39*u;
       const glow=hold(q,-.36,-.16,.03,.32);
       c.save();c.globalAlpha*=glow;
       const mid=y-66*k;
       for(let j=0;j<6;j++){
         const a=j*TAU/6+u*1.5;
         arc(hue,3,x,mid,r,a,a+.56);
         crystal(x+cos(a)*r,mid+sin(a)*r,9,hue)
       }
       c.restore();
       if(q>-.06)for(const ally of s.team){
         if(!ally.hp||ally.i!==i&&![3,5,6].includes(id))continue;
         const [ax,ay]=slots[ally.i];
         const v=step(q,-.06,.38);
         sparkRing(ax,ay-65,88,v,hue,13);
         groundRing(ax,ay,52+37*v,hue,1-v)
       }
     }""")])
