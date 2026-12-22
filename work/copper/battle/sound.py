from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
    for name in ('chromium','webkit','firefox'):
        b = getattr(pw,name).launch()
        page = b.new_page()
        page.add_script_tag(content=Path('combat/sound.js').read_text())
        checks=page.evaluate("""async()=>{
          const room='stoker';
          async function render(key,backfire=false){
            const action={key,intent:{backfire},actor:-1,impact:.6,target:key==='shovel'?1:-1};
            const trace=[[0,'reset',{},room]];
            if(key)trace.push([.11,'begin',action,room],[.71,'impact',action,room]);
            return BattlePreviewAudio(1.68,trace)
          }
          const silence=await render(),out={};
          for(const [key,reverse] of [['shovel',false],['backdraft',false],['backdraft',true]]){
            const buf=await render(key,reverse), diff=[];
            for(let i=0;i<2;i++){
              const raw=buf.getChannelData(i), base=silence.getChannelData(i);
              if(!raw.every(Number.isFinite))throw Error('Not finite');
              let peak=0;
              for(let n=0;n<raw.length;n++)peak=Math.max(peak,Math.abs(raw[n]-base[n]));
              if(peak<.001)throw Error('Silent attack');
              diff.push(peak)
            }
            out[key+(reverse?"-jam":"")]=diff
          }
          return out
        }""")
        print(name,checks,flush=True)
        b.close()
