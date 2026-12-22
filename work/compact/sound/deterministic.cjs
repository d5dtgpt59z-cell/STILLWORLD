const fs=require('fs'),crypto=require('crypto'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const script=path.resolve('../../../outputs/STILLWORLD-First-Light/compact/sound.cjs');
const folder=fs.mkdtempSync(path.resolve('./verification-'));
const source=fs.readFileSync(script,'utf8').replace("path.resolve(root, '../../work/compact/sound/cache')",JSON.stringify(folder));
const context={module:{exports:{}},Buffer,__dirname:path.dirname(script),require:require('node:module').createRequire(script)};
vm.runInNewContext(source,context);
const pack=context.module.exports;
for(const n of ['bank','stems','voices']){
 const bytes=Buffer.from(n==='bank'?pack():pack.extra(n==='stems'?'theater/stems.js':'cinema/voices.js'));
 const hash=crypto.createHash('sha256').update(bytes).digest('hex');
 const original=fs.readFileSync(n+'.js');
 assert.ok(bytes.equals(original));console.log(n,bytes.length,'byte-identical SHA-256',hash);
}
console.log('New encodings',fs.readdirSync(folder).length);
fs.rmSync(folder,{recursive:true});
