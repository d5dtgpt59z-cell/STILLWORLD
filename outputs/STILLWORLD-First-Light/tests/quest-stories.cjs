// Run with --write to refresh the author's dialogue book.
'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const source=p=>path.join(__dirname,'..',p),read=p=>fs.readFileSync(source(p),'utf8');
const {BellBattle:{rules:B}}=require('../combat/battle.js');
const {TrailGrowth:G}=require('../combat/growth.js');
const cast=vm.runInNewContext('('+read('game.js').match(/const speaker=\((\{[^}]+\})\)\[row/)[1]+')');
const w={ChapterLines:{}};
w.window=w;
vm.runInNewContext(read('quests/stories.js'),w);
const out=['# STILLWORLD · Personal quests', '## Dialogue and alternate endings',
 'The eight outings can be played in any order once their travelers return. Both answers are printed here. Each pair leads to one shared film and changes a conversation on the morning round.',
 '[Quest guide](Personal-quests.md) · [The morning round](The-Road-Home-script.md) · [Film cues](../theater/README.md)'];
const hooks={dBoots:'Boots at the blue door',dSurvey:'The survey',dBreakfast:'Breakfast',dStone:'The missing stone',dMusicians:'The reed',dCircle:'The garden',dClerk:'The night clerk'};
const report={quests:[],lines:0,answers:0};
function print(block){
  for(const line of block.split('\n')){
    assert(cast[line[0]]&&/^[A-Z9][0-9] \S/.test(line),line);
    out.push('**'+cast[line[0]]+'**  '+line.slice(3));
    report.lines++;
  }
}
const chapters=['IX','IX','IX','X','XI','XI','XII','XIII'];
assert.equal(w.PersonalStories.length,8);
for(const [i,q] of w.PersonalStories.entries()){
  const id='vow'+i,hero=B.party[i][0],boss=B.quests[id],title=q.title;
  assert.equal(q.id,id);
  assert.equal(boss.hero,i);
  assert(hooks[q.where]&&read('sequel/morning.js').includes(q.where+':'));
  assert(read('quests/films.js').includes("film("+i+",'"+title+"'"));
  out.push('## '+hero+' · '+title,'**From Chapter '+chapters[i]+'** · '+q.place,'*'+q.hook+'*');
  if(q.before){
    for(const on of [true,false]){
      out.push('*'+(i===6?(on?'The coach':'Kit’s bed'):(on?'The initial':'The line'))+'*');
      print(w.ChapterLines[q.before(()=>on)]);
    }
  }
  print(q.start);
  out.push('### The puzzle opens');
  print(q.solved);
  out.push('### After defeating '+boss.name,'**'+G.weapons[i].name+'** · '+B.signatures[i].name);
  print(q.won);
  out.push('### '+q.question);
  assert.equal(new Set(q.answers).size,2);
  assert.equal(new Set(q.echo).size,2);
  for(const j of [0,1]){
    out.push('**'+q.answers[j]+'**');
    print(q.response[j]);
    report.answers++;
  }
  out.push('### After the film');
  print(q.end);
  out.push('### Chapter XVI · '+hooks[q.where]);
  for(const j of [0,1]){
    assert.equal(q.echo[j],w.ChapterLines[id+'echo'+j]);
    out.push('**'+q.answers[j]+'** · *'+q.keeps[j]+'*');
    print(q.echo[j]);
  }
  report.quests.push({id,hero,title,chapter:chapters[i],place:q.place,boss:boss.name,weapon:G.weapons[i].name,skill:B.signatures[i].name});
}
const file='notes/Personal-quests-script.md',book=out.join('\n\n')+'\n';
if(process.argv.includes('--write'))fs.writeFileSync(source(file),book);
assert.equal(read(file),book,'Run node tests/quest-stories.cjs --write after dialogue edits');
report.passed=true;
console.log(JSON.stringify(report,null,2));
