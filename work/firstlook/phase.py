from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys
sys.path.insert(0,'tests')
from guide import PRACTICE_CLOCK
with sync_playwright() as w:
 b=w.chromium.launch(args=['--disable-audio-output'])
 p=b.new_page(viewport={'width':960,'height':540})
 p.add_init_script(PRACTICE_CLOCK.replace('stamp+=50','stamp+=1000/60'))
 p.goto(Path('../../work/guide/practice-new.html').resolve().as_uri())
 p.wait_for_function('!!window.practiceState',polling=50)
 p.evaluate('''()=>{
   for(let i=0;i<900;i++){
     const s=practiceState();
     if(s.phase===2&&s.state==='command')return;
     if(s.state==='command'){
       const code=s.disabled[1]?'Digit1':'Digit2';
       for(const t of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(t,{code,cancelable:true}))
     }
     stepGuide(4)
   }
   throw Error('Phase II missing');
 }''')
 p.keyboard.press('b')
 data=p.evaluate("""()=>{
 const out={},org=CanvasRenderingContext2D.prototype.drawImage;
 CanvasRenderingContext2D.prototype.drawImage=function(pic,...args){
   const g=practiceState().guide;
   if(this.canvas.id==='view'&&pic instanceof HTMLCanvasElement&&g&&args.length===4&&pic.width===560){
      const [x,y,w,h]=args,W=pic.width,H=pic.height;
      const raw=pic.getContext('2d').getImageData(0,0,W,H).data;
      let L=W,T=H,R=0,B=0;
      for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(raw[(j*W+i)*4+3]>12){
        if(L>i)L=i;if(R<i)R=i;if(T>j)T=j;if(B<j)B=j
      }
      let r=out[g.move] ||= {bounds:[W,H,W,H],inner:[W,H,W,H],at:[],ticks:0};
      r.ticks++;
      const edges=[x+L*w/W-43,y+T*h/H-76,445-x-(R+1)*w/W,382-y-(B+1)*h/H];
      const inner=[L,T,W-R-1,H-B-1];
      for(let j=0;j<4;j++){
         if(r.bounds[j]>edges[j]){r.bounds[j]=edges[j];r.at[j]=g.age}
         if(r.inner[j]>inner[j])r.inner[j]=inner[j]
      }
   }
   return org.call(this,pic,...args)
 };
 const tap=c=>{for(let t of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(t,{code:'Key'+c,cancelable:true}))}
 for(let i=0;i<1;i++){
   let first=practiceState().guide.move;
   do{
     stepGuide(151);tap('S')
   }while(practiceState().guide.move!==first)
   tap('D')
 }
 return out
}""")
 print('Moves:',len(data))
 for k,r in data.items():print(k,'L T R B',list(map(round,r['bounds'])),'internal',r['inner'],'at',list(round(a,2) for a in r['at']),'frames',r['ticks'])
 b.close()
