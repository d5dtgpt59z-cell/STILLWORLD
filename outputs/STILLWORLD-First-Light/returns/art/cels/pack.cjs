/* Pack generated transparent 16-cel sheets. Uses the source art and native
   alpha intact, removes faint fringes and reserves identical foot anchors. */
const sharp = require('sharp');
const path = require('node:path');
const fs = require('node:fs/promises');
const assert = require('node:assert/strict');
const file = name => path.join(__dirname,name);
const cell = 96, W = cell*4, ox=48, oy=86;
// Per pose registrations in pixels of the original sheet. X denotes center
// of the chest above the paws. Y denotes floor, excluding the low envelope.
// Walk cycles register to identical nose positions. Airborne frames expect
// a separate elevation curve in the game.
const registration = {
 nibEvo: [
 [199,230],[540,230],[885,233],[1239,233],
 [183,528],[533,529],[884,529],[1235,529],
 [190,799],[502,794],[863,803],[1212,776],
 [165,1084],[515,1084],[878,1086],[1230,1087]],
 purlEvo: [
 [197,242],[539,243],[880,243],[1228,247],
 [183,529],[536,529],[889,529],[1234,529],
 [184,801],[503,799],[854,814],[1212,767],
 [164,1093],[510,1094],[875,1097],[1234,1098]],
 loftEvo: [
 [190,248],[539,245],[869,244],[1222,248],
 [176,539],[521,539],[872,538],[1218,537],
 [182,803],[495,800],[855,794],[1217,782],
 [128,1083],[505,1090],[867,1092],[1218,1091]],
 sprigEvo: [
 [169,245],[520,245],[872,243],[1222,245],
 [176,535],[524,535],[881,535],[1230,535],
 [162,807],[470,807],[848,807],[1215,771],
 [127,1097],[490,1099],[862,1103],[1216,1103]],
 cinderEvo: [
 [180,234],[511,233],[871,235],[1217,234],
 [176,529],[520,528],[880,530],[1230,527],
 [179,801],[496,800],[845,807],[1200,791],
 [157,1084],[500,1085],[859,1089],[1218,1090]],
 dewEvo: [
 [161,233],[511,234],[862,233],[1215,233],
 [175,522],[525,522],[876,522],[1228,522],
 [160,789],[505,781],[851,797],[1210,756],
 [146,1070],[505,1072],[877,1084],[1228,1084]],
 sprig: [
 [178,230],[529,229],[879,229],[1230,232],
 [178,529],[529,529],[880,529],[1235,529],
 [177,798],[503,798],[862,801],[1220,766],
 [140,1087],[501,1088],[870,1092],[1223,1092]],
 cinder: [
 [194,227],[538,228],[885,228],[1235,229],
 [175,521],[526,521],[879,521],[1230,521],
 [187,791],[510,790],[855,796],[1214,766],
 [157,1077],[510,1076],[869,1084],[1225,1084]],
 dew: [
 [159,222],[514,226],[862,222],[1214,226],
 [171,511],[524,511],[879,512],[1226,511],
 [164,784],[498,785],[856,787],[1215,760],
 [140,1068],[492,1068],[873,1072],[1225,1072]],
 nib: [
 [198,224],[541,224],[888,225],[1239,225],
 [185,519],[537,519],[884,519],[1233,519],
 [190,789],[508,788],[866,793],[1224,760],
 [161,1073],[515,1075],[880,1082],[1230,1082]],
 purl: [
 [190,224],[537,225],[884,226],[1231,228],
 [184,519],[535,519],[887,519],[1237,519],
 [183,792],[515,792],[861,795],[1224,759],
 [162,1076],[513,1080],[878,1081],[1228,1082]],
 loft: [
 [201,231],[538,228],[874,228],[1231,232],
 [184,519],[533,519],[883,518],[1230,518],
 [191,791],[508,787],[864,783],[1227,773],
 [152,1076],[525,1078],[876,1079],[1227,1081]]
};
async function pack(id) {
 const {data,info:{width:w,height:h,channels}}=await sharp(file(id+'-raw.png')).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 assert.equal(channels,4);assert.equal(w,1402);assert.equal(h,1122);
 const layers=[], stats=[];
 for (let f=0; f<16; ++f) {
  const col=f%4,row=f>>2;
  const [ax,ay]=registration[id][f];
  const xEdges=row===2?[0,330,670,995,w]:row===3?[0,328,680,1025,w]:[0,335,670,1030,w];
  const x0=xEdges[col], x1=xEdges[col+1];
  const yEdges=[0,260,550,828,h];
  const y0=yEdges[row], y1=yEdges[row+1];
  let l=x1,t=y1,r=x0,b=y0;
  for(let y=y0;y<y1;y++) for(let x=x0;x<x1;x++){
   const i=4*(y*w+x);
   if(data[i+3]<128) { data.fill(0,i,i+4);continue }
   if(data[i+3]>187) data[i+3]=255;
   l=Math.min(l,x); r=Math.max(r,x); t=Math.min(t,y); b=Math.max(b,y);
  }
  assert(l>x0 && t>y0 && r<x1-1 && b<y1-1,'empty gutter at each side required');
  // A few fully spread wing poses extend beyond a standard cell. Fit only
  // those airborne poses within the gutter. Ground poses share scale.
  const normal=id==='sprig' ? 0.28 : id==='cinderEvo' ? 0.29 : 0.30;
  const scale=f===11 ? Math.min(normal, 46/Math.max(ax-l,r+1-ax)) : normal;
  const left=ox+Math.round((l-ax)*scale), top=oy+Math.round((t-ay)*scale);
  const right=ox+Math.round((r+1-ax)*scale), bottom=oy+Math.round((b+1-ay)*scale);
  assert(left>=2 && top>=2 && right<=cell-2 && bottom<=cell-2, id+' cell '+f+' requires more padding '+[left,top,right,bottom]);
  const width=right-left,height=bottom-top;
  const art=await sharp(data,{raw:{width:w,height:h,channels}}).extract({left:l,top:t,width:r-l+1,height:b-t+1}).resize(width,height,{fit:'fill',kernel:'lanczos3'}).raw().toBuffer();
  // Snap residual fringe alpha for a crisp silhouette under nearest sampling.
  for(let i=3;i<art.length;i+=4){
   if(art[i]<105)art.fill(0,i-3,i+1);else art[i]=255;
  }
  layers.push({input:art,raw:{width,height,channels},left:col*cell+left,top:row*cell+top});
  stats.push({frame:f,x:left,y:top,w:width,h:height});
 }
 const png=await sharp({create:{width:W,height:W,channels:4,background:'#00000000'}}).composite(layers)
   .png({compressionLevel:9,palette:true,colours:112,dither:0}).toBuffer();
 await fs.writeFile(file(id+'.png'),png);
 const pixels=await sharp(png).ensureAlpha().raw().toBuffer();
 for(let f=0;f<16;f++){
  let count=0,bottom=0;
  for(let y=0;y<cell;y++)for(let x=0;x<cell;x++){
   const a=pixels[4*((y+(f>>2)*cell)*W+x+(f%4)*cell)+3];
   if(a===0)continue;
   assert.equal(a,255);assert(x>=2 && x<cell-2 && y>=2 && y<cell-2);
   count++; bottom=Math.max(bottom,y+1);
  }
  assert(count>900 && count<6000);
  if(f!==12)assert(Math.abs(bottom-oy)<=1,'foot-anchor mismatch');
 }
 console.log(id,png.length+' bytes, 16 isolated cells verified.',stats.map(s=>s.w+'x'+s.h).join(' '));
}
(async()=>{for(const id of (process.argv.length>2?process.argv.slice(2):Object.keys(registration)))await pack(id)})().catch(e=>{console.error(e);process.exitCode=1});
