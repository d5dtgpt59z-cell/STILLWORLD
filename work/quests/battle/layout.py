from edit import *
edit('combat/puppet.js',[
("// Each caller owns its pose cache", (d/'armor.js').read_text()+"// Each caller owns its pose cache"),
("   if(window.GuardianArt?.plates[id])", "   if(BellBattle.rules.quests[id])return TrialRig(im,id,{step,ramp,hold,clamp,mix});\n   if(window.GuardianArt?.plates[id])"),
("const guardian=BellBattle.rules.guardians[id]","const guardian=BellBattle.rules.champions[id]"),
("['tug','sap','auger','express','deadbolt']","['tug','sap','auger','express','deadbolt','mallet','wick','kickback','dredge']"),
("+(postal&&act?a.key:'')", "+((postal||guardian)&&act?a.key:'')"),
("k===1||k===2?postal?a.key:'borrow':''", "k===1||k===2?postal||guardian?a.key:'borrow':''")])
edit('combat/guardians.js',[
("function rig(im,id,{hold,ramp})","function rig(im,id,{hold,ramp},accent)"),
("const tint=BellBattle.rules.guardians[id].tint", "const tint=accent||BellBattle.rules.guardians[id].tint")])
edit('combat/field.js',[
("const stance=keeper?", "const stance=BellBattle.rules.quests[id]?.pattern[0][0]||(keeper?"),
("?'stamp':'night';","?'stamp':'night');")])
edit('combat/scene.js',[
("const guardian=BellBattle.rules.guardians[room]", "const guardian=BellBattle.rules.champions[room]"),
(" governor:{width:507,", """ vow0:{width:513,reach:221,anchors:{vow0:[225,225,375,230,249,125,372,419]}},
 vow1:{width:436,reach:201,anchors:{vow1:[211,228,350,217,228,131,372,347]}},
 vow2:{width:438,reach:199,anchors:{vow2:[218,226,368,220,249,121,374,386]}},
 vow3:{width:443,reach:208,anchors:{vow3:[216,225,352,213,237,114,374,340]}},
 vow4:{width:445,reach:195,anchors:{vow4:[212,215,363,214,242,117,374,351]}},
 vow5:{width:492,reach:219,anchors:{vow5:[216,211,381,212,261,124,371,429]}},
 vow6:{width:456,reach:192,anchors:{vow6:[226,235,357,240,233,123,374,366]}},
 vow7:{width:421,anchors:{vow7:[204,219,345,216,229,133,373,346]}},
 governor:{width:507,""")])
edit('combat/practice.js',[
("    if(['postmaster','leviathan','briar','diver','conductor','bailiff','sentinel','archive'].includes(id))return false;", "    if(id==='postmaster'||BellBattle.rules.champions[id])return false;")])
edit('combat/guide.js', [("const {foes,moves,guardians,guardianMoves,","const {foes,moves,champions:guardians,guardianMoves,")])
edit('encounter.js',[
("const guardian=BellBattle.rules.guardians[id];", "const guardian=BellBattle.rules.champions[id];"),
("   if(guardian)return", "   if(s.quest)return s.quest.tip;\n   if(guardian)return"),
("     command:game?.list()[selected]?.key||'',target,", """     command:game?.list()[selected]?.key||'',commandName:game?.list()[selected]?.name||'',
     signatures:s?.team.map(p=>p.signature?.name||null),actionName:a?.title||'',quest:s?.quest?.name||null,target,""")])
