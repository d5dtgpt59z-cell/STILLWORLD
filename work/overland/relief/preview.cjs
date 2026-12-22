const {createCanvas}=require('@napi-rs/canvas'),fs=require('fs'),base='../../../outputs/STILLWORLD-First-Light/';
global.window=global;require(base+'world/relief.js');
let seed=25433;
const rnd=()=>seed=(Math.imul(seed,1664525)+1013904223)>>>0;
const w=432,h=208,c=createCanvas(w,h),g=c.getContext('2d');
const cells=['...........................','...pp.ppp..........rrr.....','..pppppppp.......rrrrrrr...','.....pppppp.....rrrrrr.....','.......pp..p.......rr......','...........................','..ttttt......ccc.....mmm...','...tttttt...ccccc....mmmm..','..ttttttt..ccccc....mmmm...','....ttt.....ccc....mmm.....','..tt.ttt.....c.......m.....','...........................'];
const z=createCanvas(w*3,h*3*2),r=z.getContext('2d');r.imageSmoothingEnabled=false;
for(let b=0;b<2;b++){
const draw=WorldRelief(b);g.fillStyle=b?'#a46243':'#81a843';g.fillRect(0,0,w,h);
for(let j=0;j<3394;j++){g.fillStyle=b?'#af6742':'#8dae4a';g.fillRect(rnd()%w,rnd()%h,2,1)}
cells.forEach((row,y)=>[...row].forEach((k,x)=>{if(k==='.')return;draw(g,x*16,y*16+7,{p:'peak',r:'rock',t:'pine',c:'cap',m:'mesa'}[k],(cells[y-1][x]===k?1:0)+(cells[y][x+1]===k?2:0)+(cells[y+1][x]===k?4:0)+(cells[y][x-1]===k?8:0),rnd())}));
r.drawImage(c,0,h*b*3,w*3,h*3)
}
fs.writeFileSync('preview.png',z.toBuffer('image/png'))
