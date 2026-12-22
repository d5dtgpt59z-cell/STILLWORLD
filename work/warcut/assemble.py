from pathlib import Path
s=Path('../iron/edit.js').read_text()
s=s[:s.index('const cuts=')]+'const cuts='+Path('cuts.json').read_text()+';'+s[s.index(' let scene'):]
s=s.replace("pic.src=id.slice","pic.src='../iron/'+id.slice").replace('const name=title&&start>=31.5;', 'const name=false;').replace('if(t<15.5||name||t>=45&&t<50.5||id===4)','if(t<13.5||t>=45&&t<53.5||id===4)').replace('2.5,6,14,25.5,37.75,45,54.5','1.5,10,19,23.75,33,38.25,44.5,50.5,55.5').replace('start===50.5?1-k/14:0,id===262?1-(n-k)/12:0','start===53.5?1-k/6:0,id===1?1-(n-k)/8:0')
s=s.replace("['!bridge-3','!conductor-3','!archive-25']","['!winch-3','!conductor-3','!archive-25','!governor-3','!vow4-3']").replace('z+=.25*(1-u)**2','z+=.54*(1-u)**2').replace('battle?.39:.5','battle?(z>1.2?.16:.39):.5').replace('if(id===4&&k<40)',"""// The clock rim locks into place one tooth at a time.
   if(title||id===4){
     c.save();c.translate(960,540);
     const a=title?Math.min(1,k/6,(n-k)/5):clip(1-k/56);
     for(let j=0;j<60;j++){
       c.save();c.rotate(j*Math.PI/30+t*.18);
       const r=331+75*(1-a)**2,major=j%5===0;
       c.fillStyle='#ffc16d';c.globalAlpha=a*(major?.65:.3);
       c.fillRect(major?-3:-1,r,major?6:3,major?34:16);
       c.restore()
     }
     c.restore()
   }
   if(id===4&&k<40)""")
s=s.replace('   c.restore();return out.toDataURL',"""   c.restore();
   // Hold each narrative line across cuts in the lower letterbox.
   const line=[
    [0,3.75,'THE WAR OF SEVERANCE TORE THE CAPITAL APART.'],
    [3.75,7.5,'TO SAVE THEIR CHILDREN, ENGINEERS BUILT'],
    [7.5,11.25,'THE PRESERVATION MACHINE.'],
    [13.5,17.25,'GENERATIONS AFTER THE WAR,'],
    [17.25,20.25,'IT FROZE VENN’S HOMETOWN IN TIME.'],
    [20.25,23.75,'HIS FATHER IS STILL INSIDE.'],
    [27,30.5,'EIGHT TRAVELERS. SEVEN FAMILIES.'],
    [30.5,34,'ONE WAY TO REACH THEM.'],
    [40.25,42.5,'ONE KNOCK FOR MORE TIME.'],
    [42.5,44.5,'TWO FOR HOME.'],
    [49.75,53.5,'BREAK THE MACHINE’S GRIP.']
   ].find(([a,b])=>a<=t&&t<b);
   if(line){
     const [a,b,msg]=line,fade=Math.min(1,(t-a)*7,(b-t)*7);
     text(msg,1010,49,4,fade);
     c.fillStyle='#e7ae61';c.globalAlpha=clip(fade);
     for(const d of [-1,1]){c.save();c.translate(960+d*889,1010);c.rotate(Math.PI/4);c.fillRect(-6,-6,12,12);c.restore()}
     c.globalAlpha=1
   }
   return out.toDataURL""")
s=s.replace('z=1.083+.055*u+.051*pulse','z=1.083+.055*u+.064*pulse').replace('z>1.2?.16:.39','Math.max(.16,.39-(z-1.08)*.75)')
Path('edit.js').write_text(s)
