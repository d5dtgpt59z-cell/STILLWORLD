exec(open('../../work/deep/wire.py').read().split("edit('index.html'")[0])
edit('world/depths.js',("  camp:['The last", """  grotto:['The Singing Caves','saltWalk','Tune the shell','rail','ruins'],
  ruins:['The abandoned tide colony','laneAfter','Search the empty house','grotto','city'],
  camp:['The last"""),(" const tag=()=>x<150?", """ const branch=()=>id==='rail'&&y<=334&&abs(x-480)<102;
 const tag=()=>branch()?5:x<150?"""),(" const dest=i=>rooms[id][i]"," const dest=i=>i===5?'grotto':rooms[id][i]"),("    case 'camp':", """    case 'grotto':return api.choose('The shell repeats the last train signal.',['Two notes','Three notes'],i=>{
      if(i){api.mark('resonant');api.fx('chest');api.localLine('Echo','A latch opens in the tide colony.')}
      else api.localLine('Echo','One of the platform bells is still humming.')
    });
    case 'ruins':
      if(!flag('resonant'))return api.localLine('Empty house','A shell-shaped latch. Listen to the cave next door.');
      if(flag('tideBow'))return api.localLine('Empty house','There is a handprint where the bow hung.');
      return story('tideBow',[['Pip','The people who lived here drew their doors on the wall before they left.'],['Venn','There’s a bow behind this one. Look at the string.'],['Pip','It’s a bell rope.'],['Venn','The Tidebow. It’ll give us a head start.']]);
    case 'camp':"""),("   if(id==='rail')for", """   if(id==='rail'){
     for(let j=0;j<7;j++){
       const sx=204+j*90;box(sx,166,12,104,'#14132c');box(sx-7,164,26,6,'#906044');
       lamp(sx,186,flag('signal')?57:28,flag('signal')?'#ffb456':'#48c6c9')
     }
     box(440,243,80,68,dark);
     for(let i=0;i<6;i++)box(440,245+i*11,80,3,'#68878a');
     type('↑   Cave',480,213,mint,.5,128)
   }
   if(id==='city'||id==='ruins'){
     for(let j=0;j<6;j++){
       const sx=193+j*106,yy=214+23*sin(j*3.5);
       box(sx,yy,58,317-R(yy),'#15233b');
       for(let i=0;i<8;i++)box(sx-8+i*4,yy-i*4,74-i*8,4,i%2?'#754050':'#81485b');
       for(let i=0;i<2;i++)box(sx+8+i*29,yy+16,12,18,id==='ruins'?dark:gold);
       box(sx+20,yy+51,17,35,dark)
     }
   }
   if(['nest','well','grotto'].includes(id)){
     for(let j=0;j<64;j++){
       const l=24+R(92*(.5+.5*sin(j*8))**2),sx=j*16;
       box(sx,0,16,l,'#100f29');box(sx+6,l,5,19,'#100f29');
       if(j%6===0)lamp(sx,l+29+10*sin(t+j),23,id==='nest'?'#dc6349':'#4995be')
     }
     for(let i=0;i<11;i++)box(0,400+i*6,960,5,'#22778962')
   }
   if(id==='sky'){
     for(let i=0;i<79;i++)box((i*197)%960,118+(i*87)%157,2,2,paper);
     for(let j=0;j<14;j++)box(164+45*j,252,6,61,dark);
     box(160,245,597,9,gold)
   }
   if(id==='rail')for"""),("   if(!hidden){","   if(!hidden&&!film){"),("     box(0,0,960,540,'#0908228c');","""     box(0,0,960,540,'#090822ac');
     gradient(0,160,960,328,[[0,'#100b2100'],[.28,'#0c0a20e8'],[1,'#100d1ee1']]);"""),("   if(film){\n     const [name", """   if(id==='rail'&&!film&&!hidden&&tag()===2)type('W   Cave stairs',480,125,mint,.5);
   if(film){
     const [name"""),("   if(id==='field')for","""   if(id==='field'){
     for(let j=0;j<49;j++){
       const sx=j*20,stem=12+R(9*sin(j*27));
       box(sx,456-stem,2,stem,'#36596c');
       box(sx-3,453-stem,8,5,j%4?'#f7db93':'#da526c')
     }
   }
   if(id==='field')for"""),("   if(id==='captain'){","""   if(id==='captain'){"""),("     for(const [j,k] of ['scope','starIron','crownDeep','watchWon','fireDeep'].entries())if(flag(k))lamp(390+j*45,282,22,gold)","""     for(const [j,k] of ['scope','starIron','crownDeep','watchWon','fireDeep'].entries())if(flag(k)){
       const xx=390+j*45;box(xx-9,283,18,21,'#8d3f36');box(xx-7,284,14,7,gold);
       lamp(xx,282,22,gold);type(String(j+1),xx,285,paper,.5)
     }"""))
edit('game.js',("    party.crown=!!flags.crownDeep;","""    party.crown=!!flags.crownDeep;
    if(flags.tideBow)for(const b of party)b.haste=(b.haste||0)+8;"""),("   if(/^Digit[1-9]$/.test(k))","   if(k==='KeyN'&&slots[17]&&!contents.shown)return launchJourney(17);\n   if(/^Digit[1-9]$/.test(k))"),(" else if(stage==='title'||stage==='end')titlePage(stage==='end');",""" else if(stage==='title'||stage==='end'){
   titlePage(stage==='end');
   if(stage==='title'&&slots[17]&&!contents.shown&&!overlay)MenuInk(c,im).type('N   Resume New Game +',935,20,cream,1)
 }"""))
edit('combat/scene.js',('     const broken=s.boss.phase>1;', '     const broken=s.boss.phase>1||s.breach;'),("const u=motion&&phase?ramp(z,0,1):1;","const u=motion&&phase?ramp(z,0,1):1;"),('   if(a?.ultimate){',"""   if(s.trial&&s.boss.phase===2){
     const [cx,cy]=anchors[s.boss.id];
     c.save();c.globalCompositeOperation='lighter';
     for(let j=0;j<12;j++){
       const theta=j*PI/6+t*.7;
       const xx=R(cx+cos(theta)*107),yy=R(cy+sin(theta)*82);
       rhomb(xx,yy,7,'#cc3c49');star(xx,yy,5,gold)
     }
     c.restore()
   }
   if(a?.ultimate){"""))
edit('combat/battle.js',("       if(a.ultimate){","""       if(a.ultimate){
         if(s.trial&&!s.breach&&s.boss.phase===1){s.breach=true;expose(e,2)}"""))
edit('world/travel.js',(' let below=null;', ' let below=null;'),("   if(!saved?.below||data!==saved.below){","   if(data!==saved?.below){"))
edit('world/deck.js',("   if(room>=0){\n     const name", """   if(room<0&&api.flag('starIron')){
     c.save();c.globalCompositeOperation='lighter';
     for(const xx of [84,874]){
       const light=c.createRadialGradient(xx,355,0,xx,355,54);
       light.addColorStop(0,'#ffa042a8');light.addColorStop(1,'#ff6a1000');
       c.fillStyle=light;c.fillRect(xx-54,301,108,108)
     }
     c.restore()
   }
   if(room>=0){
     const name"""))
