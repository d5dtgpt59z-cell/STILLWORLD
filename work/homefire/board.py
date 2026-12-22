from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from edit import *
from concurrent.futures import ThreadPoolExecutor
for f,n in [('Georgia','Geo'),('Georgia Italic','It')]:fm.registerFont(TTFont(n,'/System/Library/Fonts/Supplemental/'+f+'.ttf'))
rows=[
(0,1.1,'The river burns','Start wide on the capital. Cut close as a child reaches for the lift.','Low horns and drums enter with the first shell.'),
(3.75,4.54,'One lever','Match the twist of the bell ropes to the engineer’s hand.','A ratchet clicks through the rising strings.'),
(6.75,7.95,'“Keep them safe.”','Hold on the engineer. Let the order fill the frame.','Strike a low bell under the last word.'),
(9,12.55,'The promise outlives the war','Cut from daylight over the city to the relay still working below.','Leave the relay ticking after the drums recede.'),
(14,14.98,'“Write it down. Paper waits.”','Dad leans in. Hold both faces before cutting to the worn boots.','The kitchen whistle rises from A to C-sharp.'),
(17,18,'“For how long?”','Give young Venn the whole frame. Cut away before Dad replies.','A single pipe carries the unanswered question.'),
(19,20.47,'The missing streets','Cut on the bell to the fracture racing through Larkwell.','Strike the bell. Let the impact trail into wind.'),
(21,21.78,'Venn comes home','Hold Venn against the empty valley. Reveal Dad was still inside.','The horns fall away as the title card lands.'),
(25,26.48,'Pip notices the fork','Hold on Pip. Let him ask why there’s a place set for Dad.','Two small taps of cutlery break the quiet.'),
(28,31.63,'“Dad always came in late.”','Cut from the empty chair to Venn as he admits why he sets it.','Thin the score to a reed over soft strings.'),
(33.25,34.82,'“Leave that one.”','Stay on the two of them as Pip offers to wash the dishes.','Bring the bass back beneath Pip’s answer.'),
(36.25,38.68,'The letter takes flight','Run through town. Match landship steps to Hush writing, then lift off.','Footsteps, paper and brass accelerate together.'),
(41.5,43.04,'Two machines in the way','Cut from Leviathan to the Conductor. Finish on the party’s counter.','A steel strike cuts through the last drum roll.'),
(45,46.2,'“Venn. Look at the map.”','Cut to Sable. Wait for the second window to light up.','One knock in the silence. Paper unfolds.'),
(48.25,50.47,'“Can you see him?”','Venn recognizes the kitchen. Give Pip the question and Venn the reply.','The reed returns, quiet enough to hear the bell.'),
(54,54.55,'The light he left on','Hold the lamp after Venn’s answer. Bring up STILLWORLD at 55.5 s.','Glass notes lead into the final horn chord.')]
stem='STILLWORLD-The-Light-He-Left-On'
def grab(item):
 i,(_,t,*_)=item
 sp.run(['ffmpeg','-y','-v','error','-threads','2','-ss',str(t),'-i',str(out/(stem+'.mp4')),'-vf','crop=1920:816:0:132,scale=950:404','-frames:v','1','-q:v','2',f'panel{i}.jpg'],check=True)
if not Path("panel15.jpg").exists():
 with ThreadPoolExecutor(4) as pool:list(pool.map(grab,enumerate(rows)))
pdf=canvas.Canvas(str(out/(stem+'-Storyboard.pdf')),pagesize=(1000,768))
pdf.setTitle('STILLWORLD / The Light He Left On / Storyboard')
ink='#101325';paper='#fff2d7';gold='#edbb73';mint='#88ddcf'
def text(x,y,s,font='Helvetica',sz=12,color=paper,limit=900):
 pdf.setFillColor(HexColor(color));size=min(sz,sz*limit/max(1,fm.stringWidth(s,font,sz)));pdf.setFont(font,size);pdf.drawString(x,y,s)
def tc(t):
 f=round(t*24);return f'{f//1440:02d}:{f//24%60:02d}:{f%24:02d}'
def page(i,name):
 pdf.setFillColor(HexColor(ink));pdf.rect(0,0,1000,768,fill=1,stroke=0)
 text(40,735,'STILLWORLD     /     THE LIGHT HE LEFT ON', 'Helvetica-Bold',11,gold)
 text(40,696,name,'Geo',28)
 text(807,733,'STORYBOARD     /     0'+str(i)+'   OF   05','Helvetica-Bold',10,mint)
 text(780,700,'60 SEC   /   24 FPS   /   144 BPM','Helvetica-Bold',9,paper,180)
 pdf.setStrokeColor(HexColor('#514839'));pdf.line(40,40,960,40)
 text(40,19,'MAGNUS VONROBOTSSON     /     STILLWORLD • THE ROAD HOME','Helvetica-Bold',9,gold)
 text(727,19,'TIME CODE   /   MINUTES  SECONDS  FRAMES','Helvetica',8.5,mint,228)
for i,name in enumerate(['The order','The question','A place at the table','The kitchen light']):
 page(i+1,name)
 for j in range(4):
  n=i*4+j;at,_,title,action,sound=rows[n];end=rows[n+1][0] if n<15 else 60
  x=40+470*(j%2);y=483-315*(j//2)
  pdf.drawImage(f'panel{n}.jpg',x,y,450,191)
  text(x,y-18,f'{n+1:02d}    /    {tc(at)}   —   {tc(end)}','Courier-Bold',10,mint)
  text(x,y-43,title,'Geo',18,gold,444)
  text(x,y-65,action,'Helvetica',12,paper,446)
  text(x,y-85,sound,'It',11.5,mint,446)
 pdf.showPage()
page(5,'Edit list')
text(40,661,'IN','Helvetica-Bold',10,mint);text(150,661,'OUT','Helvetica-Bold',10,mint);text(261,661,'SOURCE TRAILER','Helvetica-Bold',10,mint);text(700,661,'SOURCE IN','Helvetica-Bold',10,mint);text(860,661,'FRAMES','Helvetica-Bold',10,mint)
at=0
for i,(end,k,start,*_) in enumerate(cuts):
 y=632-i*23
 for x,s in [(40,tc(at)),(150,tc(end)),(700,tc(start)),(860,str(round((end-at)*24)))]:text(x,y,s,'Courier',12)
 text(261,y,dict(A='Original trailer',B='Theatrical trailer',C='The Road Home',D='The Machine Never Stopped',E='The Iron Host',F='Keep Them Safe',G='Leave That One')[k],'Geo',12,gold)
 at=end
text(40,89,'Original instrumental score built with the Homecoming instruments. The kitchen whistle returns in the horns during takeoff.','It',12)
text(40,65,'All times use the 24 fps master. Out points are exclusive. The website trailer shares the edit of The Road Home.','Helvetica',11,mint)
pdf.showPage();pdf.save()
