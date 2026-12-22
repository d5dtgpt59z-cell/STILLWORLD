const fs=require('fs'),path=require('path');
const B=fs.readFileSync('combat/battle.js','utf8');
const checks=fs.readFileSync('tests/spindle-battle.cjs','utf8')
.replace("const {BellBattle:Battle}=require('../combat/battle.js');","")
.replace("const {TrailGrowth:G}=require('../combat/growth.js');","")
.replace('of Object.entries(encounters)','of [["governor",7]]').replace("of [false,true]){\n const n=chapter", "of [false]){\n const n=chapter")
.replace("assert.equal(s.result,'win',[id,mode,trained,i,j,k].join('/'));","if(s.result==='loss'){loss.push([mode,i,j,k,s.boss.hp]);continue}")
.replace('assert.equal(row.wins,n*(n-1)*(n-2));','')
.split("for(const key of ['salvage'")[0]
+"return rows.map(r=>r.policies)";
const G=require(path.resolve('combat/growth.js')).TrailGrowth;
for(const [hp,damage,area,period] of [[1710,86,32,5.2],[1660,86,32,5.20],[1660,82,30,5.20],[1710,82,30,5.20],[1710,80,30,5.33],[1740,82,29,5.33],[1750,79,28,5.42],[1700,81,29,5.52]]){
const src=B.replace('hp:1710','hp:'+hp).replace('86,5.2]',damage+','+period+']').replace('32,5.15]',area+',5.15]');
const local={exports:{}},loss=[];
new Function('module',src)(local);
const rows=new Function('Battle','G','require','loss',checks)(local.exports.BellBattle,G,require,loss);
console.log(hp,damage,area,period,loss.length,loss.slice(0,4),rows)
}
