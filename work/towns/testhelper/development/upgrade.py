from pathlib import Path
root=Path('work/towns/testhelper')
p=Path('outputs/STILLWORLD-First-Light/tests/towns.py')
s=p.read_text().replace("from collections import deque\n","")
s=s.replace('GRID = """([variant, step, margin]) => {','PLAN = """variant => {').replace("  const p=variant==='square'", "  return variant==='square'").replace('  const rows=[];', '''}"""
GRID = """([variant, step, margin]) => {
  const p=(""" + PLAN + """)(variant);
  const rows=[];''')
extra=(root/'paths.py').read_text()
walk=extra.partition(' const keys=new Set()')[2].partition('def travel')[0]
s=s.replace('STEP = 8', '''# Replay a circuit in both directions at each speed, with the actual walking
# controller in a separate, unsaved scene. Every step must remain on the ground.
TRAVERSE = """([variant,paths]) => {
 const p=(""" + PLAN + """)(variant);
 const keys=new Set()'''+walk+'STEP = 8')
a=s.index('    def check_connections')
b=s.index('    def route',a)
s=s[:a]+'''    def check_connections(self, page):
        circuit = 'west local look east door find west'.split()
        assert set(self.stops) == set(circuit), self.name
        paths = []
        for a,b in zip(circuit,circuit[1:]):
            x,y = self.stops[a][:2], self.stops[b][:2]
            paths.append([a,b,[self.closest(x),*self.route(x,y)]])
        count = page.evaluate(TRAVERSE,[self.name,paths])
        return dict(connectedStops=len(self.stops), traversals=count)

'''+s[b:]
s=s.replace("report['geometry'] = {v:Plan(self.page,v).check_connections() for v in VARIANTS}\n        print('  Geometry', len(report['geometry']), 'plans', flush=True)","""report['geometry'] = {v:Plan(self.page,v,5).check_connections(self.page) for v in VARIANTS}
        report['traversals'] = sum(q['traversals'] for q in report['geometry'].values())
        print('  Geometry', len(report['geometry']), 'plans', report['traversals'], 'traversals', flush=True)""")
s=s.replace("step=STEP, clock='50 ms per frame', openingSkipped=True", """step=STEP, geometryClock='60 Hz, both directions, walk and run',
                  clock='50 ms per keyboard frame', openingSkipped=True""")
s=s.replace('the packaged collision shapes, then the driver checks the actual footsteps,\nnot just reachability on a graph. The test skips the opening film.', 'the packaged collision shapes. Each district has a simulated movement test,\nfollowed by keyboard play in Lantern Bay. The test skips the opening film.')
p.write_text(s)
