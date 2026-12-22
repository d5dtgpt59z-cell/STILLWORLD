"""Audit both tile surveys directly from source with Chromium and Playwright.

Run python3 tests/survey.py [--out <report.json>]. A region contains all
destinations reachable from any one listed member by cardinal movement.
"""
import argparse
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = Path(__file__).resolve().parents[1] / 'world'
AUDIT = r"""broken => {
  const {W,H,X,Y}=TideWorld, map=TideWorld.make({},broken);
  const {pts,dry,index,rock,road}=map;
  const size=W*H,key=(x,y)=>(y+Y)*W+x+X;
  const flags=new Uint8Array(size),queue=new Uint32Array(size);
  for(let y=-Y;y<H-Y;y++)for(let x=-X;x<W-X;x++){
    flags[key(x,y)]=dry(x,y)?rock[index(x,y)]<3?3:1:4;
  }
  function components(mask){
    const label=new Int32Array(size),areas=[0];
    let id=0,tail=0;
    function push(i){
      if((flags[i]&mask)&&!label[i]){label[i]=id;queue[tail++]=i}
    }
    for(let start=0;start<size;start++)if(!label[start]&&(flags[start]&mask)){
      ++id;tail=0;push(start);
      for(let j=0;j<tail;j++){
        const k=queue[j];
        push(k%W===0?k+W-1:k-1);push(k%W===W-1?k-W+1:k+1);
        push(k<W?k+size-W:k-W);push(k>=size-W?k-size+W:k+W);
      }
      areas.push(tail);
    }
    const groups={};
    for(const p of pts){
      const pos=mask===4?p.dock:[p.x,p.y];if(!pos)continue;
      const group=label[key(...pos)];(groups[group]??=[]).push(p.id)
    }
    return {label,areas,groups:Object.entries(groups).map(([id,members])=>({area:areas[id],members}))}
  }
  const coast=components(4),walk=components(2),all=components(1),ocean=coast.label[0];
  const sites=pts.map(({id,x,y,dock})=>{
    const k=key(x,y),d=dock&&key(...dock);
    return {id,x,y,dry:dry(x,y),rock:rock[index(x,y)],region:walk.label[k],
      dock:dock?{position:dock,water:!dry(...dock),ocean:!!ocean&&coast.label[d]===ocean,area:coast.areas[coast.label[d]]}:null}
  });
  const gap=(x0,x1,y)=>{
    const runs=[];let start=null;
    for(let x=x0;x<=x1+1;x++){
      const blocked=x<=x1&&!(flags[key(x,y)]&2);
      if(blocked&&start===null)start=x;
      if(!blocked&&start!==null){runs.push([start,x-1]);start=null}
    }
    return runs;
  };
  const bridges=[247,248,249,250].map(y=>({y,gaps:gap(300,495,y)}));
  const wet=[],blocked=[],disjoint=[],corners=[],ends=[];
  // Roads paint only cardinal exits. Adjacent diagonal samples can leave
  // two visible dead ends despite the field itself remaining walkable.
  const w=W/4;
  for(let k=0;k<road.length;k++)if(road[k]){
    const x=k%w*4-X+2,y=Math.floor(k/w)*4-Y+2;
    if(!dry(x,y))wet.push([x,y]);else if(rock[k]>=3)blocked.push([x,y]);
    const degree=road[k-1]+road[k+1]+road[k-w]+road[k+w];
    if(!degree)disjoint.push([x,y]);
    if(degree===1&&!pts.some(p=>Math.hypot(p.x-x,p.y-y)<14))ends.push([x,y]);
    for(const dx of [-1,1]){
      if(road[k+w+dx]&&!road[k+w]&&!road[k+dx])corners.push([[x,y],[x+dx*4,y+4]])
    }
  }
  return {broken,sites,walk:walk.groups,all:all.groups,water:coast.groups,
    bridges,roads:{wet,blocked,disjoint,corners,ends}};
}"""

# Site groups include every pair reachable without transportation. The
# Spindle is an island before the breach. Afterwards, the split coast,
# Pilgrim Sound and the Archive each have their own navigation regions.
WEST = 'bay works wood lane post bridge ribs'
EAST = 'abbey sky quay city saffra wheel'
GROUPS = [
    [WEST+' '+EAST+' cliff rill', 'spindle', 'wick'],
    [WEST, EAST, 'pilgrim line', 'rill', 'ferry archive', 'wick', 'watch']
]

def validate(report):
    broken=report['broken']
    expected={frozenset(row.split()) for row in GROUPS[broken]}
    errors=[]
    for p in report['sites']:
        if not p['dry'] or p['rock']>=3:
            errors.append(f"{p['id']} site is obstructed")
        if p['dock'] and not p['dock']['ocean']:
            errors.append(f"{p['id']} dock cannot reach open ocean")
    if sum(bool(p['dock']) for p in report['sites'])!=7:
        errors.append("expected seven docks")
    for key in ('walk','all'):
        actual={frozenset(r['members']) for r in report[key]}
        if actual!=expected:
            errors.append(f"{key} land regions changed: {report[key]}")
    for r in report['bridges']:
        # Test the center of the deck. Cosmetic parapets can overhang water.
        if r['y']!=248:
            continue
        if broken:
            closed={x for a,b in r['gaps'] for x in range(a,b+1)}
            if not closed or any(x<324 or 480<=x<492 for x in closed):
                errors.append(f"unexpected bridge blockage: {r}")
        elif r['gaps']:
            errors.append(f"bridge is not walkable: {r}")
    for k in ('wet','blocked'):
        if report['roads'][k]:
            errors.append(f"{k} roads: {report['roads'][k]}")
    return errors

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out',type=Path)
    args=parser.parse_args()
    with sync_playwright() as p:
        browser=p.chromium.launch()
        page=browser.new_page()
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        for name in ['relief','landmarks','survey','land']:
            page.add_script_tag(path=str(BASE/(name+'.js')))
        if errors:
            raise RuntimeError(errors)
        reports=[page.evaluate(AUDIT,broken) for broken in (False,True)]
        browser.close()
    if args.out:
        args.out.parent.mkdir(exist_ok=True,parents=True)
        args.out.write_text(json.dumps(reports,indent=2)+'\n')
    for r in reports:
        print('After' if r['broken'] else 'Before')
        print('  Walkable groups', [group['members'] for group in r['walk']])
        print('  Open ocean docks',[p['id'] for p in r['sites'] if p['dock'] and p['dock']['ocean']])
        print('  Bridge gaps',next(b['gaps'] for b in r['bridges'] if b['y']==248))
        print('  Road marks', {k:len(v) for k,v in r['roads'].items()})
        errors.extend(validate(r))
    if errors:
        raise SystemExit('\\n'.join(errors))

if __name__=='__main__':
    main()
