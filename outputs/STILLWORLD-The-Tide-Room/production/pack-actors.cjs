// STILLWORLD • Tide Room. Repack with Node and sharp. The original field sheets
// in cels/ come from the STILLWORLD-Character-Assets.zip character library.
// All animation is assembled here in native texels. Runtime draws one whole cel.
const sharp = require('sharp')
const path = require('node:path')
const fs = require('node:fs')
const out = path.join(__dirname,'..','assets')
const W=96, rad=Math.PI/180
const dirs=['S','W','N','E']
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
const round=Math.round
const blank=()=>Buffer.alloc(W*W*4)
const idx=(x,y)=>(x+y*W)*4
const rect=(l,t,r,b)=>(x,y)=>x>=l&&y>=t&&x<r&&y<b
const inverted=(im)=>{
 const a=blank()
 for(let y=0;y<W;y++)for(let x=0;x<W;x++)im.copy(a,idx(95-x,y),idx(x,y),idx(x,y)+4)
 return a
}

function slice(im,mask,dim=1) {
 const out=blank()
 for(let y=0;y<W;y++)for(let x=0;x<W;x++){
  let i=idx(x,y)
  if(im[i+3] < 69 || !mask(x,y))continue
  for(let c=0;c<3;c++)out[i+c]=im[i+c]*dim
  out[i+3]=255
 }
 return out
}
function paint(to,im,x=0,y=0,angle=0,px=0,py=0,dim=1){
 const co=Math.cos(angle*rad),si=Math.sin(angle*rad)
 // Inverse sampling of each rigid costume piece avoids holes, including
 // at the edges of the boots. No resampling of the finished silhouette.
 for(let v=0;v<W;v++)for(let u=0;u<W;u++){
  const a=round((u-x-px)*co+(v-y-py)*si+px)
  const b=round((v-y-py)*co-(u-x-px)*si+py)
  if(a<0||a>=W||b<0||b>=W)continue
  const i=idx(a,b),j=idx(u,v)
  if(!im[i+3])continue
  for(let c=0;c<3;c++)to[j+c]=im[i+c]*dim
  to[j+3]=255
 }
}
function patch(im,x,y,col){
 const k=idx(x,y)
 im[k]=col>>>16;im[k+1]=(col>>8)&255;im[k+2]=col&255;im[k+3]=255
}
function eyelids(im,who,d){
 if(d==='N')return
 const pair=who==='venn'?(d==='S'?[[45,29],[51,29]]:[[56,28]]):
        d==='S'?[[44,31],[51,31]]:[[53,31]]
 for(const [x,y] of pair){
   for(let i=-1;i<=1;i++){
    patch(im,x+i,y,0xba684c); patch(im,x+i,y+1,0x361b2e)
   }
   patch(im,x+2,y,0x4a2634)
 }
}
function idle(who,d,art,key){
 const neutral=art[0],venn=who==='venn',side=d==='E',north=d==='N'
 let im=blank(),model=Buffer.from(neutral)
 const [breath,wind,nod,gesture,blink]=key
 if(blink)eyelids(model,who,d)
 const hairline=venn?(side?34:36):39
 const split=venn?58:60
 const hem=side?(venn?41:43):40
 // Separate fixed soles, belt, shoulders, head and trailing edge. Upper
 // rows overlap at costume seams so a breath cannot reveal background.
 const tail=(x,y)=>y>=split&&(x<hem-1||(!side&&x>57))
 paint(im,slice(neutral,(x,y)=>y>=split-3&&!tail(x,y)))
 paint(im,slice(neutral,(x,y)=>tail(x,y)||y>=split-4&&y<split&&x<hem),0,breath,wind*(side?2.8:4.7),side?hem:48,split)
 const map=venn||north?()=>false:side?rect(54,42,64,56):rect(50,42,62,54)
 const upper=slice(model,(x,y)=>y>=hairline-2&&y<split+1)
 if(gesture&&!venn&&!north){
  // Sable raises the folded map to check a mark.
  for(let y=42;y<56;y++)for(let x=48;x<64;x++)if(map(x,y)&&upper[idx(x,y)+3]){
   if(side&&x>=58)upper[idx(x,y)+3]=0
   else patch(upper,x,y,0x432231)
  }
 }
 paint(im,upper,0,breath)
 if(gesture&&!venn&&!north)
  paint(im,slice(model,map),side?gesture:0,breath-gesture*2,-gesture*4,55,54)
 const head=slice(model,(x,y)=>y<hairline)
 paint(im,head,0,breath+nod,side?nod*3:0,49,hairline)
 return im
}

