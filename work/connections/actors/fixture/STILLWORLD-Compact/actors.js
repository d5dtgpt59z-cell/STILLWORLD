// STILLWORLD • Field actor adapted from The Tide Room. Coordinates are the midpoint between the soles.
// Atlas layout and timing are duplicated in the JSON files for art tools.
// Pass stride as a cumulative count of steps for audio sync. When omitted,
// actual world distance advances the pose even at variable frame rates.
window.TideActors = (() => {
  'use strict'
  const assets = {vennField:'assets/vennField.png'}
  const stepDistance = run => run ? 36 : 28
  const facing = {S:0,W:1,N:2,E:3}
  const history = new Map()
  const mod = (value,period) => ((value%period)+period)%period
  const select = (ms,frames,holds) => {
    for (let i=0;i<frames.length;i++) {
      if(ms<holds[i])return frames[i]
      ms-=holds[i]
    }
    return frames.at(-1)
  }
  function sample(s) {
    const {who,time=0,dir='S',distance=0,speed=0,idle=0,run=false,action=0,talking=false,reduced=false}=s
    const hero = who==='venn'
    const walking = hero && speed>1.5 && idle<.03
    let old=history.get(who)
    if(!old || time<old.time || distance<old.distance || time-old.time>1.5) {
      old={time,distance,dir,stride:distance/stepDistance(run),moving:false,turned:-1,stopped:-1}
    }
    const stride=Number.isFinite(s.stride)?s.stride:old.stride+(distance-old.distance)/stepDistance(run)
    const turned=dir!==old.dir ? time : old.turned
    const stopped=old.moving&&!walking ? time : old.stopped
    const phase=mod(stride,2)
    history.set(who,{time,distance,dir,stride,moving:walking,turned,stopped})
    let frame=0
    if(hero && action>0 && action<1) {
      const offset=s.target==='bell'&&dir==='N'?70:0
      frame=offset+select(action*515,[10,11,12,13,12,11,10],offset?[44,51,52,90,59,125,94]:[55,60,70,145,70,60,55])
    } else if(walking) {
      // Keep physical contacts in phase through turns and speed changes.
      const n=run?18:14
      frame=(run?44:16)+Math.round(phase*n)%(2*n)
    } else if(!reduced) {
      if(hero && time-stopped<.15) {
        frame=time-stopped<.06?14:15
      } else if(time-turned<.10) {
        frame=hero?15:9
      } else if(talking) {
        frame=select(mod(time*1000,925),[0,9,1,0],[220,155,180,370])
      } else {
        const now=(hero?idle:time+.79)*1000
        const glance=mod(now+(hero?2400:4400),hero?8170:7340)
        if(glance<650) {
          frame=hero&&dir!=='N' ? select(glance,[80,81,82,83,82,81,80],[65,75,95,150,105,85,75])
            : select(glance,[5,6,7,8],[100,280,120,150])
        } else {
          frame=select(mod(now,3330),[0,1,2,3,0,8,0,4],[760,490,340,360,610,370,300,100])
        }
      }
    }
    return {frame,dir,walking,phase}
  }
  // Floor occlusion is independent of the hand-keyed vertical bob.
  function shadows(ctx,x,y,run,pose){
    const airborne=run&&pose.walking&&pose.phase%1>.68
    const cover=ctx.createRadialGradient(x,y,2,x,y,25)
    cover.addColorStop(0,airborne?'rgba(16,7,29,.35)':'rgba(12,7,24,.63)')
    cover.addColorStop(.62,'rgba(22,8,28,.31)')
    cover.addColorStop(1,'rgba(28,10,32,0)')
    ctx.save()
    ctx.translate(0,y*.67)
    ctx.scale(1,.33)
    ctx.fillStyle=cover
    ctx.fillRect(x-26,y-26,52,52)
    ctx.restore()
    if (airborne)return
    const sides=pose.dir==='E'||pose.dir==='W'
    const sign=pose.dir==='E'||pose.dir==='S'?1:-1
    const along=pose.walking?(run?12:14)-(pose.phase%1)*stepDistance(run):0
    ctx.fillStyle='rgba(12,5,25,.42)'
    ctx.beginPath()
    ctx.ellipse(x+(sides?sign*along:(pose.walking?(pose.phase<1?6:-5):0)),y+(sides?0:Math.round(along*sign*.32)),pose.walking?6:10,1.9,0,0,2*Math.PI)
    ctx.fill()
  }
  // A one-pixel band cut from the actual cel silhouette catches the light
  // on the side facing each source. Reuse one mask between actors and draws.
  let scratch
  function light(ctx,atlas,sx,sy,x,y,state) {
    const t=state.reduced?0:state.time||0
    // Lamp coordinates come from the current 960 × 540 field painting.
    const lamps=state.lamps
    if(!lamps||!lamps.length)return
    let amount=0,dx=0,dy=0,colour='#ffbf54'
    for (const [lx,ly,r,k] of lamps){
      const scale=1-Math.hypot(x-lx,y-40-ly)/r
      if(scale<=amount)continue
      dx=x-lx;dy=y-40-ly;amount=scale;colour=k||'#ffbf54'
    }
    if(amount<.02)return
    if(!scratch) {
      const c=document.createElement('canvas')
      c.width=c.height=96
      scratch=c.getContext('2d')
      scratch.imageSmoothingEnabled=false
    }
    const m=scratch
    const flicker=.84+.06*Math.sin(13*t)+.06*Math.sin(18*t)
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
  function draw(ctx,images,state){
    const hero=state.who==='venn', atlas=hero?images.vennField:images.sableField
    if(!atlas)return
    const pose=sample(state), row=facing[pose.dir]??0
    const colCount=hero?16:10
    const sx=96*(pose.frame<80?pose.frame%colCount:4*row+pose.frame-80)
    const sy=96*(pose.frame<80?row*(hero?5:1)+Math.floor(pose.frame/colCount):20)
    const x=Math.round(state.x),y=Math.round(state.y)
    ctx.save()
    ctx.imageSmoothingEnabled=false
    shadows(ctx,x,y,state.run,pose)
    ctx.drawImage(atlas,sx,sy,96,96,x-48,y-90,96,96)
    light(ctx,atlas,sx,sy,x,y,state)
    ctx.restore()
  }
  return {assets,draw,stepDistance}
})()
