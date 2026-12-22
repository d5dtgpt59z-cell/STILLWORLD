"""Walk the new Lantern Bay loop in a disposable browser with the campaign clock.

  python3 -B tests/towns.py --html ../STILLWORLD-First-Light.html --out ../../work/towns/testhelper

Only player controls move the party and change the save. Route planning reads
the packaged collision shapes. Each district has a simulated movement test,
followed by keyboard play in Lantern Bay. The test skips the opening film.
"""
import argparse
from hashlib import sha256
from heapq import heappop, heappush
import json
import math
from pathlib import Path
import sys
import traceback

sys.dont_write_bytecode = True
from indoors import Indoors
from run import CLOCK, HTML, sync_playwright

# A second, independent instance of the geometry. No renderers or live scene
# objects are modified. Sample a little clearance on either side of each path.
PLAN = """variant => {
  const drawn = (place, block=()=>false) => {
    const {open}=TrailWalk({}, {}, ()=>place, ()=>1);
    return {width:1672,height:941, open:(x,y)=>open(x,y)&&!block(x,y), stops:{}};
  };
  const [style,locale] = variant.split('-');
  return variant==='square'?drawn({bounds:LanternStreets},(x,y)=>Math.hypot(x-465,y-429)<26):
          variant==='shop'?drawn(GrovePlaces.chandlery):
          ['bay','bayAfter'].includes(variant)?TownHarbor(variant,{}):
          ['stores','inn','post','mill','music'].includes(style)?TownInside(style,{},false,locale):
          ['rill','sky','pilgrim'].includes(variant)?TownTerrace(variant,{}):
          TownStreet(variant,{});
}"""
GRID = """([variant, step, margin]) => {
  const p=(""" + PLAN + """)(variant);
  const rows=[];
  for(let y=0;y<p.height;y+=step){
    let row='';
    for(let x=0;x<p.width;x+=step){
      const m=margin;
      const ok = p.open(x,y)&&(!m||(p.open(x-m,y-m)&&p.open(x+m,y-m)&&p.open(x+m,y+m)&&p.open(x-m,y+m)));
      row+=ok?'1':'0';
    }
    rows.push(row);
  }
  for(const [id,[x,y]] of Object.entries(p.stops)){
    if(!p.open(x,y))throw Error(variant+' closed stop '+id);
  }
  return {rows,stops:p.stops};
}"""
# Replay a circuit in both directions at each speed, with the actual walking
# controller in a separate, unsaved scene. Every step must remain on the ground.
TRAVERSE = """([variant,paths]) => {
 const p=(""" + PLAN + """)(variant);
 // TownRoutes.load sets speed after constructing each district.
 p.speed=['stores','inn','post','mill','music'].includes(variant.split('-')[0])?1.17:1.13;
 const keys=new Set(), noop=()=>{};
 const w=TrailWalk({keys,checkpoint:noop,step:noop}, {},()=>p,()=>p.scale);
 const h=w.hero;
 for(const run of [false,true]){
   const halfStep=(run?250:151)*p.speed/120;
   for(const reverse of [false,true]){
     const [u,v]=p.stops.west;
     w.reset(u,v);
     if(run)keys.add('ShiftLeft');
     for(const [from,to,path] of reverse?paths.slice().reverse():paths){
       const id=reverse?from:to;
       for(const [x,y] of reverse?path.slice().reverse():path){
         for(let i=0;i<1200;i++){
           const dx=x-h.x,dy=y-h.y;
           if(Math.max(Math.abs(dx),Math.abs(dy))<=halfStep+.01)break;
           const k=Math.abs(dx)>Math.abs(dy)?(dx>0?'KeyD':'KeyA'):(dy>0?'KeyS':'KeyW');
           keys.add(k);w.move(1/60);keys.delete(k);
           if(i===1199||!p.open(h.x,h.y))throw Error([variant,run,reverse,id,h.x,h.y,x,y].join(' '));
         }
       }
       const [x,y,r]=p.stops[id];
       if(Math.hypot(x-h.x,y-h.y)>r)throw Error('missed '+variant+' '+id);
     }
   }
 }
 return paths.length*4;
}"""
STEP = 8
INTERIORS = ('stores inn post mill music stores-rill stores-port post-sky '
             'post-pilgrim post-autumn').split()
