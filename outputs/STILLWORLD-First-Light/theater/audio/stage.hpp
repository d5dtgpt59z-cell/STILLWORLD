// STILLWORLD | The Empty Minute
// A small offline stereo scoring stage. Durations and envelopes use seconds.
#pragma once
#include <fluidsynth.h>
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <fstream>
#include <iostream>
#include <stdexcept>
#include <vector>
using namespace std;

constexpr int SR=48000, lengthFrames=45*24, N=SR*lengthFrames/24;
constexpr double tau=6.283185307179586;
inline double gain(double db) { return exp(db*.11512925464970229); }
inline double smooth(double v) { v=clamp(v,0.,1.); return v*v*(3.-2.*v); }
inline double ramp(double t,double a,double b) {return smooth((t-a)/(b-a));}
inline double midihz(double p) { return 440.*exp2((p-69.)/12.); }
inline int sample(double t) { return lround(t*SR); }
inline double sec(int i) {return double(i)/SR;}
struct Sample {
    float l=0,r=0;
    Sample()=default;
    Sample(double x,double y):l(x),r(y){}
    void operator+=(Sample a){l+=a.l;r+=a.r;}
    Sample operator*(double x)const{return {l*x,r*x};}
    Sample operator+(Sample a)const{return {l+a.l,r+a.r};}
    Sample flip()const{return {r,l};}
    double power()const{return (l*l+r*r)*.5;}
};
using Bus=vector<Sample>;
struct Noise {
    uint32_t state;
    double next(){state=1664525u*state+1013904223u; return state*(1./2147483648.)-1.;}
    double range(double x,double y){return x+(.5+.5*next())*(y-x);}
};
struct LP {
    double k,y=0;
    LP(double hz) : k(1.-exp(-tau*hz/SR)){}
    double step(double x){ y+=k*(x-y); return y; }
};
struct Band {
    // Constant RMS independent of bandwidth for a white source.
    double c,d,a,x1=0,x2=0,y1=0,y2=0;
    Band(double f,double q) {
        double w=tau*f/SR,u=sin(w)/(2*q);
        c=2*cos(w)/(1+u); d=(u-1)/(1+u); a=sqrt(3*u/(1+u));
    }
    double step(double x) {
        double o=a*(x-x2)+c*y1+d*y2;
        x2=x1;x1=x;y2=y1;y1=o;return o;
    }
};
struct Pan {
    double l,r;
    Pan(double p) : l(sqrt(1.-p)), r(sqrt(1.+p)) {}
    Sample operator()(double m,double side=0) const {return {(m+side)*l,(m-side)*r};}
};
struct Line {
    vector<double> data;
    int index=0;
    Line(int n):data(n){}
    double tap() const {return data[index];}
    void write(double v){data[index]=v;if(++index==int(data.size()))index=0;}
};
struct Stage {
    Bus direct=Bus(N), send=Bus(N);
    void put(int k,Sample s,double wet){
        if(k<0||k>=N)return;
        direct[k]+=s;send[k]+=s*wet;
    }
    // Eight diffuser lines feed a Householder matrix. High frequencies lose
    // energy faster. Sparse early taps place the reflected wall across stage.
    void space(double size,double life,double level){
        const int delays[]={1481,1759,2143,2801,2969,3301,4327,4733};
        vector<Line> strings;vector<LP> damp;
        double decay[8];
        for(int j=0;j<8;j++){
            int sizeInSamples=lround(delays[j]*size);
            strings.emplace_back(sizeInSamples);
            damp.emplace_back(5150+j*393);
            decay[j]=pow(.001,sec(sizeInSamples)/life);
        }
        LP loL(126),loR(126),hiL(6850),hiR(6850);
        for(int i=0;i<N;i++){
            send[i]=Sample(hiL.step(send[i].l-loL.step(send[i].l)),hiR.step(send[i].r-loR.step(send[i].r)));
            if(i<sample(.023*size))continue;
            Sample input=send[i-sample(.023*size)];
            Sample wall=input.flip()*.32;
            if(i>sample(.061*size))wall+=send[i-sample(.061*size)]*.17;
            if(i>sample(.092*size))wall+=send[i-sample(.092*size)].flip()*-.14;
            double mixed[8],mean=0;
            for(int j=0;j<8;j++){
                mixed[j]=damp[j].step(strings[j].tap())*decay[j];
                mean+=mixed[j]*.25;
            }
            double left=mixed[0]+mixed[1]-mixed[2]+mixed[3];
            double right=mixed[5]+mixed[4]-mixed[7]-mixed[6];
            for(int j=0;j<8;j++){
                double a=(j%2?input.l:input.r)*((j==2||j==3||j==5||j==6)?-.55:.55);
                strings[j].write(mixed[j]-mean+a);
            }
            direct[i]+=(wall+Sample(left,right)*.32)*level;
        }
    }
};
struct Desk {
    int bank,program;
    double pan,hz,send;
    int touch;
};
const Desk
    bass={50,48,.14,1380,.56,82}, cello={40,48,.29,2750,.79,77},
    viola={30,48,.06,3180,.72,78}, second={25,48,-.12,3780,.75,81},
    first={20,48,-.31,4710,.81,86}, trem={20,44,-.21,3250,1.,77},
    cor={0,60,-.10,2160,.99,70}, reed={0,69,-.07,2200,.87,60},
    flute={0,73,.16,5800,1.,70}, piano={8,0,.12,3080,.66,74},
    harp={0,46,-.35,5520,.70,82}, stars={0,8,.31,6860,1.21,72},
    drum={8,116,.01,1290,.68,91}, timp={0,47,.07,2360,.76,92},
    bell={0,14,-.27,2660,1.18,66}, voices={0,52,.21,2460,1.17,76};
