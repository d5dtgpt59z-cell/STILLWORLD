from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
out=Path(__file__).resolve().parent
html=Path('index.html').read_text().split('<script src="game.js"')[0].replace('<head>', '<head><base href="../../../outputs/STILLWORLD-First-Light/">')+'</body></html>'
preview=out/'preview.html'
preview.write_text(html)
setup="""async ()=>{
document.getElementById('loading').remove();
const c=document.getElementById('view').getContext('2d'),im={};
const ids=['bell0','bell1','bell2','bell3','slag','warden','ray','inspector','whistleField','bridgeField','mineField','vennField','sableField','pipField','rootVault','tideWorks','organHall','wreck','indexHall','engineRoom','lacewingField','rayField','inspectorField','flyway'];
await Promise.all(ids.map(async k=>{const pic=im[k]=new Image; pic.src=ArtFiles[k];await pic.decode()}));
window.measure=()=>{
const a=document.createElement('canvas');a.width=840;a.height=652;const g=a.getContext('2d',{willReadFrequently:true});g.translate(420,600);
const out={};
for(const [id,width] of Object.entries({keeper:266,slag:378,warden:426,ray:552,choir:480,breaker:544,inspector:486,regent:516})){
 const draw=FieldBoss(im,id);
 for(const alert of [false,true]){
   const box=[999,999,-999,-999];
   for(let t=0;t<4;t+=.17){
    g.clearRect(-420,-600,840,652);draw(g,t,alert,width);
    const data=g.getImageData(0,0,840,652).data;
    for(let i=3;i<data.length;i+=4){
      if(data[i]<90)continue;
      const x=(i>>2)%840-420,y=Math.floor(i/4/840)-600;
      box[0]=Math.min(x,box[0]);box[1]=Math.min(y,box[1]);box[2]=Math.max(x,box[2]);box[3]=Math.max(y,box[3]);
    }
   }
   out[id+(alert?' alerted':' idle')]=box
 }
}
return out
};
window.show=([index,mode,zoom])=>{
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,960,540);
 const direct=mode==='direct',hot=mode==='alert'||direct,off=mode==='bypass',t=1.4;
 if(index<2){
    const field=FieldScene(c,im,BellPaint(c),index?'mine':'bridge',false,zoom);
    const walk=(key,dist)=>{for(let d=0;d<dist;d+=2)field.update(Math.min(2,dist-d)/106,new Set(['Key'+key]),true,zoom)};
    if(hot){if(index)walk('D',142);walk('W',index?48:132)}
    if(off){walk('A',index?120:65);walk('W',index?238:275)}
    field.update(.5,new Set,true,zoom);
    field.draw(t,true);
    return field.state()
 }
 const [rooms,room,label,skip]=[
   [GrovePlaces,'vault','Lamp Warden','Light both lamps'],
   [SoundRooms,'works3','Glass Ray and Latchwing','Open both drains'],
   [AbbeyRooms,'choir','Choir Warden and Latchwing','Bellows then chain'],
   [CrossingRooms[5],'wreck','Breakwater','Blue vent then red'],
   [CrossingRooms[6],'hall','Toll Clerk','Lower both seals'],
   [CrossingRooms[7],'engine','Crown Warden','West then east'],
   [CrossingRooms[7],'bridge','Toll Clerk and Latchwing','Walk past']][index-2];
 const plan=rooms[room],k=plan.scale||1,[slot,bx,by,range]=plan.mobs?.at(-1)||['warden',835,561,152];
 const mob={slot,kind:slot,x:bx,y:by,range,label,...(index===2?{}:{enemies:BellBattle.rules.rooms[slot],alert:label+'    ·    B   Study     E   Fight     '+skip})};
 const [x,y]=direct?[bx,by]:hot?[bx,by+range-21]:off?[bx-377,by-109]:plan.spawn;
 const hero={x,y,hero:0,dir:off?'W':'N',stride:0,distance:0,speed:0,run:false,idle:1,walking:false};
 const party=[hero,{...hero,x:x-56*k,y:y+(y>795?-23:30),hero:1},{...hero,x:x+56*k,y:y+(y>795?-23:30),hero:2}];
 if(direct){
  if(index===2)party[0].y+=110;
  party[1].x=x;party[1].y=party[0].y+62*k;party[2].x=x;party[2].y=party[0].y+124*k
 }
 const api={c,im,zoom,reduced:false};
 const scene=GroveScene(api,{},{},index===2?null:{rooms,intro:()=>false,light:()=>{},people:()=>{},overlay:()=>{}});
 const targets=plan.stops.map(([id,x,y,range,ax,ay,label])=>({id,x,y,range,ax,ay,label}));
 scene.render({room,hero,party,near:hot?mob:null,targets,monsters:[mob],objective:targets[0].id,hidden:false,time:t,age:hot||off?5:t});
 return label
};
}"""
with sync_playwright() as tool:
    browser=tool.chromium.launch()
    page=browser.new_page(viewport={'width':960,'height':540})
    page.on('pageerror',lambda exc:print(f'Page error: {exc}'))
    if 'measure' in sys.argv:
        from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
        from threading import Thread
        class Web(SimpleHTTPRequestHandler):
            def log_message(self,*args):pass
        host=ThreadingHTTPServer(('127.0.0.1',0),Web)
        Thread(target=host.serve_forever,daemon=True).start()
        page.route('**/preview.html',lambda r:r.fulfill(body=html.replace('../../../outputs/STILLWORLD-First-Light/','/'),content_type='text/html'))
        page.goto(f'http://127.0.0.1:{host.server_port}/preview.html')
    else:
        page.goto(preview.as_uri())
    page.evaluate(setup)
    if 'measure' in sys.argv:
        print(page.evaluate('measure()'))
        browser.close()
        host.shutdown()
        exit()
    for z in ([1,2,0] if 'all' in sys.argv else [1]):
        for mode in ['spawn','alert','bypass','direct']:
            for n,stem in enumerate(['keeper','slag','warden','ray','choir','breaker','clerk','regent','escort']):
                if mode=='direct' and n<2:continue
                log=page.evaluate('spec=>show(spec)',[n,mode,z])
                if n<2 and z==1: print(log)
                page.screenshot(path=out/(f'{stem}-{mode}-{z}.png'))
    browser.close()
