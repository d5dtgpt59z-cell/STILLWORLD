/* STILLWORLD | Theater. All times are integer exposure numbers. There is
 * no simulation history. Calling render(300) after render(600) is a seek. */
window.StillTheater=(()=>{
 'use strict';
 const RAD=Math.PI/180,clip=x=>Math.max(0,Math.min(1,x));
 function value(track,t,fallback=0,held=false){
   if(track==null)return fallback;
   if(typeof track==='number')return track;
   if(t<=track[0][0])return track[0][1];
   for(let i=1;i<track.length;i++){
     const [b,y,kind]=track[i];
     if(t>=b)continue;
     const [a,x]=track[i-1];
     if(held||kind==='step')return x;
     let u=(t-a)/(b-a);
     if(kind==='ease')u=u*u*(3-2*u);
     if(kind==='in')u=u*u;
     if(kind==='out')u=u*(2-u);
     return x+(y-x)*u
   }
   return track[track.length-1][1]
 }
 const frames=scene=>scene.shots.reduce((s,p)=>s+p.frames,0);
 function locate(scene,frame){
   if(!Number.isInteger(frame)||frame<0||frame>=frames(scene))throw RangeError('Frame outside '+scene.title+' · '+frame);
   let start=0;
   for(const [index,shot] of scene.shots.entries()){
     const time=frame-start;
     if(time<shot.frames)return {index,shot,start,time,local:(shot.offset||0)+Math.floor(time*(shot.rate??1))};
     start+=shot.frames
   }
 }
 function surface(w,h){
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
   const c=canvas.getContext('2d',{willReadFrequently:true});c.imageSmoothingEnabled=false;return c
 }
 // An emitter is a set of timed exposures with authored paths. Particles
 // age independently and can themselves be animated, masked or cel-cycled.
 function compile(layer,images,where){
   const node={...layer},id=where+'/'+(node.id||node.src||'group');
   if(node.src){
     node.image=images[node.src];
     if(!node.image)throw Error('Missing artwork '+id+' '+node.src);
     if(node.sheet){
       const {width,height,columns}=node.sheet,rows=Math.floor(node.image.height/height);
       if(!(columns>0&&rows>0&&width>0&&height>0&&columns*width<=node.image.width))throw Error('Invalid sheet '+id);
       node.count=columns*rows
     }
   }
   if(node.particles){
     const {stamp,paths}=node.particles;
     node.children=paths.map(({birth,life,...motion})=>({...stamp,...motion,from:birth,to:birth+life,origin:birth}))
   }
   if(node.children)node.children=node.children.map(l=>compile(l,images,id));
   if(node.mask)node.mask=compile(node.mask,images,id+' matte');
   return node
 }
 function create(scene,images){
   const {width:W,height:H}=scene;
   const out=surface(W,H),pool=[],shots=scene.shots.map(shot=>({...shot,layers:shot.layers.map(l=>compile(l,images,shot.id))}));
   function acquire(){
     const c=pool.pop()||surface(W,H);
     c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';
     c.clearRect(0,0,W,H);return c
   }
   function camera(c,cam,depth,t){
     if(!cam||!depth)return;
     const zoom=1+(value(cam.scale,t,1)-1)*depth,cx=cam.px??W/2,cy=cam.py??H/2;
     c.translate(cx,cy);c.rotate(-value(cam.rotation,t)*depth*RAD);c.scale(zoom,zoom);
     c.translate(-cx-Math.round(value(cam.x,t)*depth),-cy-Math.round(value(cam.y,t)*depth))
   }
   function paint(c,l,t){
     if(l.image){
       const img=l.image;
       let [x,y,w,h]=l.crop||[0,0,img.width,img.height];
       if(l.sheet){
         const i=value(l.cel,t,0,true);
         if(!Number.isInteger(i)||i<0||i>=l.count)throw RangeError('Bad cel '+i+' of '+l.src);
         const {width,height,columns}=l.sheet;
         x=i%columns*width;y=Math.floor(i/columns)*height;w=width;h=height
       }
       // A rotated crop from a large atlas can land on opposite sides of
       // a nearest-neighbor boundary after a seek in WebKit. Register the
       // final matrix on a fixed subpixel grid before sampling each layer.
       if(scene.registration){
         const m=c.getTransform(),r=v=>Math.round(v*scene.registration)/scene.registration;
         c.setTransform(r(m.a),r(m.b),r(m.c),r(m.d),r(m.e),r(m.f))
       }
       c.drawImage(img,x,y,w,h,0,0,l.width??w,l.height??h)
     }
     if(l.wash){
       c.save();c.setTransform(1,0,0,1,0,0);
       c.fillStyle=l.wash;c.fillRect(0,0,W,H);c.restore()
     }
     if(l.children)for(const child of l.children)layer(c,child,t,null)
   }
   function layer(c,l,time,cam){
     if(time<(l.from??-Infinity)||time>=(l.to??Infinity))return;
     const t=time-(l.origin||0),opacity=clip(value(l.opacity,t,1));
     if(!opacity)return;
     c.save();camera(c,cam,l.depth??1,time);
     const s=value(l.scale,t,1),sx=value(l.sx,t,1)*s,sy=value(l.sy,t,1)*s;
     c.translate(value(l.x,t),value(l.y,t));
     if(l.rotation)c.rotate(value(l.rotation,t)*RAD);
     if(l.shear)c.transform(1,0,value(l.shear,t),1,0,0);
     c.scale(sx,sy);c.translate(-(l.px||0),-(l.py||0));
     if(l.blend)c.globalCompositeOperation=l.blend;
     c.globalAlpha*=opacity;
     if(l.mask||l.silhouette||l.isolate){
       // Render the group on its own transparent plane. Masking and shadows
       // cannot erase earlier artwork or double-darken overlapping parts.
       const a=acquire(),m=c.getTransform();a.setTransform(m);paint(a,l,t);
       a.setTransform(1,0,0,1,0,0);
       if(l.silhouette){
         a.globalCompositeOperation='source-in';a.fillStyle=l.silhouette;a.fillRect(0,0,W,H)
       }
       if(l.mask){
         const b=acquire();b.setTransform(m);layer(b,l.mask,t,null);
         a.globalCompositeOperation=l.invert?'destination-out':'destination-in';a.drawImage(b.canvas,0,0);pool.push(b)
       }
       c.setTransform(1,0,0,1,0,0);c.drawImage(a.canvas,0,0);pool.push(a)
     }else paint(c,l,t);
     c.restore()
   }
   function expose(c,s,t){
     c.fillStyle=s.background||scene.background||'#090719';c.fillRect(0,0,W,H);
     for(const l of s.layers)layer(c,l,t,s.camera)
   }
   function render(frame){
     const at=locate(scene,frame),{index,time,local}=at,s=shots[index],tr=s.transition;
     expose(out,s,local);
     if(tr&&time<tr.frames){
       const u=clip(time/tr.frames);out.save();out.globalAlpha=1-u*u*(3-2*u);
       if(tr.type==='dissolve'&&index){
         const b=acquire(),prev=shots[index-1];
         expose(b,prev,(prev.offset||0)+Math.floor((prev.frames-1)*(prev.rate??1)));
         out.drawImage(b.canvas,0,0);pool.push(b)
       }else{out.fillStyle=tr.color||'#050411';out.fillRect(0,0,W,H)}
       out.restore()
     }
     const line=scene.captions?.find(([a,b])=>a<=frame&&frame<b);
     if(line)subtitles(out,W,H,line);
     return {canvas:out.canvas,shot:s.id,frame,local,speaker:line?.[2]||'',line:line?.[3]||''}
   }
   return {render,frames:frames(scene),canvas:out.canvas}
 }
 function subtitles(c,w,h,[,,actor,text]){
    const font=window.RidgeType,lines=text.split('\n');
    const ink={Pip:'#ffe18d',Venn:'#ffddbb',Sable:'#a2f6e9'}[actor]||'#fff7d8';
    const y=h-21-18*lines.length;
    c.save();
    const shade=c.createLinearGradient(0,y-43,0,h);shade.addColorStop(0,'#06041400');shade.addColorStop(1,'#060415ee');
    c.fillStyle=shade;c.fillRect(0,y-43,w,h-y+43);
    for(const [i,line] of lines.entries()){
      const x=Math.round((w-font.width(line))/2),top=y+18*i;
      for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1],[1,2]])font.draw(c,line,x+a,top+b,'#090513',1);
      font.draw(c,line,x,top,ink,1)
    }
    c.restore()
 }
 // Decode before anchoring. A single timeline drives stems, lines and effects.
 // Live preparation can finish late. Trim the heads instead of drifting.
 async function mix(ac,destination,scene,sources,options={}){
   const {fps}=scene, tracks=scene.audio||[],buffers=new Map();
   for(const {src} of tracks)if(!buffers.has(src)){
     if(!sources[src])throw Error('Missing recording '+src);
     const bytes=Uint8Array.from(atob(sources[src]),c=>c.charCodeAt(0));
     buffers.set(src,ac.decodeAudioData(bytes.buffer))
   }
   await Promise.all(buffers.values());
   if(ac.state==='closed')return;
   const bus=ac.createGain(),nodes=[],now=options.position?.()||0;
   const anchor=(options.offline?0:ac.currentTime+.012)-now;
   bus.connect(destination);
   for(const track of tracks){
     const start=(track.at||0)/fps,late=Math.max(0,now-start),offset=(track.trim||0)/fps+late;
     const clip=await buffers.get(track.src),length=Math.min(clip.duration-offset,((track.to??frames(scene))/fps)-start-late);
     if(length<=0)continue;
     const node=ac.createBufferSource(),fader=ac.createGain(),gain=fader.gain,when=anchor+start+late;
     node.buffer=clip;node.connect(fader);fader.connect(bus);
     gain.setValueAtTime(value(track.volume,(start+late)*fps,1),when);
     if(Array.isArray(track.volume))for(const [f,level] of track.volume)if(f/fps>start+late)gain.linearRampToValueAtTime(level,anchor+f/fps);
     node.start(when,offset,length);nodes.push(node)
   }
   return {anchor,voiced:tracks.some(t=>t.voice),stop(){
     if(ac.state==='closed')return;
     const t=ac.currentTime;bus.gain.setTargetAtTime(0,t,.008);
     for(const n of nodes)n.stop(t+.055)
   }}
 }
 return {create,mix,frames,locate,value}
})();
