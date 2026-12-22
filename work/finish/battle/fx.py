from rewrite import *
edit('combat/creature-fx.js',[
 ("  return function draw(a,z,t,pins,partner){", (d/'effects.js').read_text()+"  return function draw(a,z,t,pins,partner){"),
 ("      default:p.restore();return", """      default:
        if(BellBattle.rules.guardianMoves[key])guardianCast(a,q,x,y,floor,pins);
        else {p.restore();return}""")])
edit('combat/sound.js',[
 ("    const t=now()+.004, key=d.key==='refrain'", """    const t=now()+.004, key=guardianSound[d.key]||(d.key==='refrain'"""),
 ("d.key==='halt'?'borrow':d.key,role=", "d.key==='halt'?'borrow':d.key),role="),
 ("  function event(type,d={}){", """  const guardianSound={tug:'surge',breakers:'spume',sap:'curtain',seeds:'curtain',auger:'crush',
    vent:'spume',express:'march',steam:'coals',weigh:'punch',appeal:'audit',deadbolt:'snuff',keyring:'night',
    shelter:'borrow',recall:'snuff',roll:'toll'};
  function event(type,d={}){""")])
edit('combat/battle.js',[
 ("s.pets=[1,2,3].includes(bonuses.fieldSize)?roster.map(companion).filter(Boolean):[];", """const field=count<3||bonuses.fieldSize===3&&Array.isArray(bonuses.pets);
 s.pets=field?roster.map(companion).filter(Boolean):[];""")])
