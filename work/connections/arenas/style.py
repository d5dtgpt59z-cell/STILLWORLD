from pathlib import Path
root=Path(__file__).resolve().parents[3]/'outputs/STILLWORLD-First-Light'
files=[]
def read(n):
 files.append(n)
 return (root/n).read_text()
def write(s):
 (root/files[-1]).write_text(s)
s=read("dialogue.js")
s=s.replace(" const F=RidgeType,ivory='#fff1d1',brass='#efba64',sea='#91e4dc',ink='#0a0716';",""" const colors=Object.freeze({paper:'#fff6df',gold:'#ffda83',mint:'#94f1e3',ink:'#0a0919',
   brass:'#c79253',rim:'#ffe8a0',navy:'#1f2944',mid:'#121b32',deep:'#0c1125'});
 const F=RidgeType,{paper:ivory,gold:brass,mint:sea,ink}=colors;""")
s=s.replace(' function panel(c,x,y,w,h,ornate=true){',""" // A single set of controls for the field, books, pause fan and combat.
 // Position the pointer by its centre. The page turn uses the same cut rotated.
 function cursor(c,x,y,down=false){
   c.save();c.translate(round(x),round(y));
   if(down)c.rotate(Math.PI/2);
   for(let dy=-7;dy<=7;dy++){
     const d=Math.abs(dy),l=-4-Math.floor(d/3),r=7-Math.floor(1.6*d);
     box(c,l-1,dy,r-l+3,1,ink);
     if(d>5)continue;
     box(c,l,dy,r-l,1,dy<0?colors.rim:colors.brass);
     box(c,l+1,dy,r-l-3,1,dy<0?ivory:brass)
   }
   diamond(c,-2,0,2,'#a6603f');diamond(c,-2,0,1,ink);
   c.restore()
 }
 const keyWidth=k=>Math.max(22,F.width(k)+13);
 function keycap(c,k,x,y){
   const w=keyWidth(k);x=round(x);y=round(y);
   shape(c,x-1,y-1,w+2,24,4,ink);
   shape(c,x,y,w,21,3,colors.brass);
   shape(c,x+1,y+1,w-2,18,2,colors.navy);
   box(c,x+3,y,w-6,1,colors.rim);
   box(c,x+3,y+18,w-6,1,colors.deep);
   F.draw(c,k,x+round((w-F.width(k))/2),y+3,ivory);
   return w
 }
 function hint(c,x,y,k,action,color=ivory,gap=24){
   const w=keycap(c,k,x,y);
   words(c,x+w+7,y+3,action,color);return x+w+7+F.width(action)+gap
 }
 function keys(c,list,y=501,x=480,limit=902,color=ivory,gap=24){
   const w=list.reduce((n,[k,s])=>n+keyWidth(k)+7+F.width(s)+gap,0)-gap;
   c.save();c.translate(x,y);c.scale(Math.min(1,limit/Math.max(1,w)),1);
   let left=-round(w/2);
   for(const [k,t] of list)left=hint(c,left,0,k,t,color,gap);
   c.restore()
 }
 function panel(c,x,y,w,h,ornate=true){""")
