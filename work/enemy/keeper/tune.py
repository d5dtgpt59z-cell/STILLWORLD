from pathlib import Path
p=Path('combat/keeper.js')
s=p.read_text()
i=s.index(' const legs='); j=s.index(' const coat=',i)
s=s[:i]+""" const legs=part(3,[53,286,79,205,112,166,179,162,230,200,269,279,265,286]);
 const upper=part(0,[52,121,69,99,107,97,106,149,93,155,64,170,52,177]);
 const upperR=part(1,[195,114,220,82,237,76,263,88,262,122,215,145,199,139]);
 const jointStone=part(0,[65,135,91,121,110,132,105,155,76,163,57,176]);
 const elbowStone=part(0,[220,133,249,135,262,145,271,165,252,174,232,183,217,174]);
"""+s[j:]
s=s.replace('const freeHand=part(1,[179,20,225,-5,301,-2,303,76,292,95,277,86,275,93,246,82,223,58,183,53]);','const freeHand=part(1,[183,-1,303,-1,303,92,292,98,278,98,267,84,245,80,224,58,191,65]);')
s=s.replace('   for(let i=0;i<2;i++){','   for(let i=0;i<6;i++){').replace("g.arc(0,0,r,PI,PI*2)","g.moveTo(0,0);g.arc(0,0,r,PI*4/3-.012,PI*5/3+.012)").replace('g.restore();g.rotate(PI)','g.restore();g.rotate(PI/3)')
s=s.replace('const wheel=gear(132,72,72),cog=gear(57,90,29);','const wheel=gear(132,73,74),cog=gear(57,90,29);')
s=s.replace('put(c,wheel,72,72','put(c,wheel,74,74')
s=s.replace('const axle=part(0,[118,63,124,6,139,0,153,13,148,34,140,35,137,64]);','const axle=part(0,[129,64,133,24,124,16,137,0,152,13,143,23,140,25,135,63]);')
i=s.index("   c.save();c.lineCap='round';")
j=s.index(' function glowSeam(',i)
s=s[:i]+"""   c.save();c.lineCap='round';
   stroke(ink,width+3,x,y,u,v);stroke('#251f34',width-3,x,y,u,v);
   const a=Math.atan2(v-y,u-x)/rad;
   put(c,upperR,231,109,(x+u)/2,(y+v)/2,a+26);
   put(c,elbowStone,244,155,u,v,a-73);
   c.restore()
 }
 function socket(x,y,r){
   disk(x,y,r+2,r+2,ink);
   put(c,jointStone,83,144,x,y,15);
 }
"""+s[j:]
s=s.replace('joint(227,130,x-5,y,43);','joint(227,130,x-5,y,37);').replace('const a=rad*(76-103*lift),ex=219+65*cos(a),ey=136+65*sin(a);','const a=rad*(76-103*lift),ex=218+60*cos(a),ey=134+65*sin(a);').replace('joint(217,133,ex,ey,43);','joint(217,133,ex,ey,37);')
s=s.replace('joint(ex,ey,x,y,39);','joint(ex,ey,x,y,36);').replace('if(heat>.04){','if(heat>.04&&lift>.1){')
s=s.replace('joint(89,117,x-13,y-12,49);','joint(89,117,x-13,y-12,39);\n     put(c,upper,84,115,87+dx,108+dy,16*open);')
s=s.replace('joint(86+dx,132+dy,87,180,47);','put(c,upper,84,118,85+dx,117+dy,R(dx*.8));').replace("put(c,legs,106,289);","put(c,legs,155,284,114,290);").replace('disk(155,151,69,72,ink);','disk(148,161,58,54,ink);')
s=s.replace('   put(c,inside,177,119,187,166);',"""   c.save();c.beginPath();c.moveTo(149,193);c.lineTo(158,153);c.quadraticCurveTo(172,119,206,130);
   c.lineTo(222,151);c.lineTo(212,202);c.lineTo(206,210);c.lineTo(146,207);c.closePath();
   c.fillStyle='#090d21';c.fill();c.clip();
   for(let j=0;j<5;j++)stroke('#123147',3,160+13*j,135,160+12*j,207);
   glowSeam(ice,1.25,[152,190,159,182,160,167,165,163,164,146]);
   glowSeam(ice,1.25,[212,155,209,163,213,168,212,181,207,188]);
   c.restore();""")
s=s.replace('  const inside=part(3,[135,118,145,95,172,83,199,89,212,119,209,151,195,174,160,176,137,151]);','')
s=s.replace('   disk(184,201,32,6,ink);','   stroke(ink,6,192,132,185,160);stroke(gold,2,192,132,185,160);\n   disk(184,201,32,6,ink);')
s=s.replace("stroke('#ffb043',2,177,246,181,234,190,225);","stroke('#ffb043',2,176,250,183,243,179,235,188,228);")
p.write_text(s)
