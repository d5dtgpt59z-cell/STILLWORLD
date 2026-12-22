from pathlib import Path
p=Path('combat/keeper.js')
s=p.read_text().replace(" const inside=part(3,[135,118,145,95,172,83,199,89,212,119,209,151,195,174,160,176,137,151]);\n","")
s=s.replace('function farArm(lift,open,impact,heat,spread)','function farArm(lift,open,impact,heat,spread,thrust)')
s=s.replace('   const a=rad*(76-103*lift),ex=218+60*cos(a),ey=134+65*sin(a);\n   const b=rad*(75-191*lift),x=ex+(72+5*lift)*cos(b),y=ey+72*sin(b);',"""   // Stone Fist closes the elbow under the shoulder before punching
   // across the bridge. Hammerfall carries the same mass overhead.
   const wind=thrust?lift:0;
   const a=rad*(76-(thrust?-28:103)*lift-43*thrust*impact);
   const ex=218+60*cos(a)+13*thrust*impact,ey=134+65*sin(a);
   const b=rad*(75-(thrust?105:191)*lift-57*thrust*impact);
   const x=ex+(72+5*lift+8*thrust*impact)*cos(b),y=ey+72*sin(b);
""").replace('const wind=thrust?lift:0;','').replace('227,126,-66*lift','227,126,thrust?10*lift-38*impact:-66*lift')
s=s.replace('   if(lift>.42){',"""   put(c,upperR,230,109,ex+R(11*cos(b)),ey+R(11*sin(b)),b/rad+22);
   put(c,elbowStone,242,153,ex,ey,a/rad-80);
   if(!thrust&&lift>.42){""")
s=s.replace('if(heat>.04&&lift>.1)','if(heat>.04&&(lift>.1||thrust&&impact>.09))')
s=s.replace('const prepare=crush?hold(q,-.5,-.20,-.156,-.006):hold(q,-.53,-.265,-.205,-.016);','const prepare=crush?hold(q,-.52,-.26,-.152,-.006):hold(q,-.53,-.29,-.17,-.004);')
s=s.replace('lift=prepare*(crush?1:.77);','lift=prepare;').replace('contact=hold(q,-.105,-.004,.066,.38);','contact=crush?hold(q,-.105,-.004,.066,.38):hold(q,-.161,-.008,.085,.415);')
s=s.replace('dx+=-8*prepare+12*contact;dy+=7*gather-(crush?12:6)*prepare+12*contact;','dx+=(crush?-8:-13)*prepare+(crush?9:16)*contact;dy+=7*gather-(crush?12:-4)*prepare+(crush?14:-4)*contact;')
s=s.replace('farArm(lift,open,contact,heat,spread);',"farArm(lift,open,contact,heat,spread,move==='fist'?1:0);")
s=s.replace('const gearTurn=tick(t*(broken?4.5:1.4))*(broken?13:6)+turn;',"""const gearTurn=tick(t*(broken?4.5:1.4))*(broken?13:6)+turn-45*damage;""")
s=s.replace('put(c,axle,132,72,132,72,turn*.36+sin(t*.95)*6);','put(c,axle,132,72,132,72,turn*.36+sin(t*.95)*6);')
s=s.replace('const lip=chime(R(bellAngle),pendulum,charge,broken);',"""const detach=die?ramp(fall,.08,.46):0;
   c.translate(-8*detach,59*detach);
   const lip=chime(R(bellAngle+detach*70),pendulum,charge,broken);""")
s=s.replace('const t=','const t=').replace('if(heat>.03){',"""if(broken){
     // A second, warm light leaks through the armour as the mechanism
     // winds out of time. Leave the cold pulse inside the bell.
     c.save();c.translate(dx,dy);c.globalAlpha*=.55+.4*stress;
     for(let j=0;j<8;j++){
       const a=gearTurn*rad+j*PI/4;
       if(sin(a)>.05)continue;
       const x=132+59*cos(a),y=72+59*sin(a);
       disk(x,y,3,3,'#913521');disk(x,y,2,2,gold)
     }
     c.restore()
   }
   if(heat>.03){""")
s=s.replace('stroke(\'#ffb043\',2,176,246','stroke(\'#ffb043\',2,176,246')
p.write_text(s)
p=Path('combat/puppet.js')
s=p.read_text().replace('if(p.contact>0)light(315,357,71,amber,p.contact*.53);',"""if(p.contact>0&&act&&a.key==='crush')light(315,357,71,amber,p.contact*.53);
       if(b.phase===2){
         light(165,125,114,'#ff5b16',.12+.13*heat);
         light(153,267,61,'#fd8028',.18*heat)
       }""")
p.write_text(s)
p=Path('combat/effects.js')
s=p.read_text().replace('const [px,py]=fist||[315,329],sx=mix(px,317,u),sy=mix(py,330,u);','const [px,py]=fist||[385,268],sx=px,sy=py;')
p.write_text(s)
p=Path('combat/sound.js')
s=p.read_text().replace("return {air,fiber,thud,crack,rumble,crackle,chime,plate,whistle,bubble}", """// Stone blocks grinding at a joint, with an irregular toothed catch.
    let grit=0,bed=0;
    const granite=sample(.94,t=>{
      grit+=.22*(rand()-grit);bed+=.061*(grit-bed);
      const tooth=(1+sin(tau*17*t+.8*sin(41*t)))*.5;
      return (.65*bed+.84*(grit-bed))*(.51+tooth**3)+.062*sin(tau*97*t+1.5*sin(t*82))
    });
    return {air,fiber,thud,crack,rumble,crackle,chime,plate,whistle,bubble,granite}""")
s=s.replace("const bearer=key==='march';","""const bearer=key==='march';
          if(!bearer){
            const high=key==='crush';
            shot('granite',high?.64:.92,.35,foe,.026,.312,high?1.36:.56,foe,.067,.055);
            shot('plate',high?.69:.43,.122,foe,.324,.091);
            shot('granite',high?1.45:.76,.22,foe,.434,.158,high?.41:1.82,foe+.26,.064,.058)
          }""")
s=s.replace("shot('plate',.42,.21,foe);","""shot('granite',.59,.34,foe,.012,.395,1.46,foe,.066,.07);
          shot('plate',.42,.21,foe);""")
s=s.replace("cue('phase');shot('bell'","""for(let j=0;j<5;j++){
          shot('granite',.76+j*.16,.17,foe,.058+j*.18,.14,.38,foe,.04,.025);
          shot('plate',.57+j*.084,.105,foe,.169+j*.18,.11)
        }
        cue('phase');shot('bell'""")
s=s.replace("const heavy=key==='crush';","""const heavy=key==='crush';
          if(heavy)shot('plate',.34,.238,foe,.008,.26);
          if(key==='fist')shot('air',1.11,.17,foe,0,.11,.22,dest,.01,.053);""")
p.write_text(s)
