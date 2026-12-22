// Each actor has a stable phase. Feet stay anchored while arms and props move.
window.TownCast=(()=>{
 let time=0,reduced=false,speaking=false,hero=null;
 function update(clock,still,talk){time=clock;reduced=still;speaking=talk;hero=null}
 function follow(h){hero=h}
 function draw(c,im,sheet,row,x,y,w,h,px=x,py=y){
   const local=sheet==='residents',side=local&&row%3!==0;
   const group=local?'residents':sheet==='landing'||sheet==='linnet'?'neighbors':sheet;
   const r=local?(row>=3?2:0)+Number(side):sheet==='linnet'?2:row;
   const pic=im['ensemble_'+group];
   const near=hero&&Math.hypot(hero.x-px,hero.y-py)<215;
   const phase=Math.abs(Math.sin(px*.017+py*.023+row)*11);
   const u=(time+phase)%(5.2+phase*.19);
   const talk=(time+phase)%2.3;
   let pose=0;
   if(reduced)pose=near&&speaking?2:0;
   else if(near&&speaking)pose=talk<.22?1:talk<.62?2:talk<1.35?3:talk<1.8?2:0;
   else if(u<.3)pose=1;
   else if(u>1.5&&u<3.15)pose=u<1.83||u>2.86?2:near||phase<4||sheet==='linnet'?3:0;
   const frames=group==='neighbors'?[[0,355],[355,756],[756,1220]]:[[0,314],[314,625],[625,936],[936,1254]];
   const [top,bottom]=frames[r],sw=pic.width/4,sy=pic.height/1254;
   const base=group==='neighbors'?[341,743,1196][r]:[297,609,922,1235][r];
   const anchor=group==='neighbors'?[181,480,771,1066][pose]:local?[164,470,777,1087][pose]:[178,478,777,1070][pose];
   const dh=h*(group==='neighbors'&&r===0?.79:.89),dw=dh*313.5/(bottom-top);
   const left=Math.round(x+w*.5-dw*(anchor/313.5-pose));
   c.drawImage(pic,sw*pose,top*sy,sw,(bottom-top)*sy,left,Math.round(y+h*.94-dh*(base-top)/(bottom-top)),Math.round(dw),Math.round(dh))
 }
 return {update,follow,draw}
})();