// Side view. Body, loose ends, boots, leather cuffs and fists are sampled
// from Venn's model sheet. Pose keys specify independent hip and toe paths.
function sideKit([stand,step,sprint]){
 let torso=slice(stand,rect(41,33,63,63))
 for(let y=49;y<63;y++)for(let x=42;x<52;x++){
  const i=idx(x,y),j=idx(51+(x%4),y)
  if(y>52)for(let c=0;c<3;c++)torso[i+c]=stand[j+c]*.68
 }
 let thigh=slice(stand,rect(41,60,52,74))
 for(let y=60;y<68;y++)for(let x=41;x<=51;x++){
  let i=idx(x,y), j=idx(x,68+(y-60)%3)
  for(let c=0;c<3;c++)thigh[i+c]=stand[j+c]
 }
 return {
  thigh,torso,
  calf:slice(stand,rect(41,73,50,85)),
  shoe:slice(stand,rect(40,83,52,90)),
  hair:slice(stand,rect(0,0,96,35)),
  arm:slice(stand,rect(43,48,51,57)),
  wrist:slice(stand,rect(43,54,51,63)),
  glove:slice(stand,rect(44,62,51,68)),
  scarf:slice(stand,(x,y)=>y>=33&&y<=49&&x<=Math.min(58,59-1.38*(y-40))),
  cape:[stand,step,sprint].map((s,k)=>slice(s,(x,y)=>{
   if(y<35)return false
   if(y<53)return x<(y<45?50:y<49?47:43)
   if(k===0)return x<41
   if(k===1)return x<=(y<65?36:y<72?34:31)&&y<=79
   return x<=(y<64?34:35-(y-64)*1.23)&&y<=75
  }))
 }
}
function joint(im,part,x1,y1,x2,y2,px,py,dim=1){
 let angle=Math.atan2(x1-x2,y2-y1)/rad
 paint(im,part,x1-px,y1-py,angle,px,py,dim)
}
function leg(im,k,hx,hy,px,py,footAngle,dim){
 const dx=px-hx,dy=py-hy,dist=Math.hypot(dx,dy)
 const bend=Math.sqrt(Math.max(0,13.25**2-(dist/2)**2))
 const kneeX=round((hx+px)/2+dy/dist*bend),kneeY=round((hy+py)/2-dx/dist*bend)
 joint(im,k.thigh,hx,hy,kneeX,kneeY,46,60,dim)
 joint(im,k.calf,kneeX,kneeY,px,py,45,73,dim)
 paint(im,k.shoe,px-45,py-84,footAngle,45,84,dim)
}
function arm(im,k,hx,hy,upper,lower,dim){
 const ex=round(hx-7*Math.sin(upper*rad)),ey=round(hy+7*Math.cos(upper*rad))
 const wx=round(ex-8*Math.sin(lower*rad)),wy=round(ey+8*Math.cos(lower*rad))
 paint(im,k.arm,hx-47,hy-48,upper,47,48,dim)
 paint(im,k.wrist,ex-47,ey-54,lower,47,54,dim)
 paint(im,k.glove,wx-47,wy-62,lower,47,62,dim)
}
function poseSide(k,p){
 const {feet,up,lean,arms,cape,wind,nod}=p
 const im=blank()
 const neck=lean,dy=up
 const shoulder=round(lean*.55),pitch=lean*1.65
 const bodyX=48
 const drawLeg=(i)=>leg(im,k,bodyX,60+dy,bodyX+feet[i][0],84+feet[i][1],feet[i][2],i?1:.71)
 const drawArm=(i)=>arm(im,k,47+shoulder+(i?0:4),48+dy,...arms[i],i?1:.77)
 drawArm(0)
 drawLeg(0)
 drawLeg(1)
 paint(im,k.torso,0,dy,pitch,48,60)
 paint(im,k.cape[cape],shoulder,dy,wind,43,43)
 drawArm(1)
 paint(im,k.scarf,shoulder,dy,pitch,48,47)
 paint(im,k.hair,neck,dy+nod,nod*4,51,34)
 return im
}
// A step is the interval from one contact to the other. Foot x changes one
// world pixel per pixel of travel during stance. Toe-off precedes flight.
function track(keys,t){
 for(let i=1;i<keys.length;i++)if(keys[i][0]>=t){
  const a=keys[i-1],b=keys[i],f=(t-a[0])/(b[0]-a[0])
  return b.slice(1).map((v,j)=>round(a[j+1]+(v-a[j+1])*f))
 }
 return keys.at(-1).slice(1)
}
function gait(t,run){
 const f=t%1
 let stance,free,up,wind,lead,trail
 if(run){
  stance=track([[0,12,0,-5],[.12,8,0,0],[.5,-6,0,0],[.67,-12,-1,12],[.78,-16,-4,26],[1,-19,-9,49]],f)
  free=track([[0,-19,-9,49],[.2,-17,-12,58],[.42,-8,-12,42],[.62,5,-10,27],[.83,14,-6,-5],[1,12,0,-5]],f)
  ;[up,wind]=track([[0,0,1],[.2,2,5],[.41,0,6],[.7,-3,-2],[.87,-3,-4],[1,0,1]],f)
  lead=track([[0,74,3],[.25,53,-7],[.55,10,-43],[.84,-31,-81],[1,-42,-94]],f)
  trail=track([[0,-42,-94],[.25,-20,-76],[.55,26,-30],[.84,66,-5],[1,74,3]],f)
 }else{
  stance=[round(14-28*f),0,track([[0,-15],[.14,0],[.85,0],[1,13]],f)[0]]
  free=track([[0,-14,0,13],[.2,-12,-4,23],[.4,-5,-6,17],[.7,8,-5,-3],[.88,14,-3,-15],[1,14,0,-15]],f)
  ;[up,wind]=track([[0,1,2],[.19,1,4],[.53,-2,1],[.76,-1,-3],[1,1,2]],f)
  lead=track([[0,38,17],[.22,32,12],[.5,8,-15],[.8,-18,-41],[1,-23,-50]],f)
  trail=track([[0,-23,-50],[.22,-17,-43],[.5,8,-15],[.8,32,12],[1,38,17]],f)
 }
 return {feet:t<1?[free,stance]:[stance,free],arms:t<1?[trail,lead]:[lead,trail],up,wind,nod:0,cape:run?2:1,lean:run?6:2,run,cycle:t}
}

