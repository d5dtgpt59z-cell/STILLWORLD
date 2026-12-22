from pathlib import Path
p=Path('../../../outputs/STILLWORLD-First-Light/combat/road-poses.js');s=p.read_text()
def rep(a,b):
 global s
 assert a in s,a
 s=s.replace(a,b)
rep('242,122,232,126,204,118,191,116','242,122,229,128,205,125,191,119')
rep('226,169,198,179','228,177,204,177,198,179')
rep('167,134,151,144,145,189,108,185','158,136,152,155,139,185,102,182')
rep('224,260,189,197,154,180,129,175,126,192,110,201,88,192,53,205,17,207','228,260,216,222,188,193,161,189,139,188,136,202,118,199,97,194,70,205,48,213,17,207')
rep('215,201,257,191,310,185','214,198,248,187,281,184,310,184')
rep('185,126,162,133,153,176','188,116,159,134,153,176')
rep('228,260,216,222','229,260,220,224')
rep('put(c,artNow.body,0,0);\n     patch(c,',"""const base=[[173,142],[168,209],[190,185],[171,148]][pose];
     patch(c,'#170f27',[base[0]-7,base[1],base[0]+7,base[1],nx+xx+10,ny+yy-7,nx+xx-11,ny+yy-8]);
     put(c,artNow.body,0,0);
     patch(c,""")
rep('const roll=-fallOver*19;','const roll=-fallOver*19;')
rep('const pose=hurtPose>.33?3:attack&&q>=-.22&&q<.186?2:crouch>.46?1:0;', 'const pose=hurtPose>.33?3:attack&&q>=-.22&&q<.186?2:attack&&q>=-.487&&q<.424?1:0;')
rep('const pose=hurtPose>.42?3:attack&&q>=-.227&&q<.189?2:gather>.56||land>.55?1:0;', 'const pose=hurtPose>.42?3:attack&&q>=-.227&&q<.189?2:attack&&q>=-.456&&q<.39?1:0;')
rep('const pitch=pose===2?mix(-10,13,sweep):pose===3?-7+12*sag:0;','const pitch=pose===2?mix(-7,11,sweep):pose===3?-5+11*sag:0;')
rep('const lift=pose===2?-10*sin(PI*sweep):0;','const lift=pose===2?-9*sin(PI*sweep)-9*(1-sweep):0;')
rep('const sag=dying?ramp(fall,.048,.30):0;',"""const sag=dying?ramp(fall,.048,.30):0;""")
rep('t,move,q,hurt,fall}){','t,move,q,hurt,fall}){\n     if(fall>.30)t-=fall-.30;')
p.write_text(s)
