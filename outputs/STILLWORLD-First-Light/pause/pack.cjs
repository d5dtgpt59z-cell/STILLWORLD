// Keep the same headline face in the source and the single file edition,
// even when a browser blocks cross-file fonts on file:// pages.
const fs=require('node:fs');
const data=fs.readFileSync(__dirname+'/BodoniModa-Black.ttf').toString('base64');
const license=fs.readFileSync(__dirname+'/OFL.txt','utf8');
fs.writeFileSync(__dirname+'/lettering.js','/* '+license+' */\n'+
  "window.PauseLettering=new FontFace('SWBodoni',Uint8Array.from(atob('"+data+"'),c=>c.charCodeAt(0)));\n"+
  "document.fonts.add(PauseLettering);\nPauseLettering.load().catch(()=>{});\n");

