async options=>{
 'use strict';
 const {id,preview,endpoint,sound}=options,c=document.querySelector('canvas').getContext('2d',{alpha:false,willReadFrequently:true}),im={};
 await Promise.all(Object.entries(ArtFiles).map(async ([k,src])=>{
    const a=new Image();a.src=src;await a.decode();im[k]=a
 }));
 const film=ChapterCinema({c,im,road:OpeningView(c,im),keys:new Set(),reduced:false},id),frames=60*film.duration;
 async function send(data){
    const res=await fetch(endpoint,{method:'POST',body:new Blob(data)});if(!res.ok)throw Error('Data transfer failed')
 }
 if(sound){
   const ac=new OfflineAudioContext(2,film.duration*48000,48000);
   await ChapterMix(ac,ac.destination,id,true);
   const b=await ac.startRendering();
   const buf=new Float32Array(2*b.length),l=b.getChannelData(0),r=b.getChannelData(1);
   for(let j=0;j<b.length;j++){buf[2*j]=l[j];buf[2*j+1]=r[j]}
   for(let j=0;j<buf.length;j+=518400)await send([buf.slice(j,j+518400).buffer,new Uint8Array((518400-min(518400,buf.length-j))*4)]);
 }
 if(options.audioOnly)return {duration:film.duration};
 let queue=[],subtitles=[],line='',start=-1,actor='';
 function min(a,b){return Math.min(a,b)}
 for(let n=0;n<frames;n++){
   film.draw(n/60);
   const state=film.state();
   if(line!==state.line||actor!==state.speaker){
     if(line)subtitles.push([start,n,actor,line]);start=n;line=state.line;actor=state.speaker
   }
   if(!preview||n%60===30){
      queue.push(c.getImageData(0,0,960,540).data);
      if(queue.length===6){await send(queue);queue=[]}
   }
 }
 if(line)subtitles.push([start,frames,actor,line]);
 if(queue.length)await send(queue);
 return {id,title:film.title,frames,duration:film.duration,subtitles}
}
