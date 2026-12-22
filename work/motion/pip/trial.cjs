const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs');
loadImage('../../../outputs/STILLWORLD-First-Light/assets/pip.png').then(sheet=>{
const str=fs.readFileSync('../../../outputs/STILLWORLD-First-Light/animation/pip.cjs','utf8').split('// Timeline')[0]+'return {actor,gloves,head,profile,brim,smile,guardArms,body,bag,wing,feather,boots};};';
const parts=eval(str)({sheet,createCanvas});
const cv=createCanvas(450,375),c=cv.getContext('2d');c.fillStyle='#67687b';c.fillRect(0,0,450,375);c.imageSmoothingEnabled=false;
const tests=[{}, {face:'side',tilt:-10,wingBeat:-28,left:[56,96,'open'],right:[108,89,'letter']}, {face:'low',guard:true,y:6,tilt:-4,headX:-2,headY:3}, {face:'joy',left:[61,85,'salute'],front:true}, {tilt:-20,face:'side',right:[110,90,'point',0,true],left:[55,86,'point']}, {tilt:19,face:'front',wingBeat:38,right:[102,101,'open',-110],left:[60,88,'open',38]}];
for (let i=0;i<tests.length;i++){ c.save();c.translate(i%3*140,Math.floor(i/3)*113-27);parts.actor(c,tests[i]);c.restore() }
const all=[...Object.values(parts.gloves),parts.head,parts.smile,parts.profile,parts.brim,parts.guardArms,parts.body,parts.bag,parts.wing,parts.feather,...parts.boots];
all.forEach((part,i)=>{part(c,35+55*(i%8),268+45*Math.floor(i/8))});
const big=createCanvas(cv.width*3,cv.height*3),g=big.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(cv,0,0,big.width,big.height);
fs.writeFileSync('trial.png',big.toBuffer('image/png'));
});
