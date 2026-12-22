// The ink is drawn at runtime so the contents and the bookmark can never
// point at a different journey from the title. Closed chapters have no key.
window.ChapterBook=function(c,im,api,bookmark,enter){
 const {chapters,built}=StillCampaign;
 const roman=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI'];
 const brown='#381e17',rust='#89251c',faint='#735034';
 const {keys}=MenuInk(c,im);
 let shown=false,n=1;
 function label(){
   const target=bookmark(n);
   if(!target)return n===1?'Begin the story':'Begin Chapter '+n;
   return 'Saved at Chapter '+target
 }
 function announce(){api.live(chapters[n-1].title+'. '+label()+'. W and S to choose. E to open. X to return.')}
 function open(chapter=1){shown=true;n=chapter;api.fx('page');announce()}
 function close(){shown=false;api.fx('page');api.live('Title menu')}
 function key(k){
   if(k==='KeyX'||k==='KeyC'){close();return}
   if(api.ok(k)){shown=false;enter(n);return}
   if(k==='KeyA'||k==='KeyD'){n=n>8?n-8:n+8;api.fx('page');announce();return}
   const step=api.direction(k);
   if(step){n=1+(n-1+step+built)%built;api.fx('detent');announce()}
 }
 function ink(s,x,y,size,col=brown,align='left',style='',w=400){
   c.font=style+' '+size+'px SWBodoni,Georgia,serif';c.textAlign=align;c.fillStyle=col;
   c.fillText(s,x,y,w)
 }
 function draw(){
   c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
   c.drawImage(im.contents,0,0,960,540);c.textBaseline='alphabetic';
   ink('Contents',262,95,48,brown,'center');
   ink('The Road Home',694,92,35,faint,'center','italic');
   for(const ch of chapters){
     const j=ch.number,on=j===n,right=j>8,off=j>built,x=right?538:94,y=135+31*((j-1)%8);
     const col=on?rust:off?faint:brown,style=on?'bold':off?'italic':'';
     if(on)ink('❧',x-15,y,25,col,'center');
     ink(ch.title,x,y,on?21:19,col,'left',style,254);
     const left=x+Math.min(254,c.measureText(ch.title).width)+12;
     c.fillStyle=col;
     for(let u=left;u<x+273;u+=5)c.fillRect(u,y-4,1.2,1.2);
     ink(roman[j],x+330,y,18,col,'right',on?'bold':'');
   }
   ink(label(),432,390,18,rust,'right','italic',219);
   ink(chapters[n-1].act,547,390,17,faint,'left','italic');
   c.restore();c.save();
   c.fillStyle='#0705169c';c.fillRect(0,507,960,33);
   keys([['W S','Chapter'],['A D','Page'],['E','Open'],['X','Back']],512);
   c.restore()
 }
 return {open,close,key,draw,get shown(){return shown},get selected(){return n}}
};
