from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport={'width':1024,'height':1100})
 p.goto('file://'+__import__('os').path.abspath('index.html'))
 p.evaluate("""async ()=>{document.body.innerHTML='';document.querySelectorAll('style').forEach(n=>n.remove());let c=document.createElement('canvas');c.width=1024;c.height=1100;document.body.style='margin:0';document.body.append(c);let g=c.getContext('2d');for(let [j,n] of 'office kitchen drydock summit meadow platform orison archive mine saltmead cutting landing saltWalk laneAfter cabLate canalLate coachLate engineRoom gateLate lockLate sidingLate surveyLate twilight wreck indexHall namesHall rootVault rootBridge spirePier hallArena homeAfter groveFloor'.split(' ').entries()){let a=new Image();a.src='assets/'+n+'.png'; await a.decode();g.drawImage(a,j%4*256,Math.floor(j/4)*137,255,121);g.fillText(n+' '+a.width+'x'+a.height,j%4*256,Math.floor(j/4)*137+134)}}""")
 p.screenshot(path='../../work/deep/look.jpg')
