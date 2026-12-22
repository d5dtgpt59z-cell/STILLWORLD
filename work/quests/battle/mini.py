from edit import *
edit('combat/hud.js',[
("const enter=rise(.63,.28),come=rise(.67,.26);","const enter=rise(.63,.28);"),
("""   const dx=Math.round((1-come)*66);
   sweep(0,467+dx,404,596,83,-.047);
   headline(p.name,531+dx,393,375,55,-.05,true);
   wrap(quote,378).forEach((line,j)=>type(line,534,445+22*j,paper,0,382));""","""   const line=wrap(quote,378);
   line.forEach((text,j)=>type(text,532,464-12*(line.length-1)+24*j,paper,0,382));"""),
(" function top(f){",""" // One consistent crop for the forecast and the rows, independent of
 // active lineup, costume, animation frame and which companion is ready.
 function face(p,x,y,w,h){
   c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
   c.drawImage(im[p.id+'0'],0,p.hero===4?7:0,128,91,x,y,w,h);
   c.restore()
 }
 function top(f){"""),
("covered?'Split':hero.name;","covered?'Split':'';"),
("     words('> '+dest+amount,932,y+8,redirected||blocked||covered?aqua:hot?red:gold,1,'right');","""     const color=redirected||blocked||covered?aqua:hot?red:gold;
     if(dest)words('> '+dest+amount,932,y+8,color,1,'right');
     else{
       const x=932-width(amount);
       words('>',x-53,y+8,color);
       face(hero,x-37,y+3,33,24);
       words(amount,932,y+8,color,1,'right')
     }"""),
("     const color=p.hp?(on?gold:cream):'#9894aa';\n",""),
("words(p.name,505,y+7,color);","face(p,509,y,43,30);"),
("if(!p.hp)words('Down',586,y+6,red);","if(!p.hp)words('Down',561,y+6,red);"),
("icon(badge,579,y+5);","icon(badge,563,y+5);"),
("if(badge==='build')words(String(s.bolts),602,y+7,aqua);","if(badge==='build')words(String(s.bolts),587,y+7,aqua);"),
("   const mood=p.hp<=p.max*.26?1:s.action?.actor===p.i&&s.action?.key==='attack'?3:0;\n   c.save();c.beginPath();c.rect(18,351,127,145);c.clip();\n   c.drawImage(im[p.id+mood],17,369);c.restore();\n   box(19,496,122,1,brass);centered(p.name,80,501,gold,1,2);","""   const a=s.action;
   const focus=target??(a?.key==='tonic'?a.target:a?.actor===-1?a.intent.target:-1);
   const portrait=s.team[focus]||p;
   const mood=portrait.hp<=portrait.max*.26?1:a?.actor===portrait.i&&a?.key==='attack'?3:0;
   c.drawImage(im[portrait.id+mood],19,391);"""),
("rows(q.name+'   '+q.hp","rows((ally?'':q.name+'   ')+q.hp"),
("'Strike back to refill\\n30% of Venn’s gauge.'","'Strike back to refill\\n30% of your gauge.'"),
("'The double protects '+s.team[a.saved].name+'.'","'The double takes the hit.'"),
("'Venn blocks his own hit.'","'Counter blocks one hit.'"),
("e.name+' targets '+s.team[t.target].name+'.'","e.name+' strikes.'"),
("'Venn will turn a hit back.'","'Turn the next hit back.'"),
("'The blow is bound for Venn.'","'Route the blow to Counter.'"),
("'Restoring '+s.team[a.target].name+'’s HP.'","'Restoring HP.'"),
("'Split protects '+s.team[s.shield].name+'.\\nGuard with the others.'","'Split absorbs one hit.\\nGuard with the others.'"),
("counter(s)?'Venn is ready to counter.':'Pip will return the blow.'","counter(s)?'Relay counter ready.':'Return the next blow.'"),
("'Morrow’s double is waiting.'","'A double stands ready.'"),
("'Pip can send the next\\nsingle hit to Venn.':'Venn is ready to counter.'","'Redirect can turn a hit\\ninto a relay counter.':'Ready to strike back.'"),
("if(s.shield===actor)return 'Split protects '+p.name;","if(s.shield===actor)return 'Protected by Split';"),
("if(p.guard||p.counter)return p.name+' is protected';","if(p.guard||p.counter)return 'Already protected';"),
("if(s.shield>=0)return 'Split protects '+team[s.shield].name;","if(s.shield>=0)return 'Split will take the hit';"),
("else {label=pair;sub=s.team[s.actor].name+' + '+s.team[link.with].name}","else label=pair"),
("words(s.quest||s.team.length<3?'Try again':'Sable’s notes',158,405,gold,2);","words('Try again',158,405,gold,2);"),
("if(a.link)return [a.title,['Sable guides Venn’s strike.','Pip delivers a star.\\nExpose the foe for 2 hits.','Venn volleys the letter.\\nHeal standing allies.','Sable guides Morrow.\\nA double stands guard.','Pip delivers Orrik’s crab.\\nTwo shots ready.','Orrik keeps time. Drain\\n45% from all foe gauges.','Orrik gathers the pieces.\\nHeal each ally by 36 HP.','Vesper catches the echo.\\nRepeat the last blow.'][a.hero]];",r"""if(a.link)return [a.title,['A guided strike.','Deliver a star.\\nExpose the foe for 2 hits.','Volley the letter.\\nHeal standing allies.','A double stands guard.','Deliver the crab.\\nTwo shots ready.','Drain 45% from all\\nfoe gauges.','Gather the pieces.\\nHeal each ally by 36 HP.','Catch the echo.\\nRepeat the last blow.'][a.hero]];"""),
("'Pip routes the blow to Venn.\\nVenn strikes back.'","'Redirect the blow.\\nCounter strikes back.'")
])