function verticalKit([stand,a,b],north){
 const armX=35
 const core=slice(stand,(x,y)=>y<53||y<62&&x>=42&&x<=55)
 const hips=slice(stand,rect(40,61,58,71))
 for(let y=61;y<68;y++)for(const x of [40,41,42,55,56,57]){
  const i=idx(x,y),j=idx(x,68)
  for(let c=0;c<3;c++)hips[i+c]=hips[j+c]
 }
 const drape=slice(stand,(x,y)=>y>=50&&(x<40||x>57))
 // Replace clenched fists under the cloak with dark lining.
 for(let y=52;y<68;y++)for(let x=35;x<63;x++){
  if((x<40||x>57)&&drape[idx(x,y)+3])patch(drape,x,y,0x370f26)
 }
 const far=slice(stand,rect(40,63,49,90))
 for(let y=63;y<68;y++)for(let x=40;x<=42;x++) {
  const i=idx(x,y),j=idx(x,68)
  for(let c=0;c<3;c++)far[i+c]=far[j+c]
 }
 const near=slice(a,(x,y)=>y>=62&&x>=46&&x<55)
 return {north,core,drape,far,near,stand,
  hips,
  hand:slice(stand,rect(armX,53,armX+7,67)),
  cuff:slice(stand,rect(armX,52,armX+7,61)),
  fist:slice(stand,rect(armX,61,armX+7,67)),
  mantle:north?slice(stand,(x,y)=>y>=43&&y<73&&x>=41&&x<60&&((y<61)||(y<72-(x-41)*.8||x>55))):null}
}
function poseVertical(k,p){
 const im=blank(),sign=k.north?-1:1
 const dx=p.cycle===undefined?0:round(Math.sin(p.cycle*Math.PI)*(p.run?2:1))
 const dy=p.up,gesture=p.gesture||0
 if(p.lift)arm(im,p.elbow,58,45+dy,...p.lift,.94)
 const walk=p.cycle!==undefined
 const feet=p.feet.map(([x,y])=>[walk?round(sign*x*.32)+round(y*.55):0,walk?x*sign:0])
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
  const [,project]=feet[i]
  const shift=clamp(round(project*(p.run?.34:.25))-(p.run?3:1),-8,2)
  const x=(i?57:35)+dx
  if(i===1&&p.lift)continue
  if(i===0&&gesture&&!k.north){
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
 if(k.north)paint(im,k.mantle,dx,dy,p.wind,48,52)
 if(p.nod)paint(im,slice(k.stand,rect(0,0,96,36)),dx,dy+p.nod)
 return im
}
const quiet=[
 // breath, hem angle, attention, gesture, blink
 [0,0,0,0,0], [-1,0,0,0,0], [-1,1,0,0,0], [0,1,0,0,0], [0,0,0,0,1],
 [0,0,1,1,0], [0,-1,2,2,0], [-1,-1,1,1,0], [0,-1,0,0,0], [0,0,1,0,0]
]
// A single connected silhouette is intentional for these two sprites. Run
// the same alpha, edge and baseline checks on every atlas rebuild.
function verify(im,id,standing){
 const cells=new Set()
 let bottom=0
 for(let y=0;y<W;y++)for(let x=0;x<W;x++){
  if(!im[idx(x,y)+3])continue
  if(!x||!y||x===95||y===95)throw Error(id+' touches the cell border')
  cells.add(x+W*y)
  bottom=y+1
 }
 if(cells.size<900)throw Error(id+' has missing artwork')
 if(standing&&bottom!==90)throw Error(id+' shifts its standing pivot')
 const first=cells.values().next().value,stack=[first]
 cells.delete(first)
 const offsets=[-W-1,-W,-W+1,-1,1,W-1,W,W+1]
 while(stack.length){
  const p=stack.pop()
  for(const d of offsets)if(cells.delete(p+d))stack.push(p+d)
 }
 if(cells.size)throw Error(id+' has disconnected artwork')
}
async function pack(who){
 const raw=await sharp(path.join(__dirname,'cels',who+'.png')).ensureAlpha().raw().toBuffer()
 const art=r=>[0,1,2].map(c=>{
  let im=blank()
  for(let j=0;j<W;j++){
   let a=((r*96+j)*288+c*96)*4
   raw.copy(im,j*384,a,a+384)
  }
  return slice(im,()=>true)
 })
 const venn=who==='venn'
 const cols=venn?16:10,rows=venn?5:1,width=cols*96,height=(rows*4+(venn?1:0))*96
 const pixels=Buffer.alloc(width*height*4)
 const info={image:who+'-field.png',width,height,cell:[96,96],pivot:[48,90],columns:cols,directions:dirs,rowsPerDirection:rows,clips:{
   idle:{frames:[0,1,2,3,0,8,0,4],ms:[760,490,340,360,610,370,300,100]},
   glance:{frames:[5,6,7,8],ms:[100,280,120,150]},talk:{frames:[0,9,1,0],ms:[220,155,180,370]}
 }}
 if(venn)Object.assign(info.clips,{
   use:{frames:[10,11,12,13,12,11,10],ms:[55,60,70,145,70,60,55]},
   settle:{frames:[14,15,0],ms:[60,90,80]},
   clasp:{directions:['S','W','E'],frames:[80,81,82,83,82,81,80],ms:[65,75,95,150,105,85,75],atlasRow:20,columnsPerDirection:4},
   bellPull:{directions:['N'],frames:[80,81,82,83,82,81,80],ms:[44,51,52,90,59,125,94],atlasRow:20,columnsPerDirection:4},
   walk:{start:16,frames:28,steps:2,pixelsPerCel:2,pixelsPerStep:28},
   run:{start:44,frames:36,steps:2,pixelsPerCel:2,pixelsPerStep:36}
 })
 for(let row=0;row<4;row++){
  const d=dirs[row]==='W'?'E':dirs[row],side=d==='E'
  const src=art(dirs.indexOf(d))
  const write=(i,im)=>{
   if(dirs[row]==='W')im=inverted(im)
   // Sable stands against warm, dark drawers. Bring the sea-blue fabric
   // forward, then pick out upward-facing strands in the high window light.
   if(!venn)for(let y=2;y<85;y++)for(let x=0;x<W;x++){
     let k=idx(x,y)
     if(!im[k+3])continue
     if(y<42 && !im[k-4*W+3] && im[k]>im[k+2]*.8) {
       im[k]=clamp(im[k]+88,0,242);im[k+1]=clamp(im[k+1]+52,0,172);im[k+2]=clamp(im[k+2]+15,0,121)
     }
     if(y>39 && y<78 && im[k+2]>im[k]+3 && im[k+1]>im[k]*.92 && im[k+2]>38) {
       im[k+1]=clamp(im[k+1]*1.47,0,194);im[k+2]=clamp(im[k+2]*1.39,0,219)
     }
   }
   verify(im,who+' '+dirs[row]+' #'+i,i<10)
   const l=(i<80?i%cols:4*row+i-80)*96,t=(i<80?row*rows+Math.floor(i/cols):20)*96
   for(let j=0;j<96;j++)im.copy(pixels,((t+j)*width+l)*4,j*384,(j+1)*384)
  }
  quiet.forEach((key,i)=>write(i,idle(who,d,src,key)))
  if(!venn)continue
  const kit=side?sideKit(src):verticalKit(src,d==='N')
  const pose=p=>side?poseSide(kit,p):poseVertical(kit,p)
  const elbow=sideKit(art(3))
  for(let i=0;i<4;i++){
   const lift=d==='N'?[[0,0],[-31,-46],[-50,-74],[-58,-96]][i]:null
   const overhead=d==='N'?[[0,0],[-53,-84],[-73,-136],[-91,-154]][i]:null
   const tuck=[[0,-25],[-12,-82],[-26,-127],[-30,-158]][i]
   write(80+i,pose({feet:[[-4,0,0],[3,0,0]],arms:[[7,4],tuck],lean:0,up:i>2?-1:0,nod:i>0?1:0,wind:i-1,cape:0,gesture:i,lift:overhead,elbow}))
   const near=[[13,-12],[-7,-48],[-28,-73],[-55,-88]][i]
   write(10+i,pose({feet:[[-4,0,0],[3,0,0]],arms:[[5,10],near],lean:i,up:i<2?0:1,nod:i>0?1:0,wind:i-1,cape:0,gesture:i,lift,elbow}))
  }
  write(14,pose({feet:[[-6,0,0],[5,0,0]],arms:[[0,-21],[12,3]],lean:2,up:2,nod:0,wind:1,cape:1}))
  write(15,pose({feet:[[-4,0,0],[2,0,0]],arms:[[3,-9],[8,2]],lean:1,up:1,nod:0,wind:3,cape:0}))
  for(let c=0;c<28;c++)write(16+c,pose(gait(c/14,false)))
  for(let c=0;c<36;c++)write(44+c,pose(gait(c/18,true)))
 }
 fs.writeFileSync(path.join(out,who+'-field.json'),JSON.stringify(info,null,2)+'\n')
 await sharp(pixels,{raw:{width,height,channels:4}}).png({palette:true,colours:256,dither:0,effort:7}).toFile(path.join(out,info.image))
}
pack('sable').then(()=>pack('venn'))
