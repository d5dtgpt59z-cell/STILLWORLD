from pathlib import Path
p=Path('neighborhoods/harbor.js')
s=p.read_text()
def section(begin,end,replacement):
 global s
 i=s.index(begin); j=s.index(end,i)
 s=s[:i]+replacement+s[j:]
section('    const [sea,sx','    // Familiar skyline','''    const timber=im.bay;
    const [,sx,sy,sw,sh]=TileStamps.rect(im,'bay.sea');
    for(let row=0,y=0;y<height;y+=sh-14,row++){
      for(let x=-(row*47%sw);x<width;x+=sw){
        c.save();c.translate(x,y);
        if((x+row)%3===0){c.translate(sw,0);c.scale(-1,1)}
        TileStamps.draw(c,im,'bay.sea',0,0);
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
      soften(x+167*s,y+105*s,126*s,71*s,()=>{
        piece(1324,694,346,242,x,y-17*s,346*s,242*s)
      })
    }
    function pool(x,y,s){
      glow(c,x,y,280*s,180*s,night?'#009ab0bc':'#00ffefc8');
      soften(x,y,78*s,42*s,()=>piece(771,493,233,141,x-119*s,y-84*s,233*s,141*s,quay));
      if(night)glow(c,x,y,184*s,106*s,'#1d1152a8')
    }
    reef(1712,27,1.15);reef(2026,134,.8);reef(-167,561,1.15);
    reef(19,1094,1.3);reef(541,1165,.9);reef(1789,1043,1.26);
    pool(181,760,1.24);pool(159,941,.94);pool(1395,882,1.21);
''')
section('    piece(0,0,1672','    stamp(night?', '''    piece(0,0,1671,355,0,0);
    cut(bay,0,0,0,0,1,[0,348,1069,348,1069,458,364,458,298,490,230,491,142,466,108,468,81,454,72,447,41,468,0,468]);
    cut(bay,0,438,0,432,1,[0,436,37,426,85,409,120,429,181,460,214,471,262,486,297,512,269,555,246,572,253,604,161,628,82,621,24,577,0,594]);
    cut(bay,-51,454,20,810,.99,[0,810,61,825,137,805,174,809,230,822,290,810,340,824,346,895,291,922,245,919,179,913,118,936,41,927,0,927]);
    reef(-73,472,.96);
''')
section('    const timber=im.bay;\n    function decking','    // Facing boards','''    function decking(x,y,w,h,across){
      c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
      if(across){
        // Long boards have one run of grain from rail to rail, and
        // progressively shift their joint by a few pixels.
        for(let i=0;i<w;i+=136){
          const q=(i/136)%3;
          piece([1268,1448,1324][q],375,136,56,x+i,y,136,h,timber)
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
''')
section('        piece(1259,434','    function walk(','''        const ring=((i*7+x)%5)<2;
        if(ring&&r-l>75)piece(1261,434,142,43,l,y,r-l,43);
        else piece(1340,434,60,43,l,y,r-l,43);
        if(deep){
          cut(bay,l-3,y+39,1257,473,.89,[1257,473,1358,473,1326,480,1326,551,1297,551,1297,503,1288,513,1257,491]);
        }
        post(l,y+10,deep)
      }
      if(w>71)post(x+w,y+10,deep)
    }
    function post(x,y,tall){
      if(tall){
        cut(bay,x,y,1423,444,1,[1407,418,1412,413,1426,410,1438,412,1441,417,1440,550,1432,555,1412,553,1408,549]);
        for(let j=0;j<9;j++){
          rect(x-22+(j*41+x)%43,y+106+(x+j*13)%7,1+j%7,1+j%2,night?'#4ecfedb0':'#f0fffbab')
        }
      }else cut(bay,x,y,1423,444,.9,[1407,418,1412,413,1426,410,1438,412,1441,417,1440,487,1432,493,1412,493,1408,488])
    }
''')
section('      piece(1121,410','    // Foundations.', '''      piece(1125,437,140,109,x-82,534,164,126);
      piece(1134,480,125,64,x-79,654,157,76);
      post(x-69,543,1);post(x+63,543,1);
    }
''')
section('    decking(216,435','    for(const [x,w]', '''    decking(216,435,840,101,true);decking(1054,372,1122,164,true);
    piece(1048,353,624,23,1048,353,624,23,timber);
    for(let x=1672;x<width;x+=181)piece(1489,354,158,23,x,354,181,23,timber);
    if(night)cut(bay,1057,339,1057,339,1,[1057,350,1667,350,1667,383,1643,383,1621,369,1597,376,1504,376,1493,386,1480,385,1440,354,1320,368,1320,382,1289,373,1233,378,1198,354,1158,360,1103,374,1057,379]);
    for(let x=1763;x<width;x+=181)piece(1468,336,33,54,x,336,33,54,timber);
    if(night)cut(bay,1054,324,1054,324,1,[1040,354,1666,354,1666,395,1040,395]);
''')
s=s.replace('[1430,','[1430,').replace('1017,568,1029,524,1072,511,1072,493,1097,488,1106,501,1153,500,1153,485,1204,485,1208,506,1245,497,1249,563,1190,599,1166,601,1171,585,1079,586,1031,578','1027,536,1030,523,1044,522,1072,515,1072,494,1096,494,1097,502,1153,502,1155,488,1204,486,1204,511,1236,499,1215,546,1176,569,1169,570,1118,574,1055,569,1042,561,1033,542')
s=s.replace('piece(1230,594,34,45,1780,863)','piece(1230,594,34,45,1773,863,34,45,timber)')
p.write_text(s)
