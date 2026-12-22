const sharp=require('sharp'),fs=require('fs');
(async()=>{
const files={};
for(const [file,keys] of Object.entries({family:'childface mother dad boots',heroes:'morrow orrik vesper noll',clerk:'platform hand hat pair',loss:'collapse sea alone flight',human:'wages soup wait window',warnings:'apples wave war chart',village:'village',child:'walk',neighbors:'neighbors',vanished:'vanished',salute:'salute'})){
 const pic=sharp('art/'+file+'.png'),{width,height}=await pic.metadata(),split=keys.includes(' '),w=Math.floor(width/(split?2:1)),h=Math.floor(height/(split?2:1));
 for(const [i,k] of keys.split(' ').entries()){
 const p=pic.clone();if(split)p.extract({left:i%2*w+3,top:(i>>1)*h+3,width:w-6,height:h-6});
 files['home_'+k]=(await p.resize(k==='salute'?1536:k==='vanished'?800:split?640:['walk','neighbors'].includes(k)?768:1440,k==='salute'?512:k==='vanished'?450:split?360:['walk','neighbors'].includes(k)?null:810,{fit:'fill'}).webp({quality:89}).toBuffer()).toString('base64')
 }}
fs.writeFileSync('../../outputs/STILLWORLD-First-Light/home-art.js','window.LoadHomeArt=async im=>{const files='+JSON.stringify(files)+';await Promise.all(Object.entries(files).map(async([key,b])=>{const pic=new Image();pic.src="data:image/webp;base64,"+b;await pic.decode();im[key]=pic}))};\n')
})()
