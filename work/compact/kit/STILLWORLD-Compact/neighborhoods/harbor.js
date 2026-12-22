// Lantern Bay, the loading side of the chandlery. Distances and hit tests
// are in plate pixels. A single set of pilings survives both visits.
window.TownHarbor=function(variant,im){
  'use strict';
  const width=2176,height=1296,night=variant==='bayAfter',bay=im[variant],quay=im.quay;
  const stops={
    west:[302,463,72,302,320],
    east:[2064,476,89,2092,367],
    door:[958,455,74,958,337],
    find:[195,826,75,189,741],
    look:[1768,851,78,1791,848],
    local:[1128,864,76,1127,742]
  };
  // The upper apron, three stairheads, tidepool jetty, hoist and ferry
  // landing all join the return walk. The hoist and net minder have feet.
  const ground=[
    [253,442,448,523],[445,446,1059,523],[936,430,983,461],[1056,436,2129,523],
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
    return ground.some(([l,t,r,b])=>x>=l&&x<=r&&y>=t&&y<=b)
  }
  const steps=[386,1054,1614];
  const {cos,sin,PI,round}=Math;
  const lamps=[[219,518],[810,518],[1334,518],[1850,518],[476,852],
    [1208,741],[1815,716],[301,961],[711,961],[1345,961],[1718,961]];

  function glow(c,x,y,rx,ry,color){
    c.save();c.translate(x,y);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  function paint(c){
    c.save();c.imageSmoothingEnabled=false;
    const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
    const piece=(sx,sy,w,h,x,y,dw=w,dh=h,src=bay)=>c.drawImage(src,sx,sy,w,h,x,y,dw,dh);
    // Trace the silhouette before placing an individual feature. This keeps
    // each prop free of the paving, water and sky of its parent stamp.
    function cut(src,x,y,ox,oy,s,points,dim=false){
      c.save();c.translate(x,y);c.scale(s,s);c.translate(-ox,-oy);
      c.beginPath();
      for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
      c.closePath();c.clip();c.drawImage(src,0,0);
      if(dim&&night)rect(0,0,src.width,src.height,'#221b5360');
      c.restore()
    }
    function stamp(name,dx,dy,points){
      const [,x,y]=TileStamps.rect(im,name);
      c.save();c.translate(dx,dy);c.beginPath();
      for(let i=0;i<points.length;i+=2)c.lineTo(points[i]-x,points[i+1]-y);
      c.closePath();c.clip();TileStamps.draw(c,im,name,0,0);c.restore()
    }
    // The offshore water is built out of the little patch beside the pier.
    // Change origin and chop each row at a different wave crest.
    const timber=im.bay;
    const [sea,sx,sy,sw,sh]=TileStamps.rect(im,'bay.sea');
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
    if(night)rect(0,0,width,height,'#04083595');
    // Feather the shallow water into the deeper blue. These bands are only
    // painted when the district is entered.
    function soften(x,y,rx,ry,draw){
      for(let i=9;i>=0;i--){
        c.save();c.globalAlpha=(10-i)*.062;
        c.beginPath();c.ellipse(x,y,rx*(1+i*.053),ry*(1+i*.057),0,0,PI*2);c.clip();
        draw();c.restore()
      }
    }
    function reef(x,y,s=1){
      soften(x+172*s,y+105*s,116*s,71*s,()=>{
        piece(1324,694,346,242,x,y-17*s,346*s,242*s,timber)
      });
      if(night)glow(c,x+182*s,y+90*s,315*s,185*s,'#060b47a2')
    }
    function pool(x,y,s){
      glow(c,x,y,280*s,180*s,night?'#009ab0bc':'#00ffefc8');
      soften(x,y,78*s,42*s,()=>piece(771,493,233,141,x-119*s,y-84*s,233*s,141*s,quay));
      if(night)glow(c,x,y,184*s,106*s,'#1d1152a8')
    }
    reef(1712,27,1.15);reef(2026,134,.8);reef(-167,561,1.15);
    reef(19,1094,1.3);reef(541,1165,.9);reef(1789,1043,1.26);
    pool(181,760,1.24);pool(159,941,.94);pool(1395,882,1.21);
    // Familiar skyline with the cottage and its flower boxes turned towards
    // the water. No second town image is stored for this view.
    piece(0,0,1643,355,0,0);
    for(let j=0;j<7;j++){
      c.globalAlpha=1-j/7;piece(1643+j*4,0,4,355,1643+j*4,0)
    }
    c.globalAlpha=1;
    cut(bay,0,0,0,0,1,[0,348,1069,348,1069,458,364,458,298,490,230,491,142,466,108,468,81,454,72,447,41,468,0,468]);
    cut(bay,0,438,0,432,1,[0,436,37,426,85,409,120,429,181,460,214,471,262,486,297,512,269,555,246,572,253,604,161,628,82,621,24,577,0,594]);
    cut(bay,-51,454,20,810,.99,[0,810,61,825,137,805,174,809,230,822,290,810,340,824,346,895,291,922,245,919,179,913,118,936,41,927,0,927]);
    reef(-73,472,.96);
    stamp(night?'bayAfter.beacon':'bay.lighthouse',168,0,[168,0,455,0,455,416,418,445,251,445,168,403]);
    const shop=[376,732,391,658,383,562,433,560,433,526,443,524,443,502,473,502,473,526,493,526,493,554,519,528,536,543,550,561,641,574,642,567,667,567,667,595,664,641,668,661,681,673,697,694,710,712,692,742,689,761,661,763,639,773,604,774,581,781,508,775,445,763];
    stamp(variant+'.cottage',700,154,shop);
    // Deck tiles are cut from the empty pier for both eras. At night the
    // top planking in the original bay is covered with freight.
    function decking(x,y,w,h,across){
      c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
      if(across){
        // Long boards have one run of grain from rail to rail, and
        // progressively shift their joint by a few pixels.
        for(let i=0;i<w;i+=136){
          const q=(i/136)%3;
          piece([1268,1448,1515][q],375,136,56,x+i,y,136,h,timber)
        }
        for(let i=68;i<w;i+=127){
          const a=i%5;
          rect(x+i,y+3,2,2,'#36193199');rect(x+i+1,y+5,2,1,'#ffe4a6cc');
          rect(x+i+14,y+h-6,2,2,'#36193199');
          if(a===1)rect(x+i-27,y+31,50,2,'#ffe49756')
        }
      }else{
        for(let j=0;j<h;j+=48)for(let i=0;i<w;i+=99){
          piece(1151,551,61,48,x+i,y+j,99,48,timber)
        }
      }
      if(night)rect(x,y,w,h,'#81254153');
      c.restore()
    }
    // Facing boards and iron-bound piles with a little white wash under
    // each support. Open gaps are left at the heads of the three stairs.
    function rim(x,y,w,deep=1){
      const n=Math.max(1,round(w/177)),d=w/n;
      for(let i=0;i<n;i++){
        let l=round(x+i*d),r=round(x+(i+1)*d);
        const ring=((i*7+x)%5)<2;
        if(ring&&r-l>75)piece(1261,434,142,43,l,y,r-l,43);
        else{
          piece(1340,434,60,39,l,y,r-l,43);
          rect(l,y+39,r-l,4,'#31192a')
        }
        if(deep){
          cut(timber,l-3,y+39,1257,473,.89,[1257,473,1358,473,1326,480,1326,551,1297,551,1297,503,1288,513,1257,491]);
        }
        post(l,y+10,deep)
      }
      if(w>71)post(x+w,y+10,deep)
    }
    function post(x,y,tall){
      if(tall){
        cut(timber,x,y,1423,444,1,[1407,418,1412,413,1426,410,1438,412,1441,417,1440,550,1432,555,1412,553,1408,549]);
        if(night)glow(c,x,y+57,22,72,"#0d10648c");
        for(let j=0;j<9;j++){
          rect(x-22+(j*41+x)%43,y+106+(x+j*13)%7,1+j%7,1+j%2,night?'#4ecfedb0':'#f0fffbab')
        }
      }else cut(bay,x,y,1423,444,.9,[1407,418,1412,413,1426,410,1438,412,1441,417,1440,487,1432,493,1412,493,1408,488])
    }
    function walk(x,y,w,h){
      decking(x,y,w,h,false);
      for(const a of [x-4,x+w-7]){
        piece(1071,566,14,43,a,y,12,h);
        for(let b=y+37;b<y+h;b+=91)piece(1260,539,24,46,a-6,b-26);
      }
    }
    function stairs(x){
      piece(1125,437,140,109,x-82,534,164,126);
      piece(1134,480,125,64,x-79,654,157,76);
      rect(x-53,658,110,3,"#2115348c");
      post(x-69,543,1);post(x+63,543,1);
    }
    // Foundations.
    for(const x of steps)glow(c,x,611,260,216,'#111138bf');
    glow(c,1050,1058,1210,210,'#120f36aa');
    decking(216,435,840,101,true);decking(1054,372,1122,164,true);
    piece(1048,353,624,23,1048,353,624,23,timber);
    for(let x=1672;x<width;x+=181)piece(1489,354,158,23,x,354,181,23,timber);
    for(let x=1763;x<width;x+=181)piece(1468,336,33,38,x,336,33,38,timber);
    if(night)cut(bay,1054,324,1054,324,1,[1040,354,1666,354,1666,395,1624,395,1615,384,1594,387,1594,413,1503,419,1492,396,1468,396,1460,403,1429,405,1427,419,1379,419,1379,411,1325,414,1318,407,1310,406,1310,417,1230,419,1229,395,1211,395,1207,414,1157,422,1114,419,1109,395,1040,395]);
    for(const [x,y,rx,ry] of [[815,431,221,42],[303,434,120,56],[573,431,187,34],[1479,390,358,64],[1942,380,224,48]])
      glow(c,x,y,rx,ry,night?'#11103594':'#22143579');
    for(const [x,w] of [[217,98],[457,525],[1126,416],[1686,490]])rim(x,536,w);
    walk(295,718,181,304);walk(937,726,227,298);walk(1511,726,204,302);
    for(const x of steps)stairs(x);
    // Tidepool spur.
    decking(144,775,332,102,true);rim(144,877,152,0);
    post(144,782,0);post(258,782,0);post(476,876,0);
    // Loading dock. The crane sits to the left of the clear north-south
    // lane. Its skiff rides beside the lower apron.
    decking(905,731,303,175,false);rim(905,906,33,0);rim(1164,906,44,0);
    cut(quay,817,657,1236,397,1,[1238,388,1415,386,1408,415,1388,416,1408,451,1408,512,1421,534,1421,554,1375,554,1378,527,1389,508,1390,455,1348,415,1333,408,1336,471,1330,489,1335,514,1315,514,1312,479,1315,457,1315,408,1284,407,1284,499,1278,499,1278,408,1253,409,1253,516,1239,508],true);
    cut(quay,684,738,1016,482,1,[1027,536,1030,523,1044,522,1087,512,1090,505,1103,505,1107,505,1153,503,1155,488,1204,486,1204,511,1236,499,1215,546,1176,569,1169,570,1118,574,1055,569,1042,561,1033,542],true);
    post(905,772,0);post(1208,772,0);post(1208,916,0);
    glow(c,983,810,65,13,'#1b0c31c0');glow(c,802,835,137,19,'#140d358f');
    // Tie the skiff to the loading hook.
    line(871,905,759,false);
    // Outer mooring.
    decking(1510,736,304,169,false);rim(1715,905,99,0);
    post(1815,747,0);cut(timber,1791,889,1245,615,1,[1231,617,1233,607,1239,606,1239,599,1246,598,1249,604,1258,611,1257,629,1248,635,1236,631]);
    if(night)stamp('bayAfter.ferry',1709,594,[1232,600,1273,602,1289,551,1352,521,1366,532,1496,516,1512,524,1519,491,1536,481,1554,496,1554,522,1590,542,1582,588,1608,594,1637,561,1647,566,1649,603,1640,610,1642,653,1619,690,1557,716,1325,720,1294,706,1267,674,1233,636]);
    if(night)glow(c,1904,852,194,24,'#05092784');
    // Return walk beneath all three stairs.
    decking(293,987,1425,139,true);rim(293,1126,1425);
    for(const [x,y] of [[301,990],[488,990],[711,990],[918,990],[1180,990],[1345,990],[1498,990],[1718,990]])post(x,y,0);
    // A sagging line against the open water makes the walkable edges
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
    line(144,258,756,false);
    line(490,711,968,true);line(711,918,968,false);
    line(1180,1345,968,false);line(1345,1498,968,true);
    line(1764,1944,338,true);line(1944,2128,338,false);
    for(const [x,y] of lamps){
      if(night&&x===1815)continue;
      if(night){
        cut(bay,x,y,1484,351,1,[1467,350,1467,318,1479,309,1480,301,1489,299,1492,309,1502,318,1499,352,1494,358,1471,356]);
        glow(c,x,y-12,91,99,'#ff8b304f')
      }else{
        cut(timber,x,y,246,374,1,[239,369,236,359,233,353,239,346,242,342,242,336,247,335,251,343,258,350,255,357,253,367,249,373,243,374])
      }
    }
    // Freight, coils, salt barrels and planters break up the long runs.
    function prop(name,x,y,s=1){
      const [ox,oy,poly,pic=bay]=props[name];
      glow(c,x,y-2,47*s,10*s,'#180920ba');
      cut(pic,x,y,ox,oy,s,poly,pic!==bay)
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
      if(night&&x===1815)continue;
      c.globalAlpha=(night?.52:.19)+.09*sin(2.4*t+x)+.07*sin(6*t+y);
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
  return {width,height,scale:.86,zoom:[.81,1.22,1.64],open,stops,paint,animate}
};
