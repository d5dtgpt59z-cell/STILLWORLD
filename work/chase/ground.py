from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch()
 page=b.new_page()
 for name in ['relief','landmarks','survey','land']:page.add_script_tag(path='world/'+name+'.js')
 print(page.evaluate("""()=>{let m=TideWorld.make({},false),s='';for(let y=200;y<229;y++){s+=y+' ';for(let x=266;x<290;x++)s+=!m.dry(x,y)?'~':m.rock[m.index(x,y)]>=3?'#':x===278?'X':'.';s+='\\n'}return s}"""))
