from pathlib import Path
d=Path('../../work/ii/nell')
s=(d/'growth.js').read_text()
s=s.replace('const links=[','const harborStock=[0,3,6];\nconst links=[')
s=s.replace('function member(p,i){return Number.isInteger(i)&&i>=0&&i<p.skills.length}', '''function partySize(p){return p.harbor&&!p.pipJoined?2:p.skills.length}
function member(p,i){return Number.isInteger(i)&&i>=0&&i<partySize(p)}
function supplyPack(p){
 Object.assign(p,{stock:0,trades:[],lineup:[0,1,2],pack:[],weapon:[-1,-1,-1],armor:[-1,-1,-1]})
}
// The same 65 coins fund either route. Nell advances part of the purse.
function openHarbor(p){
 if(p.harbor||p.chapter2)return false;
 supplyPack(p);
 p.harbor=true;p.pipJoined=false;p.coins+=45;return true
}
function joinPip(p){
 if(!p.harbor||p.pipJoined)return false;
 p.pipJoined=true;return true
}''')
s=s.replace(''' Object.assign(p,{chapter2:true,coins:p.coins+65,stock:0,grants:{},trades:[],
   lineup:[0,1,2],pack:[],weapon:[-1,-1,-1],armor:[-1,-1,-1]});''',''' if(p.harbor)joinPip(p);else supplyPack(p);
 p.chapter2=true;p.grants={};p.coins+=p.harbor?20:65;''')
s=s.replace(' if(saved.chapter2===true){',''' if(saved.harbor===true){
   openHarbor(p);
   if(saved.pipJoined===true)joinPip(p)
 }
 if(saved.chapter2===true){''')
s=s.replace('if(p.chapter2){\n   // Positive', 'if(p.pack){\n   // Positive')
s=s.replace('for(const kind of p.chapter2?', 'for(const kind of p.pack?')
s=s.replace('if(p.chapter2)receipt.coins=coins','if(p.pack)receipt.coins=coins')
s=s.replace("}else if(!p.chapter2||!['weapon','armor']", "}else if(!p.pack||!['weapon','armor']")
s=s.replace(" if(!p.chapter2||!Number.isInteger(id)", " if(!p.pack||!p.chapter2&&!harborStock.includes(id)||!Number.isInteger(id)")
s=s.replace(" if(!p.chapter2||!Number.isInteger(slot)", " if(!p.pack||!Number.isInteger(slot)")
s=s.replace(" if(p.chapter2)for(const kind of ['weapon'", " if(p.pack)for(const kind of ['weapon'")
s=s.replace(' beginChapter,recruit,grant,active,', ' openHarbor,joinPip,partySize,harborStock,beginChapter,recruit,grant,active,')
Path('combat/growth.js').write_text(s)
s=(d/'party.js').read_text()
s=s.replace(" let i=0,row=1", """ const catalog=G.wares.map((_,id)=>id);
 const isShop=()=>mode==='shop'||mode==='harbor';
 const stock=()=>mode==='harbor'?G.harborStock:catalog;
 let i=0,row=1""")
s=s.replace("if(page==='shop')i=0;", "if(isShop())i=0;")
s=s.replace("const count=side?p.pack.length:G.wares.length;", "const count=side?p.pack.length:stock().length;")
s=s.replace("const a=G.wares[side?p.pack[row]:row];", "const id=(side?p.pack:stock())[row],a=G.wares[id];")
s=s.replace('G.canBuy(p,row,i)', 'G.canBuy(p,id,i)').replace('G.buy(p,row,i)','G.buy(p,id,i)')
s=s.replace('p.skills.length','G.partySize(p)')
s=s.replace('if(!member(p))i=0;', 'syncHero(p);')
s=s.replace("if(mode==='shop')", "if(isShop())")
s=s.replace("counter={side,row};", "counter={side,row,mode};")
s=s.replace("open(readOnly,'shop');i=hero;", "open(readOnly,prev.mode);i=hero;")
s=s.replace("if(p.chapter2&&['Digit1'", "if(p.pack&&G.partySize(p)>2&&['Digit1'")
s=s.replace('function member(p){return i<G.partySize(p)}',"""function syncHero(p){
   if(i>=G.partySize(p))i=0;
   if(G.partySize(p)===2&&mode==='training')selectPage(readOnly,'gear')
 }""")
s=s.replace("const shop=mode==='shop'&&im.tansyShop;", "const shop=mode==='harbor'?(im.chandlery||im.bay):mode==='shop'&&im.tansyShop;")
s=s.replace("words('Tansy’s counter',69", "words(mode==='harbor'?'Nell’s chandlery':'Tansy’s counter',69")
s=s.replace("}else if(p.chapter2){", """}else if(G.partySize(p)===2){
     words('Gear',69,49,gold,2);words('Tab   Switch hero',280,49,blue);wallet(p)
   }else if(p.pack){""")
s=s.replace("const fromPack=side===1,count=fromPack?p.pack.length:G.wares.length;\n   const a=G.wares[fromPack?p.pack[row]:row],", "const fromPack=side===1,list=fromPack?p.pack:stock(),count=list.length;\n   const id=list[row],a=G.wares[id],")
s=s.replace("wrap('Tansy buys spare weapons and armor for half the price you paid.'", "wrap('Spare weapons and armor sell for half the price you paid.'")
s=s.replace("const b=G.wares[fromPack?p.pack[j]:j]", "const b=G.wares[list[j]]")
s=s.replace("   const owner=fromPack&&a?", """   if(!fromPack&&mode==='harbor'){
     box(72,293,395,1,line);
     words('Lantern Bay',72,313,gold,2);
     wrap('“That grip fits over the old one. You can take it off again when the leather dries.”',72,349,386,mist)
   }
   const owner=fromPack&&a?""")
s=s.replace("words(item?.info||(kind==='gear'?'Find accessories by winning battles.':'Visit Tansy to buy equipment.')", "words(item?.info||(kind==='gear'?'Find accessories by winning battles.':p.chapter2?'Visit Tansy to buy equipment.':'Visit Nell to buy equipment.')")
s=s.replace("(p.chapter2?'Tab   Hero      ':'')", "(p.pack?'Tab   Hero      ':'')")
Path('combat/party.js').write_text(s)
