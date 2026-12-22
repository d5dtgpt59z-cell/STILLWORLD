// The Empty Minute • concert pitch • 24 fps
// Pitch numbers are MIDI. A4 = 69, C♯5 = 73, B4 = 71.
// Each call is a written part. The last three columns shape the breath or bow.
#pragma once
#include "stage.hpp"

void overture(Orchestra &o){
    auto n=[&](Desk d,double time,int pitch,double duration,double db,double up=.001,double down=.24,double detune=0){
        o.note(d,time,pitch,duration,db,up,down,detune);
    };

    // Frames 0–179, the road. The three rising notes in the harp are from
    // the first bar at the ridge. Leave the answer to the woodwinds.
    n(bass,  .11,30,7.45,-39,2.80,1.13);
    n(cello, .28,49,6.97,-38,2.40,1.26);
    n(viola,1.38,56,5.88,-42,2.68,1.27);
    n(first,1.65,73,5.59,-46,2.12,1.33);
    n(harp,  2.62,57,3.71,-34);
    n(harp,  3.54,61,3.01,-36);
    n(harp,  3.99,68,2.73,-37);
    n(piano, 4.86,66,2.66,-33);
    n(flute, 5.19,68,1.89,-40,.60,.77);
    n(second,4.95,64,2.69,-35,1.95,.38);
    n(viola, 5.87,57,1.79,-32,1.49,.26);
    n(trem,  6.04,69,1.58,-36,1.37,.27);
    n(cor,   6.26,49,1.29,-33,.97,.24);
    n(harp,  6.75,49,2.01,-34);
    n(harp,  6.99,54,1.67,-32);
    n(harp,  7.23,61,2.03,-34);
    n(harp,  7.366,64,2.34,-34);

    // Frame 180, the valley. D major ninth, E over C♯, B minor add 9.
    // Horn and flute sing A–C♯–B in open octaves, then take different roads.
    n(timp,   7.498,38,3.36,-26);
    n(piano,  7.502,38,4.16,-31);
    n(piano,  7.527,54,3.67,-31);
    n(harp,   7.524,69,3.38,-33);
    n(stars,  7.519,81,4.30,-39);
    n(bass,   7.297,38,3.33,-28,.39,.55);
    n(cello,  7.35, 45,3.07,-30,.43,.39);
    n(viola,  7.40, 54,3.15,-32,.49,.64);
    n(second, 7.41, 61,2.82,-31,.47,.51);
    n(first,  7.39, 64,2.97,-33,.60,.52);
    n(cor,    7.44, 57,1.65,-27,.27,.28);
    n(flute,  7.48, 69,1.53,-29,.31,.27);
    n(cor,    8.94, 61,1.21,-27,.19,.27);
    n(flute,  8.97, 73,1.13,-28,.22,.23);
    n(harp,   9.29, 64,2.27,-39);
    n(harp,   9.54, 66,2.17,-38);
    n(harp,   9.79, 69,1.59,-38);
    n(bass,   9.88, 37,2.92,-30,.53,.53);
    n(cello,  9.93, 47,3.02,-31,.36,.58);
    n(viola,  9.97, 56,2.58,-31,.44,.41);
    n(second, 9.98, 64,2.99,-31,.43,.69);
    n(first, 10.19, 71,3.28,-28,1.25,1.27);
    n(cor,    9.98, 59,2.95,-27,.35,.81);
    n(flute,  9.96, 71,1.38,-30,.24,.44);
    n(flute, 11.16, 68,1.21,-33,.25,.42);
    n(trem,  11.18, 76,1.34,-38,1.03,.32);
    n(harp,  11.79, 56,2.27,-35);
    n(harp,  12.04, 59,2.37,-37);
    n(harp,  12.28, 64,2.05,-39);

    // Frame 300. The empty square. The top string keeps the ninth.
    n(drum,  12.50, 42,2.53,-33);
    n(piano, 12.50, 35,4.58,-29);
    n(piano, 12.52, 54,3.85,-33);
    n(piano, 12.57, 61,3.25,-36);
    n(bass,  12.32, 35,4.17,-29,.37,.77);
    n(cello, 12.37, 42,2.44,-30,.41,.69);
    n(cello, 14.33, 45,2.72,-34,.56,.93);
    n(viola, 12.37, 50,4.18,-29,.41,.68);
    n(second,12.42, 61,4.63,-32,.88,1.23);
    n(first, 12.45, 73,3.84,-33,1.28,.94);
    n(voices,12.51, 66,3.95,-35,1.29,1.03);
    n(flute, 12.49, 66,2.32,-32,.29,.87);
    n(harp,  13.77, 54,2.71,-35);
    n(harp,  14.01, 59,2.35,-37);
    n(harp,  14.51, 69,2.09,-38);
    n(harp,  15.28, 66,1.86,-39);
    n(trem,  15.02, 76,1.54,-40,1.11,.35);

    // Frame 396. The intimate answer. Woodwind against one moving viola
    // and the same F♯ minor chord that started the climb.
    n(piano, 16.506,42,4.47,-33);
    n(piano, 16.529,57,3.22,-36);
    n(piano, 16.578,61,3.12,-37);
    n(cello, 16.55, 49,4.96,-38,1.18,.75);
    n(viola, 16.63, 57,2.29,-38,.74,.47);
    n(reed,  16.94, 66,1.24,-32,.28,.24);
    n(reed,  17.99, 69, .71,-31,.15,.21);
    n(reed,  18.58, 68,1.99,-31,.23,.66);
    n(viola, 18.47, 56,2.10,-37,.58,.48);
    n(second,18.79, 61,2.95,-35,1.22,.72);
    n(harp,  19.02, 52,2.03,-39);
    n(harp,  19.56, 56,1.67,-40);
    n(stars, 20.504,73,1.64,-35,.002,.65);
    n(first, 20.28, 73,1.74,-31,.74,.28);
    n(viola, 20.44, 54,1.55,-31,.69,.24);
    n(trem,  20.57, 76,1.41,-36,1.26,.15);
    n(bass,  20.22, 37,1.75,-33,.76,.27);
    // Frame 528, the frozen clock. No attacks, pulses or strikes.
    // The remaining bowed harmonic is overtaken by the air in the belfry.
    n(cello, 22.28, 42,5.14,-45,2.65,1.55);
    n(first, 22.77, 73,4.68,-48,2.38,1.33);
    n(voices,23.04, 69,4.35,-47,2.56,1.35);

    // Frame 684. Three broad hemiola beats into the title. Frame 720,
    // full orchestra. Keep the descending G♯ as a question above F♯.
    n(harp,   28.50, 49,2.84,-31);
    n(harp,   28.77, 56,2.19,-34);
    n(harp,   29.02, 61,2.17,-33);
    n(harp,   29.39, 64,2.31,-34);
    n(harp,   29.62, 68,2.62,-31);
    n(harp,   29.82, 71,2.52,-31);
    n(harp,   29.91, 73,2.23,-33);
    n(cello,  28.48, 49,1.58,-27,1.24,.19);
    n(viola,  28.56, 56,1.53,-30,1.14,.22);
    n(trem,   28.67, 73,1.34,-34,1.14,.16);
    n(cor,    28.49, 49,1.65,-29,1.07,.27);
    n(second, 28.79, 59,1.22,-30,.93,.21);
    n(bass,   29.77, 30,4.86,-27,.48,1.48);
    n(cello,  29.83, 42,4.72,-28,.42,1.39);
    n(cello,  29.88, 49,4.78,-31,.61,1.68);
    n(viola,  29.86, 57,4.72,-29,.50,1.45);
    n(second, 29.92, 61,4.76,-30,.72,1.56);
    n(first,  29.90, 69,1.24,-26,.24,.24);
    n(first,  30.92, 73, .87,-26,.23,.21);
    n(first,  31.68, 71,1.09,-27,.27,.31);
    n(first,  32.56, 68,2.18,-29,.34,1.11);
    n(cor,    29.96, 57,1.25,-26,.29,.33);
    n(cor,    30.95, 61, .96,-25,.24,.33);
    n(cor,    31.73, 59,1.18,-26,.19,.39);
    n(cor,    32.61, 54,2.03,-28,.31,1.03);
    n(flute,  30.04, 81,1.10,-34,.34,.33);
    n(flute,  31.01, 85, .86,-36,.19,.31);
    n(flute,  31.79, 83,1.01,-36,.24,.36);
    n(voices, 29.88, 66,4.84,-32,1.31,1.72);
    n(voices, 29.89, 73,4.71,-34,1.05,1.34);
    n(timp,   30.00, 42,3.01,-25);
    n(drum,   30.01, 37,3.27,-30);
    n(bell,   30.03, 66,4.87,-36);
    n(piano,  30.01, 42,5.22,-32);
    n(piano,  30.02, 49,4.44,-34);
    n(stars,  30.03, 78,3.87,-35);
    n(harp,   31.05, 61,2.10,-34);
    n(harp,   31.58, 64,2.80,-34);
    n(harp,   32.03, 68,2.59,-35);
    n(harp,   32.59, 61,2.54,-36);
    n(harp,   33.01, 57,2.27,-36);
    n(stars,  33.52, 68,2.34,-38,.002,.83);
}

