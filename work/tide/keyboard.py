from pathlib import Path
import re
p=Path('room.js')
s=p.read_text()
def cut(x,y):
 global s
 s=s[:s.index(x)]+s[s.index(y,s.index(x)):]
s=s.replace('hit testing and ','').replace('walk=null,near=null,mouse=null,hover=null','near=null').replace(",'ArrowLeft','ArrowRight','ArrowUp','ArrowDown'",'')
cut(' const unproject',' const dist')
cut(' function sight',' function nearest')
cut(' function hit',' function direction')
s=s.replace('walk=near=null','near=null').replace(';walk=null','').replace('   walk=null;g.dir=p.face;',"""   g.dir=p.id==='sable'?direction(S.sable[0]-g.x,S.sable[1]-g.y):p.face;""")
cut(' function go',' function move')
s=re.sub(",'Arrow[A-Za-z]+'","",s)
cut('   if(dx||dy)','   const len')
s=s.replace('amount=walk?min(len,dt*speed):dt*speed','amount=dt*speed').replace('if(len&&!walk)','if(len)')
cut('   if(walk&&dist',' }\n function clockwork')
cut('   hover=','   TideUI.draw')
s=s.replace('hover||(!walk&&near)','near')
s=s.replace("     mouse=null;canvas.classList.add('quiet');","     ").replace("   mouse=null;canvas.classList.add('quiet');","   ")
s=s.replace('if(near)go(near.stop,near);','if(near)use(near);').replace(';mouse=null','').replace('walking:!!walk','walking:g.speed>0')
cut(' function pointer',' window.tideState')
s=s.replace("g.target==='sable'&&speaker?'S'", "g.target==='sable'&&speaker?direction(g.x-S.sable[0],g.y-S.sable[1])")
s=s.replace("const v=dist(feet(),p.id==='sable'?S.sable:p.stop)/p.reach;","""const v=p.id==='bell'?max(abs(g.x-833)/36,abs(g.y-345)/33):
             dist(feet(),p.id==='sable'?S.sable:p.stop)/p.reach;""")
p.write_text(s)
p=Path('index.html')
s=p.read_text().replace('cursor:default','cursor:none').replace('canvas.hot{cursor:pointer}canvas.quiet{cursor:none}\n','').replace('the arrow keys or W A S D','W A S D').replace(' You can also click a destination or an object.','')
p.write_text(s)
p=Path('scene.js')
s=re.sub(r',hit:\[[0-9,]+\]','',p.read_text()).replace('at:[676,304]','at:[676,242]').replace('at:[559,241]','at:[559,208]').replace('at:[851,220]','at:[851,211]').replace('reach:83','reach:68')
p.write_text(s)
p=Path('dialogue.js')
s=p.read_text().replace("['Move','WASD  /  Arrow keys']","['Move','W  A  S  D']").replace("['Walk or examine','Left click']","['Pause or resume','H  /  Esc']").replace("words(c,x-w/2+21,y-7,'E','#171328',1,.5)","F.draw(c,'E',round(x-w/2+21-F.width('E',1)/2),round(y-7),'#171328',1)").replace("if(!near && g.touched && g.idle>4.8 && !g.on)","if((!near||g.read&&near.id==='book') && g.touched && g.idle>4.8 && !g.on)")
p.write_text(s)
p=Path('atmosphere.js')
s=p.read_text().replace("hand(c,x,y,-2.24+ticks*PI/360,169,1.55);","hand(c,x,y,PI+ticks*PI/360,139,1.55);").replace("hand(c,x,y,-.77+ticks*PI/30,202,1.02);","hand(c,x,y,ticks*PI/30,202,1.02);")
s=s.replace("  if(!s.reduced){\n   c.save();\n   c.beginPath();c.rect(328", """  // The loop is tied to the bottom of the tassel. It follows the grip,
  // then falls slack when the last reach cel releases it.
  const pull=s.target==='bell' && s.action>0?sin(PI*s.action):0;
  const grab=cl((pull-.22)/.64),anchor=370+16*pull;
  const gripX=1237+grab*((s.x+22)*1672/1152-1237);
  const gripY=max(anchor+6,406+grab*((s.y-55)*941/648-406));
  c.save();c.lineJoin='round';c.lineCap='round';
  for(const [off,col,w] of [[0,'#230f1c',7],[0,'#a52728',4],[-1,'#ff8253',1.4]]){
    c.beginPath();c.moveTo(1231+off,anchor);
    c.quadraticCurveTo(gripX-12+off,gripY+8,gripX+off,gripY);
    c.quadraticCurveTo(gripX+9+off,gripY+1,1245+off,anchor);
    c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  line(c,gripX-6,gripY,gripX+6,gripY,'#fcb552',3);c.restore();
  if(!s.reduced){
   c.save();
   c.beginPath();c.rect(328""")
p.write_text(s)
