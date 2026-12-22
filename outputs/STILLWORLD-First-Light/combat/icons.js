// STILLWORLD · bell road battle commands. 20-pixel motifs with a one-pixel ink keyline.
(() => {
  'use strict';
  const ink = {
    '#':'#100d22', k:'#351833', p:'#74394b', f:'#ac6656', t:'#e8a67b',
    W:'#fffdf2', I:'#fff1bc', i:'#f2cf98', j:'#cc9465',
    Y:'#ffe083', G:'#f5ac45', g:'#c66c2d', h:'#894026',
    F:'#ff9a4a', R:'#ff5441', r:'#cf2330', d:'#891832',
    S:'#cce7ff', L:'#91b5e1', l:'#5b769f', b:'#304076', B:'#4e73c2',
    U:'#75c8ff', u:'#3161a9', n:'#1c214d',
    C:'#98ffff', T:'#47e5ed', a:'#179cca', z:'#25599a',
    v:'#b9eed4', e:'#6ebaa5', m:'#428985', o:'#225663',
    V:'#e2ff9b', X:'#98f968', x:'#40d165', q:'#189250', w:'#175847'
  };
  const sprites = Object.create(null);
  function sprite(name, ...layers) {
    const pixels=new Array(400).fill('.');
    for (const [left,top,art] of layers) {
      art.trim().split(/\s+/).forEach((row,y) => {
        for(let x=0;x<row.length;x++) if(row[x]!=='.')
          pixels[(y+top)*20+x+left]=row[x];
      });
    }
    // Keep the same ink edge on light selections and shadows.
    const out=pixels.slice();
    for(let i=0;i<400;i++) if(pixels[i]!=='.') {
      for(const n of [i-20,i-1,i+1,i+20]) if(out[n]==='.')out[n]='#';
    }
    const byColor={};
    for(let y=0;y<20;y++)for(let x=0;x<20;){
      let end=x+1;
      const color=out[20*y+x];
      while(end<20&&out[20*y+end]===color)end++;
      if(color!=='.') (byColor[ink[color]]??=[]).push([x,y,end-x]);
      x=end;
    }
    sprites[name]=Object.entries(byColor);
  }
  // Noll's four-hole salvage button and Hush's split mirror.
  sprite('salvage',[2,2,`
.....IIIIYY.....
...IWYYYYYGGG...
..IYGGgggggGGG..
.IYGgYYIIIYggGg.
.IYgYGIYIYGYghg.
IYgYIkkYYkkIYghg
IYgYIkkGGkkYYghg
IYgIYYYggGGGYghg
IYgYIGGggGGYGhhg
YYgYIkkGGkkYGhhg
YGgYYkkGGkkYGhhg
.GGgYYYGGGGGghg.
.gGGgYGGGGGghhg.
..gGGgggggghhg..
...ggGGGGGghh...
.....gghhhh.....`]);
  sprite('mimic',[1,1,`
........CC........
.......CWSC.......
......CWWkSC......
.....CWWSkbSC.....
....CWWCSkBbSC....
...CWWSCSkBubSC...
..CWWCSTSkBBubSC..
.CWWSnTLSkBBnUbSC.
CWWSnTTTSkBBUnUbSC
.SWnTTTLSkBuUUnbS.
..SSTTTLSkBUUubS..
...SaTLLSkUUubS...
....SaTLSkUubS....
.....SaLSkubS.....
......SaSkbS......
.......SSkS.......
........SS........`]);
  // Orrik’s crab and Vesper’s double stop.
  sprite('build',[1,1,`
..I.I........I.I..
.GY.GG......GG.YG.
.GGGgG......GgGGG.
.gGGYg......gYGGg.
..hGI..YTTC..YGh..
...g.YGCWCTaYGg...
....GIGCWTTagG....
..g.WGGCTTazhg.g..
.Gh.GIYTaazhgg.hg.
hG...ggGGGGgh...Gh
h..gG.khhhhh.Gg..h
..Gh..GI..IG..hG..
..h..Gg....gG..h..
....Gh......hG....
....h........h....`]);
  sprite('tune',[2,1,`
.............IYY
.........IYYGGYG
.....IYYGGGGGIYG
....IYGghhhhg.Ig
....IYg......IYG
....IYg......IYG
....IYg......IYG
....IYg......IYG
....IYg....CCTYG
....IYg...CWCTTa
....IYg...TTTTaa
..CCTYg...aaaza.
.CWCTTa.........
.TTTTaa.........
.aaaza..........`]);
  // Two caps rising from the same root.
  sprite('split',[1,1,`
....vX......vX....
...VWXX....VWXX...
..XvXxxx..XvXxxx..
.XxXXxqqqXxXXxqqq.
.xxvvvvq.xxvvvvq..
...vIve....vIve...
...eWve....eWve...
...eWve....eWve...
....vWve..eWve....
..X..vWve.eve..X..
..xx..vIveve..xx..
...xxq.vIve.qxx...
....qxxvWvexxq....
......qeIveq......
.......eIve.......
......vvvvev......
....evemmmmeve....`]);
  // The closed glove. Three warm streaks of light on the brass-bound cuff.
  sprite('attack',[1,1,`
.........Y........
..G.....GY....G...
..GF...YIY...GF...
...FYG.YIYY.GY....
...YIIIWIWIYY.....
GFGYIWWWWWWIYGGGYY
..GFIWWWWWWIIFGG..
...GYWWWWWWIIG....
...GIIWWWWWIIYG...
..GYGIWIWWIWGYFG..
.GG..YIGGIYG...FG.
Y....GF.GGG.....Y.
.....G...G........`],[3,4,`
.....kkk
..kkkWWIkkk
.kWWkWIikWIk
kWIkWIitkWikpk
kIikIitpitfkIk
kitpitfpffpitk
.kfpffpkkkpfpk
..kpppkWWIikk
..ktikWiitfk
...ktfppffk
...kGGYIYGk
...pgGGGGgp
...pdrRRrdp
...krdrrrdk
...kkkkkkkk`]);
  const shield=`
.......WW.......
.....WWSSSS.....
..WWWSSLLLLLLL..
WWSLlnnnnnnlLSSL
SLnBUUUUuubbnnLl
SLnUUSSUuuubnnLl
SLnUSUUUuuubnnLl
SLnSUUUUuuubnnLl
SLnUUUUBuuubnnLl
.LlBUUUBuuubnlL.
.LlnBUUBuubnnlL.
..LlBBUBuubnlL..
..SLnBBBuubnLl..
...SLnBBubnLl...
....SLnBbnLl....
.....SLnnLl.....
......SLll......
.......Ll.......`;
  sprite('guard',[2,1,shield],[6,4,`
...WS...
...WS...
...WS...
WWWWSLLL
SSSSLLLL
...SL...
...SL...
...SL...
...Ll...
...Ll...
...ll...`]);
  const brass={W:'W',S:'Y',L:'G',l:'g',n:'k',B:'g',U:'Y',u:'g',b:'h'};
  sprite('counter',[2,1,shield.replace(/[A-Za-z]/g,k=>brass[k])],[1,3,`
......k
.....kRk
....kRFk
...kRFFkkkkkkk
..kRFFFRRRRRRRk
.kRFFRRRRRRRRRrk
kRFFRRrrrrrrrRrrk
.krRRrrddddddrRrk
..krRrrkkkkkkkrrk
...krrrk.....kdrk
....krrk.....krrk
.....krk....krdk
......k...krdk
........krrdk
......krrdk`]);
  sprite('map',[1,2,`
.....WI...........
...WWIie.....II...
.WWVIvieee.IIYj...
.WIvvveeemIIvIjm..
.WvveveemjvveIjh..
.IvevvmmjvvevIjh..
.IeImemmjvemvIjh..
.WIeIvmemvvevIjh..
.IveevemvvmvvIjh..
.IvvveemvveevIjh..
.WvvveemvmeevIjh..
.IvemiimveevvIjh..
.IeviieemmvvvIjh..
.Iii...eemevIjjh..
.j......memijjh...
..........jig.....`],[1,6,`
.......odR....dR
......m..dR..dR.
.....m....dRRd..
.......m...RR...
.....mo...dRRd..
....o....dR..dR.
...om...dR....dR`]);
  sprite('redirect',[1,2,`
WW..............WW
WWWWI........IWWWW
.WWSWI......IWSWW.
..SWWI......IWWS..
.WSSSWI....IWSSSW.
..WLLI......ILLW..
..WSLI......ILSW..
...SSl......lSS...`],[3,7,`
IIIIIIIIIIIIII
WYWWWWWWWWWWYi
WWjIWWWWWWIjjI
WIijiIWWIjjiiI
WIiijjIIjjiiiI
WIiiijjjjiiiiI
WIiijjiijjiiiI
WIijiIWWIjjiiI
WIjIWWWWWWIjjI
IYIIIIIIIIIIYj
jjjjjjjjjjjjjj`],[7,10,`
.rrrr.
rWYRRd
rYRRrd
rRRrrd
.drrd.`]);
  sprite('tonic',[3,1,`
.....YGGg.....
.....Gggg.....
....WISSSl....
....SlbbLl....
.....Wnul.....
.....SnBl.....
....WLnbuL....
...WSUunuUL...
..WSnwxxqnuL..
.WSuxXVXVXqnL.
.SuXWWXXXxxqL.
.SuXWVXXxxxqL.
.SuVXXXxxxxqL.
.SuXXXXxxxqqL.
.LnxXxxxxqqwl.
..Snqxqqqwwl..
...Luwwwwbl...
....lLLLll....`]);
  sprite('bell',[2,1,`
.......GY.......
......YggG......
......G..g......
.....YIYYGG.....
....WIYGGGgg....
...WIYGGGgggh...
...IYGGGGgggh...
...IYGGGGgggh...
...IYGGGGgggh...
...IYGGGGgggh...
..WIYGGGGGgggh..
..YGgghhhhhhgg..
.WWIYYYYYYGGGGg.
.IYGGGGGGGggggh.
.ghhhkkkkkkkhhh.
......gIYg......
......gYGg......
.......gg.......`]);
  sprite('time',[3,1,`
WIIYYYYYYYGGGg
.YGGGGGGGgggg.
.GgSlbbbbSShg.
.GgWununnlShg.
.GgWInnnnlShg.
.Gg.lIYYGu.hg.
.Gg..lYGg..hg.
.Gg...lG...hg.
.Gg...Gg...hg.
.Gg...Yl...hg.
.Gg..lGg...hg.
.Gg.lnunl..hg.
.GgSunYnulShg.
.GgWnYYGnlShg.
.GgWYYYGGlShg.
.GgYYGGGgglhg.
.IYYYYYYGGGGg.
YGGGGGGGGggggh`]);
  sprite('mark',[1,1,`
........CT........
........CT........
..W....CWTa....W..
...WCaaCWTaaaTC...
...aTC.CWTa.CCa...
..a..TCIWTaCT..z..
..a..CWIIWTCa..z..
..aaCWWIIWTTaa.z..
CCCWWWIIWWWTTTTaaa
TTTTTTTWWIICCCaaaa
..aaTTTWIWWCCa.z..
..a..TCWIWTa...z..
..a..TCTWTaC...z..
...aTC.TWTa.CCa...
...TCaaTWTaaaTC...
..C....aWTa....C..
........Ta........
........Ta........`]);
  // Accessories retain their silhouettes from the first drop through every grade.
  sprite('millPin',[2,2,`
...........YY...
....hg....IWYg..
...IYg...IYYG...
..IYYg..IYGg....
..IYGGgGYGg.....
...gGGYIYg......
....hgIWRgGh....
....gYRRrgYYGhh.
...IYYggh.gYYYg.
..IYGG....gGIYg.
.IYGG.....gGg...
.IGg..S..hg.....
.g...Lb.........
....Lb..........
...Sb...........
..b.............`]);
  sprite('ribbon',[1,2,`
..................
.SSL..........LSS.
.WSSUL......LUSSU.
.SSULbU....UblLUL.
.SULllbUYYUbbULUL.
.ULllbnGWIgUbblUb.
.UlnnblGYGgUlnbUb.
.lbULULbggbLULUlb.
..lllbnLUUbnUbbl..
....nULb..bULb....
....ULUb..bUULb...
...SULb....bUULb..
..SLLlb....blULUb.
..ll.bl....bb.bll.
..l..bl....b...bl.
.....b..........b.`]);
  sprite('silk',[1,2,`
..............SS..
............IWSSl.
.........ISSSLLlb.
......ISSWULlbbU..
...ISSWULlllbULl..
..SSWULllblUULLl..
..IULlbblUULLLlb..
..UllbULSSLLlllb..
..blUSWSLLlllllb..
..lSWSSLLllbbllb..
..SSSLLllbbllllg..
..SLLllbbllbgggg..
..LllbbllgGYYYg...
..lllgGGYYYg......
..gGYIYGg.........
..IYg.............`]);
  sprite('lens',[1,1,`
.......IIIY.......
.....IYGGGGYg.....
...IYGGhhhhGGYg...
..IYGhhCTTThhGYg..
..YGhCWWWTaaahGg..
.IYhCWTTTaaazzhGg.
.YGhCTTTaaazzzhGg.
.YGhCTTaaazzzbhGg.
.YGhCTaaazzzblhGg.
..YGhTaaazzblhGg..
..gYGhhaaTThhGg...
...gYGGhhhhGGg....
.....gGGYGGg......
.......gGg........
......IYGg........
......YGhg........
......gGhg........
.......gg.........`]);
  window.BellIcon = function BellIcon(c,key,x,y,scale=1) {
    const sprite=sprites[key];
    if (!sprite) return;
    const old=c.fillStyle;
    for(const [color,runs] of sprite){
      c.fillStyle=color;
      for(const [dx,dy,w] of runs)c.fillRect(x+dx*scale,y+dy*scale,w*scale,scale);
    }
    c.fillStyle=old;
  };
  const itemArt={'Mill pin':'millPin','Blue ribbon':'ribbon','Veil silk':'silk','Shrine bell':'bell','Prism lens':'lens'};
  window.BellIcon.itemKey=(name,defaultKey)=>itemArt[name.replace(/ [IVX]+$/,'')]||defaultKey;
  // Identical mounting for a shop entry, an equipped piece and its reward.
  window.BellIcon.socket=function(c,x,y,scale=1){
    const {ink,navy,deep,brass,rim}=TideUI.colors;
    c.save();c.translate(x,y);c.scale(scale,scale);
    for(const [d,color] of [[4,ink],[3,brass],[2,deep],[1,navy]]){
      c.fillStyle=color;
      const r=d+1;
      c.fillRect(-d,1,20+2*d,18);
      for(let j=0;j<r;j++){
        c.fillRect(1-j,-d+j,18+2*j,1);
        c.fillRect(1-j,19+d-j,18+2*j,1)
      }
    }
    c.fillStyle=rim;c.fillRect(2,-3,10,1);c.fillRect(-3,2,1,5);
    c.restore()
  };
})();
