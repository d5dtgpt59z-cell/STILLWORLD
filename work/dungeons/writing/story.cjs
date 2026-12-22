'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f,'utf8'),w={ChapterLines:{}}
w.window=w
for (const f of ['campaign.js','type.js','dungeons/story.js']) vm.runInNewContext(read(f), w, {filename:f})
const cast=vm.runInNewContext('('+read('game.js').match(/const speaker=\((\{[^}]+\})\)\[row/)[1]+')')
const roman='I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI'.split(' ')
const first={1:'VSP',16:'VP',2:'VSPM',3:'VSPMC',4:'VSPMCA',5:'VSPMCAG',6:'VSPMCAGJ',7:'VSPMCAGJ',8:'VP',9:'VSP',10:'VSPM',11:'VSPMC',12:'VSPMCAG9',13:'VSPMCAGJ9',14:'VSPMCAGJ9',15:'VSPMCAGJ'}
for (const file of ['fields','fields3','fields8','fields13','ends']) vm.runInNewContext(read('dungeons/'+file+'.js'),w)
const locations=Object.fromEntries(Object.entries(w.FieldPassages).map(([ch,[,,from,to]])=>[ch,from+' → '+w.FieldAtlas[ch].name+' → '+to]))
const notes=['# STILLWORLD · Along the way','## Field dialogue and discoveries','The sixteen passages below follow the party from the Copperworks to the last morning. Each has an arrival, a discovery off the main path and a departure. The short line beneath each discovery is the entry in the journal.','[Campaign guide](../README.md) · [The return journey](The-Road-Home-script.md) · [Personal quests](Personal-quests-script.md)']
const counts={lines:0,blocks:0,pages:0}
for(let i=1;i<=16;i++){
 const item=w.DeepLetters[i]
 assert(item.name.length<=20&&item.text.length<=50)
 notes.push('## '+roman[i-1]+' · '+w.StillCampaign.chapters[i-1].title,'*'+locations[i]+'*')
 for(const [beat,header] of [['In','Arrival'],['Find','Optional discovery · '+item.name],['Out','Departure']]){
   const key='deep'+i+beat,block=w.ChapterLines[key],lines=block.split('\n')
   assert(lines.length>=2&&lines.length<=4)
   notes.push('### '+header)
   counts.blocks++
   for(const row of lines){
     assert(/^[A-Z9][0-5] \S/.test(row)&&cast[row[0]]&&first[i].includes(row[0]),row)
     let hold='',n=1
     for(const word of row.slice(3).split(' ')){
       const next=hold?hold+' '+word:word
       if(w.RidgeType.width(next)>544){n++;hold=word}else hold=next
     }
     if(n>2) console.log('Long line',key,n,row)
     notes.push('**'+cast[row[0]]+'**  '+row.slice(3))
     counts.lines++
     counts.pages+=Math.ceil(n/2)
   }
   if(beat==='Find')notes.push('*Journal · '+item.text+'*')
 }
}
assert.equal(counts.blocks,48)
console.log(counts)
fs.writeFileSync('notes/Dungeon-script.md',notes.join('\n\n')+'\n')

