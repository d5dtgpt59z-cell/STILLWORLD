#include "score.hpp"
#include "home.hpp"
// Usage: render PATH_TO_SF3
// Produces raw float stereo in the working directory. See build.py for WAV/MP3.
void publish(const string& name,const Bus& b, int seconds){
    ofstream file(name+".f32",ios::binary);
    if(!file)throw runtime_error("Cannot write "+name);
    double peak=0;
    for(int i=0;i<sample(seconds);i++){
        peak=max(peak,max(abs(double(b[i].l)),abs(double(b[i].r))));
    }
    file.write((char*)b.data(),sample(seconds)*sizeof(Sample));
    if(!file)throw runtime_error("Audio export incomplete");
    cout<<name<<" peak "<<20*log10(peak)<<" dBFS"<<endl;
    if(peak>.87)throw runtime_error("Reduce mix level");
}
void master(Bus& b,double trim){
    LP subL(29), subR(29);
    for(int i=0;i<N;i++){
        double t=sec(i);
        double env=ramp(t,0.,.31)*(1-ramp(t,34.44,35.954));
        env*=1.-ramp(t,27.024,27.50)+ramp(t,28.44,28.499);
        // A few frames of real silence around the clock cut.
        env*=1.-ramp(t,21.89,22.)+ramp(t,22.065,22.48);
        b[i]=Sample(b[i].l-subL.step(b[i].l), b[i].r-subR.step(b[i].r))*(env*gain(trim));
    }
}
Bus opening(const char *bank){
    Stage a,b;
    Orchestra orchestra(a,bank);
    overture(orchestra);
    a.space(1.28,3.21,1.13);
    Exterior foley{b};
    foley.wind();
    b.space(.91,1.63,.85);
    master(a.direct,4.50);
    master(b.direct,3.);
    publish("score",a.direct,36);
    publish("sound",b.direct,36);
    for(int i=0;i<N;i++)a.direct[i]+=b.direct[i];
    publish("opening",a.direct,36);
    return std::move(a.direct);
}
void interlude(const char *bank,const Bus& openingMix,const string& name){
    Stage a,b;
    Orchestra orchestra(a,bank);
    bool promo=name=="promo",tide=name=="tide";
    int length=promo?45:tide?14:name=="morning"?30:name=="threshold"?12:18;
    if(promo)theater(orchestra,b);
    else if(tide)sea(orchestra,b);
    else if(name=="wire")copper(orchestra,b);
    else endpaper(orchestra,b,name=="morning");
    a.space(1.28,3.21,1.13);
    b.space(tide?1.22:1.05,tide?2.83:2.08,.96);
    LP subL(29),subR(29);
    for(int k=0;k<sample(length);k++){
        double t=sec(k);
        double mute=ramp(t,0.,.012)*(1.-ramp(t,length-.94,length-.042));
        double musicDb=promo?4.5:tide?1.5:3.3,fxDb=promo?2.5:.5;
        if(promo){
            mute*=1.-ramp(t,35.915,36.)+ramp(t,36.06,36.36);
            mute*=1.-ramp(t,37.78,38.11);
        }
        if(tide){
            musicDb-=ramp(t,7.62,7.94)*2.5;
            fxDb-=ramp(t,7.62,7.94)*3.;
        }
        if(name=="wire"){
            double speech=ramp(t,4.,4.23)-ramp(t,8.64,8.94)+ramp(t,9.21,9.48);
            musicDb-=speech*2.5;
            fxDb-=speech*2.;
        }
        Sample m=a.direct[k]*gain(musicDb)+b.direct[k]*gain(fxDb);
        Sample out=Sample(m.l-subL.step(m.l),m.r-subR.step(m.r))*mute;
        if(promo&&t<15.12)out+=openingMix[k]*(1.-ramp(t,14.09,15.12));
        if(promo&&t>=38.5)out+=openingMix[k-sample(10.)]*(1.-ramp(t,43.97,44.958));
        a.direct[k]=out;
    }
    publish(name,a.direct,length);
}
#include "vows.hpp"
int main(int argc,char **argv){
    if(argc!=2)return 1;
    for(int i=0;i<8;i++)miniature(argv[1],i);
    auto mix=opening(argv[1]);
    for(const char* cue:{"promo","tide","wire","threshold","morning"})interlude(argv[1],mix,cue);
}

