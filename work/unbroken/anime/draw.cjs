const fs=require('fs'),pi=Math.PI,{sin,cos}=Math;
let seed=922;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
let svg='',defs=''; const ink='#160e28',gold='#ffba47',sun='#fff6bc',none='none';
function group(t='',a=1){svg+='<g transform="'+t+'" opacity="'+a+'">'}
function end(){svg+='</g>'}
function p(d,f=ink,c=ink,w=4,a=1){svg+='<path d="'+d+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+w+'" opacity="'+a+'"/>'}
function line(d,c=ink,w=2,a=1){p(d,none,c,w,a)}
function e(x,y,r,f,c=none,w=1,h=r){svg+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+w+'"/>'}
function grad(id,colors,angle=0,rad=false){
let tag=rad?'radialGradient':'linearGradient'
defs+='<'+tag+' id="'+id+'" '+(rad?'':'x1="0" x2="1" gradientTransform="rotate('+angle+' .5 .5)"')+'>'+colors.split(' ').map((c,i,all)=>'<stop offset="'+(i/(all.length-1))+'" stop-color="#'+c+'"/>').join('')+'</'+tag+'>';return 'url(#'+id+')'}
const metal=grad('brass','74312e e88132 fff5a1 ffac34 9c4328 ffe48c',58),glow=grad('light','fffada ffd45aaa ff660000',0,true),flare=grad('aura','fffddb ffd665ea ff7f2c00',0,true);
const sky=grad('sky','142456 634c97 e5788b ffb26a ffe7aa',90),skin=grad('skin','c05c64 ff9a66 ffc28a ffdd9f',-20),shadow=grad('shade','6b2c50 b44849 e56b45',-15),blue=grad('coat','0c152d 123853 18aaa9 0c3856',65),red=grad('red','420f32 9b1333 ee282b ff6030',-25),cap=grad('cap','132043 314275 0d1530',80)
p('M0 0H1600V900H0Z',sky,none)
e(798,340,490,glow)
for(let i=0;i<56;i++){
 const x=rand()*1700-60,y=rand()*476;
 group('translate('+x+' '+y+') scale('+(rand()*1.8+.3)+' .64) rotate(-8)',.16+rand()*.49)
 p('M-200 14Q-90 11 -62 0Q-46 -12 -28 -10Q-8 -37 25 -18Q38 -20 54 -8Q96 -10 128 4L240 12Q76 9 -200 14',y<210?'#e893ac':'#fff1b0',none)
 line('M-93 8Q-50 -9 -23 -7Q-7 -34 25 -17',sun,2);end()
}
e(800,225,191,flare);e(800,225,107,sun);e(800,225,99,grad('moon','391944 14142f',70));
for(let i=0;i<80;i++){
 group('translate(800 225) rotate('+i*4.5+')',.32+rand()*.64);p('M-1 -103L0 -'+(110+rand()**3*80)+'L2 -107',sun,none);end()
}
e(800,225,132,none,sun,1);e(800,225,126,none,gold,2);e(871,301,59,flare)
for(let j=0;j<2;j++)for(let i=0;i<33;i++){
 let x=i*53-12,y=550+j*80-rand()*150
 group('translate('+x+' '+y+')',.6+j*.22)
 p('M-38 400V0L-46 5 0 -66 46 5 37 0V400',j?'#4a3765':'#99526c',none)
 line('M-46 5L0 -66 46 5',gold,4)
 for(let k=0;k<3;k++)line('M'+(-20+k*20)+' 18v26',sun,6)
 end()
}
function gear(r,n,fill){
 e(0,0,r,fill,ink,3);e(0,0,r*.8,none,gold,1.5);
 for(let i=0;i<n;i++){group('rotate('+360*i/n+') scale('+r/50+')');p('M-5 -39L-5 -55H5V-39',fill,none);end()}
 e(0,0,r*.59,ink);e(0,0,r*.39,metal);e(0,0,r*.18,ink)
}
function jewel(x,y,r){
 group('translate('+x+' '+y+') scale('+r/40+')')
 e(0,0,41,ink);e(0,0,38,metal);e(0,0,32,'#8a3520');e(0,0,30,none,sun,1)
 for(let i=0;i<10;i++){group('rotate('+36*i+')');p('M0 -10Q-19 -22 0 -29Q-8 -21 7 -12',gold,none);end()}
 e(0,0,12,metal);e(0,0,7,'#ff8022');e(-3,-4,3,sun);end()
}
// Each lock has a separate shadow plane, lit edge and fine flyaway.
const dark=['#100f29','#231946','#3b2868','#644496','#a16bba','#64e3ee'],aub=['#300f2b','#5e1427','#9f2224','#ea491a','#ff9a2b','#ffdc64']
function lock(x,y,a,b,c,d,u,v,w,col,h=1){
 let nx=(v-y),ny=x-u,L=Math.hypot(nx,ny);nx*=w/L;ny*=w/L
 const path=(i,j,k=0,l=0)=>'M'+x+' '+y+'C'+[a+nx*i,b+ny*i,c+nx*j,d+ny*j,u,v]+'C'+[c+nx*l,d+ny*l,a+nx*k,b+ny*k,x,y]
 p(path(.86,.59,-.65,-.36),col[1],col[0],3)
 p(path(.87,.6,-.06,-.12),col[2],none)
 p(path(.78,.45,.56,.15),col[3],none)
 if(h)p(path(.92,.6,.79,.55),col[h===2?5:4],none)
 line('M'+[x,y]+'C'+[a+nx*1.03,b+ny*1.03,c+nx*.7,d+ny*.7,u,v],h?col[4]:col[0],1)
}
function face(s){
 const col=s?aub:dark
 const from=svg.length;
 // Neck, ear, jaw
 if(s)p("M255 354L405 381L401 498L259 471Z",shadow,none)
 p('M137 324Q201 425 141 545L356 620L397 398L269 292Z',skin)
 p('M157 335L196 499L255 475L335 565L377 449Z',shadow,none)
 p('M168 191Q267 82 409 130Q470 148 490 232L493 276L518 327L496 340L492 359L482 370L484 385Q471 399 468 431Q465 451 442 454L319 430Q271 408 247 370L192 359L135 295Z',skin,ink,5)
 p('M151 255L290 187L452 195L468 233L396 227L418 244L336 234L303 279L331 264L294 312L236 288L269 350L222 357L166 324Z',shadow,none)
 p('M463 199L490 272L518 327L507 331L477 302L481 265L445 229Z','#ffdf97',none)
 p('M474 277L487 319L460 334L483 339L513 328L488 328Z','#e47c50',none)
 line('M469 336Q477 331 484 335M493 339l6 -3',ink,2)
 p('M261 375Q297 414 333 418L450 452L318 430Q279 415 261 375','#b4544c',none)
 line('M489 225L493 275L518 327L497 339M482 384L468 432Q464 449 447 451',sun,4)
 p('M230 296C171 228 139 310 195 350Q222 374 244 344',skin)
 p('M224 311Q180 262 187 311Q198 295 207 321Q185 322 221 342L230 337L213 328Z','#a53d40',none)
 line('M192 294Q205 286 222 315M224 339Q201 326 215 318',ink,2)
 if(!s){
  p('M279 356L426 237L350 307L362 293Z','#a3414b',none);line('M315 330L376 280','#ffd09e',2)
  for(let q=0;q<58;q++){let x=294+rand()*163,y=411+.24*(x-294)-rand()**2*21;line('M'+x+' '+y+'l-2 5','#87383d',1.3)}
 }
 // Hand-shaped eyes, catchlights and brows
 for(let j=0;j<2;j++){
  group(j?'translate(463 39) scale(-.39 .89) translate(-364 0)':'')
  let iris=s?'#006272':'#313571'
  p(s?'M324 270Q364 222 419 271Q379 302 324 270':'M318 261Q351 240 414 275Q363 292 318 261','#fff5da',ink,2)
  group(j?"translate(-32 0)":"translate(2 0)");e(379,266,s?19:15,iris,ink,2,s?19:13)
  e(381,265,9,ink);e(373,259,5,sun);e(386,275,3,s?'#93ffea':'#adbbff');end()
  p(s?'M301 245L331 254Q373 221 422 270Q362 235 326 272L311 262L322 262Z':'M302 250Q350 237 418 274Q342 252 320 265Z',ink,none)
  p(s?'M306 231Q343 204 376 219L422 231Q395 231 355 223Z':'M292 212Q346 211 428 249L412 258L331 233Z',col[0],none)
  line('M332 241Q364 232 398 250M348 288Q371 294 392 286','#9b3f42',2)
  if(s)line('M327 260l-15 -14M335 254l-11 -15',ink,3)
  end()
 }
 p('M443 357L482 361L486 370L466 369Z','#bf5051',none)
 p('M415 373Q444 353 463 359L488 366L458 365Q438 364 415 373',ink,none)
 line('M450 382Q466 380 473 385','#ec9865',3)
 for(let i=0;i<8;i++)line('M'+(333+i*5)+' '+(305-2*Math.sin(i*.5))+'l-5 7','#cb5352',1.4)
 if(s){
  let faceArt=svg.slice(from).replaceAll('518 327','508 323').replaceAll('496 340','491 337').replaceAll('482 384L468 432Q464 449 447 451','482 384Q470 424 447 434').replaceAll('484 385Q471 399 468 431Q465 451 442 454L319 430Q271 408 247 370','484 385Q468 430 447 434Q352 427 285 370L247 354').replaceAll('M261 375Q297 414 333 418L450 452L318 430Q279 415 261 375','M258 349Q316 394 351 403L445 433Q351 427 285 370Z').replaceAll('M415 373Q444 353 463 359L488 366L458 365Q438 364 415 373','M416 355Q445 363 463 357L485 363L457 364Q435 365 416 355').replaceAll('L507 331','L501 327')
  svg=svg.slice(0,from)+faceArt
 }
}
function human(s){
 const col=s?aub:dark
 group(s?'translate(1558 22) scale(-1.17 1.17) rotate(1 330 300)':'translate(15 5) scale(1.24) rotate(-5 330 300)')
 p('M162 408C45 369 22 206 123 114Q184 36 316 63C413 24 507 81 522 186L491 304L446 195L227 286L205 425Z',col[1])
 for(let i=0;i<16;i++){
  let y=145+i*17+23*sin(i*2.7);
  lock(254,y-32,92,y-134+55*cos(i*4),118,y+118+53*sin(i*3),-30+rand()*110,y-43+rand()*95,64+rand()*32,col,i%4?0:2)
 }
 if(s)for(let i=0;i<10;i++)lock(197+i*11,251,80,442,328,471,40+i*22,580,101,col,i%2)
 for(let i=0;i<3;i++)lock(415,125+i*12,479,92,604,154+i*16,508+i*7,242+i*18,54,col,2)
 face(s)
 // crown and fringe
 p('M147 313Q96 172 173 134C193 41 386 41 411 95Q488 86 488 202Q414 155 347 202L262 276L229 317Q201 240 147 313Z',col[1])
 for(let i=0;i<9;i++){
  let y=95+i*19+11*cos(i*2.8)
  lock(410-i*12,y-13,279,y-101+34*cos(i*4),150,y+104+33*sin(i*3.4),33+rand()*82,y-47+rand()*63,78-i*2,col,i%3===0?2:0)
 }
 lock(427,119,377,14,282,72,248,11,54,col,1)
 lock(454,151,441,39,346,73,304,26,58,col,1)
 lock(441,125,468,55,539,111,495,138,42,col,2)
 lock(453,129,511,110,542,190,498,260,54,col,2)
 lock(466,119,387,70,350,236,203,209,77,col,1)
 lock(418,133,304,78,330,221,187,190,46,col,0)
 lock(356,155,286,208,278,263,208,309,69,col,1)
 lock(300,211,224,229,241,288,255,345,45,col,0)
 for(let i=0;i<12;i++){
   const v=sin(i*2.19)
   line('M'+[432-6*i,124+v*9]+'Q'+[257,228-9*i,192-7*i,134+v*43],col[4],1.1,.18)
 }
 if(s){
  lock(365,164,271,242,372,299,316,357,29,col,1)
  lock(443,116,397,164,491,164,399,258,41,col,2)
  line('M317 216C244 292 392 337 298 414Q265 441 283 474',col[0],4)
  line('M322 218C245 293 397 337 302 415',col[3],2)
  for(let j=0;j<8;j++){
   group('translate('+(274-j*17)+' '+(161+j*12)+') rotate(39)')
   p('M-22 0Q0 -29 21 6Q1 21 -22 0',col[2],ink,3);line('M-14 -2Q-2 -13 14 2',col[4],2);end()
  }
  line('M173 117L292 162',ink,10);line('M173 117L292 162',metal,6);jewel(231,139,18)
  line('M213 346V369',metal,5);e(213,346,6,gold,ink,2);p('M213 364Q181 411 213 411Q240 406 213 364',metal,ink,2);e(209,393,3,sun)
 }else{
  lock(472,120,390,110,421,214,294,209,54,col,1)
  lock(450,111,483,164,452,214,391,301,49,col,1)
  lock(331,178,260,232,253,268,292,337,42,col,0)
  lock(214,195,122,251,184,329,87,353,48,col,2)
  lock(165,298,116,330,200,393,115,447,43,col,0)
 }
 // costumes
 p('M-165 786L-30 566L118 497L194 446L238 527L357 541L395 473Q454 461 494 508L613 751Z',cap)
 if(s){
  p('M152 491L177 413Q281 400 299 491Q301 447 411 460L387 592L306 643Z','#ffdb98')
  for(let j=0;j<10;j++)line('M'+(186+j*20)+' '+(428+Math.min(j,5)*8)+'l-10 92','#ae6150',3)
  p('M-39 752L54 497L54 421Q169 397 292 544Q364 460 497 461L576 762Z',blue)
  line('M55 426Q169 397 292 550Q364 460 497 466',metal,11)
  for(let i=0;i<9;i++){
   group('translate('+(81+21*i)+' '+(451+i*i*1.32)+') rotate('+(i*6)+')')
   line('M-9 0Q11 4 8 17Q1 25 -1 15Q3 10 5 16M5 7L13 0',gold,2.5);end()
  }
  p('M-73 530Q80 426 326 562Q402 510 500 493L576 677Q326 599 43 754L-77 758Z',blue)
  p('M-72 554Q82 463 296 571Q129 523 52 561L166 569L-69 623M-60 727Q82 561 365 559Q188 605 52 751',ink,none)
  line('M-30 529Q84 456 322 562Q410 503 498 500','#4ce9e7',6)
  jewel(332,562,35);e(332,562,18,'#005779',gold,2);e(329,555,7,'#81ffff')
 }else{
  p('M147 498L160 426L266 444L301 533L361 490L392 462L493 449L492 539Z',cap)
  line('M163 433L261 449L302 540M374 492L396 467L486 457',gold,5)
  p('M-146 744Q-38 587 -41 482Q-8 394 128 403L140 473Q271 529 373 491Q482 428 533 463L582 729Z',red)
  for(let i=0;i<5;i++){
   let y=419+i*43;
   p('M-125 '+(y+141)+'Q42 '+(y-86)+' 157 '+(y+40)+'Q242 '+(y+113)+' 488 '+(480+i*10)+'Q255 '+(y+135)+' 122 '+(y+63)+'Q24 '+(y+11)+' -125 '+(y+141),i%2?'#520e28':'#7c1029',none)
  }
  p('M-110 657Q123 540 272 539Q421 509 529 458L546 553Q317 542 -91 755Z',red)
  line('M-106 657Q116 539 272 539Q416 509 529 458','#ff7243',5)
  p('M-75 706Q246 552 440 540Q283 568 200 621L209 606Z','#700d32',none)
  p('M386 557L434 564L285 796L230 774Z','#501c2a')
  line('M411 561L261 779','#b9552c',4)
  group('translate(352 642) rotate(32)');line('M-30 -21H30V21H-30Z',metal,10);end()
  jewel(419,537,53)
 }
 end()
}
human(false);human(true)
function pip(){
 group('translate(826 735) rotate(6) scale(1.01)')
 for(let j of [-1,1]){
  group('scale('+j+' 1)')
  for(let k=0;k<3;k++){
   group('rotate('+(-18*k)+' 124 108)')
   p('M108 100Q192 31 269 31Q266 92 125 123Z','#ffedbd',ink,5)
   p('M135 110Q228 59 247 52Q202 100 135 110','#dc8146',none);end()
  }
  end()
 }
 e(0,167,161,cap,ink,7,95)
 p('M-132 51Q-78 104 119 60L163 133Q34 175 -141 119Z',red)
 line('M-113 82Q-13 142 144 90','#ff6b36',9)
 p('M-134 0L-151 -80L138 -112Q176 -16 139 49Q105 104 -62 78Q-122 69 -134 0Z',grad('mask','74312c ffab2e ffe882 e06722',-40),ink,6)
 p('M-114 -15Q-35 77 126 59Q43 109 -94 66Z','#9d4225',none)
 for(let j of [-1,1]){
  group('translate('+(j===1?95:-29)+' -16)')
  e(0,0,39,'#5e2729',ink,4,49);e(0,0,34,metal,none,0,45);e(0,0,31,'#572231',none,0,42)
  e(3,-1,26,'#fff699',none,0,36);e(9,-9,19,'#fffef4',none,0,25);e(5,0,65,glow)
  line('M-35 -49Q0 -75 29 -56',ink,10);line('M-35 -50Q0 -76 29 -57',gold,4);end()
 }
 p('M14 48Q35 22 57 46Q36 38 14 48',ink,none)
 e(-125,-17,48,metal,ink,6,58)
 group('translate(-132 -17) scale(.86 1)');gear(39,14,metal);end()
 for(let i=0;i<6;i++)e(-73+i*35,67+4*sin(i*.63),3,metal,ink,1)
 p('M-175 -48C-226 -180 -81 -264 89 -227Q182 -209 170 -110Q-22 -139 -175 -48Z',cap,ink,7)
 line('M-184 -77Q-66 -166 164 -120',metal,15)
 line('M-183 -97Q-65 -181 155 -136','#8082ac',3)
 p('M-87 -102Q79 -167 207 -103Q212 -71 150 -77Q50 -102 -87 -102',ink,ink)
 line('M-87 -102Q79 -167 207 -103',metal,8)
 jewel(-127,-85,22)
 group('translate(38 -171) rotate(-9)')
 for(let j of [-1,1]){group('scale('+j+' 1)');for(let k=0;k<3;k++)p('M22 0L'+(88-k*11)+' '+(-22+13*k)+'Q66 '+(10+k*8)+' 25 17Z',metal,ink,2);end()}
 p('M-33 -20H33V21H-33Z',metal,ink,3);line('M-33 -20L0 7 33 -20',ink,3);end()
 e(62,-195,45,glow)
 end()
}
pip()
for(let i=0;i<90;i++){
 const x=rand()*1600,y=rand()*900
 if(y<540&&(x>225&&x<640||x>900&&x<1380))continue
 group('translate('+x+' '+y+') rotate(49)',.48+rand()*.52)
 const r=rand()**3*5+.65;e(0,0,r*5,glow);e(0,0,r*.55,sun,none,1,r*1.52);end()
}
group('',.31);e(781,236,339,grad('amber','ffb638cc ff783000',0,true));end()
fs.writeFileSync('Harbor.svg','<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1350" viewBox="0 0 1600 900" stroke-linejoin="round" stroke-linecap="round"><defs>'+defs+'</defs>'+svg+'</svg>')