STREETS = ('bay bayAfter forest forestAfter city cityAfter autumn snow morning '
           'forge abbey port rill sky pilgrim').split()
VARIANTS = STREETS + INTERIORS
MOVES = {'d':(STEP,0), 'a':(-STEP,0), 's':(0,STEP), 'w':(0,-STEP)}


class Plan:
    def __init__(self, page, name, clearance=0):
        data = page.evaluate(GRID, [name, STEP, clearance])
        self.floor = sha256('\n'.join(data['rows']).encode('ascii')).hexdigest()
        self.cells = {(x*STEP, y*STEP) for y,row in enumerate(data['rows'])
                      for x,bit in enumerate(row) if bit == '1'}
        self.stops = data['stops']
        self.name = name

    def closest(self, point):
        cell = min(self.cells, key=lambda c: math.dist(c, point))
        assert math.dist(cell, point) < 30, (self.name, point, cell)
        return cell

    def check_connections(self, page):
        circuit = 'west local look east door find west'.split()
        assert set(self.stops) == set(circuit), self.name
        paths = []
        for a,b in zip(circuit,circuit[1:]):
            x,y = self.stops[a][:2], self.stops[b][:2]
            paths.append([a,b,[self.closest(x),*self.route(x,y)]])
        count = page.evaluate(TRAVERSE,[self.name,paths])
        return dict(connectedStops=len(self.stops), traversals=count, floorSha256=self.floor)

    def route(self, start, end):
        # A small corner cost favors long key holds over tiny zigzags.
        first, final = self.closest(start), self.closest(end)
        queue, seen = [(0, first, '', [])], set()
        while queue:
            cost, (x,y), heading, path = heappop(queue)
            if (x,y) == final:
                return path
            if (x,y) in seen:
                continue
            seen.add((x,y))
            for k,(u,v) in MOVES.items():
                cell = (x+u, y+v)
                if cell not in self.cells or cell in seen:
                    continue
                turn = k != heading
                trace = path if turn else path[:-1]
                heappush(queue,(cost+1+4*turn, cell, k, trace+[cell]))
        raise AssertionError((self.name, 'No path', start, end))


