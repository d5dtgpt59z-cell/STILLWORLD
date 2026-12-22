// Each edition carries its own recordings and attribution, including on file://.
const fs=require('node:fs'),path=require('node:path');
module.exports=function(practice=false){
 const root=__dirname, album=require('./album.json');
 const embed=file=>'data:audio/mpeg;base64,'+fs.readFileSync(path.join(root,file)).toString('base64');
 const library={};
 for(const [id,{title,start,end,page,use}] of Object.entries(album)){
   if(practice&&!['fight','boss','win','loss'].includes(id))continue;
   library[id]={title,start,end,page,use,src:embed('music/'+id+'.mp3')}
 }
 const effects={};
 for(const file of fs.readdirSync(path.join(root,'effects')).sort()){
   if(file.endsWith('.mp3'))effects[file.slice(0,-4)]=embed('effects/'+file)
 }
 const credit='Music composed by Jonathan Shaw (www.jshaw.co.uk), RPG Orchestral Essentials. Creative Commons Attribution 3.0, https://creativecommons.org/licenses/by/3.0/. Edited, normalized and looped for STILLWORLD. Track titles and original sources accompany each recording. Additional effects by Kenney and Peludo (RNAn), CC0.';
 return '// '+credit+'\nwindow.ScoreFiles='+JSON.stringify(library)+';\nwindow.EffectFiles='+JSON.stringify(effects)+';\n'
};