s=s.replace("g.addColorStop(0,'#1f2944');g.addColorStop(.6,'#121b32');g.addColorStop(1,'#0c1125');","g.addColorStop(0,colors.navy);g.addColorStop(.6,colors.mid);g.addColorStop(1,colors.deep);")
s=s.replace("[0,'#a07146'],[1,'#ffe8a0']","[0,colors.brass],[1,colors.rim]")
s=s.replace("box(c,x-w/2+10,y-11,22,22,brass);F.draw(c,'E',round(x-w/2+21-F.width('E',1)/2),round(y-7),'#171328',1);","keycap(c,'E',x-w/2+10,y-11);")
s=s.replace("for(let i=0;i<6;i++)box(c,x-6+i,y+i,13-i*2,1,i<2?ivory:brass)","cursor(c,x,y,true)")
s=s.replace("words(c,480,503,'WASD   Move     ·     Shift   Run     ·     E   Inspect     ·     H   Pause',ivory,1,.5);","keys(c,[['WASD','Move'],['Shift','Run'],['E','Inspect'],['H','Pause']],500);")
write(s.replace('return {draw,words,banner','return {colors,cursor,keyWidth,keycap,hint,keys,draw,words,banner'))
s=read("combat/menu-ink.js").replace(" const paper='#fff6df',gold='#ffda83',mint='#94f1e3',ink='#0a0919';"," const {paper,gold,mint,ink}=TideUI.colors;")
s=s[:s.index(' function key(k,x,y)')]+""" const key=(k,x,y)=>TideUI.keycap(c,k,x,y);
 const hint=(x,y,k,t,color)=>TideUI.hint(c,x,y,k,t,color);
 const keys=(list,y)=>TideUI.keys(c,list,y);
 const cursor=(x,y)=>TideUI.cursor(c,x,y);
"""+s[s.index(' function banner(text'):]
s=s[:s.index(' function keys(list')]+s[s.index(' return {paper,gold'):]
write(s.replace('banner,key,hint,keys,handset','banner,key,hint,keys,cursor,handset'))
s=read('combat/paint.js').replace("const cream='#fff2d5',gold='#ffdc8b',ink='#0b0716',brass='#c79253',low='#6b463c';","const {paper:cream,gold,ink,brass,rim,navy,mid,deep}=TideUI.colors,low='#6b463c';")
s=s.replace("['#ffebac','#d4a161','#92603d','#f6d289']","[rim,brass,'#92603d',gold]").replace("['#2f344d','#191e37','#111529','#0b0f21']","[navy,mid,deep]")
write(s)
s=read('combat/wardrobe.js').replace('banner,keys,headline','banner,keys,cursor,headline')
s=s.replace("w+269,h,-.009)","w+269,h,-.009);cursor(x-8,y)")
s=s.replace("sweep(0,x-28,y+3,288,53,-.016)","sweep(0,x-28,y+3,288,53,-.016);cursor(x-9,y)")
s=s.replace("if(on)sweep(0,x-44,294,288,63,-.065);","if(on){sweep(0,x-44,294,288,63,-.065);cursor(x+1,293)}")
s=s.replace("if(on)sweep(0,612,y+3,493,63,-.013);","if(on){sweep(0,612,y+3,493,63,-.013);cursor(625,y)}")
s=s.replace("if(item)icon(item,0,0);","BellIcon.socket(c,0,0);\n   if(item)icon(item,0,0);")
write(s)
s=read('combat/guide.js').replace("if(on)sweep(0,442,y+12,688,66,-.01);","if(on){sweep(0,442,y+12,688,66,-.01);TideUI.cursor(c,487,y+8)}")
write(s)
s=read('quests/quests.js').replace("if(on)sweep(0,-13,y,464,55,-.008);","if(on){sweep(0,-13,y,464,55,-.008);TideUI.cursor(c,16,y)}")
write(s)
s=read('pause.js').replace('sweep,hint,handset','sweep,hint,cursor,key,handset')
s=s.replace('c.drawImage(on?pair.dark:pair.light,x,-h/2,w,h);','c.drawImage(on?pair.dark:pair.light,x,-h/2,w,h);\n     if(on)cursor(x-16,0);')
s=s.replace('if(hot){\n       F.draw','if(hot){\n       cursor(48,y+7);\n       F.draw')
s=s.replace("type(['M','T','- / +','F'][i],544,y,gold,.5)","const shortcut=['M','T','- / +','F'][i];\n     key(shortcut,544-R(TideUI.keyWidth(shortcut)/2),y-3)")
s=s.replace("type(k,x,190+j*step,mint);type(v,x+107","key(k,x,187+j*step);type(v,x+107")
write(s)
s=read('combat/hud.js').replace("aqua='#79eedc'","aqua=TideUI.colors.mint")
s=s.replace("cut(x,y,w,h,5,'#130f1dda');","cut(x,y,w,h,5,ink+'da');").replace("cut(x+1,y+1,w-2,h-2,5,'#dba96a9e');","cut(x+1,y+1,w-2,h-2,5,brass+'d6');")
s=s.replace("grad(y,h,['#29223bfa','#0a0c1af5'])","grad(y,h,[TideUI.colors.navy+'fa',TideUI.colors.deep+'f5'])")
s=s.replace("rhomb(x+1,y+Math.floor(h/2),4,gold)","TideUI.cursor(c,x+1,y+Math.floor(h/2))")
s=s.replace("centered('A D   Select    E   Use    X   Back',296,490,aqua);","TideUI.keys(c,[['A D','Select'],['E','Use'],['X','Back']],487,296,278,aqua,13);")
s=s.replace("""centered(multiple?'A D   Pet    W S   Foe':'A D   Choose companion',480,y+7,gold);
     centered('E   Summon    X   Back',480,y+26,aqua);""","""TideUI.keys(c,multiple?[['A D','Pet'],['W S','Foe']]:[['A D','Choose companion']],y+2,480,277,gold);
     TideUI.keys(c,[['E','Summon'],['X','Back']],y+25,480,277,aqua);""")
s=s.replace("let label=f.note||a?.title||advice(f),sub='';","let label=f.note||a?.title||advice(f),sub='',controls=false;")
s=s.replace("}else if(!s.started)sub='WASD   Select    E   Confirm'","}else if(!s.started)controls=true")
s=s.replace("""   if(!label)return;
   const w=Math.min(298,Math.max(width(label),width(sub))+26);""","""   if(!label&&!controls)return;
   const two=!!(sub||(controls&&label));
   const w=controls?298:Math.min(298,Math.max(width(label),width(sub))+26);""")
s=s.replace("plate(Math.round(480-w/2),sub?10:14,w,sub?48:35);","plate(Math.round(480-w/2),two?10:14,w,two?48:35);")
s=s.replace("centered(label,480,sub?17:24","if(controls)TideUI.keys(c,[['WASD','Select'],['E','Confirm']],two?33:21,480,278,aqua);\n   if(label)centered(label,480,two?15:24")
s=s.replace("if(art)icon(art,45,y+5,2);","if(art){BellIcon.socket(c,45,y+5,2);icon(art,45,y+5,2)}")
write(s)
s=read('combat/icons.js')
s=s[:s.rindex('})();')]+"""  // Identical mounting for a shop entry, an equipped piece and its reward.
  window.BellIcon.socket=function(c,x,y,scale=1){
    const {ink,navy,deep,brass,rim}=TideUI.colors;
    c.save();c.translate(x,y);c.scale(scale,scale);
    for(const [d,color] of [[4,ink],[3,brass],[2,deep],[1,navy]]){
      c.fillStyle=color;
      c.fillRect(-d,2,20+2*d,16);c.fillRect(2,-d,16,20+2*d);
      c.fillRect(1-d,1,18+2*d,18);c.fillRect(1,1-d,18,18+2*d)
    }
    c.fillStyle=rim;c.fillRect(2,-3,10,1);c.fillRect(-3,2,1,5);
    c.restore()
  };
})();
"""
write(s)
Path('files').write_text(' '.join(files))
m=Path('make_preview.py');m.write_text(m.read_text().replace("'encounter.js']","'encounter.js',*Path('files').read_text().split()]"))
