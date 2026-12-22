// STILLWORLD • The Space Between Two Whistles
// Original score. The A–C# figure and its final twelve-note answer are shared
// with the morning ensemble in theater/audio/home.hpp. All timbres are made
// here. There are no external samples, fetches, clocks or audio contexts.
window.HomeThemes=(()=>{
 'use strict';
 const R=22050, N=2048;
 // Eight bars of eighth notes. A dot rests, a dash ties, letters a..g
 // ascend from A4 through G#5. Lower-case notes never indicate harmony.
 const books={
  childhood:[83,'pipe','D A B E D F B E','a---c--- b---.... ..a-c-e- b---.... a---c--- f-e-c--- d---b--- ........'],
  street:[102,'pipe','A D F E A D B E','a-c-e--- d--cba-- c--ba-e- b---g--- a-c-e--f e-c-b-a- b--dc-b- g---e---'],
  venn:[84,'reed','F D A E B F D E','1---5-6- 4--32--- 3-2-1--- 7---.... 2---45-- 3--21--- 4---3-2- 2---....'],
  father:[71,'horn','D A B E F D B E','1---3--- 2-1----- 4---2--- 5---.... 6---5-3- 4--32--- 2---4-6- 5-----..'],
  sable:[110,'harp','D E C F D A B E','d--e-c-b e---b--- ..c-e-g- f--ec--- d--e-c-b a---c--- b-d-f--e b---....'],
  pip:[128,'glass','A E F D A C D E','e.e.c-a. b---.bcd c-a-.ac. f---e-d- e.e.c-a. g-e-.eg. f.e.d-b- e---....'],
  hush:[65,'glass','B F D E B C D G','..b---c. a-...... ..f---e. b---.... ..b---c. g-...... f---..d. e---....'],
  archive:[67,'reed','M X M W X M U V','1---..5- 4-----.. 1---..5- 6-----.. 4---..2- 3---1--- ..2-..4- 5-------'],
  roads:[116,'horn','A D F E D A B E','a--ce-g- f--ed--- c--ba-c- b---..e- f-e-d--c a---5--- 6-a-b-d- e---b---'],
  broken:[63,'pipe','M U X V M W U V','a--c.... f-----.. ..d----- e-...... a--c.... e-----.. d---..b- ........'],
  ship:[106,'reed','A F B E D A B E','1--35--- 6--53--- 4-2-4--6 5-----.. 4--65--- 3--21--- 2-4-6--2 5-----..'],
  flight:[138,'horn','D A F E D A B E','d---e--f e-c-..a- c--ef--- g---e--- f-e-d--f e---c--a b-d-f--g e-----..'],
  saltmead:[74,'glass','U X M V U X W V','..f---e- d--c.... a-----.. ..b----- f---e--d d---..b- c---a--b e-......'],
  heart1:[140,'horn','M X M V U X W V','1.1.5--4 4-2-4--- 1.1.5--3 2---5--- 6-5-4--3 4.4.2--4 3---5--6 5----...'],
  heart2:[168,'reed','M W X V U X W V','a.e.a.e. g.d.g.d. f.c.f.c. e---..b. f-e-f-d- d.c.b.a. c-e-g--e b---e---'],
  heart3:[110,'pipe','M U X V D F B E','a---c--- b---..f- d---ba-- e---.... a---c--- b---..a- b-d-f--e e-------'],
  morningAfter:[94,'pipe','D C B E A D E A','a---c--- b---7--- 6---a-b- c---e--- c---b--- a------- e-c-b-7- a-------']
 };
 const chords={A:[33,52,57,61],B:[35,50,54,61],C:[37,52,56,59],D:[38,54,57,64],E:[40,52,56,59],F:[30,49,57,61],G:[32,52,59,62],
 M:[33,52,57,60],U:[29,48,57,60],V:[40,52,56,62],W:[31,50,55,59],X:[38,53,57,60]};
 // Small single-cycle PCM instruments. Partial weights, onset, decay, release.
 const bank={
  pipe:[[1,.18,.11,.02,.03],.067,.23,.14],
  reed:[[.89,.19,.49,.08,.18,.08,.1],.047,.24,.14],
  horn:[[1,.63,.27,.19,.08,.05],.082,.29,.2],
  strings:[[.9,.53,.32,.12,.14,.07,.12,.03,.04],.23,.15,.32],
  harp:[[1,.52,.16,.16,.03,.08],.006,4.5,.2],
  glass:[[1,.12,.34,.02,.09,.01,.1],.004,2.6,.35],
  bass:[[1,.45,.26,.16],.015,1.6,.12],
  drum:[[1,.35,.14],.003,9,.15]
 };
 const samples={};
 function instrument(name){
   if(samples[name])return samples[name];
   const weights=bank[name][0],pcm=new Int16Array(N),gain=32760/weights.reduce((a,b)=>a+b,0);
   for(let i=0;i<N;i++)for(let h=0;h<weights.length;h++)pcm[i]+=gain*weights[h]*Math.sin(2*Math.PI*i*(h+1)/N);
   return samples[name]=pcm
 }
 function sheet(id){
   const [tempo,lead,line,melody]=books[id],beat=30/tempo,events=[];
   const quiet=['hush','saltmead','broken','archive'].includes(id),battle=id.startsWith('heart');
   const bars=line.split(' '),notes=melody.split(' ');
   const add=(t,n,b,v,ins,pan=0)=>events.push([t*beat,n,b*beat,v,ins,pan]);
   for(let i=0;i<16;i++){
     const repeat=i>=8,j=i%8,t=i*8,part=bars[j],ch=chords[part];
     const octave='MUXWV'.includes(part)?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11];
     // Four voices spread out under a single reed. On the return, bass
     // moves and another player imitates the tune at the opposite window.
     add(t,ch[0],quiet?6.5:4,.128,'bass');
     if(!quiet)add(t+4,ch[0]+(repeat?7:12),3.5,.084,'bass');
     if(!quiet||repeat||j%2===0)ch.slice(1).forEach((n,k)=>add(t+.04*k,n,7.8,quiet?.037:.051,'strings',k*.45-.47));
     if(j===0||j===4){
       const echo={roads:[1,2,3],broken:[3,2],ship:[1,3,2],flight:[1,2,3,2],hushAfter:[3,2,1],street:[1,2,3,1]}[id];
       echo?.forEach((k,index)=>add(t+index*1.5,ch[k]+12,2.3,.044,id==='broken'?'reed':'glass',-.32))
     }
     const arp=[1,2,3,2,1,3,2,3];
     for(let k=0;k<8;k++){
       if(quiet&&k!==3&&k!==7)continue;
       if(!quiet&&!battle&&!repeat&&k%2===1)continue;
       if(battle&&id!=='heart3'){
         if(k===0||k===4||id==='heart2'&&k===6)add(t+k,34,1.7,.19,'drum');
         add(t+k,ch[arp[k]]-(k%2?0:12),.75,k%2?.04:.095,'strings',-.2)
       }
       add(t+k+.05,ch[arp[k]]+(k===7?12:0),1.8,quiet?.055:.063,'harp',.39)
     }
     const s=notes[j];
     for(let k=0;k<s.length;k++){
       const a='1234567abcdefg'.indexOf(s[k]);if(a<0)continue;
       let len=1;while(s[k+len]==='-')len++;
       const n=57+octave[a%7]+(a>=7?12:0);
       add(t+k,n,len*.92,lead==='glass'?.137:.153,repeat&&lead==='harp'?'pipe':lead,-.1);
       if(repeat&&len>1)add(t+k+.09,n+(n>=69?-12:12),len*.83,.056,battle?'horn':'pipe',.32)
     }
   }
   return {events,seconds:beat*128}
 }
 function render(ctx,id,once=false,limit=Infinity){
   const {events,seconds}=sheet(id);
   const len=Math.round(Math.min(limit,seconds)*R),buf=ctx.createBuffer(2,len,R);
   const l=buf.getChannelData(0),r=buf.getChannelData(1);
   for(const [time,n,dur,vol,name,pan] of events){
     const start=Math.round(time*R);if(start>=len)continue;
     const wave=instrument(name),[,a,decay,rel]=bank[name],length=Math.round((dur+rel)*R);
     const rate=440*2**((n-69)/12)*N/R,slow=name==='strings'||name==='pipe',fall=Math.exp(-decay/R);
     let env=vol/32768,phase=0,rateNow=rate;
     for(let j=0,i=start;j<length;j++,i++){
       if(i===len){if(once)break;i=0}
       if(j%128===0){
         if(slow)rateNow=rate*(1+.0028*Math.sin(j/R*28+pan*4));
         if(name==='drum')rateNow=rate*(1+1.9*Math.exp(-j/(R*.032)))
       }
       const x=wave[(phase|0)&(N-1)]*env*Math.min(1,j/(R*a),(length-j)/(R*rel));
       l[i]+=x*(1-pan);r[i]+=x*(1+pan);env*=fall;phase+=rateNow
     }
   }
   // Cross-channel early reflections. Wrap the echo, not the dry attack.
   for(let i=len-1;i>=0;i--){
     if(i>=2639||!once)l[i]+=.18*r[(i+len-2639)%len];
     if(i>=3299||!once)r[i]+=.18*l[(i+len-3299)%len];
     if(once&&len-i<R*.45){l[i]*=(len-i)/(R*.45);r[i]*=(len-i)/(R*.45)}
   }
   return buf
 }
 function route(base,stage,room,mode,cabin,broken,speaker,won){
   if(stage==='childhood'||base==='childhood')return 'childhood';
   if(base==='morningAfter')return base;
   if(cabin&&base==='homecoming')return 'ship';
   if(mode&&base==='road')return cabin||mode==='mount'?'ship':mode==='air'?'flight':broken?'broken':'roads';
   if(['title','fight','boss','final','loss','win','store','end'].includes(base)||base?.startsWith('heart')||base==='hushAfter')return base;
   if(stage==='minutes'&&room==='measure'&&won)return 'hushAfter';
   if(stage==='minutes'&&room==='lastStep')return 'hushAfter';
   if(!base)return base;
   if(stage==='round'||stage==='spire'&&room==='red')return 'pip';
   if(stage==='spire'&&room==='home'||stage==='minutes'&&room==='blue'||stage==='morning'&&room==='inside')return 'father';
   if(stage==='morning'&&room==='laneDawn'||stage==='spire'&&room==='lane')return 'street';
   if(stage==='city'&&room==='hall'||stage==='sender'&&room==='docket')return 'hush';
   if(stage==='soundings'&&room==='pilgrim'||stage==='doorway'&&room==='survey')return 'sable';
   if(room==='saltmead'||room==='pressure'||stage==='station'&&room==='siding')return 'saltmead';
   if(stage==='register'||stage==='wire')return 'venn';
   if(stage==='spire'&&room==='engine'||stage==='minutes'&&room==='measure'||stage==='doorway'&&room==='threshold')return 'archive';
   return base
 }
 function kettle(ctx,dest){
   [69,73].forEach((n,i)=>{
     const o=ctx.createOscillator(),v=ctx.createGain(),at=ctx.currentTime+.02+i*.64;
     o.frequency.setValueAtTime(440*2**((n-69)/12)-10,at);
     o.frequency.linearRampToValueAtTime(440*2**((n-69)/12),at+.08);
     v.gain.setValueAtTime(0,at);v.gain.linearRampToValueAtTime(.18,at+.09);v.gain.exponentialRampToValueAtTime(.0001,at+.89);
     o.connect(v);v.connect(dest);o.start(at);o.stop(at+.9);o.onended=()=>{o.disconnect();v.disconnect()}
   })
 }
 // A knuckle on a hollow door and a ratchet running out of torque.
 function wood(ctx,dest,wind=false,delay=0){
   const n=wind?11:1,src=ctx.createBufferSource();
   const buf=ctx.createBuffer(1,Math.round(R*(wind?2.9:.44)),R),pcm=buf.getChannelData(0);
   let seed=421,t=0;
   for(let i=0;i<n;i++){
     const start=Math.floor(R*t),root=wind?300-13*i:151;
     for(let j=0;j<R*.36;j++){
       const sec=j/R,phase=2*Math.PI*sec*root;
       seed=(Math.imul(seed,1664525)+1013904223)>>>0;
       const body=Math.sin(phase)+.42*Math.sin(1.68*phase)+.15*Math.sin(3.42*phase);
       const tap=(seed/2147483648-1)*Math.exp(-216*sec);
       pcm[start+j]+=(wind?.11:.32)*Math.min(1,j/20)*(tap+body*Math.exp(-(wind?50:21)*sec))
     }
     t+=.067+i*i*.005
   }
   src.buffer=buf;src.connect(dest);src.onended=()=>src.disconnect();src.start(ctx.currentTime+delay)
 }
 const films={
   home_kettle:'childhood',home_tower:'street',home_boots:'father',home_apple:'archive',
   home_letter:'venn',home_hush:'hush',home_abbey:'archive',home_drawer:'hush',home_soup:'father',
   home_rupture:'heart2',home_alone:'broken',home_latch:'venn',home_chart:'sable',
   home_orrik:'saltmead',home_noll:'pip',home_sign:'hush',home_crew:'ship',
   home_flight:'flight',home_truth:'saltmead',home_heart:'archive',home_morning:'morningAfter',home_credits:'morningAfter'
 };
 function film(ctx,dest,id,seconds){
   if(['home_silence','home_wait'].includes(id))return true;
   const track=films[id];if(!track)return false;
   if(id==='home_kettle'){kettle(ctx,dest);return true}
   const duration=window.Reels?.[id]?.shots?.reduce((tot,s)=>tot+s.frames,0)/24;
   const src=ctx.createBufferSource(),gain=ctx.createGain();
   // Leave the cadence for the full ensemble at the open window.
   const dawn=id==='home_morning',span=seconds||duration||18;
   src.buffer=render(ctx,track,true,dawn?Math.min(span,4.9):span);
   gain.gain.value=dawn?.27:.52;
   src.connect(gain);gain.connect(dest);src.start();return true
 }
 return {has:id=>Object.hasOwn(books,id),ids:Object.keys(books),render,route,sheet,kettle,wood,film,films}
})();
