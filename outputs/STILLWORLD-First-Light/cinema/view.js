// Shared stage for the playable chapter and the frame-accurate film exports.
window.ChapterCinema=function(api,id) {
 const spec={ridge:[15,'The Road Home','RidgeFilm'],tide:[14,'Six Strokes','TideFilm'],wire:[18,'Another Minute','WireFilm']}[id];
 const {c,im}=api,{min,max,round}=Math;
 const clip=x=>min(1,max(0,x)),ease=x=>clip(x)**2*(3-2*clip(x));
 let line='',speaker='',last='';
 function glow(x,y,rgbRadius,color,opacity) {
   if(!(opacity>0&&rgbRadius>0))return;
   c.save();c.globalCompositeOperation='screen';c.globalAlpha*=clip(opacity);
   const r=rgbRadius,g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,color);g.addColorStop(.36,color+'83');g.addColorStop(1,color+'00');
   c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
 }
 function portrait(who,face,side,h,opacity=1,dx=0){
   const right=side==='right',mirror=right===(who!=='sable');
   const px=round((right?960-h:0)+dx);
   c.save();c.globalAlpha*=clip(opacity);c.imageSmoothingEnabled=true;
   c.translate(px+(mirror?h:0),510-h);if(mirror)c.scale(-1,1);
   c.shadowBlur=16;c.shadowColor='#05041c9b';
   c.drawImage(im[who+'P'],face%3*320,Math.floor(face/3)*320,320,320,0,0,h,h);c.restore()
 }
 function caption(name,text){
   line=text;speaker=name;
   c.save();
   const grad=c.createLinearGradient(0,343,0,510);
   for(const [p,k] of [[0,'#04051a00'],[.38,'#04051a70'],[.73,'#050519d5'],[1,'#070518f2']])grad.addColorStop(p,k);
   c.fillStyle=grad;c.fillRect(0,343,960,167);
   const width=t=>RidgeType.width(t,1);
   let lines=text.split('\n');
   if(lines.length===1&&width(text)>540){
     let score=Infinity;
     for(let j=0;j<text.length;j++)if(text[j]===' '){
       const a=text.slice(0,j),b=text.slice(j+1),s=Math.abs(width(a)-width(b))-(a.endsWith('.')?80:0);
       if(s<score){lines=[a,b];score=s}
     }
   }
   const y=lines.length===1?439:419,ink={Venn:'#ffcb83',Sable:'#8ef0e5',Pip:'#ffe69e'}[name]||'#ffe5ab';
   const label=name.toUpperCase(),w=RidgeType.width(label,4)/2+14;
   TideUI.words(c,480,y,label,ink,4,.5);
   for(const d of [-1,1]){
     const x=round(480+d*w);TideUI.diamond(c,x,y+7,2,ink);
     const g=c.createLinearGradient(x,0,x+d*60,0);g.addColorStop(0,ink);g.addColorStop(1,ink+'00');
     c.fillStyle=g;c.fillRect(x,y+7,d*60,1)
   }
   c.translate(480,y+24);const z=min(1.5,849/max(...lines.map(width)));c.scale(z,z);
   for(const [i,q] of lines.entries())TideUI.words(c,0,i*19,q,'#fff6de',1,.5);
   c.restore()
 }
 const paint=window[spec[2]](api,{ease,glow,portrait,caption});
 function draw(t,hint=false){
   line='';speaker='';
   c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;
   c.fillStyle='#070612';c.fillRect(0,0,960,540);c.save();paint(t);c.restore();
   c.fillStyle='#05040e';c.fillRect(0,0,960,30);c.fillRect(0,510,960,30);
   const shade=max(1-ease(t/.29),ease((t-spec[0]+.32)/.32));
   if(shade){c.globalAlpha=shade;c.fillRect(0,0,960,540);c.globalAlpha=1}
   if(hint&&t>.29&&t<spec[0]-.32)TideUI.words(c,930,8,'X   Skip','#ded5c4',1,1);
   c.restore();
   if(api.live&&line&&last!==line){api.live(speaker+'. '+line);last=line}
 }
 return {id,duration:spec[0],title:spec[1],draw,state:()=>({line,speaker})}
};
