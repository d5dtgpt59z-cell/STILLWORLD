 // All three layers use village coordinates. The axle is the tiny gold
 // rivet in the painting. Leave the numeral ring and the hub untouched.
 let clockLayers;
 function clockwork(cam,top){
   const cx=1216.5,cy=281.5;
   if(!clockLayers){
     const layer=()=>{
       const el=document.createElement('canvas');el.width=el.height=192;
       const g=el.getContext('2d');g.scale(3,3);g.translate(32,32);return g
     };
     const plate=g=>g.drawImage(im.home_village,-cx,-cy,1440,810);
     const dial=layer();plate(dial);
     function lift(outline){
       const hand=layer(),mask=new Path2D(outline);
       hand.clip(mask);plate(hand);
       // Sample the matching lower sector in the same painted brass.
       dial.save();dial.clip(mask);dial.scale(1,-1);plate(dial);dial.restore();
       return hand.canvas
     }
     const hour=lift('M-3 -1 L-13 -5 L-23 -16 L-11 -13 L0 -4 Z');
     const minute=lift('M-1 -4 L22 -20 L26 -14 L11 -2 L4 1 Z');
     clockLayers={dial:dial.canvas,hour,minute}
   }
   const {dial,hour,minute}=clockLayers;
   c.save();c.translate(cx-cam,cy-top);c.imageSmoothingEnabled=true;
   c.beginPath();c.arc(0,0,29,0,7);c.clip();
   c.drawImage(dial,-32,-32,64,64);
   for(const [hand,period] of [[hour,720],[minute,60]]){
     c.save();c.rotate(b.minutes*2*Math.PI/period);c.drawImage(hand,-32,-32,64,64);c.restore()
   }
   c.beginPath();c.arc(0,0,4.5,0,7);c.clip();
   c.drawImage(im.home_village,-cx,-cy,1440,810);c.restore()
 }
