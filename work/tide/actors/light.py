from pathlib import Path
src=Path('outputs/STILLWORLD-The-Tide-Room/production/pack-actors.cjs')
s=src.read_text().replace('[-91,-174]','[-91,-154]').replace("ms:[75,85,100,175,115,75,75]","ms:[65,75,95,150,105,85,75]")
s=s.replace("const W=96, P=48, B=90, rad=Math.PI/180", "const W=96, rad=Math.PI/180")
src.write_text(s)
src=src.parents[1]/'actors.js'
s=src.read_text()
i=s.index("  function draw(ctx")
s=s[:i]+"""  // A one-pixel band cut from the actual cel silhouette catches the light
  // on the side facing each source. Reuse one mask between actors and draws.
  let scratch
  function light(ctx,atlas,sx,sy,x,y,state) {
    const t=state.reduced?0:state.time||0
    const hearth=x<340, well=x>775
    const lx=hearth?104:well?1032:633
    const ly=hearth?288:well?354:242
    const dx=x-lx,dy=(y-40)-ly
    const distance=Math.hypot(dx,dy)
    const amount=Math.max(0,1-distance/(hearth?240:well?260:155))
    if(amount<.02)return
    if(!scratch) {
      const c=document.createElement('canvas')
      c.width=c.height=96
      scratch=c.getContext('2d')
      scratch.imageSmoothingEnabled=false
    }
    const m=scratch
    const flicker=hearth?.88+.07*Math.sin(13*t)+.05*Math.sin(18*t):well?.87+.12*Math.sin(4*t):.73
    const colour=well?'#59fafe':hearth?'#ff9d28':'#ffd779'
    m.clearRect(0,0,96,96)
    m.drawImage(atlas,sx,sy,96,96,0,0,96,96)
    m.globalCompositeOperation='source-in'
    m.fillStyle=colour
    m.fillRect(0,0,96,96)
    m.globalCompositeOperation='destination-out'
    m.globalAlpha=.83
    const rx=Math.abs(dx)<30?0:Math.sign(dx)
    m.drawImage(atlas,sx,sy,96,96,rx,dy>0?1:0,96,96)
    m.globalAlpha=1
    m.globalCompositeOperation='source-over'
    ctx.globalAlpha*=amount*flicker*.88
    ctx.globalCompositeOperation='screen'
    ctx.drawImage(m.canvas,0,0,96,96,x-48,y-90,96,96)
  }
""" +s[i:]
s=s.replace("ctx.drawImage(atlas,sx,sy,96,96,x-48,y-90,96,96)","ctx.drawImage(atlas,sx,sy,96,96,x-48,y-90,96,96)\n    light(ctx,atlas,sx,sy,x,y,state)")
src.write_text(s)
