const fs=require('fs')
let d=fs.readFileSync('v1.cjs','utf8')
d=d.replace("const col=s?aub:dark\n // Neck","const col=s?aub:dark\n const from=svg.length;\n // Neck")
.replace('function human(s){', 'function human(s){')
.replace(' for(let i=0;i<8;i++)line', ' for(let i=0;i<8;i++)line')
.replace('\n}\nfunction human',`
 if(s){
  let faceArt=svg.slice(from).replaceAll('518 327','508 323').replaceAll('496 340','491 337').replaceAll('482 384L468 432Q464 449 447 451','482 384Q470 424 447 434').replaceAll('484 385Q471 399 468 431Q465 451 442 454L319 430Q271 408 247 370','484 385Q468 430 447 434Q352 427 285 370L247 354').replaceAll('M261 375Q297 414 333 418L450 452L318 430Q279 415 261 375','M258 349Q316 394 351 403L445 433Q351 427 285 370Z').replaceAll('M415 373Q444 353 463 359L488 366L458 365Q438 364 415 373','M416 355Q445 363 463 357L485 363L457 364Q435 365 416 355').replaceAll('L507 331','L501 327')
  svg=svg.slice(0,from)+faceArt
 }
}
function human`)
.replace('translate(467 39) scale(-.43 .89) translate(-364 0)','translate(463 39) scale(-.39 .89) translate(-364 0)')
.replace('e(379,266,s?20:16,iris,ink,2,s?21:15)','group(j?"translate(-27 0)":"translate(5 0)");e(379,266,s?19:15,iris,ink,2,s?19:13)')
.replace("e(386,275,3,s?'#93ffea':'#adbbff')","e(386,275,3,s?'#93ffea':'#adbbff');end()")
.replace('M299 220Q352 215 424 250L412 255L331 233Z','M292 212Q346 211 428 249L412 258L331 233Z')
.replace('M306 231Q331 209 366 222L422 242Q397 242 351 230Z','M306 231Q343 204 376 219L422 231Q395 231 355 223Z')
.replace('M415 373Q444 353 463 359L488 366L458 365Q438 364 415 373\',ink','M415 373Q444 353 463 359L488 366L458 365Q438 364 415 373\',ink')
.replace("line('M450 382", "line('M450 382")
.replace('for(let i=0;i<16;i++){\n  let y=145+i*17','for(let i=0;i<16;i++){\n  let y=145+i*17+23*sin(i*2.7)')
.replace('y-134,118,y+118','y-134+55*cos(i*4),118,y+118+53*sin(i*3)')
.replace('y=95+i*19','y=95+i*19+11*cos(i*2.8)')
.replace('279,y-101,150,y+104','279,y-101+34*cos(i*4),150,y+104+33*sin(i*3.4)')
.replace('for(let i=0;i<5;i++)lock(415','for(let i=0;i<3;i++)lock(415')
.replace(' if(s){\n  lock(365',` for(let i=0;i<12;i++){
   const v=sin(i*2.19)
   line('M'+[432-6*i,124+v*9]+'Q'+[257,228-9*i,149-10*i,115+v*83],col[4],1.2,.36)
 }
 if(s){
  lock(365`)
.replace("group(s?'translate(1550 19) scale(-1.19 1.19) rotate(-4 330 300)'","group(s?'translate(1558 22) scale(-1.17 1.17) rotate(1 330 300)'")
.replace("e(866,307,85,flare)","e(871,301,59,flare)")
.replace('for(let i=0;i<120;i++){','for(let i=0;i<90;i++){')
.replace("x>952&&x<1380","x>900&&x<1380")
.replace("fs.writeFileSync('Harbor.svg'",`group('',.31);e(781,236,339,grad('amber','ffb638cc ff783000',0,true));end()
fs.writeFileSync('Harbor.svg'`)
fs.writeFileSync('draw.cjs',d)
