from pathlib import Path
import shutil
kit=Path('staging/STILLWORLD-Compact')
src=Path('../../outputs/STILLWORLD-First-Light')
back=Path('backup/source')
def edit(f,*pairs):
 a=back/f
 if not a.exists():
  a.parent.mkdir(exist_ok=True,parents=True)
  assert (src/f).read_bytes()==(kit/f).read_bytes(),f
  shutil.copyfile(src/f,a)
 s=a.read_text()
 for old,new in pairs:
  assert old in s,(f,old)
  s=s.replace(old,new,1)
 (kit/f).write_text(s)
edit('world/landmarks.js',('mill(24,25)',"if(!id.includes('turning'))mill(24,25)"))
edit('local-survey.js',('const propList=[]','const propList=[],wheat=[]'),('box(x,b,2,6,', 'if(x%4===0)wheat.push([x,b]);box(x,b,2,6,'),('   Object.defineProperty(map',"""   const ripples=[];
   if(water&&!inside&&!arena){
     const rgb=c.getImageData(0,0,W,H).data;
     for(let y=80;y<H-4;y+=8)for(let x=(y*17)%29;x<W-14;x+=33){
       const i=(y*W+x)*4;
       if(!road(x,y)&&!road(x+11,y)&&rgb[i+2]>rgb[i]+17&&rgb[i+1]>rgb[i]+9)ripples.push([x,y,3+x%7])
     }
   }
   map.breeze={wheat,unit,water,industrial,inside,dark,ripples,props:propList.map(q=>({...q,img:sprite(q.kind,q.tone,q.x,q.y)}))};
   Object.defineProperty(map"""),("return mark('local-'+kind", "if(kind==='mill'&&(id==='district'||id.startsWith('path')))return mark('local-mill-'+tone+'-turning');return mark('local-'+kind"))
with (kit/'local-survey.js').open('a') as f:f.write('\n'+Path('Wayside.js').read_text())
edit('grove/scene.js',('if(indoor)IndoorView.draw','Wayside.field(c,pic,hero,t);\n   if(indoor)IndoorView.draw'),('else person(p,t,hidden);','else {Wayside.idle(c,p,t);person(p,t,hidden)}'),('   c.restore();\n   extension?.overlay','   Wayside.field(c,pic,hero,t,true);c.restore();\n   extension?.overlay'))
edit('journey.js',('atmosphere(t);c.restore();','atmosphere(t);Wayside.field(c,plate,hero,t);c.restore();'),('    BrokenBell.focus(c,hero.',"""    c.save();c.translate(-ox,-oy);c.scale(z,z);Wayside.field(c,plate,hero,t,true);c.restore();
    BrokenBell.focus(c,hero."""))
edit('neighborhoods/routes.js',('   const dir=end=',"""   if(!inside)side.trail=Wayside.trail(plan,walk.open);
   const dir=end="""),('   return Object.entries(plan.stops)',"""   const points=Object.entries(plan.stops)"""),('   }))\n }\n function note',"""   }));
   const path=side.trail;
   if(path&&Wayside.towns[r.id]){
     const [label]=Wayside.towns[r.id];
     points.push({id:'route',x:path.x,y:path.y,ax:path.x,ay:path.y-12,reach:40,label:!has(r,'route')?'Read the waybill':has(r,'home')&&!has(r,'fixed')?'Rebuild '+label:label,used:true})
   }
   return points
 }
 function note"""),("   if(id==='look'&&api.flag", """   if(id==='route'){
     const [name,,who,line,site]=Wayside.towns[r.id];
     if(!has(r,'route')){
       api.mark(key(r,'route'));api.checkpoint();api.fx('pickup');
       return api.localLine(name,'A delivery route runs through here. The waybill calls for '+site+'. '+(has(r,'home')?'Check the stake again with '+who+'.':api.flag('broken')?'Find '+who+' through the missing board.':'The lamp keeper has marked this spot for later.'))
     }
     if(has(r,'fixed'))return api.choose(name,['Talk to '+who,'Take the back way inside','Leave'],i=>{
       if(i===0)api.localLine(who,line);
       if(i===1)cross(()=>{load(r,'room','door');api.fx('door')})
     });
     if(has(r,'home')){
       api.mark(key(r,'fixed'));api.checkpoint();api.fx('chest');
       return api.localLine(who,'We put up '+site+' together. '+line)
     }
     return api.choose(name,['Take the back way to '+r.room,'Stay here'],i=>{
       if(!i)cross(()=>{load(r,'room','door');api.fx('door')})
     })
   }
   if(id==='look'&&api.flag"""))
edit('neighborhoods/view.js',('   const group=walk.party()',"""   Wayside.street(c,s,t,h,api);
   const group=walk.party()"""),('else actor(q,t,hidden);','else {Wayside.idle(c,q,t);actor(q,t,hidden)}'))
edit('sequel/morning.js',('   const lamps=Object.keys(towns)',"""   const fixed=Object.keys(towns).filter(id=>f('lanes_'+id+'_fixed'));
   if(fixed.length)add('wave','The back roads',fixed.map(id=>towns[id]).join('   ·   '),
     fixed.length===1?'On '+Wayside.towns[fixed[0]][0]+', the post goes through again.':fixed.length+' routes open again. The first delivery is a bag of seeds.');
   const lamps=Object.keys(towns)"""))
