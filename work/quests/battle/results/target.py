from pathlib import Path
code=(Path(__file__).parent/'look.py').read_text().split(" for name in ")[0]
exec(code+"""
 pg.evaluate('''()=>{for(let i=0;i<=300;i++){
 if(practiceState().state==='command'){if(practiceState().party[0]<230)break;
 window.dispatchEvent(new KeyboardEvent('keydown',{code:'Digit1'}))}
 stepPractice()}}''')
 pg.keyboard.press('4')
 print(pg.evaluate('practiceState().state'))
 pg.screenshot(path=d/'target.png')
 assert not errors,errors
 b.close()""")
