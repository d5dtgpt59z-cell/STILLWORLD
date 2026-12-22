// One projection for roads, settlements, interiors, quest locations and crossings.
// Use each scene's own live stops so the chart cannot advertise a hidden exit.
window.FieldChart=function(c,im){
 const {box,diamond}=TideUI,{type,hint,ink,gold,paper,mint}=MenuInk(c,im);
 const {round:R,min,max,hypot}=Math;
 return function({plan,hero,points,focus,link,route},goal){
   const pic=plan.picture||plan.survey||LocalSurvey.chart(plan.art)||im[plan.art],z=min(670/pic.width,448/pic.height);
   const w=R(pic.width*z),h=R(pic.height*z),x=R(350-w/2),y=R(272-h/2);
   const px=v=>R(x+v*z),py=v=>R(y+v*z);
   c.save();box(c,0,0,960,540,ink);
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
   c.drawImage(pic,x,y,w,h);box(c,x,y,w,h,'#05021a22');
   type(plan.name,16,16,gold,0,580,2);
   hint(796,13,'Tab','World',mint);
   const stops=points.filter(q=>q.label&&Number.isFinite(q.x+q.y));
   const interval=min(43,Math.floor(406/max(1,stops.length)));
   const a=px(hero.x),b=py(hero.y);
   if(link){
     const [[sx,sy],[tx,ty]]=link;
     c.save();c.strokeStyle=mint;c.lineWidth=2;c.setLineDash([4,5]);c.beginPath();
     c.moveTo(px(sx),py(sy));c.lineTo(px(tx),py(ty));c.stroke();c.restore()
   }
   // Mark the actual feet. Offset labels instead of burying the player
   // inside the pin of a door, chest or monster.
   const taken=[[a,b]];
   stops.forEach((q,i)=>{
     const col=q.slot?'#ffa589':focus===q.id?paper:q.used?'#c2abb4':gold;
     const tx=px(q.x),ty=py(q.y),num=String(i+1);
     let u=tx,v=ty;
     for(let j=0;j<48;j++){
       if(taken.every(([r,s])=>hypot(u-r,v-s)>24)&&u>=x+10&&u<=x+w-10&&v>=y+10&&v<=y+h-10)break;
       const theta=j*Math.PI*.25,len=26+16*Math.floor(j/8);
       u=R(tx+len*Math.cos(theta));v=R(ty+len*Math.sin(theta))
     }
     taken.push([u,v]);
     if(u!==tx||v!==ty){
       c.beginPath();c.moveTo(tx,ty);c.lineTo(u,v);
       c.strokeStyle=ink;c.lineWidth=4;c.stroke();c.strokeStyle=col;c.lineWidth=1;c.stroke()
     }
     const line=104+i*interval;
     for(const [r,s] of [[u,v],[714,line]]){
       diamond(c,r,s,14,ink);diamond(c,r,s,12,col);diamond(c,r,s,10,ink);
       type(num,r,s-8,col,.5,16)
     }
     type(q.label,734,line-8,col,0,212)
   });
   for(const [u,v] of [[a,b],[714,65]]){
     diamond(c,u,v,11,ink);diamond(c,u,v,8,mint);diamond(c,u,v,4,paper)
   }
   type('You are here',734,57,mint);
   if(route&&stops.length*interval<353)type(route,704,470,mint,0,236);
   type(goal,17,510,paper,0,670);
   hint(hint(716,503,'X','Back'),503,'H','Resume');
   c.restore()
 }
};
