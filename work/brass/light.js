   // Make one ink silhouette per cached stamp and project it onto the ground.
   const shadows=new Map();
   const sprite=(kind,tone,x,y)=>{
     const variation=['tree','fir','hall'].includes(kind)?((x*13+y*7)>>>2)%4:0;
     return mark('local-'+kind+'-'+tone+(variation?'-'+variation:''))
   };
   for(const {x,y,kind,size,tone} of propList){
     if(kind==='skiff')continue;
     const source=sprite(kind,tone,x,y);
     if(!shadows.has(source)){
       const image=canvas(48,48),brush=image.getContext('2d');
       brush.drawImage(source,0,0);brush.globalCompositeOperation='source-in';
       brush.fillStyle='#160d30';brush.fillRect(0,0,48,48);shadows.set(source,image)
     }
     c.save();c.translate(x,y);c.transform(1,0,-.48,-.23,0,0);
     c.globalAlpha=kind==='tree'||kind==='fir'?.3:.42;
     c.drawImage(shadows.get(source),-size*.5,-size*.94,size,size);c.restore()
   }
