import maps as m
from maps import start,foot,rect,text,rule,image,diamond,icon,W,H,D,ink,warm,gold,cool,dim,red
from pathlib import Path
from reportlab.pdfbase import pdfmetrics as fm
import json,sys
def data(path):return json.loads(Path(path+'.json').read_text())
post=data('post');rooms=data('rooms');names=data('bestiary')
def para(x,y,msg,maxw,fs=24,leading=33,col=dim,font='Sans',limit=0,mid=False):
 lines=[];line=''
 for part in msg.split():
  tmp=line+' '+part if line else part
  if fm.stringWidth(tmp,font,fs)>maxw:
   lines.append(line);line=part
  else:line=tmp
 if line:lines.append(line)
 if mid:y-=((len(lines)-1)*leading)/2
 for i,line in enumerate(lines):text(x,y+i*leading,line,fs,col,font)
 if limit and len(lines)>limit:print('LONG',len(lines),'lines at',x,y,msg)
 return len(lines)
def label(x,y,s,colour=gold):text(x,y,s.upper(),18,colour,'Bold',space=2.3)
def gazette(n,idxs,title,where):
 start(title,'Places   /   0'+str(n-2),n,where)
 for x,txt in [(50,'Location'),(345,'Before'),(994,'After')]:label(x,151,txt,gold if x!=994 else cool)
 base=174;dy=920/len(idxs)
 for order,i in enumerate(idxs):
  name,_,__,left,right,kind=D[i];y=base+order*dy
  if order%2==0:rect(42,y,1582,dy,'#151b2c')
  rule(42,y,1624,y,'#384055')
  col={'new':cool,'lost':red,'open':gold}[kind]
  icon(64,y+dy/2,col,kind)
  w=text(87,y+dy/2+8,name,23,warm,'Book')
  if w>248:print('NAME LONG',name,w)
  for x,txt in [(345,left),(994,right)]:
   para(x,y+dy/2+7,txt,607,21,24,dim,'Sans',3,True)
 foot(n,'Working names for Sable’s charts. Gold marks a standing site, coral a loss, and blue a discovery.')
 m.c.showPage()