struct Orchestra {
    Stage &stage;
    fluid_settings_t *settings;
    fluid_synth_t *synth;
    int id;
    Noise rng{0x3561ee19u};
    Orchestra(Stage &out,const char *path):stage(out) {
        settings=new_fluid_settings();
        fluid_settings_setnum(settings,"synth.sample-rate",SR);
        fluid_settings_setnum(settings,"synth.gain",.62);
        fluid_settings_setint(settings,"synth.chorus.active",0);
        fluid_settings_setint(settings,"synth.reverb.active",0);
        synth=new_fluid_synth(settings);
        fluid_synth_set_interp_method(synth,-1,FLUID_INTERP_7THORDER);
        id=fluid_synth_sfload(synth,path,1);
        if(id<0)throw runtime_error("Cannot load orchestral sound bank");
    }
    ~Orchestra(){delete_fluid_synth(synth);delete_fluid_settings(settings);}
    // Level is short-term RMS dBFS. Shaped attacks and releases are for bowed
    // and blown voices. Struck notes retain their independent decay envelopes.
    void note(Desk desk,double at,int pitch,double dur,double db,double rise=.002,double fall=.1,double cents=0){
        if(fluid_synth_program_select(synth,0,id,desk.bank,desk.program)!=0)
            throw runtime_error("Instrument absent from bank");
        fluid_synth_pitch_bend(synth,0,8192+lround(40.96*(cents+rng.range(-1.7,1.7))));
        if(fluid_synth_noteon(synth,0,pitch,desk.touch+int(rng.range(-3,4)))!=0)
            throw runtime_error("Note outside instrument range");
        int n=sample(dur);
        vector<float> l(n),r(n);
        fluid_synth_write_float(synth,n,l.data(),0,1,r.data(),0,1);
        fluid_synth_all_sounds_off(synth,0);
        // Drain any remaining internal block before selecting another desk.
        float dl[128],dr[128]; fluid_synth_write_float(synth,128,dl,0,1,dr,0,1);
        int width=min(n,sample(.12));
        LP softL(desk.hz),softR(desk.hz);
        double top=0,power=0;
        for(int i=0;i<n;i++){
            l[i]=softL.step(l[i]);r[i]=softR.step(r[i]);
            power+=l[i]*l[i]+r[i]*r[i];
            if(i>=width)power-=l[i-width]*l[i-width]+r[i-width]*r[i-width];
            top=max(top,power/(2*width));
        }
        if(top<1e-10)throw runtime_error("Empty instrument sample for "+to_string(pitch));
        double level=gain(db)/sqrt(top);
        Pan pan(desk.pan+rng.range(-.045,.045));
        double phase=rng.range(-3,3);
        double bow=rise>.03?rng.range(.54,1.18):0.;
        int start=sample(at);
        for(int i=0;i<n;i++){
            double t=sec(i),envelope=smooth(t/rise)*smooth((dur-t)/fall);
            if(bow)envelope*=1.+.048*sin(t*tau*bow+phase)+.022*cos(t*tau*3.95+.13);
            double mid=(l[i]+r[i])*.5,side=(l[i]-r[i])*.5;
            stage.put(start+i,pan(mid,side*.82)*(envelope*level),desk.send);
        }
    }
};

