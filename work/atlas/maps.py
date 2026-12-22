from pathlib import Path
import json
from reportlab.pdfgen import canvas
from reportlab import rl_config
rl_config.useA85=False
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
fontdir=Path('/System/Library/Fonts/Supplemental')
for k,name in [('Book','Georgia'),('Title','Georgia Bold'),('Italic','Georgia Italic'),('Sans','Trebuchet MS'),('Bold','Trebuchet MS Bold')]:
 fm.registerFont(TTFont(k,str(fontdir/(name+'.ttf'))))
W,H=1666,1192
ink='#0c1020'; warm='#fff0cd';gold='#e4b668';cool='#88e6dd';red='#ff947d';dim='#b7c3d2';faint='#80745b'
D=json.loads(Path('places.json').read_text())
def fill(col):c.setFillColor(HexColor(col))
def rect(x,y,w,h,col):
 fill(col);c.rect(x,H-y-h,w,h,stroke=0,fill=1)
def rule(x,y,x2,y2,col=faint,line=1):
 c.setStrokeColor(HexColor(col));c.setLineWidth(line);c.line(x,H-y,x2,H-y2)
def polygon(pts,col,border=None,line=1):
 a=c.beginPath();a.moveTo(pts[0][0],H-pts[0][1])
 for x,y in pts[1:]:a.lineTo(x,H-y)
 a.close();fill(col)
 if border:c.setStrokeColor(HexColor(border));c.setLineWidth(line)
 c.drawPath(a,stroke=int(bool(border)),fill=1)
def diamond(x,y,r,col,border=None):polygon([(x-r,y),(x,y-r),(x+r,y),(x,y+r)],col,border,1)
def text(x,y,t,fs=26,col=warm,font='Book',align='left',space=0):
 w=fm.stringWidth(t,font,fs)+space*max(0,len(t)-1)
 if align=='center':x-=w/2
 elif align=='right':x-=w
 a=c.beginText(x,H-y);a.setFont(font,fs);a.setFillColor(HexColor(col));a.setCharSpace(space);a.textOut(t);a.setCharSpace(0);c.drawText(a);return w
def image(path,x,y,w,h,cover=False):
 c.drawImage(str(path),x,H-y-h,w,h,mask='auto',preserveAspectRatio=not cover,anchor='c')
def icon(x,y,col,kind):
 if kind=='lost':
  diamond(x,y,7,ink,col);rule(x-6,y+6,x+6,y-6,col,2)
 elif kind=='new':
  diamond(x,y,8,col);diamond(x,y,4,ink);diamond(x,y,2,col)
 else:diamond(x,y,5.5,col)
def begin(file):
 global c
 c=canvas.Canvas(file,pagesize=(W,H),pageCompression=1)
 c.setCreator('Magnusoft')
 c.setTitle('STILLWORLD  •  Atlas & field guide');c.setAuthor('Magnusoft');c.setSubject('World maps, visible encounters and dungeon art')
def start(t,section,n,sub):
 rect(0,0,W,H,ink);text(43,52,'STILLWORLD',27,warm,'Book',space=5)
 text(45,79,'M A G N U S O F T',15,gold,'Bold',space=.5)
 text(W/2,68,t,48,warm,'Book','center')
 text(W-44,51,section.upper(),18,gold,'Bold','right',2.4)
 text(W-44,78,sub,19,dim,'Sans','right')
 c.bookmarkPage('page'+str(n));c.addOutlineEntry(t,'page'+str(n))
 for x0,x1 in [(42,802),(864,1624)]:rule(x0,100,x1,100)
 diamond(833,100,7,gold);diamond(817,100,2.8,gold);diamond(849,100,2.8,gold)
def foot(n,s):
 rule(42,1111,1624,1111);text(44,1159,s,22,dim,'Italic')
 text(W-44,1158,'WORLD DESIGN    /    '+str(n).zfill(2),17,gold,'Bold','right',2)
def plate(e):
 start(['The Living World','World of Destruction'][e],'Overworld   /   0'+str(1+e),e+1,['Before the loss','After the loss'][e])
 c.saveState();c.translate(40, H-116-992)
 c.drawImage(['Living-world.png','Broken-world.png'][e],0,0,1586,992);c.restoreState()
 boxes=[]
 for i,row in enumerate(D):
  name=row[0];point=row[1+e]
  if not point:continue
  kind='open' if not e else row[5];col={'open':gold,'new':cool,'lost':red}[kind]
  x=point[0]+40;y=point[1]+116
  fs=21;tw=fm.stringWidth(name,'Title',fs);w=tw+49;l=x-w/2
  for (a,b,r,q,k) in boxes:
   if l<r and l+w>a and y+18>b and y-18<q:print("OVERLAP",name,k)
  boxes.append((l,y-18,l+w,y+18,name))
  assert l>=40 and l+w<1626,(name,l,l+w)
  def label(d):return [(l+6,y-17+d),(l+w-6,y-17+d),(l+w,y-11+d),(l+w,y+11+d),(l+w-6,y+17+d),(l+6,y+17+d),(l,y+11+d),(l,y-11+d)]
  c.saveState();c.setFillAlpha(.65);polygon(label(3),'#060712');c.setFillAlpha(.93)
  polygon(label(0),ink,col,1.45);c.restoreState()
  icon(l+17,y,col,kind);text(l+32,y+7,name,fs,warm if kind=='open' else col,'Title')
 for x in [40,1626]:rule(x,116,x,1108,gold,1.5)
 for y in [116,1108]:rule(40,y,1626,y,gold,1.5)
 for x in [40,1626]:
  for y in [116,1108]:diamond(x,y,7,gold);diamond(x,y,4,ink)
 if e:
  for (x,label,col,kind) in [(54,'Standing',gold,'open'),(254,'Lost or severed',red,'lost'),(518,'Newly exposed',cool,'new')]:
   icon(x,1149,col,kind);text(x+19,1156,label,21,warm,'Sans')
  text(W-43,1156,'Pip can see the old mail train from the broken bridge.',22,dim,'Italic','right')
 else:
  text(46,1156,'The westbound mail leaves Orison at noon and reaches Redpost before the sixth chime.',22,dim,'Italic')
  text(W-43,1156,'SABLE’S SURVEY     /     NORTH UP',17,gold,'Bold','right',2)
 c.showPage()
if __name__=='__main__':
 begin('plates.pdf');plate(0);plate(1);c.save()
