from pathlib import Path
src=Path('before-wings.js').read_text()
start=src.index(" for(const dir of ['S','N','E'])")
end=src.index(" p=frame;",start)
s=src[:start]+""" // In flight SurveySkiff supplies the spread vanes. On foot they fold
 // on the two brass sockets, red tips up and the propellers locked.
 function stow(side,port){
   // Project the same pair of folded panels against the side and end
   // elevations. Paint their edges on the native pixel grid.
   const xy=(u,v)=>side?[-9-R(.87*v+.35*u),-24-R(.61*v-.57*u)]:
                          [23+R(.39*v+.84*u),-24-v];
   function plate(col,...pts){
     const a=[];
     for(let i=0;i<pts.length;i+=2)a.push(xy(pts[i],pts[i+1]));
     for(let y=min(...a.map(q=>q[1]));y<=max(...a.map(q=>q[1]));y++){
       const cuts=[];
       for(let j=0;j<a.length;j++){
         const [x,v]=a[j],[u,w]=a[(j+1)%a.length];
         if((y>=v)!==(y>=w))cuts.push(R(x+(u-x)*(y-v)/(w-v)))
       }
       cuts.sort((a,b)=>a-b);
       for(let j=0;j<cuts.length;j+=2)box(col,cuts[j],y,cuts[j+1]-cuts[j]+1)
     }
     line(ink,1,...a.flat(),...a[0])
   }
   const seam=(k,w,a,b,u,v)=>line(k,w,...xy(a,b),...xy(u,v));
   // Ivory silk and teal underwing, matching the open flight rig.
   plate('#187881',0,0,6,27,14,31,14,20,11,9,5,0);
   seam('#73d8c9',1,12,29,9,8);seam(brass,1,13,22,9,16);
   plate('#fff3bd',-3,0,-4,21,-2,41,5,37,8,28,7,12,3,0);
   seam('#e69444',2,-2,4,-1,38);seam('#ffda80',1,-3,14,-2,37);
   seam(copper,1,5,14,6,31);seam('#ffda80',1,4,16,5,31);
   seam(ink,1,-2,26,6,23);seam(brass,1,-2,27,6,24);
   plate('#de4240',-2,41,5,37,6,32,-2,35);
   seam(rose,1,-1,39,4,37);
   oval(ink,...xy(0,39),2);oval(port?'#ff8c59':'#73d8c9',...xy(0,39),1);
   seam(ink,1,3,2,9,16);seam(ink,1,9,16,6,32);
   seam(ink,5,0,0,2,14);seam(brass,3,0,0,2,14);seam(cream,1,0,0,2,14);
   const [x,y]=xy(5,16);
   line(ink,3,x-4,y-6,x,y,x+5,y-3);
   line(gilt,1,x-4,y-6,x,y,x+5,y-3);
   line(ink,3,x,y,x-1,y+6);line(brass,1,x,y,x-1,y+6);
   joint(x,y,4);joint(...xy(0,0),4)
 }
 for(const dir of ['S','N','E']){
   p=sheet();if(dir==='E')carriage();else endcap(dir==='N');
   views[dir]=p.canvas;
   p=sheet();p.drawImage(views[dir],-56,-87);
   if(dir==='E')stow(true,false);
   else pair(s=>stow(false,dir==='N'?s<0:s>0));
   views[dir+'Fold']=p.canvas
 }
"""+src[end:]
s=s.replace("who='venn',aloft=false)","who='venn',aloft=false,winged=false)").replace("p.drawImage(views[side?'E':dir],-56,-87);","p.drawImage(views[(side?'E':dir)+(winged&&!aloft?'Fold':'')],-56,-87);")
Path('../../../outputs/STILLWORLD-First-Light/world/landship.js').write_text(s)
