from pathlib import Path
p=Path('game.js')
s=Path('../../work/ii/oldgame.js').read_text()
def sub(a,b):
 global s
 assert a in s,a
 s=s.replace(a,b,1)
sub("'wire','end']", "'wire','end','bough']")
sub("'The copper line','The Seventh Minute']", "'The copper line','The Seventh Minute','The Lantern Grove']")
sub('let settings=get',"""// The title shortcut has its own journal. Only the Copper Lift carries a main game here.
const quickKey=storageKey+'.grove';
let quick=get(quickKey),inQuick=false;
if(!valid(quick)||quick.stage!=='bough')quick=null;
let settings=get""")
sub(' return known',""" if(flag('saw_warden'))known.push('warden');
 return known""")
sub(' memory={version:1,stage,', ' const next={version:1,stage,grove:scene?.snapshot?.(),')
sub(' put(storageKey,memory)',""" if(inQuick){quick=next;put(quickKey,quick)}
 else {memory=next;put(storageKey,memory)}""")
sub('function fresh(){','''function shortcut(){
 if(memory?.stage==='end'){go('bough',memory);return}
 if(memory?.stage==='bough'){go('bough',memory);return}
 inQuick=true;
 if(quick){go('bough',quick);return}
 flags={joined:true,taken:false,quick:true};growth=TrailGrowth.restore();
 seed=crypto.getRandomValues(new Uint32Array(1))[0];tide={};elapsed=0;go('bough')
}
function fresh(){
 inQuick=false;''')
sub("if(stage==='title'){music.cue('reset')}", """if(stage==='title'){inQuick=false;music.cue('reset')}
 else if(stage==='bough'){
    TrailGrowth.beginChapter(growth);
    scene=LanternGrove(api,growth,seed,resume?.grove);
    scene.begin()
 }""")
sub("function storyPages(key){","""function groveBattle(q,finish){
 moveFocus();foe=q;
 const encounter=Object.create(api);
 encounter.done=({won})=>{
   combat.destroy();combat=null;foe=null;moveFocus();mix();finish(won)
 };
 combat=SliceEncounter(encounter,q.kind,false);mix()
}
function storyPages(key){""")
sub("P:'Pip'", "P:'Pip',M:'Morrow',T:'Tansy',O:'Olin',B:'Bryn'")
sub('  reward,bonuses:',"""  fight:groveBattle,book:mode=>{teamBook.open(false,mode);pause(true,3)},
  home:()=>go('title'),checkpoint:save,
  get lineKey(){return dialogue?.pages[dialogue.page]?.key},
  reward,bonuses:""")
sub("+'          E   Title screen'", "+'     E   Chapter Two     X   Title'")
sub("memory.stage==='end'?'View chapter ending'","memory.stage==='end'?'Continue to Chapter Two'")
sub("   const y=options.length>1?391:416;", """   const y=options.length>1?354:386;
   const shortcutName=memory?.stage==='bough'||memory?.stage==='end'||quick?'Resume':'Start';
   if(!overlay)center('2    '+shortcutName+' Chapter Two    ·    The Lantern Grove',455,sea,1);""")
sub("if(overlay)return overlay.kind", "if(overlay&&stage==='bough')return overlay.title;\n if(overlay)return overlay.kind")
sub("'Press E to return to the title.'","'Press E for The Lantern Grove.'")
sub("const here=places[route.indexOf(stage)];", "const here=scene?.place?.()||places[route.indexOf(stage)];")
sub('   const rows=[','   const rows=scene?.notes?.()||[')
sub("+' / 6 creatures'", "+(stage==='bough'?' / 7 creatures':' / 6 creatures')")
sub("checkpoint:memory?.stage||null","checkpoint:(inQuick?quick:memory)?.stage||null,quick:inQuick")
sub("const w=RidgeType.width(notice)+46,y=isRoad(stage)?95:17;","const w=RidgeType.width(notice)+46,y=stage==='bough'?74:isRoad(stage)?95:17;")
sub("   if(memory&&direction(k))","   if(k==='Digit2'){shortcut();return}\n   if(memory&&direction(k))")
sub('go(memory.stage,memory);',"go(memory.stage==='end'?'bough':memory.stage,memory);")
sub("else if(stage==='end'){if(ok(k))go('title')}","else if(stage==='end'){if(ok(k))go('bough');else if(k==='KeyX')go('title')}")
sub("if(isTown(stage)||stage==='register'", "if(stage==='bough')scene.ambient(dt);\n   else if(isTown(stage)||stage==='register'")
p.write_text(s)
