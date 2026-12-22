exec(open('../../work/deep/wire.py').read().split("edit('index.html'")[0])
edit('world/view.js',('c.save();globe(map,p,t);','c.save();globe(map,p,t);PostalWeather(api);'))
edit('world/travel.js',('const link={...api,keys,','const link={...api,get age(){return api.age},keys,'),("state:()=>town?.state()", "get score(){return below?(cabin?'homecoming':'vault'):'road'},state:()=>town?.state()"))
edit('game.js',("travel?'road':outing", "travel?travel.score:outing"),("if(!paused&&!combat&&!dialogue&&!film&&!overlay){\n   if(travel", "if(!paused&&!combat&&!dialogue&&!film&&!overlay){\n   if(travel"),("flags={legacy,plus:true", "flags={legacy,plus:true"))
edit('neighborhoods/streets.js',("function animate(c,t){","function animate(c,t,{home=false,pace=0}={}){"),("if(occupied){\n     c.save();c.translate(px*2,","if(occupied&&!home){\n     c.save();c.translate(px*2+pace,"))
edit('neighborhoods/view.js',("   plan.animate?.(c,t,{lit});","""   const home=((api.age||0)+78)%180>138||((api.age||0)+78)%180<32;
   const pace=api.reduced?0:R(31*sin(t*.53));
   plan.animate?.(c,t,{lit,home,pace});
   if(home&&s.part==='room'){
     const point=points.find(q=>q.id==='local');
     if(point)c.drawImage(im.residents,0,0,64,96,point.x-102,point.y-99,64,96)
   }"""),('plan.front?.(c,h.x,h.y);c.restore();',"plan.front?.(c,h.x,h.y);c.restore();if(s.part==='street')PostalWeather(api,true);"))
edit('neighborhoods/routes.js',("   api.localLine(b.local,b.line)","""   const hour=((api.age||0)+78)%180;
   if(d==='street'&&(hour>138||hour<32)&&!b.lit)return api.localLine('A note on the lamp','I’ve gone indoors. Leave any spare parts by the door. I’ll be back at first light.');
   api.localLine(b.local,b.line)"""))
edit('encounter.js',("   if(picker()){", """   if(code==='Digit7'&&!picker()&&!choosing()){
     if(game.ultimate())cue('ready');else info('Take a turn first. One ultimate per traveler.');
     return
   }
   if(picker()){"""),('       hud.draw(f)','''       hud.draw(f);
       if(!s.result&&!s.action&&!picker()&&s.team[s.actor]?.charged&&!s.team[s.actor].spent){
         const u=MenuInk(c,im);c.fillStyle='#0b0823df';c.fillRect(712,346,230,31);
         u.type('7   Ultimate',827,352,u.gold,.5,211)
       }'''),("action:a?.key||''","ultimate:!!a?.ultimate,action:a?.key||''"))
edit('combat/hud.js',("const start=235-35*(s.pets.length-1);","const spacing=Math.min(70,418/s.pets.length),start=235-spacing*(s.pets.length-1)/2;"),("const x=start+70*i,on=i===index;","const x=start+spacing*i,on=i===index;c.save();c.translate(x,430);c.scale(spacing/70,spacing/70);c.translate(-x,-430);"),("if(p.evolved)star(x+24,403,5,gold)","if(p.evolved)star(x+24,403,5,gold);c.restore()"))
edit('combat/scene.js',("   scenery(s,t,mine,phase,z,f.grove,f.copper);","""   scenery(s,t,mine,phase,z,f.grove,f.copper);
   if(s.trial){
     const broken=s.boss.phase>1;
     for(const xx of [69,423]){
       for(let j=0;j<7;j++){
         if(!broken||j<2){
           box(xx,302-j*30,32,29,'#251c39');box(xx+3,304-j*30,25,24,'#63506a');
           box(xx+5,305-j*30,4,21,'#bba879')
         }else{
           const u=motion&&phase?ramp(z,0,1):1;
           box(xx+R(sin(j*8)*67*u),R(mix(302-j*30,323-j%3*6,u*u)),24,12,'#534368')
         }
       }
     }
     if(broken)light(220,238,211,'#ff414f',.48)
   }"""),("   if(a?.key==='summon')visit(s,a,motion);","""   if(a?.ultimate){
     const color=['#ffbf52','#77eaff','#fff391','#9bff7b','#ffa076','#aa86ff','#8eefff','#f595ef'][a.hero];
     const u=motion?clamp(z/a.impact):1;
     if(motion&&u<1){
       c.save();c.globalAlpha=hold(z,0,.14,1,1.31);
       box(0,69,960,238,'#100c2aec');box(0,68,960,3,color);box(0,304,960,3,color);
       const face=im[s.team[a.actor].id+'P'];
       c.beginPath();c.rect(0,70,960,234);c.clip();
       for(let j=0;j<70;j++)box(R((j*389+u*920)%1150)-140,72+j*23%231,25+j%7*15,1,j%5?'#493759':color);
       if(face)c.drawImage(face,0,0,320,320,R(548-90*u),13,422,422);
       centered(a.title,274,175,color,1.7);c.restore()
     }
     if(motion&&z>a.impact-.24){
       const v=ramp(z,a.impact-.24,a.impact+.18);
       for(let j=0;j<38;j++){
         const r=R(abs(1-2*v)*260),theta=j*2.4+v*4;
         rhomb(R(contact[0]+cos(theta)*r),R(contact[1]+sin(theta)*r*.6),5,color)
       }
     }
   }
   if(s.crown&&motion&&a?.link)for(let j=0;j<9;j++)star(480+R(cos(j+z*5)*130),200+R(sin(j+z*5)*84),6,gold);
   if(a?.key==='summon')visit(s,a,motion);"""))
edit('sequel/morning.js',("     const pos=t/6", """     const names=['Venn','Sable','Pip','Morrow','Orrik','Vesper','Noll','Hush'];
     for(const [i,q] of Object.entries(p.quests||{}))if(q.step===3)
       roll.push([names[i].toUpperCase(),PersonalStories[i].title,PersonalStories[i].keeps[q.reply]]);
     if(api.flag('ledgerDeep'))roll.push(['LOWER ORISON',api.flag('namesDeep')?'The nursery fills with names.':'The letters reach their families.',api.flag('fireDeep')?'A lamp burns beside the last signal.':'The last train brings the night shift home.']);
     const pos=t/6"""),("keys([['E','Visit Larkwell'],['X','Title']]", "keys([['E','Visit Larkwell'],['N','New Game +'],['X','Title']]"))
