from pathlib import Path
p=Path('neighborhoods/harbor.js')
s=p.read_text()
def section(begin,end,replacement):
 global s
 i=s.index(begin); j=s.index(end,i)
 s=s[:i]+replacement+s[j:]
s=s.replace('170,779','189,741').replace('1815,823','1791,848')
s=s.replace('445,424,887','445,435,887').replace('1056,405,2129','1056,436,2129').replace('170,791,451','170,817,451').replace('320,1007,1692','320,1038,1692').replace('x<1088&&x>1036&&y>774&&y<813','x<1006&&x>950&&y>774&&y<829').replace('    return ground.some', '''    if((x>1687&&y>730&&y<846)||(x<992&&y>750&&y<781))return false;
    return ground.some''')
s=s.replace('const {cos,sin,PI,round,min,abs}=Math;', '''const {cos,sin,PI,round}=Math;
  const lamps=[[219,518],[810,518],[1334,518],[1850,518],[476,852],
    [1208,741],[1815,716],[301,961],[711,961],[1345,961],[1718,961]];
  const bells=[[484,528],[738,530],[1268,530],[1855,531]];
''')
s=s.replace('const [src,x,y,w,h]','const [,x,y]').replace('const [,sx,sy,sw,sh]','const [,,,sw,sh]')
s=s.replace('piece(1324,694,346,242,x,y-17*s,346*s,242*s)','piece(1324,694,346,242,x,y-17*s,346*s,242*s,timber)')
s=s.replace('      })\n    }\n    function pool','      });\n      if(night)glow(c,x+182*s,y+90*s,315*s,185*s,"#060b47c5")\n    }\n    function pool')
s=s.replace('piece([1268,1448,1324][q],375,136,56,x+i,y,136,h,timber)','piece([1268,1448,1309][q],375,136,56,x+i,y,136,h,timber)')
s=s.replace('if(tall){\n        cut(bay,x,y','if(tall){\n        cut(timber,x,y')
s=s.replace('for(let j=0;j<9;j++){','if(night)glow(c,x,y+57,22,72,"#0d10648c");\n        for(let j=0;j<9;j++){')
s=s.replace('piece(1340,434,60,43,l,y,r-l,43)','piece(1340,434,60,39,l,y,r-l,43)')
s=s.replace('piece(1134,480,125,64,x-79,654,157,76);','piece(1134,480,125,64,x-79,654,157,76);\n      rect(x-53,658,110,3,"#2115348c");')
s=s.replace('piece(1468,336,33,54,x,336,33,54,timber)','piece(1468,336,33,38,x,336,33,38,timber)')
section('    if(night)cut(bay,1054,324','    for(const [x,w]', '''    if(night)cut(bay,1054,324,1054,324,1,[1040,354,1666,354,1666,395,1624,395,1615,384,1594,387,1594,413,1503,419,1492,396,1468,396,1460,403,1429,405,1427,419,1379,419,1379,411,1325,414,1318,407,1310,406,1310,417,1230,419,1229,395,1211,395,1207,414,1157,422,1114,419,1109,395,1040,395]);
    for(const [x,y,rx,ry] of [[815,431,221,42],[303,434,120,56],[573,431,187,34],[1479,390,358,64],[1942,380,224,48]])
      glow(c,x,y,rx,ry,night?'#11103594':'#22143579');
''')
s=s.replace('cut(quay,907,657','cut(quay,821,657')
s=s.replace('1270,542,1267,408,1253,409,1253,527,1236,525','1275,511,1274,408,1253,409,1253,516,1236,508')
s=s.replace('1072,515,1072,494,1096,494,1097,502,1153,502','1087,512,1088,504,1104,504,1104,500,1153,502')
s=s.replace('    post(905,772,0);post(1208,772,0);', '''    post(905,772,0);post(1208,772,0);post(1208,916,0);
    glow(c,983,810,65,13,'#1b0c31c0');glow(c,802,835,137,19,'#140d358f');''')
