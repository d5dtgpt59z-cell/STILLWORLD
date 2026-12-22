'use strict';
(function rebuild(){
 const fs=require('node:fs'),path=require('node:path'),read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
 const src=read('index.html').replace('\n<script src="compact/world.js"></script>','');
 const html=src.replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{
   const code=read(file)+(file==='assets.js'?read('compact/world.js'):'');
   return '<script>\n'+code.replace(/<\/script/gi,'<\\/script')+'\n</script>'
 });
 const dest=path.resolve(process.argv[2]||path.join(__dirname,'STILLWORLD-First-Light.html'));
 fs.writeFileSync(dest,html);
 console.log(dest,Buffer.byteLength(html),'bytes')
})();
