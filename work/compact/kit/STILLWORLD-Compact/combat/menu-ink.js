// Shared lettering and brush plates. One native 960 x 540 stage in both editions.
window.MenuInk=(()=>{
 'use strict';
 const letters=new Map();
 const {round:R,min,max}=Math;
 const paper='#fff6df',gold='#ffda83',mint='#94f1e3',ink='#0a0919';
 function box(c,x,y,w,h,t){c.fillStyle=t;c.fillRect(R(x),R(y),w,h)}
 return function(c,im){
 const F=RidgeType;
 function gradient(x,y,w,h,stops,across=false){
   const g=c.createLinearGradient(x,y,x+(across?w:0),y+(across?0:h));
   for(const [p,col] of stops)g.addColorStop(p,col);
   box(c,x,y,w,h,g)
 }
 function type(s,x,y,color=paper,align=0,width=920,spacing=1){
   const len=F.width(s,spacing);
   c.save();c.translate(R(x),R(y));c.scale(min(1,width/max(1,len)),1);
   const x0=-R(align*len);
   if(color!==ink)F.draw(c,s,x0+1,2,'#060416',spacing);
   F.draw(c,s,x0,0,color,spacing);c.restore()
 }
 function wrap(s,width){
   const lines=[''];
   for(const word of s.trim().split(/\s+/)){
     const next=(lines.at(-1)+' '+word).trim();
     if(lines.at(-1)&&F.width(next)>width)lines.push(word);
     else lines[lines.length-1]=next
   }
   return lines
 }
 const strokes=[[12,68,1512,272],[12,390,1512,272],[12,704,1512,272]];
 function sweep(i,x,y,w,h,angle=0){
   if(!im.pauseInk)return;
   c.save();c.imageSmoothingEnabled=true;c.translate(x,y);c.rotate(angle);
   c.drawImage(im.pauseInk,...strokes[i],0,-h/2,w,h);c.restore()
 }
 function key(k,x,y){
   const w=max(22,F.width(k)+13);
   c.save();c.translate(x,y);c.transform(1,0,-.12,1,0,0);
   box(c,0,0,w,21,paper);c.restore();F.draw(c,k,R(x+(w-F.width(k))/2)-1,y+3,ink);return w
 }
 function hint(x,y,k,action,color=paper){
   const w=key(k,x,y);
   type(action,x+w+7,y+3,color);return x+w+7+F.width(action)+24
 }
 function banner(text,x,y,size,color=paper,width=850,align=0){
   c.save();c.font=size+'px SWBodoni,Georgia,serif';c.textBaseline='alphabetic';
   const w=c.measureText(text).width;c.translate(x,y);c.scale(min(1,width/w),1);
   if(color!==ink){c.fillStyle=ink;c.fillText(text,-w*align+2,3)}
   c.strokeStyle=color;c.lineWidth=.63;c.strokeText(text,-w*align,0);
   c.fillStyle=color;c.fillText(text,-w*align,0);c.restore()
 }
 // Cut each command on its own taper. Large initials anchor the outer
 // edge of the fan. Only the active word takes the black printing plate.
 
 function handset(s){
   if(letters.has(s))return letters.get(s);
   const sheet=document.createElement('canvas');sheet.width=Math.max(s.length*205,1550);sheet.height=212;
   const b=sheet.getContext('2d');b.font='180px SWBodoni,Georgia,serif';
   const chars=Array.from(s),cap=b.measureText('H').actualBoundingBoxAscent;
   let width=7;
   const cuts=chars.map((ch,i)=>{
     const ratio=i?1-.16*(i-1)/max(1,chars.length-1):1.29;
     const x=width; width+=(b.measureText(ch).width-4)*ratio;
     return {ch,ratio,x}
   });
   width+=10;
   const h=R(cap*1.29)+12;
   for(const {ch,ratio,x} of cuts){
     b.save();b.translate(x,h*.5+cap*ratio*.5);b.scale(ratio,ratio);
     b.fillStyle=b.strokeStyle=paper;b.lineWidth=4.5;b.lineJoin='round';
     b.strokeText(ch,0,0);b.fillText(ch,0,0);b.restore()
   }
   const cut=document.createElement('canvas');cut.width=Math.ceil(width);cut.height=h;
   const g=cut.getContext('2d');g.drawImage(sheet,0,0);
   const dark=document.createElement('canvas');dark.width=cut.width;dark.height=cut.height;
   const k=dark.getContext('2d');k.drawImage(cut,0,0);k.globalCompositeOperation='source-in';
   k.fillStyle=ink;k.fillRect(0,0,width,h);
   const pair={light:cut,dark};letters.set(s,pair);return pair
 }

 // The angle is around the chosen edge of the word, in radians.
 function headline(s,x,y,width,h,angle=-.045,dark=false,align=0){
   const pair=handset(s.toUpperCase());
   const w=min(width,pair.light.width*h/pair.light.height);
   c.save();c.imageSmoothingEnabled=true;c.translate(x,y);c.rotate(angle);
   if(!dark)c.drawImage(pair.dark,-w*align+2,3-h/2,w,h);
   c.drawImage(dark?pair.dark:pair.light,-w*align,-h/2,w,h);
   c.restore()
 }
 function keys(list,y=501){
   const w=list.reduce((n,[k,s])=>n+max(22,F.width(k)+13)+7+F.width(s)+24,0)-24;
   c.save();c.translate(480,y);c.scale(min(1,902/w),1);
   let x=-R(w/2);
   for(const [k,t] of list)x=hint(x,0,k,t);
   c.restore()
 }
 return {paper,gold,mint,ink,type,wrap,gradient,sweep,banner,key,hint,keys,handset,headline}
 }
})();
