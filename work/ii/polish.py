from pathlib import Path
path=Path('combat/party.js')
s=path.read_text()
s=s.replace("const prev=counter;\n       open(false,'shop');row=prev.row;side=prev.side;return true","const prev=counter,hero=i;\n       open(readOnly,'shop');i=hero;row=prev.row;side=prev.side;return true")
s=s.replace("const pic=local?im.underbough:im.meadow;", "const shop=mode==='shop'&&im.tansyShop;\n   const pic=shop||(local?im.underbough:im.meadow);")
s=s.replace("local?pic.height*.2:18", "shop?pic.height*.035:local?pic.height*.2:18")
s=s.replace(""" function icon(a,x,y){
   BellIcon(c,a.icon||({weapon:'attack',armor:'guard',supply:'tonic'})[a.kind],x,y)
 }""",""" // Weapons and armor use the same 20-pixel grid as the battle commands.
 // An ink rim keeps the sprites readable on the red selection highlight.
 const trims=[
   ['#613542','#95433a','#d77a42','#ffd566','#fff0bb'],
   ['#233462','#266496','#41b7c4','#8cf5e9','#f7f7dd'],
   ['#482653','#893763','#cc4961','#ff9962','#fff3bf']
 ];
 const shapes=[
   `..............32 ...........33432 ..........34321. .........45221.. .....4..34212... .....53.32.2....
     .....453212..... ......4521..33.. .......321253... ......321335.... .....431..45.... ....321....4....
     ...431.......... ..321........... .543............ .32.............`,
   `.........33..... .......34.43.... ......34...43... .....34...44.... ....34...43.35.. ....43..431.23..
     .....34421.34... .....1232145.... ....3454321..... ...344112....... ..3441213....... .34412.123......
     .4312..1234..... .321....2345.... 21........34.... 1...............`,
   `..............45 ............3445 ...........34454 ..........345433 .........345433. .....4..3454331.
     .....543454331.. .....35443331... ......354331.... .....335431..... ....321.343..4.. ...431...35443..
     ..321.....33.... .531............ 343............. 33..............`,
   `...44.....44.... ..453.....354... .35321...12353.. .342321.123243.. .23.2321232.32..
     .13.1232321.31.. ..34454545443... ..33234443233... ..23123432132... ..23223432232...
     ..24224342242... ..43423232434... .3443344433443.. .3233222223323.. ..11.......11...`,
   `...44.....44.... ..4553...3554... .454321.123454.. .3424321234243.. .2312423242132..
     .13.1234321.31.. ..33325552333... ..32435553423... ..24324442342... ..33423232433...
     ..24231213242... ..43323333234... .3543345433453.. .3234322234323.. ..21.......12...`,
   `...344...443.... ..45542124554... .4543421243454.. 354224323422453. 442332454233244.
     333223454322333. .2234334334322.. ..34424442443... ..23235553232... ..12324442321...
     ..33323432333... ..24432323442... .3443344433443.. .3234222224323.. ..11.......11...`
 ].map((art,id)=>art.split(/\\s+/).flatMap((row,v)=>Array.from(row,(token,u)=>
   token==='.'?null:[u+2,v+2,trims[id%3][Number(token)-1]]).filter(Boolean)));
 function icon(a,x,y){
   if(a.icon||a.kind==='supply')return BellIcon(c,a.icon||'tonic',x,y);
   const shape=shapes[G.wares.indexOf(a)];
   for(const [u,v] of shape)box(x+u-1,y+v-1,3,3,'#090918');
   for(const [u,v,col] of shape)box(x+u,y+v,1,1,col)
 }""")
s=s.replace("portrait(i,524,102,368,112,true);\n   cut(526,182,109,30,4,'#0b1125e6');words(names[i],538,188,cols[i]);",
"""const owner=fromPack&&a?p[a.kind].indexOf(row):-1,hero=owner>=0?owner:i;
   portrait(hero,524,102,368,112,true);
   cut(526,182,109,30,4,'#0b1125e6');words(names[hero],538,188,cols[hero]);""")
s=s.replace("     const owner=fromPack?p[a.kind].indexOf(row):-1;\n",'')
s=s.replace("const index=slots.indexOf(bag),start=Math.max(0,Math.min(slots.length-7,index-3));","const count=kind==='gear'?7:6,index=slots.indexOf(bag),start=Math.max(0,Math.min(slots.length-count,index-3));")
s=s.replace("Math.min(slots.length,start+7)","Math.min(slots.length,start+count)")
s=s.replace("   words(item?item.info:'Remove the current '+labels[kind].toLowerCase()+'.',386,389,cream);", """   if(kind==='gear')words(item?item.info:'Remove the current accessory.',386,389,cream);
   else{
     box(386,349,497,1,line);
     compare(p,kind,item,386,362,497)
   }""")
s=s.replace("if(side===n)", "if(side===n)")
s=s.replace("const hint=row&&side", "const hint=row&&side")
s=s.replace("const prev=equipment(p,a.kind,p[a.kind][i]);","const prev=equipment(p,a.kind,p[a.kind][i]);")
path.write_text(s)
