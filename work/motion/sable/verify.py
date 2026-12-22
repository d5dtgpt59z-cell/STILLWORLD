import sys,pathlib
b=pathlib.Path('../../../outputs/STILLWORLD-First-Light/tests').resolve()
sys.path.insert(0,str(b))
s=(b/'highlights.py').read_text().replace('base=Path(__file__).resolve().parent.parent','base=b.parent').replace("pg.goto(origin+'/index.html')","pg.route('**/assets/sableMotion.png',lambda r:r.fulfill(path=Path('sableMotion.png').resolve(),content_type='image/png'))\n    pg.goto(origin+'/index.html')").replace('scale=384:216','crop=240:230:560:95')
exec(s)
