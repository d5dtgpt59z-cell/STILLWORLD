"""Drive the crossings in the published game using only keyboard input."""
import json, math, os
from pathlib import Path
from collections import defaultdict
from heapq import heappop, heappush


def trail(field, start, end):
    nodes = field['nodes']
    graph = defaultdict(list)
    def at(point):
        return tuple(nodes[point] if isinstance(point, str) else point)
    for _, *path in field['paths']:
        for a,b in zip(path, path[1:]):
            graph[at(a)].append(at(b))
            graph[at(b)].append(at(a))
    seen = set()
    queue = [(0, at(start), [])]
    while queue:
        dist, point, route = heappop(queue)
        if point == at(end):
            return route
        if point in seen:
            continue
        seen.add(point)
        for other in graph[point]:
            heappush(queue, (dist+math.dist(point,other), other, route+[other]))
    raise AssertionError((start,end))


def walk(g, field, a, b):
    g.input('down','ShiftLeft')
    for x,y in trail(field,a,b):
        for _ in range(32):
            dx,dy = x-g.d['x'],y-g.d['y']
            moves = [(abs(d),k) for d,k in [(dx,'d' if dx>0 else 'a'),(dy,'s' if dy>0 else 'w')] if abs(d)>7]
            if not moves:
                break
            for _,k in moves: g.input('down',k)
            g.wait(max(1,round(min(moves)[0]*math.sqrt(len(moves))/12.25)))
            for _,k in moves: g.input('up',k)
        else:
            raise AssertionError((a,b,x,y,g.d['x'],g.d['y'],g.d.get('under')))
    g.input('up','ShiftLeft')
    g.wait(2)
    if b=='patrol': g.check(bool(g.d.get('near')),'Enemy out of reach')
    else: g.check(g.d.get('near')==b,'Out of reach '+b)


def traverse(g):
    n = g.d['field']
    print(f'  Field {n}  {g.stage}',flush=True)
    journal = g.d['progress']['field']
    if os.getenv('FIELD_CAPTURE') and g.s['slot']==1 and not journal.get('heard'):
        save = g.page.evaluate("JSON.parse(localStorage.getItem('magnusoft.stillworld.minute.1'))")
        assert (save.get('copper') or save.get('grove') or {}).get('field',{}).get('active'),list(save)
        (Path(os.environ['FIELD_CAPTURE'])/f'{n}.json').write_text(json.dumps(save,separators=(',',':'))+'\n')
    field,solution = g.page.evaluate('n=>[FieldAtlas[n],DeepMechanism.answers[n]]',n)
    g.dialogue()
    g.wait(7)
    g.shot(f'field-{n:02}-entrance')
    if journal.get('through'):
        reverse = g.d.get('near')=='exit'
        a,b = ('exit','start') if reverse else ('start','exit')
        walk(g,field,a,b)
        g.tap()
        g.dialogue()
        g.check(type(g.d.get('field')) is not int,'Return door blocked')
        return
    pos = 'start'
    if hasattr(g,'excursion'):
        pos = g.excursion(n,field)
    if solution and not journal.get('solved'):
        walk(g,field,pos,'device')
        g.tap()
        g.check(g.d.get('lock')=='deep','No mechanism')
        g.shot(f'field-{n:02}-device')
        for k in 'r'+solution.lower():
            g.dwell(6)
            g.tap(k)
        g.check(g.d.get('goal')=='exit','Mechanism did not open')
        pos = 'device'
    walk(g,field,pos,'exit')
    g.shot(f'field-{n:02}-exit')
    g.tap()
    g.dialogue()
    g.check(not g.d.get('field'),'Still in crossing')
