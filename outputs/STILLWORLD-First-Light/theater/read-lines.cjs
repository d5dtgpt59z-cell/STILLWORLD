// Optional rebuilding step after replacing cinema/voices.js. Measure
// two-frame syllable exposures, then let the actor sheet choose the vowel.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const w={};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../cinema/voices.js'),'utf8'),{window:w});
const envelopes={};
for(const [id,data] of Object.entries(w.FilmVoices)){
 const bytes=cp.execFileSync('ffmpeg',['-loglevel','error','-i','pipe:0','-ac','1','-ar','48000','-f','s16le','pipe:1'],{input:Buffer.from(data,'base64'),maxBuffer:8*1024*1024});
 const list=envelopes[id]=[];
 for(let start=0;start<bytes.length;start+=4000){
   let sum=0;
   for(let i=start;i<Math.min(bytes.length,start+4000);i+=2)sum+=bytes.readInt16LE(i)**2;
   list.push(Math.round(100*Math.sqrt(sum/2000)/32768))
 }
}
fs.writeFileSync(path.join(__dirname,'performance.js'),'window.SpeechLevels='+JSON.stringify(envelopes)+';\n');
