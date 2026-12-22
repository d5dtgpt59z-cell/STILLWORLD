from pathlib import Path
p=Path('neighborhoods/interiors.js');p.write_text(p.read_text().replace('return {width:W,height:H,scale:1,','return {layout:q,width:W,height:H,scale:1,'))
p=Path('local-survey.js');s=p.read_text().replace('const key=[','const key=[')
s=s.replace("const dark=!!api.flag?.('broken')&&!/morning|Dawn/.test(id),key=[id,w,h,theme,dark]", "const dark=!!api.flag?.('broken')&&!/morning|Dawn/.test(id),key=[id,plan.art,plan.name,w,h,theme,dark]")
s=s.replace("const kind=k==='lighthouse'?", "const kind=inside&&k==='door'?'mat':k==='lighthouse'?")
s=s.replace('if(!Number.isFinite(ax+ay))continue;',"""if(!Number.isFinite(ax+ay))continue;
     if(inside&&k==='door'){
       for(let j=0;j<5;j++){box(x/unit-19,y/unit+4+j*3,38,3,'#402338');box(x/unit-18,y/unit+3+j*3,36,2,'#e3af75')}
       continue
     }""")
s=s.replace('const size=big?min(122,max(57,','const size=big?min(122,max(88,')
s=s.replace('     if(!room(px,bottom,6))continue;',"""     if(big&&k==='door')bottom=min(bottom,y/unit-15);
     if(!room(px,bottom,6))continue;""")
s=s.replace('   if(inside){\n     for(let x=28;',"""   if(inside){
     const cloth={sea:'#205677',jute:'#99592e',violet:'#624286',plum:'#823354',star:'#412d72',orrery:'#415a7f'};
     const rugs=plan.layout?.rugs||[['plum',w*.5,h*.62,w*.38,h*.26]];
     c.save();c.beginPath();
     for(let y=0;y<H;y++){
       let a=-1;for(let x=0;x<=W;x++)if(road(x,y)){if(a<0)a=x}else if(a>=0){c.rect(a,y,x-a,1);a=-1}
     }
     c.clip();
     for(const [style,rx,ry,rw,rh] of rugs){
       const a=R((rx-rw*.5)/unit),b=R((ry-rh*.5)/unit),u=R(rw/unit),v=R(rh/unit),tone=cloth[style]||'#842d42';
       for(let j=0;j<u;j+=3){box(a+j,b-2,1,v+5,'#ebc688')}
       for(const [i,color] of ['#2c172c',tone,'#ffe095',tone,tone,tone,'#d89952',tone].entries())box(a+i,b+i,u-i*2,v-i*2,color);
       for(let j=10;j<u-9;j+=9){box(a+j,b+3,3,2,'#ffbf69');box(a+j,b+v-5,3,2,'#ffbf69')}
       for(let j=10;j<v-9;j+=9){box(a+3,b+j,2,3,'#ffbf69');box(a+u-5,b+j,2,3,'#ffbf69')}
       const r=R(min(u,v)*.22);
       for(let j=-r;j<=r;j++)for(const d of [-1,1]){
         box(a+u/2+d*(r-abs(j)),b+v/2+j,2,1,'#e7b47c');
         box(a+u/2+d*(r-abs(j))*.6,b+v/2+j*.6,1,1,'#db9767')
       }
     }
     c.restore();
     for(const [obj,px,py,pw,ph] of plan.layout?.props||[]){
       const kind=/book|cabinet|case|silk|mail|shelf|coat/i.test(obj)?'shelf':/bed|pillow/i.test(obj)?'bed':/orange|plant|pot|flower/i.test(obj)?'tree':/barrel|crate|sack|coal/i.test(obj)?'crate':/clock|globe|machine/i.test(obj)?'gear':'table';
       prop(px/unit,py/unit,kind,min(87,max(31,pw/unit*1.55)),kind==='tree'?'green':roof);reserve(px/unit,py/unit,16)
     }
     for(const [x,y,u,v] of plan.layout?.walls||[]){
       box(x/unit-1,y/unit-8,u/unit+2,v/unit+9,'#241630');
       box(x/unit,y/unit-7,u/unit,v/unit+6,'#723d37');
       box(x/unit,y/unit-6,u/unit,2,'#efae63');box(x/unit,y/unit-2,u/unit,3,'#492435');
       for(let i=0;i<u;i+=36){box((x+i)/unit,y/unit-6,1,v/unit+5,'#3b2033')}
     }
     for(let x=28;""")
s=s.replace("   const map=canvas(w,h)", """   if(inside||industrial){
     const shade=c.createLinearGradient(0,0,0,H);
     shade.addColorStop(0,'#150f38af');shade.addColorStop(.45,'#36153516');shade.addColorStop(1,'#080d363c');box(0,0,W,H,shade);
   }
   for(const {x,y,kind,size} of propList){
     if(!['beacon','lightTower','hall','shelf','chime'].includes(kind))continue;
     const v=y-(kind==='lightTower'?.72:kind==='beacon'?.43:.15)*size,r=size*.73;
     const shine=c.createRadialGradient(x,v,1,x,v,r);
     shine.addColorStop(0,'#ffcf756b');shine.addColorStop(1,'#ff7c1600');box(x-r,v-r,r*2,r*2,shine)
   }
   const map=canvas(w,h)""")
s=s.replace("if(t", "if(t")
p.write_text(s)
p=Path('world/landmarks.js');p.write_text(p.read_text().replace("else if(kind==='bed')", """else if(kind==='crate'){
       wall(24,44,12,22,wood);for(let i=0;i<5;i++)box(13+i*5,24,1,19,wood[3]);
       for(let i=0;i<3;i++){line(13,24+i,35,40+i,wood[i]);line(13,40+i,35,24+i,wood[i])}
       band(24,21,13,wood);band(24,42,13,wood)
     }
     else if(kind==='bed')"""))
p=Path('sequel/morning.js');s=p.read_text();s=s[:s.index("   add('mother','The music")]+"""   add('window','The Road Home','Larkwell, seven minutes fast.','Morning light reaches the end of Mill Lane.');
"""+s[s.index('   return roll\n'):];p.write_text(s)
p=Path('theater/session.js');s=p.read_text().replace('Math.floor(t/7)*284+260','Math.min(5196,Math.floor(t/6.5)*284+260)').replace("  const y=520-offset;","  const y=520-offset;");p.write_text(s)
