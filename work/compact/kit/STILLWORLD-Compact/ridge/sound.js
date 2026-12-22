/* STILLWORLD · The Road Home. A twelve-bar air in F♯ minor.
   Numbers are MIDI pitches. The harp and flute use eighth-note offsets
   inside a 12/8 bar. The last phrase leaves the opening interval unanswered. */
window.StillSound = function StillSound() {
  'use strict';
  const score = [
    // low strings, harp [offset,pitch,...], flute [offset,pitch,length,...]
    [[42,49], [0,57, 2,61, 3,68, 7,66], []],
    [[38,54], [0,57, 4,61, 5,64, 9,57], [6,69,2.6, 9,73,1.7, 11,71,3.9]],
    [[45,52], [0,59, 3,61, 7,64], [4,68,5.4]],
    [[40,47], [0,56, 2,59, 6,66, 8,64], []],
    [[47,50], [0,54, 3,61, 7,57], [1,66,3.5, 5,69,1.8, 7,68,3.5]],
    [[45,49], [0,54, 2,61, 5,64, 10,57], [0,61,7]],
    [[38,45], [1,54, 4,61, 6,64], [6,69,2.5, 9,73,1.6, 11,71,4.4]],
    [[37,44], [0,54, 3,56, 7,61], [5,68,4.8]],
    [[42,52], [0,57, 2,61, 5,68, 7,66], [1,69,4, 6,73,2.4, 9,76,1.75, 11,73,2.7]],
    [[38,45], [0,54, 4,57, 8,61], [2,69,4, 7,66,3.6]],
    [[40,47], [0,56, 4,59, 7,64], [0,64,4.8, 6,61,3.8]],
    [[37,49], [1,56, 6,54], []]
  ];
  const coda = [
    [[42,49], [0,57, 3,61, 8,68], []],
    [[38,45], [2,66], []],
    [[47,54], [0,61, 4,57], []],
    [[37,44], [], []]
  ];
  // Underbough • A light in the window. D major, 12/8. A two-note
  // pickup lifts into A. Its answer falls through B minor. The second
  // turn borrows a B-flat before the opening D comes back into focus.
  const bough = [
    [[38,45], [0,54, 2,57, 3,61, 6,64, 8,61, 9,57], [1,74,1.5, 3,76,1.6, 5,73,.85, 6,69,4.5]],
    [[37,45], [0,52, 2,57, 3,61, 6,64, 9,59, 11,57], [0,71,1.7, 2,73,.8, 3,76,3.8, 8,73,1.5]],
    [[35,42], [0,50, 2,54, 3,57, 5,61, 6,62, 9,57], [0,74,3.8, 5,73,.8, 6,71,1.8, 8,69,.9, 9,66,2.4]],
    [[43,50], [0,55, 2,59, 3,62, 5,66, 7,64, 9,59], [0,67,4.2, 6,69,1.9, 9,71,1.9]],
    [[42,50], [0,54, 3,57, 5,62, 6,64, 8,62, 9,57], [0,69,4.4, 6,66,2.2, 9,64,2.1]],
    [[40,47], [0,55, 2,59, 3,62, 6,66, 8,62, 9,59], [0,64,3.9, 5,66,.9, 6,67,3.4]],
    [[43,50], [0,55, 2,59, 3,62, 6,64, 8,67, 9,62], [0,71,1.7, 2,73,.8, 3,74,5.3]],
    [[45,52], [0,57, 2,61, 3,64, 6,67, 9,64], [0,73,3.5, 6,69,2.8, 10,66,.9, 11,69,.9]],
    [[47,54], [0,59, 2,62, 3,66, 6,69, 8,66, 9,62], [0,74,2.4, 3,76,1.6, 5,78,2.6, 8,76,1.3, 10,74,1.6]],
    [[42,49], [0,57, 2,61, 3,64, 6,66, 8,64, 9,61], [0,73,4.4, 6,69,1.7, 8,68,.85, 9,66,2.3]],
    [[43,50], [0,55, 3,59, 5,62, 6,69, 9,67, 11,62], [0,67,2.3, 3,69,1.7, 5,71,4.9]],
    [[45,50], [0,54, 2,57, 3,62, 6,66, 8,64, 9,62], [0,69,3.7, 5,66,2.1, 9,62,2.4]],
    [[40,47], [0,55, 2,59, 3,62, 6,66, 9,64], [0,64,3.3, 5,66,.8, 6,67,2.4, 9,71,2.4]],
    [[43,50], [0,55, 2,58, 3,62, 6,64, 9,58], [0,70,4.2, 6,67,1.9, 9,64,2.3]],
    [[45,50], [0,54, 2,57, 3,62, 6,66, 9,62], [0,66,4.8, 6,69,3.4]],
    [[45,52], [0,55, 2,61, 3,64, 6,69, 8,64, 9,61], [9,66,1.6, 11,69,.8]]
  ];
  // Lantern Grove • Forty-three lamps. The low harp walks in pairs
  // beneath a rising B, C-sharp, D. The last F-sharp hangs across the
  // seam as a common tone between the dominant and the returning tonic.
  const grove = [
    [[35,42], [0,47, 3,54, 6,47, 8,54, 9,62], [3,59,2.4, 6,61,2.2, 9,62,4.6]],
    [[33,40], [0,45, 3,52, 6,45, 9,61], [3,64,2.2, 6,66,3.6]],
    [[31,38], [0,43, 3,50, 6,43, 8,50, 9,59], [0,67,4.7, 6,66,2.1, 9,62,2.3]],
    [[30,37], [0,42, 3,49, 6,42, 9,58], [0,61,5.4]],
    [[40,47], [0,52, 3,59, 6,52, 8,59, 9,67], [3,64,2.3, 6,66,2.2, 9,67,4.1]],
    [[38,47], [0,50, 3,54, 6,50, 9,62], [3,69,1.9, 6,71,4.7]],
    [[36,43], [0,48, 3,55, 6,48, 8,55, 9,64], [0,72,3.8, 6,71,2.2, 9,67,2.3]],
    [[30,37], [0,42, 3,49, 6,42, 9,58], [0,66,2.4, 3,64,2.3, 6,61,4.4]],
    [[35,42], [0,47, 3,54, 6,47, 8,54, 9,62], [0,59,1.9, 3,61,2.4, 6,62,1.6, 8,64,.9, 9,66,4.4]],
    [[31,38], [0,43, 3,50, 6,43, 9,59], [3,67,2.3, 6,71,4.5]],
    [[40,47], [0,52, 3,59, 6,52, 8,59, 9,64], [0,67,3.9, 6,64,2.1, 9,62,2.4]],
    [[30,37], [0,42, 3,49, 6,58], [0,61,3.7, 6,58,1.9, 9,66,4.4]]
  ];
  // The Sounding Line • D major, 3/4. Each beat spans four sixteenths.
  // Orrik's escapement ticks against the two little chords after the bass.
  // [bass, lower and upper offbeat], music-box replies, whistle melody.
  const sound = [
    [[38,54,57], [2,69, 6,74],       [0,62,3.4, 4,69,2.8, 8,64,3.3]],
    [[38,54,57], [6,66, 8,69, 10,74],[0,62,7.4, 10,66,1.5]],
    [[43,55,59], [2,74, 6,71],       [0,71,3.2, 4,69,1.6, 6,67,1.6, 8,66,3.2]],
    [[42,57,62], [6,69, 10,66],      [0,64,1.6, 2,66,4.6, 8,62,3.1]],
    [[40,55,59], [2,71, 8,76],       [0,67,5.3, 6,69,1.6, 8,71,3.6]],
    [[35,54,62], [2,66, 6,62, 10,66],[0,69,3.4, 4,66,5.3]],
    [[40,56,62], [2,71, 8,74],       [0,68,1.6, 2,71,4.6, 8,74,1.6, 10,71,1.6]],
    [[33,55,61], [4,69, 6,73, 8,76], [0,69,6.9, 10,73,1.5]],

    [[38,54,57], [2,69, 6,66],       [0,74,3.2, 4,69,3.4, 8,76,3.3]],
    [[37,57,64], [4,76, 8,73],       [0,74,4.8, 6,73,1.6, 8,69,3.4]],
    [[35,54,62], [2,66, 6,71, 10,74],[0,71,5.5, 6,69,1.6, 8,66,3.2]],
    [[33,54,62], [4,74, 8,69],       [0,62,5.3, 6,64,1.5, 8,66,3.1]],
    [[31,55,59], [2,67, 6,71],       [0,67,3.2, 4,71,3.3, 8,74,3.6]],
    [[40,55,62], [4,71, 10,67],      [0,76,5.4, 6,74,1.6, 8,71,3.3]],
    [[33,55,61], [2,73, 8,76],       [0,69,4.9, 6,67,1.6, 8,64,3.3]],
    [[38,54,57], [4,66, 6,69, 8,74], [0,62,7.8]],

    // For eight bars the music box takes the line and the whistle answers.
    [[35,54,62], [0,74, 4,78, 8,73], [4,66,5.3]],
    [[42,57,61], [0,69, 6,66, 8,69], [0,61,5.1, 6,64,1.6, 8,66,3.1]],
    [[43,55,59], [0,71, 4,74, 8,78], [2,62,5.3, 8,67,3.3]],
    [[38,54,57], [0,76, 2,74, 6,69], [0,66,4.7, 6,64,1.6, 8,62,3.1]],
    [[40,55,59], [0,67, 4,71, 8,76], [0,64,7.2, 8,67,3.2]],
    [[37,56,64], [0,73, 4,76, 8,71], [0,68,3.3, 4,71,5.6]],
    [[33,57,62], [0,69, 2,74, 6,76], [0,69,3.2, 4,66,3.2, 8,64,3.1]],
    [[33,55,61], [0,73, 4,69],       [0,61,4.2, 8,57,3.5]],

    [[38,54,57], [0,74, 4,81, 8,76], [0,62,3.4, 4,69,3.2, 8,64,3.3]],
    [[42,57,62], [0,74, 6,69],       [0,62,5.3, 6,66,1.6, 8,69,3.1]],
    [[43,55,59], [2,74, 6,71],       [0,71,3.6, 4,74,1.6, 6,76,1.5, 8,74,3.4]],
    [[43,55,58], [2,70, 8,74],       [0,70,5.4, 6,69,1.6, 8,67,3.2]],
    [[42,57,62], [4,74, 8,69],       [0,66,3.3, 4,64,1.6, 6,62,1.6, 8,69,3.2]],
    [[40,55,59], [2,71, 8,76],       [0,67,4.7, 6,66,1.6, 8,64,3.2]],
    [[33,55,61], [2,69, 6,73],       [0,61,3.1, 4,64,3.3, 8,67,3.4]],
    [[33,54,62], [0,66, 4,64, 8,61], [0,66,3.4, 4,64,4.8]]
  ];
  // The Long Rest • D Dorian, four beats in triplets. A pipe stop takes
  // the same D A E D from the bay at a third of the speed. The middle voices drop
  // out for a full bar before the last statement over a moving bass.
  // [pedal, tenor, alto], harp responses, organ cantus.
  const cantor = [
    [[38,50,57], [],                   [0,62,5.7, 6,69,5.7]],
    [[38,53,57], [6,57, 9,65],         [0,64,5.7, 6,62,5.6]],
    [[36,52,55], [3,60, 6,64, 9,67],   [0,67,8.6, 9,64,2.7]],
    [[35,50,55], [0,59, 6,62],         [0,62,10.8]],
    [[34,50,53], [3,58, 9,65],         [0,65,5.7, 6,69,5.7]],
    [[33,48,53], [0,60, 3,65, 9,69],   [0,72,5.7, 6,69,2.7, 9,67,2.7]],
    [[31,50,58], [3,62, 9,67],         [0,67,5.7, 6,65,5.7]],
    [[33,52,55], [0,57, 3,61, 6,64],   [0,64,8.7, 9,61,2.5]],
    [[38,53,57], [0,74, 6,81],         [0,62,5.7, 6,65,5.7]],
    [[43,50,59], [0,76, 6,74],         [0,67,5.7, 6,71,5.7]],
    [[36,52,60], [6,67, 9,64],         [0,72,4.7, 5,71,.85, 6,67,5.6]],
    [[33],       [0,69],               []],
    [[38,50,57], [],                   [0,62,5.7, 6,69,5.7]],
    [[36,52,57], [0,60, 6,64],         [0,64,5.7, 6,62,5.7]],
    [[35,50,55], [0,59, 6,62, 9,67],   [0,67,5.7, 6,65,2.7, 9,64,2.7]],
    [[33,52,57], [3,57, 6,64, 9,69],   [0,62,5.7, 6,61,5.4]]
  ];
  // Buttons in the Bilge • Pearl Quay, G major. Bass and two off-beats
  // rock against the flute in 6/8. The music box collects its loose notes.
  const quay = [
    [[43,55,59],[2,74, 5,67, 11,71], [0,67,1.5, 2,71,.9, 3,69,2.4, 6,62,3.4, 10,64,.9, 11,66,.9]],
    [[40,55,59],[5,74, 8,71, 11,67], [0,67,4.6, 6,64,1.7, 8,62,.9, 9,59,2.4]],
    [[36,52,55],[2,67, 5,72, 8,71],  [0,60,2.6, 3,64,1.8, 5,67,.9, 6,69,2.4, 9,67,2.4]],
    [[38,54,60],[5,69, 8,66, 11,62], [0,66,4.2, 6,62,3.7]],
    [[43,55,59],[2,74, 8,67, 11,71], [0,67,1.7, 2,71,.9, 3,69,2.3, 6,74,4.7]],
    [[42,57,62],[2,74, 5,69],        [0,76,1.7, 2,74,.9, 3,69,2.6, 6,66,2.3, 9,69,2.1]],
    [[40,55,59],[5,67, 8,71, 11,76], [0,71,4.3, 6,69,1.7, 8,67,.9, 9,64,2.3]],
    [[35,54,57],[3,63, 5,66, 8,71],  [0,63,5.7, 9,59,2.3]],

    [[40,55,59],[0,64, 2,67, 3,71, 8,74], [6,67,5.2]],
    [[38,55,59],[0,62, 2,67, 3,71, 8,74], [6,69,2.5, 9,67,2.6]],
    [[36,52,55],[0,60, 2,64, 3,67, 8,72], [6,64,1.8, 8,62,.9, 9,60,2.4]],
    [[33,52,55],[0,60, 2,64, 3,69, 8,72], [6,64,2.4, 9,67,2.4]],
    [[38,54,57],[2,69, 5,74],        [0,66,1.6, 2,67,.9, 3,69,2.4, 6,74,4.4]],
    [[39,54,60],[2,72, 5,69, 8,66],  [0,72,1.8, 2,71,.9, 3,69,2.4, 6,66,4.5]],
    [[40,55,59],[2,67, 5,71, 8,76],  [0,67,2.4, 3,71,2.3, 6,74,2.6, 9,71,2.6]],
    [[38,54,60],[2,74, 5,69, 8,66],  [0,69,5.2, 9,62,2.5]],

    [[43,55,59],[2,74, 5,67, 11,71], [0,67,1.6, 2,71,.9, 3,69,2.4, 6,62,4.1]],
    [[36,52,55],[2,72, 5,67, 8,64],  [0,64,1.7, 2,67,.9, 3,72,2.4, 6,71,2.5, 9,67,2.5]],
    [[38,54,60],[5,69, 11,66],       [0,69,4.7, 6,67,1.9, 8,66,.9, 9,62,2.5]],
    [[43,55,59],[0,67, 3,71, 5,74, 9,69, 11,66], [0,67,5.1]]
  ];
  // Four Streets at Noon • Orison. The upper chime stays on B while
  // the bass slips down beneath it. The reeds answer one quarter late.
  const city = [
    [[40,55,59],[0,71, 6,66],          [3,64,4.8, 9,67,2.6]],
    [[39,54,59],[0,71, 6,63],          [0,66,5.2, 6,63,2.5, 9,59,2.6]],
    [[38,55,59],[0,71, 6,62],          [0,62,2.7, 3,64,5.5, 9,67,2.5]],
    [[37,52,55],[0,71, 6,61],          [0,69,7.4, 9,67,1.7, 11,64,.9]],
    [[36,52,55],[0,72, 6,67, 9,64],    [0,67,5.1, 6,64,2.7, 9,60,2.4]],
    [[33,52,60],[0,71, 6,69],          [0,59,3.3, 4,60,1.8, 6,64,4.7]],
    [[35,54,57],[0,71, 3,66, 6,63],    [0,66,3.9, 4,64,1.8, 6,63,4.7]],
    [[40,52,59],[0,64, 6,71, 9,74],    [0,64,7.8]],

    [[43,55,59],[0,74, 6,71],          [0,71,4.3, 5,72,.8, 6,74,3.8, 10,71,1.8]],
    [[42,54,57],[0,69, 6,74, 9,69],    [0,69,4.5, 6,66,5.1]],
    [[36,52,55],[0,67, 6,72],          [0,67,3.8, 4,69,1.7, 6,71,2.7, 9,67,2.4]],
    [[33,52,55],[0,72, 6,69],          [0,64,5.3, 6,60,2.6, 9,64,2.6]],
    [[40,55,59],[0,71, 6,66],          [0,67,2.5, 3,71,4.7, 9,67,2.3]],
    [[39,54,59],[0,71, 6,63],          [0,66,5.7, 6,63,5.2]],
    [[36,52,55],[0,72, 3,67, 6,64],    [0,64,2.6, 3,67,2.7, 6,66,2.7, 9,64,2.3]],
    [[35,54,57],[0,71, 6,66, 9,63],    [0,63,5.5]]
  ];
  // The Governor • B minor. Fourteen sixteenths per bar. The low wheel
  // drives three, two, two. Each ascent shifts its top note a step higher.
  const spire = [
    [[35,50,54],[3,59, 8,54, 12,61], [0,59,5.1, 6,61,3.3, 10,62,3.5]],
    [[35,50,54],[3,59, 8,54, 12,62], [0,66,8.8, 10,62,3.4]],
    [[31,50,55],[3,59, 8,55, 12,62], [0,59,5.4, 6,62,3.6, 10,64,3.4]],
    [[30,49,54],[3,58, 8,54, 12,61], [0,61,9.1]],
    [[35,50,54],[3,59, 8,54, 12,61], [0,59,5.2, 6,61,3.3, 10,62,3.5]],
    [[33,52,57],[3,61, 8,57, 12,64], [0,64,5.1, 6,67,3.6, 10,69,3.4]],
    [[31,50,55],[3,59, 8,55, 12,62], [0,71,5.4, 6,69,3.5, 10,67,3.5]],
    [[30,49,52],[3,58, 8,54, 12,61], [0,66,5.2, 6,64,3.6, 10,61,3.2]],

    [[40,52,55],[0,64, 3,67, 6,71, 10,67], [0,59,8.4, 10,62,3.1]],
    [[38,50,54],[0,62, 3,66, 6,69, 10,66], [0,57,8.5, 10,61,3.1]],
    [[37,52,55],[0,61, 3,64, 6,67, 10,64], [0,55,8.6, 10,59,3.2]],
    [[30,49,58],[0,61, 3,66, 6,70, 10,66], [0,54,9.2]],
    [[31,50,55],[3,59, 8,55, 12,62], [0,67,5.4, 6,66,3.3, 10,62,3.5]],
    [[33,52,57],[3,61, 8,57, 12,64], [0,69,5.4, 6,67,3.3, 10,64,3.5]],
    [[35,50,54],[3,62, 8,54, 12,59], [0,71,5.4, 6,69,3.3, 10,66,3.5]],
    [[36,52,55],[3,64, 8,55, 12,60], [0,72,8.9, 10,67,3.2]],

    [[35,50,54],[3,59, 8,54, 12,61], [0,71,5.1, 6,73,3.3, 10,74,3.5]],
    [[33,52,57],[3,61, 8,57, 12,64], [0,76,8.8, 10,73,3.3]],
    [[31,50,55],[3,59, 8,55, 12,62], [0,74,5.4, 6,71,3.6, 10,69,3.4]],
    [[30,49,54],[3,58, 8,54, 12,61], [0,70,9.1, 10,66,3.5]],
    [[40,52,55],[3,59, 8,55, 12,64], [0,67,5.4, 6,64,3.5, 10,62,3.4]],
    [[37,52,55],[3,61, 8,55, 12,64], [0,61,5.1, 6,64,3.5, 10,67,3.4]],
    [[30,49,52],[3,58, 8,54, 12,61], [0,66,5.3, 6,64,3.4, 10,61,3.4]],
    [[30,49,58],[3,58, 8,54],        [0,58,9.6]]
  ];
  // Mill Lane at Supper • The road air comes home in A major.
  // A C-sharp B is finally followed by E, then answered by the whole room.
  const home = [
    [[45,52,57],[0,57, 2,61, 3,64, 6,69, 9,64], [0,69,2.6, 3,73,1.7, 5,71,3.6, 9,64,2.5]],
    [[44,52,59],[0,56, 3,59, 6,64, 9,59],       [0,68,5.4, 6,66,2.4, 9,64,2.3]],
    [[42,49,57],[0,54, 2,57, 3,61, 6,66, 9,61], [0,66,2.6, 3,69,2.6, 6,73,4.6]],
    [[38,54,57],[0,54, 3,57, 6,62, 8,64, 9,66], [0,74,4.8, 6,73,2.6, 9,69,2.3]],
    [[47,54,59],[0,59, 2,62, 3,66, 6,69, 9,66], [0,71,2.6, 3,69,2.5, 6,66,4.6]],
    [[45,52,57],[0,57, 3,61, 6,64, 9,61],       [0,64,7.6, 9,61,2.3]],
    [[38,54,57],[0,54, 3,57, 6,62, 9,66],       [0,62,2.4, 3,66,2.6, 6,69,4.6]],
    [[40,52,56],[0,56, 3,59, 6,64, 8,68, 9,71], [0,68,5.3, 6,64,4.2]],

    [[45,52,57],[0,57, 3,61, 6,64, 9,69],       [0,69,2.6, 3,73,1.7, 5,71,3.6, 9,76,2.5]],
    [[37,52,57],[0,52, 3,57, 6,61, 9,64],       [0,73,5.2, 6,71,2.4, 9,69,2.3]],
    [[38,54,57],[0,54, 2,57, 3,62, 6,66, 9,69], [0,74,5.1, 6,73,2.5, 9,69,2.4]],
    [[35,50,54],[0,54, 2,59, 3,62, 6,66, 9,62], [0,71,2.6, 3,69,2.3, 6,66,5.1]],
    [[38,54,57],[0,57, 3,62, 6,66, 9,69],       [0,69,4.7, 6,66,2.6, 9,64,2.4]],
    [[38,53,57],[0,57, 3,62, 6,65, 9,69],       [0,65,5.3, 6,62,4.7]],
    [[40,52,56],[0,56, 3,59, 6,64, 9,68],       [0,64,2.6, 3,68,2.5, 6,71,2.6, 9,68,2.4]],
    [[45,52,57],[0,57, 3,61, 6,64, 9,69, 11,64],[0,69,8.9]]
  ];
  // Seven Letters • Pip carries the opening melody alone. The little
  // music box omits its fourth note. A single low string keeps walking.
  const lost = [
    [[42],[7,54, 10,61], [1,69,2.2, 4,73,1.7, 6,71,2.7]],
    [[38],[2,57, 8,61],  []],
    [[45],[1,59, 7,64],  [3,68,3.4, 8,64,2.7]],
    [[40],[4,56, 9,59],  []],
    [[47],[6,54, 9,62],  [0,66,2.3, 3,69,1.8, 5,68,2.7]],
    [[45],[2,54, 7,61],  [0,61,3.7]],
    [[38],[8,57, 11,64], [2,69,1.7, 4,73,1.7, 6,71,3.9]],
    [[37],[1,56, 7,61],  []],
    [[42],[3,57, 8,61],  [0,69,2.3, 3,73,2.6, 6,76,2.5, 9,73,2.3]],
    [[38],[1,57, 7,62],  [2,69,3.1, 7,66,2.4]],
    [[40],[3,56, 9,59],  [0,64,3.8, 6,61,3.2]],
    [[37],[0,56, 6,61, 10,54], []]
  ];
  const charts = {
    // Chart, pulse in seconds, level, lead level, pulses per bar.
    quay: [quay, .210, .92, .082, 12],
    city: [city, .290, .90, .083, 12],
    spire: [spire, .169, .87, .085, 14],
    home: [home, .257, .92, .081, 12],
    lost: [lost, .358, .92, .103, 12],
    bough: [bough, .246, .91, .070],
    grove: [grove, .352, .92, .064],
    sound: [sound, .146, .90, .077],
    cantor: [cantor, .292, .92, .085],
    end: [coda, .415, .64, .072]
  };
  const road = [score, .306, 1, .072];
  let ac, out, horizon, dry, bank, phrase, timer, next, bar;
  let muted = false, paused = false, state = 'reset';

  // Fixed, periodic phase modulation supplies the texture for wind, breath
  // and room reflections. All samples are made once, in memory.
  function build() {
    const tau = 2 * Math.PI, sin = Math.sin;
    function sample(seconds, channels, fill, rate = 16000) {
      const b = ac.createBuffer(channels, Math.floor(rate * seconds), rate);
      for (let c = 0; c < channels; c++) {
        const v = b.getChannelData(c);
        for (let n = 0; n < v.length; n++) v[n] = fill(n / rate, n, c);
      }
      return b;
    }
    const texture = sample(2, 1, t =>
      sin(193 * sin(tau * 37.5 * t) + 113 * sin(tau * 59 * t) + 91 * sin(tau * 113 * t))
    ).getChannelData(0);
    const air = sample(6, 2, (t, n, c) => {
      const i = n + 13671 * c;
      return texture[i % 32000] * texture[(i * 7 + Math.floor(i / 3)) % 32000];
    });
    const impulse = sample(2.25, 2, (t, n, c) => {
      if (t < .026) return 0;
      return Math.exp(-3.1 * t) * texture[(n + 17017 * c) % 32000] * texture[(n * 19 + 729) % 32000];
    }, ac.sampleRate);
    const strings = sample(4, 2, (t, n, c) => {
      const x = tau * t;
      // Three bows per channel with different tunings and vibrato rates.
      const a = x * 128 + .078 * sin(x * 4.5);
      const b = x * (c ? 128.5 : 127.5) + .11 * sin(x * 4.75) + .48;
      const d = x * (c ? 127.25 : 128.75) + .08 * sin(x * 5.25) + 1;
      return .28 * (sin(a) + .53 * sin(2*a) + .26 * sin(3*a) + .13 * sin(4*a) +
        .52 * sin(b + .62 * sin(b)) + .43 * sin(d + .5 * sin(2*d)));
    });
    const harp = sample(4, 1, t => {
      const x = tau * 220 * t, e = Math.exp(-1.55 * t);
      return .50 * e * (sin(x) + .36 * sin(x * 1.004)) +
        .23 * e*e * sin(2.001 * x) + .12 * e*e*e * sin(3.006 * x) + .065 * e**6 * sin(4.013 * x);
    });
    const flute = sample(1, 1, (t, n) => {
      const x = tau * 440 * t + .39 * sin(tau * 5 * t);
      return .63 * sin(x) + .135 * sin(2*x) + .039 * sin(3*x) + .013 * texture[n];
    });
    // A comb tine rings after each lift of the escapement. Its attack has
    // a short inharmonic ping, then two much quieter, beating partials.
    const boxKey = sample(2.4,1,t=>{
      const x=tau*440*t,body=Math.exp(-3.45*t);
      return body*(.51*sin(x)+.105*sin(1.006*x)+.12*body*sin(2.009*x))
        +.12*Math.exp(-22*t)*sin(4.14*x)
    });
    const tick = sample(.24,1,(t,n)=>{
      const x=tau*440*t;
      return Math.exp(-59*t)*(.41*sin(x)+.18*sin(2.77*x)+.13*texture[n])
    });
    // Pipe ranks at unison, octave and a little twelfth. The two sides
    // beat half a hertz apart. Whole cycles meet at the four-second seam.
    const pipe = sample(4,2,(t,n,c)=>{
      const x=tau*220*t,d=tau*t*(c ? .25 : -.25);
      return .50*sin(x)+.14*sin(x+d+.52)+.19*sin(2*x+d)+.056*sin(3*x)+.027*sin(4*x)
    });
    // Two courses of gut strings, a wooden reed and a tuned frame drum.
    // The reed vibrato closes on the same phase at either end of the loop.
    const lute = sample(1.8,1,(t,n)=>{
      const x=tau*220*t,e=Math.exp(-4.7*t);
      return e*(.41*sin(x)+.24*sin(1.004*x)+.21*sin(2*x)*e+
        .17*sin(3.008*x)*e*e)+.08*texture[n]*Math.exp(-70*t)
    });
    const reed = sample(2,1,t=>{
      const x=tau*440*t+.23*sin(tau*5.5*t);
      return .54*sin(x)+.11*sin(2*x)+.17*sin(3*x)+.058*sin(5*x)
    });
    const drum = sample(1.2,1,(t,n)=>{
      const x=tau*110*t-4*Math.exp(-39*t);
      return Math.exp(-8*t)*(.62*sin(x)+.17*sin(1.54*x))+.10*texture[n]*Math.exp(-52*t)
    });
    const chime = sample(3.6,1,t=>{
      const x=tau*440*t,e=Math.exp(-2.15*t);
      return e*(.44*sin(x)+.12*sin(2.006*x)+.07*sin(.5*x))+
        e*e*(.09*sin(2.72*x)+.028*sin(5.1*x))
    });
    // Buffer, reference frequency, attack, release, sustain loop.
    bank = {
      lute:[lute,220,.004,.157,false], reed:[reed,440,.092,.219,true],
      drum:[drum,110,.006,.184,false], chime:[chime,440,.005,.279,false],
      strings:[strings,128,.75,.95,true], harp:[harp,220,.006,.29,false],
      flute:[flute,440,.155,.29,true], key:[boxKey,440,.004,.16,false],
      tick:[tick,440,.002,.025,false], pipe:[pipe,220,.082,.22,true]
    };
    out = ac.createGain();
    out.gain.value = muted ? 0 : 1;
    out.connect(ac.destination);
    horizon = ac.createGain();
    horizon.gain.value = 0;
    horizon.connect(out);
    dry = ac.createGain();
    dry.connect(horizon);
    const room = ac.createConvolver(), wet = ac.createGain(), shade = ac.createBiquadFilter();
    room.buffer = impulse;
    wet.gain.value = .50;
    shade.frequency.value = 2900;
    dry.connect(room).connect(shade).connect(wet).connect(horizon);
    const wind = ac.createBufferSource(), low = ac.createBiquadFilter(), high = ac.createBiquadFilter();
    const gust = ac.createOscillator(), depth = ac.createGain(), level = ac.createGain();
    wind.buffer = air;
    wind.loop = true;
    high.type = 'highpass';
    high.frequency.value = 125;
    low.frequency.value = 360;
    gust.frequency.value = .068;
    depth.gain.value = 158;
    level.gain.value = .088;
    gust.connect(depth).connect(low.frequency);
    wind.connect(high).connect(low).connect(level).connect(horizon);
    wind.start();
    gust.start();
  }

  function note(kind, pitch, when, length, gain) {
    const src = ac.createBufferSource(), env = ac.createGain();
    const [buffer, base, attack, release, loop] = bank[kind];
    src.buffer = buffer;
    src.loop = loop;
    src.playbackRate.value = 440 * 2 ** ((pitch - 69) / 12) / base;
    if (kind === 'flute') {
      src.detune.setValueAtTime(-17, when);
      src.detune.linearRampToValueAtTime(0, when + .115);
    }
    // A source can start one sample before the first automation point.
    // Keep that sample silent even at fractional bar boundaries.
    env.gain.value = 0;
    env.gain.setValueAtTime(0, when);
    env.gain.linearRampToValueAtTime(gain, when + attack);
    env.gain.linearRampToValueAtTime(gain * .77, when + length);
    env.gain.linearRampToValueAtTime(0, when + length + release);
    const track = phrase;
    src.connect(env).connect(track.bus);
    track.voices.add(src);
    src.onended = () => {
      src.disconnect();
      env.disconnect();
      track.voices.delete(src);
      if (track !== phrase && !track.voices.size) track.bus.disconnect();
    };
    src.start(when);
    src.stop(when + length + release + .02);
  }

  // The later chapters share the same measured score format. Voicings are
  // bass, tenor and alto, followed by responses and the main melody.
  function crossing(chart,index,step,volume,lead,t) {
    const [[bass,tenor,alto],figures,melody]=chart[index];
    const play=(voice,key,beat,len,gain)=>note(voice,key,t+step*beat,len*step,gain*volume);
    let singer='flute',answer='harp',answerGain=.101;
    if(chart===quay){
      play('strings',bass,0,8.7,.111);
      for(const beat of [0,6]){
        play('lute',bass+12,beat,3.1,.158);
        play('lute',tenor,beat+3,1.7,.093);
        play('lute',alto,beat+3.08,1.65,.082)
      }
      answer='key';answerGain=index>=8&&index<12?.105:.079
    }else if(chart===city){
      play('strings',bass,0,11.5,.126);
      play('strings',tenor,.24,10.6,.066);
      play('harp',alto,3,5,.095);
      play('harp',tenor,9,4,.084);
      for(const beat of [0,3,6,9])play('tick',beat%6?63:68,beat,.17,.036);
      singer=index<8?'reed':'flute';answer='chime';answerGain=.082
    }else if(chart===spire){
      play('strings',bass,0,13.3,.137);
      play('strings',tenor,.14,12.7,.083);
      for (const beat of [0,6,10]){
        if(index===23&&beat===10)continue;
        play('drum',beat?45:40,beat,3.3,beat?.066:.103);
        play('lute',beat===6?alto:bass+12,beat,3,beat===6?.096:.139)
      }
      if(index>=16)play('pipe',alto,.15,12.8,.046);
      singer='reed'
    }else if(chart===home){
      play('strings',bass,0,11.4,.119);
      play('strings',tenor,.3,11,.085);
      play('strings',alto,.5,10.3,.056);
      singer=index<8?'reed':'flute';
      if(index>=8)for(let i=0;i<melody.length;i+=3)
        play('reed',melody[i+1]-12,melody[i]+.10,melody[i+2],.046)
    }else{
      play('strings',bass,0,11.5,.109);
      singer='key';answerGain=.085
    }
    for(let i=0;i<figures.length;i+=2)play(answer,figures[i+1],figures[i],6,answerGain);
    for(let i=0;i<melody.length;i+=3)play(singer,melody[i+1],melody[i],melody[i+2],lead)
  }

  function schedule() {
    if (!phrase || paused || next > ac.currentTime + .38) return;
    const [chart, step, volume, lead, pulses] = Object.hasOwn(charts, state) ? charts[state] : road;
    const index = bar++ % chart.length;
    const [chord, figures, melody] = chart[index];
    const t = Math.max(next, ac.currentTime + .022);
    if(pulses){
      crossing(chart,index,step,volume,lead,t);
      next=t+pulses*step;
      return
    }
    if(chart===sound){
      note('strings',chord[0],t,8.5*step,.117*volume);
      note('harp',chord[0]+12,t,4*step,.124*volume);
      for(const beat of [0,4,8]){
        const at=t+beat*step;
        note('tick',(index*3+beat/4)%2?72:76,at,.046,.039*volume);
        if(beat){
          note('harp',chord[1],at,1.6*step,.068*volume);
          note('harp',chord[2],at+.019,1.7*step,.064*volume)
        }
      }
    }else if(chart===cantor){
      note('strings',chord[0],t,10.8*step,.097*volume);
      note('pipe',chord[0],t,11.6*step,.049*volume);
      for(let j=1;j<chord.length;j++)note('pipe',chord[j],t+.027*j,11.52*step,.049*volume);
    }else{
      note('strings', chord[0], t, 11.1 * step, .131 * volume);
      note('strings', chord[1], t + .073, 10.9 * step, .088 * volume);
    }
    for (let i = 0; i < figures.length; i += 2) {
      const when=t+figures[i]*step,pitch=figures[i+1];
      if(chart===sound)note('key',pitch,when,.85,(index>=16&&index<24 ? .099 : .069)*volume);
      else note('harp',pitch,when,2.95,(i===0 ? .124 : .096)*volume);
    }
    for (let i = 0; i < melody.length; i += 3) {
      note(chart===cantor?'pipe':'flute',melody[i+1],t+melody[i]*step,melody[i+2]*step,lead);
    }
    next = t + 12 * step;
  }
  function clock() {
    clearInterval(timer);
    if (phrase && !paused) {
      schedule();
      timer = setInterval(schedule, 130);
    }
  }
  function change() {
    const time = ac.currentTime;
    const quiet = state === 'listen' || state === 'still';
    const fade = state === 'listen' ? .155 : state === 'still' ? .015 : .08;
    if (phrase) {
      phrase.bus.gain.setTargetAtTime(0, time, fade);
      for (const src of phrase.voices) src.stop(time + 7 * fade);
      phrase = null;
    }
    horizon.gain.setTargetAtTime(quiet ? 0 : 1, time, quiet ? fade : .18);
    if (!quiet) {
      bar = state === 'return' ? 4 : 0;
      next = time + .03;
      phrase = {bus:ac.createGain(), voices:new Set()};
      phrase.bus.connect(dry);
    }
    clock();
  }
  function sync() {
    if (!ac || ac.state === 'closed') return;
    if (paused) ac.suspend().catch(() => {});
    else if (ac.state !== 'running') ac.resume().catch(() => {});
  }
  return {
    start() {
      try {
        if (!ac) {
          const Audio = window.AudioContext || window.webkitAudioContext;
          if (!Audio) return;
          ac = new Audio();
          build();
          change();
        }
        sync();
      } catch (_) { /* The scene also works without Web Audio. */ }
    },
    mute(value) {
      muted = !!value;
      if (out) out.gain.setTargetAtTime(muted ? 0 : 1, ac.currentTime, .014);
    },
    get current(){return state},
    cue(name) {
      // Ordinary dialogue turns leave the music uninterrupted.
      if (name === 'page' || (name === state && name !== 'reset')) return;
      state = name;
      if (horizon) change();
    },
    pause(value) {
      paused = !!value;
      sync();
      clock();
    }
  };
};
