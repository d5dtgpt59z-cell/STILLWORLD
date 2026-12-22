// node dungeons/preview.cjs                    Rebuild from the 16 bundled saves.
// node dungeons/preview.cjs --import <folder>  Copy clean 1.json … 16.json captures.
// During capture only, append --partial to try the available fields (include 2).
// FieldPreview.html uses the same local assets as index.html. No server needed.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const {values:args}=require('node:util').parseArgs({options:{
 import:{type:'string'},partial:{type:'boolean'}
}});
const root=path.resolve(__dirname,'..'),starts=path.join(__dirname,'starts');
const source=args.import===undefined?starts:path.resolve(args.import);
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const data={window:{}};
for(const file of ['campaign.js','dungeons/fields.js'])vm.runInNewContext(read(file),data);
const {StillCampaign,FieldPassages}=data.window;
const captures={},files={};
for(const {number:n,stage} of StillCampaign.chapters){
 const name=n+'.json',file=path.join(source,name);
 if(args.partial&&!fs.existsSync(file))continue;
 const raw=fs.readFileSync(file,'utf8'),save=JSON.parse(raw);
 const field=(n===1?save.copper:save.grove)?.field;
 const [from,to]=FieldPassages[n];
 assert(save.version===1&&save.stage===(n===1?'copper':stage)&&save.flags&&
        Number.isFinite(save.elapsed)&&Number.isFinite(save.growth?.xp),name+' is not a chapter '+n+' save');
 assert(field?.active&&field.entered&&!field.through&&!field.heard&&
        field.home?.room===from&&field.gate?.room===to&&
        Number.isFinite(field.x)&&Number.isFinite(field.y),name+' is not at the first field dialogue');
 captures[n]=save;
 files[name]=raw
}
assert(captures[2],'The Lantern Grove capture (2.json) is required');
assert(args.partial||Object.keys(captures).length===16,'A complete preview requires all 16 fields');

const mainKey='magnusoft.stillworld.minute.1',previewKey='magnusoft.stillworld.preview.field.1.';
const init=`const fieldStarts=${JSON.stringify(captures).replaceAll('<','\\u003c')};
function selectedField(){
 const id=location.hash.slice(1);
 return /^(?:[1-9]|1[0-6])$/.test(id)&&fieldStarts[id]?Number(id):2
}
const fieldNumber=selectedField(),fieldName=FieldAtlas[fieldNumber].name;
document.title='STILLWORLD · '+fieldName+' · Field preview';
document.querySelector('main').setAttribute('aria-label','STILLWORLD, '+fieldName+' preview');
window.addEventListener('hashchange',()=>{if(selectedField()!==fieldNumber)location.reload()});`;
const boot=read('game.js')
 .replace("'use strict';",()=>"'use strict';\n"+init)
 .replace("'"+mainKey+"'","'"+previewKey+"'+fieldNumber")
 .replace(/function fresh\(\)\{[^]*?\n\}/,()=>`function fresh(){
 inQuick=0;
 const entry=structuredClone(fieldStarts[fieldNumber]);
 go(entry.stage,entry)
}`)
 .replace('Start over and replace the main save?','Restart this preview and replace its save?');
assert(boot.includes(init)&&boot.includes('go(entry.stage,entry)')&&
       boot.includes(previewKey)&&!boot.includes(mainKey)&&!/<\/script/i.test(boot));
new vm.Script(boot);
const page=read('index.html')
 .replace(/<title>.*?<\/title>/,'<title>STILLWORLD · Field preview</title>')
 .replace('STILLWORLD, Chapters One through Sixteen','STILLWORLD, field preview')
 .replace('Start begins the story.','Start opens the selected field in a separate preview save.')
 .replace('<script src="game.js"></script>',()=>'<script>\n'+boot+'\n</script>');
assert(page.includes(previewKey)&&!page.includes(mainKey));
if(args.import!==undefined){
 fs.mkdirSync(starts,{recursive:true});
 for(const [file,raw] of Object.entries(files))fs.writeFileSync(path.join(starts,file),raw)
}
fs.writeFileSync(path.join(root,'FieldPreview.html'),page);
console.log('FieldPreview.html · chapters '+Object.keys(captures).join(', '));
