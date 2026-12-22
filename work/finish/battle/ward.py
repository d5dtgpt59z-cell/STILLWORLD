from rewrite import *
edit('combat/guide.js', [('const shift=guardians[id]?.5:', 'const shift=guardians[id] ? .5 : ')])
edit('combat/battle.js', [
('''   p.guard=false;
   if(absorbed){''','''   p.guard=false;
   // A well-timed Guard still opens the clock or tips the scales if
   // Dew's ward absorbs every point of the remaining impact.
   const key=e.intent.key;
   if(guarded&&key==='weigh')expose(e,3);
   if(guarded&&(key==='tug'||key==='shelter'))expose(e,2);
   if(absorbed){'''),
('''   const key=e.intent.key,borrow=['borrow','halt','tug','shelter'].includes(key);
   if(guarded&&key==='weigh')expose(e,3);''','''   const borrow=['borrow','halt','tug','shelter'].includes(key);'''),
("if(guarded&&(borrow||e.id==='slag'", "if(guarded&&(key==='borrow'||key==='halt'||e.id==='slag'")])
