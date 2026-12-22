const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const root=path.resolve('../../../outputs/STILLWORLD-First-Light');
const sound=require(root+'/compact/sound.cjs');
const window={};
let total=0,orig=0;
for(const file of ['audio/bank.js','theater/stems.js','cinema/voices.js']) {
 const now=file==='audio/bank.js'?sound():sound.extra(file);
 const bytes=Buffer.byteLength(now), before=fs.statSync(root+'/'+file).size;
 console.log(file,before,'=>',bytes,bytes/2**20,'MiB');total+=bytes;orig+=before;
 fs.writeFileSync(path.basename(file),now);
 eval(now);
}
console.log('total',orig,'=>',total, total/2**20,'MiB');
const old={};require('vm').runInNewContext(fs.readFileSync(root+'/audio/bank.js','utf8'),{window:old});
assert.equal(JSON.stringify(old.EffectFiles),JSON.stringify(window.EffectFiles));
for (const [id,v] of Object.entries(old.ScoreFiles)){
 const {src,...metadata}=v;
 const {src:opus,...copy}=window.ScoreFiles[id];
 assert.equal(JSON.stringify(copy),JSON.stringify(metadata));
}
for (const key of ['TheaterAudio','FilmVoices','ScoreFiles','EffectFiles']) console.log(key,Object.keys(window[key]).length);
