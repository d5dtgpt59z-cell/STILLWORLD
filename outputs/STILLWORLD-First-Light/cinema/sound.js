// STILLWORLD · Music and sound for the three film sequences.
// Seconds are measured on the same audio clock as the action. A fixed seed
// keeps the wind, footsteps and early reflections identical across takes.
window.CinemaSound=function CinemaSound(ac,destination,id,at){
 'use strict';
 if(at===undefined)at=ac.currentTime;
 const len={ridge:15,tide:14,wire:18}[id];
 if(!len)throw Error('Unknown film '+id);
 const {min,max,sin,exp,PI}=Math,tau=2*PI;
 let seed=324647;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const rand=(a,b)=>a+random()*(b-a), hz=k=>440*2**((k-69)/12);
 const sources=[];
 function bus(to,value=1){
   const b=ac.createGain();b.gain.value=value;b.connect(to);return b;
 }
 function place(to,p){
   if(!ac.createStereoPanner)return to;
   const x=ac.createStereoPanner();x.pan.value=p;x.connect(to);return x;
 }
 function filter(to,type,f,q=.67){
   const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(to);return b;
 }
 function sample(d,ch,f,sr=16000){
   const s=ac.createBuffer(ch,Math.round(d*sr),sr);
   for(let k=0;k<ch;k++){
     const a=s.getChannelData(k);
     for(let n=0;n<a.length;n++)a[n]=f(n/sr,k,n);
   }
   return s;
 }
 // A damped piano with two slightly unequal strings and a felt hammer,
 // three bowed desks on each side, and a breathy whistle over the valley.
 const noise=sample(4,1,()=>rand(-1,1),24000);
 const piano=sample(5,1,t=>{
   const x=220*tau*t,r=exp(-1.04*t),s=x*1.0026+.08;
   return r*(.42*sin(x)+.265*sin(s))+
     r*r*(.163*sin(2.0009*x)+.098*sin(3.003*x)+.065*sin(2.002*s))+
     r**4*(.081*sin(4.011*x)+.052*sin(5.019*x)+.032*sin(6.033*x))+
     r**18*(.05*sin(8.093*x)+.028*sin(11.177*x));
 });
 const strings=sample(4,2,(t,k)=>{
   const x=tau*t,v=k?1:-1;
   const a=x*(110+v*.25)+.084*sin(x*4.25);
   const b=x*(110-v*.50)+.088*sin(x*4.75+.55)+.4;
   const c=x*110+.068*sin(x*5.25+1.4)+1.3;
   return .182*(sin(a)+.62*sin(2*a)+.47*sin(3*a)+.22*sin(4*a)+.14*sin(6*a)+
      .86*sin(b)+.44*sin(2*b)+.32*sin(3*b)+.11*sin(5*b)+
      .61*sin(c)+.43*sin(2*c)+.32*sin(3*c)+.17*sin(4*c));
 });
 const flute=sample(2,1,t=>{
   const x=tau*t,v=x*330+.119*sin(4.5*x)+.064*sin(5*x);
   return (.68*sin(v)+.14*sin(2*v)+.067*sin(3*v)+.027*sin(5*v))*(.93+.04*sin(x*4.5));
 });
 const out=bus(destination,0),room=ac.createConvolver(),amp=out.gain;
 const volume={ridge:1.72,tide:1.22,wire:1.62}[id];
 amp.setValueAtTime(0,at);
 amp.linearRampToValueAtTime(volume,at+(id==='tide'?.009:.078));
 // The wind and even the tail of the reverb stop together.
 if(id==='ridge'){
   amp.setValueAtTime(volume,at+7.747);
   amp.linearRampToValueAtTime(0,at+7.8);
   amp.setValueAtTime(0,at+10.16);amp.linearRampToValueAtTime(volume,at+10.2);
 }
 amp.setValueAtTime(volume,at+len-.82);
 amp.exponentialRampToValueAtTime(.001,at+len-.03);
 amp.linearRampToValueAtTime(0,at+len);
 const decay=id==='ridge'?2.47:id==='tide'?2.98:2.11;
 const ir=sample(3,2,t=>t<.023?0:rand(-1,1)*exp(-decay*t)*min(1,(t-.023)*39),ac.sampleRate);
 for(const [k,t,x] of [[0,.017,8],[1,.024,9],[1,.054,6],[0,.079,-6],[1,.127,-4]])
   ir.getChannelData(k)[Math.round(ac.sampleRate*t)]+=x;
 room.buffer=ir;
 room.connect(filter(out,'lowpass',4230));
 function send(wet){
   const g=bus(out);g.connect(bus(room,wet));return g;
 }
 const stage=send(.84),near=send(.36),far=send(1.36),wind=send(.06);
 function play(src,t,length,offset){
   if(offset===undefined)src.start(at+t);
   else src.start(at+t,offset);
   src.stop(at+min(len,t+length+.014));sources.push(src);
 }
 function pluck(to,t,level,a,d){
   const node=bus(to,0),g=node.gain;
   g.setValueAtTime(0,at+t);
   g.linearRampToValueAtTime(level,at+t+a);
   g.exponentialRampToValueAtTime(level*.003,at+t+d);
   g.linearRampToValueAtTime(0,at+t+d+.01);
   return node;
 }
 function tone(to,t,f,level,d,a=.004,end=f){
   const s=ac.createOscillator();
   s.frequency.setValueAtTime(f,at+t);
   if(f!==end)s.frequency.exponentialRampToValueAtTime(end,at+t+d*.68);
   s.connect(pluck(to,t,level,a,d));play(s,t,d);
 }
 function air(to,t,f,q,level,a,d,end=f){
   const s=ac.createBufferSource();
   s.buffer=noise;s.loop=true;s.playbackRate.value=rand(.86,1.1);
   const cut=filter(pluck(to,t,level,a,d),'bandpass',f,q);
   if(f!==end){
     cut.frequency.setValueAtTime(f,at+t);
     cut.frequency.exponentialRampToValueAtTime(end,at+t+d*.67);
   }
   s.connect(cut);play(s,t,d,rand(.1,3.9));
 }
 function note(bank,t,midi,v,d,pan){
   const bow=bank===strings,key=bank===piano,a=key?.007:min(d*.54,bow?.79:.16);
   const r=key?.34:bow?1.13:.25;
   const to=place(stage,pan),n=bus(to,0),g=n.gain;
   const s=ac.createBufferSource();s.buffer=bank;s.loop=!key;
   s.playbackRate.value=hz(midi)/(key?220:bow?110:330);
   s.connect(n);g.setValueAtTime(0,at+t);
   g.linearRampToValueAtTime(v,at+t+a);
   g.linearRampToValueAtTime(v*.78,at+t+d);
   g.linearRampToValueAtTime(0,at+t+d+r);
   if(key)air(to,t,930,.7,v*.13,.005,.086,438);
   if(bank===flute){
     s.detune.setValueAtTime(-18,at+t);s.detune.linearRampToValueAtTime(3,at+t+.125);
     s.detune.linearRampToValueAtTime(-5,at+t+d);
     air(to,t,1470,1,v*.33,.13,d+.24,988);
   }
   play(s,t,d+r);
 }
 function chord(t,d,v,...notes){
   const spread=[-.17,.27,-.36,.16];
   notes.forEach((p,i)=>note(strings,t+i*.043,p,v*[1,.71,.6,.51][i],d-i*.06,spread[i]));
 }
 function keys(t,span,v,...pairs){
   for(let i=0;i<pairs.length;i+=2){
     const m=pairs[i+1];
     note(piano,t+span*pairs[i],m,v*rand(.89,1.06),3.35,(m-61)*.019);
   }
 }
 function paper(t,p){
   const a=place(near,p);
   air(a,t,3270,.82,.075,.014,.155,1720);
   air(a,t+.028,929,.74,.117,.039,.268,3240);
   air(a,t+.138,2190,.87,.071,.009,.101);
 }
 function ridge(){
   // The opening leap A to C-sharp in 12/8. The last note vanishes
   // with the wind. Only the first four piano pitches return.
   const left=place(wind,-.73),right=place(wind,.66);
   air(left,0,303,.66,.136,1.92,7.62,190);
   air(right,0,511,.81,.104,2.66,7.8,210);
   air(left,.53,1830,.56,.016,1.64,5.52,1240);
   air(right,3.15,1520,.63,.015,1.21,4.82,730);
   air(right,4.88,260,.71,.16,2.58,5,161);
   air(left,5.73,630,.77,.095,1.88,4,420);
   for(const [i,t] of [1.04,1.274,1.488,1.705,1.912,2.132,2.358,2.598,2.886].entries()){
     const step=place(near,-.46+.09*i),v=rand(.85,1.08)*(i%2?.84:1);
     air(step,t,232,.75,.33*v,.006,.19,96);
     tone(step,t,rand(79,99),.057*v,.17,.004,57);
     air(step,t+.018,1160,.79,.125*v,.012,.14,530);
     air(step,t+.051,2660,.83,.041*v,.017,.22,1180);
   }
   paper(4.15,.22);
   chord(0,3.42,.093,42,49,57);
   keys(.115,.306,.134,0,57,2,61,3,68,7,66,10,61);
   chord(3.55,3.1,.091,38,54,61);
   keys(3.79,.306,.112,0,57,4,61,5,64,9,57);
   note(flute,5.01,69,.067,.788,.12);
   note(flute,5.893,73,.072,.533,.17);
   note(flute,6.542,71,.066,1.04,.12);
   chord(6.70,1.15,.074,40,47,56);
   chord(10.25,3.56,.064,47,54,57);
   keys(10.21,1,.132,0,42,.103,57,1.15,61,2.28,68,3.03,66);
 }
 function tide(){
   const right=place(near,.36),left=place(far,-.33);
   air(place(wind,-.5),0,299,.73,.071,2.6,9.6,169);
   air(place(wind,.53),.3,509,.8,.065,1.9,7.8,315);
   air(place(wind,.47),6.61,477,.67,.073,2.8,8.5,290);
   air(place(wind,-.63),7.33,1470,.83,.012,2.6,7.7,942);
   // Rope on the pulley, then the local bell in F sharp.
   for(let i=0;i<6;i++){
     const t=.012+.032*i+.002*i*i,f=158+i*16;
     air(right,t,f,5,.18,.007,.142);air(right,t,f*3.3,8,.096,.006,.118);
     tone(right,t,f,.013,.081,.005,f*1.134);
   }
   const bell=place(stage,.25);
   air(bell,.27,431,1.1,.24,.002,.184,180);
   air(bell,.27,2010,.71,.12,.001,.117);
   tone(bell,.27,119,.074,.49,.004,88);
   for(const [f,a,d,r] of [[184.21,.09,11.3,.035],[184.99,.04,9.23,.048],
       [369.99,.11,8.73,.011],[370.54,.041,8.25,.018],[440.48,.062,6.39,.009],
       [554.33,.045,5.45,.013],[742.26,.077,4.85,.005],[744.04,.026,4.38,.009],
       [1007.8,.04,2.87,.003],[1248.1,.031,2.15,.008],[1505.8,.023,1.79,.003],
       [1928.8,.014,1.35,.003],[2497.3,.011,.98,.002],[3047.4,.008,.76,.002]])
     tone(bell,.27,f,a,d,r);
   // The distant bell comes through the open window. Its A is the
   // same as the high partial that survives in the wedding-ring tap.
   const voice=filter(left,'lowpass',1870);
   for(let i=0;i<6;i++){
     const t=1.7+i*.88,v=[1,.91,.84,.94,.81,.99][i];
     for(const [f,a,d] of [[219.5,.056,5.1],[220.21,.028,4.42],[440.19,.075,4.31],
          [440.91,.028,3.88],[552.1,.027,2.74],[659.46,.035,2.71],[882.33,.038,2.32],
          [885.18,.014,1.91],[1196.2,.017,1.44],[1457.6,.013,.96],[1769.8,.008,.56]])
       tone(voice,t,f,a*v,d,.011+14/f);
     air(voice,t,689,.85,.147*v,.009,.242,302);
     tone(voice,t,255,.056*v,.53,.014,197);
   }
   const tap=place(stage,-.19);
   for(const [f,a,d] of [[440.19,.022,1.91],[659.46,.027,1.45],[882.33,.081,1.74],
     [885.18,.04,1.18],[1457.6,.039,.76],[1769.8,.051,.42],[2241.3,.033,.26],[3125.9,.023,.14]])
     tone(tap,7.2,f,a,d,.0017);
   air(tap,7.2,2710,1.13,.153,.001,.048,1420);
   tone(tap,7.202,1264,.045,.05,.001,1211);
   // Give Venn the entire recording before the melody resumes.
   chord(7.87,2.95,.076,38,54,61);
   keys(8.19,.49,.131,0,57,1.04,61,3.09,69,5.19,68);
   chord(10.79,2.39,.091,42,49,57);
   keys(10.95,.49,.118,0,54,.95,61,2.36,66);
   note(flute,11.68,61,.046,1.47,.15);
 }
 function wire(){
   // Copper conducts the high modes first. A returning note is shorter
   // and quieter, on the far side of the lift.
   const hall=place(far,-.54),shaft=place(wind,.42);
   air(hall,0,137,1.13,.089,1.62,7.2,72);
   air(shaft,.02,419,.77,.069,1.12,6.06,176);
   air(hall,4.65,195,.88,.085,1.22,5.4,123);
   function knock(t,p,v,back){
     const b=place(back?stage:near,p);
     air(b,t,531,.87,.27*v,.002,.154,194);
     air(b,t,2684,.82,.17*v,.001,.057,613);
     tone(b,t,107,.122*v,.31,.002,78);
     for(const [f,a,d] of [[172,.112,.43],[302,.084,.31],[671,.056,.218],
       [1217,.038,.15],[1758,.022,.14],[2674,.016,.09]])
       tone(b,t,f,a*v,d,.0018);
     for(const [f,a] of [[138.66,.048],[278.57,.037],[421.11,.019],[582.72,.012],[1103.5,.011]]){
       tone(b,t+.015,f*1.015,a*v,back?1.42:2.54,.018,f);
       tone(b,t+.047,f*.996,a*v*.56,back?1.28:2.48,.033,f*1.001);
     }
   }
   knock(.1,.36,1,false);
   air(hall,.23,2160,2.4,.061,.137,1.55,189);
   knock(3.45,-.34,.84,true);
   // The answering interval completes the ascent left hanging on the ridge.
   chord(4.13,3.57,.083,47,54,57);
   keys(4.33,.44,.129,0,54,1.16,57,3.13,61,5.9,66,7.52,69);
   chord(7.55,2.41,.086,40,47,56);
   keys(7.79,.44,.102,0,52,2.1,59,3.02,64,4.21,68);
   paper(8.45,-.18);
   air(place(wind,.53),9.2,1760,.87,.027,1.36,3.21,3313);
   chord(9.99,3.14,.095,45,52,61,64);
   keys(10.08,.52,.129,0,57,.97,64,1.15,69,3.03,73,4.93,71);
   note(flute,10.65,69,.065,.92,.15);
   note(flute,11.68,73,.069,.65,.13);
   note(flute,12.41,71,.058,.89,.09);
   chord(13.07,1.84,.09,38,54,61);
   keys(13.2,.49,.103,0,57,.94,64,2.12,61);
   note(flute,13.39,69,.06,.66,.08);
   note(flute,14.16,66,.054,.73,.06);
   chord(15.07,1.74,.09,45,52,61);
   keys(15.14,.51,.118,0,52,.5,57,1,61,2,69);
   note(flute,15.16,64,.061,1.34,.04);
 }
 ({ridge,tide,wire})[id]();
 return {duration:len,stop(){
   const t=ac.currentTime;
   amp.cancelScheduledValues(t);
   amp.setTargetAtTime(0,t,.008);
   for(const source of sources)source.stop(t+.06);
 }};
};
