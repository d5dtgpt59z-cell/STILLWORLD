const {BellBattle}=require('../../outputs/STILLWORLD-First-Light/combat/battle.js')
for(const id of ['bridge','mine','stoker','warden','tidebell','chorus','winch','clerk','governor','postmaster','leviathan','briar','diver','conductor','bailiff','sentinel','archive']){
const log=new Set(), g=BellBattle('wait',()=>{},id),{s}=g
for(const p of s.team)p.hp=p.max=20000
for(let i=0;i<16000&&s.boss.hp&&s.boss.part?.left;i++){
 g.tick(1/24)
 log.add(s.boss.intent.key)
 if(g.canAct()){
 let k=['bridge','winch','governor','leviathan','bailiff','postmaster','stoker'].includes(id)?2:['briar','archive','warden','clerk'].includes(id)&&s.actor===1?1:0
 if(!g.choose(k,g.available(k).at(-1)))g.choose(0,g.available(0)[0])
 }
}
console.log(id,s.boss.part?.left,s.boss.hp,[...log].join(','))
}
