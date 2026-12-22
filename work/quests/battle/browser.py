from edit import *
s=Path('tests/guardians.py').read_text().replace('Path(__file__).resolve().parents[1]','Path.cwd()').replace("['leviathan', 'briar', 'diver', 'conductor', 'bailiff', 'sentinel', 'archive']","['vow'+str(i) for i in range(8)]")
s=s.replace('rules.guardians','rules.quests').replace('!ids.includes(key)','!ids.some(k=>bosses[k].base===key)').replace('venn|sable|pip','venn|sable|pip|morrow|orrik|vesper|noll|hush')
s=s.replace('const chapter=ids.indexOf(id)+9','const i=ids.indexOf(id),chapter=bosses[id].chapter').replace("if(n===9&&!G.recover(p,1))throw Error('Sable');","""for(const hero of ({9:[1],10:[3],11:[4,5],12:[6],13:[7]}[n]||[]))G.recover(p,hero);
        }
        if(!G.embark(p,i))throw Error('Trip');
        p.quests[i].step=1;
        if(false){""").replace("voyage:chapter,reduced","voyage:chapter,reduced,reward:id=>G.award(p,id)")
s=s.replace('            assert s["heroes"] == ["venn", "sable", "pip"]','            assert s["reward"] and s["reward"]["quest"],s').replace('window.test=','window.test=')
s=s.replace('            assert s["state"] == "win" and s["pet"]["used"] and s["tonics"] == 10','            assert s["state"] == "win" and s["pet"]["used"],s')
s=s.replace('s.actionTime>.52&&s.actionTime<.56','s.actionTime>.78&&s.actionTime<.83').replace('            assert s["reward"] and s["reward"]["quest"],s','            print(boss,s["state"],s["heroes"],s["reward"])')
(d/'qa.py').write_text(s)
edit('tests/decisions.cjs',[('for(const id of Object.keys(BellBattle.rules.rooms)){',"""for(const id of Object.keys(BellBattle.rules.rooms)){
  // A personal trial needs the quest hero and a recovered party at IX
  // or later. tests/quest-battle.cjs covers those actual starting parties.
  if(BellBattle.rules.quests[id])continue;""")])
