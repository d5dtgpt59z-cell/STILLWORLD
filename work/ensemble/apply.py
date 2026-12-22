from pathlib import Path
import re,base64
w=Path(__file__).resolve().parent
d=w.parents[1]/'outputs/STILLWORLD-First-Light'
def orig(f):return (w/'backup/source'/f).read_text()
def patch(f,*pairs):
 s=orig(f)
 for a,b in pairs:
  assert s.count(a)==1,(f,a)
  s=s.replace(a,b)
 (d/f).write_text(s)
new=''.join('"ensemble_'+p.stem.split('-')[0]+'":"'+base64.b64encode(p.read_bytes()).decode()+'",' for p in sorted(w.glob('*-cast.webp')))
patch('home-art.js',('const files={','const files={'+new))
(d/'ensemble.js').write_text((w/'ensemble.js').read_text())
patch('index.html',('<script src="living.js">','<script src="ensemble.js"></script>\n<script src="living.js">'))
patch('game.js',('function draw(){\n const hideSkip','function draw(){\n TownCast.update(clock,media.matches,!!dialogue||!!overlay);\n const hideSkip'))
patch('grove/scene.js',('const {art,name}=rooms[room]', 'TownCast.follow(hero);\n   const {art,name}=rooms[room]'),('c.drawImage(im.residents,64*(floor(t*4)%17),96*i,64,96,-35,-102,70,106)',"TownCast.draw(c,im,'residents',i,-35,-102,70,106,n.x,n.y)"),("c.drawImage(im[p.sheet||'residents'],64*(p.sheet?floor(t*8)%32:floor(t*4)%17),96*p.resident,64,96,-32,-90,64,96)","TownCast.draw(c,im,p.sheet||'residents',p.resident,-32,-90,64,96,p.x,p.y)"))
a=orig('grove/inside.js');patch('grove/inside.js',(a[a.index('    if(im.keepers)'):a.index('    c.drawImage(window.StillTiles')],"""    TownCast.draw(c,im,plan.staff||'keepers',row,left,top,w,h,x,y+110);
"""),('const {x,y,z}=IndoorView.camera(room,im,h','TownCast.follow(h);\n    const {x,y,z}=IndoorView.camera(room,im,h'))
patch('living.js',('return locals.map(f=>','TownCast.follow(hero);return locals.map(f=>'),('c.drawImage(im.residents,frame*64,row*96,64,96,-32,-90,64,96);',"""if(frame||dir==='N')c.drawImage(im.residents,frame*64,row*96,64,96,-32,-90,64,96);
    else TownCast.draw(c,im,'residents',row,-32,-90,64,96,x,y);"""))
for f,draw in {'voyage/views':['0,409,246,55,83'],'neighborhoods/streets':['3*person,-32,-90,64,96,px*2,py*2'],'neighborhoods/terraces':['row,-32,-90,64,96,X*2,Y*2'],'neighborhoods/harbor':['0,1095,728,64,96'],'neighborhoods/interiors':['row,nx-32,ny-90,64,96,nx,ny'],'neighborhoods/view':['0,-32,-80,64,96,q.ax,q.ay','0,point.x-102,point.y-99,64,96']}.items():
 f+='.js';s=orig(f);pairs=list(zip(re.findall(r'c.drawImage\(im.residents,.*?64,96\)|c.drawImage\(im.residents,.*?55,83\)',s),draw))
 assert len(pairs)==len(draw),(f,pairs)
 mods=[(a,"TownCast.draw(c,im,'residents',"+b+")") for a,b in pairs]
 if f=='neighborhoods/view.js':mods.append(('plan.animate?.(c,t','TownCast.follow(h);plan.animate?.(c,t'))
 patch(f,*mods)
