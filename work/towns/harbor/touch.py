from pathlib import Path
p=Path('neighborhoods/harbor.js')
s=p.read_text()
def section(begin,end,replacement):
 global s
 i=s.index(begin); j=s.index(end,i)
 s=s[:i]+replacement+s[j:]
section('    [253,442','    return ground.some','''    [253,442,448,523],[445,446,1059,523],[936,430,983,461],[1056,436,2129,523],
    [339,506,426,1061],[1011,507,1093,795],[1567,507,1657,1061],
    [170,811,451,856],[313,740,456,1049],
    [930,759,1184,891],[960,862,1143,1049],
    [1534,738,1786,880],[1534,861,1694,1049],
    [320,1040,1692,1099]
  ];
  function open(x,y){
    if((x>1105&&x<1150&&y>794&&y<839)||(x<1006&&x>920&&y>749&&y<829))return false;
    if((x>1687&&y>730&&y<846)||(x>404&&x<480&&y>725&&y<786))return false;
    if((x>1500&&x<1576&&y>730&&y<789)||(x>912&&x<962&&y>847&&y<897))return false;
    if(y>493&&y<525&&[810,1334,1850].some(b=>Math.abs(x-b)<20))return false;
''')
section('    const [,,,sw','    if(night)rect(0,0,width', '''    const [sea,sx,sy,sw,sh]=TileStamps.rect(im,'bay.sea');
    for(let row=0,y=0;y<height;y+=sh-30,row++){
      const start=-(row*47%sw);
      for(let x=start;x<width;x+=sw){
        c.save();c.translate(x,y);
        if((x-start)/sw%2===0){c.translate(sw,0);c.scale(-1,1)}
        if(row){
          for(let i=0;i<5;i++){
            c.globalAlpha=(i+1)/6;
            piece(sx,sy+4*i,sw,4,0,4*i,sw,4,sea)
          }
          c.globalAlpha=1;
          piece(sx,sy+20,sw,sh-23,0,20,sw,sh-23,sea)
        }else TileStamps.draw(c,im,'bay.sea',0,0);
        c.restore()
      }
    }
''')
s=s.replace('x+167*s,y+105*s,126*s,71*s','x+172*s,y+105*s,116*s,71*s')
s=s.replace('if(night)glow(c,x+182*s,y+90*s,315*s,185*s,"#060b47c5")','if(night)glow(c,x+182*s,y+90*s,315*s,185*s,\'#060b47a2\')')
s=s.replace('[1268,1448,1309]','[1268,1448,1515]').replace("else piece(1340,434,60,39,l,y,r-l,43);",'''else{
          piece(1340,434,60,39,l,y,r-l,43);
          rect(l,y+39,r-l,4,'#31192a')
        }''')
s=s.replace('1179,','1179,')
s=s.replace('cut(bay,l-3,y+39,1257,473,.89','cut(timber,l-3,y+39,1257,473,.89')
s=s.replace('piece(0,0,1671,355,0,0);','''piece(0,0,1643,355,0,0);
    for(let j=0;j<7;j++){
      c.globalAlpha=1-j/7;piece(1643+j*4,0,4,355,1643+j*4,0)
    }
    c.globalAlpha=1;''')
s=s.replace('if(night)cut(bay,1057,339,1057,339,1,[1057,350,1667,350,1667,383,1643,383,1621,369,1597,376,1504,376,1493,386,1480,385,1440,354,1320,368,1320,382,1289,373,1233,378,1198,354,1158,360,1103,374,1057,379]);','')
s=s.replace('    \n    for(let x=1763','    for(let x=1763')
s=s.replace('1088,504,1104,504,1104,500,1153,502','1090,505,1103,505,1107,505,1153,503')
s=s.replace('cut(quay,821,657','cut(quay,817,657')
s=s.replace('1288,407,1288,524,1275,511,1274,408,1253,409,1253,516,1236,508','1284,407,1284,499,1278,499,1278,408,1253,409,1253,516,1239,508')
s=s.replace('x,y,246,374,1,[235,370,234,359,230,350,239,342,241,334,250,334,252,344,258,348,260,354,255,360,253,372,249,376,240,375]', 'x,y,246,374,1,[239,369,236,359,233,353,239,346,242,342,242,336,247,335,251,343,258,350,255,357,253,367,249,373,243,374]')
s=s.replace('pic===quay||pic!==bay','pic!==bay').replace('night?.52:.17','night?.52:.19')
s=s.replace('    for(const [x,y] of lamps){','''    for(const [x,y] of lamps){
      if(night&&x===1815)continue;''')
s=s.replace('    // Outer mooring.', '''    // Tie the skiff to the loading hook.
    line(871,905,759,false);
    // Outer mooring.''')
s=s.replace('    // Return walk beneath all three stairs.','''    if(night)glow(c,1904,852,194,24,'#05092784');
    // Return walk beneath all three stairs.''')
s=s.replace('    line(144,258,756,false);','''    line(144,258,756,false);''')
s=s.replace('  const {cos,sin,PI,round}=Math;', '''  const {cos,sin,PI,round}=Math;''')
p.write_text(s)
