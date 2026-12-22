/* Cutout cels, designed on the 82 × 84 field grid.
   Offsets before each run are absolute screen columns. Highlights travel
   along the waxed seam ahead of the heavier, shaded folds underneath. */
window.capeFrames = function capeFrames(field) {
  const ink = {
    '.':'#94222f50', '+':'#8c19298c', '~':'#e9854398',
    Y:'#e58243', A:'#c2522d', B:'#a03927', r:'#bf1928',
    m:'#a11626', d:'#801121', D:'#590e20', K:'#400d20', k:'#2a0e1f',
    ':':'#2f0d2166', '_':'#00000000'
  };
  // The narrow split at the shoulder.
  const split = [
    null,
    '35 17.~. 15.mBAd 14+mdDDD 13..+..',
    '34 14.. 13+mBB~~. 14.dmmdD 16.:DD',
    '33 14.. 14+m~. 15.dmA~. 16.+mdd 18:D',
    '34 15. 15+m~.. 16.mmd 17.dm 18.+',
    '36 18~B 17+mD 16+dD. 15.+d. 15..'
  ];
  // Main hem. End the patch above the inner fold at row 48.
  const hem = [
    null,
    '40 10... 8.~YYY 7~YYAAD 6~YADDKK 5.ABDKKkk 4.BDDKKkkk 4+DDKKkkkk 3.dDKkkk:: 3+DK:. 2.d+. 2..',
    '39 9.... 7.~YYY~ 5.~YAAAYY 4.BADDDBAA 4+DDKKKKDD 3+DDKKkkkkK 2.dDKKkkkkkk 2dDKkkkkkkkk 1+Dkk::.::kk 1.:: 1.',
    '39 5..~... 3.~YYYAAA~. 2~AABDDDAAY~ 2+DDKKKKDDAA 1+DDKKkkkkKDD 1dDKKkkkkkkkK 0.dKk::kkkkkkk 0+Kk:...:::kkk 0::.......::kk',
    '39 3... 2~BYA~... 1+DDDABAYY~.. 1dDKKKDDDAYYY 0.dKkkkkKKDDDA 0+dkk::kkkKKDD 0.dK:..::kkkKK 1::.....::kkk 9.::k',
    '40 3..~. 2~AYYA~..... 2BDDDDAYYYYY 1.dKKKDDDAAYY 1+DKkkkKKDDDK 1dKk:::kkkKKK 1+K:...::kkkk 1.:.....:::kk',
    '41 5..~... 4~YYAAYYYY 3+ABDDDDAAY 3dDKKKKKDDD 2.dKKkkkkkkK 2+DKkk:::kkk 2dKk::...:kk 2+: 2.',
    '41 8...~. 6.~YYYYA 5.AAADDDA 4.+DDKKKKK 4+DKKkkkkk 3.dDKkkkkkk 3+DKkkk:::k 3dKk:. 2.+: 2.'
  ];
  // Two points on the long, torn inner edge.
  const tails = [
    null,
    '53 10.. 7.mmmr 5.+mmrrr 4.mmmdmrd 4.+..mrdK 4..+dmDKK 5.mddDKK 4.mdDD:.. 4.mD. 4.+ 4.',
    '53 8...+ 5.+mmrrr 3.+mmmrrmr 3.mmdmmrdD 3.+.+mdDKK 4.+mddDKK 3.mddDDKKK 3.mdD:.. 3.+. 3.',
    '52 8.... 5.+mmmrm 3.mmrrrrmr 2+mdmrrmmrr 2.+..mmdDdD 2..+mdDKkkK 3+mdDDKkkK 2.mdD::KKkK 2.+:....::: 2.',
    '52 4.... 3.mmmmmm++ 2.mmrrrmrrr 2.+dmmmmmrr 3.+mmddDdd 2.mddDKKkkK 1.mdDDKKkkkk 1.+::::::KKK 1.......::::',
    '53 3.+mmmmm++ 3.mmrrmmrr 3.+dmmmmrr 3..+mdDddD 3.+mdDKKkk 2.mddDKKkkk 2+dD::KKkkK 2.+....:::: 2.',
    '53 6..+++. 4.mrrmmrr 4.+mmmmrr 4..+mddrd 5.mdDKkK 4.mddDKkK 3.mddD:KKK 3.md+..::: 3.+ 3.',
    '53 9... 6.+mmrr 5.mmmrrr 5.+dmmrd 5..+mrdK 5..mdDKK 4.+mddDKK 4.mdD:.:. 4.md 4.+ 4.'
  ];
  const fringe = [
    null,
    '63 20+Ddm 19.md+. 19md. 18+d. 18d. 17.+',
    '63 19.+Ddm 18.+dd+. 17.dmD. 17md+. 16.+.',
    '63 19.dDdm 17.+ddd:. 16+dmD: 16.:',
    '63 20.dDm 19.mdD. 18.dd+ 18md. 17.+. 17.',
    '63 21.Dd 20.dm. 20+d. 20d. 20d. 20+ 20.'
  ];
  function paint(c, data, x,y,w,h) {
    if (!data) return;
    if (y===39) c.clearRect(0,48,11,4);
    c.clearRect(x,y,w,h);
    const [first,...rows] = data.split(' ');
    rows.forEach((v,i) => {
      const [,left,run] = v.match(/^(\d+)(.+)$/);
      for (let j=0;j<run.length;j++) {
        const u=+left+j, v=+first+i;
        // The body-side fold curls back under the outside seam.
        if (u>=x+w || (y===39 && v>=48 && u>10)) continue;
        if (run[j]==='.' && j>0 && run[j-1]==='.') continue;
        c.fillStyle=ink[run[j]];
        c.fillRect(u,v,1,1);
      }
    });
  }
  return [
    [0,0,0,0],[1,1,0,5],[2,2,1,0],[3,3,2,1],
    [4,4,3,2],[1,5,4,3],[0,6,5,2],[5,7,6,4],[0,0,7,1]
  ].map(([a,b,d,e])=>{
    if (!(a||b||d||e)) return field;
    const frame=document.createElement('canvas');
    frame.width=82; frame.height=84;
    const c=frame.getContext('2d');
    c.drawImage(field,0,0);
    paint(c,split[a],12,33,8,8);
    paint(c,hem[b],0,39,13,9);
    paint(c,tails[d],0,52,12,15);
    paint(c,fringe[e],16,63,8,8);
    return frame;
  });
};
