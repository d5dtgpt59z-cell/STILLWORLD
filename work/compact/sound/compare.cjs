const fs=require('fs'),cp=require('child_process'),path=require('path'),assert=require('assert/strict');
const root=path.resolve('../../../outputs/STILLWORLD-First-Light');
const bank={};
for(const s of ['bank','stems','voices'])require('vm').runInNewContext(fs.readFileSync(s+'.js','utf8'),{window:bank});
const statistics=[];
function pcm(file,rate){
 const b=cp.execFileSync('ffmpeg',['-v','error','-nostdin','-i',file,'-ar',String(rate),'-ac','1','-f','f32le','pipe:1'],{maxBuffer:100*2**20});
 return new Float32Array(b.buffer,b.byteOffset,b.length/4);
}
function compare(group,id,source,actual,rate){
 const file='current.webm';
 fs.writeFileSync(file, Buffer.from(actual,'base64'));
 const src=pcm(source,rate),dst=pcm(file,rate);
 let a=0,b=0,ab=0,err=0,peak=0;
 const n=Math.min(src.length,dst.length);
 for(let i=0;i<n;i++) {
  const x=src[i],y=dst[i];a+=x*x;b+=y*y;ab+=x*y;err+=(x-y)**2;peak=Math.max(peak,Math.abs(y))
 }
 const row={group,id,lengthDelta:dst.length-src.length,RMS_dB:10*Math.log10(b/a),correlation:ab/Math.sqrt(a*b),snr:10*Math.log10(a/err),peak};
 statistics.push(row);
}
for(const [id,track] of Object.entries(bank.ScoreFiles)){
 const data=track.src.split(',')[1]; const bytes=Buffer.from(data,'base64');
 assert(bytes.includes(Buffer.from('Jonathan Shaw'))&&bytes.includes(Buffer.from(track.page))&&bytes.includes(Buffer.from(track.title)));
 compare('music',id,path.join(root,'audio','music',id+'.mp3'),data,32000);
}
for(const [s,name] of [['theater/stems','TheaterAudio'],['cinema/voices','FilmVoices']]){
 const masters={};require('vm').runInNewContext(fs.readFileSync(path.join(root,s+'.js'),'utf8'),{window:masters});
 assert.deepEqual(Object.keys(masters[name]),Object.keys(bank[name]));
 for(const [id,src] of Object.entries(masters[name])){
  fs.writeFileSync('current.mp3',Buffer.from(src,'base64'));
  compare(name,id,'current.mp3',bank[name][id],48000);
 }
}
console.log(statistics.length);
for(const group of ['music','TheaterAudio','FilmVoices']){
 const stats=statistics.filter(x=>x.group===group);
 console.log(group,stats.length,'max Δsamples',Math.max(...stats.map(x=>Math.abs(x.lengthDelta))),'RMS max ΔdB',Math.max(...stats.map(x=>Math.abs(x.RMS_dB))), 'min corr',Math.min(...stats.map(x=>x.correlation)),'max peak', Math.max(...stats.map(x=>x.peak)));
}
fs.writeFileSync('compare.json',JSON.stringify(statistics,null,2));
