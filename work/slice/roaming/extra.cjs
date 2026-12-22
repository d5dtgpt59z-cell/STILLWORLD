const assert=require('node:assert/strict');
const {BellBattle}=require('../../../outputs/STILLWORLD-First-Light/combat/battle.js');
for (const id of ['parasol','coffin','ray']) {
  for(const guard of [false,true]){
    const g=BellBattle('wait',()=>{},id),s=g.s;
    let strike;
    for(let n=0;n<1800;n++){
      if (g.canAct())assert(g.choose(guard&&!g.list()[2].disabled?2:0));
      g.tick(1/120);
      if(s.action?.actor===-1&&s.action.hit){strike=s.action.key;break}
    }
    assert(strike);
    const hp=s.team.map(p=>p.hp);
    if(id==='parasol'){
      assert.equal(strike,'curtain');
      assert.equal(hp[0],guard?218:183);
      const actual=s.team[0].time;
      assert(Math.abs(actual-(s.elapsed/5.65+(guard?.36:-.3)))<.0001)
    }
    if(id==='coffin'){
      assert.equal(strike,'march');
      assert.equal(hp[0],guard?209:148);
      assert.equal(s.enemies[0].mark,guard?2:0)
    }
    if(id==='ray'){
      assert.equal(strike,'refract');
      assert.deepEqual(hp,guard?[222,167,144]:[198,143,120])
    }
    console.log(id,guard?'Guard':'Attack',hp,'passed')
  }
}
