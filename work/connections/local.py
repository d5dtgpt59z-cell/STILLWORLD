from pathlib import Path
import sys
sys.path.insert(0,str(Path('tests').resolve()))
s=Path('tests/overland.py').read_text()
s=s[:s.index("    def sea(self):")]+"""
    def sea(self):
        self.depart(3,'sound')
        self.hold('a', 4)
        gate=self.position()
        self.check(self.travel['near']=='rill','walked past Rillport')
        self.record('01-coast')
        self.tap('e',15)
        self.record('02-market')
        self.check(self.d['room']=='rill' and self.d['goal']==self.home['detail']['goal'],'lost market')
        self.check(abs(self.d['x']-506)<4 and abs(self.d['y']-536)<4, 'west landing')
        self.tap('y',5);self.record('03-local'); self.tap('h',4)
        self.tap('e',15)
        self.check(self.d['district']=='street','no Fountain Market')
        self.record('04-fountain')
        self.tap('y',4);self.record('05-chart'); self.tap('h',3)
        before=self.d.copy()
        self.title()
        self.tap('e',15)
        self.enter('sound')
        self.check(self.d.get('district')=='street' and self.d['x']==before['x'] and self.d['y']==before['y'],'lost district')
        self.tap('x',16)
        self.check(self.d['room']=='rill','could not leave district')
        self.record('06-return')
        self.tap('x',4)
        self.check(dist(gate,self.position())<1, 'wrong world position')
        self.record('07-west')
        self.hold('d',19)
        self.record('08-east')
        east=self.position()
        self.check(self.travel['near']=='rill' and east[0]>237,'wrong approach')
        self.tap('e',14)
        self.record('09-stairs')
        self.check(abs(self.d['x']-1289)<4 and abs(self.d['y']-316)<4, 'east landing')
        self.tap('e',14)
        self.check(self.d['district']=='street','no Fountain Market from the east')
        self.record('10-fountain')
        self.tap('x',14);self.tap('x',5)
        self.check(dist(east,self.position())<1, 'wrong world position east')
        self.report.update(gates=[gate,east])
"""+s[s.index("def main():"):]
s=s.replace("            driver.sky()","").replace("report['battle'], report['flight']","report['gates']")
s=s.replace("self.opts.html.resolve().as_uri()",repr('http://127.0.0.1:18761/STILLWORLD'))
s=s.replace("self.wait(4)\n        self.enter('title')", "self.page.wait_for_timeout(820)\n        self.wait(4)\n        self.enter('title')") 
s=s.replace("page.on('requestfailed', lambda req: report['errors'].append(req.url[:150]))", '''page.on('response',lambda r: report.setdefault('ready',[]).append(r.status) if r.url.endswith('/ready') else None)
        page.on('requestfailed',lambda req:report['errors'].append(req.url[:150]+' '+str(req.failure)))''')
s=s.replace("            driver.sea()","            driver.sea()\n            page.wait_for_timeout(700)\n            assert len(report['ready'])>=2 and all(200<=v<300 for v in report['ready'])")
s=s.replace("page.add_init_script(CLOCK)", """page.add_init_script(CLOCK)
        page.add_init_script('''(() => {
          const native=window.fetch.bind(window);
          window.fetch=(...a)=>{
            const promise=native(...a);
            if(a[0]==='/ready')promise.then(r=>console.log('ready:'+r.status),e=>console.log('error:'+e));
            return promise
          }
        })()''')
        page.on('console',lambda msg: report.setdefault('fetch',[]).append(msg.text) if msg.text.startswith(('ready:','error:')) else None)""")
s=s.replace("""lambda req:report['errors'].append(req.url[:150]+' '+str(req.failure))""","""lambda req: report.setdefault('network',[]).append(req.url+' '+str(req.failure)) if req.url.endswith('/ready') and req.failure=='net::ERR_ABORTED' else report['errors'].append(req.url[:150]+' '+str(req.failure))""")
s=s.replace("assert len(report['ready'])>=2","assert report['fetch']==['ready:204','ready:204'] and len(report['ready'])>=2")
exec(compile(s,'market' ,'exec'))
