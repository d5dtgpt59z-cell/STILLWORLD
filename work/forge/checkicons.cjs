const fs=require("fs"),png=require('pngjs').PNG;global.window={};require('../battle/icons');
const a=new png({width:900,height:395});const ctx={
 fillRect(x,y,w,h){
 if(!this.fillStyle)throw Error('missing ink');
 for(let r=y;r<y+h;r++)for(let c=x;c<x+w;c++)a.data.writeUInt32BE(parseInt(this.fillStyle.slice(1)+'ff',16),(r*a.width+c)*4);
 }, fillStyle:'#181532'
};
ctx.fillRect(0,0,a.width,a.height);
let keys=['attack','counter','map','redirect','guard','tonic','bell','time','mark'];
keys.forEach((k,i)=>{
 const x=i%5*180+10,y=Math.floor(i/5)*180+10;
 window.BellIcon(ctx,k,x,y,8);
 window.BellIcon(ctx,k,8+50*i,350,2);
 ctx.fillStyle='#5b432e';ctx.fillRect(479+46*i,348,44,44);
 window.BellIcon(ctx,k,481+46*i,350,2);
 ctx.fillStyle='#181532';
});
fs.writeFileSync('work/forge/icons.png',png.sync.write(a))
