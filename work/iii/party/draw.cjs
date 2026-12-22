const fs=require('fs'),path=require('path'),vm=require('vm');
const {createCanvas, loadImage}=require('@napi-rs/canvas');
const c=createCanvas(960,540),ctx=c.getContext('2d'),im={};
const env={};env.window=env;
for(const name of ['type','combat/growth','combat/battle','combat/paint','combat/icons','combat/party'])vm.runInNewContext(fs.readFileSync(name+'.js','utf8'),env);
const G=env.TrailGrowth;
const p=G.restore(),page=env.PartyPage(ctx,im,()=>{});
const press=(...xs)=> xs.forEach(k=> page.key(k.length>1?k:'Key'+k.toUpperCase(),p));
const snap=name=>{ctx.clearRect(0,0,960,540);ctx.drawImage(im.luthier||im.chandlery,0,0,960,540);page.draw(p);fs.writeFileSync(path.join(__dirname,name+'.png'),c.toBuffer('image/png'))};
(async()=>{
for(let n of ['venn0','sable0','pip0','morrow0','orrik0','vesper0','underbough','chandlery','meadow','luthier','tansyShop'])if(fs.existsSync('assets/'+n+'.png'))im[n]=await loadImage('assets/'+n+'.png');
G.beginChapter(p);G.recruit(p);G.swap(p,0);G.beginVoyage(p,3);G.join(p,4);G.grant(p,'ticket');G.grant(p,'gauge');
page.open(false,'lineup');snap('five');press('E');snap('five-swap');
page.open(false,'shop');press('Tab','Tab','Tab','Tab','s','s','s','e');snap('ratchet');press('e');
G.beginVoyage(p,4);G.join(p,5);G.grant(p,'choir');G.grant(p,'postbag');for(const id of ['latch','tidebell','echo','chorus','bridge','warden'])G.award(p,id);for(let i=0;i<6;i++)G.train(p,i,1);
page.open(false,'lineup');snap('six');press('d','e');snap('six-swap');press('s');snap('six-link');press('Digit1','d');snap('duet');press('Digit2');snap('gear');
page.open(false,'shop');press('Tab','Tab','Tab','Tab','Tab','w','w','e');snap('choir');
press('e','d');snap('choir-sell'); console.log(page.state());
})();
