from edit import *
edit("combat/battle.js",[("One has the initials O.B. in a careful hand.","One has an O scratched into the handle.")])
edit("combat/hud.js",[
('const {guardians}=BellBattle.rules','const {champions:guardians}=BellBattle.rules'),
("lines.forEach((line,i)=>words(line,x,y+i*21,col));","""lines.forEach((line,i)=>{
      const fit=x<=162&&x>=155?(y===442?478:272):Infinity;
      if(width(line)<=fit)return words(line,x,y+i*21,col);
      c.save();c.translate(x,y+i*21);c.scale(fit/width(line),1);words(line,0,0,col);c.restore();
    });"""),
("if(a.link)return [a.title,",r"""if(a.signature)return [a.title,[
       'Strike back to refill\n30% of Venn’s gauge.',
       'Chart a weakness. Drain\n30% of the foe’s gauge.',
       'Return a blow to heal\nstanding allies by 24 HP.',
       'A double stands guard.\nWard allies for 24 HP.',
       'Fire now. Save two shots\nfor the next strikes.',
       'Foe gauges lose 25%.\nAlly gauges gain 16%.',
       'Refit one ally. Heal the\nothers by 32 HP.',
       'Echo the copied blow\nat half power.'
     ][a.hero]];
     if(a.link)return [a.title,"""),
("({breakers:'A wave strikes the party.'",r"""({
         sawdust:'Wood chips fly into\nthe party.',whiteout:'The spray hits everyone.',
         mailbag:'The bags fall on everyone.',embers:'Hot embers scatter.',
         bleed:'A burst pipe hits everyone.',overtone:'Unguarded allies lose 15%\nfrom their gauges.',
         washout:'The dock floods.',copies:'Ink strikes everyone.',
         breakers:'A wave strikes the party.'"""),
("words(cmd.name,x+36,y+8,i===selected?gold:cream);","words(cmd.name,x+36,y+8,cmd.signature?.tint||(i===selected?gold:cream));"),
("centered(title,294,407,gold,1.1);","centered(title,294,407,s.action?.signature?.tint||gold,Math.min(1.1,268/width(title)));"),
("if(p.hero===6&&team.some", """if(s.quest&&s.quest.hero===p.hero&&!s.commands)return [
     '2   Counter opens the jaw','2   Survey the squall','2   Return the tariff',
     '2   Split stops the bite','2   Build the crab','2   Attune to expose',
     '3   Guard the flood','3   Guard, then copy'
   ][p.hero];
   if(p.hero===6&&team.some"""),
("return command(1)+' for two shots';","return command(1)+(p.signature?' for three shots':' for two shots');"),
("   if(win&&reward){","""   if(win&&reward?.quest&&s.quest){
     const sig=BellBattle.rules.signatures[s.quest.hero];
     frame(31,46,433,310);
     centered('Victory',247,68,gold,1.62,2);
     rule(76,82,88,true);rule(419,82,88,false);
     centered(road.place,247,110,cream);
     box(63,141,368,1,'#ad8b57b8');
     centered('Weapon earned',247,158,muted);
     centered(reward.name,247,184,gold,1.26);
     centered('Signature learned',247,223,muted);
     centered('2    '+(reward.ability||sig.name),247,249,sig.tint,1.26);
     const lines=[''];
     for(const word of sig.detail.split(' ')){
       const next=(lines.at(-1)+' '+word).trim();
       if(width(next)>372)lines.push(word);
       else lines[lines.length-1]=next;
     }
     lines.forEach((line,i)=>centered(line,247,287+i*21,cream));
   }else if(win&&reward){"""),
("const p=win?(finisher.hp?","const p=s.quest?s.team.find(q=>q.hero===s.quest.hero)||s.team[0]:win?(finisher.hp?"),
("win?p.name:s.team.length<3?","win?p.name:s.quest||s.team.length<3?")
])
