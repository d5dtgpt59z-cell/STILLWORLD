from edit import *
edit('combat/puppet.js',[
("const copy=Object.create(im);\n   copy[base]=sheets[id];","const copy=Object.create(im,{[base]:{value:sheets[id]}});"),
("x=mix(x,heavy?dest[0]-(boss?.reach??128):x+(ray?29:42),drive)", """// The trial beasts cast along the lane. Keep them clear of
         // the lead traveler even when the spell targets a back slot.
         const front=guardian?.hero!=null?min(dest[0],slots[0][0]):dest[0];
         x=mix(x,heavy?front-(boss?.reach??128):x+(ray?29:42),drive)""")])
edit('encounter.js',[
("const opener=!!guardian", """const defendFirst=guardian?.hero===6||guardian?.hero===7;
 const opener=!!guardian"""),
("selected=opener?1:0;note=''","selected=defendFirst?2:opener?1:0;note=''"),
("memory[actor]=resume?", """memory[actor]=defendFirst&&!used[actor]&&actor===0&&index===2?1:resume?""")])
edit('tests/quest-battle.cjs',[("assert.equal(first.commandName,party[i][6]);","assert.equal(first.commandName,i>=6?'Guard':party[i][6]);")])
edit('combat/hud.js',[("2   Return the tariff","2   Redirect Tariff"),("2   Build the crab","2   Construct the crab")])
