from pathlib import Path
fp=Path('outputs/STILLWORLD-The-Tide-Room/production/pack-actors.cjs')
s=fp.read_text().replace("const layers=new WeakMap()","")
s=s.replace("cape:[stand,step,sprint].map((s,k)=>slice(s,(x,y)=>y>=34&&x<(y<45?50:y<49?47:y<53?43:[42,36,34][k])))","""cape:[stand,step,sprint].map((s,k)=>slice(s,(x,y)=>{
   if(y<34)return false
   if(y<53)return x<(y<45?50:y<49?47:43)
   if(k===0)return x<41
   if(k===1)return x<=(y<65?36:y<72?34:31)&&y<=79
   return x<=(y<64?34:35-(y-64)*1.23)&&y<=75
  }))""")
s=s.replace("paint(im,k.cape[cape],shoulder,dy,wind,43,43)","paint(im,k.cape[cape],shoulder,dy,wind,43,43)")
s=s.replace("const armX=north?35:35","const armX=35")
s=s.replace("const far=slice(stand,rect(40,62,49,90))","const far=slice(stand,rect(40,63,49,90))")
s=s.replace("return {north,core,drape,far,near,stand,","""return {north,core,drape,far,near,stand,
  hips:slice(stand,rect(40,61,58,71)),""")
a=s.index(" const feet=p.feet.map")
b=s.index(" if(k.north)paint",a)
s=s[:a]+""" const feet=p.feet.map(([x,y])=>[walk?round(sign*x*.32)+round(y*.55):0,walk?x*sign:0])
 paint(im,k.drape,dx,dy,p.wind,48,52)
 paint(im,k.hips,0,dy)
 for(const i of [0,1]){
  const [rise,project]=feet[i],left=i===0
  const lift=walk&&project>6
  const x=left?44:53
  const leg=lift?k.near:k.far
  paint(im,leg,x-(lift?50:44),rise,0,0,0,project<0?.84:1)
 }
 paint(im,k.core,dx,dy)
 for(const i of [0,1]){
  const [rise,project]=feet[i]
  const shift=clamp(round(project*(p.run?.34:.25))-(p.run?3:1),-8,2)
  const x=(i?57:35)+dx
  if(i===0&&gesture){
   paint(im,k.cuff,x-35,dy)
   paint(im,k.cuff,x-35+round(gesture*1.5),dy-3,-gesture*29,38,60)
   paint(im,k.fist,x-35+gesture*4,dy-gesture*4-1)
  }else{
   paint(im,k.cuff,x-35,dy)
   paint(im,k.hand,x-35,dy+shift,0,0,0,project>5?.86:1)
  }
 }
 // Shoulders cover the elbow as the gloved hand swings up.
 paint(im,slice(k.stand,(x,y)=>y<51&&(x<43||x>55)),dx,dy)
""" +s[b:]
s=s.replace("if(p.nod)paint(im,slice(k.stand,rect(0,0,96,36)),dx,dy+p.nod)","if(p.nod)paint(im,slice(k.stand,rect(0,0,96,36)),dx,dy+p.nod)")
fp.write_text(s)
