from pathlib import Path
def edit(f,*rules):
 p=Path(f);s=p.read_text()
 for a,b in rules:
  assert a in s,a
  s=s.replace(a,b,1)
 p.write_text(s)
edit("grove/scene.js",("const cam=indoor?IndoorView.camera(plan,im,hero,api.zoom,hidden):null;","const cam=indoor?IndoorView.camera(plan,im,hero,api.zoom,hidden):extension?.camera?.(room,hero);"),("words(c,929,23,'K   Party", "words(c,929,23,room==='red'?'Y   Atlas     ·     H   Journal':'K   Party"))
edit('crossing/view.js',
 ("const z=n===7?.425:.76,x=n===7?271:-380,y=n===7?-44:n===5?-72:-78;", "const z=n===7?.425:.69,x=n===7?271:-380,y=n===7?-49:-85;"),
 ("g.addColorStop(1,'#08091e66');","g.addColorStop(.70,'#08091e66');g.addColorStop(n===7?.981:.743,'#08091eff');"),
 ("c.drawImage(im.map,x,y,1586*z,992*z);","box(c,0,0,960,540,'#08091e');c.drawImage(im.map,x,y,1586*z,992*z);"),
 ("gem(c,a,h,mint);text(labels[j],a,h>260?h+14:h+20,mint,2)", """gem(c,a,h,mint);
     const lx=n!==7&&a>630?a-91:a,ly=h>256?h-30:h+16;
     text(labels[j],lx+2,ly+2,'#06071d',2);text(labels[j],lx,ly,mint,2)"""),
 ("function people(room,cast,t,near){", """function camera(room,hero){
   // The homecoming has its own blocking regardless of the battle lineup.
   // The feet, faces and both sides of the workbench must clear the text.
   if(room==='home'&&page()){
     const x=page()==='tSoup'?1231:page()==='tKettle'?423:834;
     const z=.83;
     return {z,x:Math.min(1672*z-960,Math.max(0,x*z-480)),y:141}
   }
   if(room==='lane'&&page()==='tTower')return {x:0,y:0,z:.83};
 }
 function people(room,cast,t,near){"""),
 ("if(room==='home')npc(834,425,2,'merchants',1.03);","""if(room==='home'){
     const atTable=page()==='tSoup'||b.ate;
     if(page()){
       cast.length=0;
       if(page()==='tSoup'){
         member(0,1197,483,'E');npc(1435,453,2,'merchants')
       }else if(page()==='tKettle'){
         member(0,428,524,'W');member(5,244,525,'E');npc(606,461,2,'merchants')
       }else{
         member(0,781,548,'N');member(2,1041,564,'N');npc(872,418,2,'merchants')
       }
     }else{
       cast.splice(2);cast[0].hero=0;cast[1].hero=2;
       npc(atTable?1435:872,atTable?453:418,2,'merchants')
     }
   }"""),
 ("if(room==='lane'){\n     npc", """if(room==='lane'){
     if(page()==='tTower'){
       cast.length=0;member(0,330,385,'W');member(1,518,398,'W');member(2,423,430,'N');
       member(4,219,410,'N');npc(319,293,2,'merchants');return
     }
     if(page()==='tFenn'){
       cast[0].hero=0;cast[1].hero=1;cast[2].hero=2
     }
     npc"""),
 ("return {rooms,intro,light,people,overlay,finish}", "return {rooms,intro,light,people,camera,overlay,finish}"),
 ("if(lost)gem(c,342,286,mint);","if(lost)gem(c,342,286,mint);"))