edit('audio/effects.js',(' return {unlock,mute,quiet,play}',Path('audio.js').read_text()+' return {unlock,mute,quiet,play,ambience}'))
edit('audio/motifs.js',('     const arp=',"""     if(j===0||j===4){
       const echo={roads:[1,2,3],broken:[3,2],ship:[1,3,2],flight:[1,2,3,2],hushAfter:[3,2,1],street:[1,2,3,1]}[id];
       echo?.forEach((k,index)=>add(t+index*1.5,ch[k]+12,2.3,.044,id==='broken'?'reed':'glass',-.32))
     }
     const arp="""))
edit('game.js',('function press(k){',Path('camp.js').read_text()+"""
function press(k){
 if(k==='Digit0'){talk();return}"""),("new Set(['KeyW'","new Set(['Digit0','KeyW'"),('  score();fx.pause',"""  if(stop||mode==='atb')GameEffects.ambience(null);
  score();fx.pause"""),(' stageTime+=dt;',""" stageTime+=dt;
 if(floor(clock*6)!==floor((clock-dt)*6)){
   if(!started||film||combat||stage==='title'||stage==='end'||mute||musicFor()==='atb')GameEffects.ambience(null);
   else{
     const place=current(),d=place?.state?.()||{},room=d.name||d.room||stage;
     const indoors=!!place?.interior?.(),trip=travel?.status(),h=trip?.deck||d.inside||d;
     const points=Array.isArray(d.points)?d.points:(Array.isArray(d.targets)?d.targets:[]).filter(Array.isArray).map(([id,x,y])=>({id,x,y}));
     const focus=points.find(q=>/bell|lamp|wheel|mill|falls|water|pump|engine|gear|valve|ferry/i.test(q.id));
     const kind=room+' '+(focus?.id||'');
     const mode=trip?.cabin||/copper|works|forge|engine|pump|gear|valve|mill|station|rail/i.test(kind)?'mill':
       trip?.mode==='boat'||/salt|brook|bay|quay|shore|pier|dock|ferry|canal|water|falls|tide|rill/i.test(kind)?'water':
       /lamp|bell|abbey|tower|lane|street/i.test(kind)?'bell':'wind';
     const x=(focus?.x??(trip?.cabin?480:!travel&&isRoad(stage)?766:600))-(h.x??600),y=(focus?.y??340)-(h.y??340);
     GameEffects.ambience(mode,x,Math.hypot(x,y),indoors)
   }
 }
"""),(' }else if(!overlay)current().tick(dt);',' }else if(!overlay){current().tick(dt);roadside()}'),(" if(!outing&&scene?.field)return", " if(travel?.interior?.()||current()?.state?.()?.district==='room')return 'wood';\n if(!outing&&scene?.field)return"),('function start(to,resume){','function start(to,resume){\n lastWord="";lastRemark=clock-45;'))
edit('machines.js',('load,hit,hurt,col,broken){','load,hit,hurt,col,broken,stage){'),('     const swing=broken',"""     if((stage>1&&i===parts.length-1)||(stage>2&&i===0)){
       const px=R(W*x/100),py=R(H*y/100);
       c.fillStyle='#28172e';c.fillRect(px-9,py-6,18,12);
       for(let j=0;j<3;j++){
         c.fillStyle=j===1?'#ffe08d':col;c.fillRect(px-7,py-4+j*3,14,2);
         const u=(t*1.4+j*.31)%1;
         c.fillRect(px+R(12*sin(u*6+j)),py-R(45*u),3,4)
       }
       return
     }
     const swing=broken"""),('load,impact,flash,col,broken);','load,impact,flash,col,broken,stage);'))
edit('combat/scene.js',(' function scene(f){',""" let entrance=null;
 function scene(f){"""),('   let pins;',"""   if(entrance===null)entrance=time;
   const intro=motion&&!a&&!s.result?1-ramp(time-entrance,0,.49):0;
   c.save();c.translate(-R(78*intro),-R(32*intro));c.globalAlpha*=1-intro*.18;
   let pins;"""),('   for(const i of [1,0,2])if(s.team[i])heroPose',"""   c.restore();
   if(motion&&a?.actor>=0&&a.foe!=null&&(a.link||a.ultimate||a.key==='attack'&&!active.hp)){
     const u=(a.age-a.impact)/.39;
     if(u>=0&&u<1){
       const [x,y]=contact,k=['#ffad55','#51dcff','#ffd657','#9cef65','#ff7039','#c19aff','#72f0d4','#f378f1'];
       c.save();c.globalAlpha=1-u;
       for(let j=0;j<24;j++){
         const angle=j*PI/12+a.hero*.37+u*(a.hero%2?1:-1),r=22+u*(77+j%4*21);
         const col=k[j%2&&a.link?s.team[a.link.with].hero:a.hero];
         const px=R(x+r*cos(angle)),py=R(y+.75*r*sin(angle));
         if(j%3===0)star(px,py,7,col);else rhomb(px,py,4,col)
       }
       c.restore()
     }
   }
   for(const i of [1,0,2])if(s.team[i])heroPose"""),('   const x=animated?.x??baseX,y=animated?.y??baseY;',"""   const cheer=motion&&s.result==='win'?max(0,sin(clamp((s.ending-i*.049)/.45)*PI)):0;
   const x=(animated?.x??baseX)+R(cheer*[0,-7,9,-6,4,-3,6,-5][hero.hero]),y=(animated?.y??baseY)-R(cheer*[9,14,28,18,7,12,20,16][hero.hero]);"""))
