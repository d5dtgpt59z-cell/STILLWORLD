// Typeset fixed artwork plates from separate sprite cutouts. No game executable.
const fs=require('fs'),s=require('sharp');
const rooms=require('./rooms.json');
const sequence=require('./encounters.json').storyboard;
for (const dir of ['staged','proof']) fs.mkdirSync(dir,{recursive:true});
const mons='../beasts/export/';
async function sheet(d,side,shot=null){
 const [W,H]=side?[1881,836]:[1672,941],q=W/960;
 const base=(side?'arena-':'room-')+d.key+'.png';
 const actors=[],list=side?d.arena:shot?.field??d.field;
 for(let i=0;i<d.pair.length;i++){
  const id=d.pair[i], [x,y,size,lift]=list[i];
  const pose=shot?.poses[i]??(i===1?'patrol':'idle');
  actors.push({id,x,y,size,lift,src:mons+id+'/'+(side?'battle/idle':'field/'+pose)+'.png'})
 }
 if(side){
   for(const [id,x,y,size] of [['venn',599,354,142],['sable',747,310,128],['pip',854,380,109]])
     actors.push({id,x,y,size,lift:0,src:'cast/'+id+'-ready.png'})
 }else {
   const [x,y]=shot?.leadPosition??d.entrance;
   actors.push({id:d.lead,x,y,size:d.lead==='pip'?60:77,lift:0,src:'cast/'+d.lead+'.png'});
 }
 const layers=[],coords=[];
 for(const {id,x,y,size,lift,src} of actors.sort((a,b)=>a.y-b.y)){
   const hero=src.startsWith('cast');
   const sprite=await s(src).trim({threshold:6}).png().toBuffer();
   const {width:w,height:h}=await s(sprite).metadata();
   const scale=size*q/(hero?h:Math.max(w,h));
   const sw=Math.round(w*scale),sh=Math.round(h*scale);
   const art=await s(sprite).resize(sw,sh,{fit:'fill',kernel:hero?'nearest':'lanczos3'}).png().toBuffer();
   const left=Math.round(x*q-sw/2),top=Math.round((y-lift)*q-(lift?sh/2:sh));
   const rw=Math.round(sw*(lift?.35:hero?.61:.56)),rh=Math.round(rw*(hero?.235:.155));
   const shadow=Buffer.from('<svg width="'+rw*2+'" height="'+rh*2+'" xmlns="http://www.w3.org/2000/svg"><radialGradient id="s"><stop stop-color="#080714" stop-opacity=".94"/><stop offset=".54" stop-color="#0d0a1e" stop-opacity=".73"/><stop offset="1" stop-color="#0d0a20" stop-opacity="0"/></radialGradient><ellipse cx="'+rw+'" cy="'+rh+'" rx="'+rw+'" ry="'+rh+'" fill="url(#s)"/></svg>');
   layers.push({input:shadow,left:Math.floor(x*q)-rw,top:Math.round(y*q-rh*1.05)});
   const halo=await s(art).extractChannel(3).blur(6).linear(.84,0).raw().toBuffer();
   const pixels=Buffer.alloc(sw*sh*4);
   for(let j=0;j<halo.length;j++){pixels.set([8,5,24,halo[j]],j*4)}
   layers.push({input:pixels,raw:{width:sw,height:sh,channels:4},left,top:top+3});
   layers.push({input:art,left,top});
   coords.push({id,src,left,top,w:sw,h:sh,foot:[Math.round(x*q),Math.round(y*q)]});
   if(left<0||top<0||left+sw>W||top+sh>H)throw new Error('Clip '+id);
 }
 const name='staged/'+d.key+'-'+(shot?.key??(side?'battle':'field'));
 await s(base).composite(layers).png().toFile(name+'.png');
 fs.writeFileSync(name+'.json',JSON.stringify({background:base,w:W,h:H,actors:coords},null,2));
 return await s(name+'.png').resize(775).png().toBuffer();
}
(async()=>{for(const r of rooms){
 const [field,battle]=await Promise.all([sheet(r,false),sheet(r,true)]);
 await s({create:{width:775,height:783,channels:3,background:'#0b0e20'}}).composite([{input:field,top:0,left:0},{input:battle,top:439,left:0}]).png().toFile('proof/'+r.key+'.png');console.log(r.key);
}
for(const shot of sequence) await sheet(rooms.find(r=>r.key===shot.room),false,shot);
})();
