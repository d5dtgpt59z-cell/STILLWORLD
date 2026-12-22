"""Collect browser evidence only for a single tested HTML digest."""
from pathlib import Path
import json,hashlib,sys
base=Path(__file__).parent
label=sys.argv[1]
out=base/'output/playwright'/label
read=lambda path:json.loads((out/path).read_text())
source=base.parent/(label+'.html')
sha=hashlib.sha256(source.read_bytes()).hexdigest()
reports={}
for key in ['chromium','quick','webkit-265','live','walk','expanded']:
    report=read(key+'/report.json')
    assert report['sha256']==sha,key
    for t in report.get('tests',[report]):
        assert t['passed'] and not t['errors'],(key,t['errors'])
    reports[key]=report
control,upgrade=reports['chromium']['tests']
assert not control['migration'] and control['archive'] and control['ending'] and control['mainSaveSeparate']
assert upgrade['migration'] and upgrade['sameDoor'] and upgrade['continued'] and upgrade['coins']==5
assert control['position']==upgrade['position'] and control['gear']==upgrade['gear']
assert all(t['openingVoiceReady'] and t['sameDoor'] and t['continued'] and t['maps'] for report in ['quick','webkit-265'] for t in reports[report]['tests'])
wk=read('webkit-265/title.json')
assert wk['sha256']==sha and wk['passed'] and wk['film']['voiced'] and wk['version']=='26.5'
assert reports['live']['resumed16'] and [p['n'] for p in reports['live']['chapters']]==list(range(1,17))
assert reports['walk']['resumed'] and reports['walk']['room']=='grove'

exp=reports['expanded']['tests'][0]
assert exp['battles']==33 and exp['chapters']==16 and len(exp['quests'])==8 and exp['ending'] and exp['clippedDisplay']
q=read('live/comparison.json')
assert q['sha256']==sha and len(q['samples'])==16 and min(i['corr'] for i in q['samples'])>0.95
summary={'sha256':sha,'bytes':source.stat().st_size,'browserTests':[
    {'browser':r['browser'], 'version':r['version'], 'titleAndVoice':r['openingVoiceReady'], 'sameDoor':r['sameDoor']} for r in [control,*reports['quick']['tests']]
]+[{'browser':wk['browser'], 'version':wk['version'], 'revision':wk['revision'], 'titleAndVoice':wk['film']['voiced'], 'sameDoor':reports['webkit-265']['tests'][0]['sameDoor']}],
'oldRelease':reports['chromium']['previous'],'oldShopSaveContinued':True,'chapterStartsVerified':len(q['samples']),'freshLoadObservationMs':{'previous':q['previousReadyMs'],'compact':q['readyMs']},'liveMovement':{'underboughStops':len(reports['walk']['stops'])},'expandedCampaign':{'accelerated':True,'clippedDisplay':True,'skippedFilms':True,'chapters':exp['chapters'],'ending':exp['ending'],'victories':exp['battles'],'quests':len(exp['quests']),'charts':len(exp['charts']),'level':exp['progression'][-1]['level'],'reloads':exp['reloads']}}
if (out/'morning/report.json').exists():
    morning=read('morning/report.json')
    assert morning['completed'] and morning['resumed'] and morning['sha256']==sha and morning['passed']
    summary['liveMovement'].update(morningStops=len(morning['stops']),morningCompleteAndResumed=True)
print(json.dumps(summary,indent=2))
(out/'summary.json').write_text(json.dumps(summary,indent=2)+'\n')