s=s.replace("post(1815,747,0);piece(1230,594,34,45,1773,863,34,45,timber)", """post(1815,747,0);cut(timber,1791,889,1245,615,1,[1231,617,1233,607,1239,606,1239,599,1246,598,1249,604,1258,611,1257,629,1248,635,1236,631])""")
s=s.replace('1588,588,1648,574,1642,653','1582,588,1608,594,1637,561,1647,566,1649,603,1640,610,1642,653')
s=s.replace('    // Return walk beneath all three stairs.', '''    // Return walk beneath all three stairs.''')
section('    c.restore()\n  }\n  function animate','  return {width,height,scale', '''    // A sagging line against the open water makes the walkable edges
    // unambiguous. Pennants echo the street around the lighthouse.
    function line(a,b,y,flags){
      const h=flags?25:17,arc=x=>round(y+h*sin(PI*(x-a)/(b-a)));
      for(let x=a;x<b;x++){
        const q=arc(x);
        rect(x,q,1,7,'#221329');rect(x,q+1,1,4,'#b87338');
        rect(x,q+1,1,2,(x%4)?'#ffeea8':'#b27c5c')
      }
      if(!flags)return;
      for(let x=a+22,v=0;x<b-17;x+=31,v++){
        const o=v%2,color=o?'#fffce1':'#ed2331',shade=o?'#bbafd2':'#9c1838';
        for(let i=-11;i<=11;i++){
          const d=26-Math.abs(i)*2;
          rect(x+i,arc(x+i)+4,1,d+3,'#190e29');
          rect(x+i,arc(x+i)+4,1,d, i>-4?color:shade)
        }
      }
    }
    line(302,386-128,810); // overwritten by the cap at the end of the spur
    line(144,258,756,false);
    line(490,711,968,true);line(711,918,968,false);
    line(1180,1345,968,false);line(1345,1498,968,true);
    line(1764,1944,338,true);line(1944,2128,338,false);
    for(const [x,y] of lamps){
      if(night){
        cut(bay,x,y,1484,351,1,[1467,350,1467,318,1479,309,1480,301,1489,299,1492,309,1502,318,1499,352,1494,358,1471,356]);
        glow(c,x,y-12,91,99,'#ff8b304f')
      }else{
        cut(timber,x,y,246,374,1,[235,370,234,359,230,350,239,342,241,334,250,334,252,344,258,348,260,354,255,360,253,372,249,376,240,375])
      }
    }
    // Freight, coils, salt barrels and planters break up the long runs.
    function prop(name,x,y,s=1){
      const [ox,oy,poly,pic=bay]=props[name];
      glow(c,x,y-2,47*s,10*s,'#180920ba');
      cut(pic,x,y,ox,oy,s,poly,pic===quay||pic!==bay)
    }
    const props={
      rope:[1119,611,[1095,599,1099,588,1109,582,1128,580,1143,592,1141,606,1128,615,1105,613,1095,608]],
      roses:[380,434,[349,409,351,383,359,376,370,377,388,368,402,378,414,394,405,411,399,430,382,435,364,431,358,412]],
      barrel:[683,383,[662,364,663,331,667,325,681,323,695,326,704,334,706,374,694,382,684,382,686,362,672,360]],
      net:[538,412,[505,403,502,365,522,356,539,354,566,346,583,356,586,369,571,370,566,402,548,412,528,414,514,411]],
      crates:[1399,417,[1379,414,1377,344,1417,339,1429,350,1431,409,1421,418],im.bayAfter],
      salt:[1545,415,[1499,381,1506,369,1568,361,1595,378,1591,408,1581,416,1511,417,1501,403],im.bayAfter],
      float:[1429,808,[1394,793,1398,760,1417,742,1441,746,1458,760,1456,787,1445,803,1410,810],quay]
    };
    prop('roses',236,440,.9);prop('roses',731,440,.88);
    prop('rope',526,448,.86);prop('rope',1659,423);
    prop('barrel',1723,406);prop('net',1765,420);
    if(!night){
      prop('barrel',1274,406);prop('roses',1314,416,.93);
      prop('crates',1482,412,.85);prop('salt',1543,420,.74)
    }
    prop('roses',1154,752,.83);prop('net',433,776,.78);
    prop('rope',935,878);prop('float',1555,777,.68);
    prop('crates',566,1023,.89);prop('salt',627,1026,.83);
    prop('float',592,1033,.79);prop('rope',873,1028);
    prop('net',1397,1029,.88);prop('barrel',1438,1016);prop('roses',1430,1027,.7);
    if(night){
      for(const [x,y] of [[191,734],[1467,906],[111,930]])glow(c,x,y,100,80,'#77ffff2d');
      glow(c,2009,652,92,105,'#ff932644')
    }
    c.restore()
  }
  function animate(c,t){
    c.save();c.imageSmoothingEnabled=false;
    c.fillStyle='rgba(34,19,39,.42)';c.beginPath();c.ellipse(1127,818,19,6,0,0,PI*2);c.fill();
    c.drawImage(im.residents,0,(sin(t*.76)<-.6?1:0)*96,64,96,1095,728+round(sin(2.2*t)),64,96);
    c.globalCompositeOperation='screen';
    for(const [x,y] of lamps){
      c.globalAlpha=(night?.52:.17)+.09*sin(2.4*t+x)+.07*sin(6*t+y);
      glow(c,x,y-17,51,63,'#ff9f51')
    }
    for(const [x,y,w,h] of [[160,722,108,42],[157,974,91,34],[1393,865,99,66],
        [693,896,164,38],[1912,937,97,58],[1962,243,139,60],[1123,1246,421,33]]){
      for(let i=0;i<14;i++){
        const k=i*1.987+x,u=(.46*t+k)%1,l=sin(PI*u);
        c.globalAlpha=.82*l;c.fillStyle=i%3?'#9af9fe':'#fff0ce';
        const a=round(x+w*cos(k*6)+u*9),b=round(y+h*sin(k*7)+u*2);
        c.fillRect(a,b,1+round(9*l),1+i%2);
        if(i%6===0)c.fillRect(a+3,b-round(l*3),2,round(l*7))
      }
    }
    c.restore()
  }
'''.replace('    line(302,386-128,810); // overwritten by the cap at the end of the spur\n',''))
s=s.replace('  const bells=[[484,528],[738,530],[1268,530],[1855,531]];\n','')
p.write_text(s)
