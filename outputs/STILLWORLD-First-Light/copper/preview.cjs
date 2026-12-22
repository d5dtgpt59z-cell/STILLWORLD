// Run with node copper/preview.cjs. This small local entry uses the same assets
// and scripts as index.html. Its copy of the bootstrap has a separate journal.
// entry.json was captured at the first Shift Hall dialogue in a fresh journey.
// Only elapsed time was reset. The campaign and standalone build never load it.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const save=JSON.parse(read('copper/entry.json'));
assert(save.stage==='copper'&&save.copper.room==='cwHall'&&save.growth.xp===90&&!save.growth.clears.stoker);
const mainKey='magnusoft.stillworld.minute.1',previewKey='magnusoft.stillworld.preview.copper.1';
const js=read('game.js');
const boot=js.replace(mainKey,previewKey)
 .replace(/function fresh\(\)\{[^]*?\n\}/,()=>`function fresh(){
 inQuick=0;
 go('copper',${JSON.stringify(save)})
}`);
assert(boot.includes(previewKey)&&!boot.includes(mainKey)&&boot.includes("go('copper',{\"version\":1,"));
assert(!boot.includes('</script'));
const page=read('index.html')
 .replace(/<title>.*?<\/title>/,'<title>STILLWORLD · Copperworks · Separate preview</title>')
 .replace('STILLWORLD, Chapters One through Eight','STILLWORLD, Copperworks preview')
 .replace('Start begins the story.','Start opens Shift Hall in a separate save.')
 .replace('<script src="game.js"></script>',()=>'<script>\n'+boot+'\n</script>');
assert(page.includes(previewKey));
fs.writeFileSync(path.join(root,'Copperworks.html'),page);

