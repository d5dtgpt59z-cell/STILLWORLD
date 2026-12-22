from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
out=Path(__file__).resolve().parent
base=Path('index.html').read_text().split('<script src="game.js">')[0].replace('<head>','<head><base href="../../../outputs/STILLWORLD-First-Light/">')
fixture="""
window.preview=(mode)=>{
 prelude=mode==='intro';stageTime=2;titleCursor=mode==='new'?1:0;overlay=null;memory=null;
 for(const j of [2,3,4,5,6,7])delete slots[j];
 if(['save','new','confirm','continue'].includes(mode)){memory={stage: mode==='continue'?'end':'wire'};slots[4]={stage:'spire'};slots[5]={stage:'quay'}}
 if(mode==='results'){flags={bridgeWon:true,mineWon:false,fights:5};elapsed=1252}
 if(mode==='confirm')choose('Replace this chapter checkpoint?',['Cancel','New game'],()=>{});
 if(mode==='choice')choose('The letter to the bell tower',['Let Pip deliver it','Take it back'],()=>{});
 if(mode==='long')choose('What rides on the coach?',['The lost property','The list of addresses'],()=>{});
 if(mode==='join')choose('Vesper joins the party',['Choose fighters','Keep lineup'],()=>{});
 if(mode==='rest')choose('Rest here? The search party stays free.',['Rest','Keep going'],()=>{});
 if(['mail','error','forge','steps'].includes(mode))challenge(['mail','error'].includes(mode)?'sort':'signal',()=>{});
 if(mode==='long'||mode==='join')overlay.sel=1;
 if(mode==='error')overlay.error='That stop is out of order.   Try Clock tower.';
 if(mode==='steps'){overlay.steps=[2,1];overlay.sel=2}
 if(mode==='forge')overlay.sel=1;
 if(overlay&&mode!=='confirm'){
    const map=im[['forge','steps'].includes(mode)?'works':'bay'];c.drawImage(map,0,0,960,540)
 }else titlePage(mode==='results');
 if(overlay)choices(overlay);
};
"""
def prep(practice=False):
    source=(out.parent/'STILLWORLD-Battle-Practice.html' if practice else Path('game.js')).read_text()
    a,b,stem=('  function guide(){','  function draw(){','help') if practice else ('function choices(o)','function timeText','title')
    i=source.rindex(a);j=source.index(b,i)
    source=source[:i]+(out.parent/(stem+'.js')).read_text()+source[j:]
    if not practice:source=source.replace('requestAnimationFrame(frame);\n})();',fixture+'\n})();')
    (out/(stem+'.html')).write_text(source if practice else base+'<script>'+source+'</script></body></html>')
    return (out/(stem+'.html')).as_uri()
with sync_playwright() as tool:
    engine=next((k for k in ('webkit','firefox') if k in sys.argv),'chromium')
    browser=getattr(tool,engine).launch()
    suffix='-'+engine if engine!='chromium' else ''
    p=browser.new_page(viewport={'width':960,'height':540})
    p.on('pageerror',lambda e:print(f'Error: {e}'))
    if 'help' not in sys.argv:
        p.goto(prep())
        p.wait_for_function('!!window.preview',timeout=8000)
        for name in ['intro','main','save','new','continue','results','confirm','choice','long','rest','join','mail','error','forge','steps']:
            p.evaluate('m=>preview(m)',name)
            p.screenshot(path=out/(name+suffix+'.png'))
    if 'title' not in sys.argv:
        p.goto(prep(True))
        p.wait_for_function('!!window.practiceState',timeout=12000)
        p.keyboard.press('h');assert p.evaluate('practiceState().paused')
        p.screenshot(path=out/('help'+suffix+'.png'))
        for key in [']','h','m','v','t']:p.keyboard.press(key)
        assert p.evaluate('practiceState().paused && practiceState().mode==="active"')
        p.screenshot(path=out/('help2'+suffix+'.png'))
        p.keyboard.press('h');assert p.evaluate('!practiceState().paused')
    browser.close()
