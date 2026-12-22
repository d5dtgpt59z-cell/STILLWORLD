from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,base64
game=Path('../../../outputs/STILLWORLD-First-Light').resolve()
with sync_playwright() as pw:
 for role in sys.argv[1:]:
  b=getattr(pw,role).launch();pg=b.new_page(viewport={'width':1024,'height':768})
  for script in ['puppet','road-poses']:pg.add_script_tag(path=str(game/'combat'/f'{script}.js'))
  pg.evaluate('a=>window.ArtFiles=a',{key:'data:image/png;base64,'+base64.b64encode((game/'assets'/f'{key}.png').read_bytes()).decode('ascii') for key in ['ray','coffin','parasol']})
  print(role,pg.evaluate("""async ()=>{
    const out={};
    const mix=(a,b,u)=>a+(b-a)*u,clamp=u=>Math.max(0,Math.min(1,u)),step=(q,a,b)=>clamp((q-a)/(b-a)),ramp=(q,a,b)=>{const u=step(q,a,b);return u*u*(3-2*u)},hold=(q,a,b,d,e)=>ramp(q,a,b)-ramp(q,d,e);
    for(const id of ['parasol','coffin','ray']){
     const im=new Image;im.src=ArtFiles[id];await im.decode();
     const frames=Array.from({length:4},(_,i)=>{
       const pic=document.createElement('canvas');pic.width=pic.height=320;
       pic.getContext('2d').drawImage(im,i%2*320,i>>1?320:0,320,320,0,0,320,320);
       return pic
     });
     const rig=RoadPoses({frames,id,mix,ramp,step,hold,clamp,...EnemyParts(frames)});
     const layer=document.createElement('canvas');layer.width=layer.height=384;
     const c=layer.getContext('2d',{willReadFrequently:true});c.imageSmoothingEnabled=false;
     let count=0,minArea=999999,minX=384,maxX=0,minY=384,maxY=0,edges=0;const eyeErr=[];
     for(let i=0;i<72;i++){
       const tag=i<17?'idle':i<50?'attack':i<63?'recoil':'fall';
       const q=(i-17)/30-.6; const move=tag==='attack'?({parasol:'curtain',coffin:'march',ray:'refract'})[id]:'';
       const t=i*.081,hurt=tag==='recoil'?(i-50)/30:-1,fall=tag==='fall'?(i-63)/30:-1;
       c.clearRect(0,0,384,384);c.save();c.translate(32,32);
       const [x,y]=rig(c,{t,q,move,hurt,fall}).eye;
       c.restore();const d=c.getImageData(0,0,384,384).data;
       if(!d[((y+32)*384+x+32)*4+3])eyeErr.push(i);
       let area=0;
       for(let k=3;k<d.length;k+=4){
         if(d[k]<32)continue;area++;
         const X=(k>>2)%384,Y=((k>>2)/384)|0;
         if(X<minX)minX=X;if(X>maxX)maxX=X;if(Y<minY)minY=Y;if(Y>maxY)maxY=Y;
         if(!X||X===383||!Y||Y===383)edges++
       }
       count++;
       minArea=Math.min(minArea,area)
     }
     out[id]={count,minArea,minX,maxX,minY,maxY,edges,eyeErr}
    }
    return out
  }"""),flush=True)
  b.close()
