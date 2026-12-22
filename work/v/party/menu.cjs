'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const w={};w.window=w;
for(const name of ['type','combat/growth','combat/battle','combat/paint','combat/icons','combat/party'])vm.runInNewContext(fs.readFileSync(name+'.js','utf8'),w);
const G=w.TrailGrowth;
let draws=0,images=0,texts=0,positions=[],stack=[],x0=0,y0=0;
const c={save(){stack.push([x0,y0])},restore(){[x0,y0]=stack.pop()},
 fillRect(){},clip(){},rect(){},transform(){},scale(){},translate(x,y){x0+=x;y0+=y},
 beginPath(){},createLinearGradient(){return {addColorStop(){}}},
 drawImage(image,...params){assert(image);assert(params.every(Number.isFinite));images++}};
w.RidgeType.draw=(ctx,text,x,y,color,sp)=>{
 if(color==='#0b0716')return;
 assert(color && typeof text==='string');
 x+=x0;y+=y0;
 const width=w.RidgeType.width(text,sp);
 assert(x>35&&x+width<925&&y>22&&y+18<518,JSON.stringify({text,x,y,width}));
 for(const other of positions)if(Math.abs(y-other.y)<18&&x<other.x+other.width+2&&x+width+2>other.x)
   throw Error('Text overlap '+JSON.stringify({text,x,y,width,other}));
 positions.push({text,x,y,width});texts++
};
const im={};
for(const id of ['salvageShop','quillShop','underbough',...w.BellBattle.rules.party.map(h=>h[0].toLowerCase()+'0')]){
 const f='assets/'+id+'.png';if(!fs.existsSync(f))continue;
 const bytes=fs.readFileSync(f);im[id]={width:bytes.readUInt32BE(16),height:bytes.readUInt32BE(20)}
}
const page=w.PartyPage(c,im,()=>{}),p=G.restore();
function render(){
 positions=[];assert(!stack.length);page.draw(p);draws++;assert(!stack.length)
}
function press(...keys){for(const k of keys){assert(page.key(k.length>1?k:'Key'+k,p));render()}}
G.beginChapter(p);G.recruit(p);
for(const n of [3,4,5,6,7]){
 G.beginVoyage(p,n);if(n<7)G.join(p,n+1);
 if(n<5)continue;
 for(const id of [['freight','salvage'],['pension','register'],['provisions','regulator']][n-5])G.grant(p,id);
 for(const id of [['trawl','winch'],['watch','clerk'],['escort','governor']][n-5])G.award(p,id);
 page.open(false,'shop');render();
 for(const i of G.catalog(p)){press('E');if(page.state().confirm)press('X');press('Tab','S')}
 for(const id of [2*n+1,2*n+2])G.buy(p,id,n);
 page.open(false,'shop');press('D');
 for(const row of p.pack)press('S');
 page.open(false,'training');
 for(let i=0;i<p.skills.length;i++){
   press('Tab','S','S','W','W','D','S','S','W','W','A');
   G.train(p,i,1)
 }
 for(const hero of [6,7])if(p.skills.length>hero){
   for(let i=0;i<p.skills.length;i++)if(i!==hero){
      p.lineup=[hero,i,[0,1,2].find(j=>j!==i)];
      page.open(false,'lineup');render();
      for(let slot=0;slot<3;slot++){
        for(const reserve of G.reserves(p))press('E','E','S');
        press('D')
      }
   }
 }
 page.open(false,'gear');
 for(let i=0;i<p.skills.length;i++)press('Tab','E','S','X','S','E','S','X','S','E','S','X','S');
}
console.log(JSON.stringify({draws,images,texts},null,2));