def letters():
 start('Seven undelivered letters','Story route',5,'After the loss')
 para(46,151,'The party breaks the Archive’s regulator. For one evening the missing towns come home. Halfway through the celebration, every clock stops. At Redpost a courier picks up the mail.',1560,28,36,warm,'Italic',2)
 for i,(role,town,line) in enumerate(post):
  x=43+(i//4)*805;y=229+(i%4)*196
  rule(x,y,x+771,y,'#535161')
  image('portraits/'+role+'.png',x,y+15,160,160)
  rule(x,y+175,x+160,y+175,gold)
  text(x+182,y+45,f'{i+1:02d}',18,gold,'Bold')
  text(x+222,y+47,role.capitalize(),31,warm,'Book')
  text(x+756,y+46,town.upper(),17,gold,'Bold','right',1.4)
  para(x+183,y+83,line,563,22,28,dim,'Sans',4)
 rule(45,1013,1621,1013,'#535161')
 para(46,1049,'The wheel points to the Spindle. The party takes the train west, the relief ferry to Rillport and the post boat to the vault. When the heart stops, the towns return. At sunrise, Venn opens the windows. The clock ticks.',1555,22,28,warm,'Book',2)
 foot(5,'The final delivery is to Mill Lane, Larkwell. This time there is a door.')
 m.c.showPage()
def approach():
 start('Before the first blow','Field encounters',6,'The Copper Lift   ·   Cinderwick')
 panels=[
  (44,140,'field','First sight','Venn spots a badger and a brass bat from the stairs.',gold),
  (860,140,'alert','Warning','The bat whistles. The badger turns. Venn can still retreat.',gold),
  (44,638,'bypass','Slip past','The crystals hide Venn as he heads for the lift.',cool),
  (860,638,'battle','Make contact','Touch either creature to face both in battle.',red)]
 for x,y,key,a,b,col in panels:
  label(x,y,a,col)
  w=text(x+190,y,b,21,warm,'Book')
  if w>570:print('PANEL LONG',key,w)
  h=338 if key=='battle' else 428
  image('staged/mine-'+key+'.png',x,y+21,760,h,True)
  for yy in [y+21,y+21+h]:rule(x,yy,x+760,yy,'#b09165',1.2)
 text(860,1040,'Slagback and Tinwhistle',27,warm,'Book')
 text(1620,1040,'ACTIVE TIME BATTLE',17,gold,'Bold','right',2)
 text(860,1078,'Silence the bat before its whistle speeds up Slagback’s charge.',23,dim,'Sans')
 foot(6,'Every enemy is visible before battle. Only contact starts a fight. There are no random encounters.')
 m.c.showPage()
def encounter(i,d):
 n=i+7;k=d['key']
 start(d['name'],'Encounter    /    0'+str(i+1),n,d['location']+'   ·   '+d['era']+' the loss')
 x=1010;width=595
 image('staged/'+k+'-field.png',42,126,936,527,True)
 image('staged/'+k+'-battle.png',42,677,936,416,True)
 for y in (126,653,677,1093):rule(42,y,978,y,'#b09165',1.2)
 label(x,154,'On the approach',cool)
 para(x,213,d['beat'],width,32,42,warm,'Book',3)
 label(x,362,'Warning')
 para(x,402,d['trigger'],width,25,32,dim,'Sans',3)
 label(x,516,'Way around')
 para(x,556,d['bypass'],width,25,32,dim,'Sans',3)
 rule(x,665,1624,665,'#806745')
 label(x,707,'On contact',red)
 for j,key in enumerate(d['pair']):
  y=767+j*162
  name,move,_,attack=names[key]
  text(x,y,name,29,warm,'Book')
  text(1612,y-2,move,21,gold,'Italic','right')
  para(x,y+39,attack,width,24,30,dim,'Sans',4)
 if i==0:
  text(x,932,'Opening relay',29,warm,'Book')
  para(x,973,'Venn braces. Sable marks the exposed bell. Pip returns the blow to Venn for a 243-point counter.',width,24,30,dim,'Sans',4)
 foot(n,'Visible encounters only. A patrol can notice the party from a distance. Contact starts the battle.')
 m.c.showPage()
def bestiary(p,keys,title):
 start(title,'Bestiary    /    0'+str(p-11),p,'Field poses and battle poses')
 label(70,159,'In the field',cool);label(656,159,'In battle',gold)
 for a,xx,xlabel in [('field',60,['Idle','Patrol','Alert']),('battle',650,['Ready','Windup','Action','Hurt'])]:
  for k,s in enumerate(xlabel):text(xx+(k+.5)*(180 if a=='field' else 237),204,s,21,dim,'Sans','center')
 for row,k in enumerate(keys):
  y=224+row*291
  rule(43,y,1623,y,'#756a56')
  name,move,copy,_=names[k]
  text(63,y+44,name,30,warm,'Book')
  para(375,y+41,copy,1212,21,25,dim,'Sans',2)
  for a,xx,frames in [('field',60,['idle','patrol','alert']),('battle',650,['idle','windup','action','hurt'])]:
   step=180 if a=='field' else 237;size=138 if a=='field' else 205
   for b,frm in enumerate(frames):
    xx1=xx+(b+.5)*step
    image('../beasts/export/'+k+'/'+a+'/'+frm+'.png',xx1-size/2,y+258-size+(16 if a=='field' and k in ['whistle','ray','lacewing'] else 0),size,size)
  rule(630,y+75,630,y+267,'#3d4153')
 foot(p,'Field cells are 128 × 128 px. Battle cells are 320 × 320 px. Compare silhouettes here, and see relative scale on pages 7–11.')
 m.c.showPage()
if __name__=='__main__':
 m.begin(sys.argv[1] if len(sys.argv)>1 else 'STILLWORLD-World-Atlas.pdf')
 m.plate(0);m.plate(1)
 gazette(3,[0,1,2,3,4,5,6,7,16,18],'The western post road','Larkwell to the crossing')
 gazette(4,[8,19,9,10,11,12,13,15,17,14,20],'The eastern reaches','Orison, the heights and the Spindle')
 letters()
 approach()
 for i,d in enumerate(rooms):encounter(i,d)
 bestiary(12,['keeper','slag','whistle'],'Stone and steam')
 bestiary(13,['parasol','coffin','ray'],'Grove and tide')
 bestiary(14,['conductor','warden','lacewing'],'Keepers of the Archive')
 m.c.save()
