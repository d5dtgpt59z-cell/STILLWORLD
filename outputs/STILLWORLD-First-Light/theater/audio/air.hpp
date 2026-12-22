// The Empty Minute • the exterior and close microphone
// Sound sources are modal resonances and filtered air. No field samples.
#pragma once
#include "stage.hpp"

struct Exterior{
    Stage &out;
    Noise g{0x0a9307cd};
    // Cued gusts, fabric and breath. A bank of two resonators at a fixed
    // interval lets the high part come and go without losing the body.
    void air(double when,double length,double rise,double f,double q,double db,
             double from,double to,double wet=.3,double bite=.12){
        double level=gain(db);
        Band a(f,q),b(f*1.56,q*.84),c(f*2.56,q*1.2),slow(2.9,1.17),fast(19,1.54);
        for(int i=0;i<sample(length);i++){
            double t=sec(i);
            double motion=slow.step(g.next()),texture=fast.step(g.next());
            double env=smooth(t/rise)*smooth((length-t)/(length-rise));
            double brush=1+clamp(bite*(texture+.67*motion),-.82,1.7);
            double x=g.next(),v=a.step(x)+b.step(x)*(.36+.11*motion)+.17*c.step(x);
            Pan at(from+(to-from)*smooth(t/length));
            out.put(sample(when)+i,at(v*level*env*brush),wet);
        }
    }
    // Small objects, leather and the grain in a loose stone.
    void ring(double when,double length,double f,double to,double db,double pan,double wet=.25){
        double level=gain(db),ph=0;
        Pan seat(pan);
        for(int i=0;i<sample(length);i++){
            double u=sec(i)/length;
            ph+=tau*(to+(f-to)*exp(-u*6))/SR;
            double v=sin(ph)*exp(-u*5.9)*smooth(u*72)*smooth(25*(1-u));
            out.put(sample(when)+i,seat(v*level),wet);
        }
    }
    void boot(double when,double pan,double db,int side){
        double k=g.range(.91,1.07),offset=side*.06;
        // Brushed hem before the heel. The toe rolls on gravel a fraction later.
        air(when-.24,.32,.218,1040,.94,db-14,pan+offset,pan-offset,.14,.26);
        air(when-.17,.19,.16,2480,.72,db-15.5,pan+offset,pan-offset,.12,.34);
        air(when,.152,.005,143*k,1.17,db+2,pan,pan,.40,.25);
        air(when,.112,.009,436*k,.92,db-3,pan,pan,.30,.23);
        ring(when,.195,126*k,65*k,db+9,pan);
        ring(when+.003,.081,275*k,146*k,db-2,pan);
        air(when+.048,.21,.044,770*k,1.6,db-5.6,pan,pan+offset,.24,.34);
        air(when+.052,.24,.039,2270*k,.84,db-10,pan,pan+offset,.22,.44);
        for(int j=0;j<42;j++){
            double onset=when+g.range(.004,.21),a=g.range(390,3470);
            double volume=db+g.range(-9,-2)-30*(onset-when);
            if(j%6==0)ring(onset,.027,a,a*.947,volume-2,pan+offset*.6);
            else {
                double duration=g.range(.009,.042);
                double quality=g.range(1.,5.);
                air(onset,duration,.002,a,quality,volume-4,pan,pan+offset,.19);
            }
        }
    }
    void stalks(double when,double pan,double db){
        for(int j=0;j<47;j++){
            double u=g.range(.01,1.14),f=g.range(1760,4410);
            double duration=g.range(.027,.107);
            double variation=g.range(-3,3);
            air(when+u,duration,.013,f,1.65,db+variation-12*abs(u-.47),
                pan-.07,pan+.07,.12,.41);
        }
    }
    // Sympathetic modes of the same F-sharp metal as the lighthouse.
    // The air excites these pitches continuously, without a hammer.
    void bronze(double f,double db,double pan,double length,double dt){
        Pan seat(pan);
        double ph=g.range(-3.,3.);
        for(int i=0;i<sample(length);i++){
            double t=sec(i),u=t/length;
            double env=gain(db)*smooth(u/.59)*smooth((1-u)/.49);
            double v=sin(tau*f*t+ph+.066*sin(t*2.9+ph));
            out.put(sample(22.03+dt)+i,seat(v*env),.91);
        }
    }
    void wind(){
        // Wide ridge, quiet before the first footfall.
        air(-.65,6.9,2.24,171,1.17,-39,-.65,.51,.14);
        air(.11,4.7,1.88,507,3.,-45,.49,-.74);
        air(.41,3.86,1.81,938,.77,-51,-.82,.61);
        air(1.69,5.43,3.33,288,1.89,-44,.61,-.54);
        air(2.21,5.12,1.77,775,1.51,-51,-.71,.45);
        air(2.55,4.74,2.23,105,1.46,-43,.14,.57);
        air(4.33,4.24,2.85,206,1.28,-37,-.28,.34);
        air(5.01,3.43,2.19,778,2.28,-45,.66,-.57);
        air(5.74,3.48,1.75,1360,1.12,-49,-.61,.54);
        stalks(.40,-.75,-57);
        stalks(3.37,.78,-58);
        stalks(5.69,-.61,-56);
        const int contacts[]={34,55,77,98,120,142,163};
        const double levels[]={-38,-37,-35,-36,-33,-35,-33};
        for(int i=0;i<7;i++)boot(contacts[i]/24.,-.31+.043*i,levels[i],i%2?-1:1);
        air(6.91,.44,.18,530,.63,-41,-.13,.04,.19,.27);
        air(7.03,.52,.22,1820,1.26,-49,-.02,-.22,.22,.4);
        // The wind enters from the valley and catches Venn's collar.
        air(6.86,7.83,3.51,284,2.82,-39,.73,-.64);
        air(7.29,5.12,2.48,131,1.48,-41,-.69,.58);
        air(8.78,7.65,3.73,472,1.45,-45,-.42,.77);
        air(9.51,4.96,2.77,841,1.17,-51,.37,-.68);
        air(10.7,5.89,1.87,83,1.51,-38,.28,-.31);
        air(11.3,5.37,2.85,643,3.26,-48,.66,-.26);
        air(12.2,5.47,3.35,321,2.22,-44,-.49,.67);
        air(13.8,3.85,2.75,171,.94,-39,.58,-.51);
        air(14.8,3.54,1.85,950,1.46,-44,-.78,.73);
        air(15.8,5.94,3.44,219,1.83,-43,-.57,.62);
        // The close microphone hears cloth, then a narrow intake of breath.
        air(16.4,1.01,.31,712,1.29,-46,-.26,.28,.16,.49);
        air(16.54,.81,.27,1500,1.72,-49,.09,.48,.15,.47);
        air(16.88,4.13,1.89,412,1.81,-45,.44,-.48);
        air(18.59,3.47,1.56,887,1.23,-49,-.56,.52);
        air(19.62,2.35,1.79,128,1.56,-40,.28,-.19);
        air(20.15,.74,.45,625,3.27,-45,.12,.11,.085,.055);
        air(20.19,.74,.43,1240,2.42,-46,.05,.04,.079,.054);
        air(20.24,.68,.41,2020,1.72,-49,.09,.05,.078,.044);
        // No ticking. A high harmonic fades out above low masonry.
        air(21.99,5.51,1.61,97,2.59,-41,.22,-.21,.54);
        air(22.13,5.22,2.67,244,3.47,-48,-.54,.61,.56);
        air(22.23,4.29,2.41,847,1.13,-55,.65,-.34,.72);
        bronze(184.21,-43,.16,5.36,0);
        bronze(184.99,-49,-.19,4.88,.31);
        bronze(369.99,-47,.33,4.87,.29);
        bronze(440.48,-52,-.46,4.78,.31);
        bronze(554.33,-50,.16,4.9,.27);
        bronze(742.26,-54,-.26,4.7,.29);
        bronze(1007.8,-58,.49,3.87,.07);
        // Title. A physical low bloom, followed by the air in the grass again.
        air(28.51,2.49,1.48,480,.78,-40,-.70,.6,.61);
        air(28.79,2.07,1.18,1820,.72,-46,.67,-.67,.83);
        air(29.78,4.8,.27,102,1.53,-36,.16,-.28,.34);
        ring(30.,2.5,88,46.25,-24,.03,.64);
        air(30.,4.15,.078,3090,.8,-47,-.44,.47,1.07);
        air(31.36,4.62,2.24,389,1.51,-47,-.55,.52,.43);
    }
};

