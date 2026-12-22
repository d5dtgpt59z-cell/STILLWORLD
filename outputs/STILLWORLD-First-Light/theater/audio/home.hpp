// Reprise. At the bell the winds part company again. At the window they meet.
#pragma once
#include "reel.hpp"
void endpaper(Orchestra& o, Stage& effects, bool dawn){
    Booth f{effects};
    auto n=[&](Desk d,double t,int p,double dur,double db,double up=.005,double down=.19){
        o.note(d,t,p,dur,db,up,down);
    };
    auto strings=[&](double t,double span,int base,int mid,int top,int high,double db){
        n(bass,t,base,span,db-2,.48,.55);
        n(cello,t+.023,mid,span,db,.33,.52);
        n(viola,t+.09,top,span-.07,db-1,.49,.53);
        n(first,t+.15,high,span-.09,db-3,.69,.68);
    };
    if(!dawn){
        // The two impacts of the outer door, a wind-up, then seven windows.
        f.air(0,10.9,4.8,167,1.1,-33,-.6,.6,.7);
        f.knock(.5,false);f.knock(1.25,true);
        strings(.12,4.46,26,45,52,61,-36);
        n(harp,.51,45,3,-34);n(piano,1.25,49,2.43,-31);
        n(reed,2.80,59,1.7,-31,.38,.39);
        n(trem,3.06,61,1.58,-33,.49,.21);
        f.air(3.8,1.8,.68,459,.93,-27,.5,-.7);
        n(timp,4.50,26,2.87,-25);n(drum,4.52,42,2,-28);
        strings(4.42,4.22,28,47,56,62,-29);
        n(cor,4.52,52,1.44,-24,.18,.32);
        n(cor,5.87,57,1.72,-25,.13,.28);
        int arpeggio[]={52,56,59,62,66,69,73};
        for(int i=0;i<7;i++){
            n(harp,5.+i*.375,arpeggio[i],1.7,-33+i*.4);
            f.metal(5.+i*.375,midihz(arpeggio[i]+12),-39,1.5,.003,i*.14-.45,.82);
        }
        f.knock(8.50,true,true);
        n(bell,8.50,45,3,-28);n(piano,8.53,33,3,-27);
        strings(8.45,3.48,33,52,59,61,-29);
        n(voices,8.52,69,3.26,-30,.76,.96);return;
    }
    f.air(.1,9.4,2.7,360,.56,-46,.04,.27);
    n(harp,.35,57,3.66,-34);n(harp,1.46,61,2.96,-36);
    n(piano,2.16,59,3.73,-36);
    n(cello,.35,45,6.11,-37,1.45,1.05);
    n(viola,1.20,52,5.46,-39,1.38,.92);
    n(reed,3.34,57,1.76,-29,.29,.46);
    n(reed,4.83,61,1.06,-30,.21,.34);
    n(reed,5.73,59,1.76,-31,.32,.58);
    // A latch lifts and a second one sticks. The draft reaches the curtain.
    f.knock(7.46,false);f.knock(8.06,true);
    f.air(7.43,2.51,.48,145,.95,-32,-.61,.51);
    f.air(8.03,5.05,1.38,682,.57,-39,.52,-.36);
    f.metal(8.14,1530,-39,1.04,.008,.29,.38);
    strings(7.4,4.38,38,45,54,64,-31);
    n(harp,7.49,50,2.8,-31);n(harp,7.71,54,2.6,-33);
    n(harp,8.06,61,2.6,-30);n(harp,8.26,66,3.1,-34);
    n(flute,8.72,69,1.9,-31,.4,.42);n(flute,10.4,73,1.3,-33,.17,.57);
    // Cut all bows before the clock. First tooth releases at frame 324.
    for(int i=0;i<3;i++){
        double t=13.5+i;
        f.air(t,.062,.002,1720,1.85,-27,i%2?.15:-.16,0,.21);
        f.metal(t,713-i%2*132,-22,.15,.001,0,.35);
        f.metal(t,1983+i%2*240,-32,.24,.002,0,.28);
        f.ring(t+.018,.16,133,112,-28,0,.29);
    }
    // At frame 384 both instruments have room to finish the sentence.
    strings(15.95,3.04,38,45,54,64,-29);
    strings(18.51,2.91,37,47,56,64,-30);
    strings(20.95,2.92,35,47,54,62,-31);
    strings(23.44,1.83,28,47,56,62,-31);
    strings(24.88,4.75,33,52,61,64,-29);
    n(timp,16.,38,2.91,-30);n(piano,16.,38,3.3,-28);
    n(stars,16.05,81,3.5,-35);n(harp,16.10,57,2.4,-34);
    const int melody[]={69,73,71,68,66,69,71,73,76,73,71,69};
    const double at[]={16.,17.45,18.49,19.74,21.,22.24,22.87,23.48,24.11,24.99,26.14,27.06,29.56};
    for(int i=0;i<12;i++){
        double t=at[i],d=at[i+1]-t+.084;
        n(flute,t,melody[i],d,-30,.112,.24);
        if(i<5||i>=9)n(cor,t+.032,melody[i]-12,d,-27,.13,.28);
        else n(reed,t+.022,melody[i]-12,d,-31,.12,.22);
    }
    n(harp,24.78,52,2.27,-33);n(harp,24.93,57,3.03,-31);
    n(harp,25.13,61,2.88,-34);n(harp,25.32,64,3.19,-32);
    n(piano,27.03,45,2.86,-30);n(stars,27.1,81,2.58,-37);
    f.air(16,13.8,3.79,622,.81,-41,-.56,.55,.49);
}