class Towns(Indoors):
    def shot(self, name):
        if self.shots:
            self.page.screenshot(path=self.shots/(name+'.jpg'), quality=92, type='jpeg')

    def active(self):
        if self.d.get('district'):
            return self.d
        return self.room or self.d

    def position(self):
        a = self.active()
        return a['x'], a['y']

    def move(self, destination, run=False):
        where = {'street':'bay', 'room':'stores'}.get(self.d.get('district'),
                                                       'shop' if self.room else 'square')
        plan = self.plans[where]
        if isinstance(destination, str):
            destination = plan.stops[destination][:2]
        path = plan.route(self.position(), destination)
        # One simulation frame is 50 ms in the campaign test clock.
        speeds = {'square':(128,216), 'shop':(190,309)}
        step = speeds.get(where, (151,250))[run] / 20
        step *= {'stores':1.17, 'bay':1.13}.get(where,1)
        if run:
            self.input('down', 'ShiftLeft')
        for point in path:
            for _ in range(8):
                x, y = self.position()
                dx, dy = point[0]-x, point[1]-y
                if max(abs(dx), abs(dy)) <= max(5,step/2+.01):
                    break
                key = ('d' if dx>0 else 'a') if abs(dx)>abs(dy) else ('s' if dy>0 else 'w')
                self.hold(key, max(1,round(max(abs(dx), abs(dy))/step)))
            else:
                self.check(False, f'{where} stuck en route to {destination} near {point}')
        if run:
            self.input('up','ShiftLeft')
        self.wait(8)
        self.check(math.dist(self.position(), destination) < 28, f'{where} missed {destination}')

    def stop(self, key, run=False):
        self.move(key, run)
        self.check(self.d.get('near') == key, 'Wrong interaction for '+key)
        self.shot(self.d['district']+'-'+key)

    def change(self, district, name):
        self.tap('e', 15)
        self.check(self.d.get('district') == district and self.stage == 'bay', 'Wrong exit '+name)
        if district:
            plan = self.plans['bay' if district=='street' else 'stores']
            targets = {key:[x,y] for key,x,y in self.d['targets']}
            if district=='street':
                # The waybill is placed after the floor plan is made. Check its
                # location from the actual walkable component of the door.
                marker = self.page.evaluate('''() => {
                    const p=TownHarbor('bay',{}), w=TrailWalk({}, {},()=>p,()=>p.scale);
                    const {x,y}=Wayside.trail(p,w.open);
                    return [x,y,40,x,y-12]
                }''')
                plan.stops['route']=marker
            self.check(targets=={key:stop[:2] for key,stop in plan.stops.items()},
                       'District targets do not match the planned hotspots')
            for q in self.d['points']:
                self.check(q['label'] and [q[k] for k in ('x','y','reach','ax','ay')]==plan.stops[q['id']],
                           'Mismatched marker for '+q['id'])
        self.shot(name)
        self.report['landings'].append(dict(name=name, district=district, position=self.position()))
        print('  ', name, self.position(), flush=True)

    def map_and_lens(self):
        label = self.d['district']
        before = self.position()
        self.tap('y', 4)
        self.check(self.s.get('mapView') == 'local', 'District map')
        self.shot(label+'-map')
        self.tap('Tab', 4)
        self.check(self.s.get('mapView') == 'world', 'World atlas')
        self.tap('Tab', 4)
        self.check(self.s.get('mapView') == 'local', 'Did not return to district map')
        self.tap('h', 4)
        for k,zoom in [('Minus',0),('Equal',1),('Equal',2),('Minus',1)]:
            self.tap(k, 10)
            self.check(self.s['zoom']==zoom and self.position()==before, 'Zoom moved player')
            self.shot(label+'-zoom-'+str(zoom))

    def restore(self):
        district = self.d['district']
        pose = {k:self.d[k] for k in ('district','name','x','y','dir','near')}
        data = self.page.evaluate('() => ({...localStorage})')
        before = self.s
        self.page.reload(timeout=90000)
        self.page.wait_for_function('!!window.sliceReady', polling=30, timeout=90000)
        self.wait(3)
        self.check(self.s['titleMenu']['selected']=='Continue', 'Missing Continue')
        after = self.page.evaluate('() => ({...localStorage})')
        # Hiding a live district on reload saves the last fractions of playtime.
        # All other fields, including the parent town and active doorway, must match.
        journal = 'magnusoft.stillworld.minute.1'
        old, fresh = json.loads(data.pop(journal)), json.loads(after.pop(journal))
        self.check(old.pop('elapsed') <= fresh.pop('elapsed') <= before['elapsed']+.001,
                   'Unexpected saved playtime')
        self.check(old==fresh and data==after, 'Reload changed saved progress')
        self.tap('e', 18)
        self.check(self.stage=='bay' and self.d.get('district')==district, 'Wrong location on resume')
        self.check(all(self.d.get(k) == v for k,v in pose.items()), 'Position changed on resume')
        self.check(self.s['growth']==before['growth'] and self.s['flags']==before['flags'] and
                   self.s['slot']==before['slot'],
                   'Progress changed on resume')
        self.shot(district+'-resume-'+str(len(self.report['resumed'])+1))
        self.report['resumed'].append(pose)

    def inspect(self, key):
        self.stop(key, run=True)
        before, coins = self.position(), self.s['growth']['coins']
        self.tap('e', 36)
        visited = self.report['visited'].count(self.d['district']+'/'+key)
        suffix = '-'+str(visited+1) if visited else ''
        self.shot(self.d['district']+'-'+key+'-response'+suffix)
        self.check(self.mode == 'dialogue' and self.s.get('speaker') and self.s.get('line'),
                   'Missing response for '+key)
        self.dialogue()
        self.wait(8)
        self.check(self.position()==before, 'Interaction moved the player')
        if key == 'find':
            self.check(self.s['flags'].get('lanes_bay_'+self.d['district']), 'Missing find receipt')
            self.check(self.s['growth']['coins']==coins, 'Part paid the reward early')
            self.check(next(q for q in self.d['points'] if q['id']=='find')['used'], 'Find still marked')
            self.tap('j', 3)
            self.check(self.mode=='paused' and self.s['tab']==2, 'Journal unavailable')
            self.shot(self.d['district']+'-journal')
            self.tap('h', 3)
        self.report['visited'].append(self.d['district']+'/'+key)

    def test(self, report):
        self.report = report
        self.page.goto(self.opts.html.resolve().as_uri(), timeout=120000)
        self.page.wait_for_function('!!window.sliceReady', polling=30, timeout=90000)
        report['geometry'] = {v:Plan(self.page,v,5).check_connections(self.page) for v in VARIANTS}
        # Returning to an existing street can keep the old footprint. Each new
        # indoor layout should change actual collision, independent of its art.
        floors = {}
        for name in INTERIORS:
            signature = report['geometry'][name]['floorSha256']
            self.check(signature not in floors, f'{name} duplicates {floors.get(signature)}')
            floors[signature] = name
        report['distinctInteriors'] = len(floors)
        # The player returns to these rooms in later chapters. New lighting
        # and dialogue should leave doorways and paths in their old places.
        repeats = {'stores':['bayAfter'], 'inn':['forestAfter'], 'post':['cityAfter'],
                   'post-autumn':['snow','morning']}
        report['returnVisits'] = {}
        for initial, visits in repeats.items():
            origin = Plan(self.page,initial,5)
            for visit in visits:
                revisit = Plan(self.page,initial.split('-')[0]+'-'+visit,5)
                self.check(origin.floor==revisit.floor and origin.stops==revisit.stops,
                           f'{visit} changed the {initial} floor or stops')
                report['returnVisits'][visit] = initial
        report['traversals'] = sum(q['traversals'] for q in report['geometry'].values())
        print('  Geometry', len(report['geometry']), 'plans', report['traversals'], 'traversals', flush=True)
        self.plans = {v:Plan(self.page,v,8) for v in ['square','shop','bay','stores']}
        self.wait(3)
        self.enter('title')
        self.start_story()
        if self.opts.reduced:
            self.check(self.mode=='ridge', 'Opening film should honor reduced motion')
        else:
            self.film('ridge',[])
        for _ in range(75):
            if self.stage!='ridge' or self.s.get('transition'):
                break
            self.tap('e',3)
        self.road('coast')
        self.enter('bay')
        self.dialogue()
        self.check(self.mode=='town', 'Main street')
        objective = self.d['target']
        self.tap('y', 4)
        self.check(self.s.get('mapView') == 'local', 'Missing town chart')
        self.shot('town-map')
        self.tap('h', 4)
        self.move((1340,407), run=True)
        self.shot('pier-approach')
        self.change('street', 'from-pier')
        self.map_and_lens()
        self.stop('door')
        self.change('room', 'from-reach')
        self.map_and_lens()
        self.restore()
        self.stop('west', run=True)
        self.change(None, 'back-of-shop')
        self.check(self.mode=='interior' and self.room['id']=='chandlery', 'Wrong shop')
        self.check(self.position()==(263,713), 'Wrong shop landing')
        self.tap('y', 4)
        self.check(self.s.get('mapView') == 'local', 'Missing shop chart')
        self.shot('shop-map')
        self.tap('h', 4)
        self.approach('desk')
        self.merchant()
        self.reload_room()
        self.approach('out')
        self.change(None, 'front-of-shop')
        self.check(self.mode=='town' and self.d['near']=='chandlery', 'Wrong front step')
        front = self.position()
        self.change(None, 'back-at-nell')
        self.check(self.room['id']=='chandlery' and self.s['growth']['coins']==5, 'Repeated grant')
        self.approach('out')
        self.change(None, 'same-step')
        self.check(self.position()==front and self.d['target']==objective, 'Doorstep or goal changed')
        report.update(purchase=True, sameDoor=front, coins=self.s['growth']['coins'])
        self.move((165,396))
        self.shot('lighthouse-approach')
        self.change('street', 'from-lighthouse')
        self.inspect('find')
        self.restore()
        self.inspect('local')
        self.inspect('look')
        self.check(not self.s['flags'].get('lanes_bay_lit') and self.s['growth']['coins']==5,
                   'Repair paid with only one piece')
        self.stop('east', run=True)
        self.change(None, 'to-pier')
        self.check(self.mode=='town' and self.position()==(1340,407), 'Pier landing')
        self.change('street', 'pier-return')
        self.stop('west', run=True)
        self.change(None, 'to-lighthouse')
        self.check(self.mode=='town' and self.position()==(165,396), 'Lighthouse landing')
        self.move(front, run=True)
        self.change(None, 'shop-again')
        self.check(self.room.get('id')=='chandlery', 'Lost shop entrance')
        self.move((263,713))
        self.change('room', 'from-nell')
        self.inspect('local')
        self.inspect('look')
        self.inspect('find')
        self.restore()
        self.inspect('local')
        self.check(self.s['flags'].get('lanes_bay_lit') and self.s['growth']['coins']==17,
                   'Repair did not pay twelve coins')
        self.stop('door')
        self.change('street', 'to-reach')
        self.inspect('local')
        self.stop('door')
        self.change('room', 'to-room')
        self.stop('east', run=True)
        self.change(None, 'east-landing')
        self.check(self.mode=='town' and self.position()==(1018,307), 'East landing')
        self.change('room', 'back-in-stores')
        self.restore()
        self.inspect('local')
        self.stop('east', run=True)
        self.change(None, 'upper-lane')
        self.check(self.s['growth']['coins']==17 and self.s['growth']['weapon']==[-1,0,-1],
                   'Duplicate repair reward or lost equipment')
        self.check(self.d['target']==objective, 'Side trip changed the story objective')
        report.update(keyboardCrossings=len(report['landings']), shopReload=True,
                      maps=['town','shop','street','room'], lenses=[0,1,2],
                      finalCoins=self.s['growth']['coins'], weapon=self.s['growth']['weapon'],
                      ticks=self.time, objective=objective, passed=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--html', type=Path, default=HTML)
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--no-shots', action='store_true')
    parser.add_argument('--reduced', action='store_true', help='Test reduced motion')
    parser.add_argument('--browser', choices=['chromium','webkit','firefox'], default='chromium')
    parser.set_defaults(wild=False, paced=None, alternate=False, bypass=True)
    opts = parser.parse_args()
    opts.out.mkdir(parents=True, exist_ok=True)
    result = dict(sha256=sha256(opts.html.read_bytes()).hexdigest(), passed=False, errors=[],
                  visited=[], resumed=[], landings=[], step=STEP, clearance=5, geometryClock='60 Hz, both directions, walk and run',
                  clock='50 ms per keyboard frame', openingSkipped=True)
    with sync_playwright() as pw:
        engine = getattr(pw,opts.browser)
        browser = engine.launch(args=['--disable-audio-output'] if opts.browser=='chromium' else [])
        result.update(browser=opts.browser, version=browser.version, reduced=opts.reduced)
        # Offline mode in Playwright WebKit blocks even local files.
        page = browser.new_page(viewport={'width':960,'height':540}, offline=opts.browser!='webkit',
                                reduced_motion='reduce' if opts.reduced else 'no-preference')
        if opts.browser=='webkit':
            for url in ('http://**','https://**'):
                page.route(url, lambda route: route.abort())
        page.add_init_script(CLOCK)
        page.on('pageerror', lambda error: result['errors'].append(str(error)))
        page.on('requestfailed', lambda request: result['errors'].append(request.url[:128]))
        driver = Towns(page, opts, None if opts.no_shots else opts.out)
        try:
            driver.test(result)
        except Exception:
            result['errors'].append(traceback.format_exc())
            page.screenshot(path=opts.out/'failure.jpg', quality=90, type='jpeg')
        finally:
            browser.close()
            result['passed'] = result['passed'] and not result['errors']
            (opts.out/'report.json').write_text(json.dumps(result,indent=2,ensure_ascii=False)+'\n')
            print('PASS' if result['passed'] else 'FAIL', *result['errors'][:1], flush=True)
    if not result['passed']:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