edit("game.js",
 ("center(n+'   '+(slots[n]?'Resume '+at:'')+(slots[n]?'':' '+chapters[n])","center(n+'   '+(slots[n]?'Resume Ch. '+at:chapters[n])"),
 ("panel(c,197,464,566,56,false);center(flag('broken')?", """if(flag('broken')){
     const [postX,postY]=[365,299],home=[320,165];
     c.save();c.strokeStyle=gold;c.lineWidth=2;c.setLineDash([4,6]);c.beginPath();
     c.moveTo(postX,postY);c.lineTo(351,236);c.lineTo(...home);c.stroke();c.restore();
     for(const [name,x,y] of [['Larkwell',...home],['Redpost',postX,postY]]){
       gem(c,x,y,name==='Larkwell'?gold:sea);panel(c,x-124,y-15,105,28,false);
       center(name,y-8,cream,1,x-71)
     }
   }
   panel(c,197,464,566,56,false);center(flag('broken')?"""),
 ("if(flags.joined||growth.harbor)","if(flags.joined||growth.harbor)") if False else ("+(flags.joined||growth.harbor?'   ·   K   Party':'')", "+(!flags.broken&&(flags.joined||growth.harbor)?'   ·   K   Party':'')"),
 ("if(k==='KeyK'){\n   if(stage==='title')return;","if(k==='KeyK'){\n   if(stage==='title')return;\n   if(flags.broken){tip('Pip is on his own. The others still have their gear.');return}"))
edit("dialogue.js",("words(c,tx,400,q.speaker.toUpperCase(),ac,3);\n  const nameWidth=F.width(q.speaker.toUpperCase(),3);","const speaker=q.speaker==='Hush'?'HUSH    ·    IN INK':q.speaker.toUpperCase();\n  words(c,tx,400,speaker,ac,3);\n  const nameWidth=F.width(speaker,3);"))
edit("crossing/quay.js",
 ("He means the rack.","The rack was most of it."),
 ("G0 I know. I seem to have acquired a little wooden foot.","G0 I know. I seem to have acquired a little wooden foot."),
 ("P0 And the roll","P0 And the roll") if False else ("G0 Here. There’s a second roll of paper coming out.","G0 Here. There’s a second roll of paper coming out."),
 ("G0 I told you it would be six.","G0 Six on the dot."),
 ("P0 The box","P0 The box") if False else ("G0 I know this box. It’s mine.","G0 The second drawer in the freight box. I know this one. It’s mine."),
 ("C0 The number on the back matches the job slip.","C0 The number on the back matches the job slip.\nG0 Here, Venn. I’m lending you the key I found with it."),
 ("G0 You can have it for the door. Just let me put it back on the coat if we ever find it.","G0 I’m keeping the button. I want to put it back on the coat if we ever find it."),
 ("P0 There’s one seat left on the mail coach.","P0 We brought the freight box up with us. There’s one seat left on the mail coach."),
 ("P0 We can save it another trip.","P0 We can save it another trip.") if False else ("V0 Those are addresses.","V0 Those are addresses.") if False else ("P0 There’s one seat","P0 There’s one seat") if False else ("G0 The second drawer in the freight box. I know this one. It’s mine.","G0 I know this box. It’s mine."))
edit("crossing/city.js",
 ("P0 Hush. Did you sign all these?", "P0 Hush. Did you sign all these?"),
 ("P0 Where did you go after they shut the office?","P0 Where did you go after they shut the office?"),
 ("V0 He couldn’t", "V0 He couldn’t") if False else ("V0 Here’s my dad’s name. He couldn’t have written that. He hasn’t been able to close his hand since the winter I left.","V0 Here’s my dad’s name. He couldn’t have written that. He’s had to write with his left hand since the winter I left."),
 ("E0 She used to work","E0 She used to work") if False else ("P0 Here’s the pension. They sent it to a street that’s been underwater for ninety years.","P0 Ivo’s mother has a pension sitting here. They sent it to a street that’s been underwater for ninety years."))
edit("crossing/spire.js",
 ("V4 “I was the one who took the money out of the clock.”","V4 “I’m sorry I left you on the doorstep with those men.”"),
 ("Y0 All that way over the clock money?","Y0 Why would you think I wouldn’t want to see you?"),
 ("Y0 You came back in the dark and put a week’s pay through the letter box. You took the pennies out of the clock to pay the ferryman. I heard you counting them.","Y0 You came back in the dark. Put a week’s pay through the letter box and waited on the step. I could hear you working up the nerve to knock."),
 ("V0 I stood there quite a while.","V0 The ferry went without me."),
 ("G0 Well","G0 Well") if False else ("P0 Hush, that’s your H. A little roof over the uprights.","P0 Hush, that’s your H. I’d know your writing anywhere."),
 ("U0 Outside survey suspended. Extending shelter to all remaining districts.","U0 Release failed. Extending shelter to all remaining districts."))

