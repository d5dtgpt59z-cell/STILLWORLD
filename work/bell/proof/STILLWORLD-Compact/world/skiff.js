// The two mail packets share the winged seal, the mast light and the red pennant.
;(()=>{
const ink='#19152b',iron='#38334b',bronze='#8a4932',gold='#e69444',glint='#ffda80',silk='#fff3bd',pine='#18404a',teal='#187881',foam='#73d8c9',wine='#791f37',red='#de4240',rose='#ff8c59'
function packet(c,air){
  function buffer(size){
    const canvas=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(size,size):document.createElement('canvas')
    canvas.width=canvas.height=size
    return canvas
  }
  // Sample each pixel at its center to keep the moving silhouette crisp.
  const sheet=buffer(96),pixel=sheet.getContext('2d'),detail=buffer(288),p=detail.getContext('2d')
  pixel.imageSmoothingEnabled=false
  p.scale(3,3)
  p.translate(48.5,48.5)
  p.lineJoin='round'
  function path(fill,stroke,width,a){
    p.beginPath();p.moveTo(a[0],a[1])
    for(let i=2;i<a.length;i+=2)p.lineTo(a[i],a[i+1])
    if(fill){p.closePath();p.fillStyle=fill;p.fill()}
    if(stroke){p.strokeStyle=stroke;p.lineWidth=width;p.stroke()}
  }
  const plate=(col,...a)=>path(col,ink,1.4,a),patch=(col,...a)=>path(col,null,0,a),line=(col,...a)=>path(null,col,1,a)
  function disc(x,y,r,col){
    p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fillStyle=col;p.fill()
  }
  function lamp(x,y,r,light){
    disc(x,y,r+1,ink);disc(x,y,r,gold);disc(x,y,r*.73,silk)
    const g=p.createRadialGradient(x,y,0,x,y,r*3.7)
    g.addColorStop(0,'rgba(255,255,237,'+light+')')
    g.addColorStop(.36,'rgba(255,163,41,.54)');g.addColorStop(1,'rgba(255,92,27,0)')
    disc(x,y,r*3.7,g)
  }
  function sides(draw){
    for(let i=-1;i<=1;i+=2){p.save();p.scale(i,1);draw(i);p.restore()}
  }
  function streamer(x,y,t,v){
    const a=Math.round(1.6*Math.sin(t*7)), b=Math.round(2*Math.sin(t*7-2))
    p.save();p.translate(x,y);p.scale(.84+v*.16,1)
    plate(wine,0,0,5,-1,10,a,17,b,14,2+b,17,4+b,11,4+a,5,3,0,4)
    patch(red,0,0,5,-1,10,a,17,b,14,1+b,10,2+a,5,2,0,3)
    line(rose,1,0,5,-1,10,a,16,b)
    line(glint,2,0,2,3)
    p.restore()
  }
  let lastTick,propeller=0
  function fly(t,bank,v){
    if(lastTick!==undefined)propeller=(propeller+Math.max(0,Math.min(.08,t-lastTick))*(7+9*v))%(Math.PI*2)
    lastTick=t
    p.translate(-bank*2,Math.sin(t*3.2)*1.1)
    p.rotate(.36*bank+.016*Math.sin(t*2))
    p.scale(1-.08*bank*bank,1-.075*v)
    sides(i=>{
      // Short ribbons of mist in the propeller wash.
      if(v>.15){
        p.save()
        for(let k=0;k<3;k++){
          const f=(k/3+t*1.8+i*.2+1)%1
          p.globalAlpha=v*(1-f)*.85
          let x=15+Math.sin(k*2+t*3),y=4+f*(9+v*5)
          line(foam,x,y,x+bank*2,y+v*4)
          disc(x,y,.55,silk)
        }
        p.restore()
      }
      // Two rows of silk wind vanes, bound at their leading edges.
      plate(bronze,3,-8,14,-10,31,-14,28,-6,22,-2,13,2,4,3)
      patch(gold,4,-7,30,-13,26,-8,14,-2,4,0)
      patch(silk,6,-7,29,-12,25,-8,13,-4,6,-3)
      plate(pine,5,0,25,-5,20,2,11,6,5,6)
      patch(teal,6,0,24,-5,19,0,8,4)
      line(foam,7,0,22,-4)
      line(gold,13,4,21,0)
      patch(red,26,-12,30,-13,27,-7,23,-6)
      line(ink,4,-3,26,-7,28,-11)
      line(glint,6,-9,14,-10,30,-14)
      line(bronze,21,-10,18,-6)
      line(glint,20,-10,17,-6)
      line(ink,4,8,15,-3,26,-7)
      line(gold,5,8,14,0)
      disc(29,-12,1,i===1?foam:rose)
      // Brass nacelle and counter-rotating propeller.
      p.translate(15,0)
      plate(iron,-4,-4,-3,-10,-1,-12,2,-12,4,-9,4,1,2,4,-2,4,-4,1)
      patch(gold,-3,-5,-3,-9,-1,-11,2,-11,3,-8,3,-4)
      patch(glint,-2,-8,-1,-11,1,-11,2,-8)
      line(ink,-3,-6,3,-6);line(gold,-3,-5,3,-5)
      line(teal,-3,-3,3,-3)
      p.translate(0,1)
      p.save();p.rotate(i*(propeller+.45))
      disc(0,0,8,'rgba(252,225,158,.13)')
      for(let k=0;k<3;k++){
        p.rotate(Math.PI*2/3)
        patch(ink,-1,0,-1,-6,1,-8,2,-5,0,0)
        line(glint,-1,-6,1,-8)
        line('rgba(255,236,180,.65)',1,-8,4,-7,6,-5)
      }
      p.restore()
      disc(0,0,3,ink);disc(0,0,2,gold);disc(0,-1,1,glint)
    })
    // Cockpit glazing, mail hold and forked tail.
    plate(iron,-8,0,-7,-8,-3,-14,3,-14,7,-8,8,0,5,10,2,14,-2,14,-5,10)
    patch(gold,-7,1,-6,-8,-3,-13,3,-13,6,-8,7,1,0,7)
    patch(silk,-4,-8,-2,-12,2,-12,4,-8)
    plate(pine,-5,-2,-4,-8,-2,-10,2,-10,4,-8,5,-2,0,1)
    patch(teal,-4,-4,-3,-8,0,-9,3,-7,4,-4,0,-2)
    line(foam,-3,-6,-2,-8,2,-8)
    line(glint,0,-10,0,-3)
    sides(()=>{
      plate(wine,3,9,10,5,13,2,12,10,4,14,1,14)
      patch(red,5,9,12,4,11,8,4,12)
      line(glint,5,8,12,3)
      line(gold,6,4,4,9,1,11)
      line(glint,7,-2,6,2,4,3)
    })
    plate(pine,-4,4,0,6,4,4,3,13,0,17,-3,13)
    line(teal,0,7,0,15)
    line(glint,-3,10,0,12,3,10)
    lamp(0,3,3,.9+.1*Math.sin(t*6))
    line(ink,0,-10,0,-18)
    streamer(0,-18,t,v)
    disc(0,-18,1.2,glint)
  }
  function sail(t,bank,v){
    sides(i=>{
      for(let k=0;k<6;k++){
        const f=(k/6+t*.71)%1,d=f*(12+v*9)
        p.globalAlpha=(1-f)*(.48+.52*v)
        let x=12+d*.54+Math.sin(k)*2+i*bank*d*.29,y=13+d
        line('#cbfff2',x-3,y-2,x,y,x+4,y+.5)
        line(foam,x-6,y+1,x-2,y+3)
      }
    })
    p.translate(0,.85*Math.sin(t*3))
    p.rotate(bank*.13+Math.sin(t*2)*.04)
    p.scale(1.12,1)
    // Keel and stern gallery.
    plate(bronze,-19,6,0,-10,19,6,12,20,6,24,-6,24,-12,20)
    patch('#502637',-17,10,0,14,17,10,11,20,6,23,-6,23,-11,20)
    plate(gold,-19,5,0,-6,19,5,14,12,0,16,-14,12)
    patch(bronze,-17,6,0,-4,17,6,13,10,0,13,-13,10)
    sides(()=>{
      line(ink,0,20,11,17,15,13)
      line(gold,0,18,12,15,16,11)
      line(glint,0,14,14,10,18,5)
      line(red,5,22,11,19,14,15)
      line(ink,0,-20,19,6,0,12)
      line(ink,0,-18,13,10)
      for(let j=0;j<3;j++)line(ink,5+j*3,13-j,5+j*3,16-j)
      lamp(14,8,1.65,1)
    })
    plate(pine,-4,12,4,12,3,21,0,25,-3,21)
    line(glint,-3,19,0,22,3,19)
    lamp(0,16,2,.95)
    plate(bronze,-1,-25,1,-25,1,11,-1,11)
    line(glint,0,-24,0,8)
    streamer(0,-25,t,v)
    disc(0,-26,1.15,glint)
    const sw=Math.sin(t*3)*.85
    // Belly of the square sail and the postmark.
    plate(gold,-18,-18,18,-18,21,-10,21,-3,18,5+sw,9,8+sw,0,9+sw,-9,8+sw,-18,5+sw,-21,-3,-21,-10)
    patch(silk,-17,-17,17,-17,19,-10,18,-2,16,2,9,5,0,6,-9,5,-16,2,-19,-2,-19,-10)
    sides(()=>{
      patch('#efc785',10,-17,12,-10,12,-2,9,5,11,4,14,-2,14,-10,11,-17)
      patch(teal,0,5,10,4,19,0,18,3,9,6,0,7)
      line(pine,0,7,10,6,18,3)
      line(ink,0,-18,22,-18)
      line(gold,0,-19,22,-19)
      line(ink,18,-19,0,-23)
      patch(red,0,-5,9,-11,7,-7,3,-5,8,-6,6,-4,3,-3,0,1)
    })
    patch(wine,-4,-5,0,-10,4,-5,0,0)
    patch(gold,-2,-5,0,-8,2,-5,0,-2)
    disc(0,-5,1.1,silk)
  }
  return function(x,y,t,bank=0,speed=0){
    p.clearRect(-48.5,-48.5,96,96)
    p.save()
    if(air)fly(t,bank,speed)
    else sail(t,bank,speed)
    p.restore()
    pixel.clearRect(0,0,96,96)
    pixel.drawImage(detail,0,0,96,96)
    c.save()
    c.imageSmoothingEnabled=false
    c.drawImage(sheet,Math.round(x)-97,Math.round(y)-97,192,192)
    c.restore()
  }
}
window.SurveySkiff=function(c,im){return packet(c,true)}
window.SurveyBoat=function(c,im){return packet(c,false)}
})();

