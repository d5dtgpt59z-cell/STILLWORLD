// Drive the resolver only through commands and 1/60 s ticks. Draw frames on
// both sides of contact, during hit-stop and on every distinct return path.
async options=>{
 'use strict';
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const im={};
 await Promise.all(Object.entries(ArtFiles).map(async ([key,src])=>{
   const pic=new Image();pic.src=src;await pic.decode();im[key]=pic;
 }));
 const canvas=document.createElement('canvas');
 canvas.width=960;canvas.height=540;
 const c=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
 c.imageSmoothingEnabled=false;
 const paint=BellPaint(c),hud=BellHUD(c,im,paint);
 const report={runs:[],frames:0,reducedFrames:0,protectedRows:0,examples:{},actions:{},hits:{},returns:{},status:{},defeats:{},revivals:0,areaSlots:{}};
 const seen=new Set(),reduced=new Set(),ms=[],lowMs=[];
 const count=(map,key)=>{map[key]=(map[key]||0)+1};
 const stills=options.shots;
 const dt=1/60;
 function fight(id,plan){
   const mode=plan==='idle'?'active':'wait';
   const view=BellScene(c,im,paint);
   let time=0,selected=0,action='',newHit=false,damageTargets=[],expected=[],numbers=[];
   function signal(kind,d,s){
      view.emit(kind,d,s);
      if(kind==='begin'||kind==='phase'){
        const a=s.action;
        action=[id,a.actor,a.key,a.foe,a.target,s.boss.phase].join('/');
        damageTargets=[];numbers=[];
        if(a.intent?.area)expected=s.team.filter(p=>p.hp).map(p=>p.i);
        count(report.actions,a.actor+'/'+a.key);
      }
      if(kind==='impact'||kind==='response'){
        newHit=true;
        count(report.hits,d.key);
        if(kind==='response')count(report.returns,d.returnType);
      }
      if(kind==='damage'||kind==='block'){
        damageTargets.push(d.target);
        if(kind==='damage'&&d.target>=0)numbers.push({index:d.target,amount:String(d.damage)});
      }
      if(kind==='status')count(report.status,d.label);
      if(kind==='defeat')count(report.defeats,s.enemies[d.foe].id);
      if(kind==='heal'&&d.revived)report.revivals++;
   }
   const g=BellBattle(mode,signal,id),s=g.s;
   // Check final text positions in screen space. A hit on each party member
   // should show a separate number above that hero in both motion modes.
   function areaContact(f,token){
      const draw=RidgeType.draw,labels=[];
      RidgeType.draw=function(ctx,txt,x,y,color,scale=1){
         const m=ctx.getTransform();
         labels.push({txt,x:m.e+m.a*(x+RidgeType.width(txt,scale)/2),y:m.f+m.d*y});
         return draw.apply(this,arguments);
      };
      try{view.scene(f)}finally{RidgeType.draw=draw}
      for(const {index,amount} of numbers){
        const [x,y]=view.slots[index];
        check(labels.some(p=>p.txt===amount&&Math.abs(p.x-x)<15&&p.y>95&&p.y<y-45),
              token+' missing damage label over hero '+index);
        count(report.areaSlots,s.action.key+'/'+index);
      }
   }
   function draw(why,opts={}){
      const token=action+'/'+why;
      if(seen.has(token))return;
      seen.add(token);
      const snapshot=JSON.stringify(s);
      const frame={s,id,time,selected,foe:null,target:null,mode,mute:false,
                   commands:g.list(s.actor,opts.foe??0),note:'',...opts};
      for(const motion of [true,false]){
        const f={...frame,motion},start=performance.now();
        if(why==='contact'&&s.action.intent?.area)areaContact(f,token);
        else view.scene(f);
        // Only the dark arena clear may reach the lower HUD before it draws.
        const data=c.getImageData(0,384,960,156).data;
        for(let i=0;i<data.length;i+=4){
          if(data[i]!==10||data[i+1]!==10||data[i+2]!==27)
             throw Error(token+' leaked into HUD at '+(i/4%960)+','+(384+Math.floor(i/3840)));
        }
        report.protectedRows+=156;
        hud.draw(f);
        c.getImageData(1,1,1,1);
        (motion?ms:lowMs).push(performance.now()-start);
        check(c.getTransform().isIdentity&&c.globalAlpha===1&&c.globalCompositeOperation==='source-over',
              token+' leaked canvas state');
        check(JSON.stringify(s)===snapshot,token+' renderer mutated the resolver');
        if(motion)report.frames++;else report.reducedFrames++;
        const a=s.action;
        if(a){
          const k=a.returned?'return-'+a.returnType:a.key==='attack'?a.title.toLowerCase():a.key;
          const key=motion?k+'-'+why:'reduced-'+k;
          const primary=why==='contact'||why==='reply'||(k==='phase'&&why==='crest');
          if(!motion&&primary&&!reduced.has(k)){
            const before=c.getImageData(0,0,960,384).data;
            view.scene({...f,time:time+.72});
            hud.draw({...f,time:time+.72});
            const after=c.getImageData(0,0,960,384).data;
            for(let i=0;i<before.length;i++){
              if(Math.abs(before[i]-after[i])>2)throw Error(token+' reduced mode still animates at '+(i>>2)%960+','+Math.floor(i/3840));
            }
            reduced.add(k);
          }
          if(stills&&!report.examples[key]&&(
             (motion&&primary)||
             (!motion&&primary&&['map','rush','refract','coals','toll'].includes(k))
          ))report.examples[key]=canvas.toDataURL('image/png').split(',')[1];
        }
      }
   }
   action=id+'/start';draw('ready');
   for(let n=0;n<60*240;n++){
      if(g.canAct()&&(plan!=='idle'||!s.started)){
         const choices=g.list(),priority=s.team.filter(p=>p.hp<p.max).sort((a,b)=>a.hp-b.hp)[0]??s.team[0];
         let index=0;
         if(plan==='quick'&&s.commands===1)index=1;
         if(plan==='guard'&&s.commands<3&&!choices[2].disabled)index=2;
         if(plan==='skills'&&!choices[1].disabled)index=1;
         if(plan==='skills'&&priority.hp<65&&!choices[3].disabled)index=3;
         if(plan==='mail'&&s.actor===2&&!choices[1].disabled)index=1;
         if(plan==='guard'&&s.commands===3&&!choices[3].disabled)index=3;
         const choicesOfTarget=g.available(index);
         const dest=index===3?priority.i:plan==='quick'?choicesOfTarget.at(-1):choicesOfTarget[0];
         selected=index;
         if(choicesOfTarget.length>1||index===3){
           action=id+'/'+plan+'/target/'+index+'/'+s.actor;
           for(const j of choicesOfTarget)draw('pick-'+j,index===3?{target:j}:{foe:j});
         }
         check(g.choose(index,dest),id+' invalid '+plan+' command '+s.commands);
      }
      if(s.freeze<=0)view.update(dt);
      time+=dt;
      g.tick(dt);
      const a=s.action;
      if(a){
        const q=a.age-a.impact;
        if(a.actor===-2){
          if(q>-.22&&q<0)draw('wind');
          else if(q>=0&&q<.16)draw('crest');
          else if(q>.6)draw('settle');
        }else if(newHit){
          action+='/'+(a.returnType||'straight')+'/'+damageTargets.join('-')+(s.enemies[a.foe].hp?'':'/defeat');
          if(a.intent?.area&&!a.returned){
            check(damageTargets.join()===expected.join(),action+' missed a living target');
          }
          draw(a.returned?'reply':'contact');
        }else if(q<-.2&&q>-.25)draw('wind');
        else if(q<0&&q>-.065)draw('near');
        else if(q>=0&&q<.04&&s.freeze>0)draw('hold');
        else if(q>.09&&q<.18)draw('crest');
        else if(q>.27&&q<.38)draw('settle');
        else if(a.returnType&&q>.42&&q<.49)draw('return');
        else if(a.returned&&q>.61&&q<.76)draw('tail');
      }
      newHit=false;
      if(s.result){
        action=id+'/'+s.result;
        if(s.ending<.3)draw('ending');
        if(s.ending>.48)draw('fade');
        if(s.ending>1.2){draw('result');break}
      }
   }
   check(s.result,id+' '+plan+' stalled');
   if(plan==='skills'||plan==='quick')check(s.result==='win',id+' '+plan+' did not win');
   if(plan==='idle')check(s.result==='loss',id+' idle did not lose');
   report.runs.push({id,plan,result:s.result,commands:s.commands,best:s.best,team:s.team.map(p=>p.hp),phase:s.boss.phase});
 }
 for(const id of Object.keys(BellBattle.rules.rooms)){
    for(const plan of ['skills','idle'])fight(id,plan);
    if(id==='bridge')fight(id,'mail');
    if(id==='mine')fight(id,'quick');
    if(id==='mine'||id==='bridge')fight(id,'guard');
 }
 for(const name of [...Object.keys(BellBattle.rules.moves),'counter','attack','tonic','redirect','map','guard'])
   check(report.hits[name],'Missing '+name);
 for(const slot of [0,1,2])check(report.actions[slot+'/attack'],'Missing attacker '+slot);
 for(const attack of ['toll','refract'])for(const i of [0,1,2])
   check(report.areaSlots[attack+'/'+i],attack+' never struck slot '+i);
 for(const key of ['relay','mail','counter'])check(report.returns[key],'Missing '+key);
 for(const id in BellBattle.rules.foes)check(report.defeats[id],'Missing '+id+' defeat');
 for(const name of ['Slowed','Haste','Guard','Exposed ×3'])check(report.status[name],'Missing '+name);
 check(report.revivals&&report.actions['-2/phase'],'Missing revival or phase');
 report.stableReduced=[...reduced].sort();
 const stats=samples=>{
    samples.sort((a,b)=>a-b);
    const at=p=>+samples[Math.floor(p*samples.length)].toFixed(2);
    return {median:at(.5),p95:at(.95),max:+samples.at(-1).toFixed(2)};
 };
 report.drawAndReadMs={animated:stats(ms),reduced:stats(lowMs)};
 return report;
}
