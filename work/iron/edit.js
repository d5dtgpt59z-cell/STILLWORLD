async shots=>{
 const font=new FontFace('Poster','url(face.ttf)');await font.load();document.fonts.add(font);
 const out=document.createElement('canvas');out.width=1920;out.height=1080;
 const c=out.getContext('2d',{alpha:false}),L=132,H=816;
 const lens={"bridge-0": [23, 10], "bridge-1": [26, 12], "bridge-2": [23, 10], "bridge-3": [32, 14], "mine-0": [23, 10], "mine-1": [26, 12], "mine-2": [23, 10], "mine-3": [32, 14], "stoker-0": [23, 10], "stoker-1": [26, 12], "stoker-2": [23, 10], "stoker-3": [33, 15], "tidebell-0": [23, 10], "tidebell-1": [26, 12], "tidebell-2": [23, 10], "tidebell-3": [32, 14], "chorus-0": [23, 10], "chorus-1": [26, 12], "chorus-2": [23, 10], "chorus-3": [32, 14], "winch-0": [23, 10], "winch-1": [27, 13], "winch-2": [24, 10], "winch-3": [33, 15], "governor-0": [23, 10], "governor-1": [26, 12], "governor-2": [23, 10], "governor-3": [32, 14], "postmaster-0": [23, 10], "postmaster-1": [24, 11], "postmaster-2": [23, 10], "postmaster-3": [47, 15], "leviathan-0": [23, 10], "leviathan-1": [27, 13], "leviathan-2": [24, 10], "leviathan-3": [32, 14], "briar-0": [23, 10], "briar-1": [29, 13], "briar-2": [23, 10], "briar-3": [32, 14], "diver-0": [23, 10], "diver-1": [26, 12], "diver-2": [23, 10], "diver-3": [33, 15], "conductor-0": [23, 10], "conductor-1": [24, 11], "conductor-2": [23, 10], "conductor-3": [47, 14], "bailiff-0": [23, 10], "bailiff-1": [27, 13], "bailiff-2": [24, 10], "bailiff-3": [32, 14], "sentinel-0": [23, 10], "sentinel-1": [29, 13], "sentinel-2": [23, 10], "sentinel-3": [32, 14], "vow0-0": [23, 10], "vow0-1": [26, 12], "vow0-2": [23, 10], "vow0-3": [32, 14], "vow1-0": [23, 10], "vow1-1": [24, 11], "vow1-2": [23, 10], "vow1-3": [47, 15], "vow3-0": [23, 10], "vow3-1": [29, 13], "vow3-2": [23, 10], "vow3-3": [33, 15], "vow4-0": [23, 10], "vow4-1": [26, 12], "vow4-2": [23, 10], "vow4-3": [32, 14], "vow7-0": [23, 10], "vow7-1": [29, 13], "vow7-2": [23, 10], "vow7-3": [33, 15], "crownDeep-0": [23, 10], "crownDeep-1": [26, 12], "crownDeep-2": [23, 10], "crownDeep-3": [38, 8], "crownDeep-4": [33, 15], "emberPet-0": [23, 10], "emberPet-1": [27, 13], "emberPet-2": [33, 15], "archive-0": [23, 10], "archive-1": [26, 12], "archive-2": [23, 10], "archive-3": [32, 14], "archive-7": [33, 15], "archive-11": [32, 14], "archive-13": [38, 8], "archive-15": [33, 15], "archive-18": [47, 14], "archive-22": [47, 14], "archive-25": [38, 8], "archive-27": [32, 14]};const cuts=[
 [1.5,"!bridge-3"],[2.5,"!bridge-0"],[3.5,265],[4.25,269],[5,271],[6,273],[7,274],
 [9,276,"THE WAR ENDED."],[11.5,277,"THE MACHINE NEVER STOPPED."],
 [13,"village",null,135,1],[14,206],[15,230],[16,"!tidebell-3"],
 [17,"!mine-1"],[18.25,"!mine-3"],[19,"!stoker-2"],[20.25,"!stoker-3"],
 [21.5,"raw10-",null,1],[22.5,"clash",null,0,0.48],[23.75,"!leviathan-3"],[24.75,"!leviathan-1"],
 [25.5,254],[26.25,255],[27.75,"sky",null,1,1.08],[29,"!vow1-3"],
 [30,223],[31.5,217],[32.5,"!postmaster-1"],[34,"!postmaster-3"],
 [35,"!briar-1"],[36.25,"!briar-3"],[37,166],[37.75,172],[39.5,"!conductor-3"],[40.5,"!conductor-1"],
 [41.5,"!diver-3"],[42.25,"!vow7-2"],[43.25,"!emberPet-2"],[44,"!sentinel-1"],[45,"!crownDeep-4"],
 [45.75,53],[46.5,"!archive-0"],[47.5,"!archive-13"],[48.5,"!archive-22"],[49.5,"!archive-25"],[50.5,"!archive-27"],
 [52,207],[54.5,262],[60,4]]; let scene,stage;
 const clip=n=>Math.min(1,Math.max(0,n));
 const embers=Array.from({length:116},(_,i)=>[i*127.43%1920,i*71.13%816,1+i%5]);
 function text(label,y,size,spacing,opacity){
   c.save();c.globalAlpha=clip(opacity);c.font=size+'px Poster';c.textBaseline='middle';c.textAlign='center';c.letterSpacing=spacing+'px';
   c.shadowColor='#070212';c.shadowBlur=14;c.shadowOffsetY=4;
   const g=c.createLinearGradient(0,y-size*.4,0,y+size*.4);g.addColorStop(0,'#fff6d7');g.addColorStop(.62,'#ffe298');g.addColorStop(1,'#e1a348');c.fillStyle=g;c.fillText(label,960,y,1700);c.restore()
 }
 window.makeFrame=async f=>{
   const t=f/24,i=cuts.findIndex(a=>t<a[0]),[end,id,title,from,speed]=cuts[i],start=i?cuts[i-1][0]:0,n=(end-start)*24,k=f-start*24,u=k/n;
   let pic,pulse=0;
   const battle=typeof id==='string'&&id.startsWith('!');
   if(battle){
     const [count,hit]=lens[id.slice(1)],j=Math.floor(u*count);
     pulse=Math.exp(-Math.abs(j-hit)*.34);
     pic=new Image();pic.src=id.slice(1)+'-'+String(j).padStart(3,'0')+'.jpg';await pic.decode()
   }else 
   if(typeof id==='number'){
     const [key,offset,len]=shots[id];
     if(key!==scene){stage=StillTheater.create({...Reels[key],captions:[],shots:Reels[key].shots.map(s=>({...s,transition:null}))},review);scene=key}
     const pos=id===4?Math.floor(u*179):id===273?Math.floor(66+u*45):Math.floor(len*.09+u*len*.84);
     pic=stage.render(offset+pos).canvas
   }else{
     pic=new Image();pic.src='../sixty/'+id+String(from+Math.floor(k*(speed||1))).padStart(3,'0')+'.jpg';await pic.decode()
   }
   c.fillStyle='#040310';c.fillRect(0,0,1920,1080);c.save();c.beginPath();c.rect(0,L,1920,H);c.clip();
   const name=title&&start>=31.5;
   let z=id===4?1:name?1.12-.1*u:id==='sky'?1.19:id==='village'?1.12:typeof id==='string'?1.02:1+.065*u;
   let y=id==='clash'&&start>=42?.437:id==='sky'?.475:.5;
   if(id==='clash'&&start>=42)z=1.44;
   if(id==='clash'&&start<42)z=1.32;
   if(id==='raw10-')z=1.2;
   if(battle){y=192/540;z=1.083+.055*u+.051*pulse;if(['!bridge-3','!conductor-3','!archive-25'].includes(id))z+=.25*(1-u)**2}
   const width=1920*z,height=width*pic.height/pic.width;
   c.imageSmoothingEnabled=typeof id==='string';
   c.drawImage(pic,(1920-width)*(battle?.39:.5),540-y*height,width,height);
   const v=c.createRadialGradient(960,510,280,960,510,1060);v.addColorStop(0,'#0b062000');v.addColorStop(1,'#07021c91');c.fillStyle=v;c.fillRect(0,L,1920,H);
   if(title&&!name){
     c.fillStyle='rgba(8,4,24,.66)';c.fillRect(0,L,1920,H);
     const a=Math.min(k/6,(n-k)/5);
     text(title,540,85,5+u*5,a);
     c.fillStyle='#e9b362';const w=260*clip(a);for(const sign of [-1,1])c.fillRect(960-w/2,540+sign*88,w,2)
   }
   if(name){
     const g=c.createLinearGradient(0,630,0,950);g.addColorStop(0,'#05021400');g.addColorStop(1,'#05021bf2');c.fillStyle=g;c.fillRect(0,630,1920,320);
     text(title,844,76,15,Math.min(1,(k+2)/3))
   }
   if(id===4&&k<40){
     // Gold flecks converge on the title as the last bell sounds.
     c.save();c.globalCompositeOperation='screen';const q=(1-k/40)**2;
     for(let j=0;j<240;j++){
       const a=j*2.39996,d=600+j%7*91;
       c.save();c.translate(260+j*167%1400+Math.cos(a)*d*q,494+j*33%92+Math.sin(a)*d*q);
       c.rotate(a+q*7);c.globalAlpha=.78*clip((40-k)/10);
       c.fillStyle=j%2?'#f7cd70':'#fff2c7';c.fillRect(0,0,2+j%5,2+q*21);c.restore()
     }
     c.restore()
   }
   if(id===4){text('THE ROAD HOME',701,46,16,(k-22)/13);text('A MAGNUS VONROBOTSSON GAME',862,29,7,(k-38)/12)}
   if(t<15.5||name||t>=45&&t<50.5||id===4){
     c.globalCompositeOperation='screen';
     for(let j=0;j<embers.length;j++){const [x,h,r]=embers[j];c.fillStyle=j%4?'#ffae50':'#ffecb9';c.globalAlpha=(.28+.24*Math.sin(t*4+j))*Math.min(1,(60-t)*2);c.fillRect((x+t*(17+r*5))%1920,948-(h+t*(18+r*14))%816,r,r)}
     c.globalAlpha=1;c.globalCompositeOperation='source-over'
   }
   if([2.5,6,14,25.5,37.75,45,54.5].includes(start)&&k<5){c.fillStyle='rgba(255,232,182,'+(.66*(1-k/5)**2)+')';c.fillRect(0,L,1920,H)}
   const shade=Math.max(1-f/6,(f-1426)/13,start===50.5?1-k/14:0,id===262?1-(n-k)/12:0);
   if(shade>0){c.fillStyle='rgba(4,3,16,'+shade+')';c.fillRect(0,L,1920,H)}
   c.restore();return out.toDataURL('image/jpeg',.95).split(',')[1]
 }
}
