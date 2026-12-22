// A portable, editable source edition with the exact shipping art and sound.
// No codecs or master images are needed to reassemble it.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const output=path.resolve(root,'../../work/compact/kit/STILLWORLD-Compact');
const put=(file,data)=>{
 const p=path.join(output,file);
 fs.mkdirSync(path.dirname(p),{recursive:true});
 fs.writeFileSync(p,data)
};
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('index.html');
const inline=fs.readFileSync(process.argv[2]||path.join(root,'../STILLWORLD-First-Light.html'),'utf8');
assert(inline.includes('window.TilePack='),'Use an offline tile build');
const scripts=[...html.matchAll(/<script src="([^"]+)"><\/script>/g)];
const tags=[...inline.matchAll(/<script>\n([\s\S]*?)\n<\/script>/g)];
assert.equal(scripts.length,tags.length);
for(let i=0;i<scripts.length;i++){
 const file=scripts[i][1],js=tags[i][1];
 if(!['assets.js','audio/bank.js','cinema/voices.js','theater/stems.js'].includes(file))assert.equal(js,read(file).replace(/<\/script/gi,'<\\/script'),file);
 if(file==='assets.js'){
   const world=read('compact/world.js');
   assert(js.endsWith(world));
   put('compact/world.js',world);
   put(file,js.slice(0,-world.length))
 }else put(file,js)
}
for(const file of ['compact/stamps.js','compact/stamps.json','notes/Tiles.html','pause/OFL.txt','audio/CREDITS.md','audio/effects.md','audio/album.json','STILLWORLD-Game-Bible.md']){
 put(file,read(file))
}
const art='<script src="assets.js"></script>';
const pair=art+'\n<script src="compact/world.js"></script>';
put('index.html',html.replace(art,pair));
put('notes/Tiles.html',read('notes/Tiles.html').replace('<script src="../assets.js"></script>','<script src="../assets.js"></script>\n<script src="../compact/world.js"></script>'));
put('README.md',read('compact/portable.md'));
function rebuild(){
 const fs=require('node:fs'),path=require('node:path'),read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
 const src=read('index.html').replace('\n<script src="compact/world.js"></script>','');
 const html=src.replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{
   const code=read(file)+(file==='assets.js'?read('compact/world.js'):'');
   return '<script>\n'+code.replace(/<\/script/gi,'<\\/script')+'\n</script>'
 });
 const dest=path.resolve(process.argv[2]||path.join(__dirname,'STILLWORLD-First-Light.html'));
 fs.writeFileSync(dest,html);
 console.log(dest,Buffer.byteLength(html),'bytes')
}
put('build.cjs',"'use strict';\n("+rebuild.toString()+')();\n');
console.log('Prepared',scripts.length,'modules in',output);
