// All four painted poses are registered to the same heel. Trace the
// working joints on the source artwork so their pivots travel with them.
window.PostmasterPoses=function(im,{hold,ramp}){
   const scale=.47,poses=[
     // Center, heel, eye, wax seal, leading claw.
     [289,562,487,172,296,340,422,522],
     [945,562,1085,417,883,381,1020,526],
     [314,1205,461,826,279,988,582,967],
     [938,1205,988,686,919,907,1183,893]
   ];
   const point=(i,x,y)=>[160+(x-poses[i][0])*scale,305+(y-poses[i][1])*scale];
   const frames=poses.map((_,i)=>{
     const surface=document.createElement('canvas');surface.width=surface.height=320;
     const g=surface.getContext('2d'),x=i%2?634:0,y=i>1?632:0;
     g.imageSmoothingQuality='high';
     g.drawImage(im.postmaster,x,y,620+(x?0:14),578,...point(i,x,y),(x?620:634)*scale,578*scale);
     return surface
   });
   const {part,put}=EnemyParts(frames);
   const trace=(i,outline)=>outline.flatMap(([x,y])=>point(i,x,y));
   const whole=[0,0,320,0,320,320,0,320];
   // Rotate both fans about their shared hinge, behind the pauldrons.
   const wing=trace(0,[[0,0],[375,0],[379,147],[344,171],[325,218],[340,249],[341,273],[324,289],[293,266],[275,289],[248,283],[227,288],[227,272],[182,274],[152,289],[0,289]]);
   const tassel=trace(0,[[0,392],[39,392],[47,418],[45,469],[0,486]]);
   const coat=part(0,whole,[wing,tassel]),fan=part(0,wing),fringe=part(0,tassel);
   const fist=trace(2,[[430,980],[472,964],[489,912],[633,912],[633,1110],[423,1115],[405,1063],[419,1040],[413,1004]]);
   const shoulder=part(2,whole,[fist]),gauntlet=part(2,fist);
   const pivot=point(0,323,273),cord=point(0,37,404),elbow=point(2,450,1027);
   const pins=poses.map(([, ,x,y,u,v,j,k],i)=>({eye:point(i,x,y),bell:point(i,u,v),fist:point(i,j,k)}));
   return (g,{t,move,q,hurt,stage,phase,fall})=>{
      const {sin}=Math;
      const volley=move==='letters';
      const rear=phase>=0&&phase<1.18||fall>=0||hurt>=0&&hurt<.23;
      const i=rear?3:!move||q>=.38?0:q<-.23||q>.20?1:volley?3:2;
      if(i===0){
        const beat=sin(t*(stage===2?5.4:3));
        const lift=stage===2?4:1;
        put(g,fan,...pivot,...pivot,lift+beat*2.4);
        put(g,fringe,...cord,...cord,6*sin(t*4.3));
        put(g,coat,0,0)
      }else if(i===2){
        const swing=hold(q,-.20,-.018,.038,.21);
        put(g,gauntlet,...elbow,...elbow,25*swing-11);
        put(g,shoulder,0,0)
      }else g.drawImage(frames[i],0,0);
      // The furnace catches under the wax at the last collection.
      if(stage===2){
        const [x,y]=pins[i].bell;
        const glow=g.createRadialGradient(x,y,5,x,y,71);
        glow.addColorStop(0,'#fff4a3');glow.addColorStop(.45,'#ff3514');glow.addColorStop(1,'#fd201400');
        g.save();g.globalCompositeOperation='source-atop';
        g.globalAlpha=.38+.12*sin(t*6)+.45*(phase>=0?1-ramp(phase,.25,1):0);
        g.fillStyle=glow;g.fillRect(x-72,y-72,144,144);g.restore()
      }
      return pins[i]
   }
};
