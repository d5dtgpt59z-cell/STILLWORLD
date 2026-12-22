from pathlib import Path
base=Path('backup/source');out=Path('staging/STILLWORLD-Compact')
s=(base/'world/landmarks.js').read_text()
s=s.replace('     const x=24,y=45;', '     const x=24,y=45;\n'+Path('foliage.js').read_text())
s=s[:s.index("     }else if(kind==='tree'){")]+"""     }else if(['tree','fir','pear'].includes(kind))canopy();
     else if(kind==='spire'){wall(x,y,10,29);band(x,33,11,wood);door(x,45);roof(x,16,12,14,p);clock(x,24,7);flag(x,9,p)}
     else if(kind==='hall')houseFront();
     else if(kind==='gate'){arch(x,y,14,23);shingles(7,10,34,12,p);flag(x,9,p)}
     else if(kind==='skiff')sailboat();
"""+s[s.index("     else if(kind==='mill')"):]
s=s.replace("     if(kind==='capstan'||kind==='spool'){",Path('objects.js').read_text()+"     if(kind==='capstan'||kind==='spool'){")
s=s.replace('     cache.set(id,art);return art',Path('patina.js').read_text()+'     cache.set(id,art);return art',1)
(out/'world/landmarks.js').write_text(s)
s=(base/'local-survey.js').read_text()
s=s.replace('const img=mark(\'local-\'+kind+\'-\'+tone);',"""const variant=['tree','fir','hall'].includes(kind)?((x*13+y*7)>>>2)%4:0;
     const img=mark('local-'+kind+'-'+tone+(variant?'-'+variant:''));""")
s=s.replace('a.drawImage(mark(key),','a.drawImage(mark(key.startsWith("local-hall")||key.startsWith("local-tree")?key+"-"+(Math.floor(x/17)%4):key),')
s=s.replace('   const reserved=[];', '   const reserved=[];\n'+Path('district.js').read_text())
s=s.replace('     if(fixtures[k]){','     if(id==="district")continue;\n     if(fixtures[k]){')
s=s.replace('   propList.sort',Path('light.js').read_text()+'   propList.sort')
(out/'local-survey.js').write_text(s)
s=s.replace("if(!room(u,v,16)||","if(id==='district'&&(u<121+23*Math.sin(v*.031)+.11*(v-144)||Math.abs(u-(438+11*Math.sin((v-185)*.036)+Math.max(0,v-198)*.6))<32))continue;\n     if(!room(u,v,16)||")
s=s.replace("district:'ruins=stair orchard=tree.green bay=lightTower.blue redpost=postbox.red bridge=gate wire=wire works=mill rocks=stone farm=rail four=arrow',","")
(out/'local-survey.js').write_text(s)
s=s.replace("     const variant=['tree','fir','hall'].includes(kind)?((x*13+y*7)>>>2)%4:0;\n     const img=mark('local-'+kind+'-'+tone+(variant?'-'+variant:''));","     const img=sprite(kind,tone,x,y);")
s=s.replace('     halo(x,y-14,32,glass)',"""     for(let i=0;i<13;i++){
       const u=i*Math.PI/12,dx=Math.cos(u),dy=Math.sin(u);
       for(let j=13;j<=19;j++)box(x+dx*j,y-24-dy*j,1,2,'#26182c');
       box(x+dx*18+1,y-24-dy*18,2,1,brass)
     }
     for(let u of [-1,1]){
       box(x+u*17-1,y-23,3,19,'#392137');box(x+u*17-1,y-22,1,17,brass);
       for(let d of [-24,-8]){box(x+u*17-3,y+d,7,3,'#261c34');box(x+u*17-3,y+d,6,1,brass)}
     }
     for(let i=-5;i<=5;i++){const n=5-abs(i);box(x+i,y-32-n,1,2,brass);box(x+i,y-32+n,1,2,brass)}
     box(x-2,y-34,5,5,'#361d32');box(x-1,y-33,3,3,glass);
     halo(x,y-14,32,glass)""")
(out/'local-survey.js').write_text(s)
s=(base/'journey.js').read_text()
s=s.replace('const water=[[24','const water=coast?[[24').replace('[1651,738],[1651,503]];',"""[1651,738],[1651,503]]:[[126,88],[72,204],[190,351],[124,619],[266,757],[125,861],[1322,84],[1296,339],[1420,699],[1520,850]];""")
s=s.replace('const lights=[[76','const lights=coast?[[76').replace('[942,767,32]];','[942,767,32]]:[[472,370,65],[740,739,51],[890,793,38],[996,793,38],[1314,459,46]];')
s=s.replace('M841 853L841 767 855 737 872 747 906 739 942 699 982 736 1013 755 1027 739 1044 767 1044 857 969 857 969 823Q944 778 919 823L919 857Z','M848 855V731L871 687L896 720L945 695L994 720L1018 687L1042 731V855H993V797Q946 715 899 797V855Z')
s=s.replace('    if(x<805','    if(coast||x<805')
(out/'journey.js').write_text(s)
