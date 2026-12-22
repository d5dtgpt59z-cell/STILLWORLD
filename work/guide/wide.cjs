const {createCanvas,loadImage}=require('@napi-rs/canvas')
global.window=global
global.document={createElement:()=>createCanvas(1,1)}
for(const n of ['keeper','mine-poses','road-poses','puppet','battle']) require(process.cwd()+'/combat/'+n+'.js')
const clamp=x=>Math.max(0,Math.min(1,x)),step=(x,a,b)=>clamp((x-a)/(b-a)),ramp=(x,a,b)=>{const v=step(x,a,b);return v*v*(3-2*v)},hold=(v,a,b,d,e)=>ramp(v,a,b)-ramp(v,d,e),mix=(a,b,u)=>a+(b-a)*u
;(async function(){
for(const [id,foe] of Object.entries(BellBattle.rules.foes)){
 const keeper=id==='keeper',p=keeper?null:await loadImage('./assets/'+id+'.png')
 const frames=await Promise.all([0,1,2,3].map(async n=>{
 if(keeper)return await loadImage('./assets/bell'+n+'.png')
 let img=createCanvas(320,320);img.getContext('2d').drawImage(p,n%2*320,(n>>1)*320,320,320,0,0,320,320);return img}))
 const draw=(keeper?KeeperPoses:['slag','whistle'].includes(id)?MinePoses:RoadPoses)({id,frames,step,ramp,hold,mix,clamp,...EnemyParts(frames)})
 const canvas=createCanvas(560,510),g=canvas.getContext('2d')
 for(const move of new Set(foe.pattern.map(a=>a[0]))){
 let x1=560,x2=0,y1=510,y2=0
 for(let j=0;j<36;j++){
 let t=j/15,q=t<1.32?t*.5-.66:t-1.32
 g.clearRect(0,0,560,510);g.save();g.translate(115,109);draw(g,{t,move:q<.65?move:'',q,stage:j%2+1,hurt:-1,phase:-1,fall:-1,power:1});g.restore();
 let d=g.getImageData(0,0,560,510).data
 for(let i=3;i<d.length;i+=4)if(d[i]>20){
 let x=(i>>2)%560,y=Math.floor((i>>2)/560)
 x1=Math.min(x1,x);y1=Math.min(y1,y);x2=Math.max(x2,x);y2=Math.max(y2,y)
 }
 }
 console.log(id,move,x1,x2,y1,y2)
}
}
})()
