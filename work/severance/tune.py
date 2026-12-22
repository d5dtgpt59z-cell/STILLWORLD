from pathlib import Path
p=Path('combat/field.js');s=p.read_text().replace("const bridge=id==='bridge', native=window.StillTiles?.frame(im,id+'Field')??im[id+'Field'];","const bridge=id==='bridge';").replace("LocalSurvey.build(api,id+'Field'","LocalSurvey.build({},id+'Field'");p.write_text(s)
p=Path('local-survey.js');s=p.read_text().replace('const dark=','const dark=').replace('/forge|machine','/measure|seven windows|clock library|mechanism|train|platform|underpass|lastStep|tower stairs|forge|machine')
s=s.replace("const zone=", "const zone=").replace("const field=plan.field,zone=", "const field=plan.field,zone=id+' '+")
s=s.replace("const wet=water&&(!road(x+8,y+8));","const wet=water;").replace("wet?road(x+8,y+26)||road(x+8,y-9)||road(x-8,y+8)||road(x+24,y+8)?6:5","wet?5")
s=s.replace("   g.globalCompositeOperation='destination-in';", """   if(water){
     for(let y=0;y<H;y++)for(let x=0;x<W;x++){
       if(road(x,y))continue;
       const reach=13+R(3*Math.sin(x*.28)+2*Math.sin(y*.19));
       if(road(x+reach,y)||road(x-reach,y)||road(x,y+reach)||road(x,y-reach)){
         box(x,y,1,1,dark?'#52558a':'#2784a5');
         if(!road(x,y+3)&&rnd()<.025)box(x,y,4,1,dark?'#9a94c5':'#5fc5d2')
       }
     }
   }
   g.globalCompositeOperation='destination-in';""")
s=s.replace("if(road(x,y+1)&&inside)","if(road(x,y+1)&&inside)").replace("if(kind===","if(kind===")
s=s.replace("const kind=inside?", """const kind=k==='lighthouse'?'lightTower':k==='bells'?'chime':k==='wheel'?'mill':k==='boots'?'boots':
       /bell|post|lamp/i.test(k)&&inside?'beacon':
       inside?""")
s=s.replace("['spire','gate','hall','gear']","['lightTower','chime','spire','gate','hall','gear']")
s=s.replace("const size=big?", "const size=big?").replace("const size=big?min(100","const size=big?min(122")
s=s.replace("if(!inside&&!water&&!industrial&&!field&&!plan.edges)", "if(!inside&&!water&&!industrial&&!field&&!plan.edges)")
s=s.replace("const stops=Array.isArray","const stops=Array.isArray").replace("for(const item of stops){","""if(plan.trial&&plan.trail&&plan.tool)for(const k of ['trial','trail','tool']){
     const [x,y,ax,ay]=plan[k];prop(ax/unit,ay/unit+7,k==='trial'?'gear':k==='trail'?'shelf':'table',52)
   }
   for(const item of stops){""")
s=s.replace("if(rnd()<.009&&clear(u,v,22,42))prop(u,v,'skiff',54);","""if(rnd()<.01&&clear(u,v,22,42)){prop(u,v,'skiff',54);reserve(u,v,50)}""")
s=s.replace("if(rnd()<.16)prop(u,v,'gear',42);","""if(rnd()<.06){prop(u,v,'gear',36+R(22*rnd()));reserve(u,v,28)}""")
s=s.replace("if(road(u,v+24)&&clear(u,v,16,28))prop(u,v,'shelf',54)","if(road(u,v+24)&&clear(u,v,16,28)){prop(u,v,rnd()<.45?'shelf':'beacon',54);reserve(u,v,28)}")
s=s.replace("   propList.sort", """   if(id==='measure'){
     const mid=W/2;
     for(let i=-3;i<=3;i++){
       const x=mid+i*52,y=73+abs(i)*4;
       box(x-20,y-51,40,60,'#20182f');box(x-17,y-47,34,54,'#965240');box(x-15,y-45,30,51,'#301f44');
       for(let a=-1;a<=1;a++){box(x+a*8-3,y-34,6,32,'#ffb052');box(x+a*8-2,y-33,2,29,'#fff4be')}
       prop(x,y-31,'gear',46,'gold')
     }
   }
   if(inside){
     for(let x=28;x<W-20;x+=80){
       let y=0;while(y<H&&!road(x,y))y++;
       if(y>=H||y<24||!room(x,y,19))continue;
       prop(x,y-2,'beacon',51);reserve(x,y,18)
     }
   }
   if(industrial){
     for(let x=22;x<W;x+=69){
       for(let y=0;y<H;y+=32){
         if(!clear(x,y+29,6,31)||!room(x,y,10))continue;
         box(x-5,y,11,32,'#29172e');box(x-4,y,9,32,'#92423b');box(x-3,y,3,32,'#f18b50');box(x-2,y,1,32,'#ffe9a6');
         box(x-6,y+2,13,5,'#322137');box(x-5,y+2,11,3,'#d28147');box(x-4,y+2,5,2,'#ffcf7c')
       }
     }
   }
   propList.sort""")
s=s.replace("cache.set(key,map);","Object.defineProperty(map,'surveyArt',{value:plan.art||id});cache.set(key,map);")
s=s.replace('return {build,cache}',"return {build,cache,chart:art=>Array.from(cache.values()).reverse().find(c=>c.surveyArt===art)}")
p.write_text(s)
p=Path('dungeons/chart.js');p.write_text(p.read_text().replace('plan.picture||im[plan.art]','plan.picture||plan.survey||LocalSurvey.chart(plan.art)||im[plan.art]'))
p=Path('world/landmarks.js');s=p.read_text().replace("else if(kind==='gear'){wall(24,45,7,20,slate);mill(24,25)}","""else if(kind==='mill'){wall(24,45,7,20,slate);mill(24,25)}
     else if(kind==='gear'){
       for(let i=0;i<12;i++){const a=i*PI/6;box(x+15*cos(a)-2,25+15*sin(a)-2,5,5,ink);box(x+15*cos(a)-1,25+15*sin(a)-1,3,3,copper[1])}
       for(const [r,col] of [[15,ink],[14,copper[0]],[13,copper[2]],[10,copper[3]],[9,night]])oval(x,25,r,r,col);
       for(let i=0;i<6;i++){const a=i*PI/3;line(x,25,x+10*cos(a),25+10*sin(a),gold[1]);line(x,26,x+10*cos(a),26+10*sin(a),copper[2])}
       oval(x,25,5,5,ink);oval(x,25,4,4,gold[1]);oval(x,25,2,2,slate[3]);dot(x-1,24,cream)
     }
     else if(kind==='lightTower'){
       wall(24,45,8,29);for(let y=21;y<39;y+=10){box(17,y,15,5,red[2]);box(17,y,8,5,red[1])}
       band(24,16,10,slate);wall(24,15,6,9,wood);box(19,7,10,7,lamp);box(20,8,5,5,cream);roof(24,6,8,5,red);door(24,45)
     }
     else if(kind==='chime'){
       arch(24,45,12,30,wood);roof(24,15,16,11,p);box(23,15,3,7,ink);dome(24,30,7,gold);band(24,31,9,gold);oval(24,35,2,2,gold[1])
     }
     else if(kind==='boots'){for(const x of [15,29]){wall(x,41,4,10,wood);box(x-4,38,14,6,ink);box(x-3,38,12,4,wood[1]);box(x-4,31,9,2,copper[0])}}""")
p.write_text(s)
