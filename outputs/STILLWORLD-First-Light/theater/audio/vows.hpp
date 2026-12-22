// Eight wordless portraits. Both score and sound cues use the same 24 fps
// exposure numbers as quests/films.js. Every bar is written for its actor.
#pragma once
#include "reel.hpp"

void miniature(const char* bank,int part) {
    Stage room,spot;
    Orchestra orchestra(room,bank);
    Booth fx{spot};
    const Desk pipes={0,19,-.23,2670,1.05,72}, pluck={0,45,.27,3480,.72,73};
    auto n=[&](Desk section,int frame,int key,int frames,double db,double attack=.006,double release=.27){
        orchestra.note(section,frame/24.,key,frames/24.,db,attack,release);
    };
    auto strings=[&](int f,int length,int bottom,int inner,int middle,int top,double db){
        n(bass,f,bottom,length,db-3,.42,.78);
        n(cello,f+1,inner,length,db,.45,.74);
        n(viola,f+3,middle,length-1,db-1,.62,.69);
        n(first,f+2,top,length,db-4,.79,.72);
    };
    auto glint=[&](int f,double pitch,double db,double pan){
        for(double r:{1.,2.017,3.762,5.011}){
            fx.metal(f/24.,pitch*r,db-2*r,1.73/sqrt(r),.003,pan,.78);
        }
    };
    auto scratch=[&](int f,int length,double hz,double db,double pan){
        fx.air(f/24.,length/24.,.018,hz,1.43,db,pan,pan+.28,.31,.89);
        fx.air(f/24.,length/24.,.036,hz*.36,2.18,db-3,pan,pan+.24,.31,.92);
    };
    auto click=[&](int f,double pitch,double db,double pan){
        glint(f,pitch,db,pan);
        fx.ring(f/24.,.057,pitch*.49,pitch*.31,db,pan,.34);
        fx.air(f/24.,.071,.002,2340,1.34,db+2,pan,pan,.45);
    };
    auto breeze=[&](int f,int length,double hz,double db,double pan){
        fx.air(f/24.,length/24.,length/72.,hz,.85,db,pan,-pan,.63);
    };
    switch(part){
      case 0: // West Mill. The ridge melody finishes down by a child's peg.
        breeze(0,140,240,-42,.47);
        strings(0,79,38,45,54,64,-37);
        n(harp,7,57,55,-31);n(harp,27,61,50,-33);n(harp,46,59,39,-33);
        n(cor,39,57,25,-33,.21);n(cor,61,61,24,-31,.15);n(cor,81,59,41,-31,.26,.45);
        strings(65,68,37,47,52,61,-36);
        scratch(70,15,1120,-42,-.17);
        click(82,411,-29,-.1);
        n(piano,83,47,58,-30);n(harp,97,64,39,-37);
        strings(115,91,35,42,57,66,-33);
        n(reed,119,61,25,-33,.24);n(reed,143,66,37,-30,.21);
        n(reed,176,64,29,-32,.26);n(viola,165,59,34,-34,.19);
        n(harp,187,54,53,-33);n(harp,193,59,46,-31);n(harp,199,64,44,-32);
        strings(201,81,38,45,57,61,-35);
        n(cor,204,54,60,-31,.49,.83);n(flute,208,66,59,-37,.55,.88);
        fx.knock(220./24.,false);glint(220,737,-35,.2);
        n(harp,231,69,46,-34);n(stars,231,81,42,-40);
        break;
      case 1: // Chalk Head. Three wind phrases turn back along the coastline.
        breeze(-12,165,560,-34,-.68);breeze(37,121,140,-41,.33);
        breeze(125,153,382,-39,.64);breeze(192,93,1500,-48,-.56);
        n(trem,0,71,92,-40,.67,.79);n(cello,5,47,75,-36,.61,.83);
        n(harp,9,54,51,-30);n(harp,15,61,46,-33);n(harp,21,66,42,-34);
        n(flute,29,73,23,-32,.22);n(flute,50,76,32,-30,.21);
        n(flute,79,71,30,-33,.16,.52);fx.map(66./24.);
        strings(66,101,40,47,56,64,-36);
        for(int i:{78,89,102,115,130})scratch(i,9,3185,-33,-.63+.010*(i-78));
        n(harp,88,59,53,-34);n(harp,107,62,47,-34);n(harp,132,68,40,-32);
        n(viola,131,59,29,-31,.26);n(first,148,76,31,-30,.3);
        strings(155,74,42,49,57,64,-34);
        n(flute,161,81,27,-30,.21);n(flute,185,78,36,-32,.24);
        n(reed,199,64,58,-34,.33,.79);fx.map(220./24.);
        strings(213,70,38,45,54,61,-36);n(harp,219,57,49,-31);
        n(harp,231,61,42,-32);n(harp,237,64,41,-35);n(flute,237,76,38,-35,.3,.57);
        click(244,467,-37,.21);
        break;
      case 2: // Parcel Loft. A skipped beat drops back in with the button.
        for(int k=0;k<2;k++){
            int a=6+48*k;
            n(pluck,a,50,13,-31);n(pluck,a+8,57,10,-33);n(pluck,a+16,62,11,-30);
            n(harp,a+28,69-k,30,-33);n(pluck,a+36,57,10,-34);
        }
        fx.map(27./24.);n(flute,34,74,13,-31,.06,.11);n(flute,46,76,10,-32,.07,.11);
        n(flute,56,78,22,-29,.08,.19);n(stars,63,81,27,-36);
        n(flute,82,76,12,-32,.08,.17);n(flute,95,73,13,-34,.07,.14);
        strings(103,76,35,42,54,61,-36);n(reed,114,59,23,-30,.13);
        n(reed,135,66,22,-31,.13);n(reed,155,64,17,-32,.06,.16);
        fx.map(165./24.);n(pluck,170,45,13,-33);n(pluck,181,52,14,-31);
        click(193,962,-25,.17);click(202,968,-31,.11);click(207,955,-36,.06);
        n(harp,193,50,70,-31);n(harp,197,57,57,-33);n(harp,201,62,54,-35);
        n(stars,207,78,57,-34);n(harp,216,69,45,-31);
        strings(210,69,38,45,54,64,-35);n(flute,221,74,39,-31,.27,.49);
        n(pluck,242,62,16,-34);n(pluck,253,50,19,-34);
        break;
      case 3: // Wick Orchard. One reed finds a second note in the reflection.
        breeze(0,153,447,-42,-.28);breeze(136,133,179,-40,.61);
        n(cello,0,48,95,-33,.93,.99);n(viola,9,55,102,-37,.96,.74);
        n(first,28,74,88,-41,.91);n(harp,15,60,53,-35);
        n(reed,32,63,34,-33,.39);n(reed,63,67,24,-31,.23);
        n(reed,85,65,40,-33,.37,.73);
        n(piano,77,43,70,-30);n(harp,98,62,46,-34);
        scratch(114,5,4330,-37,-.3);scratch(119,13,1020,-34,-.2);
        strings(115,97,32,48,55,63,-34);n(harp,125,60,69,-31);
        n(harp,132,67,68,-33);n(stars,136,79,52,-38);
        n(voices,139,60,110,-40,1.36,.83);n(reed,152,67,23,-33,.21);
        n(reed,173,70,27,-32,.26);n(reed,198,72,54,-30,.42,.88);
        strings(198,85,36,43,55,62,-34);n(harp,204,55,58,-31);
        n(harp,211,60,49,-33);n(harp,218,63,52,-36);
        glint(225,784,-38,.21);n(stars,226,79,49,-35);
        n(flute,224,74,47,-37,.36,.54);
        break;
      case 4: // Pump House. The wheel slows. Only the right-hand tooth answers.
        strings(0,77,30,42,57,61,-35);breeze(-7,107,151,-34,.38);
        n(trem,0,64,103,-37,.52,.57);n(harp,9,54,45,-32);
        n(reed,19,61,36,-31,.23);n(reed,53,60,35,-31,.27);
        for(int f:{3,11,19,27,35,43,51,59,67,76,86,98,115}) {
            click(f,458,-34,-.39); if(f<85)click(f+4,670,-37,.41);
        }
        n(piano,69,42,64,-31);n(cello,71,47,53,-33,.21);
        n(viola,73,54,54,-36,.19);fx.knock(115./24.,true);
        // Two seconds without a beat before the wrench moves.
        breeze(120,133,321,-47,-.36);click(169,670,-22,.41);
        n(piano,188,59,79,-30);n(harp,199,66,62,-34);
        strings(201,81,35,42,54,62,-35);
        n(cor,207,59,55,-31,.47,.81);n(first,215,71,56,-38,.44,.61);
        n(harp,227,62,58,-33);n(harp,236,66,42,-34);
        break;
      case 5: // Choir. The organ gives way to an unaccompanied sung third.
        for(int p:{38,45,57,62,65,69})n(pipes,1,p,129,p<60?-35:-38,.18,1.7);
        n(flute,8,74,37,-34,.38,.36);n(first,21,69,69,-35,.77,.81);
        n(harp,38,57,55,-34);n(harp,55,65,52,-35);
        n(flute,49,76,57,-34,.48,.91);breeze(0,163,474,-44,-.3);
        fx.air(104./24.,.38,.094,723,.72,-42,-.11,.18);
        n(voices,119,65,52,-34,.53,.46);n(voices,166,69,41,-32,.45,.37);
        n(voices,202,67,65,-32,.39,.82);
        n(viola,217,55,54,-38,.65,.81);n(cello,222,48,53,-37,.61,.77);
        n(harp,225,64,57,-36);n(harp,238,67,39,-34);
        break;
      case 6: // Tide Store. The two sides of the glass trade the melody.
        breeze(0,185,286,-40,.53);breeze(86,167,605,-43,-.44);
        n(harp,1,48,72,-31);n(harp,11,55,62,-32);n(harp,23,64,50,-33);
        n(pluck,24,48,16,-32);n(pluck,37,55,15,-34);n(pluck,50,60,15,-32);
        strings(52,88,33,45,55,60,-36);
        n(reed,57,64,17,-30,.16);n(reed,74,67,22,-33,.12);
        n(reed,94,69,34,-31,.17);glint(105,881,-30,-.1);
        n(stars,106,81,57,-36);n(harp,123,67,43,-32);
        scratch(136,22,1280,-35,-.19);scratch(156,15,500,-38,.15);
        strings(138,88,29,41,52,60,-36);
        n(flute,144,76,20,-31,.14);n(flute,161,79,25,-34,.21);
        n(flute,183,81,36,-31,.27,.52);glint(188,522,-35,.33);
        strings(209,72,36,43,52,62,-35);n(cor,213,60,51,-32,.38,.67);
        n(harp,216,60,43,-33);n(harp,225,64,39,-33);n(harp,234,67,41,-32);
        n(stars,242,79,36,-36);
        break;
      case 7: // Carbon Room. A pair of parallel lines break into counterpoint.
        n(piano,3,45,65,-30);n(harp,15,57,51,-34);
        n(piano,34,48,61,-31);n(harp,46,60,49,-34);
        n(cello,1,45,80,-37,.62);n(viola,18,52,60,-39,.63);
        fx.map(38./24.);fx.map(49./24.);
        strings(64,76,31,43,55,62,-36);
        n(reed,69,59,19,-29,.14);n(reed,86,60,20,-31,.16);
        n(reed,104,59,32,-33,.22,.46);n(piano,118,52,54,-36);
        n(trem,133,64,59,-39,.97,.93);n(cello,136,40,61,-37,.58,.78);
        glint(151,659,-41,.01);
        for(int i:{196,202,211,220,232,242,249})scratch(i,i==211?9:6,2810,-34,(i-229)*.016);
        n(harp,196,57,64,-33);n(harp,202,60,52,-34);n(harp,211,64,58,-33);
        strings(193,87,33,40,55,64,-35);
        n(reed,210,64,17,-31,.16);n(reed,224,69,44,-30,.2,.72);
        n(first,233,72,46,-34,.51,.84);n(stars,249,81,33,-38);
        break;
    }
    room.space(1.19,part==5?3.91:2.71,1.05);
    spot.space(.91,part==5?2.43:1.36,.88);
    LP lowL(29.),lowR(29.);
    for(int k=0;k<sample(12);k++){
        double t=sec(k);
        double mute=ramp(t,0.,.052)*(1.-ramp(t,11.08,11.982));
        Sample m=room.direct[k]*gain(4.2)+spot.direct[k]*gain(1.2);
        room.direct[k]=Sample(m.l-lowL.step(m.l),m.r-lowR.step(m.r))*mute;
    }
    publish("vow"+to_string(part),room.direct,12);
}
